# Kidney: sources and items for a teacher

- Facts: `docs/SYLLABUS.md`, section 15. Photos: `raw/kidney/` (list in `docs/photos/group-c.md`).
- Pages: Body, Inside, Urine, Microscope, Compare, Quiz.

## Syllabus check could not confirm (used, please check)
- "Glomerulus" (shown beside "bunch of capillaries"), "renal artery", "renal vein", "collecting duct".
  The first three are named in brackets without a tag; "collecting tube" is tagged "Beyond the book".
- "Tubule" (the long tube) is used in plain words.

## Tagged "Beyond the book"
- Cortex, pyramids, calyces, renal pelvis (Inside page).
- Collecting duct; large proteins staying in the blood; urine being darker or paler.
- How a dialysis machine filters (tubes with a thin wall in a special liquid) and that it has no taking back.

## Not tagged, but worth a teacher's eye
- Beyond the syllabus text, said in plain words: blood cells are too big to pass the filter; the right kidney sits a
  little lower than the left (visible in the model); the tubule wall is one layer of cells (photo label).
- "Uric acid" and plant wastes are on the Body page (About).

## The urine model (`nephron.ts`)
- A pattern, not a measurement. The numbers of dots are chosen to be seen. Really about 99 of every 100 parts of
  the filtered water come back (180 L filtered, 1–2 L urine); the picture keeps far more water in the urine.
- Rules: glucose and amino acids all go back; most water and salts go back; part of the urea slips back (about half
  in real kidneys; the model sends two thirds of the filtered dots to the urine); cells and large proteins never leave
  the blood. Two of every three small dots are filtered, which is far more than the real share.
- "Short of water / spare water" and "extra salt" change how much water is taken back. Extra salt giving more urine
  follows the book's "depends on the waste to be removed"; in a real body thirst and hormones also act.
- "Taking back off" is imaginary: it only shows why taking back matters.
- Secretion into the tubule is left out.
- The 3D nephron is built in code: one simple loop and coils; blood vessel and collecting tube much simplified.

## 3D models (`make-models.mjs`)
- Body: BodyParts3D 4.0 (male reference body); front of the pelvis smoothed. The urethra is the male one, so only its
  first short piece below the bladder is kept. Arteries and veins are a selection (aorta, vena cava, kidney and hip
  vessels).
- Inside: the left kidney of the kidney lab's model (HuBMAP, female reference body; artery branches from
  BodyParts3D fitted to it). The ureter is cut short. The lab model has the main renal vein only, no vein branches.
  In the Blood supply view the artery branches inside the see-through kidney look faint.

## Photos
- No photo was rejected outright.
- Filter unit: weak source (958 × 554; red arrow and numbers burned in, pointing at a structure beyond the syllabus).
  Kept unaltered and said so under the picture. A clean, larger photo of a glomerulus is wanted.
- Kidney tubes: the source title says "cross-section", but the tubes look cut at a slant or along; species and stain
  are not stated. Magnification ×400 is as the uploader gives it.
- Kidney photos are from sheep (titles say lamb), the filter unit from a pig, the vessel cast from a cat; each is said.
- Ultrasound: cropped to the scan; the two small measuring crosses of the machine remain.
- Dialysis machine: brand name is small on the machine; no people.
- Missing: electron micrograph of a glomerulus; a photo of urine or a urine test (none needed by the pages).
- Labels and circle positions were placed by eye, especially "funnel" and "outer part" on the cut sheep kidney, the
  cup wall on the filter-unit photo and "between the tubes".
- The whole-kidney photo has white margins added, so that it fits the round close-up.
- No scale bars: no real size was recorded with any photo.
