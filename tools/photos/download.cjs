// Downloads the approved list into atelier/raw/<lesson>/, one at a time, and checks each file.
const fs = require('fs'), path = require('path');
const items = require('./downloads.json');
const raw = require('path').join(__dirname, '../../raw');
const folder = (lesson) => {
  const word = lesson.toLowerCase();
  if (word.startsWith('neuron')) return 'neuron';
  if (word.startsWith('reproductive')) return 'reproductive';
  return word.replace(/[^a-z]+/g, '-').replace(/^-|-$/g, '');
};
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
const kind = (b) => b[0] === 0xff && b[1] === 0xd8 ? 'jpg' : b.subarray(1, 4).toString() === 'PNG' ? 'png' : ['II*\0', 'MM\0*'].includes(b.subarray(0, 4).toString('latin1')) ? 'tif' : b.subarray(0, 3).toString() === 'GIF' ? 'gif' : null;
(async () => {
  const done = {}, failed = [];
  const names = new Set();
  for (const [n, item] of items.entries()) {
    const url = new URL(item.url);
    if (url.protocol !== 'https:' || url.host !== 'upload.wikimedia.org') { failed.push(item.file + ' (unexpected address)'); continue; }
    const lesson = folder(item.lesson), dir = path.join(raw, lesson);
    fs.mkdirSync(dir, { recursive: true });
    let base = item.need.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 60);
    while (names.has(lesson + '/' + base)) base += '-2';
    names.add(lesson + '/' + base);
    const list = (done[lesson] ||= []);
    const had = ['jpg', 'png', 'tif', 'gif'].map((e) => path.join(dir, `${base}.${e}`)).find((f) => fs.existsSync(f) && fs.statSync(f).size === item.bytes);
    if (had) { list.push({ saved: path.basename(had), ...item }); continue; }
    let problem = '';
    for (let go = 0; go < 6; go++) {
      try {
        const res = await fetch(url, { headers: { 'User-Agent': 'photo-download/1.0' }, redirect: 'error' });
        if (res.status === 429 || res.status >= 500) { problem = 'status ' + res.status; await wait(Math.max(Number(res.headers.get('retry-after')) * 1000 || 0, 20000 * (go + 1))); continue; }
        if (!res.ok) { problem = 'status ' + res.status; break; }
        const data = Buffer.from(await res.arrayBuffer()), type = kind(data);
        if (!type) { problem = 'not a picture'; break; }
        if (data.length !== item.bytes) { problem = `size ${data.length} instead of ${item.bytes}`; break; }
        fs.writeFileSync(path.join(dir, `${base}.${type}`), data, { flag: 'wx' });
        list.push({ saved: `${base}.${type}`, ...item }); problem = '';
        break;
      } catch (e) { problem = String(e.cause?.message || e.message); await wait(10000); }
    }
    if (problem) failed.push(`${lesson}: ${item.file} (${problem})`);
    console.log(`${n + 1}/${items.length} ${lesson}/${base} ${problem || 'ok'}`);
    await wait(4000);
  }
  for (const [lesson, list] of Object.entries(done)) fs.writeFileSync(path.join(raw, lesson, 'manifest.json'), JSON.stringify(list, null, 1));
  console.log('saved', Object.values(done).flat().length, 'failed', failed.length);
  failed.forEach((f) => console.log('FAILED', f));
})();
