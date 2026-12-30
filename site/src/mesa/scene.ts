import {
  BoxGeometry,
  BufferGeometry,
  Color,
  Euler,
  Float32BufferAttribute,
  Group,
  InstancedBufferAttribute,
  InstancedMesh,
  LinearFilter,
  LineBasicMaterial,
  LineSegments,
  Matrix4,
  Mesh,
  MeshBasicMaterial,
  NoColorSpace,
  PerspectiveCamera,
  PlaneGeometry,
  Quaternion,
  Scene,
  ShaderMaterial,
  TextureLoader,
  Vector2,
  Vector3,
  WebGLRenderer,
} from "three";
import { photoUrl } from "../studio/assets.ts";
import { BOX, binsOf, chance, column, layouts, type Spot, STEPS } from "./layouts.ts";
import type { Plan } from "./plan.ts";

/** Grade do quadro com todas as fotos, igual à de `acervo/exportar.ts`. */
const ATLAS = { cols: 21, rows: 20 };
const NARROW = 860;

const card = {
  vertex: /* glsl */ `
    attribute vec2 tile;
    attribute vec2 state;
    attribute float close;
    varying float vClose;
    varying vec2 vUv; varying vec2 vTile; varying vec2 vState;
    varying vec3 vNormal; varying vec3 vWorld; varying float vFront; varying float vDepth;
    void main() {
      vUv = uv; vTile = tile; vState = state; vClose = close;
      vFront = step(0.5, normal.z);
      vec4 world = modelMatrix * instanceMatrix * vec4(position, 1.0);
      vNormal = normalize(mat3(modelMatrix) * mat3(instanceMatrix) * normal);
      vWorld = world.xyz;
      vec4 seen = viewMatrix * world;
      vDepth = -seen.z;
      gl_Position = projectionMatrix * seen;
    }`,
  fragment: /* glsl */ `
    uniform sampler2D first; uniform sampler2D second; uniform vec2 ratios; uniform float away; varying float vClose;
    uniform sampler2D atlas; uniform vec2 grid; uniform vec3 eye; uniform vec3 lamp;
    varying vec2 vUv; varying vec2 vTile; varying vec2 vState;
    varying vec3 vNormal; varying vec3 vWorld; varying float vFront; varying float vDepth;
    /** Corta a imagem para 4:3 pelo meio, como a miniatura. */
    vec2 crop(vec2 at, float ratio) {
      vec2 part = ratio > 4.0 / 3.0 ? vec2(4.0 / 3.0 / ratio, 1.0) : vec2(1.0, ratio / (4.0 / 3.0));
      return (at - 0.5) * part + 0.5;
    }
    void main() {
      // A foto tem uma margem fina de papel, como uma cópia de contato.
      vec2 border = vec2(0.022, 0.03);
      vec2 inside = (vUv - border) / (1.0 - 2.0 * border);
      float photo = vFront * step(0.0, min(inside.x, inside.y)) * step(max(inside.x, inside.y), 1.0);
      vec2 at = (vTile + clamp(vec2(inside.x, 1.0 - inside.y), 0.01, 0.99)) / grid;
      vec3 picture = texture2D(atlas, vec2(at.x, 1.0 - at.y)).rgb;
      vec2 whole = clamp(inside, 0.0, 1.0);
      if (vClose > 1.5) picture = texture2D(second, crop(whole, ratios.y)).rgb;
      else if (vClose > 0.5) picture = texture2D(first, crop(whole, ratios.x)).rgb;
      vec3 color = mix(vec3(0.86, 0.85, 0.82), picture, photo);
      vec3 n = normalize(vNormal); vec3 view = normalize(eye - vWorld); vec3 light = normalize(lamp - vWorld);
      float diffuse = 0.42 + 0.68 * max(dot(n, light), 0.0);
      float gloss = pow(max(dot(n, normalize(light + view)), 0.0), 60.0);
      color = color * diffuse * vState.x;
      color += gloss * 0.16 * vState.x * vec3(1.0, 0.82, 0.68);
      // Luz que vaza pelos lados: quente à direita, fria à esquerda.
      float rim = pow(1.0 - max(dot(n, view), 0.0), 2.0) * (1.0 - vFront * 0.6);
      color += rim * vState.x * mix(vec3(0.03, 0.34, 0.4), vec3(0.95, 0.34, 0.1), smoothstep(-9.0, 9.0, vWorld.x)) * 0.8;
      float gray = dot(color, vec3(0.3, 0.6, 0.1));
      color = mix(color, vec3(1.0, 0.27, 0.13) * (0.22 + gray * 1.1), vState.y * 0.8);
      color = mix(color, vec3(0.043, 0.047, 0.055), smoothstep(away - 4.0, away + 26.0, vDepth));
      gl_FragColor = vec4(color, 1.0);
    }`,
};

/** Fundo em degradê térmico com grão: a luz que vaza no filme. */
const leak = {
  vertex: "varying vec2 vUv; void main() { vUv = uv; gl_Position = vec4(position.xy * 2.0, 0.999, 1.0); }",
  fragment: /* glsl */ `
    varying vec2 vUv; uniform float time; uniform vec2 pointer; uniform float step_; uniform float aspect;
    float hash(vec2 p) { return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
    float blob(vec2 p, vec2 c, float r) { p -= c; p.x *= aspect; return exp(-dot(p, p) / (r * r)); }
    void main() {
      vec2 p = vUv + pointer * 0.02;
      float drift = sin(time * 0.07) * 0.05;
      float warm = blob(p, vec2(1.02 - step_ * 0.05 + drift, 0.12 + step_ * 0.09), 0.62);
      float core = blob(p, vec2(1.08 - step_ * 0.05 + drift, 0.02 + step_ * 0.1), 0.34);
      float cold = blob(p, vec2(0.34 + step_ * 0.06, 1.12 - drift), 0.6);
      vec3 color = vec3(0.043, 0.047, 0.055);
      color += cold * vec3(0.0, 0.13, 0.17) + warm * vec3(0.4, 0.1, 0.03) + core * vec3(0.5, 0.24, 0.08);
      color += (hash(gl_FragCoord.xy + fract(time) * 0.0) - 0.5) * (0.035 + 0.1 * (warm + cold * 0.5));
      gl_FragColor = vec4(color, 1.0);
    }`,
};

const mix = (a: number, b: number, t: number) => a + (b - a) * t;
const smooth = (t: number) => {
  const x = Math.min(1, Math.max(0, t));
  return x * x * (3 - 2 * x);
};

interface Tag {
  element: HTMLElement;
  at: Vector3;
  step: number[];
}

export interface Playing {
  /** Passo da história, de 0 a 6, com fração enquanto muda. */
  go(step: number): void;
  show(visible: boolean): void;
}

export async function play(host: HTMLElement, plan: Plan, ends: string[][]): Promise<Playing> {
  const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const canvas = host.querySelector("canvas") as HTMLCanvasElement;
  const renderer = new WebGLRenderer({ canvas, antialias: true, powerPreference: "high-performance" });
  const load = async (url: string) => {
    const texture = await new TextureLoader().loadAsync(url);
    texture.colorSpace = NoColorSpace;
    texture.minFilter = LinearFilter;
    texture.generateMipmaps = false;
    return texture;
  };
  const [atlas, ...close] = await Promise.all([
    load("./acervo/todas.webp"),
    ...plan.close.map(({ id }) => load(photoUrl(id, "large"))),
  ]);

  const scene = new Scene();
  const camera = new PerspectiveCamera(34, 1, 0.1, 120);
  const count = plan.score.length;
  let spots = layouts(plan);

  const geometry = new BoxGeometry(4 / 3, 1, 0.035);
  const tiles = new Float32Array(count * 2);
  const state = new InstancedBufferAttribute(new Float32Array(count * 2), 2);
  for (let i = 0; i < count; i++) tiles.set([i % ATLAS.cols, Math.floor(i / ATLAS.cols)], i * 2);
  geometry.setAttribute("tile", new InstancedBufferAttribute(tiles, 2));
  geometry.setAttribute("state", state);
  const own = new Float32Array(count);
  plan.question?.forEach((photo, i) => {
    own[photo] = i + 1;
  });
  geometry.setAttribute("close", new InstancedBufferAttribute(own, 1));
  const material = new ShaderMaterial({
    vertexShader: card.vertex,
    fragmentShader: card.fragment,
    uniforms: {
      atlas: { value: atlas },
      first: { value: close[0] ?? atlas },
      second: { value: close[1] ?? atlas },
      ratios: { value: new Vector2(plan.close[0]?.ratio ?? 1, plan.close[1]?.ratio ?? 1) },
      away: { value: 30 },
      grid: { value: new Vector2(ATLAS.cols, ATLAS.rows) },
      eye: { value: camera.position },
      lamp: { value: new Vector3(9, 12, 22) },
    },
  });
  const cards = new InstancedMesh(geometry, material, count);
  cards.frustumCulled = false;

  const back = new ShaderMaterial({
    vertexShader: leak.vertex,
    fragmentShader: leak.fragment,
    depthWrite: false,
    depthTest: false,
    uniforms: {
      time: { value: 0 },
      pointer: { value: new Vector2() },
      step_: { value: 0 },
      aspect: { value: 1 },
    },
  });
  const backdrop = new Mesh(new PlaneGeometry(1, 1), back);
  backdrop.frustumCulled = false;
  backdrop.renderOrder = -1;
  scene.add(backdrop, cards);

  // Os três eixos que a cena consegue mostrar no espaço, e o ponto que o briefing pede.
  const [hx, hy, hz] = [BOX.x / 2 + 0.8, BOX.y / 2 + 0.8, BOX.z / 2 + 0.8];
  const axes = lines(
    [-hx, -hy, hz, hx, -hy, hz, -hx, -hy, hz, -hx, hy, hz, -hx, -hy, hz, -hx, -hy, -hz],
    new Color("#f1efe9"),
  );
  const target = new Vector3(
    ((plan.target[0] ?? 0.5) - 0.5) * BOX.x,
    ((plan.target[1] ?? 0.5) - 0.5) * BOX.y,
    ((plan.target[2] ?? 0.5) - 0.5) * BOX.z,
  );
  // A linha do pedido fica por cima das fotos: ela é a referência, não mais um objeto.
  const red = new MeshBasicMaterial({ color: "#ff5a36", transparent: true, opacity: 0, depthTest: false });
  const asked = new Group();
  [hx, hy, hz].forEach((half, axis) => {
    const bar = new Mesh(
      new BoxGeometry(...([0, 1, 2].map((side) => (side === axis ? half * 2 : 0.05)) as [number, number, number])),
      red,
    );
    bar.position.copy(target).setComponent(axis, 0);
    bar.renderOrder = 1;
    asked.add(bar);
  });
  scene.add(axes, asked);

  const bins = binsOf(plan);
  const tags: Tag[] = [
    ...ends.flatMap(([low, high], axis) => {
      const from = new Vector3(-hx, -hy, hz);
      const to = from.clone();
      to.setComponent(axis, axis === 2 ? -hz : -from.getComponent(axis));
      return [
        { element: tag(host, low as string), at: nudge(from, axis, 0), step: [1] },
        { element: tag(host, high as string), at: nudge(to, axis, 1), step: [1] },
      ];
    }),
    ...Array.from({ length: Math.floor((bins - 1) / 4) + 1 }, (_, i) => ({
      element: tag(host, String(i * 20)),
      at: new Vector3(column(i * 20, bins), -6, 5),
      step: [3],
    })),
  ];

  let step = 0;
  let visible = true;
  let frame = 0;
  let narrow = false;
  const pointer = new Vector2();
  const eased = new Vector2();
  const matrix = new Matrix4();
  const place = new Vector3();
  const size = new Vector3();
  const spin = new Quaternion();
  const angle = new Euler();

  function resize() {
    const { width, height } = host.getBoundingClientRect();
    if (!width || !height) return;
    // Deitado, o celular tem lugar para texto e cena lado a lado, como o computador.
    if (narrow !== (innerWidth <= NARROW && height > width)) {
      narrow = !narrow;
      spots = layouts(plan, narrow);
    }
    renderer.setPixelRatio(Math.min(devicePixelRatio, narrow ? 1.5 : 1.75));
    renderer.setSize(width, height, false);
    camera.aspect = width / height;
    // No computador o texto ocupa a esquerda, então a cena sai do meio. No celular ela sobe.
    if (narrow) camera.setViewOffset(width, height, 0, height * 0.21, width, height);
    else camera.setViewOffset(width, height, -width * (height < 500 ? 0.235 : 0.185), 0, width, height);
    camera.updateProjectionMatrix();
    (back.uniforms.aspect as { value: number }).value = width / height;
    draw(performance.now());
  }

  function draw(now: number) {
    const time = calm ? 0 : now / 1000;
    eased.lerp(pointer, calm ? 0 : 0.05);
    const from = Math.min(STEPS - 1, Math.floor(step));
    const to = Math.min(STEPS - 1, from + 1);
    const part = calm ? Math.round(step - from) : step - from;
    // A nuvem gira devagar. Dos degraus em diante a cena fica de frente, para dar para ler.
    const loose = 1 - smooth(step - 2.2);
    const sway = (Math.sin(time * 0.16) * 0.22 - 0.32) * loose + eased.x * 0.12;
    cards.rotation.set(0.1 * loose - eased.y * 0.06, sway, 0);
    cards.updateMatrixWorld();
    axes.rotation.copy(cards.rotation);
    asked.rotation.copy(cards.rotation);

    for (let i = 0; i < count; i++) {
      const a = spots[from]?.[i] as Spot;
      const b = spots[to]?.[i] as Spot;
      const delay = chance(i + 77) * 0.45;
      const t = smooth((part - delay) / 0.55);
      const lift = Math.sin(t * Math.PI) * (1 + chance(i + 9) * 3);
      const breath = Math.sin(time * 0.6 + i) * 0.07 * loose;
      place.set(mix(a.x, b.x, t), mix(a.y, b.y, t) + breath, mix(a.z, b.z, t) + lift);
      size.setScalar(Math.max(0.001, mix(a.scale, b.scale, t)));
      angle.set(0, mix(a.turn, b.turn, t) - sway * 0.6 * loose, mix(a.roll, b.roll, t) + lift * 0.05);
      matrix.compose(place, spin.setFromEuler(angle), size);
      cards.setMatrixAt(i, matrix);
      state.setXY(i, mix(a.light, b.light, t), mix(a.red, b.red, t));
    }
    cards.instanceMatrix.needsUpdate = true;
    state.needsUpdate = true;

    const near = (at: number, reach = 0.55) => smooth(1 - Math.abs(step - at) / reach);
    const box = Math.max(near(1), near(2), step > 1 && step < 2 ? 1 : 0);
    (axes.material as LineBasicMaterial).opacity = box * 0.55;
    red.opacity = box * 0.9;
    axes.visible = asked.visible = box > 0.01;

    // De longe o bastante para a largura inteira da cena caber.
    const away = Math.max(30, 18.5 / (2 * Math.tan((17 * Math.PI) / 180) * camera.aspect) + 4);
    camera.position.set(eased.x * 1.2, 0.6 - eased.y * 0.8, away);
    (material.uniforms.away as { value: number }).value = away;
    camera.lookAt(0, 0, 0);
    camera.updateMatrixWorld();
    (back.uniforms.time as { value: number }).value = time;
    (back.uniforms.pointer as { value: Vector2 }).value.copy(eased);
    (back.uniforms.step_ as { value: number }).value = step;
    renderer.render(scene, camera);

    const { clientWidth, clientHeight } = host;
    for (const { element, at, step: when } of tags) {
      const shown = Math.max(...when.map((value) => near(value, 0.4)));
      element.style.opacity = String(shown);
      if (!shown) continue;
      place.copy(at).applyMatrix4(cards.matrixWorld).project(camera);
      // A palavra nunca sai pela borda da tela.
      const half = element.offsetWidth / 2 + 6;
      const x = Math.min(clientWidth - half, Math.max(half, ((place.x + 1) / 2) * clientWidth));
      element.style.transform = `translate(-50%, -50%) translate(${x}px, ${((1 - place.y) / 2) * clientHeight}px)`;
    }
  }

  function loop(now: number) {
    draw(now);
    frame = visible && !calm ? requestAnimationFrame(loop) : 0;
  }

  addEventListener("pointermove", (event) => {
    if (event.pointerType === "mouse") {
      pointer.set((event.clientX / innerWidth) * 2 - 1, 1 - (event.clientY / innerHeight) * 2);
    }
  });
  new ResizeObserver(resize).observe(host);
  resize();
  if (!calm) frame = requestAnimationFrame(loop);

  return {
    go(next) {
      step = Math.min(STEPS - 1, Math.max(0, next));
      if (calm) draw(0);
    },
    show(next) {
      visible = next;
      if (visible && !frame && !calm) frame = requestAnimationFrame(loop);
    },
  };
}

function lines(points: number[], color: Color): LineSegments {
  const geometry = new BufferGeometry();
  geometry.setAttribute("position", new Float32BufferAttribute(points, 3));
  return new LineSegments(geometry, new LineBasicMaterial({ color, transparent: true, opacity: 0 }));
}

function tag(host: HTMLElement, text: string): HTMLElement {
  const element = Object.assign(document.createElement("span"), { className: "tag", textContent: text });
  element.setAttribute("aria-hidden", "true");
  element.style.opacity = "0";
  host.append(element);
  return element;
}

/** Afasta a legenda da ponta do eixo, para fora da caixa. */
function nudge(at: Vector3, axis: number, end: 0 | 1): Vector3 {
  const moved = at.clone();
  if (axis === 0) moved.add(new Vector3(end ? -0.6 : 1.1, -0.7, 0));
  if (axis === 1) moved.add(new Vector3(-0.2, end ? 0.5 : 1.2, 0));
  if (axis === 2) moved.add(new Vector3(-1.3, end ? 0.2 : -0.1, end ? 0 : 0.4));
  return moved;
}
