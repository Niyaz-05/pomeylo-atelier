# Skeleton lesson: notes

Facts: `docs/SYLLABUS.md`, section 21.

## What the syllabus could not confirm
- The joint kinds and their examples (ball-and-socket: shoulder, hip; hinge: elbow, knee; pivot: neck; fixed) come from third-party study sites and senior NCERT material (key fact 8). They are the core of the Joints page: re-check against the new Class 9 book.
- "Cartilage covers bone ends and smooths movement" (key fact 10) is unconfirmed. Used on the shoulder and knee X-ray labels.
- Ligaments (key fact 9) are mentioned only as part of why a hinge cannot move sideways. Tendons are not taught.
- Gliding and saddle joints are left out.

## Beyond what section 21 states
- Compact bone detail (central channel, rings, spaces for cells) is tagged "Beyond the book".
- Everyday anatomy used without a syllabus line, to be checked by a teacher: the names of the shoulder, arm, hip and leg bones; the hip carrying weight; teeth not counted as bones; the lower jaw being movable; which movements each joint allows; palm turning happening between the forearm bones; nodding using other neck joints than the pivot.
- Yoga and injury care (key facts 3 and 4) are not covered beyond a posture and exercise line.

## Pages
No Compare page: there is no comparison here that the syllabus asks for.

## 3D model
- `node lessons/skeleton/make-skeleton.mjs` makes `public/models/skeleton.glb` (about 6.5 MB) from the skeletal lab's model. Needs the heart lab's `@gltf-transform/core`.
- Left out: female pelvis, spongy bone, voice-box and nose cartilages, ligaments and membranes (the knee ligaments' placement is only approximate in the lab). Gums and hyoid are hidden on the first page.
- There is no joint cartilage in the model, and no skin, so the smooth-pelvis tool is not needed.

## Joint movement: simplifications
- Joint centres and axes are the skeletal lab's measurements. Each movement is a pure turn about them.
- Shoulder blade and collar bone stay still (in life they also move when the arm is raised), so the swings stop at 80 to 90 degrees.
- Knee rolling and gliding, and the slight turning of a bent knee, are left out. The knee cap turns 0.7 as far as the shin.
- "Neck" is only the joint between the first and second neck bones.
- For turning at shoulder and hip, the elbow or knee is held bent so the turn can be seen.

## Pictures
- Rejected: `raw/skeleton/cartilage-section.jpg` shows a lining of tall cells, not cartilage. Used instead `raw/animal-tissues/cartilage.jpg` (CC0, same library), which is clearly cartilage.
- Not used: `raw/skeleton/whole-skeleton.jpg` (a dim museum photo of only the upper half, beside another animal's bones).
- No magnification or scale was recorded for the two microscope slices, so none is claimed.
