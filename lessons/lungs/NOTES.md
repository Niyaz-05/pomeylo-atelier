# Lungs: sources and items for a teacher

Facts: `docs/SYLLABUS.md`, section 13 (also 10.5 for mitochondria, 11/12 for haemoglobin). Photos: `raw/lungs/`, resized by `prepare-images.cjs`. 3D: see `public/ATTRIBUTION.md`.

## Could not be confirmed or goes past the syllabus

- "Trachea", "bronchus" and "larynx" are not confirmed from the book's text (likely figure labels). "Voice box (larynx)" is tagged Beyond the book; "trachea" and "bronchus" appear only inside the part descriptions.
- "Pulmonary arteries/veins" are not confirmed from the book's text (as in the Heart lesson). "The left lung is a little smaller, leaving room for the heart" and "millions of air sacs ... large surface" are general knowledge.
- "Capillary" and the haemoglobin note on the Air sacs page come from sections 11 and 12, not 13.
- Cilia: section 13 says only "hair and mucus trap dust" (nose). That cilia sweep mucus up to the throat, mucus-making cells and glands are general knowledge; tagged Beyond the book on the labels. The Microscope text on the lining states the sweeping.
- "Aerobic respiration gives carbon dioxide and water" is tagged Beyond the book. ATP is given only as "the energy is stored in ATP" (the book keeps ATP detail in a box).
- Practical "breathed-out air contains carbon dioxide" (CBSE10): no limewater photo was found, so it is not shown.
- Gas figures are the book's ranges; the bars use mid-points (16.5% and 4.5%) on a 25% scale.

## Photos

All six downloaded photos are used; none rejected. Labels were placed by eye.

- Alveoli: human lung slice; no magnification or scale stated. Capillaries cannot be made out, so none is labelled.
- Windpipe ring: "mammal" only; it is a small animal (the 500 µm bar is the original's). Only part of the ring is in the picture.
- Windpipe lining: 200x as stated at the source; the cilia are a faint, blurred fringe. "Mucus-making cell" and "Gland" should be checked by a teacher.
- Cilia (electron microscope): the source's file name says bronchiole, its description says windpipe; species not stated, so the lesson says "air-tube lining". The caption strip was cut off and its 2 µm bar redrawn.
- Smoker: "smoker's macrophages with anthracotic stippling". The black grains can also come from dirty air, and the lesson says so. There is no matching healthy picture, so there is no Compare page.
- X-ray: one real person (not the model's body), one moment. Never shown as a breathed-in/breathed-out pair.
- Missing: capillaries round air sacs (electron microscope), limewater test, healthy/smoker matched pair.

## 3D models and what is simplified

- Breathing chest: the rib cage and diaphragm are a male reference body, the lungs and air tubes a female one, fitted by `make-chest.mjs` (resized, drawn in at the ribs, flattened onto the diaphragm). The lung surface there is less exact than on the Lungs page.
- The movement is a model: directions follow the syllabus; distances, speeds and the "air left" share of the bar are chosen to be easy to see, and no volumes are given. Collar bones, backbone and heart are held still. The muscles between the ribs are left out.
- Lights in the air tubes show direction only.
- Air sacs page: built in code, not to scale; wall and gas dots drawn large. Blue/red is a colour code. Only the net direction of each gas is shown.
- Lungs page, "Air tubes" and "Blood" views: finer air sacs are not modelled.
