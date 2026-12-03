# Microbes: sources and items for a teacher

- Facts: `docs/SYLLABUS.md`, section 3.
- Photos: the ten files in `raw/microbes`, all used. None rejected. Crops are listed in `prepare-images.cjs`.

## Beyond the book (or not in the syllabus list): to check

- Effect of cold, warm and very hot water on yeast (Dough page; tagged "Beyond the book"). General knowledge.
- The dough page is a model: how far and how fast it rises is chosen to show the pattern, not measured. "No yeast, no rise" assumes no other raising agent.
- "Cilia" and that Paramecium moves with them (tagged).
- Not tagged, general knowledge: yeast "buds" are new cells growing from a parent; "spores" can grow into new mould; mould threads spread over food; "acellular" virus has no nucleus, cytoplasm or membrane; Spirogyra is found in ponds and its chloroplasts make food using light; "Do not eat or sniff mouldy food"; "Dead yeast gives out no gas"; tobacco mosaic virus attacks plants.
- "Communicable" is explained as a disease that can pass on.
- The syllabus says antibiotic misuse leads to resistance; the lesson says "misuse makes bacteria resist them".
- Compare page, "Curd bacteria multiply in milk": about Lactobacillus only, because some bacteria live only inside cells.

## Photos: doubts

- Bacteria: Gram-stained Lactobacillus delbrueckii subsp. bulgaricus from yogurt (not Indian curd). No scale recorded. Labels sit just beside the rods so the pins do not hide them.
- Rhizopus: the file name says 400×, but the view looks lower in power, so the lesson gives no number ("light view"). The typed caption on the photo is cropped away. The picture is low in resolution.
- Paramecium: the cell has a pinch in the middle, possibly a cell about to divide. Not labelled or mentioned. Species name is as given by the uploader. The 0.1 mm scale bar burned into the photo is cropped away and redrawn at the same length (also for Spirogyra: 0.1 mm, and the virus: 100 nm).
- The green-yellow chain beside the Paramecium is only said to be "not part of it".
- Bread mould on the loaf: species not recorded; it is not called Rhizopus.
- Root nodules: clover, from a slightly soft photo. The Root lesson may use the same file.
- DIC yeast photo: no scale bar.

## Models

- The six microbes and the dough bowl are built in code. Not to scale. Inner details (for example the DNA tangle in the bacteria, nuclei and vacuoles in yeast and Paramecium, Spirogyra's spiral ribbon, the protein units of the virus) are shown but not named.
- Magnification is written "light view" or "electron view" (short enough for the picture buttons), except yeast, whose 100× oil lens is recorded.

## Engine changes that would help (not needed to run)

- `PhotoView` pins sit on top of small things; an optional pin offset from the pointed place would help (here the bacteria labels are placed just beside the rods).
- `MicroscopeScreen`: long magnification words spill out of the picture buttons on narrow panels.
- `PhotoView` could keep pins fully inside the picture when it fills the space.
