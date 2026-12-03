# Neuron and reflex: notes

Pages: Neuron (3D model), Reflex arc (arm view and spinal cord slice), Try it (block the path), Microscope, Compare, Quiz.

## For a teacher to check
- Syllabus could not confirm "sensory, motor and relay neurons" and "effector": the three neuron names are tagged "Beyond the book"; "effector" is not used. Check the reflex arc figure in the book.
- Beyond the syllabus, tagged: myelin sheath, grey and white matter, dendritic spines, small cell nuclei around the motor neuron.
- "Biceps" bends the elbow in this model. A real withdrawal reflex uses several muscles (general knowledge, not from the syllabus).
- "Chemicals cross the gap" is the book's wording; transmitter names are left out.
- Real signals: the order "hand moves before you notice" follows "reflexes are faster than thinking"; no real times are given.
- A blocked "nerve to muscle" only stops this path in the model; in a real person other nerves and muscles exist.
- Touch-me-not: only "cells change their water content" is claimed.

## Models (what is real and what is drawn)
- Skin, bones, skull, backbone, arm nerves, biceps: BodyParts3D, via the Brain lesson and the muscular lab. The spinal cord and part of the nerves were already drawn in by the Brain lesson. Brain: HuBMAP, placed with the Brain lesson's fit.
- The coloured paths, candle, elbow bend (points moved by `pose.ts`) and muscle bulge are drawn. Pelvis and legs are cut away; the source skin had already gone through `tools/anatomy/smooth-pelvis.mjs`.
- The neuron and the spinal cord slice are built in code.
- Rebuild: `node lessons/neuron/make-arm.mjs` (needs the Brain lesson, the muscular and skin labs), `node lessons/neuron/prepare-images.cjs`.

## Photos
- Shared with Brain: `raw/brain/nerve-cell-motor-neuron.jpg` (200x).
- Missing: synapse (no clear school-level photo); receptor in skin; a real reflex action (hand at a flame, knee jerk); relay neuron.
- Rejected: none of the files in `raw/neuron`.
- Weak: no photo has a stated scale bar, so none is drawn. Axon is not identified for certain on the spinal cord smears and is not labelled there.
- The dendrite photo is from a patient with epilepsy (said in the caption). Its magnification is given as in the source (40x).
- The two touch-me-not photos are different plants and distances (said on the page); the "touched" one shows leaflets only partly folded.
