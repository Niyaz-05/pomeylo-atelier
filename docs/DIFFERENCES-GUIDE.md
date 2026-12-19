# Writing a lesson's "Differences" page

The Differences page comes after the quiz. It teaches the "Differentiate between A and B" answers a student writes in the exam: two diagrams to draw, then the differences in two columns. **Look at the finished example first:** `lessons/heart/differences.ts`, `tools/diagrams/heart.mjs`, and the drawings in `lessons/heart/public/img/diff/`.

Think as two people at once:
- **A content developer for school students (12–15):** pick the differences that the board exam and NCERT end-of-chapter exercises actually ask; use the book's key words; one idea per point; plain words.
- **A student seeing it for the first time:** can I tell the two apart in five seconds from the drawings? Would I be able to draw this in the exam? Is any word unexplained? If not, change it.

## What to make, per lesson

1. `lessons/<lesson>/differences.ts` exporting `DIFFERENCES: Difference[]` (type in `src/engine/types.ts`), **3 to 5 questions**, the most-asked first.
   - `ask`: "Differentiate between X and Y." (90 characters at most)
   - `heads`: the two names, 24 characters at most each.
   - `idea`: one line each (60 at most): the core of the difference.
   - `points`: 3 to 5 per question, each `{ what, a, b }` (a and b at most 60 characters). `what` is the basis (Wall, Function, Example...). Mark anything not in the NCERT book with `beyond: true` (avoid it where you can).
   - `remember`: a memory trick a student would actually use (11 to 140 characters).
   - `sides`: two drawings `{ name, image: '/img/diff/<file>.svg', size: [400, 300] }`, **for every question** unless a drawing would truly not help. `name` says what the drawing shows.
   - `asked`: only if a source you found states a board year, `[{ year, paper: 'All India' | 'Delhi' | 'Foreign' | 'CBSE', marks }]`. Otherwise leave it out (the page then says "Practice question"). Never guess a year.
   - `source`: the NCERT book and chapter the answer comes from.
2. `tools/diagrams/<lesson>.mjs` that draws the SVGs with `tools/diagrams/kit.mjs` (`saver`, `label`, `text`, `arrow`, colours). Run it with `node tools/diagrams/<lesson>.mjs` from `atelier/`.
3. In `lessons/<lesson>/content.ts`: `import { DIFFERENCES } from './differences';` and add `differences: DIFFERENCES` to the exported lesson object (look at `lessons/heart/content.ts`). If the lesson already has `differences.ts` (cell), replace its photo sides with drawings and improve it.
4. `docs/pyq/<lesson>.md`: a table of each question, year (or "practice"), where the year was seen, and the book chapter; plus anything a teacher should check.

## Where answers and questions come from

- **Answers:** the NCERT book text already on this computer, `raw/books/class<N>-ch<M>.txt` (the lesson-to-chapter map is in `docs/SYLLABUS.md` and below). Use its key words.
- **Figures to redraw:** the NCERT PDFs in `D:\teacher panel\Class <N>\Class <N> Science\` (Class 9 may be named "Science Exploration" etc.). Render a page to PNG with PyMuPDF to look at it:
  `python -c "import fitz; d=fitz.open(r'<pdf>'); d[<page-1>].get_pixmap(dpi=70).save(r'<scratch>/p.png')"` then view the PNG. Find figure pages by searching page text for "Fig".
  **Do not copy the book's pictures** (they say "not to be republished"). Redraw them in our own simple line style: the same parts and labels a student would draw in the exam, nothing more.
- **Board questions:** you may web-search for "differentiate between X and Y class 10 board previous year question" to see which pairs are asked and in which year. **Download nothing; do not fetch collegedunia.com (it refuses).** Record only the question and year, and mark it practice unless a page clearly states the year.

## Drawing rules (kit.mjs explains the basics)

- viewBox 400 × 300, white background, black outlines, a few soft fills. Labels at the default size (19); smallest text 16. **No caption inside the drawing** (the page shows the name).
- Every label inside the box, none crossing another, leader lines short. Check by rendering a contact sheet with sharp (see the end of this file) and **looking at it**; fix anything clipped or overlapping.
- Both drawings of a pair use the same scale and style, so the difference is what stands out (e.g. thick wall vs thin wall).
- Realistic proportions, textbook style; not cartoons. No faces.
- **Students are 12–15: no genitals, no nudity, nothing sexual.** For reproduction, use plants, single-celled organisms and processes (fission, budding, pollination, fertilisation as cells), never human sex organs.

## Checks before you finish

From `atelier/`: `npx tsc --noEmit` and `npx vitest run tests/unit/content.test.ts` must pass. Then `npm run e2e <lesson> <port>` (port given to you; it takes 3 to 11 minutes) must pass, and look at `docs/screenshots/<lesson>/laptop-differences.png`, `phone-differences.png` and `differ-phone-*.png`. Touch only your lessons' files, `tools/diagrams/<lesson>.mjs` and `docs/pyq/<lesson>.md`. Never edit `src/`, `tests/`, other lessons, or commit.

Contact sheet:
```
node -e "const s=require('sharp'),fs=require('fs');const d='lessons/<lesson>/public/img/diff/';const f=fs.readdirSync(d);(async()=>{const t=await Promise.all(f.map(n=>s(d+n).resize(400,300).png().toBuffer()));await s({create:{width:800,height:300*Math.ceil(f.length/2),channels:3,background:'#888'}}).composite(t.map((b,i)=>({input:b,left:(i%2)*400,top:Math.floor(i/2)*300}))).png().toFile('<scratch>/sheet.png')})()"
```

## Lessons and chapters
leaf 7ch10 / 10ch5 · cell 9ch2 (8ch2) · microbes 8ch2, 8ch3 · cell-division 9ch2 / 9ch11 · plant-tissues, animal-tissues 9ch3 · root 7ch10 / 10ch5 · stem 10ch5 / 10ch6 · flower 9ch11 / 10ch7 · seed 10ch7 / 9ch11 · blood, lungs, digestion, kidney 10ch5 (7ch9) · brain, neuron, hormones 10ch6 (7ch6) · eye 10ch10 · ear 9ch10 · skin, skeleton, muscles 9ch3 · reproductive 10ch7 / 7ch6 / 9ch11
