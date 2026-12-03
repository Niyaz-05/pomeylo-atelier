# Heart: sources and items for a teacher

- Facts: `docs/SYLLABUS.md`, section 11 (and 12 for blood). 3D model: BodyParts3D 4.0, as prepared for the heart anatomy lab (`public/ATTRIBUTION.md`).
- To check:
  - Names "aorta", "vena cava", "pulmonary artery/veins" and "septum" are used; the syllabus check could not find them in extracted text (likely figure labels).
  - "White blood cell" and "arteriole/venule" are not confirmed from the Class 10 text.
  - Microscope labels were placed by eye, especially the nucleus in heart muscle, the platelet and "another white cell".
  - The muscle slide is titled "intercalated discs" at the source, but discs are not labelled because they are not clear enough.
  - Pumping page: `public/models/body.glb` is built by `make-body.mjs` from BodyParts3D (male reference body). The lungs are soft shapes drawn round the airway tree, not real lung surfaces. The front of the pelvis is smoothed.
  - The moving light shows direction only (out along arteries, back along veins, by distance from the heart); it is not a measured flow. Heart speed is shown only in words.
  - The "tiny vessels" circle shows a photo from another tissue sample, pointed at a thigh.
  - The 3D chamber shapes show the space filled with blood, and valve flaps include their strings (chordae).
