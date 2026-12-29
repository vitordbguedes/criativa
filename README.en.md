# crIAtiva

Reads a brief and shows what it asks for in images, with the reason behind each choice.

[Leia em português](README.md)

## The problem

Creative direction often reaches design in writing: cozy, modern, full of energy. Each person pictures a different photo, and the gap only shows when the piece comes back finished. crIAtiva puts photos on the table before the layout, so the conversation happens early.

## What it does

1. Reads the text in Portuguese, English, Spanish, Italian or French and underlines what counted.
2. Removes photos linked to what the brief refuses and shows which ones left.
3. Scores 417 openly licensed photos and lays out a contact sheet. Every score opens its own arithmetic.
4. Takes yes and no marks, asks a question when the text does not decide, and redoes the sheet.
5. Exports a board with six photos.

Photos can come from three places: the built-in collection, your own files and Openverse, which gathers openly licensed photos. All of them go through the same measure of light, contrast, colour and space.

Everything runs in the browser, with no key and no server of its own. Your photos never leave your device. Searching Openverse sends only the words you type.

## How it decides

The score adds subject (50%), mood (40%) and format (10%). Mood uses eight axes: light, contrast, temperature, colour, open space, people, movement and framing. The rules are the same for any text and call no model during the visit. An image model, SigLIP 2, ran once beforehand to link words to photos.

The architecture notes and decision records are in Portuguese, in [docs](docs).

## What I measured

| Question                                           | Result                                                                      |
| -------------------------------------------------- | --------------------------------------------------------------------------- |
| Does it understand the brief? (24 held-out briefs) | Mood: 96% of what it pointed to was right. What to avoid: 97%. Subject: 70% |
| Are the first six photos suitable? (10 briefs)     | 3.2 of 6. Word search: 1.2. Random draw: 0.3                                |
| Do marks improve the sheet? (60 simulated people)  | Barely: from 14.0 to 14.2 right photos out of 24                            |

The photos were judged by a model with vision, the same one that helped build the tool, not by people.

## How to run

Needs Node 22.12 or newer.

```sh
npm ci
npm run dev
npm test
npm run build
```

## Limits

- No team has used it yet. Less rework is a hypothesis.
- The collection is small, has no identifiable faces and leans towards the United States.
- For photos from outside the collection, the tool does not recognise the scene. The subject comes from what someone wrote about it.
- Openverse accepts about 10 searches a day from people without an account.
- The rules do not understand irony or references to a film or campaign.
- Reading by a model and searching Unsplash and Pexels (`api/`) are written and switched off. They have only run in tests with simulated answers.

## Authorship

A project by Vitor Guedes. Built with AI agents. Photo credits are in [CREDITOS.md](CREDITOS.md).

© 2026 Vitor Guedes. All rights reserved.
