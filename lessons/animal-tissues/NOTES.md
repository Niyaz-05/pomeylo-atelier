# Animal tissues: sources and items for a teacher

- Facts: `docs/SYLLABUS.md`, section 6, with sections 12 (blood), 13 (cartilage in the air passage), 17 (neuron), 21 (bone, tendon) and 22 (muscle).
- The Class 9 chapter itself was never opened: the syllabus check saw it only as a search excerpt. Check the whole lesson against the book.

## Not confirmed by the syllabus check

Used in the lesson without a "Beyond the book" tag:

- Epithelial tissue forms covering and lining sheets (seen only in a senior-class excerpt).
- Outer skin and the lining of the stomach and intestines as the places of covering tissue (general knowledge).
- Connective tissue "joins and supports" (the syllabus wording is "joining and supporting"); bone as a connective tissue that holds the body up.
- Which muscle is voluntary (striated) and which involuntary (smooth, cardiac). The syllabus only says that some muscles are one and some the other.
- Cardiac muscle only in the heart (third-party site).
- Smooth muscle in the stomach and intestine walls (the syllabus gives the food pipe).
- White blood cells fight germs (general knowledge).
- Cartilage firm but bendable; the places of cartilage (nose, voice box, ribs, back; ear and windpipe).
- Microscope detail: central canal, bone-cell spaces, fine channels, matrix, cartilage cells in spaces, neuron branches, small neighbouring cells.

Tagged "Beyond the book": tendons and ligaments; fat tissue; the shape names squamous and columnar in the comparison table; long straight and branched fibres; where cartilage is found (comparison table).

The names squamous and columnar also appear untagged in the "About" text of two microscope views. The syllabus check says such names are unconfirmed but probably fall under "types".

## Photos

- All ten photos were looked at; none rejected.
- `epithelium-flat-squamous`: the source calls it a whole mount of human epithelium. To the eye it resembles the skin of an amphibian often used in school slides; this is only an impression. Please check before relying on "human".
- `epithelium-cube-and-column-shaped`: shows column-shaped cells only. No cube-shaped cells are shown or named.
- `striated-skeletal-muscle`: stripes are clear when zoomed in. Nuclei are not clear, so none is labelled.
- `smooth-muscle`: single teased cells; the thin tapering cells and nuclei are visible. No single fine tip is clear enough to label.
- `cardiac` (from `raw/heart`): stripes are visible. Branching and the discs between cells are not clear, so on the Identify page the hint says the sample came from a heart wall.
- `blood` (from `raw/heart`): platelets are only very faint dots, so none is labelled. White cells are named as in the Heart lesson.
- `cartilage`: the strip of tall cells at the lower edge is labelled as a covering tissue, and the darker edge as a dense outer layer, both by eye.
- `bone`: dry ground bone, so the "spaces" held cells in life.
- `nerve-cell`: a smear from a spinal cord; the species is not stated. No nucleus or axon is labelled, because neither can be told apart with certainty.
- Labels were placed by eye. No photo has a scale bar.
- The source records do not name an author for the eight photos in `raw/animal-tissues` (they look like the same series as the Berkshire Community College photos, but that is not stated, so the credits do not claim it).

## The body model

- `public/models/body.glb` is built by `make-body.mjs` from BodyParts3D 4.0 (adult male reference body), through the Human Atlas conversion. Simplified; the front of the pelvis is smoothed.
- The data has no spinal cord, body nerves or fat, so only the brain shows nervous tissue and fat has no place on the body. The caption for the brain says so.
- The sheets of muscle between the ribs and the muscles of the head are left out (the data has only some of the head muscles). In the muscle overview a window is cut in the front of the trunk so that the heart and gut show; on the first view the muscles of one half are cut away.
- Tendons shown: only the two heel (calcaneal) tendons.
- Covering tissue of the gut cannot be seen from outside: the tubes are shown and the text says the lining is inside. The same holds for smooth muscle in their walls.
- Numbers and rings mark the nearest point of the right organ, not an exact sample site. The photos are from other samples.
