# Digestion: sources and items for a teacher

Facts: `docs/SYLLABUS.md`, section 14. Models and photos: `public/ATTRIBUTION.md`.

## Not confirmed by the syllabus check

- Gall bladder and appendix are tagged "Beyond the book". The check found no appendix in the text it read; both may be figure labels (unconfirmed), so a teacher should look at the book's figure before treating them as extra.
- Duodenum, jejunum and ileum are not named anywhere in the lesson.
- No dental formula, gut hormones or extra enzymes are taught.

## Added from general knowledge (please check)

- "Gastric juice has no enzyme for starch" and "The food pipe adds no juice". The stomach's small fat-digesting action is not mentioned; fat is simply "digested later".
- "Fats first go into lymph, not straight into blood" (tagged "Beyond the book").
- Mucus-making cells (goblet cells), brush border and the pale mucus cells of the salivary gland (all tagged "Beyond the book").
- The saliva in the mouth, "tubes carry it to the mouth", "blood vessels in the middle of the villus", the covering cells taking food in, and the liver's rows of cells making bile.
- Gizzard "muscular bag"; the book fact is only that birds grind food in a gizzard.
- "Stool" leaving "through the anus (egestion)" follows the syllabus; no timings are given because the syllabus has none.

## 3D views

- Organs page: the anatomy lab's `digestive.glb` (female reference organs; food pipe and stomach refitted from a male body, so their shape and place are approximate). It has no mouth.
- Follow food page: `public/models/body.glb`, built by `make-body.mjs` from BodyParts3D (male reference body), so the two pages show slightly different bodies. The data has no parotid glands and no common bile duct; only the submandibular and sublingual glands and the upper bile ducts are shown. The front of the pelvis is smoothed. The anus itself is not modelled.
- `route.json` is worked out from the organ shapes. Through the coils of the small intestine it jumps from piece to piece in an approximate order; it is not a traced centre line.
- The mouthful, the juice and absorption dots, the chewing and the squeeze in the food pipe are drawn larger than life, and in the mouth the mouthful is drawn through the teeth so that it can be seen. Dot colours are a code, not the real colours of the juices. The bile dots run from the liver ducts straight to the small intestine.

## Photos

- Used: all eight in `raw/digestion/`.
- Calf: the picture shows a young calf lying down and tied; no chewing can be seen, and a very young calf may still live on milk. It is captioned only as a resting calf. A photo of a grown cow chewing the cud would be better.
- Villi: the slide is from the last part of the small intestine; captioned "small intestine". Its very even honeycomb pattern should be looked at by a teacher.
- Gut lining cells: the source does not say which part of the gut; the "brush border" is only a thin edge in this picture.
- Liver: reticulin stain (unusual colours). The lower right, with many round white holes that may be fat, is cut off; a few holes remain and are not labelled. The source does not say the species, so none is named.
- Amoeba: "Something taken in" points at what looks like a diatom (a tiny alga) inside the cell; the source does not mention it. No food vacuole is labelled because none can be made out with certainty.
- Gizzard: a raw specimen held in a gloved hand.
- Teeth: cut to the mouth only.
- Microscope labels were placed by eye. No picture has a scale bar.
- Missing (no photo available): stomach lining with gastric glands, pancreas tissue, villi seen from the side, the iodine starch test, fat breaking into droplets, a peristalsis X-ray.
