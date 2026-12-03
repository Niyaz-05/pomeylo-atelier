# Reproductive system: sources and items for a teacher or parent

- Facts: `docs/SYLLABUS.md`, section 24 (textbook level). Photos: `raw/reproductive/` (list in `docs/photos/group-d.md`).
- Pages: Female, Male, Journey, Microscope, Quiz. No Compare page: there is no honest like-for-like pair of photos.

## Please review: sensitive content
- No external genital views, no body skin, nothing about sexual acts. The text does not say how a sperm reaches the egg.
- The words "penis", "scrotum" and "vagina" are used as names (they are in the syllabus lists). The scrotum and penis
  are not drawn; the male urethra is cut off after its first short part. The vagina is drawn, as an internal tube,
  as in textbook diagrams.
- "Health" tab: HIV-AIDS "can be passed on sexually"; contraception by barrier methods, pills, copper-T and surgery
  (named only, not explained).
- "Finding out the sex of a baby before birth is prohibited by law": the book's law is India's. Check it fits the reader.
- Menstruation, shown in the Journey model as small red drops leaving through the cervix and vagina.

## Unconfirmed or differing
- Length of menstruation differs between books (2-8 days; 3-7 days). The lesson says "a few days (your textbook gives the number)".
- "Ovum" and "egg" are general knowledge (syllabus note).

## Words not in the syllabus section, used so that pictures can be read (please check)
- Sperm "head" (holds the nucleus), "tail" (moves it), "can swim"; the egg is far bigger than a sperm; "clear coat".
- Egg lies among many small cells in the ovary; the testis has fine coiled tubes in whose walls sperm are made;
  round cells divide and become sperm; the fallopian tube lining is folded; the uterus lining has glands.
- Uterus: "hollow organ with a thick wall". Cervix: "narrow lower end of the uterus". Vagina: "passage from the cervix to the outside".
- Seminal vesicles and prostate: "their fluid joins the sperm". Urethra also carries urine; bladder stores urine.
- Sperm "need a temperature a little cooler than the rest of the body". Menstruation "is normal".
- Left out as beyond the book: hormones and phases of the cycle, ovulation day, lining thickening, epididymis and other
  small glands and ducts (drawn faintly, not named).

## The journey model (`journey.ts`)
- Order of events only. Egg, embryo and sperm are hugely enlarged; one sperm is drawn; times are not real.
- The embryo is drawn as a small ball of cells. No foetus or placenta is drawn.
- An unfertilised egg is simply no longer drawn once the lining is shed.
- The shed lining fades; its thickness is fixed (the lab's changing shape is baked at one middle value in `make-models.mjs`,
  because the engine's model page cannot draw a changing shape: an engine need).
- Female "See inside" view leaves the vagina out so that the uterus can be seen.
- Left side only. The path is the one traced by the reproductive lab through the model's tube.

## 3D models (`make-models.mjs`)
- Female: selected organs of the lab's HuBMAP-based model. The lining is modelled by the lab (not scanned).
- Male: selected organs of the lab's BodyParts3D-based model; urethra parts and ejaculatory ducts modelled by the lab.
- Ovarian ligaments, epididymides and ejaculatory ducts are shown faintly, without names.

## Photos
- None rejected. All stained tissue slices or cells; no scale bars were recorded.
- Egg: an assisted-reproduction laboratory photo; the holding tool and needle are cropped off. Small source (525 px crop, enlarged).
- Uterus lining: the source calls it a particular phase of the cycle; the lesson calls it only "uterus lining".
- Testis: the pink cell cluster at the left edge is not labelled.
