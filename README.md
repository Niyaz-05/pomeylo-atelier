# pomeylo Atelier

24 easy biology lessons for school students. Each lesson is its own website: 3D models, real photographs and microscope views, something to try, a quiz, and a Differences page with the "differentiate between" answers and drawings students write in the exam.

## Lessons

| Lesson | Link | Lesson | Link |
|---|---|---|---|
| Leaf | [open](https://leaf-atelier.vercel.app) | Heart | [open](https://heart-atelier.vercel.app) |
| Cell | [open](https://cell-atelier.vercel.app) | Blood | [open](https://blood-atelier.vercel.app) |
| Microbes | [open](https://microbes-atelier.vercel.app) | Lungs | [open](https://lungs-atelier.vercel.app) |
| Cell division | [open](https://cell-division-atelier.vercel.app) | Digestion | [open](https://digestion-atelier.vercel.app) |
| Plant tissues | [open](https://plant-tissues-atelier.vercel.app) | Kidney | [open](https://kidney-atelier.vercel.app) |
| Animal tissues | [open](https://animal-tissues-atelier.vercel.app) | Brain | [open](https://brain-atelier.vercel.app) |
| Root | [open](https://root-atelier.vercel.app) | Neuron and reflex | [open](https://neuron-atelier.vercel.app) |
| Stem | [open](https://stem-atelier-indol.vercel.app) | Eye | [open](https://eye-atelier-indol.vercel.app) |
| Flower | [open](https://flower-atelier-sigma.vercel.app) | Ear | [open](https://ear-atelier.vercel.app) |
| Seed | [open](https://seed-atelier.vercel.app) | Skin | [open](https://skin-atelier-xi.vercel.app) |
| Hormones | [open](https://hormones-atelier.vercel.app) | Skeleton | [open](https://skeleton-atelier.vercel.app) |
| Reproductive system | [open](https://reproductive-atelier.vercel.app) | Muscles | [open](https://muscles-atelier.vercel.app) |

## Run

Needs Node 22.12 or newer. The browser tests need Google Chrome.

```sh
npm install
npm run dev -- heart 5206     # one lesson
npm run typecheck
npm test                      # all lessons
npm run build heart           # into dist/heart
npm run e2e heart 5231        # browser tests of the built lesson
```

## Layout

- `src/engine/`: the shared app.
- `lessons/<name>/`: words, models, pictures and tests of one lesson. `NOTES.md` lists sources, limits and items to check.
- `docs/`: syllabus check, build rules and photo lists.

Some `make-*.mjs` scripts rebuild 3D models from anatomy data and lab projects that are not in this repository. The built models are included.

## Before using with students

The lessons have **not been reviewed by a biology teacher**. Each lesson's `NOTES.md` lists facts and labels that need checking. Labels on photographs were placed by eye. 3D views are teaching models, not clinical tools.

## Credits

Photographs and 3D models come from other people, under their own licences (public domain, CC0, CC BY, CC BY-SA and others). Each lesson names the author, source and licence of its pictures on its `/credits.html` page (linked at the end of the quiz) and in its `content.ts`. Those terms apply to anything you reuse. No licence has been chosen for the code, and the pomeylo name and logo are not for reuse.
