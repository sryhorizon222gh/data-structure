(function (D) {
  "use strict";
  const {binary, kids, order, threadFields, thread, encodeForest, huffTrace} = D.ch06Util;
  const esc = value => String(value ?? '').replace(/[&<>"']/g, c =>
    ({'&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;'})[c]);
  const button = (label, value, active, group = 'choice') =>
    '<button type="button" class="widget-pill' + (active ? ' is-active' : '') + '" data-' +
    group + '="' + esc(value) + '" aria-pressed="' + Boolean(active) + '">' + esc(label) + '</button>';
  const pills = (labels, selected) => '<div class="widget-pills">' +
    labels.map((label, i) => button(label, i, selected === i)).join('') + '</div>';
  const caption = value => '<div class="widget-caption" aria-live="polite">' + value + '</div>';
  const legend = value => '<div class="widget-legend">' + value + '</div>';
  const subcap = value => '<div class="widget-subcap">' + value + '</div>';
  const svg = (w, h, body, label) => '<svg class="widget-svg" viewBox="0 0 ' + w + ' ' + h +
    '" role="group" aria-label="' + esc(label) + '">' + body + '</svg>';
  const text = (x, y, value, cls = '') => '<text x="' + x + '" y="' + y + '" class="' + cls + '">' + esc(value) + '</text>';
  const line = (x, y, u, v, cls = '') => '<line x1="' + x + '" y1="' + y + '" x2="' + u + '" y2="' + v + '" class="' + cls + '"/>';
  const target = (id, label) => ' data-node="' + id + '" tabindex="0" role="button" aria-label="' + esc(label) + '"';
  const parentOf = (children, id) => children.findIndex(branch => branch?.includes(id));
  const descendants = (children, id) => (children[id] ?? []).flatMap(child => [child, ...descendants(children, child)]);
  function ancestors(children, id) {
    const chain = [];
    for (let p = parentOf(children, id); p >= 0; p = parentOf(children, p)) chain.push(p);
    return chain;
  }

  function drawTree({labels, children, roots = [0], ranks, sides, tones = {}, interactive = false, extra, overlay, bottomPad = 0, stepWidth = 42, padX = 28}) {
    const positions = [];
    const edges = [];
    let depthMax = 0, column = 0;
    const width = Math.max(250, (ranks?.length ?? labels.length) * stepWidth + padX * 2 - 21);
    const xAt = i => padX + i * (width - padX * 2) / Math.max(1, (ranks?.length ?? labels.length) - 1);
    function visit(id, depth) {
      const branch = children[id] ?? [];
      depthMax = Math.max(depthMax, depth);
      branch.forEach(child => {
        edges.push([id, child]);
        visit(child, depth + 1);
      });
      let x = ranks ? (ranks.length === 1 ? width / 2 : xAt(ranks.indexOf(id))) :
        branch.length ? (positions[branch[0]][0] + positions[branch.at(-1)][0]) / 2 : xAt(column++);
      if (sides && branch.length === 1 && !ranks) x += sides[id] === 'left' ? 22 : -22;
      positions[id] = [x, 27 + depth * 66];
    }
    if (!labels.length || !roots.length) return svg(250, 56, text(125, 30, '空树'), '空树');
    roots.forEach(id => visit(id, 0));
    if (!ranks) {
      const xs = positions.filter(Boolean).map(([x]) => x);
      const shift = width / 2 - (Math.min(...xs) + Math.max(...xs)) / 2;
      positions.forEach(point => { point[0] += shift; });
    }
    const edgeHTML = edges.map(([a,b]) => line(...positions[a], ...positions[b], tones[b] ?? '')).join('');
    const nodeHTML = positions.map(([x,y], id) => '<g class="widget-node ' + (tones[id] ?? '') + '"' +
      ((interactive === true || (typeof interactive === 'function' && interactive(id))) ? target(id, labels[id]) : '') + '><circle cx="' + x +
      '" cy="' + y + '" r="17"/>' + text(x, y, labels[id]) + '</g>').join('');
    return svg(width, 65 + depthMax * 66 + bottomPad, edgeHTML + (extra?.(positions) ?? '') + nodeHTML + (overlay?.(positions) ?? ''), '树形结构');
  }

  function mount(container, view, select) {
    const body = document.createElement('div');
    container.append(body);
    const render = () => {
      const focused = document.activeElement;
      const data = body.contains(focused) ? {...focused.dataset} : {};
      body.innerHTML = view();
      const keys = Object.keys(data);
      if (keys.length) [...body.querySelectorAll('[data-node], [data-choice], [data-cell]')].find(el =>
        keys.every(key => el.dataset[key] === data[key]))?.focus({preventScroll: true});
    };
    const activate = event => {
      const item = event.target.closest('[data-node], [data-choice], [data-cell]');
      if (!item || !select) return;
      if (event.type === 'keydown' && (item.tagName === 'BUTTON' || !['Enter', ' '].includes(event.key))) return;
      if (event.type === 'keydown') event.preventDefault();
      select(item.dataset);
      render();
    };
    body.addEventListener('click', activate);
    body.addEventListener('keydown', activate);
    render();
    return body;
  }

  const general = {
    labels: [...'ABCDEFGHI'],
    children: [[1,2,3],[4,5],[],[6],[],[7,8],[],[],[]]
  };
  const names = ids => ids.map(id => general.labels[id]).join('、') || '无';
  const generalParents = general.labels.map((_, id) => parentOf(general.children, id));
  const generalDepths = general.labels.map((_, id) => ancestors(general.children, id).length + 1);

  D.widgets['tree-terms'] = container => {
    const terms = ['根结点','叶结点','兄弟','祖先','子孙','度','层次','子树'];
    const examples = [
      [[0], 'A 没有双亲，是整棵树的根结点。'],
      [[2,4,6,7,8], 'C、E、G、H、I 都没有孩子，是叶结点。'],
      [[1,2,3], 'B、C、D 有共同双亲 A，因此互为兄弟。'],
      [[0,1,5], '从 H 向上经过 F、B、A，这三个结点都是 H 的祖先。'],
      [[4,5,7,8], 'E、F、H、I 都在 B 下方，是 B 的子孙。'],
      [[0,1,2,3], 'A 有 B、C、D 三个直接孩子，因此 A 的度为 3。'],
      [[0,1,5,7], '沿 A → B → F → H 各走一条边就加一层，H 在第 4 层。'],
      [[1,4,5,7,8], '以 B 为根的子树包含 B 及其全部子孙。']
    ];
    let term = 0, selected = null;
    mount(container, () => {
      const [active, sentence] = examples[term];
      const tones = Object.fromEntries(active.map(id => [id,'blue']));
      let summary = sentence;
      if (selected !== null) {
        const up = ancestors(general.children, selected);
        const down = descendants(general.children, selected);
        const children = general.children[selected];
        for (const key of Object.keys(tones)) delete tones[key];
        up.forEach(id => { tones[id] = 'ancestor'; });
        down.forEach(id => { tones[id] = 'descendant'; });
        children.forEach(id => { tones[id] = 'green'; });
        if (up.length) tones[up[0]] = 'orange';
        tones[selected] = 'blue';
        summary = names([selected]) + ' 的双亲是 ' + names(up.slice(0,1)) + '，孩子是 ' +
          names(children) + '，祖先是 ' + names(up) + '，子孙是 ' + names(down) +
          '，度为 ' + children.length + '，位于第 ' + generalDepths[selected] + ' 层。';
      }
      return pills(terms, selected === null ? term : -1) + drawTree({...general, tones, interactive:true}) + caption(esc(summary));
    }, ({choice,node}) => {
      if (choice !== undefined) { term = Number(choice); selected = null; }
      else selected = Number(node);
    });
  };

  const slotTree = slots => {
    const labels = slots;
    const children = slots.map((slot,i) => slot == null ? [] :
      [2*i+1,2*i+2].filter(j => slots[j] != null));
    const ranks = [];
    function visit(i) {
      if (slots[i] == null) return;
      visit(2*i+1);
      ranks.push(i);
      visit(2*i+2);
    }
    visit(0);
    return {labels, children, ranks, roots:ranks.length ? [0] : []};
  };

  const gallery = figures => '<div class="widget-gallery">' + figures.map(([label,body]) =>
    '<figure>' + body + '<figcaption>' + esc(label) + '</figcaption></figure>').join('') + '</div>';

  D.widgets['bt-shapes'] = container => {
    const shapes = [
      ['空树', []], ['只有根 A', ['A']], ['只有左子树 A/B', ['A','B']],
      ['只有右子树 A\\B', ['A',null,'B']], ['左右子树都有', ['A','B','C']]
    ];
    container.innerHTML = gallery(shapes.map(([label,slots]) => [label, drawTree(slotTree(slots))])) +
      caption('左孩子和右孩子占不同的位置，A/B 与 A\\B 是两种不同的结构。');
  };

  const rightChain = n => {
    const slots = [];
    for (let i = 0; i < n; i++) slots[2 ** (i + 1) - 2] = i;
    return slots;
  };
  function chainTree(n) {
    const labels = Array.from({length:n}, (_,i) => i);
    return {
      labels, children: labels.map(i => i + 1 < n ? [i + 1] : []),
      ranks: labels, sides: labels.map(() => 'right'), roots: [0]
    };
  }
  const height = n => Math.ceil(Math.log2(n + 1));
  const complete = n => Array.from({length:n}, (_,i) => i);
  const slider = (label, n, max) => '<label class="widget-toolbar">' + label +
    ' <input type="range" min="1" max="' + max + '" value="' + n + '"><output>' + n + '</output></label>';

  D.widgets['bt-complete-builder'] = (container, {mode = 'complete'} = {}) => {
    let n = mode === 'prop2' ? 3 : 7;
    let shape = mode === 'full' ? 0 : 1;
    const canChangeShape = ['full','complete','prop1','prop6'].includes(mode);
    const max = mode === 'prop2' ? 4 : mode === 'full' ? 4 : 15;
    if (mode === 'full') n = 3;
    container.innerHTML = slider(mode === 'prop2' || mode === 'full' ? '树高 h' : '结点数 n', n, max);
    const range = container.querySelector('input');
    const output = container.querySelector('output');
    const preview = document.createElement('div');
    container.append(preview);
    const render = () => {
      const count = mode === 'full' ? 2 ** n - 1 : n;
      let slots = complete(count);
      if (canChangeShape && shape === 0) slots = complete(2 ** height(count) - 1);
      if (canChangeShape && shape === 3) {
        const indices = [2];
        slots = [0];
        for (let i = 1; i < Math.max(2, count); i++) {
          const j = indices.shift();
          slots[j] = i;
          indices.push(2*j+1,2*j+2);
        }
      }
      const chain = canChangeShape && shape === 2;
      const tree = chain ? chainTree(count) : slotTree(slots);
      const degree = [0,0,0];
      tree.ranks.forEach(id => degree[tree.children[id].length]++);
      const total = tree.ranks.length;
      let graphic = drawTree({...tree, tones: mode === 'prop6' ?
        Object.fromEntries(tree.ranks.map(id => [id,['green','gray','orange'][tree.children[id].length]])) : {}});
      let formula = 'n = ' + total + '，h = ' + (chain ? total : Math.max(...tree.ranks.map(i => height(i+1))));
      if (mode === 'prop1') formula = 'B = n − 1 = ' + total + ' − 1 = ' + (total - 1);
      if (mode === 'prop2') {
        graphic = gallery([['最少结点',drawTree(chainTree(n))],
          ['最多结点',drawTree(slotTree(complete(2 ** n - 1)))]]);
        formula = 'h ≤ n ≤ 2ʰ − 1 → ' + n + ' ≤ n ≤ ' + (2 ** n - 1);
      }
      if (mode === 'prop3') {
        graphic = gallery([['最小高度',drawTree(slotTree(complete(n)))],
          ['最大高度',drawTree(chainTree(n))]]);
        formula = '⌈log₂(n+1)⌉ ≤ h ≤ n → ' + height(n) + ' ≤ h ≤ ' + n;
      }
      if (mode === 'prop4') formula = 'h = ⌈log₂(n+1)⌉ = ⌈log₂(' + n + '+1)⌉ = ' + height(n);
      if (mode === 'prop6') formula = '<span class="widget-badge green">n₀ = ' + degree[0] +
        '</span> <span class="widget-badge gray">n₁ = ' + degree[1] +
        '</span> <span class="widget-badge orange">n₂ = ' + degree[2] + '</span> · n₀ = n₂ + 1 → ' +
        degree[0] + ' = ' + degree[2] + ' + 1';
      preview.innerHTML = (canChangeShape ? pills(['满','完全','单链','非完全反例'], shape) : '') + graphic + caption(formula);
    };
    range.addEventListener('input', () => { n = Number(range.value); output.value = n; render(); });
    preview.addEventListener('click', event => {
      const control = event.target.closest('[data-choice]');
      if (!control) return;
      shape = Number(control.dataset.choice);
      render();
      preview.querySelector('.is-active')?.focus();
    });
    render();
  };

  D.widgets['bt-index-sync'] = (container, {mode = 'prop5', n = 8} = {}) => {
    const scenarios = [complete(Math.min(31, Math.max(1,n))), ['A','B','C',null,'D',null,'E'], rightChain(4)];
    let scenario = 0, selected = 0;
    mount(container, () => {
      const slots = scenarios[scenario];
      const tree = slotTree(slots);
      const i = selected, p = Math.floor((i-1)/2), l = 2*i+1, r = 2*i+2;
      const tones = {[p]:'orange',[l]:'green',[r]:'green',[i]:'blue'};
      const cell = j => slots[j] == null ? '∅' : tree.labels[j];
      function result(j, side) {
        if (side === '双亲' && i === 0) return '，i = 0 是根，无双亲';
        if (j >= slots.length) return '，' + j + ' ≥ n，无此孩子';
        return slots[j] == null ? '，槽为空' : '，值为 ' + esc(cell(j));
      }
      return (mode === 'seq' ? pills(['完全二叉树','一般二叉树','右斜单支树'], scenario) : '') +
        drawTree({...tree, tones, interactive:true}) + '<div class="widget-array">' +
        Array.from({length:slots.length}, (_,j) => '<div class="' + (tones[j] ?? '') + '">' +
          button(cell(j), j, i === j, 'cell') + '<small>' + j + '</small></div>').join('') + '</div>' +
        caption('i = ' + i + '，n = ' + slots.length + (slots[i] == null ? '（当前槽为空）' : '') +
          '。双亲 = ⌊(' + i + '−1)/2⌋ = ' + p + result(p,'双亲') +
          '；左孩子 = 2×' + i + '+1 = ' + l + result(l) +
          '；右孩子 = 2×' + i + '+2 = ' + r + result(r) +
          (mode === 'seq' ? '。空间利用率 ' + tree.ranks.length + '/' + slots.length + ' = ' +
            Math.round(100*tree.ranks.length/slots.length) + '%' : '。'));
    }, ({choice,node,cell}) => {
      if (choice !== undefined) { scenario = Number(choice); selected = 0; }
      else selected = Number(node ?? cell);
    });
  };

  const sample = binary('A B C D E # F # # G');
  const binaryView = {
    labels: sample.map(node => node?.v),
    children: sample.map((node,i) => node ? kids(sample,i) : []),
    ranks: order(sample,0,'LDR')
  };
  let arrowSequence = 0;
  function arrowDefs(id) {
    return '<defs><marker id="' + id + '" viewBox="0 0 8 8" refX="7" refY="4" markerWidth="6" markerHeight="6" orient="auto-start-reverse">' +
      '<path d="M0 0L8 4L0 8Z" fill="context-stroke"/></marker></defs>';
  }
  const curve = (x,y,z,w,bend,tone,id) => '<path class="widget-arrow ' + tone +
    '" d="M' + x + ',' + y + ' Q' + ((x+z)/2+bend) + ',' + ((y+w)/2-22) + ' ' + z + ',' + w +
    '" marker-end="url(#' + id + ')"/>';

  D.widgets['bt-linked-nodes'] = (container, {tri = false} = {}) => {
    let selected = 0;
    const id = 'widget-pointer-' + ++arrowSequence;
    const fields = tri ? ['parent','left','data','right'] : ['left','data','right'];
    const fieldWidth = tri ? 34 : 36, boxWidth = fields.length * fieldWidth;
    const svgW = tri ? 660 : 590, svgH = tri ? 345 : 335;
    const positions = tri
      ? [[330,32],[165,118],[495,118],[78,206],[268,206],null,[572,206],null,null,[198,294]]
      : [[290,32],[134,118],[446,118],[58,204],[225,204],null,[505,204],null,null,[147,287]];
    const value = (node,field) => node[field === 'parent' ? 'p' : field === 'left' ? 'l' : 'r'];
    const describe = j => sample[j]?.v ?? 'nullptr';
    mount(container, () => {
      const links = [], boxes = [];
      sample.forEach((node,i) => {
        if (!node) return;
        const [cx,y] = positions[i];
        const x = cx - boxWidth/2;
        const parts = fields.map((field,j) => {
          const isData = field === 'data', to = value(node,field);
          const empty = !isData && to < 0;
          const mid = x + (j+.5)*fieldWidth;
          if (!isData && !empty) {
            const [u,v] = positions[to];
            const up = field === 'parent';
            const bend = up ? (mid < u ? -20 : 20) : 0;
            links.push(curve(mid,up ? y : y+29,u,up ? v+30 : v,bend,
              i === selected ? (up ? 'orange' : 'blue') : 'gray',id));
          }
          return '<rect class="' + (empty ? 'widget-null' : '') + '" x="' + (x+j*fieldWidth) + '" y="' + y +
            '" width="' + fieldWidth + '" height="29"/>' + text(mid,y+14,isData ? node.v : empty ? '^' : '•');
        }).join('');
        boxes.push('<g class="widget-node ' + (i === selected ? 'blue' : '') + '"' +
          target(i,node.v) + '>' + parts + '</g>');
      });
      const node = sample[selected];
      return legend(fields.join(' | ') + ' · ^ 表示 nullptr') +
        svg(svgW,svgH,arrowDefs(id)+links.join('')+boxes.join(''),'链式存储与指针') +
        caption('结点 ' + node.v + '：' + fields.filter(field => field !== 'data').map(field =>
          field + ' = ' + describe(value(node,field))).join('，') + '。左右域共有 ' +
          (binaryView.ranks.length+1) + ' 个空指针' + (tri ? '，根的 parent 域另外为空' : '') + '。');
    }, ({node}) => { selected = Number(node); });
  };

  D.widgets['thread-layers'] = container => {
    let layer = 0;
    const fields = threadFields(sample);
    thread(sample,fields);
    const id = 'widget-thread-' + ++arrowSequence;
    const descriptions = [
      '实线表示普通的左、右孩子指针。',
      '橙色虚框标出空指针域。',
      '蓝色虚线指向中序前驱，橙色虚线指向中序后继；两端越界的线索仍为空。',
      '标志位 0 表示孩子指针，1 表示线索。'
    ];
    mount(container, () => pills(['普通二叉树','显示空指针','显示线索','显示标志位'],layer) +
      drawTree({...binaryView, stepWidth: 54, padX: 42, bottomPad: layer === 3 ? 28 : layer >= 1 ? 16 : 0, extra(positions) {
        if (!layer) return '';
        return arrowDefs(id) + fields.map((node,i) => {
          if (!node) return '';
          const [x,y] = positions[i];
          const slots = [[node.l,node.lp,-1,'blue'],[node.r,node.rp,1,'orange']];
          return slots.map(([child,to,dir,tone]) => {
            if (child >= 0) return '';
            if (layer >= 2 && to >= 0) {
              const [u,v] = positions[to];
              return curve(x+dir*17,y-4,u-dir*17,v-2,-dir*8,'thread ' + tone,id);
            }
            const bx = layer === 3 ? x + dir*26 - 6 : x + dir*19 - 7;
            const by = layer === 3 ? y - 7 : y + 21;
            const bw = layer === 3 ? 12 : 14;
            const bh = layer === 3 ? 14 : 15;
            return '<rect class="widget-null" x="' + bx + '" y="' + by +
              '" width="' + bw + '" height="' + bh + '" rx="2"/>' + text(bx + bw/2, by + bh/2, '^', 'widget-small');
          }).join('');
        }).join('');
      }, overlay(positions) {
        if (layer !== 3) return '';
        return fields.map((node,i) => {
          if (!node) return '';
          const [x,y] = positions[i];
          return '<rect x="' + (x-16) + '" y="' + (y+20) + '" width="32" height="14" rx="4" fill="#ffffff" stroke="#b7c6bc" stroke-width="1"/>' +
            text(x,y+27,Number(node.lt) + ' | ' + Number(node.rt),'widget-small');
        }).join('');
      }}) + caption(descriptions[layer] + ' 中序：' + binaryView.ranks.map(i => sample[i].v).join(' → ')),
      ({choice}) => { layer = Number(choice); });
  };

  function weightedTree(tree) {
    if (Array.isArray(tree)) {
      const nodes = [];
      function add(value) {
        const i = nodes.length;
        nodes.push(null);
        if (!Array.isArray(value)) nodes[i] = {w:Number(value),l:-1,r:-1};
        else {
          const l = add(value[0]), r = add(value[1]);
          nodes[i] = {w:nodes[l].w+nodes[r].w,l,r};
        }
        return i;
      }
      return {a:nodes, root:add(tree)};
    }
    return tree;
  }

  D.widgets['huffman-wpl'] = (container, {trees} = {}) => {
    const defaults = [huffTrace(['A','B','C','D'],[7,5,2,4],D.trace()), [[7,5],[2,4]]];
    const examples = (trees?.length ? trees : defaults).map(weightedTree);
    let shape = 0, selected = null;
    mount(container, () => {
      const {a,root} = examples[shape];
      const children = a.map((_,i) => kids(a,i));
      const leaves = a.flatMap((node,i) => node.l<0 && node.r<0 ? [i] : []);
      const path = i => ancestors(children,i);
      const active = selected ?? leaves[0];
      const route = path(active);
      const tones = Object.fromEntries(route.map(i => [i,'blue']));
      tones[active] = 'orange';
      const terms = leaves.map(i => a[i].w + '×' + path(i).length);
      const total = leaves.reduce((sum,i) => sum + a[i].w*path(i).length,0);
      return pills(examples.map((item,i) => item.title ?? (trees ? '方案 ' + (i+1) : ['哈夫曼树','对照树'][i])),shape) +
        drawTree({labels:a.map(node => node.w),children,roots:[root],tones,interactive:i => leaves.includes(i)}) +
        caption('当前叶结点：wᵢ × lᵢ = ' + a[active].w + ' × ' + route.length + ' = ' + a[active].w*route.length +
          '。WPL = Σ wᵢlᵢ = ' + terms.join(' + ') + ' = ' + total + '。');
    }, ({choice,node}) => {
      if (choice !== undefined) { shape = Number(choice); selected = null; }
      else selected = Number(node);
    });
  };

  D.widgets['general-tree-reps'] = container => {
    const labels = ['双亲表示法','孩子链表法','多重链表法','双亲孩子表示法','孩子兄弟表示法'];
    const encoded = encodeForest({ids:general.labels,children:general.children,roots:[0]});
    const nodeName = i => general.labels[i] ?? '∅';
    const chain = ids => ids.map(nodeName).join(' → ') + (ids.length ? ' → ∅' : '∅');
    const views = [
      [['编号','data','parent'], i => [i,nodeName(i),generalParents[i]]],
      [['data','孩子链表'], i => [nodeName(i),chain(general.children[i])]],
      [['data','degree','各孩子指针'], i => [nodeName(i),general.children[i].length,...general.children[i].map(nodeName)]],
      [['data','parent','孩子链表'], i => [nodeName(i),generalParents[i],chain(general.children[i])]],
      [['data','firstChild','nextSibling'], i => [nodeName(i),nodeName(encoded[i].l),nodeName(encoded[i].r)]]
    ];
    let tab = 0, selected = 0;
    mount(container, () => {
      const [headers, row] = views[tab];
      const tones = {[selected]:'blue'};
      return pills(labels,tab) + drawTree({...general,tones,interactive:true}) +
        '<div class="table-scroll"><table class="prose-table"><thead><tr>' + headers.map(h => '<th>' + h + '</th>').join('') +
        '</tr></thead><tbody>' + general.labels.map((_,i) => {
          const [a,b,...rest] = row(i);
          const cells = headers.length === 2 ? [b] : [b,rest.join(' · ') || '∅'];
          return '<tr><th>' + button(a,i,selected===i,'cell') + '</th>' +
            cells.map(v => '<td>' + esc(v) + '</td>').join('') + '</tr>';
        }).join('') + '</tbody></table></div>' + caption('当前结点 ' + nodeName(selected) + ' · ' + labels[tab]);
    }, ({choice,node,cell}) => {
      if (choice !== undefined) tab = Number(choice);
      else selected = Number(node ?? cell);
    });
  };

  D.widgets['uf-compare'] = (container, {mode = 'weighted'} = {}) => {
    const merges = [[0,1],[1,2],[2,3],[3,4],[4,5]];
    let step = 0;
    const find = (parent,i) => {
      while (parent[i] >= 0) i = parent[i];
      return i;
    };
    function snapshot(weighted) {
      const p = Array(6).fill(-1);
      merges.slice(0,step).forEach(([a,b]) => {
        a = find(p,a); b = find(p,b);
        if (weighted && p[a] < p[b]) [a,b] = [b,a];
        p[b] += p[a];
        p[a] = b;
      });
      return p;
    }
    function figure(p, highlight = []) {
      const children = p.map((_,i) => p.flatMap((parent,j) => parent === i ? [j] : []));
      const roots = p.flatMap((value,i) => value < 0 ? [i] : []);
      const h = Math.max(...p.map((_,i) => ancestors(children,i).length)) + 1;
      return drawTree({labels:p.map((_,i) => i),children,roots,tones:Object.fromEntries(highlight.map(i => [i,'blue']))}) +
        subcap('高度 ' + h + ' · parent[] = [' + p.join(', ') + ']');
    }
    const labels = mode === 'compress' ? ['压缩前','压缩后'] :
      ['初始',...merges.map(([a,b]) => 'Union(' + a + ',' + b + ')')];
    mount(container, () => {
      if (mode === 'compress') {
        const before = [1,2,3,-4,5,-2];
        const after = step ? [3,3,3,-4,5,-2] : before;
        return pills(labels,step) + gallery([['原森林',figure(before,[0,1,2,3])],['Find(0)',figure(after,[0,3])]]) +
          caption(step ? '把路径上的结点 0、1、2 直接挂到根 3。' : '查找路径为 0 → 1 → 2 → 3。');
      }
      return pills(labels,step) + gallery([['普通合并',figure(snapshot(false))],['按大小加权合并',figure(snapshot(true))]]);
    }, ({choice}) => { step = Number(choice); });
  };
})(globalThis.DS);
