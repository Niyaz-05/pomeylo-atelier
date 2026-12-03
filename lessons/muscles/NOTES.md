# Muscles: notes

Pages: Muscles (3D figure: front, back, inside), Bend (biceps and triceps model), Microscope, Quiz.
No Compare page: the muscle-kind comparisons are already in the Animal tissues lesson, and there is no matched
bent and straight arm photo.

## For a teacher to check
- The syllabus could not confirm for the new book: "muscles often work in pairs" (the base of the Bend page) and "tendons join muscle to bone". "Cardiac muscle is found only in the heart" is not claimed.
- Tagged "Beyond the book": names of individual muscles, what each does (general knowledge), tendon, the wrapping round a fibre bundle.
- Not in the syllabus but used: "a muscle can only pull", thickening as a muscle shortens, "a muscle fibre is a muscle cell".
- Lactic acid and the nerve signal appear only in the quiz and its explanations; there is no honest picture for them.
- Sliding filaments, actin, myosin and sarcomere are left out.

## Models (what is real and what is drawn)
- Muscles and bones: BodyParts3D 4.0 via the muscular lab. Some muscles there are modelled by hand (latissimus dorsi, rectus abdominis, face muscles and others; see the lab's ATTRIBUTION.md). Pelvic floor, eye, larynx, tongue and some small deep muscles are left out. No skin is used.
- Arm movement is drawn (`pose.ts`): the forearm turns about a fixed axis, the biceps shortens and thickens, the triceps end wraps round the elbow. Brachialis moves with the biceps and is not named. Forearm muscles, gravity, loads and real speeds are left out, so no angles or lengths are shown to students.
- Rebuild: `node lessons/muscles/make-models.mjs`, `node lessons/muscles/prepare-images.cjs`.

## Photos
- `raw/muscles` (cross section, bent arm); striped fibres and smooth muscle from `raw/animal-tissues`; cardiac muscle from `raw/heart`.
- `raw/muscles/striated-skeletal-muscle` is the cross section; the lengthwise view is the Animal tissues one.
- No photo has a scale bar, so none is drawn. Magnifications are as the uploader states.
- Gaps: matched bent and straight arm photos, a real nerve-muscle junction, tendon specimen.
