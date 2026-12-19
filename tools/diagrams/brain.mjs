// Draws the Brain lesson's "differentiate" diagrams: simple labelled line drawings, the way a student draws them
// in an exam. Our own drawings, made after NCERT Class 10 Fig. 6.3 (Human brain), not copies of it.
// Run: node tools/diagrams/brain.mjs  â†’ lessons/brain/public/img/diff/*.svg
import { saver, label, text, arrow, INK, NERVE } from './kit.mjs';

const save = saver('brain');
const FORE = '#f6cfc0', HIND = '#e6c39a', STEM = '#efd9a2';

/** The brain cut down the middle, front on the left (as in the book). pick: which part stands out. */
const brain = (pick) => {
  const o = (part) => (!pick || part === pick ? 1 : 0.3);
  const folia = [0, 1, 2, 3, 4, 5, 6].map((i) => `<path d="M186 ${158 + i * 6} Q228 ${150 + i * 6} 270 ${158 + i * 6}" fill="none" stroke="#9c7442" stroke-width="1.3"/>`).join('');
  return `
<defs><clipPath id="cb"><ellipse cx="228" cy="180" rx="40" ry="25"/></clipPath></defs>
<g opacity="${o('cerebellum')}"><ellipse cx="228" cy="180" rx="40" ry="25" fill="${HIND}" stroke="${INK}" stroke-width="2"/><g clip-path="url(#cb)">${folia}</g></g>
<g opacity="${o('medulla')}">
<path d="M162 156 C170 176 172 204 177 232 L199 232 C196 204 196 176 192 156 Z" fill="${STEM}" stroke="${INK}" stroke-width="2"/>
<ellipse cx="180" cy="178" rx="15" ry="13" fill="${STEM}" stroke="${INK}" stroke-width="1.5"/>
<rect x="179" y="232" width="18" height="62" fill="${NERVE}" stroke="${INK}" stroke-width="2"/>
</g>
<g opacity="${o('fore')}">
<path d="M30 165 C10 120 25 55 95 40 C160 26 235 38 262 85 C278 115 270 146 240 156 L200 154 C178 153 165 166 140 170 C100 178 55 180 30 165 Z" fill="${FORE}" stroke="${INK}" stroke-width="2"/>
<path d="M48 120 q12 -18 26 -4 t26 -6 M70 78 q14 -14 28 0 t28 -4 M130 60 q16 -12 30 2 t30 -2 M150 100 q14 -12 28 2 t26 0 M208 76 q12 -6 22 8 M60 150 q18 -10 32 0 t30 -4 M210 120 q14 -10 26 4" fill="none" stroke="#b9786a" stroke-width="1.6"/>
</g>`;
};

// 1. Fore-brain and cerebellum.
save('forebrain', `${brain('fore')}
${label(150, 70, 282, 44, 'Fore-brain')}
${label(222, 125, 282, 120, 'Wide|folds')}
${text(16, 214, 'Front', { size: 16 })}${arrow('M64 226 L18 226', INK, 2)}`);
save('cerebellum', `${brain('cerebellum')}
${label(246, 182, 282, 196, 'Cerebellum')}
${label(214, 168, 282, 140, 'Thin, close|folds')}
${text(16, 214, 'Front', { size: 16 })}${arrow('M64 226 L18 226', INK, 2)}
${text(232, 252, 'Hind-brain,', { size: 16 })}${text(232, 270, 'at the back', { size: 16 })}`);
save('medulla', `${brain('medulla')}
${label(186, 214, 282, 214, 'Medulla')}
${label(188, 268, 282, 268, 'Spinal cord')}
${label(168, 182, 112, 196, 'Pons', 'end')}
${text(16, 214, 'Front', { size: 16 })}${arrow('M64 226 L18 226', INK, 2)}`);

// 2. Voluntary and involuntary actions: who gives the order.
const small = (pick) => `<g transform="translate(0 0) scale(0.62)">${brain(pick)}</g>`;
const box = (x, y, w, t) => `<rect x="${x}" y="${y}" width="${w}" height="40" rx="8" fill="#fff8e6" stroke="${INK}" stroke-width="1.5"/>${text(x + w / 2, y + 26, t, { anchor: 'middle', size: 18 })}`;
save('voluntary', `${small('fore')}
${label(70, 40, 190, 30, 'Fore-brain: we|think and decide')}
${arrow('M117 184 L117 236 L160 236', INK, 2.5)}
${box(164, 216, 176, 'Leg muscles')}
${text(214, 286, 'Kicking a ball', { anchor: 'middle', bold: true })}
${text(150, 166, 'Spinal cord', { size: 16 })}${arrow('M146 162 L126 166', INK, 1.5)}`);
save('involuntary', `${small('medulla')}
${label(114, 125, 190, 116, 'Medulla|(hind-brain)')}
${arrow('M122 138 C160 150 170 178 196 178', INK, 2.5)}${arrow('M122 138 C150 170 160 224 196 226', INK, 2.5)}${arrow('M122 138 C150 190 150 270 196 274', INK, 2.5)}
${box(200, 158, 184, 'Heart beat')}${box(200, 206, 184, 'Blood pressure')}${box(200, 254, 184, 'Salivation')}
${text(14, 214, 'No thinking', { size: 18 })}${text(14, 236, 'needed', { size: 18 })}`);

// 3. Central and peripheral nervous system on a plain body outline.
const body = `<path d="M150 14 C132 14 124 28 124 44 C124 62 136 74 150 74 C164 74 176 62 176 44 C176 28 168 14 150 14Z M140 74 L140 84 C112 88 100 96 96 118 L84 196 L100 198 L114 124 L116 196 L120 290 L144 290 L148 200 L152 200 L156 290 L180 290 L184 196 L186 124 L200 198 L216 196 L204 118 C200 96 188 88 160 84 L160 74Z" fill="#f7efe6" stroke="${INK}" stroke-width="1.6" stroke-linejoin="round"/>`;
const cns = (o) => `<g opacity="${o}"><ellipse cx="150" cy="40" rx="20" ry="16" fill="${FORE}" stroke="${INK}" stroke-width="2"/><rect x="146" y="56" width="8" height="134" rx="4" fill="${NERVE}" stroke="${INK}" stroke-width="1.6"/></g>`;
const nerves = (o) => `<g opacity="${o}" fill="none" stroke="#c99a10" stroke-width="2.2" stroke-linecap="round">
<path d="M146 96 C128 98 112 104 104 130 L92 192"/><path d="M154 96 C172 98 188 104 196 130 L208 192"/>
<path d="M148 186 C140 210 136 250 132 286"/><path d="M152 186 C160 210 164 250 168 286"/>
<path d="M146 120 L122 128 M154 120 L178 128 M146 146 L124 156 M154 146 L176 156"/>
<path d="M136 46 L126 58 M164 46 L174 58"/></g>`;
save('cns', `${body}${nerves(0.25)}${cns(1)}
${label(162, 34, 236, 30, 'Brain')}
${label(152, 150, 236, 130, 'Spinal cord')}
${text(232, 210, 'In the middle;', { size: 17 })}${text(232, 230, 'skull and', { size: 17 })}${text(232, 250, 'backbone', { size: 17 })}${text(232, 270, 'protect them', { size: 17 })}`);
save('pns', `${body}${cns(0.3)}${nerves(1)}
${label(172, 56, 236, 40, 'Cranial nerves')}
${label(202, 168, 236, 120, 'Spinal nerves')}
${text(232, 210, 'Branch out to', { size: 17 })}${text(232, 230, 'all parts of', { size: 17 })}${text(232, 250, 'the body', { size: 17 })}`);
console.log('drew brain diagrams');
