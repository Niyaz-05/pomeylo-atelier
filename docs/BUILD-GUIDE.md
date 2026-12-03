# Building one lesson

The user approved the Leaf, Heart and Cell lessons. Copy their quality.

## Look: realistic, never cartoon
The user rejected cartoon looks three times. The target is a soft, realistic medical illustration (see-through body, real tissue shading) or a real photograph.
- No flat 2D diagrams, outlines or smooth plastic blobs as the main picture of any page.
- Organ lessons: use the lab's GLB model (`ModelScreen`) or real anatomy data. Whole-body views: see `lessons/heart/BodyStage.tsx` and `make-body.mjs` (BodyParts3D).
- Models built in code: `CodeStage studio`, `organic()` geometry, `makeTissueMaterial` (see `lessons/cell/Cell3D.tsx`).
- Processes: real photos that change with the control, or a 3D render (see `lessons/cell/WaterScreen.tsx`, `lessons/heart/PumpScreen.tsx`).
- Magnifier circles show real photographs.

## Rules
- Write only inside `lessons/<name>/`. No installs, no commits, no changes to `src/`, `tests/`, `tools/` or root files. Report engine needs instead.
- Download nothing. Use only files already in `raw/<name>/` and the project's lab models.
- Facts only from `docs/SYLLABUS.md`; extra facts are tagged "Beyond the book"; unsure things go in `NOTES.md`, never guessed.
- Compare page only where the comparison is real. A page with nothing honest to show is left out.
- 4 to 6 pages, quiz last, 8 questions with answers in at least 3 different positions.
- Simple English. No class or chapter numbers shown to students. Text 14px or more, tap targets 44px or more, phone panels never scroll, no outside requests.
- Science logic in a small tested file (like `osmosis.ts`).
- Credits for every photo and model.

## Files
`content.ts` (data only), `lesson.tsx`, `meta.json`, `NOTES.md`, `<name>.test.ts`, `<name>.spec.ts` if the lesson has its own screen, `public/` (brand, img, models).

## Check
`npm run typecheck`, `npm test`, `npm run build <name>`, `npm run e2e <name> <your own port>`, then open every screenshot in `docs/screenshots/<name>/` and fix what looks wrong or unreal.

## Photos
- Originals: `raw/<name>/` (file name = the "need" in the photo list). Author, licence and source page: `tools/photos/downloads.json` and `docs/photos/group-*.md`.
- A photo shared with another lesson sits only in that lesson's raw folder (see "counted above" in `docs/photos/DOWNLOADS.md`); the pilot ones are in `raw/cell` and `raw/heart`. Copy it into your own `public/img`.
- Look at every photo before using it (make small previews with `sharp` in the scratchpad; do not open huge files). Reject drawings, wrong subjects and unclear pictures and say so in `NOTES.md`. Label only what you can really see.
- Turn originals into web images with your own `prepare-images.cjs` (see `lessons/cell`).

## Body figures
Students are 12 to 15. No genitals or detailed nudity anywhere. A skin surface from the anatomy data must go through `tools/anatomy/smooth-pelvis.mjs`; check every front and side screenshot of it.

## Organ models from the labs
`..\<lab>\public\models\<lab>.glb` (sibling lab projects, not in this repository) with credits in that lab's `public\ATTRIBUTION.md` (labs: lungs, digestive, kidney, brain, eye, ear, skin, skeletal, muscular, endocrine, reproductive). Copy what you need into your lesson's `public/models` (never change the lab). Load with `ModelScreen` (see `lessons/heart/content.ts`) or your own screen.

## Machine load
Several builds run at once, so tests can be slow. If you stop a run, end only your own processes.
