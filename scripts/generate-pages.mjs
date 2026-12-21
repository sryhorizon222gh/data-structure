#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const siteRoot = path.resolve(__dirname, '..');
const catalogPath = path.join(siteRoot, 'assets', 'catalog.js');

const ctx = { globalThis: {} };
vm.runInNewContext(fs.readFileSync(catalogPath, 'utf8'), ctx);
const course = ctx.globalThis.COURSE;

if (!Array.isArray(course) || course.length === 0) {
  throw new Error('Failed to load COURSE from assets/catalog.js');
}

const pad = n => String(n).padStart(2, '0');
const esc = s => String(s).replace(/[&<>"']/g, c => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
})[c]);

function scriptTags(ch, prefix) {
  const num = pad(ch.number);
  const diagrams = ['diagrams-1', 'diagrams-2'];
  const scripts = ch.number === 6
    ? [...diagrams, 'ch06/legacy-quizzes', 'ch06/shared', 'ch06/widgets',
      'ch06/01-tree-basics', 'ch06/02-properties', 'ch06/03-storage-ops',
      'ch06/04-traversal', 'ch06/05-threaded', 'ch06/06-heap', 'ch06/07-huffman',
      'ch06/08-forest', 'ch06/09-union-find', num]
    : [num, ...diagrams];
  return ['lab', 'catalog', ...scripts, 'site'].map(file =>
    `<script defer src="${prefix}assets/${file}.js"></script>`).join('\n');
}

function chapterPageHTML(ch) {
  const num = pad(ch.number);
  const title = esc(ch.title);
  return `<!doctype html>
<html lang="zh-CN">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>第 ${ch.number} 章 ${title}｜结构实验室</title>
<link rel="stylesheet" href="../assets/site.css">
<script>
(function(){
  var h = location.hash && location.hash.slice(1);
${ch.number === 6 ? `  var routes = ${JSON.stringify({...Object.fromEntries(ch.lessons.map(({id}) => [id, id])), ...ch.legacyRedirects})};
  h = Object.hasOwn(routes, h) ? routes[h] : '';
` : ''}  if (h && /^[a-z0-9-]+$/i.test(h)) {
    location.replace('${num}/' + h + '.html');
  }
})();
</script>
${scriptTags(ch, '../')}
</head>
<body data-chapter="${ch.number}" data-page="chapter">
<a class="skip" href="#main">跳到正文</a>
<header class="site-header"></header>
<div class="backdrop" aria-hidden="true"></div>
<div class="site-shell">
<nav class="sidebar" id="directory" aria-label="课程导航"></nav>
<main class="main" id="main" tabindex="-1"><noscript><h1>第 ${ch.number} 章 ${title}</h1><p>请启用 JavaScript 以浏览课程目录与可视化讲解。</p></noscript></main>
</div>
</body>
</html>
`;
}

function lessonPageHTML(ch, lesson) {
  const title = esc(lesson.title);
  const chTitle = esc(ch.title);
  const id = esc(lesson.id);
  return `<!doctype html>
<html lang="zh-CN">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${title}｜第 ${ch.number} 章 ${chTitle}｜结构实验室</title>
<link rel="stylesheet" href="../../assets/site.css">
${scriptTags(ch, '../../')}
</head>
<body data-chapter="${ch.number}" ${lesson.topic ? `data-topic="${id}" data-page="topic"` : `data-lesson="${id}" data-page="lesson"`}>
<a class="skip" href="#main">跳到正文</a>
<header class="site-header"></header>
<div class="backdrop" aria-hidden="true"></div>
<div class="site-shell">
<nav class="sidebar" id="directory" aria-label="课程导航"></nav>
<main class="main" id="main" tabindex="-1"><noscript><h1>${title}</h1><p>请启用 JavaScript 以浏览可视化讲解。</p></noscript></main>
</div>
</body>
</html>
`;
}

let totalLessons = 0;
for (const ch of course) {
  const num = pad(ch.number);
  const chapterFile = path.join(siteRoot, 'chapters', `${num}.html`);
  fs.writeFileSync(chapterFile, chapterPageHTML(ch), 'utf8');

  const dir = path.join(siteRoot, 'chapters', num);
  fs.mkdirSync(dir, { recursive: true });

  const expected = new Set();
  for (const lesson of ch.lessons) {
    const file = `${lesson.id}.html`;
    expected.add(file);
    fs.writeFileSync(path.join(dir, file), lessonPageHTML(ch, lesson), 'utf8');
    totalLessons++;
  }

  if (ch.number === 6 || ch.topicPages) {
    const branches = new Map();
    for (const lesson of ch.lessons) {
      const segments = lesson.path ?? (lesson.subgroup ? [lesson.group, lesson.subgroup] : [lesson.group]);
      segments.forEach((_, i) => {
        const key = segments.slice(0, i + 1).join('/');
        branches.set(key, (branches.get(key) ?? 0) + 1);
      });
    }
    for (const [key, count] of branches) {
      if (count < 2) continue;
      const slug = ch.topicSlugs?.[key] ??
        key.split('').map(char => char.charCodeAt(0).toString(16).padStart(4, '0')).join('');
      const file = `topic-${slug}.html`;
      expected.add(file);
      fs.writeFileSync(path.join(dir, file), lessonPageHTML(ch, {id: slug, title: key.split('/').at(-1), topic: true}), 'utf8');
    }
  }

  for (const existing of fs.readdirSync(dir)) {
    if (existing.endsWith('.html') && !expected.has(existing)) {
      fs.unlinkSync(path.join(dir, existing));
    }
  }
}

console.log(`Generated ${course.length} chapter directory pages and ${totalLessons} isolated lesson pages.`);
