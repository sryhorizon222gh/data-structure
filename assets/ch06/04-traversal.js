(function (D) {
  "use strict";

  const {binary, rootOf, treeField, treePanel, getName} = D.ch06Util;
  const sample = 'A B C D E # F # # G H # # # I';
  const code = `void InOrder(Node* r) { // @start
  if (!r) return; // @empty

  InOrder(r->left); // @left
  visit(r); // @visit
  InOrder(r->right); // @right
} // @pop`;

  function run({s}) {
    const tree = binary(s);
    const trace = D.trace();
    const stack = [];
    const visited = [];

    function show(mark, note, focus, popped) {
      const frames = stack.map(({i, resume}, index) => ({
        fn: 'InOrder',
        args: {r: i < 0 ? 'nullptr' : getName(tree, i)},
        state: index === stack.length - 1 && !popped ? 'active' : 'waiting',
        resume
      }));
      trace(mark, note,
        treePanel(tree, focus, '蓝色：当前 · 橙色：等待 · 绿色：已输出', rootOf(tree), {
          done: visited,
          changed: stack.filter(frame => frame.resume && frame.i !== focus).map(frame => frame.i)
        }),
        D.callstack('递归调用栈', frames, {depthLabel: true, popped}),
        D.row('中序输出', visited.map(i => getName(tree, i))));
    }

    function traverse(i) {
      const name = getName(tree, i);
      const frame = {i, resume: ''};
      stack.push(frame);
      show('start', i < 0 ? '进入空子树的调用。' : '进入结点 ' + name + '，准备处理左子树。', i);
      if (i < 0) {
        stack.pop();
        show('empty', 'r 为空，立即返回。', -1, {fn: 'InOrder', args: {r: 'nullptr'}});
        return;
      }

      const {l, r} = tree[i];
      show('left', '递归进入 ' + name + ' 的左子树。', i);
      frame.resume = '执行 `visit(r)`，输出 ' + name + '。';
      traverse(l);

      frame.resume = '';
      visited.push(i);
      show('visit', '左子树已返回，输出 ' + name + '。', i);

      show('right', '递归进入 ' + name + ' 的右子树。', i);
      frame.resume = '右子树返回后，本层函数结束。';
      traverse(r);

      stack.pop();
      show('pop', name + ' 的左右子树都已处理，本层返回。', -1, {fn: 'InOrder', args: {r: name}});
    }

    traverse(rootOf(tree));
    return trace.frames;
  }

  D.ch06Add(D.v3Lesson({
    id: 'ch06-bt-inorder',
    title: '中序遍历（LDR）',
    pages: '45–51',
    mode: 'recursion',
    lead: '中序遍历从根 A 进入，为什么第一个输出的却是左下角的 D？因为每个结点都必须先走完左子树，才能输出自己。',
    blocks: [
      {type: 'prose', text: '每一层都按左子树（L）→ 访问根（D）→ 右子树（R）的顺序执行。进入结点只表示递归调用开始，执行到 `visit(r)` 才输出。'},
      {
        type: 'codeLayers',
        core: code.replace(/ \/\/ @\w+/g, ''),
        explain: [
          ['`!r`', '子树为空，立即返回。'],
          ['`InOrder(r->left)`', '先处理左子树。'],
          ['`visit(r)`', '左子树返回后，访问当前结点。'],
          ['`InOrder(r->right)`', '访问后处理右子树。']
        ],
        fullFunc: `template <class ElemType>
void BinaryTree<ElemType>::InOrder(
    BinTreeNode<ElemType>* r, void (*Visit)(const ElemType&)) const {
  if (!r) return;
  InOrder(r->leftChild, Visit);
  (*Visit)(r->data);
  InOrder(r->rightChild, Visit);
}

template <class ElemType>
void BinaryTree<ElemType>::InOrder(void (*Visit)(const ElemType&)) const {
  InOrder(root, Visit);
}`,
        cppBasics: '调用栈为每层调用保存独立的结点指针 `r` 和返回位置。左子树返回时，本层从调用语句之后继续，接着执行 `visit(r)`。'
      },
      {type: 'lab', title: '中序遍历的调用与返回'},
      {
        type: 'complexity',
        time: '$O(n)$。每个结点进栈、访问、出栈各一次。',
        space: '$O(h)$。最多同时保留 $h$ 层非空调用，另有至多一层空调用。树退化成链时为 $O(n)$。'
      }
    ],
    code,
    fields: [treeField(sample)],
    run,
    splitDefault: true,
    presets: [
      {label: '看首次输出 D 的瞬间', values: {s: sample}, step: run({s: sample}).findIndex(frame => frame.mark === 'visit')},
      {label: '从根 A 慢速回放', values: {s: sample}, step: 0, autoPlay: true},
      {label: '小树示例（A B C D E）', values: {s: 'A B C D E'}}
    ],
    summary: '左子树返回后输出当前结点，右子树返回后结束本层调用。沿这两个返回位置就能读懂中序遍历。'
  }));

  const {order, kids, diagram} = D.ch06Util;
  const small = 'A B C D E';
  const add = config => D.ch06Add(D.v3Lesson(config));
  const prose = text => ({type: 'prose', text});
  const lab = title => ({type: 'lab', title});
  const layers = (source, explain) => ({
    type: 'codeLayers', core: source.replace(/ \/\/ @\w+/g, ''), explain
  });
  const recursiveCost = {
    type: 'complexity',
    time: '$O(n)$。每个结点只处理一次。',
    space: '$O(h)$。调用栈随树高增长，另有至多一层空调用。'
  };

  D.ch06Add(D.v3Lesson({
    id: 'ch06-bt-trav-what', title: '什么是遍历', pages: '43–44', mode: 'concept',
    lead: '按指定顺序访问每个结点一次且仅一次，就能把非线性的树读成一条线性序列。',
    blocks: [
      prose('L 表示遍历左子树，D 表示访问根，R 表示遍历右子树。三个动作的排列共有六种，每棵子树都重复同一顺序。'),
      {type: 'figure', diagram: 'dfs-example', caption: '中序先后进入 A、B、D，等 D 的空左子树返回才输出 D。'},
      {type: 'callout', tone: 'blue', label: '进入与访问', text: '**进入结点**表示开始处理以它为根的子树。执行 D 时才**访问结点**，演示中用输出结点名表示访问。'},
      {type: 'table', headers: ['根的访问时机', '先左后右', '先右后左'], rows: [
        ['子树之前', 'DLR（先序）', 'DRL'],
        ['两棵子树之间', 'LDR（中序）', 'RDL'],
        ['子树之后', 'LRD（后序）', 'RLD']
      ]}
    ],
    summary: '右优先的三种顺序与左优先镜像对应。教学中固定先左后右，比较根的三个访问时机，再用层序观察逐层访问。'
  }));

  const walks = {
    DLR: {fn: 'PreOrder', name: '先序'},
    LDR: {fn: 'InOrder', name: '中序'},
    LRD: {fn: 'PostOrder', name: '后序'}
  };
  const actions = {L: 'left', R: 'right', D: 'visit'};
  function walkSource(pattern, prefix = '') {
    const {fn} = walks[pattern];
    const statements = {L: fn + '(r->left);', R: fn + '(r->right);', D: 'visit(r);'};
    return [
      'void ' + fn + '(Node* r) { // @' + prefix + 'start',
      '  if (!r) return; // @' + prefix + 'empty',
      ...Array.from(pattern, action => '  ' + statements[action] + ' // @' + prefix + actions[action]),
      '} // @' + prefix + 'pop'
    ].join('\n');
  }

  function walkTrace(s, pattern, source, prefix = '') {
    const tree = binary(s), trace = D.trace(), stack = [], visited = [];
    const {fn, name} = walks[pattern];
    const lines = source.split('\n');
    function show(mark, note, focus, popped) {
      trace(prefix + mark, note,
        treePanel(tree, focus, '当前结点与已输出结点', rootOf(tree), {
          done: visited, changed: stack.filter(frame => frame.resume).map(frame => frame.i)
        }),
        D.callstack('递归调用栈', stack.map(({i, resume}) => ({
          fn, args: {r: i < 0 ? 'nullptr' : tree[i].v},
          state: resume ? 'waiting' : 'active', resume
        })), {depthLabel: true, popped}),
        D.row(name + '输出', visited.map(i => tree[i].v)));
    }
    function walk(i) {
      const v = i < 0 ? 'nullptr' : tree[i].v;
      const frame = {i, resume: ''};
      stack.push(frame);
      show('start', '进入 ' + fn + '(' + v + ')。', i);
      if (i < 0) {
        show('empty', 'r 为空，立即返回，输出保持原样。', i);
      } else {
        Array.from(pattern).forEach((action, k) => {
          const mark = actions[action];
          if (action === 'D') {
            visited.push(i);
            show(mark, '执行 visit(r)，输出 ' + v + '。', i);
            return;
          }
          const dir = action === 'L' ? '左' : '右';
          const next = actions[pattern[k + 1]] || 'pop';
          const line = lines.findIndex(text => text.endsWith('// @' + prefix + next));
          frame.resume = '第 ' + (line + 1) + ' 行 · ' + lines[line].split(' //')[0].trim();
          show(mark, v + ' 挂起，等待' + dir + '子树返回。', i);
          walk(tree[i][action.toLowerCase()]);
          const resume = frame.resume;
          frame.resume = '';
          show(next, '恢复 ' + v + '，接下来执行' + resume + '。', i);
        });
      }
      stack.pop();
      show(i < 0 ? 'empty' : 'pop', v + ' 的调用出栈。', -1, {fn, args: {r: v}});
    }
    walk(rootOf(tree));
    return trace.frames;
  }

  for (const {pattern, id, pages, lead, focus, label} of [
    {pattern: 'DLR', id: 'preorder', pages: '52–54',
      lead: '先访问根，再遍历左子树，最后遍历右子树。从 A 进入后，第一项立刻输出 A。',
      focus: 'A', label: '看根如何最先输出'},
    {pattern: 'LRD', id: 'postorder', pages: '55–57',
      lead: '先遍历左子树，再遍历右子树，最后访问根。两边都处理完才轮到根，适合汇总子树结果或释放结点。',
      focus: 'B', label: '看何时才输出 B'}
  ]) {
    const {name, fn} = walks[pattern], source = walkSource(pattern);
    const play = ({s}) => walkTrace(s, pattern, source);
    add({
      id: 'ch06-bt-' + id, title: name + '遍历（' + pattern + '）', pages, mode: 'recursion', lead,
      blocks: [
        layers(source, [
          ['`!r`', '空子树立即返回。'],
          ['`visit(r)`', pattern === 'DLR' ? '递归进入孩子前输出当前根。' : '等左右子树都返回，再输出当前根。'],
          ['`' + fn + '`', '左右子树各自按同一顺序递归。']
        ]),
        lab(name + '遍历的调用与返回'), recursiveCost
      ],
      code: source, fields: [treeField(sample)], run: play, splitDefault: true,
      presets: [
        {label, values: {s: sample}, step: play({s: sample}).findIndex(frame => frame.note === '执行 visit(r)，输出 ' + focus + '。')},
        {label: '从头慢速回放', values: {s: sample}, step: 0, autoPlay: true},
        {label: '小树示例', values: {s: small}}
      ],
      summary: pattern === 'DLR' ? '先输出双亲，再输出其左、右子树。' : '每个结点都在自己的所有后代之后输出。'
    });
  }

  const levelCode = `void LevelOrder(Node* root) {
  queue<Node*> q;
  if (root) q.push(root); // @start
  while (!q.empty()) {
    Node* r = q.front(); q.pop(); // @take
    visit(r); // @visit
    if (r->left) q.push(r->left); // @left
    if (r->right) q.push(r->right); // @right
  }
} // @done`;
  function levelRun({s}) {
    const tree = binary(s), trace = D.trace();
    const queue = tree[0] ? [0] : [], out = [];
    const names = ids => ids.map(i => tree[i].v);
    const show = (mark, note, i = -1) => trace(mark, note,
      treePanel(tree, i, '层序遍历', rootOf(tree), {done: out, changed: queue}),
      D.row('待访问队列（队首 → 队尾）', names(queue), 0, {0: '队首'}),
      D.row('层序输出', names(out)));
    show('start', tree[0] ? '根结点入队。' : '空树，队列为空。');
    while (queue.length) {
      const i = queue.shift(), {v, l, r} = tree[i];
      show('take', v + ' 出队。', i);
      out.push(i);
      show('visit', '输出 ' + v + '。', i);
      for (const [mark, child, dir] of [['left', l, '左'], ['right', r, '右']]) {
        if (child >= 0) queue.push(child);
        show(mark, v + ' 的' + dir + (child < 0 ? '孩子为空，跳过。' : '孩子 ' + tree[child].v + ' 接到队尾。'), i);
      }
    }
    show('done', '队列为空，遍历结束。');
    return trace.frames;
  }

  add({
    id: 'ch06-bt-levelorder', title: '层序遍历', pages: '58–60', mode: 'algorithm',
    lead: '从第 1 层起逐层自左向右访问。先进先出队列让上一层尚未处理的结点先出队。',
    blocks: [
      prose('B 出队后，D、E 依次入队，排在已经等待的 C 后面，所以下一个输出 C。'),
      layers(levelCode, [['`q.pop()`', '取走队首，接着访问该结点。'], ['`q.push()`', '非空孩子先左后右加入队尾。']]),
      lab('逐步观察队首与队尾'),
      {type: 'complexity', time: '$O(n)$。每个结点各入队、出队一次。', space: '$O(w)$。队列至多容纳相邻两层的结点，$w$ 是最大层宽。'}
    ],
    code: levelCode, fields: [treeField(sample)], run: levelRun, splitDefault: true,
    presets: [
      {label: '看 B 出队后队列变化', values: {s: sample}, step: levelRun({s: sample}).findIndex(frame => frame.note === 'B 出队。')},
      {label: '从头回放', values: {s: sample}, step: 0, autoPlay: true}
    ],
    summary: '每轮输出队首，把左、右非空孩子依次排到队尾。'
  });

  const recursionCode = Object.keys(walks).map(pattern => walkSource(pattern, pattern)).join('\n\n');
  add({
    id: 'ch06-bt-recursion', title: '递归调用与返回过程', pages: '61–63', mode: 'recursion',
    lead: '跟着 A、B、C、D、E 的调用栈，观察一次递归如何暂停、返回并继续执行。',
    blocks: [
      {type: 'analogy', title: '夹一张书签', text: '看书时夹好书签去查另一本书，查完再回到书签处继续读。栈帧保存的正是这张书签的位置和本层局部指针 `r`。'},
      prose('进入左子树时，双亲栈帧挂起，保留自己的 `r`。遇到 `nullptr` 时，本层通过判空立即返回。双亲恢复后，从调用语句的下一行继续，下一行也可能是函数的结束括号。'),
      lab('跟踪入栈、挂起、返回和恢复'), recursiveCost
    ],
    code: recursionCode, fields: [treeField(small), D.pick('pattern', '访问顺序', 'LDR', {LDR: '中序 LDR', DLR: '先序 DLR', LRD: '后序 LRD'})],
    run: ({s, pattern}) => walkTrace(s, pattern, recursionCode, pattern),
    splitDefault: true,
    summary: '看栈帧中的返回行，就能判断双亲下一步是输出、进入另一棵子树，还是结束本层。'
  });

  const comparisonTree = binary(sample);
  const sequence = pattern => order(comparisonTree, 0, pattern).map(i => comparisonTree[i].v).join(' ');
  add({
    id: 'ch06-bt-trav-compare', title: '四种遍历方式的对比', pages: '43–63', mode: 'concept',
    lead: '同一棵树可以读出四条序列。先看根何时输出，再看哪些结点必须等到下一步。',
    blocks: [
      {type: 'figure', diagram: 'tree-walk-ribbon', caption: '图中用小树标示经过 B 的三个时机。下表统一使用九结点课件树。'},
      {type: 'panel', panel: treePanel(comparisonTree, -1, '四条序列使用的同一棵树')},
      {type: 'table', headers: ['对比项', '先序', '中序', '后序', '层序'], rows: [
        ['根的位置', '子树前', '两棵子树之间', '子树后', '第 1 层'],
        ['数据结构', '调用栈', '调用栈', '调用栈', 'FIFO 队列'],
        ['输出', sequence('DLR'), sequence('LDR'), sequence('LRD'), 'A B C D E F G H I'],
        ['典型用途', '先建双亲再复制孩子', 'BST 有序输出', '释放结点、求高度', '按层搜索'],
        ['时间', '$O(n)$', '$O(n)$', '$O(n)$', '$O(n)$'],
        ['辅助空间', '$O(h)$', '$O(h)$', '$O(h)$', '$O(w)$']
      ]},
      prose('$h$ 是树高，$w$ 是最大层宽。辅助空间按调用栈或队列计算。')
    ],
    summary: '三种深度优先遍历用访问根的时机区分。层序用队列维持逐层访问的顺序。'
  });

  for (const count of [true, false]) {
    const fn = count ? 'NodeCount' : 'Height';
    const title = count ? '结点总数' : '高度';
    const result = count ? 'left + right + 1' : 'max(left, right) + 1';
    const source = `int ${fn}(const Node* r) { // @start
  if (!r) return 0; // @empty
  int left = ${fn}(r->left); // @left
  int right = ${fn}(r->right); // @right
  return ${result}; // @result
} // @pop`;
    function measure({s}) {
      const tree = binary(s), trace = D.trace(), stack = [], values = new Map();
      function show(mark, note, focus, popped, ret) {
        const panel = treePanel(tree, focus, '已返回的子树' + title, rootOf(tree), {done: [...values.keys()]});
        for (const [i, value] of values) panel.labels[i] = tree[i].v + '(' + value + ')';
        const top = stack.at(-1);
        trace(mark, note, panel,
          D.callstack('递归调用栈', stack.map(frame => ({...frame, locals: {...frame.locals}})), {depthLabel: true, popped}),
          D.facts('本步结果', ['左子树', top?.locals.left ?? '待返回'],
            ['右子树', top?.locals.right ?? '待返回'], ['返回值', ret ?? '待计算']));
      }
      function visit(i) {
        const name = i < 0 ? 'nullptr' : tree[i].v;
        const frame = {fn, args: {r: name}, state: 'active', locals: {}};
        stack.push(frame);
        show('start', '进入 ' + fn + '(' + name + ')。', i);
        let value = 0;
        if (i < 0) {
          show('empty', '空子树返回 0。', i, undefined, 0);
        } else {
          frame.state = 'waiting';
          frame.resume = '第 4 行 · 保存左值并开始右子树调用';
          show('left', '先求 ' + name + ' 的左子树' + title + '。', i);
          const left = frame.locals.left = visit(tree[i].l);
          frame.resume = '第 5 行 · 保存右值并合并两侧结果';
          show('right', '保留左值 ' + left + '，再求右子树' + title + '。', i);
          const right = frame.locals.right = visit(tree[i].r);
          frame.state = 'returning';
          delete frame.resume;
          value = count ? left + right + 1 : Math.max(left, right) + 1;
          values.set(i, value);
          show('result', name + ' 汇总左右返回值 ' + left + '、' + right + '，得到 ' + value + '。', i, undefined, value);
        }
        stack.pop();
        show(i < 0 ? 'empty' : 'pop', name + ' 出栈，返回 ' + value + '。', -1, {...frame, ret: value}, value);
        return value;
      }
      const total = visit(rootOf(tree));
      show('pop', '整棵树的' + title + '为 ' + total + '。', rootOf(tree), undefined, total);
      return trace.frames;
    }
    add({
      id: 'ch06-bt-' + (count ? 'node-count' : 'height'), title: '求二叉树的' + title,
      pages: count ? '64' : '65', mode: 'recursion',
      lead: count ? '左、右子树各报出自己的结点数，根把两份数字加起来，再把自己计入一次。'
        : '从根出发的最长路径只经过一侧子树，所以比较两侧的高度，再加上根所在的一层。',
      blocks: [
        {type: 'formula', math: count ? '总结点数 = 左子树结点数 + 右子树结点数 + 1' : 'h = max(h_L, h_R) + 1',
          condition: '空树返回 $0$。', example: count ? 'B 有两个叶孩子，共 $1+1+1=3$ 个结点。' : '叶子高 $1$，默认树中的 B 高 $2$，A 高 $3$。'},
        layers(source, [['`!r`', '空子树提供零基准。'], ['`return ' + result + '`', '等两个递归调用都返回后再汇总。']]),
        lab('从叶子向根汇总' + title), recursiveCost
      ],
      code: source, fields: [treeField('A B C D E # F')], run: measure, splitDefault: true,
      summary: count ? '左右数量都要计入，再加当前根。' : '只取较高的一侧，再加当前根的一层。'
    });
  }

  const rebuildCode = `Node* CreateBinaryTree(int b, int l, int r) { // @start
  if (l == r) return nullptr; // @empty
  auto key = pre[b];
  int k = pos.at(key);
  Node* root = new Node(key); // @root
  root->left = CreateBinaryTree(b + 1, l, k); // @left
  root->right = CreateBinaryTree(b + 1 + k - l, k + 1, r); // @right
  return root; // @pop
}`;
  const splitKeys = input => {
    const keys = D.words(input, 14, 14);
    return keys.length === 1 && /^[A-Z]+$/.test(keys[0]) ? [...keys[0]] : keys;
  };
  function rebuildRun({pre, mid}) {
    const P = splitKeys(pre), M = splitKeys(mid), pos = new Map(M.map((key, i) => [key, i]));
    D.require(P.length === M.length && new Set(P).size === P.length &&
      pos.size === M.length && P.every(key => pos.has(key)), '两序列须包含相同且互异的结点标识。');
    const trace = D.trace(), tree = [], stack = [];
    const range = (start, end) => Array.from({length: end - start}, (_, i) => start + i);
    function build(b, l, r, parent, side) {
      const end = b + r - l;
      const frame = {fn: 'CreateBinaryTree', args: {b, l, r}, state: 'active'};
      stack.push(frame);
      function show(mark, note, focus, popped) {
        const panel = treePanel(tree, focus, '逐步重建的二叉树');
        panel.edges = panel.edges.map(([u, v]) => [u, v, tree[u].l === Number(v) ? '左' : '右']);
        trace(mark, note, panel,
          D.callstack('重建调用栈', stack.map(item => ({...item})), {depthLabel: true, popped}),
          D.row('先序 [' + b + ', ' + end + ')', P, range(b, end)),
          D.row('中序 [' + l + ', ' + r + ')', M, range(l, r)));
      }
      show('start', '检查两段待重建的序列。', parent);
      if (l === r) {
        stack.pop();
        show('empty', '空区间返回 nullptr。', parent, {...frame, ret: 'nullptr'});
        return;
      }
      const v = P[b], k = pos.get(v), i = tree.length;
      D.require(k >= l && k < r, '两序列不相容，先序根未出现在当前中序区间。');
      tree.push({v, l: -1, r: -1, p: parent});
      if (parent >= 0) tree[parent][side] = i;
      show('root', '先序首项 ' + v + ' 定根，中序下标 ' + k + ' 切出左长 ' + (k - l) + '。', i);
      frame.state = 'waiting';
      frame.resume = '第 7 行 · 重建右子树';
      show('left', '先递归重建左子树。', i);
      build(b + 1, l, k, i, 'l');
      frame.resume = '第 8 行 · 返回当前根';
      show('right', '左子树已返回，跳过根和整段左子树后重建右子树。', i);
      build(b + 1 + k - l, k + 1, r, i, 'r');
      stack.pop();
      show('pop', '以 ' + v + ' 为根的子树已重建。', i, {...frame, resume: '', ret: v});
    }
    build(0, 0, M.length, -1, '');
    return trace.frames;
  }
  add({
    id: 'ch06-bt-rebuild', title: '根据遍历序列重建二叉树', pages: '66–69', mode: 'recursion',
    lead: '先序首项定根。根在中序里的位置把结点分到左右子树，再用左段长度切开先序，递归重建两边。',
    blocks: [
      prose('课件例中 A 将中序分为 DCB 和 GFHEI。左段有三个结点，所以先序在跳过 A、B、C、D 后，遇到右子树的根 E。'),
      {type: 'callout', tone: 'blue', label: '唯一重建的条件',
        text: '先序 AB、后序 BA 同时适用于 B 作 A 左孩子和右孩子的两棵树，单孩子的方向无法由这两条序列确定。用先序配中序时，每个结点须有唯一标识，才能确定根在中序中的切点。'},
      layers(rebuildCode, [['`pos`', '预建中序标识到下标的映射。输入须相容。'],
        ['`[l, r)`', '当前中序区间，左闭右开。'], ['`b + 1 + k - l`', '先序跳过根与左段后，得到右段起点。']]),
      lab('切分区间并逐步建树'),
      {type: 'complexity', time: '预建哈希映射后，期望时间 $O(n)$。', space: '映射 $O(n)$，递归栈 $O(h)$。'}
    ],
    code: rebuildCode, fields: [D.text('pre', '先序', 'ABCDEFGHI', 100), D.text('mid', '中序', 'DCBAGFHEI', 100)],
    run: rebuildRun, splitDefault: true,
    hint: '连续大写字母按单字母拆分，多字符标识用空格分隔。',
    presets: [{label: '小树示例', values: {pre: 'ABDEC', mid: 'DBEAC'}}],
    summary: '先序确定当前根，中序确定左右范围。每次递归只处理自己的序列区间。'
  });

  const expressionSample = '(3*(a+b)+c-1/d)/5';
  function expressionTokens(input) {
    const tokens = input.match(/[A-Za-z_]\w*|\d+(?:\.\d+)?|\.\d+|[()+*/^-]|\S/g) || [];
    const operand = /^(?:[A-Za-z_]\w*|\d+(?:\.\d+)?|\.\d+)$/;
    const priority = {'+': 1, '-': 1, '*': 2, '/': 2, '^': 3};
    const postfix = [], operators = [];
    let needOperand = true;
    for (const token of tokens) {
      if (needOperand && operand.test(token)) {
        postfix.push(token);
        needOperand = false;
      } else if (needOperand && token === '(') {
        operators.push(token);
      } else if (!needOperand && token === ')') {
        while (operators.length && operators.at(-1) !== '(') postfix.push(operators.pop());
        D.require(operators.pop() === '(', '右括号缺少配对的左括号。');
      } else if (!needOperand && Object.hasOwn(priority, token)) {
        while (priority[operators.at(-1)] > priority[token] ||
            (token !== '^' && priority[operators.at(-1)] === priority[token])) {
          postfix.push(operators.pop());
        }
        operators.push(token);
        needOperand = true;
      } else {
        D.require(false, '请用操作数、配对括号和二元运算符组成表达式。');
      }
    }
    D.require(!needOperand && !operators.includes('('), '表达式缺少操作数或右括号。');
    return postfix.concat(operators.reverse());
  }

  function expressionRun({s}) {
    const postfix = expressionTokens(s), tree = [], stack = [], trace = D.trace();
    for (const v of postfix) {
      const op = /^[+*/^-]$/.test(v);
      D.require(!op || stack.length >= 2, '二元运算符需要两个操作数。');
      const r = op ? stack.pop() : -1, l = op ? stack.pop() : -1;
      stack.push(tree.length);
      tree.push({v, l, r});
      trace(op ? 'op' : 'leaf', op ? '先弹右树，再弹左树，以 ' + v + ' 为根合并。' : v + ' 作为叶子入栈。',
        diagram('当前子树栈', tree.map(n => n.v), tree.map((_, i) => kids(tree, i)), stack, [stack.at(-1)]),
        D.row('子树根（栈底 → 栈顶）', stack.map(i => tree[i].v)));
    }
    D.require(stack.length === 1, '表达式应组成一棵树。');
    function infix(i) {
      const {v, l, r} = tree[i];
      return l < 0 ? v : '(' + infix(l) + ' ' + v + ' ' + infix(r) + ')';
    }
    const root = stack[0], outputs = [];
    for (const [pattern, label] of [['DLR', '前缀'], ['LDR', '中缀'], ['LRD', '后缀']]) {
      const visited = [], tokens = [];
      function read(i) {
        const {v, l, r} = tree[i];
        const brackets = pattern === 'LDR' && l >= 0;
        if (brackets) tokens.push('(');
        for (const action of pattern) {
          if (action !== 'D') {
            const child = action === 'L' ? l : r;
            if (child >= 0) read(child);
            continue;
          }
          visited.push(i);
          tokens.push(v);
          trace(pattern, '访问 ' + v + '，把它写入' + label + '式。',
            treePanel(tree, i, '表达式树', root, {done: visited}),
            D.row(label + '式输出', tokens), D.facts('已读完的表达式', ...outputs));
        }
        if (brackets) tokens.push(')');
      }
      read(root);
      outputs.push([label, pattern === 'LDR' ? infix(root) : tokens.join(' ')]);
      trace(pattern, label + '式读取完毕。', treePanel(tree, -1, '表达式树', root, {done: visited}),
        D.facts('遍历结果', ...outputs));
    }
    return trace.frames;
  }

  add({
    id: 'ch06-bt-expr', title: '表达式二叉树', pages: '70', mode: 'concept',
    lead: '叶子放操作数，内部结点放运算符。根是最后一次运算，左右子树分别提供它的两个操作数。',
    blocks: [
      prose('先序得到前缀式（波兰式），中序给每棵运算子树加括号得到中缀式，后序得到后缀式（逆波兰式）。'),
      prose('把中缀式按括号和优先级转成后缀标记。读到操作数就压入一棵单结点树，读到运算符就先弹右树、再弹左树，用运算符把两棵树接起来。'),
      lab('建树并按三种顺序读表达式')
    ],
    fields: [D.text('s', '中缀表达式', expressionSample, 95)], run: expressionRun,
    hint: '支持括号与二元运算符 + - * / ^。',
    presets: [
      {label: '课件 p.70 示例', values: {s: expressionSample}},
      {label: '简短式 (a+b)*c', values: {s: '(a+b)*c'}}
    ],
    summary: '同一棵表达式树可以读出三种写法。带括号的中缀式保留每一步运算的范围。'
  });
})(globalThis.DS);
