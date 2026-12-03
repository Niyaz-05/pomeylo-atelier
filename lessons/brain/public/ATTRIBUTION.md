# Attribution and asset provenance

## 3D brain model: `models/brain.glb`

An unchanged copy of the brain lab's `public/models/brain.glb` (sha256 `fa4443f16203d4c71fcacbcffa1fff95f1a45eafff8621897a50c3aa34637a5f`). Its full record, with the changes made to the sources, is in the lab's `public/ATTRIBUTION.md`.

- **3D Reference Organ for Brain, Female, v1.4**, HuBMAP Human Reference Atlas, by Kristen Browne and Heidi Schlehlein. https://doi.org/10.48539/HBM674.NTLM.353. CC BY 4.0. Made from the Allen human brain reference atlas (Ding et al. 2016).
- **BodyParts3D 4.0**, © The Database Center for Life Science, CC BY 4.0 (the cerebral arteries, which this lesson does not show).

Changes in this lesson (made in the browser): placed inside the body figure with the matrix in `body-fit.json`; recoloured; left half hidden and middle clipped in the cut views.

## 3D body: `models/body.glb`

**BodyParts3D, © The Database Center for Life Science (DBCLS), CC BY 4.0.** https://dbarchive.biosciencedbc.jp/en/bodyparts3d/download.html (BodyParts3D 4.0), as converted by Human Atlas (github.com/Niyaz-05/human-atlas, commit `76f069640f2c3dd40a58d1556896ac25008f592e`). Licence: https://creativecommons.org/licenses/by/4.0/

Changes (`make-body.mjs`): selected the skin, skull bones, vertebrae and discs, sacrum, other large bones and the nerves near the eyes; merged and simplified them; smoothed the front of the pelvis. **Added, drawn by this project:** the spinal cord and the body nerves.

## Photographs: `img/`

| File | Original (Wikimedia Commons) | Author | Licence |
|---|---|---|---|
| sagittal, forebrain, cerebellum-cut, quiz-cut | Human Brain Sagittal Section.JPG | Shannan Muskopf | CC BY-SA 3.0 |
| mri | MRI.png | Daniel Schwen | CC BY-SA 4.0 |
| sheep | Sheep brain 2.jpg | Manimaran96 | CC0 |
| cerebellum | Cerebellum Cross Section Purkinje Cells (27187967707).jpg | Berkshire Community College Bioscience Image Library | CC0 |
| neuron | Nervous Tissue Spinal Cord Motor Neuron (41850850452).jpg | Berkshire Community College Bioscience Image Library | CC0 |

Changes: cropped, resized (the MRI also lightened) and saved as WebP (see `prepare-images.cjs`). Adapted CC BY-SA pictures are shared under the same licence.
