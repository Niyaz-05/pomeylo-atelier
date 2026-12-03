// Collects the preferred photo of every need from the four group lists into one approval list.
const fs = require('fs');
const dir = require('path').join(__dirname, '../../docs/photos') + '/';
const SKIP = [
  [/goit(re|er)/i, 'shows an identifiable person'],
  [/sweat/i, null],
  [/cannabis|hemp/i, 'cannabis seedlings, not suited to a school lesson'],
  [/negro/i, 'dated racial term in the name'],
];
const pilots = fs.readFileSync(dir + 'pilots.md', 'utf8');
const lessons = [], byFile = new Map(), skipped = [], problems = [];
for (const g of ['a', 'b', 'c', 'd']) {
  let lesson = null, need = null, taken = false, entry = null;
  const flush = () => {
    if (!entry) return;
    const e = entry; entry = null;
    const text = e.lines.join('\n');
    const original = (text.match(/Original:\s*(\S+)/) || [])[1];
    const bytes = (text.match(/\(([\d,]+) bytes\)/) || [])[1];
    const licence = (text.match(/bytes\),\s*([^\n]+?)\s*$/m) || [])[1];
    const author = (text.match(/Author:\s*([^\n]+)/) || [])[1] || '';
    if (!original || !bytes) { problems.push(`${g}: ${e.lesson} / ${e.need}: ${e.file}`); return; }
    const hit = SKIP.find(([re]) => re.test(e.file) || re.test(text));
    if (hit) {
      const why = hit[1] || (/identifiable|named person/i.test(text) ? 'shows an identifiable person' : null);
      if (why) { skipped.push(`${e.lesson}: ${e.file} (${why})`); return; }
    }
    const url = original.split('?')[0];
    const item = { file: e.file, url, bytes: Number(bytes.replace(/,/g, '')), licence, author: author.trim(), need: e.need, lesson: e.lesson, pilot: pilots.includes(e.file) };
    if (byFile.has(e.file)) { item.shared = true; } else byFile.set(e.file, item);
    e.bucket.items.push(item);
  };
  for (const line of fs.readFileSync(`${dir}group-${g}.md`, 'utf8').split(/\r?\n/)) {
    let m;
    if ((m = line.match(/^## (.+)/))) {
      flush();
      const name = m[1].replace(/^Lesson \d+:\s*/, '').trim();
      lesson = /gaps|download/i.test(name) ? null : { name, items: [] };
      if (lesson) lessons.push(lesson);
      need = null;
    } else if ((m = line.match(/^### (.+)/))) {
      flush();
      need = /^gaps/i.test(m[1]) ? null : m[1].replace(/^[\d.]+\s*/, '').trim();
      taken = false;
    } else if ((m = line.match(/^(\d+)\.\s+`(File:[^`]+)`/))) {
      flush();
      if (lesson && need && !taken) { taken = true; entry = { file: m[2], lesson: lesson.name, need, bucket: lesson, lines: [line] }; }
    } else if (entry) entry.lines.push(line);
  }
  flush();
}
const mb = (n) => (n / 1e6).toFixed(2);
const unique = [...byFile.values()];
const wanted = unique.filter((i) => !i.pilot);
const total = wanted.reduce((s, i) => s + i.bytes, 0);
let out = `# Photos waiting for approval\n\nSource: Wikimedia Commons (upload.wikimedia.org), original files. **Nothing here is downloaded yet.**\n\n**${wanted.length} files, ${mb(total)} MB.** Full details (author, link, backup, gaps): \`group-a.md\` to \`group-d.md\`.\n`;
for (const l of lessons) {
  out += `\n## ${l.name}\n\n| Shows | File | MB | Licence |\n|---|---|---|---|\n`;
  for (const i of l.items) out += `| ${i.need} | [${i.file.replace(/^File:/, '').replace(/\|/g, '/')}](https://commons.wikimedia.org/wiki/${encodeURI(i.file.replace(/ /g, '_')).replace(/\(/g, '%28').replace(/\)/g, '%29')}) | ${i.pilot ? 'already have' : i.shared ? 'counted above' : mb(i.bytes)} | ${i.licence} |\n`;
}
out += `\n## Left out on purpose\n\n${skipped.map((s) => '- ' + s).join('\n') || '- none'}\n`;
fs.writeFileSync(dir + 'DOWNLOADS.md', out);
fs.writeFileSync(__dirname + '/downloads.json', JSON.stringify(wanted, null, 1));
console.log({ lessons: lessons.map((l) => `${l.name} ${l.items.length}`), files: wanted.length, mb: mb(total), pilot: unique.length - wanted.length, skipped, problems });
const hosts = new Set(wanted.map((i) => new URL(i.url).host)); console.log([...hosts], 'licences:', [...new Set(wanted.map((i) => i.licence))]);
console.log('biggest', wanted.sort((a, b) => b.bytes - a.bytes).slice(0, 4).map((i) => i.file + ' ' + mb(i.bytes)));
