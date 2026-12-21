(function () {
  "use strict";

  const D = globalThis.DS;
  const catalog = globalThis.COURSE || [];
  const pageType = document.body.dataset.page || (Number(document.body.dataset.chapter) ? 'chapter' : 'home');
  const current = Number(document.body.dataset.chapter || 0);
  const currentLessonId = document.body.dataset.lesson || '';
  const root = ['lesson', 'topic'].includes(pageType) ? '../../' : pageType === 'chapter' ? '../' : '';
  const currentTopic = document.body.dataset.topic;
  const main = document.querySelector('main');

  const by = (selector, node = document) => node.querySelector(selector);
  const els = (selector, node = document) => [...node.querySelectorAll(selector)];
  const escape = value => String(value ?? '').replace(/[&<>"']/g,
    c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'})[c]);
  const pad = n => String(n).padStart(2, '0');
  const chapterHref = (n, hash = '') => root + 'chapters/' + pad(n) + '.html' + (hash ? '#' + hash : '');
  const lessonHref = (n, id) => root + 'chapters/' + pad(n) + '/' + id + '.html';

  const allLessons = [];
  catalog.forEach(ch => {
    ch.lessons.forEach((item, idx) => {
      allLessons.push({
        chapter: ch.number,
        chapterTitle: ch.title,
        indexInChapter: idx,
        ...item
      });
    });
  });

  const icons = {
    logo: '<path d="M12 7v4m-6 5v-3a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v3"/><rect x="9" y="2" width="6" height="5" rx="1"/><rect x="3" y="16" width="6" height="5" rx="1"/><rect x="15" y="16" width="6" height="5" rx="1"/>',
    home: '<path d="m3 10 9-7 9 7v10a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"/>',
    menu: '<path d="M4 6h16M4 12h16M4 18h16"/>',
    sidebar: '<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M9 4v16"/>',
    chevron: '<path d="m9 6 6 6-6 6"/>',
    arrow: '<path d="M5 12h14m-5-5 5 5-5 5"/>',
    back: '<path d="M19 12H5m5-5-5 5 5 5"/>',
    reset: '<path d="M3 12a9 9 0 1 1 2.6 6.4M3 6v6h6"/>',
    play: '<polygon points="7 5 19 12 7 19 7 5" fill="currentColor" stroke="none"/>',
    pause: '<rect x="6" y="5" width="4" height="14" fill="currentColor" stroke="none"/><rect x="14" y="5" width="4" height="14" fill="currentColor" stroke="none"/>',
    code: '<path d="m7 8-4 4 4 4m10-8 4 4-4 4M14 5l-4 14"/>'
  };
  const icon = key => '<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + icons[key] + '</svg>';

  const modeLabels = {
    concept: '概念对照',
    formula: '推导与规律',
    pointer: '指针与链接',
    recursion: '递归调用栈',
    algorithm: '过程演进',
    class: 'C++ 类实现'
  };

  function getLessonPath(lesson) {
    if (Array.isArray(lesson.path)) return lesson.path;
    return lesson.subgroup ? [lesson.group, lesson.subgroup] : [lesson.group];
  }

  function buildHierarchy(lessons) {
    const rootNode = {children: [], lessons: [], count: 0};
    lessons.forEach(lesson => {
      const segments = getLessonPath(lesson);
      let node = rootNode;
      node.count++;
      for (const name of segments) {
        let last = node.children.find(child => child.name === name);
        if (!last) {
          last = {name, path: [...(node.path || []), name], children: [], lessons: [], count: 0};
          node.children.push(last);
        }
        last.count++;
        node = last;
      }
      node.lessons.push(lesson);
    });
    return rootNode;
  }

  const topicSlug = (path, chapter) => chapter.topicSlugs?.[path.join('/')] ??
    path.join('/').split('').map(char => char.charCodeAt(0).toString(16).padStart(4, '0')).join('');
  function topicPath(node, chapter, slug) {
    if (node.path && node.count >= 2 && topicSlug(node.path, chapter) === slug) return node.path;
    for (const child of node.children) {
      const found = topicPath(child, chapter, slug);
      if (found) return found;
    }
    return null;
  }
  const topicHref = (chapter, slug) => lessonHref(chapter, 'topic-' + slug);

  function treeContainsCurrent(node, chapterNum) {
    if (chapterNum !== current) return false;
    if (currentTopic && node.path && topicSlug(node.path, catalog[chapterNum - 1]) === currentTopic) return true;
    if (node.lessons.some(l => l.id === currentLessonId)) return true;
    return node.children.some(child => treeContainsCurrent(child, chapterNum));
  }

  function renderNavTree(node, chapterNum, depth = 1) {
    const chapter = catalog[chapterNum - 1];
    let html = '';
    let branches = '';
    for (const child of node.children) {
      const open = treeContainsCurrent(child, chapterNum) || (pageType === 'chapter' && chapterNum === current && depth === 1);
      const slug = topicSlug(child.path, chapter);
      const link = child.count >= 2 && (chapterNum === 6 || chapter.topicPages)
        ? '<a class="nav-topic" href="' + topicHref(chapterNum, slug) + '"' +
          (current === chapterNum && currentTopic === slug ? ' aria-current="page"' : '') +
          ' aria-label="连读' + escape(child.name) + '">连读</a>' : '';
      branches += '<details class="nav-branch" data-depth="' + depth + '"' + (open ? ' open' : '') + '>' +
        '<summary>' + icon('chevron') + '<span>' + escape(child.name) + '</span>' +
        link + '</summary>' +
        '<div class="nav-branch-body">' + renderNavTree(child, chapterNum, depth + 1) + '</div></details>';
    }
    for (const lesson of node.lessons) {
      const isActive = chapterNum === current && lesson.id === currentLessonId;
      html += '<a class="nav-lesson" data-lesson="' + escape(lesson.id) + '" data-title="' +
        escape((lesson.title + ' ' + getLessonPath(lesson).join(' ')).toLowerCase()) + '" href="' +
        lessonHref(chapterNum, lesson.id) + '"' + (isActive ? ' aria-current="page"' : '') + '>' +
        escape(lesson.title) + '</a>';
    }
    return chapterNum === 6 || chapter.topicPages ? html + branches : branches + html;
  }

  // Header
  by('header').innerHTML =
    '<div class="header-left">' +
      '<button class="sidebar-toggle" type="button" aria-controls="directory" aria-expanded="true" title="折叠或展开课程目录（快捷键 [）">' +
        icon('sidebar') + '<span>目录</span></button>' +
      '<a class="brand" href="' + root + 'index.html"><span class="brand-icon">' + icon('logo') + '</span>结构实验室</a>' +
    '</div>' +
    '<div class="header-links">' +
      (current ? '<a href="' + chapterHref(current) + '">第 ' + current + ' 章目录</a>' : '') +
      '<a href="' + root + 'index.html">全部章节</a>' +
      '<a href="' + root + 'coverage.html">课件页码</a>' +
      '<span class="header-note">C++17 离线版</span>' +
    '</div>';

  // Multi-level Sidebar
  by('#directory').innerHTML =
    '<div class="side-top">' +
      '<a class="side-home" href="' + root + 'index.html"' + (pageType === 'home' ? ' aria-current="page"' : '') + '>' +
        icon('home') + '课程首页</a>' +
      '<input class="side-search" type="search" aria-label="按名称筛选知识点" placeholder="筛选知识点（如 KMP、链表）…">' +
    '</div>' +
    '<div class="nav-chapters">' +
    catalog.map(c => {
      const tree = buildHierarchy(c.lessons);
      const isCurrentChapter = current === c.number;
      return '<div class="nav-chapter' + (isCurrentChapter ? ' is-current' : '') + '" data-chapter="' + c.number + '">' +
        '<div class="nav-chapter-row">' +
          '<a class="nav-chapter-link" href="' + chapterHref(c.number) + '"' +
          (pageType === 'chapter' && isCurrentChapter ? ' aria-current="page"' : '') + '>' +
            '<span class="num">' + pad(c.number) + '</span><span>' + escape(c.title) + '</span></a>' +
          '<button class="nav-toggle" type="button" aria-label="展开或收起第 ' + c.number + ' 章目录" aria-controls="topics-' +
          c.number + '" aria-expanded="' + isCurrentChapter + '">' + icon('chevron') + '</button>' +
        '</div>' +
        '<div class="nav-tree" id="topics-' + c.number + '"' + (isCurrentChapter ? '' : ' hidden') + '>' +
          renderNavTree(tree, c.number, 1) +
        '</div></div>';
    }).join('') +
    '</div><p class="side-search-empty" hidden>未找到匹配的知识点。</p>';

  const sidebar = by('#directory');
  const restoreSidebar = () => {
    try { sidebar.scrollTop = Number(sessionStorage.getItem('ds-side-scroll')) || 0; } catch {}
    const active = by('[aria-current="page"]', sidebar);
    if (!active?.getClientRects().length) return;
    const item = active.getBoundingClientRect();
    const viewport = sidebar.getBoundingClientRect();
    sidebar.scrollTop += Math.min(0, item.top - viewport.top) +
      Math.max(0, item.bottom - viewport.bottom);
  };
  function saveSidebarScroll() {
    if (!sidebar.clientHeight) return;
    try { sessionStorage.setItem('ds-side-scroll', String(sidebar.scrollTop)); } catch {}
  }
  sidebar.addEventListener('scroll', saveSidebarScroll, {passive: true});
  sidebar.addEventListener('click', event => {
    if (event.target.closest('a')) saveSidebarScroll();
  });
  requestAnimationFrame(restoreSidebar);

  // Sidebar collapse (desktop + mobile)
  const toggleBtn = by('.sidebar-toggle');
  const compact = matchMedia('(max-width: 900px)');
  const SIDE_KEY = 'ds-lab-sidebar-collapsed';

  function readStorage(key) {
    try { return localStorage.getItem(key); } catch { return null; }
  }
  function writeStorage(key, value) {
    try { localStorage.setItem(key, value); } catch {}
  }

  function setDesktopSidebar(collapsed) {
    document.body.classList.toggle('sidebar-collapsed', collapsed);
    toggleBtn.setAttribute('aria-expanded', String(!collapsed));
    by('span', toggleBtn).textContent = collapsed ? '展开目录' : '目录';
    writeStorage(SIDE_KEY, collapsed ? '1' : '0');
  }

  function openMobileNav(open, focus = false) {
    document.body.classList.toggle('nav-open', open);
    toggleBtn.setAttribute('aria-expanded', String(open));
    by('span', toggleBtn).textContent = open ? '关闭目录' : '目录';
    main.inert = open && compact.matches;
    if (open) requestAnimationFrame(restoreSidebar);
    if (focus) (open ? by('.sidebar a[aria-current]') || by('.side-home') : toggleBtn).focus();
  }

  if (!compact.matches && readStorage(SIDE_KEY) === '1') {
    setDesktopSidebar(true);
  } else if (compact.matches) {
    toggleBtn.setAttribute('aria-expanded', 'false');
  }

  toggleBtn.addEventListener('click', () => {
    if (compact.matches) openMobileNav(!document.body.classList.contains('nav-open'), true);
    else setDesktopSidebar(!document.body.classList.contains('sidebar-collapsed'));
  });
  by('.backdrop').addEventListener('click', () => openMobileNav(false, true));
  compact.addEventListener('change', () => {
    openMobileNav(false);
    if (!compact.matches) setDesktopSidebar(readStorage(SIDE_KEY) === '1');
  });
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && document.body.classList.contains('nav-open')) {
      openMobileNav(false, true);
      return;
    }
    const tag = event.target?.tagName;
    if (event.key === '[' && !event.metaKey && !event.ctrlKey && !event.altKey && tag !== 'INPUT' && tag !== 'TEXTAREA' && tag !== 'SELECT') {
      if (compact.matches) openMobileNav(!document.body.classList.contains('nav-open'), true);
      else setDesktopSidebar(!document.body.classList.contains('sidebar-collapsed'));
    }
  });

  els('.nav-toggle').forEach(button => button.addEventListener('click', () => {
    const panel = document.getElementById(button.getAttribute('aria-controls'));
    panel.hidden = !panel.hidden;
    button.setAttribute('aria-expanded', String(!panel.hidden));
  }));

  // Sidebar live search
  const searchInput = by('.side-search');
  const searchEmpty = by('.side-search-empty');
  searchInput.addEventListener('input', () => {
    const q = searchInput.value.trim().toLowerCase();
    let totalMatches = 0;
    els('.nav-chapter').forEach(chEl => {
      const chNum = Number(chEl.dataset.chapter);
      const treeEl = by('.nav-tree', chEl);
      const toggle = by('.nav-toggle', chEl);
      const links = els('.nav-lesson', chEl);
      if (!q) {
        chEl.hidden = false;
        links.forEach(a => { a.hidden = false; });
        els('.nav-branch', chEl).forEach(d => {
          d.hidden = false;
          d.open = Boolean(d.querySelector('[aria-current="page"]')) || (pageType === 'chapter' && chNum === current && d.dataset.depth === '1');
        });
        treeEl.hidden = chNum !== current;
        toggle.setAttribute('aria-expanded', String(chNum === current));
        totalMatches += links.length;
        return;
      }
      let chapterMatches = 0;
      links.forEach(a => {
        const hit = a.dataset.title.includes(q);
        a.hidden = !hit;
        if (hit) chapterMatches++;
      });
      els('.nav-branch', chEl).forEach(d => {
        const hasHit = Boolean(d.querySelector('.nav-lesson:not([hidden])'));
        d.hidden = !hasHit;
        d.open = hasHit;
      });
      chEl.hidden = chapterMatches === 0;
      treeEl.hidden = chapterMatches === 0;
      toggle.setAttribute('aria-expanded', String(chapterMatches > 0));
      totalMatches += chapterMatches;
    });
    searchEmpty.hidden = totalMatches > 0;
  });

  // Scroll active link into sidebar view
  requestAnimationFrame(() => {
    const activeLink = by('.sidebar a[aria-current="page"]');
    if (activeLink && activeLink.scrollIntoView) {
      activeLink.scrollIntoView({block: 'center', behavior: 'auto'});
    }
  });

  function footer() {
    return '<footer class="site-footer"><span>结构实验室 · 数据结构可视化讲解</span>' +
      '<a href="' + root + 'coverage.html">课件覆盖与页码对照</a></footer>';
  }

  // Formatting utilities
  const tokenPattern = /(\/\/[^\n]*|\/\*[\s\S]*?\*\/|#\s*(?:include\s*(?:<[^>\n]+>|"[^"\n]+")|(?:ifndef|define|endif|pragma)\b[^\n]*)|"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'|\b(?:int|float|double|long|char|void|bool|string|const|using|namespace|if|else|while|for|switch|case|return|class|struct|enum|public|private|protected|virtual|override|template|typename|auto|new|delete|nullptr|true|false|break|continue|throw|size_t|constexpr|static|explicit|friend|operator|nullopt|union|short|signed|unsigned)\b|\b\d+\b)/g;
  function formatCode(line) {
    let cursor = 0;
    let result = '';
    for (const match of line.matchAll(tokenPattern)) {
      const token = match[0];
      const kind = /^\/[/*]/.test(token) ? 'comment' : token.startsWith('#') ? 'directive' : /^["']/.test(token) ? 'string' : /^\d/.test(token) ? 'number' : 'keyword';
      result += escape(line.slice(cursor, match.index)) +
        '<span class="token-' + kind + '">' + escape(token) + '</span>';
      cursor = match.index + token.length;
    }
    return result + escape(line.slice(cursor));
  }

  function formatMath(expr, escaped = false) {
    const source = escaped ? expr : escape(expr);
    const commands = {
      lceil: '⌈', rceil: '⌉', lfloor: '⌊', rfloor: '⌋', sum: '∑', log: 'log',
      max: 'max', min: 'min', le: '≤', leq: '≤', ge: '≥', geq: '≥', ne: '≠', neq: '≠',
      times: '×', cdot: '·', pm: '±', in: '∈', notin: '∉', cup: '∪', cap: '∩',
      alpha: 'α', beta: 'β', gamma: 'γ', theta: 'θ', omega: 'ω', Omega: 'Ω',
      subset: '⊂', subseteq: '⊆', emptyset: '∅', equiv: '≡', approx: '≈',
      to: '→', rightarrow: '→', Rightarrow: '⇒', leftrightarrow: '↔', Leftrightarrow: '⇔',
      dots: '…', ldots: '…', cdots: '⋯', infty: '∞', forall: '∀', exists: '∃',
      quad: ' ', qquad: '  ', left: '', right: ''
    };
    let index = 0;

    function atom() {
      if (source[index] === '{') {
        index++;
        const content = sequence(true);
        if (source[index] === '}') index++;
        return content;
      }
      const command = source.slice(index).match(/^\\([a-z]+)/i);
      if (command) {
        index += command[0].length;
        const name = command[1];
        if (name === 'frac' && source[index] === '{') {
          const numerator = atom();
          const denominator = source[index] === '{' ? atom() : '';
          return '<span class="math-frac"><span>' + numerator + '</span><span>' +
            denominator + '</span></span>';
        }
        if ((name === 'text' || name === 'mathrm' || name === 'operatorname') && source[index] === '{') {
          return '<span class="math-text">' + atom() + '</span>';
        }
        return Object.hasOwn(commands, name) ? commands[name] : command[0];
      }
      return source[index++] ?? '';
    }

    function sequence(group = false) {
      let html = '';
      while (index < source.length && !(group && source[index] === '}')) {
        let base = atom();
        let sub = '', sup = '';
        while (source[index] === '_' || source[index] === '^') {
          const operator = source[index++];
          if (operator === '_') sub = atom();
          else sup = atom();
        }
        if (base === '∑' && (sub || sup)) {
          base = '<span class="math-sum"><sup>' + sup + '</sup><span>∑</span><sub>' + sub + '</sub></span>';
        } else {
          if (sub) base += '<sub>' + sub + '</sub>';
          if (sup) base += '<sup>' + sup + '</sup>';
        }
        html += base;
      }
      return html;
    }
    return sequence();
  }

  function formatRich(text) {
    const snippets = [];
    const protectedText = escape(text).replace(/`([^`\r\n]+)`/g, (_, code) => {
      const placeholder = '<code:' + snippets.length + '>';
      snippets.push(code);
      return placeholder;
    });
    const math = [];
    return protectedText.replace(/\$([^$\r\n]+)\$/g, (match, expr) => {
      if (expr.includes('<code:')) return match;
      return '<math:' + (math.push(formatMath(expr, true)) - 1) + '>';
    }).replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
      .replace(/<math:(\d+)>/g, (_, index) => '<span class="math-inline">' + math[index] + '</span>')
      .replace(/<code:(\d+)>/g, (_, index) => '<code class="inline-code">' + snippets[index] + '</code>');
  }

  const asList = value => Array.isArray(value) ? value : value == null ? [] : [value];
  const toneClass = tone => ['ok', 'bad', 'next', 'reuse', 'muted', 'blue'].includes(tone) ? ' is-' + tone : '';

  function proseTable({caption, headers, rows}) {
    return '<div class="table-scroll"><table class="prose-table">' +
      (caption ? '<caption>' + formatRich(caption) + '</caption>' : '') + '<thead><tr>' +
      headers.map(value => '<th scope="col">' + formatRich(value) + '</th>').join('') +
      '</tr></thead><tbody>' + rows.map(row => '<tr>' + headers.map((_, i) =>
        '<td>' + formatRich(row[i] ?? '') + '</td>').join('') + '</tr>').join('') + '</tbody></table></div>';
  }

  function paragraphs(value) {
    return asList(value).map(item => {
      if (item?.kind === 'table') return proseTable(item);
      if (item?.kind === 'note') return '<aside class="principle-note' + toneClass(item.tone) + '">' +
        '<b>' + formatRich(item.label) + '</b><span>' + formatRich(item.text) + '</span></aside>';
      if (item == null || item === '') return '';
      const formula = typeof item === 'string' && item.match(/^公式[：:]\s*(.*)/u);
      return formula ? '<div class="prose-formula"><div class="principle-formula"><span class="formula-tag">公式</span><span>' +
        formatRich(formula[1]) + '</span></div></div>' : '<p>' + formatRich(item) + '</p>';
    }).join('');
  }

  function labeledParagraphs(fields) {
    return fields.map(([label, value]) => {
      const body = paragraphs(value);
      return body ? '<div class="prose-detail"><b>' + label + '</b>' + body + '</div>' : '';
    }).join('');
  }

  function arrowDefsSVG() {
    const arrowColors = {
      'ds-arrow': '#15803d',
      'ds-arrow-muted': '#94a3b8',
      'ds-arrow-amber': '#d97706',
      'ds-arrow-red': '#dc2626',
      'ds-arrow-blue': '#2563eb'
    };
    return '<svg class="concept-defs" width="0" height="0" aria-hidden="true" focusable="false"><defs>' +
      Object.entries(arrowColors).map(([id, color]) =>
        '<marker id="' + id + '" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto">' +
        '<path d="M1,1 L7,4 L1,7 Z" fill="' + color + '"/></marker>').join('') + '</defs></svg>';
  }

  // ====== Visualization Renderers (V2.1 Semantic Colors) ======

  function drawGraph(canvas, data) {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = 720, h = 320;
    canvas.width = w * dpr;
    canvas.height = h * dpr;
    const ctx = canvas.getContext('2d');
    ctx.scale(dpr, dpr);
    ctx.clearRect(0, 0, w, h);

    const rad = data.ids.length <= 8 ? 24 : 20;
    const points = new Map(data.ids.map((node, i) => {
      const angle = 2 * Math.PI * i / data.ids.length - Math.PI / 2;
      return [node, data.positions?.[node]
        ? [data.positions[node][0] * w, data.positions[node][1] * h]
        : data.ids.length === 1 ? [w / 2, h / 2] : [w / 2 + 0.37 * w * Math.cos(angle), h / 2 + 0.35 * h * Math.sin(angle)]];
    }));
    const toneStroke = {blue: '#2563eb', next: '#d97706', ok: '#15803d', bad: '#dc2626', muted: '#94a3b8'};

    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    data.edges.forEach(([u, v, weight], index) => {
      if (!points.has(u) || !points.has(v)) return;
      const [x, y] = points.get(u);
      const [x2, y2] = points.get(v);
      const length = Math.hypot(x2 - x, y2 - y) || 1;
      const ux = (x2 - x) / length;
      const uy = (y2 - y) / length;
      const shared = data.directed && data.edges.some(([a, b]) => a === v && b === u);
      const offset = shared ? 9 : 0;
      const isChosen = data.chosen.includes(index);
      const isDashed = (data.dashedEdges || []).includes(index);
      const customTone = data.edgeTones?.[index];
      const edgeColor = customTone ? (toneStroke[customTone] || '#64748b') : isChosen ? '#15803d' : '#7b8a82';
      const ex = x2 - ux * rad - uy * offset;
      const ey = y2 - uy * rad + ux * offset;

      ctx.save();
      ctx.strokeStyle = edgeColor;
      ctx.lineWidth = isChosen || customTone ? 3.5 : 1.9;
      if (isDashed) ctx.setLineDash([6, 4]);
      ctx.beginPath();
      ctx.moveTo(x + ux * rad - uy * offset, y + uy * rad + ux * offset);
      ctx.lineTo(ex, ey);
      ctx.stroke();
      ctx.restore();

      if (data.directed) {
        ctx.beginPath();
        ctx.moveTo(ex, ey);
        ctx.lineTo(ex - ux * 11 - uy * 5.5, ey - uy * 11 + ux * 5.5);
        ctx.lineTo(ex - ux * 11 + uy * 5.5, ey - uy * 11 - ux * 5.5);
        ctx.closePath();
        ctx.fillStyle = edgeColor;
        ctx.fill();
      }
      if (weight !== undefined) {
        const mx = (x + x2) / 2 - uy * (offset + (shared ? 9 : 0));
        const my = (y + y2) / 2 + ux * (offset + (shared ? 9 : 0));
        const text = String(weight);
        const bw = Math.max(28, text.length * 10 + 12);
        ctx.font = '600 14px Menlo, Consolas, monospace';
        ctx.fillStyle = '#f8faf8';
        ctx.fillRect(mx - bw / 2, my - 10, bw, 20);
        ctx.fillStyle = isChosen || customTone ? edgeColor : '#33413a';
        ctx.fillText(text, mx, my);
      }
    });

    for (const [node, [x, y]] of points) {
      const isActive = data.active.includes(node);
      const isBad = (data.bad || []).includes(node);
      const isChanged = (data.changed || []).includes(node);
      const isDone = (data.done || []).includes(node);
      let fill = '#ffffff', stroke = '#475569', textInk = '#18221d', lw = 2;
      if (isBad) { fill = '#fef2f2'; stroke = '#dc2626'; textInk = '#b91c1c'; lw = 3; }
      else if (isActive) { fill = '#eff6ff'; stroke = '#2563eb'; textInk = '#1d4ed8'; lw = 3.2; }
      else if (isChanged) { fill = '#fff7ed'; stroke = '#d97706'; textInk = '#b45309'; lw = 2.8; }
      else if (isDone) { fill = '#ecfdf3'; stroke = '#15803d'; textInk = '#166534'; lw = 2.5; }

      ctx.beginPath();
      ctx.arc(x, y, rad, 0, 2 * Math.PI);
      ctx.fillStyle = fill;
      ctx.strokeStyle = stroke;
      ctx.lineWidth = lw;
      ctx.fill();
      ctx.stroke();

      ctx.font = '700 16px Menlo, Consolas, monospace';
      ctx.fillStyle = textInk;
      ctx.fillText(data.labels?.[node] ?? node, x, y, rad * 1.72);
    }
  }

  function ringSVG(panel) {
    const count = panel.slots.length;
    const radius = 76;
    const turn = 2 * Math.PI;
    const step = turn / Math.max(1, count);
    const trim = Math.min(.38, step * .34);
    const size = Math.min(46, 1.5 * radius * Math.sin(Math.PI / Math.max(2, count)));
    const height = Math.min(36, size);
    const point = (angle, rx = radius, ry = rx) =>
      [180 + rx * Math.sin(angle), 115 - ry * Math.cos(angle)].map(n => n.toFixed(2)).join(' ');
    const arc = (from, to, tone, marker) => '<path class="ring-arc is-' + tone + '" d="M ' + point(from) +
      ' A ' + radius + ' ' + radius + ' 0 ' + (to - from > Math.PI ? 1 : 0) + ' 1 ' + point(to) +
      '" marker-end="url(#' + marker + ')"/>';
    const directions = count > 1 ? panel.slots.map((_, i) =>
      arc(i * step + trim, (i + 1) * step - trim, 'muted', 'ds-arrow-muted')).join('') : '';
    const arrow = panel.arrow;
    let highlight = '';
    if (arrow && arrow.from >= 0 && arrow.from < count && arrow.to >= 0 && arrow.to < count) {
      const from = arrow.from * step;
      const span = ((arrow.to - arrow.from + count) % count || count) * step;
      const tone = ['ok', 'bad', 'next', 'blue'].includes(arrow.tone) ? arrow.tone : 'blue';
      const marker = {ok: 'ds-arrow', bad: 'ds-arrow-red', next: 'ds-arrow-amber', blue: 'ds-arrow-blue'}[tone];
      highlight = arc(from + trim, from + span - trim, tone, marker) +
        (arrow.label ? '<text class="ring-arrow-label is-' + tone + '" transform="translate(' +
          point(from + span / 2, 113, 101) + ')">' + escape(arrow.label) + '</text>' : '');
    }
    const slots = panel.slots.map((value, i) => {
      const tone = panel.tones[i];
      const active = panel.active.includes(i);
      const front = panel.front === i;
      const rear = panel.rear === i;
      const badge = front && rear ? 'front=rear' : front ? 'front' : rear ? 'rear' : '';
      const badgeCls = front && rear ? ' is-both' : rear ? ' is-rear' : '';
      const badgeWidth = badge.length * 6.5 + 12;
      return '<g class="ring-slot' + (active ? ' is-active' : '') + (tone ? ' is-' + escape(tone) : '') +
        '" transform="translate(' + point(i * step) + ')"><rect x="' + (-size / 2) + '" y="' + (-height / 2) +
        '" width="' + size + '" height="' + height + '" rx="6"/><text y="' + (-height * .18) +
        '" font-size="' + Math.min(13, size * .34) + '">' + escape(value) +
        '</text><text class="ring-index" y="' + (height * .24) + '" font-size="' + Math.min(10, size * .27) +
        '">[' + i + ']</text></g>' +
        (badge ? '<g class="ring-badge' + badgeCls + '" transform="translate(' + point(i * step, 114, 103) +
          ')"><rect x="' + (-badgeWidth / 2) + '" y="-8" width="' + badgeWidth +
          '" height="16" rx="8"/><text>' + badge + '</text></g>' : '');
    }).join('');
    const lines = panel.note ? panel.note.split('\n') : [];
    const note = lines.map((line, i) => '<tspan x="180" y="' + (115 + (i - (lines.length - 1) / 2) * 16) +
      '">' + escape(line) + '</tspan>').join('');
    const description = panel.title + (count ? '。槽位 ' + panel.slots.map((value, i) => '[' + i + '] ' + value).join('、') : '') +
      (panel.front >= 0 ? '。front [' + panel.front + ']' : '') + (panel.rear >= 0 ? '。rear [' + panel.rear + ']' : '') +
      (arrow?.label ? '。' + arrow.label : '') + (panel.note ? '。' + panel.note.replace(/\n/g, '，') : '');
    return '<svg class="ring-svg" viewBox="0 0 360 230" role="img" aria-label="' + escape(description) + '">' +
      directions + highlight + slots + '<text class="ring-note">' + note + '</text></svg>';
  }

  function nodesHTML({items, options}) {
    const attached = items.map((item, index) => ({item, index})).filter(({item}) => !item.detached);
    const detached = items.map((item, index) => ({item, index})).filter(({item}) => item.detached)
      .concat((options.detachedItems || []).map((item, i) => ({item, index: items.length + i})));
    const head = options.headLabel ?? 'head';
    const tail = options.tailLabel ?? 'nullptr';
    const tailX = 82 + attached.length * 152;
    const width = tailX + 82 + (detached.length ? 18 + detached.length * 152 : 0);
    const ports = new Map([['head', [41, 41]], ['tail', [tailX + 41, tailX + 41]]]);

    function nodeHTML({item, index}, x) {
      const port = [x + 30, x + 90];
      ports.set(index, port);
      if (item.id != null) ports.set(item.id, port);
      const pointers = [...(item.pointers || []), ...(options.pointers?.[index] || [])];
      return '<div class="node-item"><div class="node-pointers">' + [...new Set(pointers)].map((name, i) =>
        '<b class="pointer-' + (i % 3) + '">' + escape(name) + '</b>').join('') + '</div>' +
        (item.addr == null ? '' : '<small class="node-address">' + escape(item.addr) + '</small>') +
        '<div class="node-fields' + toneClass(item.tone) + (item.active ? ' is-active' : '') + '">' +
        '<span><small>data</small>' + escape(item.data ?? '·') + '</span><span><small>next</small>' +
        escape(item.nextLabel ?? (item.broken ? '断开' : '·')) + '</span></div></div>';
    }

    const chain = attached.map((entry, i) => nodeHTML(entry, 82 + i * 152)).join('');
    const loose = detached.map((entry, i) => nodeHTML(entry, tailX + 100 + i * 152)).join('');
    const links = options.links ?? attached.map(({item, index}, i) => ({
      from: index, to: attached[i + 1]?.index ?? 'tail', style: item.broken ? 'removed' : 'solid'
    }));
    const edges = links.some(link => link.from === 'head') ? links :
      [{from: 'head', to: attached[0]?.index ?? 'tail'}, ...links];

    let levels = 0;
    let hasSelf = false;
    const descriptions = [];
    const endpoint = key => key === 'head' ? head : key === 'tail' ? tail :
      [...attached, ...detached].find(({item, index}) => item.id === key || index === key)?.item.data ?? key;

    const paths = edges.map(({from, to, label, style, tone}) => {
      const startPort = ports.get(from);
      const endPort = ports.get(to);
      if (!startPort || !endPort) return '';
      const start = startPort[1];
      const end = endPort[0];
      const isSelf = from === to;
      if (isSelf) hasSelf = true;
      const a = Math.min(start, end) - (isSelf ? 14 : 0);
      const b = Math.max(start, end) + (isSelf ? 14 : 0);
      let level = 0;
      while (descriptions.some(edge => edge.level === level && a <= edge.b && b >= edge.a)) level++;
      const removed = style === 'removed';
      const y = 24 + 24 * level;
      const labelText = label == null ? (isSelf ? '自环!' : '') : String(label);
      descriptions.push({
        a, b, level,
        text: endpoint(from) + (isSelf ? ' 自环指向自身' : removed ? ' 原指向已断开至 ' : ' 指向 ') +
          (isSelf ? '' : endpoint(to)) + (labelText ? '（' + labelText + '）' : '')
      });
      levels = Math.max(levels, level + 1);
      const cls = style === 'new' ? ' is-new' : removed ? ' is-removed' : style === 'dashed' ? ' is-dashed' : '';
      const effectiveTone = tone || (isSelf ? 'bad' : '');
      const tip = removed
        ? 'M ' + (end - 4) + ' 4 l 8 8 m -8 0 l 8 -8'
        : 'M ' + (end - 4) + ' 9 l 4 -6 l 4 6';
      const route = isSelf
        ? 'M ' + start + ' 0 C ' + (start + 24) + ' ' + (y + 10) + ', ' + (end - 24) + ' ' + (y + 10) + ', ' + end + ' 4'
        : 'M ' + start + ' 0 V ' + y + ' H ' + end + ' V ' + (removed ? 13 : 4);
      const labelY = isSelf ? y + 21 : y - 5;
      return '<g data-origin="' + start + '" data-target="' + end + '" class="node-link' + cls + toneClass(effectiveTone) + '">' +
        '<path class="node-route" d="' + route + '"/><path d="' + tip + '"/>' +
        (labelText ? '<text x="' + ((start + end) / 2) + '" y="' + labelY + '">' + escape(labelText) + '</text>' : '') +
        '</g>';
    }).join('');

    return '<div class="node-scroll"><div class="node-strip"><span class="node-end">' + escape(head) + '</span>' +
      chain + '<span class="node-end">' + escape(tail) + '</span>' +
      (loose ? '<div class="node-detached" role="group" aria-label="已失联或待释放结点"><b>' +
        escape(options.detachedLabel || '已失联 / 待释放') + '</b>' + loose + '</div>' : '') +
      '</div><svg class="node-links" width="' + width + '" height="' + (levels * 24 + (hasSelf ? 30 : 18)) +
      '" role="img" aria-label="' + escape(descriptions.map(edge => edge.text).join('；')) + '">' + paths +
      '</svg></div>' + (options.note ? '<p class="panel-note">' + formatRich(options.note) + '</p>' : '');
  }

  function callstackHTML({frames, options}) {
    const stateLabel = {active: '正在执行', waiting: '暂停挂起', returning: '正在返回', popped: '已出栈'};
    const fmt = data => Array.isArray(data) ? data.join('，') : data && typeof data === 'object'
      ? Object.entries(data).map(([key, entry]) => key + ' = ' + entry).join('，') : data;
    const detail = (label, data) => data == null ? '' : '<dt>' + label + '</dt><dd>' + escape(fmt(data)) + '</dd>';
    const frameHTML = (frame, depth) => {
      const status = Object.hasOwn(stateLabel, frame.state) ? frame.state : '';
      const details = detail('参数', frame.args) + detail('局部变量', frame.locals) + detail('返回值', frame.ret);
      return '<div class="stack-frame' + (status ? ' is-' + status : '') + '">' +
        '<div class="stack-frame-head"><b>' + escape(frame.fn) + '</b>' +
        (depth == null ? '' : '<span class="stack-frame-badge">深度 ' + depth + '</span>') +
        (status ? '<span class="stack-frame-badge">' + stateLabel[status] + '</span>' : '') + '</div>' +
        (details ? '<dl>' + details + '</dl>' : '') +
        (frame.stage ? '<div>' + formatRich(frame.stage) + '</div>' : '') +
        (frame.resume ? '<div class="stack-resume">↳ 返回后恢复：' + formatRich(frame.resume) + '</div>' : '') +
        '</div>';
    };
    return (frames.length
      ? '<ol class="callstack" aria-label="递归调用栈，栈顶在上">' + [...frames].reverse().map((frame, i) =>
          '<li>' + frameHTML(frame, options.depthLabel ? frames.length - i : null) + '</li>').join('') + '</ol>'
      : '<span class="empty">调用栈已空</span>') +
      (options.popped ? frameHTML({...options.popped, state: 'popped', stage: options.popped.note}) : '');
  }

  function alignHTML({tracks, options}) {
    const maxCols = Math.max(...tracks.map(t => t.cells.length), 0);
    const startIdx = options?.startIndex ?? 0;
    const header = options?.showIndex !== false
      ? '<tr><th></th>' + Array.from({length: maxCols}, (_, c) => '<th class="align-idx">' + (startIdx + c) + '</th>').join('') + '</tr>'
      : '';
    const body = tracks.map(track => {
      return '<tr><th class="align-track-name" scope="row">' + escape(track.label) + '</th>' +
        Array.from({length: maxCols}, (_, c) => {
          const cell = track.cells[c];
          if (cell == null || cell === '') return '<td class="align-cell is-empty"></td>';
          const obj = typeof cell === 'object' ? cell : {value: cell};
          const cls = 'align-cell' + (obj.active ? ' is-active' : '') + toneClass(obj.tone);
          return '<td class="' + cls + '">' + escape(obj.value === ' ' ? '␠' : obj.value) +
            (obj.sub ? '<span class="align-sub">' + escape(obj.sub) + '</span>' : '') + '</td>';
        }).join('') + '</tr>';
    }).join('');
    return '<div class="align-scroll"><table class="align-table" aria-label="' + escape(options?.label || '字符对齐视图') + '">' +
      '<thead>' + header + '</thead><tbody>' + body + '</tbody></table></div>' +
      (options?.note ? '<p class="panel-note">' + formatRich(options.note) + '</p>' : '');
  }

  function memHTML({boxes, options}) {
    return '<div class="mem-grid">' + boxes.map(box => {
      const cls = 'mem-box' + toneClass(box.tone) + (box.alias ? ' is-alias' : '');
      return '<div class="' + cls + '">' +
        '<div class="mem-head"><span class="mem-name">' + escape(box.name) + '</span>' +
        (box.addr ? '<span class="mem-addr">' + escape(box.addr) + '</span>' : '') + '</div>' +
        '<div class="mem-val">' + escape(box.value) + '</div>' +
        (box.note ? '<div class="mem-note">' + formatRich(box.note) + '</div>' : '') +
        '</div>';
    }).join('') + '</div>' + (options?.note ? '<p class="panel-note">' + formatRich(options.note) + '</p>' : '');
  }

  function curveHTML({spec}) {
    const n = spec.n;
    const maxN = Math.max(spec.maxN || 20, n);
    const series = spec.series || [];
    const W = 560, H = 228, padL = 52, padR = 90, padT = 18, padB = 30;
    const plotW = W - padL - padR;
    const plotH = H - padT - padB;
    const yCap = spec.yCap || Math.max(10, ...series.map(s => s.fn(maxN)));
    const sx = x => padL + (x / maxN) * plotW;
    const sy = y => padT + plotH - Math.min(1, Math.max(0, y / yCap)) * plotH;
    const fmtTick = v => v >= 10000 ? (v / 1000).toFixed(0) + 'k' : v >= 1000 ? (v / 1000).toFixed(1).replace(/\.0$/, '') + 'k' : String(Math.round(v));

    let grid = '';
    for (let i = 0; i <= 4; i++) {
      const yv = (yCap * i) / 4;
      const py = sy(yv);
      grid += '<line x1="' + padL + '" y1="' + py.toFixed(1) + '" x2="' + (W - padR) + '" y2="' + py.toFixed(1) + '" stroke="#e2e8e4" stroke-width="1"/>' +
        '<text x="' + (padL - 6) + '" y="' + (py + 4).toFixed(1) + '" text-anchor="end" font-size="10.5" fill="#64748b" font-family="Menlo,monospace">' + fmtTick(yv) + '</text>';
    }
    const curX = sx(n);
    grid += '<line x1="' + curX.toFixed(1) + '" y1="' + padT + '" x2="' + curX.toFixed(1) + '" y2="' + (H - padB) + '" stroke="#2563eb" stroke-width="1.5" stroke-dasharray="4 3"/>' +
      '<text x="' + curX.toFixed(1) + '" y="' + (H - 8) + '" text-anchor="middle" font-size="11.5" font-weight="700" fill="#1d4ed8" font-family="Menlo,monospace">n=' + n + '</text>';

    // Place right-side curve labels in ascending order from bottom (lowest value) to top (highest value)
    const labelYByIndex = new Array(series.length);
    const byValueAsc = series.map((s, idx) => ({idx, y: sy(s.fn(maxN)) + 4})).sort((a, b) => b.y - a.y);
    let prevY = H - padB + 4;
    for (const item of byValueAsc) {
      const y = Math.min(item.y, prevY - 15);
      labelYByIndex[item.idx] = Math.max(padT + 8, y);
      prevY = labelYByIndex[item.idx];
    }
    const paths = series.map((s, idx) => {
      const pts = [];
      for (let x = 1; x <= maxN; x++) {
        pts.push(sx(x).toFixed(1) + ',' + sy(s.fn(x)).toFixed(1));
      }
      const cy = sy(s.fn(n));
      const ly = labelYByIndex[idx];
      return '<polyline fill="none" stroke="' + s.color + '" stroke-width="' + (s.primary ? 2.6 : 1.8) + '"' +
        (s.dashed ? ' stroke-dasharray="5 3"' : '') + ' points="' + pts.join(' ') + '"/>' +
        '<circle cx="' + curX.toFixed(1) + '" cy="' + cy.toFixed(1) + '" r="4.5" fill="' + s.color + '" stroke="#fff" stroke-width="1.5"/>' +
        '<text x="' + (W - padR + 7) + '" y="' + ly.toFixed(1) + '" font-size="11.5" font-weight="650" fill="' + s.color + '" font-family="Menlo,monospace">' + escape(s.label) + '</text>';
    }).join('');

    const bars = (spec.breakdown || []).length
      ? '<div class="curve-bars">' + spec.breakdown.map(item =>
          '<div class="curve-bar-row"><span>' + escape(item.label) + '</span>' +
          '<div class="curve-bar-track"><div class="curve-bar-fill" style="width:' + Math.max(2, Math.min(100, item.pct)).toFixed(1) + '%;background:' + item.color + '"></div></div>' +
          '<span>' + item.pct.toFixed(1) + '%</span></div>').join('') + '</div>'
      : '';

    return '<div class="curve-wrap"><svg class="curve-svg" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="' + escape(spec.aria || '增长曲线图') + '">' +
      grid + paths + '</svg>' + bars +
      (spec.note ? '<p class="panel-note">' + formatRich(spec.note) + '</p>' : '') + '</div>';
  }

  function nestNodeHTML(node, depth = 0) {
    if (typeof node === 'string' || typeof node === 'number') {
      return '<span class="nest-atom">' + escape(node) + '</span>';
    }
    if (node.atom !== undefined) {
      return '<span class="nest-atom' + (node.role ? ' is-' + escape(node.role) : '') + '">' + escape(node.atom) + '</span>';
    }
    const items = (node.items || []).map(child => nestNodeHTML(child, depth + 1)).join('');
    return '<span class="nest-list depth-' + Math.min(3, depth) + '">' +
      (node.name ? '<span class="nest-badge">' + escape(node.name) + '</span>' : '') +
      (items || '<span class="empty">()</span>') + '</span>';
  }

  function nestHTML({tree, options}) {
    return '<div class="nest-wrap">' + nestNodeHTML(tree, 0) + '</div>' +
      (options?.note ? '<p class="panel-note">' + formatRich(options.note) + '</p>' : '');
  }

  function treeSvgHTML({spec}) {
    const W = spec.width || 560, H = spec.height || 260;
    const toneStyle = {
      blue: {fill: '#eff6ff', stroke: '#2563eb', ink: '#1d4ed8'},
      next: {fill: '#fff7ed', stroke: '#d97706', ink: '#b45309'},
      ok: {fill: '#ecfdf3', stroke: '#15803d', ink: '#166534'},
      bad: {fill: '#fef2f2', stroke: '#dc2626', ink: '#b91c1c'},
      muted: {fill: '#f1f5f9', stroke: '#94a3b8', ink: '#475569'}
    };
    const pos = new Map(spec.nodes.map(n => [n.id, n]));
    const edges = (spec.edges || []).map(e => {
      const a = pos.get(e.from), b = pos.get(e.to);
      if (!a || !b) return '';
      const color = e.tone ? (toneStyle[e.tone]?.stroke || '#64748b') : e.dashed ? '#2563eb' : '#64748b';
      const marker = e.arrow ? (e.tone === 'next' ? 'ds-arrow-amber' : e.tone === 'ok' ? 'ds-arrow' : e.tone === 'bad' ? 'ds-arrow-red' : 'ds-arrow-blue') : '';
      const r = e.r || 19;
      let d;
      if (e.curve) {
        const mx = (a.x + b.x) / 2 + (e.curveX || 0);
        const my = (a.y + b.y) / 2 + (e.curveY || 26);
        d = 'M ' + a.x + ' ' + a.y + ' Q ' + mx + ' ' + my + ' ' + b.x + ' ' + b.y;
      } else {
        const dx = b.x - a.x, dy = b.y - a.y, len = Math.hypot(dx, dy) || 1;
        d = 'M ' + (a.x + dx / len * r).toFixed(1) + ' ' + (a.y + dy / len * r).toFixed(1) +
          ' L ' + (b.x - dx / len * r).toFixed(1) + ' ' + (b.y - dy / len * r).toFixed(1);
      }
      const lx = (a.x + b.x) / 2 + (e.curveX ? e.curveX * 0.5 : 0);
      const ly = (a.y + b.y) / 2 + (e.curveY ? e.curveY * 0.5 : -6);
      return '<path d="' + d + '" fill="none" stroke="' + color + '" stroke-width="' + (e.thick ? 2.6 : 1.7) + '"' +
        (e.dashed ? ' stroke-dasharray="5 3.5"' : '') + (marker ? ' marker-end="url(#' + marker + ')"' : '') + '/>' +
        (e.label ? '<text x="' + lx.toFixed(1) + '" y="' + ly.toFixed(1) + '" text-anchor="middle" font-size="11" font-weight="700" fill="' + color + '" font-family="Menlo,monospace">' + escape(e.label) + '</text>' : '');
    }).join('');

    const nodes = spec.nodes.map(n => {
      const st = toneStyle[n.tone] || {fill: '#ffffff', stroke: '#475569', ink: '#18221d'};
      const r = n.r || 19;
      return '<g transform="translate(' + n.x + ',' + n.y + ')">' +
        '<circle r="' + r + '" fill="' + st.fill + '" stroke="' + st.stroke + '" stroke-width="' + (n.tone ? 2.4 : 1.7) + '"/>' +
        '<text y="1" text-anchor="middle" dominant-baseline="central" font-size="13.5" font-weight="700" fill="' + st.ink + '" font-family="Menlo,monospace">' + escape(n.label) + '</text>' +
        (n.sub ? '<text y="' + (r + 13) + '" text-anchor="middle" font-size="10.5" fill="#526058" font-family="Menlo,monospace">' + escape(n.sub) + '</text>' : '') +
        '</g>';
    }).join('');

    return '<svg class="tree-svg" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="' + escape(spec.aria || '树结构图') + '">' +
      edges + nodes + '</svg>' + (spec.note ? '<p class="panel-note">' + formatRich(spec.note) + '</p>' : '');
  }

  function panelHTML(panel, graphs) {
    const heading = panel.title ? '<span class="panel-label">' + escape(panel.title) + '</span>' : '';
    if (panel.kind === 'row') {
      const cells = panel.items.map(item => '<span class="cell' + (item.active ? ' is-active' : '') +
        toneClass(item.tone) + '">' + escape(item.value) + '<small>' +
        escape(item.tag) + (item.active ? ' · 当前' : '') + '</small></span>');
      return '<div>' + heading + (cells.length ? '<div class="cells">' + cells.join(panel.linked
        ? '<span class="cell-link" aria-hidden="true">→</span>' : '') + '</div>' : '<span class="empty">空</span>') + '</div>';
    }
    if (panel.kind === 'ring') return '<div>' + heading + ringSVG(panel) + '</div>';
    if (panel.kind === 'table') {
      const {activeCol, activeCells = [], highlightRows = [], highlightCols = [], cellChanges = [], cellTones = {}} = panel.options || {};
      const cellKey = ([r, c]) => r + ',' + c;
      const active = new Set(activeCells.map(cellKey));
      const changes = new Map(cellChanges.map(change => [cellKey([change.r, change.c]), change]));
      const columnClass = c => c === activeCol ? ' is-current-cell' : highlightCols.includes(c) ? ' is-highlight' : '';
      return '<div>' + heading + '<div class="table-scroll"><table class="state-table" aria-label="' + escape(panel.title) +
        '"><thead><tr>' + panel.headers.map((h, c) => '<th scope="col" class="' + columnClass(c).trim() + '">' + escape(h) + '</th>').join('') +
        '</tr></thead><tbody>' + panel.values.map((row, r) => '<tr class="' +
          (panel.active === r ? 'is-active' : highlightRows.includes(r) ? 'is-highlight' : '') + '">' +
          row.map((value, c) => {
            const key = cellKey([r, c]);
            const change = changes.get(key);
            const cls = (active.has(key) ? ' is-current-cell' : columnClass(c)) + (change ? ' is-change' : '') +
              toneClass(change?.tone ?? cellTones[key]);
            return '<td class="' + cls.trim() + '">' + (change
              ? '<span class="cell-before">' + escape(change.from ?? '·') + '</span> → <strong>' + escape(change.to ?? '·') + '</strong>'
              : escape(value)) + '</td>';
          }).join('') + '</tr>').join('') + '</tbody></table></div></div>';
    }
    if (panel.kind === 'nodes') return '<div>' + heading + nodesHTML(panel) + '</div>';
    if (panel.kind === 'callstack') return '<div>' + heading + callstackHTML(panel) + '</div>';
    if (panel.kind === 'align') return '<div>' + heading + alignHTML(panel) + '</div>';
    if (panel.kind === 'mem') return '<div>' + heading + memHTML(panel) + '</div>';
    if (panel.kind === 'curve') return '<div>' + heading + curveHTML(panel) + '</div>';
    if (panel.kind === 'nest') return '<div>' + heading + nestHTML(panel) + '</div>';
    if (panel.kind === 'treeSvg') return '<div>' + heading + treeSvgHTML(panel) + '</div>';
    if (panel.kind === 'compare') {
      return '<div>' + heading + '<div class="panel-compare">' + [panel.left, panel.right].map(side =>
        '<section><div class="compare-title"><b>' + escape(side.title) + '</b>' +
        (side.badge ? '<small>' + escape(side.badge) + '</small>' : '') + '</div>' +
        side.panels.map(child => panelHTML(child, graphs)).join('') + '</section>').join('') + '</div>' +
        (panel.summary ? '<p class="panel-note">' + formatRich(panel.summary) + '</p>' : '') + '</div>';
    }
    if (panel.kind === 'graph') {
      const label = node => panel.labels?.[node] ?? node;
      const edgeLabels = panel.edges.map(([u, v, w]) => label(u) + (panel.directed ? ' → ' : ' — ') + label(v) +
        (w === undefined ? '' : '，权 ' + w));
      const description = '顶点 ' + panel.ids.map(label).join('、') + '。边 ' + (edgeLabels.join('；') || '无') +
        (panel.active.length ? '。当前 ' + panel.active.map(label).join('、') : '');
      return '<div>' + heading + (panel.ids.length ? '<canvas class="graph-canvas" data-panel="' + (graphs.push(panel) - 1) +
        '" width="720" height="320" role="img" aria-label="' + escape(description) + '">' + escape(description) +
        '</canvas>' : '<span class="empty">空</span>') +
        (panel.note ? '<p class="panel-note">' + formatRich(panel.note) + '</p>' : '') + '</div>';
    }
    return '<div>' + heading + '<dl class="facts">' + panel.entries.map(([key, value]) =>
      '<div><dt>' + escape(key) + '</dt><dd>' + escape(value) + '</dd></div>').join('') + '</dl></div>';
  }

  // ====== Page 1: Clean Homepage ======
  function renderHome() {
    main.innerHTML =
      '<section class="home-intro">' +
        '<h1>数据结构可视化讲解</h1>' +
        '<p>按知识点独立成页，顺着图文就能直接读懂原理、过程与核心 C++ 代码。没有答题打断，想放慢过程、对比反例或换一组数据时随时操作。</p>' +
        '<div class="quick-picks"><span class="quick-picks-label">代表性讲解</span>' +
          '<a class="quick-chip" href="' + lessonHref(3, 'linked-edit') + '">单链表插入为什么要先接后面</a>' +
          '<a class="quick-chip" href="' + lessonHref(6, 'ch06-bt-recursion') + '">二叉树递归遍历与返回栈</a>' +
          '<a class="quick-chip" href="' + lessonHref(5, 'kmp') + '">KMP 失配后如何复用前后缀</a>' +
        '</div>' +
      '</section>' +
      '<section class="home-chapters" aria-label="全部章节目录">' +
        catalog.map(ch => {
          const tree = buildHierarchy(ch.lessons);
          return '<article class="home-chapter-card">' +
            '<div class="home-chapter-head">' +
              '<a class="home-chapter-title" href="' + chapterHref(ch.number) + '">' +
                '<span class="home-chapter-num">第 ' + pad(ch.number) + ' 章</span>' +
                '<h2>' + escape(ch.title) + '</h2>' +
              '</a>' +
              '<span class="home-chapter-meta">' + ch.lessons.length + ' 个独立知识点</span>' +
            '</div>' +
            '<p class="home-chapter-desc">' + escape(ch.description) + '</p>' +
            '<div class="home-modules">' +
              tree.lessons.map(lesson => '<a class="home-module-link" href="' +
                lessonHref(ch.number, lesson.id) + '">' + escape(lesson.title) + '</a>').join('') +
              tree.children.map((mod, idx) =>
                '<a class="home-module-link" href="' + chapterHref(ch.number, 'mod-' + idx) + '">' +
                  '<span>' + escape(mod.name) + '</span><small>' + mod.count + '</small></a>'
              ).join('') +
            '</div>' +
          '</article>';
        }).join('') +
      '</section>' + footer();
  }

  // ====== Page 2: Chapter Multi-Level Directory Page ======
  function renderChapterDirectory() {
    const ch = catalog[current - 1];
    const loadedLessons = D.chapters[current] || [];
    const byId = new Map(loadedLessons.map(l => [l.id, l]));

    // Handle legacy hash redirect (both initial load and live hashchange)
    function checkLegacyHash() {
      const hash = location.hash.slice(1);
      const hashId = Object.hasOwn(ch.legacyRedirects ?? {}, hash) ? ch.legacyRedirects[hash] : hash;
      if (hashId && byId.has(hashId)) {
        location.replace(pad(current) + '/' + hashId + '.html');
        return true;
      }
      return false;
    }
    if (checkLegacyHash()) return;
    window.addEventListener('hashchange', checkLegacyHash);

    const tree = buildHierarchy(ch.lessons);
    const firstLesson = ch.lessons[0];

    function renderDirLevel(node, depth) {
      let html = '';
      if (node.lessons.length) {
        html += '<ul class="dir-lesson-list">' + node.lessons.map(item => {
          const full = byId.get(item.id);
          const hook = full?.principle?.problem || full?.principle?.hook || '';
          return '<li class="dir-lesson-item"><a href="' + lessonHref(current, item.id) + '">' +
            '<span class="dir-lesson-title">' + escape(item.title) + '</span>' +
            '<span class="dir-lesson-pages">课件 p.' + escape(item.pages) + '</span>' +
            (hook ? '<span class="dir-lesson-hook">' + formatRich(hook) + '</span>' : '') +
            '</a></li>';
        }).join('') + '</ul>';
      }
      for (const child of node.children) {
        if (depth === 1) {
          html += '<div class="dir-topic"><h3>' + escape(child.name) + '</h3>' + renderDirLevel(child, 2) + '</div>';
        } else {
          html += '<div class="dir-subtopic"><h4>' + escape(child.name) + '</h4>' + renderDirLevel(child, depth + 1) + '</div>';
        }
      }
      return html;
    }

    const prevCh = current > 1 ? catalog[current - 2] : null;
    const nextCh = current < catalog.length ? catalog[current] : null;

    main.innerHTML =
      '<nav class="breadcrumbs" aria-label="面包屑">' +
        '<a href="' + root + 'index.html">课程首页</a><span class="sep">/</span>' +
        '<span class="current">第 ' + pad(current) + ' 章 ' + escape(ch.title) + '</span>' +
      '</nav>' +
      '<header class="chapter-head">' +
        '<h1>第 ' + pad(current) + ' 章 ' + escape(ch.title) + '</h1>' +
        '<p>' + escape(ch.description) + '</p>' +
        '<div class="chapter-head-actions">' +
          (firstLesson ? '<a class="button primary" href="' + lessonHref(current, firstLesson.id) + '">从第一节开始阅读 ' + icon('arrow') + '</a>' : '') +
          '<a class="button secondary" href="' + root + 'index.html">返回全部章节</a>' +
        '</div>' +
      '</header>' +
      '<section class="dir-modules" aria-label="本章多级目录">' +
        renderDirLevel({...tree, children: []}, 1) + tree.children.map((mod, idx) =>
          '<section class="dir-module" id="mod-' + idx + '">' +
            '<h2>' + escape(mod.name) + '</h2>' +
            renderDirLevel(mod, 1) +
          '</section>'
        ).join('') +
      '</section>' +
      '<nav class="lesson-pager" aria-label="章节切换">' +
        (prevCh
          ? '<a class="pager-card" href="' + chapterHref(prevCh.number) + '"><span class="pager-dir">← 上一章</span><span class="pager-title">第 ' + pad(prevCh.number) + ' 章 ' + escape(prevCh.title) + '</span></a>'
          : '<div class="pager-spacer"></div>') +
        (nextCh
          ? '<a class="pager-card is-next" href="' + chapterHref(nextCh.number) + '"><span class="pager-dir">下一章 →</span><span class="pager-title">第 ' + pad(nextCh.number) + ' 章 ' + escape(nextCh.title) + '</span></a>'
          : '<div class="pager-spacer"></div>') +
      '</nav>' + footer();
  }

  // ====== Page 3: Single Isolated Lesson Page (V2.1 Visual Article) ======

  function convertExercisesToQA(exercises) {
    if (!exercises?.length) return '';
    return exercises.map(q => {
      const isInput = q.type === 'input';
      const answers = isInput
        ? asList(q.answers ?? q.answer).map(String)
        : (q.options || []).filter(o => o.correct).map(o => o.label + (o.why ? '（' + o.why + '）' : ''));
      const mistakes = isInput
        ? (q.commonMistakes || []).map(m => '容易错填成 `' + m.match + '`：' + m.why)
        : (q.options || []).filter(o => !o.correct && o.why).map(o => '为什么不是「' + o.label + '」：' + o.why);
      const derive = asList(q.derive ?? q.explanation).filter(Boolean);
      return '<div class="qa-item">' +
        '<p class="qa-q">' + formatRich(q.prompt) + '</p>' +
        (answers.length ? '<p class="qa-a"><strong>结论：</strong>' + formatRich(answers.join('；')) + '</p>' : '') +
        (derive.length ? paragraphs(derive) : '') +
        mistakes.map(m => '<p class="qa-mistake">' + formatRich(m) + '</p>').join('') +
      '</div>';
    }).join('');
  }

  function renderStoryFlow(story, storyGraphs) {
    if (!Array.isArray(story) || !story.length) return '';
    return '<div class="story-flow">' + story.map(block => {
      if (block.kind === 'branch') {
        return '<details class="principle-extra"><summary>' + formatRich(block.question) + '</summary>' +
          '<div class="principle-extra-body">' +
            paragraphs(block.answer) +
            (block.code ? '<pre class="story-code"><code>' + block.code.trim().split('\n').map(formatCode).join('\n') + '</code></pre>' : '') +
            (block.panel ? '<div class="story-panel">' + panelHTML(block.panel, storyGraphs) + '</div>' : '') +
          '</div></details>';
      }
      return '<section class="story-step">' +
        (block.heading ? '<h3>' + formatRich(block.heading) + '</h3>' : '') +
        paragraphs(block.prose) +
        (block.code ? '<pre class="story-code"><code>' + block.code.trim().split('\n').map(formatCode).join('\n') + '</code></pre>' : '') +
        (block.panel ? '<div class="story-panel">' + panelHTML(block.panel, storyGraphs) + '</div>' : '') +
        (block.note ? '<aside class="principle-note' + toneClass(block.noteTone) + '">' + formatRich(block.note) + '</aside>' : '') +
      '</section>';
    }).join('') + '</div>';
  }

  function renderArticleProse(lesson, storyGraphs) {
    const p = lesson.principle;
    if (Array.isArray(p)) return '<div class="prose">' + paragraphs(p) + '</div>';

    const spec = p.diagram && globalThis.DS_DIAGRAM_SPECS?.[p.diagram];
    const figure = spec
      ? '<figure class="principle-figure"><svg class="concept-svg" viewBox="' +
        escape(spec.viewBox || '0 0 420 240') + '" role="img" aria-label="' +
        escape(spec.label || lesson.title + '示意图') + '">' + spec.svg + '</svg>' +
        (p.caption || spec.caption ? '<figcaption>' + formatRich(p.caption || spec.caption) + '</figcaption>' : '') +
        '</figure>'
      : '';

    const lead = (p.problem ? '<p class="lead-question">' + formatRich(p.problem) + '</p>' : '') +
      (p.hook ? '<p class="lead-hook">' + formatRich(p.hook) + '</p>' : '');

    if (lesson.story?.length) {
      const formulas = (p.formal?.formulas ?? []).map(({expr, purpose, symbols, example}) =>
        '<div class="prose-formula"><div class="principle-formula"><span class="formula-tag">公式</span><span>' +
        formatRich(expr) + '</span></div>' + paragraphs(purpose) + paragraphs(symbols) + paragraphs(example) + '</div>').join('');
      return '<div class="prose">' + lead + renderStoryFlow(lesson.story, storyGraphs) + formulas + '</div>';
    }

    const {intuition, formal} = p;
    const formulas = (formal?.formulas ?? []).map(({expr, purpose, symbols, example}) =>
      '<div class="prose-formula"><div class="principle-formula"><span class="formula-tag">公式</span><span>' +
      formatRich(expr) + '</span></div>' + paragraphs(purpose) + paragraphs(symbols) + paragraphs(example) + '</div>').join('');
    const pitfall = p.pitfall
      ? '<aside class="principle-note is-pitfall"><b>注意</b><span>' + formatRich(p.pitfall) + '</span></aside>'
      : '';

    return '<div class="prose">' +
      lead +
      paragraphs(p.points) +
      figure +
      paragraphs(intuition?.boundary) +
      paragraphs(typeof formal === 'string' || Array.isArray(formal) ? formal : formal?.paragraphs) +
      formulas +
      (formal?.table ? proseTable(formal.table) : '') +
      pitfall +
    '</div>';
  }

  function renderFollowUps(lesson) {
    const p = lesson.principle || {};
    const items = [];
    const addDetails = (title, bodyHtml, open = false) => {
      if (!bodyHtml) return;
      items.push('<details class="principle-extra"' + (open ? ' open' : '') + '><summary>' +
        formatRich(title) + '</summary><div class="principle-extra-body">' + bodyHtml + '</div></details>');
    };

    (lesson.followUps || []).forEach(f => {
      addDetails(f.question, paragraphs(f.answer));
    });

    (p.extra || []).forEach(sec => {
      addDetails(sec.title, paragraphs(sec.points), Boolean(sec.open));
    });

    const derivations = (p.formal?.formulas ?? []).map(({expr, why}) =>
      why ? '<div class="prose-detail"><b>' + formatRich(expr) + '</b>' + paragraphs(why) + '</div>' : '').join('');
    addDetails('公式为什么成立', derivations);

    const {intuition, codeGuide} = p;
    const guideBody = paragraphs(typeof codeGuide === 'string' || Array.isArray(codeGuide) ? codeGuide : codeGuide?.paragraphs) +
      (codeGuide?.vars?.length ? proseTable({headers: ['变量或结构', '作用'], rows: codeGuide.vars}) : '') +
      labeledParagraphs([['设计思路', codeGuide?.decisions]]);
    const walkAndCode = paragraphs(p.walkthrough) + (guideBody ? '<h4>关键变量与代码思路</h4>' + guideBody : '');
    if (walkAndCode && !lesson.story?.length) {
      addDetails(p.detailTitle || '结合例子与变量细看一遍', walkAndCode);
    }

    const mapping = intuition?.mapping;
    const intuitionBody = paragraphs(typeof intuition === 'string' || Array.isArray(intuition) ? intuition : intuition?.paragraphs) +
      (mapping?.length ? proseTable({
        headers: ['直观对象', '数据结构元素', ...(mapping.some(r => r.length > 2) ? ['说明'] : [])],
        rows: mapping
      }) : '');
    if (intuitionBody && !lesson.story?.length) {
      addDetails(mapping?.length ? '图中各部分与概念的对应关系' : '换个直观角度理解', intuitionBody);
    }

    const s = p.summary;
    const boundaryParts = labeledParagraphs([
      ['容易混淆的地方', s?.pitfalls],
      ['适用场景', s?.whenToUse],
      ['需要注意的限制', s?.whenNot],
      ['实际应用场景', s?.realWorld]
    ]) + (s?.table ? proseTable(s.table) : '');
    addDetails('边界条件、易错点与应用场景', boundaryParts);

    // Convert preserved exercises into direct-reading Q&A explanations (zero quiz friction!)
    if (!lesson.followUps?.length && lesson.exercises?.length) {
      addDetails('顺着常见疑问再核对一下', convertExercisesToQA(lesson.exercises));
    }

    return items.length ? '<section class="follow-ups" aria-label="深入展开">' + items.join('') + '</section>' : '';
  }

  function renderWrapUp(lesson) {
    const p = lesson.principle || {};
    const core = p.takeaway || p.summary?.core || '';
    const relation = p.summary?.relation || '';
    if (!core && !relation) return '';
    return '<aside class="lesson-wrapup">' +
      (core ? '<p>' + formatRich(core) + '</p>' : '') +
      (relation ? '<p class="wrapup-next">' + formatRich(relation) + '</p>' : '') +
    '</aside>';
  }

  function cleanPinLabel(label) {
    return String(label || '').replace(/[（(][^）)]*(猜|预测)[^）)]*[）)]/gu, '').replace(/^预测下一项$/, '构表关键步').trim() || label;
  }

  function labHTML(lesson, mode, title) {
    const lessonId = escape(lesson.id);
    const linesHTML = lesson.lines.map((value, index) =>
      '<span class="code-line"><span class="line-num" aria-hidden="true">' + (index + 1) +
      '</span><span>' + formatCode(value || ' ') + '</span></span>').join('');

    const fieldsHTML = lesson.fields.map(field => {
      const id = lessonId + '-' + escape(field.key);
      const wide = !field.options && field.min === undefined &&
        (field.max >= 60 || String(field.value ?? '').length >= 24);
      const input = field.options
        ? '<select id="' + id + '" name="' + escape(field.key) + '">' +
          Object.entries(field.options).map(([key, label]) =>
            '<option value="' + escape(key) + '"' + (key === String(field.value) ? ' selected' : '') + '>' +
            escape(label) + '</option>').join('') + '</select>'
        : '<input id="' + id + '" name="' + escape(field.key) + '" value="' + escape(field.value) + '" ' +
          (field.min === undefined ? 'type="text" maxlength="' + escape(field.max) + '"'
            : 'type="number" min="' + escape(field.min) + '" max="' + escape(field.high) + '" step="1" inputmode="numeric"') +
          ' spellcheck="false" autocomplete="off">';
      const fieldClass = field.min !== undefined ? ' compact' : wide ? ' wide' : '';
      return '<label class="field' + fieldClass + '" for="' + id + '">' + escape(field.label) + input + '</label>';
    }).join('');

    const presetsHTML = (lesson.presets || []).length
      ? '<div class="lab-presets" role="group" aria-label="快捷场景切换">' +
        lesson.presets.map((preset, i) =>
          '<button class="button secondary" type="button" data-preset="' + i + '">' + escape(preset.label) + '</button>'
        ).join('') + '</div>'
      : '';

    const sliderHTML = lesson.slider
      ? '<div class="lab-slider-bar">' +
        '<label for="' + lessonId + '-live-slider">' + escape(lesson.slider.label) + '</label>' +
        '<input id="' + lessonId + '-live-slider" data-act="slider" type="range" min="' +
        escape(lesson.slider.min) + '" max="' + escape(lesson.slider.max) + '" step="' +
        escape(lesson.slider.step ?? 1) + '" value="' + escape(lesson.slider.value) + '">' +
        '<span class="lab-slider-val" data-act="slider-val">' + escape(lesson.slider.value) + '</span>' +
      '</div>'
      : '';

    const interactiveTitle = title ? escape(title) : mode === 'concept' ? '换个条件看看结构怎么变'
      : mode === 'formula' ? '拖动参数验证推导过程'
      : mode === 'pointer' ? '跟着指针一步步看变化'
      : mode === 'recursion' ? '跟踪递归调用与返回栈'
      : mode === 'class' ? '单步查看成员函数如何改变内部状态'
      : '逐步观察算法过程';

    const codeBoundaryText = lesson.codeBoundary ||
      '使用 C++17 标准。完整运行可在顶部补齐所需 STL 头文件与 main() 调用入口。';

    return '<section class="interactive-zone" aria-labelledby="' + lessonId + '-vis">' +
          '<div class="interactive-head">' +
            '<h2 id="' + lessonId + '-vis">' + interactiveTitle + '</h2>' +
            (lesson.v3 ? '<button class="button secondary" data-act="zoom" type="button">放大演示区</button>' : '') +
            '<div class="vis-legend" aria-hidden="true">' +
              '<span><i class="vis-dot blue"></i>当前</span>' +
              '<span><i class="vis-dot orange"></i>修改</span>' +
              '<span><i class="vis-dot green"></i>完成</span>' +
              '<span><i class="vis-dot gray"></i>未处理</span>' +
              '<span><i class="vis-dot red"></i>错误/断链</span>' +
            '</div>' +
          '</div>' +
          '<div class="lesson-workbench">' +
            '<div class="lab">' +
              presetsHTML +
              sliderHTML +
              '<div class="stage"></div>' +
              '<div class="lab-summary" role="status" aria-atomic="true">' +
                '<span class="step-meta"></span>' +
                '<p class="step-note"></p>' +
                '<div class="current-snippet" hidden></div>' +
              '</div>' +
              '<div class="pick-action" hidden></div>' +
              '<div class="lab-controls">' +
                '<div class="step-buttons">' +
                  '<button class="button secondary" data-act="previous" type="button">' + icon('back') + '上一步</button>' +
                  '<button class="button primary" data-act="next" type="button">下一步' + icon('arrow') + '</button>' +
                  '<button class="button secondary" data-act="play" type="button">' + icon('play') + '<span>播放</span></button>' +
                  '<button class="button secondary" data-act="reset" type="button">' + icon('reset') + '重置</button>' +
                  '<button class="button secondary" data-act="split" type="button">' + icon('code') + '<span>并排对照代码</span></button>' +
                '</div>' +
                '<div class="step-playback" hidden>' +
                  '<select data-act="speed" aria-label="播放速度">' +
                    '<option value="1750">0.5x 慢速</option>' +
                    '<option value="1000" selected>1x 标准</option>' +
                    '<option value="500">2x 快速</option>' +
                  '</select>' +
                  '<input data-act="progress" aria-label="步骤进度条" type="range" min="0" max="0" value="0">' +
                '</div>' +
                '<div class="step-pins" hidden></div>' +
              '</div>' +
              (lesson.fields.length ? '<details class="parameters"><summary>换一组数据</summary>' +
                (lesson.hint ? '<p class="lab-hint" id="' + lessonId + '-hint">' + escape(lesson.hint) + '</p>' : '') +
                '<form class="lab-form" novalidate' + (lesson.hint ? ' aria-describedby="' + lessonId + '-hint"' : '') + '>' +
                  '<div class="lab-fields">' + fieldsHTML +
                    '<button class="button primary" type="submit">更新演示</button>' +
                    '<button class="button secondary" data-act="defaults" type="button">恢复默认</button>' +
                  '</div>' +
                  '<p class="lab-error" id="' + lessonId + '-error" role="alert"></p>' +
                '</form></details>' : '') +
            '</div>' +
            '<div class="code-pane">' +
              '<details class="code-drawer">' +
                '<summary><span>查看完整 C++17 代码（' + lesson.lines.length + ' 行）</span><span class="code-line-badge"></span></summary>' +
                '<div class="code-pane-body">' +
                  '<p class="code-boundary">' + escape(codeBoundaryText) + '</p>' +
                  '<div class="code-block">' +
                    '<div class="code-head"><span>C++17 实现</span><span class="code-line-badge-inner"></span></div>' +
                    '<pre class="code-scroll" tabindex="0" aria-label="' + escape(lesson.title) + '完整代码"><code>' + linesHTML + '</code></pre>' +
                  '</div>' +
                '</div>' +
              '</details>' +
            '</div>' +
          '</div>' +
        '</section>';
  }

  function renderLessonPage() {
    const ch = catalog[current - 1];
    const loadedLessons = D.chapters[current] || [];
    const lesson = loadedLessons.find(l => l.id === currentLessonId) || loadedLessons[0];
    if (!lesson) {
      renderChapterDirectory();
      return;
    }

    if (lesson.v3) return renderV3Lesson(ch, lesson);

    const catEntry = ch.lessons.find(l => l.id === lesson.id) || {path: [lesson.group], mode: 'algorithm'};
    const mode = lesson.mode || catEntry.mode || 'algorithm';
    const pathSegments = getLessonPath(catEntry);
    const flatIndex = allLessons.findIndex(item => item.chapter === current && item.id === lesson.id);
    const prevItem = flatIndex > 0 ? allLessons[flatIndex - 1] : null;
    const nextItem = flatIndex >= 0 && flatIndex < allLessons.length - 1 ? allLessons[flatIndex + 1] : null;
    const modIndex = buildHierarchy(ch.lessons).children.findIndex(m => m.name === pathSegments[0]);

    const lessonId = escape(lesson.id);
    const storyGraphs = [];
    const proseHTML = renderArticleProse(lesson, storyGraphs);

    main.innerHTML = arrowDefsSVG() +
      '<nav class="breadcrumbs" aria-label="当前位置">' +
        '<a href="' + root + 'index.html">课程首页</a><span class="sep">/</span>' +
        '<a href="' + chapterHref(current) + '">第 ' + pad(current) + ' 章 ' + escape(ch.title) + '</a>' +
        pathSegments.map((seg, i) =>
          '<span class="sep">/</span>' + (i === 0 && modIndex >= 0
            ? '<a href="' + chapterHref(current, 'mod-' + modIndex) + '">' + escape(seg) + '</a>'
            : '<span>' + escape(seg) + '</span>')
        ).join('') +
      '</nav>' +
      '<article class="lesson-article" id="' + lessonId + '">' +
        '<header class="lesson-header">' +
          '<h1>' + escape(lesson.title) + '</h1>' +
          '<p class="lesson-meta-line">' +
            '<span>课件第 ' + escape(lesson.pages) + ' 页</span>' +
            '<span class="lesson-tag">' + escape(modeLabels[mode] || '可视化讲解') + '</span>' +
          '</p>' +
        '</header>' +
        proseHTML +
        labHTML(lesson, mode) +
        renderFollowUps(lesson) +
        renderWrapUp(lesson) +
        '<nav class="lesson-pager" aria-label="知识点翻页">' +
          (prevItem
            ? '<a class="pager-card" href="' + lessonHref(prevItem.chapter, prevItem.id) + '">' +
                '<span class="pager-dir">← 上一节' + (prevItem.chapter !== current ? '（第 ' + pad(prevItem.chapter) + ' 章）' : '') + '</span>' +
                '<span class="pager-title">' + escape(prevItem.title) + '</span></a>'
            : '<a class="pager-card" href="' + chapterHref(current) + '"><span class="pager-dir">← 返回</span><span class="pager-title">第 ' + pad(current) + ' 章目录</span></a>') +
          (nextItem
            ? '<a class="pager-card is-next" href="' + lessonHref(nextItem.chapter, nextItem.id) + '">' +
                '<span class="pager-dir">下一节' + (nextItem.chapter !== current ? '（第 ' + pad(nextItem.chapter) + ' 章）' : '') + ' →</span>' +
                '<span class="pager-title">' + escape(nextItem.title) + '</span></a>'
            : '<a class="pager-card is-next" href="' + root + 'index.html"><span class="pager-dir">全部章节 →</span><span class="pager-title">回到课程首页</span></a>') +
        '</nav>' +
      '</article>' + footer();

    // Draw any canvas panels embedded in inline story blocks
    els('.story-panel canvas[data-panel]', main).forEach(canvas => {
      drawGraph(canvas, storyGraphs[Number(canvas.dataset.panel)]);
    });

    mountLab(by('article.lesson-article', main), lesson);
  }

  function mountLab(article, lesson) {
    const workbench = by('.lesson-workbench', article);
    const form = by('.lab-form', article);
    const error = by('.lab-error', article);
    const stage = by('.stage', article);
    const pins = by('.step-pins', article);
    const pickBox = by('.pick-action', article);
    const note = by('.step-note', article);
    const meta = by('.step-meta', article);
    const snippet = by('.current-snippet', article);
    const codeDrawer = by('.code-drawer', article);
    const codeBlock = by('.code-block', article);
    const badgeOuter = by('.code-line-badge', article);
    const badgeInner = by('.code-line-badge-inner', article);
    const pre = by('.code-scroll', codeBlock);
    const codeLines = els('.code-line', pre);
    const controlsWrap = by('.lab-controls', article);
    const playbackRow = by('.step-playback', article);
    const previous = by('[data-act="previous"]', article);
    const next = by('[data-act="next"]', article);
    const reset = by('[data-act="reset"]', article);
    const play = by('[data-act="play"]', article);
    const splitBtn = by('[data-act="split"]', article);
    const speed = by('[data-act="speed"]', article);
    const progress = by('[data-act="progress"]', article);
    const liveSlider = by('[data-act="slider"]', article);
    const liveSliderVal = by('[data-act="slider-val"]', article);
    const presetButtons = els('[data-preset]', article);
    const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');

    let frames = [];
    let cursor = 0;
    let startCursor = 0;
    let pinButtons = [];
    let lineNumbers = [];
    let timer = null;

    function pause() {
      clearInterval(timer);
      timer = null;
      play.innerHTML = icon('play') + '<span>播放</span>';
    }

    function start() {
      if (cursor >= frames.length - 1) cursor = 0;
      pause();
      play.innerHTML = icon('pause') + '<span>暂停</span>';
      render();
      timer = setInterval(() => {
        if (cursor >= frames.length - 1) { pause(); return; }
        stepTo(cursor + 1);
      }, Number(speed.value));
    }

    function renderActiveSnippet(lines) {
      if (!lines.length || workbench.classList.contains('is-split')) {
        snippet.hidden = true;
        return;
      }
      const first = Math.max(1, lines[0] - 1);
      const last = Math.min(lesson.lines.length, lines[lines.length - 1] + 1);
      const rows = [];
      for (let ln = first; ln <= last; ln++) {
        const textLine = lesson.lines[ln - 1] ?? '';
        if (!textLine.trim() && !lines.includes(ln)) continue;
        rows.push('<span class="snip-line' + (lines.includes(ln) ? ' is-active' : '') + '">' +
          '<span class="snip-num">' + ln + '</span><span>' + formatCode(textLine || ' ') + '</span></span>');
      }
      snippet.hidden = !rows.length;
      snippet.innerHTML = rows.join('');
    }

    function render() {
      const frame = frames[cursor];
      if (!frame) return;
      lineNumbers = lesson.marks[frame.mark] || [];
      const lineLabel = lineNumbers.length ? '第 ' + lineNumbers.join('、') + ' 行' : '';
      const graphs = [];
      stage.innerHTML = frame.panels.map(panel => panelHTML(panel, graphs)).join('');
      els('canvas[data-panel]', stage).forEach(canvas => drawGraph(canvas, graphs[Number(canvas.dataset.panel)]));

      const strip = by('.node-scroll', stage);
      if (strip && strip.scrollWidth > strip.clientWidth) {
        const edge = by('.is-new', strip) || by('.is-removed', strip) || by('.is-dashed', strip);
        const pointer = by('.node-fields.is-active', strip);
        const origin = Number(edge?.dataset.origin);
        const target = Number(edge?.dataset.target);
        const center = edge
          ? (Math.abs(target - origin) < strip.clientWidth - 100 ? (origin + target) / 2 : origin)
          : pointer ? pointer.getBoundingClientRect().left - strip.getBoundingClientRect().left + 60 : 0;
        strip.scrollLeft = Math.max(0, center - strip.clientWidth / 2);
        strip.insertAdjacentHTML('beforebegin', '<small class="node-guide">↔ 可横向滑动查看完整指针链（橙粗线=新连接，红虚线×=旧连接已断开）</small>');
      }

      // Free-exploration choice (e.g., topological sort vertex picker — NEVER blocks playback!)
      const action = frame.pickAction;
      pickBox.hidden = !action;
      pickBox.innerHTML = action
        ? '<p>' + formatRich(action.prompt) + '（也可直接点「下一步」按默认顺序继续）</p><div class="pick-options">' +
          action.choices.map((choice, i) => '<button class="button secondary' + toneClass(choice.tone) +
            '" type="button" data-choice="' + i + '">' + escape(choice.label) + '</button>').join('') +
          (action.clearLabel ? '<button class="button secondary" type="button" data-choice="clear">' +
            escape(action.clearLabel) + '</button>' : '') + '</div>'
        : '';

      const totalSteps = frames.length - 1;
      meta.textContent = totalSteps > 0
        ? '步骤 ' + cursor + ' / ' + totalSteps + (lineLabel ? ' · 代码' + lineLabel : '')
        : (lineLabel ? '代码' + lineLabel : '当前状态');
      badgeOuter.textContent = lineLabel;
      badgeInner.textContent = lineLabel;
      note.textContent = frame.note;
      renderActiveSnippet(lineNumbers);

      codeLines.forEach((line, i) => line.classList.toggle('is-line', lineNumbers.includes(i + 1)));
      pinButtons.forEach(button => {
        const isCur = Number(button.dataset.step) === cursor;
        button.classList.toggle('is-current', isCur);
        button.setAttribute('aria-pressed', String(isCur));
      });

      controlsWrap.hidden = frames.length <= 1;
      play.hidden = frames.length <= 3;
      playbackRow.hidden = frames.length <= 4;
      if (splitBtn) splitBtn.hidden = !lesson.lines.length;
      previous.disabled = cursor === 0;
      next.disabled = cursor >= totalSteps;
      reset.disabled = cursor === startCursor;
      progress.max = Math.max(0, totalSteps);
      progress.value = cursor;
      progress.disabled = frames.length <= 1;
      progress.setAttribute('aria-valuetext', meta.textContent);
    }

    function syncCodeScroll(smooth) {
      if (!lineNumbers.length || !codeDrawer.open) return;
      const targetLine = codeLines[lineNumbers[0] - 1];
      if (!targetLine) return;
      const targetOffset = pre.scrollTop + targetLine.getBoundingClientRect().top - pre.getBoundingClientRect().top;
      const top = Math.max(0, Math.min(targetOffset - pre.clientHeight * 0.36, pre.scrollHeight - pre.clientHeight));
      if (smooth && !reducedMotion.matches) pre.scrollTo({top, behavior: 'smooth'});
      else pre.scrollTop = top;
    }

    function apply(targetStep, shouldAutoPlay = false) {
      pause();
      let invalidField = null;
      const entries = [];
      if (error) error.textContent = '';
      if (form) {
        els('[aria-invalid]', form).forEach(control => {
          control.removeAttribute('aria-invalid');
          control.removeAttribute('aria-describedby');
        });
      }
      try {
        for (const field of lesson.fields) {
          invalidField = form?.elements.namedItem(field.key);
          const rawVal = invalidField ? invalidField.value : String(field.value);
          entries.push([field.key, D.read(field, rawVal)]);
        }
        invalidField = null;
        frames = lesson.run(Object.fromEntries(entries));
      } catch (failure) {
        if (!(failure instanceof D.InputError)) throw failure;
        if (error) error.textContent = failure.message;
        if (invalidField) {
          invalidField.setAttribute('aria-invalid', 'true');
          invalidField.setAttribute('aria-describedby', error.id);
          invalidField.focus({preventScroll: true});
        }
        return false;
      }

      // Never jump into an old quiz-pinned startAt frame automatically unless explicitly requested
      const rawInit = Number.isInteger(frames.initial) ? frames.initial : 0;
      startCursor = frames[rawInit]?.quiz ? 0 : rawInit;
      cursor = Math.max(0, Math.min(targetStep ?? startCursor, frames.length - 1));

      const points = frames.flatMap((frame, index) => frame.pin ? [[index, cleanPinLabel(frame.pin)]] : []);
      if (startCursor > 0 && !frames[0].pin) points.unshift([0, '从头看起']);
      pins.hidden = !points.length;
      pins.innerHTML = points.map(([index, label]) =>
        '<button class="button secondary pin-btn" type="button" data-step="' + index + '">' + escape(label) + '</button>'
      ).join('');
      pinButtons = els('.pin-btn', pins);

      render();
      syncCodeScroll(false);
      if (shouldAutoPlay && frames.length > 1) start();
      return true;
    }

    function stepTo(index) {
      cursor = Math.max(0, Math.min(index, frames.length - 1));
      render();
      syncCodeScroll(true);
    }

    function seek(index) {
      pause();
      stepTo(index);
    }

    form?.addEventListener('submit', event => {
      event.preventDefault();
      if (apply()) {
        if (liveSlider && lesson.slider) {
          const bound = form.elements.namedItem(lesson.slider.field);
          if (bound) {
            liveSlider.value = bound.value;
            if (liveSliderVal) liveSliderVal.textContent = bound.value;
          }
        }
      }
    });

    for (const field of lesson.fields) {
      if (field.sync && form) {
        form.elements.namedItem(field.key)?.addEventListener('change', event => {
          field.sync(form.elements, event.target.value);
          apply();
        });
      }
    }

    liveSlider?.addEventListener('input', () => {
      const val = liveSlider.value;
      if (liveSliderVal) liveSliderVal.textContent = val;
      if (form && lesson.slider?.field) {
        const input = form.elements.namedItem(lesson.slider.field);
        if (input) input.value = val;
      }
      apply(lesson.slider?.step ?? (frames.length ? Math.min(cursor, frames.length - 1) : 0));
    });

    presetButtons.forEach((btn, idx) => btn.addEventListener('click', () => {
      const preset = lesson.presets[idx];
      presetButtons.forEach((b, i) => b.classList.toggle('is-active-pill', i === idx));
      if (form && preset.values) {
        Object.entries(preset.values).forEach(([k, v]) => {
          const ctrl = form.elements.namedItem(k);
          if (ctrl) ctrl.value = String(v);
        });
      }
      if (liveSlider && preset.values && lesson.slider?.field in preset.values) {
        liveSlider.value = String(preset.values[lesson.slider.field]);
        if (liveSliderVal) liveSliderVal.textContent = liveSlider.value;
      }
      apply(preset.step ?? 0, Boolean(preset.autoPlay));
    }));

    previous.addEventListener('click', () => { if (cursor > 0) seek(cursor - 1); });
    next.addEventListener('click', () => { if (cursor < frames.length - 1) seek(cursor + 1); });
    reset.addEventListener('click', () => seek(startCursor));
    play.addEventListener('click', () => { if (timer === null) start(); else pause(); });
    speed.addEventListener('change', () => { if (timer !== null) start(); });
    progress.addEventListener('input', () => seek(Number(progress.value)));

    by('[data-act="defaults"]', article)?.addEventListener('click', () => {
      form?.reset();
      presetButtons.forEach(b => b.classList.remove('is-active-pill'));
      if (liveSlider && lesson.slider) {
        liveSlider.value = String(lesson.slider.value);
        if (liveSliderVal) liveSliderVal.textContent = String(lesson.slider.value);
      }
      apply();
    });

    splitBtn.addEventListener('click', () => {
      const split = workbench.classList.toggle('is-split');
      if (!lesson.v3) document.body.classList.toggle('wide-reading', split);
      splitBtn.classList.toggle('is-active-pill', split);
      by('span', splitBtn).textContent = split ? '收起并排代码' : '并排对照代码';
      codeDrawer.open = split;
      renderActiveSnippet(lineNumbers);
      if (split) syncCodeScroll(false);
    });

    codeDrawer.addEventListener('toggle', () => {
      if (codeDrawer.open) syncCodeScroll(false);
      else if (workbench.classList.contains('is-split')) {
        workbench.classList.remove('is-split');
        if (!lesson.v3) document.body.classList.remove('wide-reading');
        splitBtn.classList.remove('is-active-pill');
        by('span', splitBtn).textContent = '并排对照代码';
        renderActiveSnippet(lineNumbers);
      }
    });

    pins.addEventListener('click', event => {
      const button = event.target.closest('[data-step]');
      if (button) seek(Number(button.dataset.step));
    });

    pickBox.addEventListener('click', event => {
      const button = event.target.closest('[data-choice]');
      if (!button || !form) return;
      const action = frames[cursor]?.pickAction;
      if (!action) return;
      const field = form.elements.namedItem(action.field);
      if (!field) return;
      const previousValue = field.value;
      const clear = button.dataset.choice === 'clear';
      const choice = clear ? {value: action.clearValue ?? ''} : action.choices[Number(button.dataset.choice)];
      field.value = choice.value;
      if (!apply(choice.jumpStep ?? action.targetStep ?? (clear ? cursor : cursor + 1))) {
        field.value = previousValue;
      }
    });

    // Keyboard shortcuts when reading a lesson (ignored in form inputs)
    (pageType === 'topic' ? workbench : document).addEventListener('keydown', event => {
      const tag = event.target?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || event.metaKey || event.ctrlKey || event.altKey) return;
      if (frames.length <= 1) return;
      if (event.key === 'ArrowRight' && cursor < frames.length - 1) { event.preventDefault(); seek(cursor + 1); }
      else if (event.key === 'ArrowLeft' && cursor > 0) { event.preventDefault(); seek(cursor - 1); }
    });

    window.addEventListener('pagehide', pause);
    apply(lesson.slider?.step);
    if (lesson.v3 && lesson.lines.length && lesson.splitDefault && matchMedia('(min-width: 1080px)').matches) splitBtn.click();
    const zoom = by('[data-act="zoom"]', article);
    if (zoom) {
      const modal = document.createElement('dialog');
      modal.className = 'lab-zoom-modal';
      modal.setAttribute('aria-label', '放大演示区');
      modal.innerHTML = '<button class="button secondary" type="button">关闭放大演示区</button>';
      const placeholder = document.createComment('lesson-workbench');
      workbench.before(placeholder, modal);
      zoom.addEventListener('click', () => {
        modal.append(workbench);
        modal.showModal();
        render();
        syncCodeScroll(false);
      });
      by('button', modal).addEventListener('click', () => modal.close());
      modal.addEventListener('close', () => {
        placeholder.after(workbench);
        zoom.focus({preventScroll: true});
        render();
        syncCodeScroll(false);
      });
    }
  }

  function renderV3LessonBody(lesson, graphs) {
    const details = (title, body, open = false) => '<details' + (open ? ' open' : '') +
      '><summary>' + formatRich(title) + '</summary>' + body + '</details>';
    const code = value => '<pre class="v3-code"><code>' + value.split('\n').map(formatCode).join('\n') + '</code></pre>';
    const widgets = [];
    let hasLab = false;
    const render = block => {
      switch (block.type) {
        case 'heading': return '<h2 class="lesson-section-title">' + formatRich(block.text) + '</h2>';
        case 'prose': return paragraphs(block.text);
        case 'analogy': return '<aside class="v3-analogy">' +
          (block.title ? '<h3>' + formatRich(block.title) + '</h3>' : '') + paragraphs(block.text) +
          (block.mapping?.length ? proseTable({
            headers: block.mapping.some(row => row.length > 2) ? ['生活实例', '数据结构', '说明'] : ['生活实例', '数据结构'],
            rows: block.mapping
          }) : '') + '</aside>';
        case 'figure': return renderArticleProse({
          title: lesson.title, principle: {diagram: block.diagram, caption: block.caption}
        }, graphs);
        case 'panel': return '<div class="v3-panel">' + panelHTML(block.panel, graphs) + '</div>';
        case 'widget': return '<figure class="widget-box"><div data-widget-slot="' + (widgets.push(block) - 1) +
          '"></div>' + (block.caption ? '<figcaption class="widget-caption">' + formatRich(block.caption) +
          '</figcaption>' : '') + '</figure>';
        case 'formula': return '<section class="v3-formula"><div class="math-display">' + formatMath(block.math) + '</div>' +
          paragraphs(block.meaning) + (block.symbols?.length ? '<ul>' + block.symbols.map(symbol =>
            '<li>' + formatRich(symbol) + '</li>').join('') + '</ul>' : '') + paragraphs(block.condition) +
          paragraphs(block.example) + (block.proof ? details('查看详细推导', paragraphs(block.proof)) : '') + '</section>';
        case 'table': return proseTable(block);
        case 'codeLayers': return '<section class="v3-code-layers">' + details(block.title || '核心 C++ 代码', code(block.core), true) +
          (block.explain?.length ? proseTable({headers: ['符号', '含义'], rows: block.explain}) : '') +
          (block.fullFunc ? details('完整函数实现', code(block.fullFunc)) : '') +
          (block.fullProgram ? details('完整 C++ 程序', code(block.fullProgram)) : '') +
          (block.cppBasics ? details('相关 C++ 基础知识', paragraphs(block.cppBasics)) : '') + '</section>';
        case 'callout': return '<aside class="principle-note' + toneClass(block.tone) + '">' +
          (block.label ? '<b>' + formatRich(block.label) + '</b>' : '') + paragraphs(block.text) + '</aside>';
        case 'details': return details(block.title, asList(block.content).map(item =>
          typeof item === 'string' ? paragraphs(item) : render(item)).join(''));
        case 'complexity': return '<div class="v3-complexity"><dl><div><dt>时间复杂度</dt><dd>' +
          formatRich(block.time) + '</dd></div><div><dt>空间复杂度</dt><dd>' + formatRich(block.space) +
          '</dd></div></dl>' + paragraphs(block.note) + '</div>';
        case 'lab':
          if (hasLab || typeof lesson.run !== 'function') return '';
          hasLab = true;
          return labHTML(lesson, lesson.mode, block.title);
        default: return '';
      }
    };
    const html = (lesson.lead ? '<div class="v3-lead">' + paragraphs(lesson.lead) + '</div>' : '') +
      asList(lesson.blocks).map(render).join('') +
      (typeof lesson.run === 'function' && !hasLab ? labHTML(lesson, lesson.mode) : '') +
      (lesson.summary ? '<aside class="v3-summary">' + paragraphs(lesson.summary) + '</aside>' : '');
    return {html, widgets};
  }

  function mountWidgets(article, widgets) {
    els('[data-widget-slot]', article).forEach(slot => {
      const block = widgets[Number(slot.dataset.widgetSlot)];
      D.widgets[block.widget]?.(slot, block.props ?? {});
    });
  }

  function v3Breadcrumb(ch, path) {
    return '<nav class="breadcrumbs" aria-label="面包屑"><a href="' + root + 'index.html">课程首页</a>' +
      '<span class="sep">/</span><a href="' + chapterHref(current) + '">第 ' + pad(current) + ' 章 ' +
      escape(ch.title) + '</a>' + path.map((segment, i) => {
        const slug = ch.topicSlugs?.[path.slice(0, i + 1).join('/')];
        return '<span class="sep">/</span>' + (slug && slug !== currentTopic
          ? '<a href="' + topicHref(current, slug) + '">' + escape(segment) + '</a>'
          : '<span>' + escape(segment) + '</span>');
      }).join('') + '</nav>';
  }

  function renderV3Reading(ch, lessons, path, topicTitle) {
    const graphs = [];
    const bodies = lessons.map(lesson => renderV3LessonBody(lesson, graphs));
    const index = allLessons.findIndex(item => item.chapter === current && item.id === lessons[0].id);
    const adjacent = [allLessons[index - 1], allLessons[index + 1]];
    const pager = topicTitle ? '' : '<nav class="lesson-pager" aria-label="知识点翻页">' +
      adjacent.map((item, i) => '<a class="pager-card' + (i ? ' is-next' : '') + '" href="' +
        (item ? lessonHref(item.chapter, item.id) : chapterHref(current)) + '"><span class="pager-dir">' +
        (i ? '下一节 →' : '← 上一节') + '</span><span class="pager-title">' +
        escape(item?.title ?? '返回本章目录') + '</span></a>').join('') + '</nav>';
    const heading = topicTitle ? 'h2' : 'h1';
    main.classList.add('v3-reading');
    main.innerHTML = arrowDefsSVG() + v3Breadcrumb(ch, path) +
      (topicTitle ? '<header class="v3-topic-head"><h1>' + escape(topicTitle) +
        '</h1><nav class="topic-jumps" aria-label="节内跳转">' + lessons.map(lesson =>
          '<a href="#' + escape(lesson.id) + '">' + escape(lesson.title) + '</a>').join('') + '</nav></header>' : '') +
      lessons.map((lesson, i) => '<article class="v3-lesson' + (i ? ' topic-divider' : '') + '" id="' +
        escape(lesson.id) + '"><header class="lesson-header"><' + heading + '>' + escape(lesson.title) +
        '</' + heading + '>' + (lesson.pages ? '<p class="lesson-meta-line">课件第 ' + escape(lesson.pages) +
          ' 页</p>' : '') + '</header>' + bodies[i].html + '</article>').join('') + pager + footer();
    els('canvas[data-panel]', main).forEach(canvas => drawGraph(canvas, graphs[Number(canvas.dataset.panel)]));
    els('.v3-lesson', main).forEach((article, i) => {
      mountWidgets(article, bodies[i].widgets);
      if (by('.lesson-workbench', article)) mountLab(article, lessons[i]);
    });
    if (topicTitle && location.hash) document.getElementById(location.hash.slice(1))?.scrollIntoView();
  }

  function renderV3Lesson(ch, lesson) {
    const entry = ch.lessons.find(item => item.id === lesson.id);
    renderV3Reading(ch, [lesson], entry ? getLessonPath(entry) : []);
  }

  function renderTopicPage() {
    const ch = catalog[current - 1];
    const path = topicPath(buildHierarchy(ch.lessons), ch, currentTopic);
    if (!path) return renderChapterDirectory();
    const ids = new Set(ch.lessons.filter(item => path.every((segment, i) =>
      getLessonPath(item)[i] === segment)).map(item => item.id));
    const lessons = (D.chapters[current] ?? []).filter(lesson => lesson.v3 && ids.has(lesson.id));
    if (!lessons.length) return renderChapterDirectory();
    renderV3Reading(ch, lessons, path, path.at(-1));
  }

  // Boot
  if (pageType === 'home') renderHome();
  else if (pageType === 'topic') renderTopicPage();
  else if (pageType === 'lesson') renderLessonPage();
  else renderChapterDirectory();
})();
