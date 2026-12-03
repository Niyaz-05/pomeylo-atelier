# Seed: sources and items for a teacher

Facts: `docs/SYLLABUS.md`, section 10.

## What the syllabus check could not confirm (to check against the book)

- The names **cotyledon, plumule, radicle and seed coat** were not in the text read. They are used here without a
  "Beyond the book" tag, because the practical (parts of the embryo in a pea, gram or bean seed) needs them.
- Water, air and suitable temperature for germination comes from a search excerpt, not from an opened chapter.
- Wind, water and animals as agents of seed dispersal: the agents were seen only in an excerpt.

## General knowledge used (no source opened)

- Parts: the seed coat protects; cotyledons are "seed leaves" holding stored food; the plumule grows into stem and
  leaves; the radicle grows into the root and comes out first. Beans, peas and gram have two cotyledons (dicot).
- "The embryo is the radicle, the plumule and the two cotyledons."
- Germination photos: the cotyledons are carried upwards and get thinner (true of this bean; not of every seed).
- Fruit and travel: dried flower remains on a pea pod; a dandelion "seed" is strictly a small dry fruit; its hairs
  catch the wind; burrs cling to fur; coconuts float and their thick covering helps.
- Tagged "Beyond the book": the seed scar (hilum), the seed stalk (funicle) and that a dandelion "seed" is a
  small dry fruit.
- Left out as beyond the syllabus: endosperm, epigeal and hypogeal germination, dormancy, monocot grains, and
  whether light is needed.

## The sprouting model

- It picks one of seven stages on a single photograph. Days were not recorded, so none are given.
- A seed lacking water, air or warmth is shown as it started. Real seeds may swell, rot, or sprout very slowly in
  the cold. The three needs are switched on and off without saying how (no laboratory method is described).
- The photo shows different seedlings laid side by side, not one seed followed over time.

## Pages

- No Compare page: the comparisons the syllabus asks for (ovule and seed, ovary and fruit) have no photo of an
  ovule or a ripening ovary. They are explained in words on "Fruit & travel" and asked in the quiz.

## Photos (all nine in `raw/seed` used; none rejected)

- Opened seed: a **peanut**, not the pea, gram or bean of the practical, and said so. Only the parts that can be
  seen are named. The flat patch in the middle of the young plant (possibly where the other cotyledon was joined)
  is not named. Crumbs of brown seed coat at the edge are not named.
- Broad bean: a fresh green seed. The scale bar comes from the squared paper (5 mm squares, as the uploader states),
  measured on the picture. A mark at its left end may be the seed scar; it is not named.
- Gram: the brown skin is named as the seed coat (it looks intact; not stated by the uploader).
- Shepherd's purse: dark-field, no magnification stated, so no scale bar and no number. Outside of a seed only.
  The green tissue is only called "part of the fruit"; the stalk name is tagged.
- Germination stages: some neighbouring roots or leaves show at the edge of a stage's cut-out.
- Pea pod: cropped. The pointed far end is not named.
- Dandelion: the original is a collage of nine pictures; one is cut out.
- Dog: cropped to the head. The description also mentions a second kind of burr near the eye; only the clear one is
  named, and its plant species is not given.
- Coconut: the photo does **not** show floating, and neither does its description. The caption says how it arrived
  was not recorded.

## 3D model

- Built in code (a bean seed, whole and split). Colours, sizes and the exact shape of the embryo are illustrative.
  A split bean as drawn keeps the young plant on one half. Real photos in the circles are of other seeds (broad bean,
  peanut, gram), and each circle says which.

## Engine changes that would help (not needed to run)

- `PhotoView` pins sit on top of small things; an optional pin offset from the pointed place would help.
- `MicroscopeScreen` is used for ordinary close-up photos too; its "What does ×40 mean?" box and "Microscope views"
  name would be better optional.
- Browser tests on a busy computer: the first load of a 3D page took 8 to 11 seconds here (mostly the graphics
  card preparing shaders), more than the 5 seconds `open()` waits, and the preview server once missed its
  60 seconds. Longer limits in `tests/e2e/helpers.ts` and `playwright.config.ts` would avoid false failures.
