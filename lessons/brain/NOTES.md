# Brain: sources and items for a teacher

- Facts: `docs/SYLLABUS.md`, section "Brain". Neurons and reflexes are left to their own lesson.
- Pages: Brain (3D, four views), Nerves (3D, three views), Jobs (challenge), Microscope, Compare, Quiz.

## Syllabus items marked unconfirmed (not in the extracted text; may be figure labels)

- **Cerebrum, cranium, cerebrospinal fluid**: not used. The lesson says "fore-brain", "skull" and "a cushion of fluid".
- **Pons**: shown once, on the cut view, tagged "Beyond the book".
- **Hypothalamus**: the book gives hunger and fullness to "a separate part of the fore-brain". The lesson calls it the "hunger part" and names it only as beyond the book.

## Beyond the book, or general knowledge: to check

- "Purkinje cells" (tagged), "cranial" and "spinal" nerves (the syllabus uses these words).
- Not tagged: the fore-brain is "the largest part"; the medulla is "joined to the spinal cord"; the cerebellum has "thin, close-set, leaf-like folds" (visible in the photo); an MRI scanner takes pictures "without cutting"; thin branches of nerve cells "carry messages"; "the brain is built of enormous numbers of cells".
- Jobs page: each situation is given to the one part the syllabus names. "Hunger and fullness are sensed" is used as "You feel full". "You see and smell flowers" uses "the fore-brain has areas for sight and smell". The places of those areas on the surface are **not** shown, as the syllabus does not give them.
- The mid-brain is a choice but never a right answer: the syllabus gives it no job of its own (only "mid-brain and hind-brain control many involuntary actions").
- Balancing is not labelled voluntary or involuntary.

## 3D

- Brain: the lab's model (`public/ATTRIBUTION.md`). Blood vessels are not shown. Colours are natural-looking or added to tell regions apart (said in the captions).
- Cut view: the left half is hidden and the middle is clipped; the cut faces are worked out from the shapes and filled with flat colour by the program, not scanned tissue. The outer folds are not cut.
- Body: `make-body.mjs`. The brain comes from a different person's data; it is fitted on 20 deep structures (RMS 7.4 mm) and then drawn about 7 to 10 per cent smaller so that it stays inside this skull.
- **Drawn, not scanned:** the spinal cord (placed through the measured holes of the real vertebrae), all nerves of the body, the long nerve from the brain and the strands below the cord. Only the nerves near the eyes are real data. Their courses beside the bones are approximate and only the main ones are drawn. A teacher or doctor should look at them.
- The cord is drawn to end at the first lumbar vertebra (adult anatomy, not stated to students).

## Photos (`raw/brain`)

- Used: brain cut down the middle (resized; two crops), MRI (first of 24 pictures, cropped, enlarged three times and lightened: **small and soft**, most visibly in the magnifier circles on the backbone and cord), sheep brain (trimmed; shows two whole brains in a steel pan with surface blood vessels: a teacher may wish to approve it), cerebellum, nerve cell.
- **Not used:** brains of different mammals (a good photo, but the syllabus gives no fact to compare, and the description does not say whether these are specimens or casts).
- The cut brain is described by its uploader as a "plastinated model"; the lesson says "preserved (plastinated)". Its printed words and lines are part of the photo. Pale brown is the colour in this photo only.
- The sheep photo's small ridged part is taken to be the cerebellum: please confirm.
- Magnification is as the uploader states (200×). No scale bars were recorded.
- **Missing:** a clear MRI at higher resolution; a spinal cord cross-section; a real skull and backbone.

## Engine changes that would help (not needed to run)

- `ModelScreen` cannot join two model files, cut a model or draw glass parts, so this lesson has its own stage (`BrainStage.tsx`).
- The glass shader (here and in the Heart lesson) and the "find a visible spot for a number" helper in `ModelStage` could be shared from the engine.
