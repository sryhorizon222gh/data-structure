(function (D) {
  "use strict";

  const {diagram} = D.ch06Util;
  const {trace, facts, table, compare, text, pick} = D;
  const names = [...'abcdefghij'];
  const pairs = 'a:b g:d i:j c:b a:c h:i f:e f:d';
  const sample = [-3, 0, 1, -4, 5, 6, 3, -3, 7, 7];
  const add = config => D.ch06Add(D.v3Lesson(config));
  const lab = {type: 'lab'};
  const preset = (label, values) => ({label, values, step: 0});

  function root(parent, i) {
    while (parent[i] >= 0) i = parent[i];
    return i;
  }

  function forest(parent, path = [], changes = []) {
    const children = parent.map(() => []);
    const roots = [];
    parent.forEach((p, i) => p < 0 ? roots.push(i) : children[p].push(i));
    const tree = diagram('树根代表所在集合', names, children, roots, path);
    tree.changed = changes.map(change => String(change.r));
    return compare('森林与双亲数组', {
      title: '并查集森林', panels: [tree]
    }, {
      title: '双亲数组', panels: [
        table('parent[]', ['下标', 'data', 'parent', '含义'],
          parent.map((p, i) => [i, names[i], p, p < 0 ? '根，大小 ' + (-p) : '双亲 ' + names[p]]),
          path.at(-1), {highlightRows: path, activeCells: path.map(i => [i, 2]), cellChanges: changes})
      ]
    });
  }

  function readPairs(commands) {
    return D.words(commands, 12, 3).map(pair => {
      D.require(/^[a-j]:[a-j]$/.test(pair), '每对用 a:b 格式，元素为 a 到 j，各对用空格分隔。');
      return [names.indexOf(pair[0]), names.indexOf(pair[2])];
    });
  }

  function climb(parent, start, emit) {
    const path = [start];
    let r = start;
    while (parent[r] >= 0) {
      const next = parent[r];
      path.push(next);
      emit('find', '沿 parent[' + r + '] = ' + next + '，从 ' + names[r] + ' 到 ' + names[next] + '。', path);
      r = next;
    }
    emit('found', path.map(i => names[i]).join(' → ') + '，共 ' + (path.length - 1) +
      ' 跳。parent[' + r + '] = ' + parent[r] + '，找到根 ' + names[r] + '。', path);
    return r;
  }

  const findCode = `int Find(int r) { // @start
  while (sets[r].parent >= 0)
    r = sets[r].parent; // @find
  return r; // @found
}`;

  const unionCode = `void Union(int a, int b) { // @start
  int r1 = Find(a), r2 = Find(b); // @find,found
  if (r1 == r2) return; // @same
  sets[r1].parent += sets[r2].parent; // @union
  sets[r2].parent = r1; // @union
}`;

  const weightedCode = `void WeightedUnion(int a, int b) { // @start
  int r1 = Find(a), r2 = Find(b); // @find,found
  if (r1 == r2) return; // @same
  if (sets[r1].parent > sets[r2].parent)
    std::swap(r1, r2); // @size
  sets[r1].parent += sets[r2].parent; // @union
  sets[r2].parent = r1; // @union
}`;

  const compressCode = `int CollapsingFind(int i) { // @start
  int r = i;
  while (sets[r].parent >= 0)
    r = sets[r].parent; // @find
  while (i != r) { // @found
    int next = sets[i].parent;
    sets[i].parent = r; // @compress
    i = next;
  }
  return r; // @done
}`;
  const codeBlock = (core, fullFunc, explain) => ({
    type: 'codeLayers', core, explain,
    fullFunc: fullFunc.replace(/ \/\/ @[\w,]+/g, '')
  });

  function mergeTrace(commands, parent, weighted) {
    const t = trace();
    const emit = (mark, note, path, changes) => t(mark, note, forest(parent, path, changes));
    emit('start', '每个负数根项记录所在集合的大小。');
    for (const [a, b] of readPairs(commands)) {
      let r1 = climb(parent, a, emit);
      let r2 = climb(parent, b, emit);
      if (r1 === r2) {
        emit('same', names[a] + ' 和 ' + names[b] + ' 同根，跳过合并。', [r1]);
        continue;
      }
      if (weighted) {
        const swap = parent[r1] > parent[r2];
        const relation = swap ? ' > ' : parent[r1] === parent[r2] ? ' = ' : ' < ';
        emit('size', parent[r1] + relation + parent[r2] + '，保留根 ' + names[swap ? r2 : r1] + '。', [r1, r2]);
        if (swap) [r1, r2] = [r2, r1];
      }
      const first = parent[r1], second = parent[r2];
      parent[r1] += second;
      parent[r2] = r1;
      emit('union', '将 ' + names[r2] + ' 挂到 ' + names[r1] + '，新根项为 ' +
        first + ' + (' + second + ') = ' + parent[r1] + '。', [r2, r1],
        [{r: r1, c: 2, from: first, to: parent[r1]}, {r: r2, c: 2, from: second, to: r1}]);
    }
    if (parent.filter(p => p < 0).length === 1) {
      const height = Math.max(...parent.map((_, i) => {
        let levels = 1;
        while (parent[i] >= 0) {
          i = parent[i];
          levels++;
        }
        return levels;
      }));
      emit('union', '合并结束，树高为 ' + height + ' 层，共 ' + parent.length + ' 个结点。');
    }
    return t.frames;
  }

  add({
    id: 'ch06-eq-relation', title: '什么是等价关系', pages: '166–167', mode: 'concept',
    lead: '学生可以按是否同班分组，三角形可以按是否相似分组，软件测试也可以把测试同一功能的数据归为一组。',
    blocks: [
      {type: 'table', headers: ['性质', '用 $\\equiv$ 表示', '以同班为例'], rows: [
        ['自反性', '$a \\equiv a$', '每位学生和自己同班。'],
        ['对称性', '若 $a \\equiv b$，则 $b \\equiv a$', '小林和小周同班，小周也和小林同班。'],
        ['传递性', '若 $a \\equiv b$ 且 $b \\equiv c$，则 $a \\equiv c$', '小林、小周同班，小周、小陈同班，于是小林和小陈也同班。']
      ]},
      {type: 'callout', tone: 'bad', label: '反例', text: '大于 `>` 不满足自反性和对称性。$3>3$ 不成立，$3>2$ 成立时 $2>3$ 不成立。'}
    ],
    summary: '同时满足自反、对称和传递三条性质的关系就是等价关系。'
  });

  add({
    id: 'ch06-eq-class', title: '什么是等价类', pages: '167–168', mode: 'algorithm',
    lead: '等价关系把集合 $S$ 划分成若干**互不相交的子集**。每个子集都是一个等价类，集合中的每个元素恰好属于一类。',
    blocks: [
      {type: 'prose', text: [
        '课件给定 $S = \\{a,b,c,d,e,f,g,h,i,j\\}$。从十个单元素集合开始，依次处理 a≡b、g≡d、i≡j、c≡b、a≡c、h≡i、f≡e、f≡d。',
        '处理 c≡b 时，c 并入已有的 {a,b}。因此紧接着处理 a≡c 时，两者已经在同一组。'
      ]},
      lab
    ],
    fields: [text('commands', '等价对（如 a:b）', pairs)],
    presets: [preset('课件 p.168 的八个等价对', {commands: pairs})],
    run({commands = pairs} = {}) {
      const t = trace();
      const groups = names.map(name => [name]);
      function show(note, active = []) {
        t('', note,
          facts('当前划分', ['类别数', groups.length], ['等价类', groups.map(g => '{' + g.join(',') + '}').join('、')]),
          D.nest('等价类示意图', {name: 'S', items: groups.map(group => ({
            items: group.map(atom => ({atom, role: active.includes(atom) ? 'head' : ''}))
          }))}));
      }
      show('每个元素先单独成一类。');
      for (const [a, b] of readPairs(commands)) {
        const x = groups.findIndex(g => g.includes(names[a]));
        const y = groups.findIndex(g => g.includes(names[b]));
        const pair = names[a] + ' ≡ ' + names[b];
        if (x === y) {
          show(pair + '，两者已在同一类。', [names[a], names[b]]);
          continue;
        }
        groups[Math.min(x, y)] = [...groups[x], ...groups[y]].sort();
        groups.splice(Math.max(x, y), 1);
        show(pair + '，合并两者所在的类。', [names[a], names[b]]);
      }
      return t.frames;
    },
    summary: '处理完课件的八个等价对，得到 {a,b,c}、{d,e,f,g}、{h,i,j} 三个等价类。'
  });

  add({
    id: 'ch06-uf-why', title: '为什么需要并查集', pages: '169', mode: 'concept',
    lead: '等价对逐个到来时，每次都要先查两个元素属于哪一组，再决定是否合并。并查集用每组的代表来维护这种变化。',
    blocks: [
      {type: 'analogy', title: '班级代表', text: '把每个集合想成一个班级，每班选一名代表。想知道两人是不是同班，只看他们的代表是不是同一个人；合并两班时，只让一个代表归入另一个代表名下。'},
      {type: 'table', headers: ['操作', '作用'], rows: [
        ['Find（查代表／判同组）', '返回元素所在集合的代表。两个元素的代表相同，就属于同一组。'],
        ['Union（合并两集合）', '先查两个代表。代表不同，就把两个集合合成一组。']
      ]},
      {type: 'prose', text: '若数组给每个元素单独存组标签，合并时可能要扫过整个数组，找到并改掉其中一组的所有标签，耗时 $O(n)$。用树维护集合时，找到两个根后只需更新根项。'}
    ],
    summary: '并查集把动态连通性问题收束成 Find（找代表）和 Union（合并两棵树）两个核心操作。'
  });

  add({
    id: 'ch06-uf-storage', title: '并查集的存储结构', pages: '170、174–177', mode: 'storage',
    lead: '双亲表示法用一棵树表示一个集合，树根就是代表元。每个数组项 `sets[i]` 保存元素 `data` 和双亲域 `parent`。',
    blocks: [
      {type: 'table', headers: ['条件', 'parent 的含义'], rows: [
        ['`parent < 0`', '当前结点是根，`-parent` 正好是集合的结点数。初始化时每组只有一个元素，所以根项全为 `-1`。'],
        ['`parent >= 0`', '当前结点的双亲下标，从 0 开始。下标 `0` 也是合法的双亲。']
      ]},
      {type: 'panel', panel: forest(sample, [0, 1])},
      {type: 'codeLayers', title: '结点、初始化和按值查下标（p.174–177）',
        core: 'sets[i].data = es[i];\nsets[i].parent = -1;',
        fullFunc: `template <class ElemType>
struct ElemNode {
  ElemType data;
  int parent;
};

// UFSets 的成员函数定义
template <class ElemType>
UFSets<ElemType>::UFSets(ElemType es[], int n) {
  size = n;
  sets = new ElemNode<ElemType>[size];
  for (int i = 0; i < size; ++i) {
    sets[i].data = es[i];
    sets[i].parent = -1;
  }
}

template <class ElemType>
int UFSets<ElemType>::GetOrder(ElemType e) const {
  int p = 0;
  while (p < size && sets[p].data != e) ++p;
  return p == size ? -1 : p;
}`,
        explain: [['sets[i]', '双亲下标可以直接访问数组中的另一项。'], ['GetOrder', '按 data 顺序扫描，找不到时返回 -1。'], ['Differ(a, b)', '课件类模板另提供判异接口，比较 Find(a) != Find(b) 即可判断两者是否分属不同集合。']]
      }
    ],
    summary: '同一个 parent 域兼顾两种信息：负数表示树根和集合大小，非负整数表示双亲下标。'
  });

  const findStart = [-4, 0, -1, 0, 3];
  add({
    id: 'ch06-uf-find', title: '查找操作（Find）', pages: '178', mode: 'algorithm',
    lead: '从元素的下标出发，只要 `parent[r] >= 0`，就令 `r = parent[r]`。遇到 `parent[r] < 0` 时，当前结点就是根。',
    blocks: [
      lab,
      codeBlock('while (sets[r].parent >= 0)\n  r = sets[r].parent;', findCode,
        [['r', '先从元素下标出发，每步换成双亲下标。'], ['return r', '返回根的下标。按值查询时可以先用 GetOrder，找到下标后再沿树查找。']]),
      {type: 'complexity', time: '$O(h)$', space: '$O(1)$', note: '$h$ 为树高。从已知下标出发最多走 $h-1$ 条边，按值线性定位另需 $O(n)$。'}
    ],
    code: findCode,
    fields: [pick('query', '查询元素', 'e', {e: 'e', a: 'a'})],
    presets: [
      preset('查深层结点 e（爬 2 步到根）', {query: 'e'}),
      preset('查根结点 a（0 步即命中）', {query: 'a'})
    ],
    splitDefault: true,
    run({query = 'e'} = {}) {
      const t = trace(), start = names.indexOf(query);
      D.require(start >= 0 && start < findStart.length, '请选择森林中的元素。');
      t('start', '从 ' + query + ' 的下标 ' + start + ' 出发。', forest(findStart, [start]));
      climb(findStart, start, (mark, note, path) => t(mark, note, forest(findStart, path)));
      return t.frames;
    },
    summary: 'Find 只沿双亲链向上爬到负根为止，单次查询耗时与结点所在深度直接相关。'
  });

  const normal = 'a:d';
  const chain = 'i:j h:i g:h f:g e:f d:e c:d b:c a:b';
  add({
    id: 'ch06-uf-union', title: '合并操作（Union）', pages: '171–173、179–180', mode: 'algorithm',
    lead: '分别用 Find 找到两个元素的根。若根不同，就把第二棵树的根挂到第一棵树的根下面，并更新新集合的大小。',
    blocks: [
      {type: 'callout', tone: 'next', label: '先查同根', text: '若 `r1 == r2`，两元素已经同组，直接跳过。这样可避免根指向自己形成环，也避免重复累加集合大小。'},
      lab,
      {type: 'prose', text: '课件 p.180 从单元素集合出发，依次执行 `Union(n-2,n-1)`、`Union(n-3,n-2)`，直到 `Union(0,1)`。每一步都在已有树上加一个新根，最终成为高 $n$ 层的单链。'},
      codeBlock('sets[r1].parent += sets[r2].parent;\nsets[r2].parent = r1;', unionCode,
        [['+=', '先相加两个负大小。'], ['= r1', '再把原根 r2 的记录改为双亲下标。']]),
      {type: 'complexity', time: '最坏 $O(n)$', space: '$O(1)$', note: '给定元素下标，两次 Find 耗时由树高决定。根已知时，合并只改两个数组项，耗时 $O(1)$。'}
    ],
    code: unionCode,
    fields: [pick('initial', '初始森林', 'sample', {sample: '已有三个集合', single: '十个单元素集合'}),
      text('commands', '合并顺序（如 a:d）', normal)],
    presets: [
      preset('正常合并两集合', {initial: 'sample', commands: normal}),
      preset('同根跳过（a:c）', {initial: 'sample', commands: 'a:c'}),
      preset('最坏退化成单链（p.180）', {initial: 'single', commands: chain})
    ],
    splitDefault: true,
    run({initial = 'sample', commands = normal} = {}) {
      return mergeTrace(commands, initial === 'single' ? names.map(() => -1) : sample.slice(), false);
    },
    summary: '先判同根再合并；若不限制挂接方向，连续合并可能把树拉成高 $n$ 层的单链。'
  });

  const weightedExample = 'a:d';
  add({
    id: 'ch06-uf-weighted', title: '加权合并（WeightedUnion）', pages: '181–183、185', mode: 'algorithm',
    lead: '加权合并总把**结点少的树挂到结点多的树下面**。比如 `-3 > -4`，所以存着 −3 的根应该挂到存着 −4 的根下。',
    blocks: [
      {type: 'widget', widget: 'uf-compare', props: {mode: 'weighted'}, caption: '逐步执行同一组合并，对比普通合并与按大小合并的树高。'},
      {type: 'formula', math: 'h \\le \\lfloor \\log_2 n \\rfloor + 1',
        meaning: '根为第 1 层，$n$ 为元素总数。',
        proof: '一个结点每加深一层，就表示它所在的树被挂到了至少同样大的树下，合并后集合大小至少翻倍。从 1 增长到至多 $n$，最多翻倍 $\\lfloor \\log_2 n \\rfloor$ 次。'},
      lab,
      codeBlock('if (sets[r1].parent > sets[r2].parent)\n  std::swap(r1, r2);', weightedCode,
        [['>', '负数较大的根对应较小的集合。'], ['std::swap', '交换后统一把 r2 挂到 r1。两树等大时保留第一个根。']]),
      {type: 'complexity', time: '$O(\\log_2 n)$', space: '$O(1)$', note: '从已知下标查根。拿到两个根之后，比较和改写仍为 $O(1)$。'}
    ],
    code: weightedCode,
    fields: [pick('initial', '初始森林', 'sample', {sample: '已有 3 人组和 4 人组', single: '十个单元素集合'}),
      text('commands', '合并顺序（如 a:d）', weightedExample)],
    presets: [
      preset('3 人组并入 4 人组（p.182）', {initial: 'sample', commands: weightedExample}),
      preset('课件 p.168 的八个等价对', {initial: 'single', commands: pairs}),
      preset('用加权规则重跑单链序列（p.183）', {initial: 'single', commands: chain})
    ],
    splitDefault: true,
    run({initial = 'sample', commands = weightedExample} = {}) {
      return mergeTrace(commands, initial === 'single' ? names.map(() => -1) : sample.slice(), true);
    },
    summary: '总把小树挂到大树下，保证任意树高不超过 $\\lfloor \\log_2 n \\rfloor + 1$，避免单链退化。'
  });

  add({
    id: 'ch06-uf-compress', title: '路径压缩（CollapsingFind）', pages: '184、186', mode: 'algorithm',
    lead: '路径压缩分两阶段。先沿双亲找到根，再从起点沿原路走一遍，让沿途每个非根结点都直接指向这个根。',
    blocks: [
      {type: 'widget', widget: 'uf-compare', props: {mode: 'compress'}, caption: '切换压缩前后，观察树形和 parent 数组怎样一起改变。'},
      {type: 'prose', text: '改写前先用 `next` 暂存原双亲，沿它继续走。到达根时停止，根项仍保存集合的负大小。'},
      lab,
      codeBlock('int next = sets[i].parent;\nsets[i].parent = r;\ni = next;', compressCode,
        [['next', '保留原双亲，继续走原来的路径。'], ['i != r', '只改写非根结点，保留根项的负大小。']]),
      {type: 'complexity', time: '摊还 $O(\\alpha(n))$', space: '$O(1)$', note: '给定元素下标，路径压缩与加权合并配合时，每次操作的摊还代价近似常数。$\\alpha(n)$ 是反阿克曼函数，增长极慢。'}
    ],
    code: compressCode,
    fields: [pick('query', '查询序列', 'twice', {twice: 'Find(e), Find(e)', once: 'Find(e)', root: 'Find(g)'})],
    presets: [
      preset('连续两次 Find(e)（2 跳变 1 跳）', {query: 'twice'}),
      preset('查根结点 g（无需压缩）', {query: 'root'})
    ],
    splitDefault: true,
    run({query = 'twice'} = {}) {
      const t = trace();
      const parent = [-3, 0, 0, 6, 5, 6, -4, 8, -3, 8];
      const queries = query === 'root' ? [6] : query === 'once' ? [4] : [4, 4];
      for (const [index, start] of queries.entries()) {
        t('start', '第 ' + (index + 1) + ' 次执行 Find(' + names[start] + ')。阶段 1：找根。', forest(parent, [start]));
        const r = climb(parent, start, (mark, note, path) => t(mark, note, forest(parent, path)));
        t('found', '阶段 2：从起点沿原路走到根 ' + names[r] + '。', forest(parent, [start]));
        for (let i = start; i !== r;) {
          const next = parent[i];
          parent[i] = r;
          const changed = next !== r;
          const note = changed ? 'parent[' + i + '] 从 ' + next + ' 改为 ' + r + '。' :
            names[i] + ' 已直连根。';
          t('compress', note + ' 沿原双亲 ' + names[next] + ' 继续。',
            forest(parent, [i, r], changed ? [{r: i, c: 2, from: next, to: r}] : []));
          i = next;
        }
        t('done', '返回根 ' + names[r] + '，根项仍为 ' + parent[r] + '。', forest(parent, [r]));
      }
      return t.frames;
    },
    summary: '第一次查找顺手把路径压平直连树根，后续再查同一路径上的任意结点只需一跳。'
  });
})(globalThis.DS);
