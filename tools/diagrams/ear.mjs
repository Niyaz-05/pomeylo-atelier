// Draws the Ear lesson's "differentiate" diagrams: simple labelled line drawings, the way a student draws them
// in an exam. Our own drawings, made after NCERT Class 9 Ch. 10 (Figs. 10.18, 10.20, 10.24), not copies of them.
// Run: node tools/diagrams/ear.mjs  → lessons/ear/public/img/diff/*.svg
import { saver, label, text, arrow, INK, RED, BLUE, PALE, NERVE } from './kit.mjs';

const save = saver('ear');
const WAVE = '#2f6fb3';

/** A sine wave from x0 to x1 around y, with wavelength len and amplitude amp. */
const wave = (x0, x1, y, len, amp, color = WAVE, w = 3) => {
  const pts = [];
  for (let x = x0; x <= x1; x += 2) pts.push(`${x},${(y - Math.sin(((x - x0) / len) * Math.PI * 2) * amp).toFixed(1)}`);
  return `<polyline points="${pts.join(' ')}" fill="none" stroke="${color}" stroke-width="${w}" stroke-linejoin="round"/>`;
};
const axes = (y0, y1) => `${arrow(`M30 ${y1} L30 ${y0}`, INK, 1.8)}${arrow(`M30 ${(y0 + y1) / 2} L384 ${(y0 + y1) / 2}`, INK, 1.8)}
${text(36, y0 + 8, 'Density', { size: 16 })}${text(384, (y0 + y1) / 2 + 22, 'Distance', { size: 16, anchor: 'end' })}`;

// 1. Infrasound and ultrasound on the scale of frequencies.
const scale = (pick) => {
  const zone = (x, w, fill, on) => `<rect x="${x}" y="196" width="${w}" height="36" fill="${fill}" stroke="${INK}" stroke-width="1.5" opacity="${on ? 1 : 0.35}"/>`;
  return `${zone(14, 100, '#d9e6f5', pick === 'infra')}${zone(114, 172, '#e8f3dc', false)}${zone(286, 100, '#f8dccf', pick === 'ultra')}
${text(200, 220, 'Humans hear', { anchor: 'middle', size: 17 })}
<line x1="114" y1="190" x2="114" y2="240" stroke="${INK}" stroke-width="2"/><line x1="286" y1="190" x2="286" y2="240" stroke="${INK}" stroke-width="2"/>
${text(114, 262, '20 Hz', { anchor: 'middle', size: 17, bold: true })}${text(286, 262, '20,000 Hz', { anchor: 'middle', size: 17, bold: true })}
${arrow('M150 288 L250 288', INK, 1.8)}${text(144, 293, 'Lower', { anchor: 'end', size: 16 })}${text(256, 293, 'Higher frequency', { size: 16 })}`;
};
save('infrasound', `${scale('infra')}
${wave(20, 380, 90, 300, 40)}
${text(64, 220, 'Infra', { anchor: 'middle', size: 17, bold: true })}
${label(64, 196, 70, 160, 'Below 20 Hz')}
${text(200, 24, 'Few vibrations each second', { anchor: 'middle', size: 18 })}
${text(390, 160, 'Elephants hear it', { anchor: 'end', size: 17 })}`);
save('ultrasound', `${scale('ultra')}
${wave(20, 380, 90, 22, 40)}
${text(336, 220, 'Ultra', { anchor: 'middle', size: 17, bold: true })}
${label(336, 196, 330, 160, 'Above 20,000 Hz', 'end')}
${text(200, 24, 'Very many vibrations each second', { anchor: 'middle', size: 18 })}
${text(10, 160, 'Bats, dogs,', { size: 17 })}${text(10, 180, 'dolphins hear it', { size: 17 })}`);

// 2. Loud and soft sound: amplitude.
const ampArrow = (x, y, a) => `<line x1="${x}" y1="${y}" x2="${x}" y2="${y - a}" stroke="${RED}" stroke-width="2"/><path d="M${x - 5} ${y - a + 8} L${x} ${y - a} L${x + 5} ${y - a + 8}" fill="none" stroke="${RED}" stroke-width="2"/>`;
save('loud', `${axes(40, 260)}${wave(30, 305, 150, 110, 80)}
${ampArrow(57.5, 150, 80)}${label(60, 110, 110, 56, 'Large amplitude')}
${text(200, 286, 'Loud sound, more energy', { anchor: 'middle', size: 18, bold: true })}`);
save('soft', `${axes(40, 260)}${wave(30, 305, 150, 110, 24)}
${ampArrow(57.5, 150, 24)}${label(60, 130, 110, 80, 'Small amplitude')}
${text(200, 286, 'Soft sound, less energy', { anchor: 'middle', size: 18, bold: true })}`);

// 3. High pitch and low pitch: frequency.
const lam = (x0, len, y) => `<path d="M${x0} ${y} L${x0 + len} ${y}" stroke="${RED}" stroke-width="2"/><path d="M${x0} ${y - 6} L${x0} ${y + 6} M${x0 + len} ${y - 6} L${x0 + len} ${y + 6}" stroke="${RED}" stroke-width="2"/>${text(x0 + len / 2, y - 8, 'λ', { anchor: 'middle', color: RED, bold: true })}`;
save('high-pitch', `${axes(40, 240)}${wave(30, 310, 140, 40, 50)}
${lam(40, 40, 222)}${text(96, 228, 'Short wavelength', { size: 17 })}
${text(200, 280, 'High frequency: shrill sound', { anchor: 'middle', size: 18, bold: true })}
${text(330, 30, 'e.g. a whistle', { anchor: 'end', size: 17 })}`);
save('low-pitch', `${axes(40, 240)}${wave(30, 310, 140, 160, 50)}
${lam(70, 160, 222)}${text(240, 228, 'Long wavelength', { size: 17 })}
${text(200, 280, 'Low frequency: deep sound', { anchor: 'middle', size: 18, bold: true })}
${text(330, 30, 'e.g. thunder', { anchor: 'end', size: 17 })}`);

// 4. Eardrum and cochlea in a simple ear (after Fig. 10.24).
const ear = (pick) => {
  const o = (p) => (pick === p ? 1 : 0.35);
  const spiral = (() => { const pts = []; for (let t = 0; t < 5.2 * Math.PI; t += 0.2) { const r = 32 - t * 1.75; pts.push(`${(276 + Math.cos(t) * r).toFixed(1)},${(170 + Math.sin(t) * r).toFixed(1)}`); } return pts.join(' '); })();
  return `<path d="M64 60 C20 60 14 120 30 160 C40 190 30 230 60 250 C86 266 100 230 92 200 L92 150 C110 140 104 70 64 60Z" fill="${PALE}" stroke="${INK}" stroke-width="2"/>
<path d="M88 150 L176 146 L176 176 L88 172Z" fill="#f6e1cf" stroke="${INK}" stroke-width="1.8"/>
<g opacity="${o('drum')}"><ellipse cx="180" cy="161" rx="6" ry="24" fill="#c8b6ad" stroke="${INK}" stroke-width="${pick === 'drum' ? 3 : 1.5}"/></g>
<path d="M186 150 L200 144 L204 156 M204 156 L216 150 L220 162 M220 162 L232 166 L236 178" fill="none" stroke="#9c7a40" stroke-width="5" stroke-linecap="round"/>
<g opacity="${o('cochlea')}"><circle cx="276" cy="170" r="38" fill="#f3e2c4" stroke="${INK}" stroke-width="${pick === 'cochlea' ? 3 : 1.5}"/><polyline points="${spiral}" fill="none" stroke="#9c7a40" stroke-width="3"/></g>
<path d="M312 156 C340 140 360 120 392 112" fill="none" stroke="${NERVE}" stroke-width="7"/><path d="M312 156 C340 140 360 120 392 112" fill="none" stroke="${INK}" stroke-width="1" />
${arrow('M8 120 L40 140', BLUE, 2.5)}${text(8, 108, 'Sound', { size: 16, color: BLUE })}`;
};
save('eardrum', `${ear('drum')}
${label(180, 140, 170, 60, 'Eardrum: thin|membrane', 'start')}
${label(212, 152, 230, 250, 'Tiny bones')}
${text(14, 286, 'Vibrates when sound arrives', { size: 18 })}`);
save('cochlea', `${ear('cochlea')}
${label(290, 150, 300, 60, 'Cochlea')}
${label(372, 118, 386, 210, 'To brain', 'end')}
${text(14, 270, 'Changes vibrations into', { size: 18 })}${text(14, 292, 'electrical signals', { size: 18 })}`);
console.log('drew ear diagrams');
