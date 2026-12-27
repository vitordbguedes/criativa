"""SigLIP 2 (B/16, 224 px) em JAX puro, para rodar uma vez, fora do site.

O modelo liga texto e imagem no mesmo espaço: quanto maior o produto entre os
dois vetores, mais a frase descreve a foto. Aqui ele serve só para montar o
acervo e o índice de palavras. O site nunca carrega o modelo.

Pesos oficiais (Apache 2.0): gs://big_vision/siglip2/siglip2_b16_224.npz
Tokenizador:                 gs://big_vision/gemma_tokenizer.model
"""

from __future__ import annotations

from functools import partial
from pathlib import Path

import jax
import jax.numpy as jnp
import numpy as np
import sentencepiece
from PIL import Image

SIZE = 224
TEXT_LEN = 64
PAD, EOS = 0, 1


def _norm(x, scale, bias):
    mean = x.mean(-1, keepdims=True)
    var = ((x - mean) ** 2).mean(-1, keepdims=True)
    return (x - mean) / jnp.sqrt(var + 1e-6) * scale + bias


def _attention(p, q, kv):
    query = jnp.einsum("bnd,dhk->bhnk", q, p["query/kernel"]) + p["query/bias"][:, None]
    key = jnp.einsum("bnd,dhk->bhnk", kv, p["key/kernel"]) + p["key/bias"][:, None]
    value = jnp.einsum("bnd,dhk->bhnk", kv, p["value/kernel"]) + p["value/bias"][:, None]
    weights = jax.nn.softmax(query @ key.swapaxes(-1, -2) / query.shape[-1] ** 0.5, axis=-1)
    return jnp.einsum("bhnk,hkd->bnd", weights @ value, p["out/kernel"]) + p["out/bias"]


def _mlp(p, x):
    x = jax.nn.gelu(x @ p["Dense_0/kernel"] + p["Dense_0/bias"], approximate=True)
    return x @ p["Dense_1/kernel"] + p["Dense_1/bias"]


def _sub(params, prefix):
    size = len(prefix)
    return {k[size:]: v for k, v in params.items() if k.startswith(prefix)}


def _encoder(params, x):
    """Doze blocos com os pesos empilhados no primeiro eixo, como no original."""

    def block(x, layer):
        attention = _sub(layer, "MultiHeadDotProductAttention_0/")
        y = _norm(x, layer["LayerNorm_0/scale"], layer["LayerNorm_0/bias"])
        x = x + _attention(attention, y, y)
        y = _norm(x, layer["LayerNorm_1/scale"], layer["LayerNorm_1/bias"])
        return x + _mlp(_sub(layer, "MlpBlock_0/"), y), None

    x, _ = jax.lax.scan(block, x, _sub(params, "encoderblock/"))
    return _norm(x, params["encoder_norm/scale"], params["encoder_norm/bias"])


@partial(jax.jit)
def _image_forward(params, images):
    x = jax.lax.conv_general_dilated(
        images, params["embedding/kernel"], (16, 16), "VALID", dimension_numbers=("NHWC", "HWIO", "NHWC")
    )
    x = (x + params["embedding/bias"]).reshape(images.shape[0], -1, x.shape[-1])
    x = _encoder(_sub(params, "Transformer/"), x + params["pos_embedding"])
    head = _sub(params, "MAPHead_0/")
    probe = jnp.tile(head["probe"], (x.shape[0], 1, 1))
    x = _attention(_sub(head, "MultiHeadDotProductAttention_0/"), probe, x)
    x = x + _mlp(_sub(head, "MlpBlock_0/"), _norm(x, head["LayerNorm_0/scale"], head["LayerNorm_0/bias"]))
    x = x[:, 0]
    return x / jnp.linalg.norm(x, axis=-1, keepdims=True)


@partial(jax.jit)
def _text_forward(params, tokens):
    x = params["Embed_0/embedding"][tokens] + params["pos_embedding"]
    x = _encoder(_sub(params, "Encoder_0/"), x)[:, -1]
    x = x @ params["head/kernel"] + params["head/bias"]
    return x / jnp.linalg.norm(x, axis=-1, keepdims=True)


class SigLIP2:
    def __init__(self, folder: Path):
        weights = np.load(folder / "siglip2_b16_224.npz")
        params = {k.removeprefix("params/"): weights[k] for k in weights.files}
        self.image_params = {k: jnp.asarray(v) for k, v in _sub(params, "img/").items()}
        self.text_params = {k: jnp.asarray(v) for k, v in _sub(params, "txt/").items()}
        self.scale = float(np.exp(params["t"][0]))
        self.bias = float(params["b"][0])
        self.tokenizer = sentencepiece.SentencePieceProcessor(str(folder / "gemma_tokenizer.model"))

    @staticmethod
    def prepare(image: Image.Image) -> np.ndarray:
        """Quadrado de 224 px com valores entre -1 e 1, igual ao preparo oficial."""
        small = image.convert("RGB").resize((SIZE, SIZE), Image.Resampling.BILINEAR)
        return np.asarray(small, np.float32) / 127.5 - 1

    def images(self, batch: np.ndarray) -> np.ndarray:
        return np.asarray(_image_forward(self.image_params, jnp.asarray(batch)))

    def texts(self, sentences: list[str]) -> np.ndarray:
        tokens = np.full((len(sentences), TEXT_LEN), PAD, np.int32)
        for row, sentence in enumerate(sentences):
            ids = [*self.tokenizer.encode(sentence.lower())[: TEXT_LEN - 1], EOS]
            tokens[row, : len(ids)] = ids
        return np.asarray(_text_forward(self.text_params, jnp.asarray(tokens)))
