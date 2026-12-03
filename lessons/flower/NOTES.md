# The Flower: sources and items for a teacher

- Facts: `docs/SYLLABUS.md`, section 9.

## Self- and cross-pollination: two meanings (please check)

- One book (class 10 in the syllabus file): within the same flower is self; to another flower is cross.
- The other (class 9, seen only as a search excerpt, so **not confirmed**): self also covers another flower on the same
  plant; cross is between plants.
- Students see "Self-pollination" for the flower's own pollen and "Cross-pollination" for another plant. For another
  flower on the same plant they see only "Different books name this differently: use your textbook's meaning."
  Re-check the excerpt before publishing.

## Beyond the book: tagged on screen

- "One tube for each ovule" and the withering of petals and stamens (Seed page caption).
- Hibiscus stamen stalks joined into a tube round the style (Photos page).
- Typical insect-carried and wind-carried flowers and pollen (Compare page, "Beyond" rows).

## General knowledge, not tagged: to check

- Sepals "outermost, usually green"; petals "inside the sepals, often bright".
- A stamen is "a thin stalk with an anther on top" (the word "filament" is not used).
- Maize pollen is carried by wind; bees carry sunflower pollen. The wind photo does not show pollen in the air.
- Pollination needs a plant of the same kind (the Seed page offers only that).
- "Without pollen, ovules do not become seeds" is about this lesson's flower. Some plants can make fruit
  without fertilisation (for example banana); not mentioned.
- Not used: embryo sac, double fertilisation, endosperm, "carpel", "androecium", "gynoecium".

## Photos

Used (8 of the 9 files; crops in `prepare-images.cjs`): hibiscus (two crops), cut flower, ovary slice, pollen,
pollen tube, bees on sunflower, maize stamens, male papaya.

**Rejected:** `unisexual-flower-female-papaya.jpg`. Labelled female by the uploader, but the open flower clearly has
stamens round the centre and no stigma or ovary can be seen; the dense cluster of buds also looks like a male (or
bisexual) plant. A new female papaya photo is wanted.

Doubts:
- Cut flower (wild tobacco): the ovary is whole, so **no ovules show**, although the file was collected for ovules.
- The 5 mm, 0.5 mm, 50 µm and 10 µm bars burned into four photos are cut off and redrawn at the same length.
- Ovary slice (tulip): the two large bodies are labelled ovules, as the file description says; the placenta is not named.
- Pollen tube: species not recorded; which round body each tube grew from is hard to say.
- Male papaya: the photo is soft; the stamens at the centre cannot be made out, so they are not marked.
- Hibiscus: sepals are hidden, so they are not labelled.
- Sweetcorn photo: its description does not mention wind; the lesson's wind claim is general knowledge.

## The 3D model

Built in code (`Flower3D.tsx`), not a particular species and not to scale: 5 petals, 5 sepals, 6 stamens, 6 ovules,
with the front half cut away. Egg cells, pollen, tubes and the joined cells are enlarged and coloured. The Seed page
shows the order of events, not real times; the fruit's shape, colour and size are only for illustration.

## Engine changes that would help (not needed to run)

- `CodeStage` frames a ball, so a wide, flat model leaves empty space; a width and height to fit would be better.
- `PhotoView` pins sit on top of small things (stigma knobs); an optional pin offset would help.
- `CompareScreen` caption has a special case for the view id `inside`; a general `beyond` note would be cleaner.
