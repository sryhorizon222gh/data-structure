(function (D) {
  "use strict";
  const {binary, order, rootOf, kids, treeField, threadFields, thread, threadTable} = D.ch06Util;
  const sample = 'A B C D E # F # # G';
  const full = 'A B C D E F G';
  const name = (a, i) => a[i]?.v ?? 'nullptr';
  const prose = text => ({type: 'prose', text});
  const panel = panel => ({type: 'panel', panel});
  const layers = {type: 'widget', widget: 'thread-layers'};
  const lab = {type: 'lab'};
  const codeBlock = code => ({type: 'codeLayers', core: code.replace(/ \/\/ @\w+/g, '')});

  function svg(a, fields, focus, visited = [], edge) {
    const ranks = order(a, rootOf(a), 'LDR');
    const depths = [];
    function locate(i, depth) {
      depths[i] = depth;
      for (const j of kids(a, i)) locate(j, depth + 1);
    }
    if (a[0]) locate(0, 0);
    const width = Math.max(540, ranks.length * 44);
    const height = 110 + 65 * Math.max(2, ...ranks.map(i => depths[i]));
    const nodes = ranks.map((i, rank) => ({
      id: i, label: a[i].v,
      x: ranks.length === 1 ? width / 2 : 48 + (width - 96) * rank / (ranks.length - 1),
      y: 44 + 65 * depths[i],
      tone: i === focus ? 'blue' : visited.includes(i) ? 'ok' : '',
      sub: fields ? 'l:' + Number(fields[i].lt) + ' r:' + Number(fields[i].rt) : ''
    }));
    const reachable = new Set(ranks);
    const edges = [];
    for (const i of ranks) {
      for (const j of kids(a, i)) {
        edges.push({from: i, to: j, tone: edge?.[0] === i && edge[1] === j ? 'next' : ''});
      }
      if (!fields) continue;
      const {lt, rt, lp, rp} = fields[i];
      if (lt && reachable.has(lp)) edges.push({from: i, to: lp, dashed: true, arrow: true, curve: true, curveY: 34, tone: 'blue'});
      if (rt && reachable.has(rp)) edges.push({from: i, to: rp, dashed: true, arrow: true, curve: true, curveY: -32, tone: 'next'});
    }
    return D.treeSvg(fields ? '中序线索二叉树' : '普通二叉树', {
      width, height, nodes, edges,
      note: fields ? '实线连接真实孩子，蓝虚线指向前驱，橙虚线指向后继。当前走过的孩子边用橙色实线标出。' : ''
    });
  }

  function threaded(s) {
    const a = binary(s);
    const fields = threadFields(a);
    thread(a, fields);
    return {a, fields};
  }
  function first(fields, i, move) {
    while (i >= 0 && !fields[i].lt) {
      const child = fields[i].lp;
      move?.('left', i, child);
      i = child;
    }
    return i;
  }
  function next(fields, i, move) {
    const {rt, rp} = fields[i];
    move?.(rt ? 'thread' : 'right', i, rp);
    return rt ? rp : first(fields, rp, move);
  }
  function moveNote(a, mark, from, to) {
    const action = {
      left: ' 的 ltag=0，沿左孩子到 ',
      right: ' 的 rtag=0，进入右子树根 ',
      thread: ' 的 rtag=1，沿右线索到 '
    };
    return name(a, from) + action[mark] + name(a, to) + '。';
  }
  const presets = cases => Object.entries(cases).map(([p, label]) => ({label, values: {p}, step: 0}));
  const example = binary(sample);
  const sequence = order(example, 0, 'LDR').map(i => name(example, i));

  D.ch06Add(D.v3Lesson({
    id: 'ch06-th-why', title: '为什么需要线索二叉树', pages: '71–72', mode: 'concept',
    lead: '普通二叉链表的指针通向孩子。中序遍历刚访问完叶结点 D，怎样从 D 找到下一个结点 B？',
    blocks: [
      {type: 'analogy', text: '把空指针想成空白路牌。提前记好通往遍历前驱或后继的路线，下次走到这里就能顺着路牌走。这些额外路线叫线索。'},
      prose('非空二叉链表有 $2n$ 个链域，$n-1$ 条孩子边各占一个，还剩 $n+1$ 个空指针。空左域可记录前驱，空右域可记录后继。'),
      layers
    ],
    summary: '有线索时可以直接找到相邻结点。结合真实孩子指针，整趟中序遍历省去递归栈，也无需反复从根开始查找。'
  }));

  D.ch06Add(D.v3Lesson({
    id: 'ch06-th-pred-succ', title: '什么是前驱与后继', pages: '71–74', mode: 'concept',
    lead: '前驱和后继由遍历次序决定。同一个结点在先序、中序和后序序列中的邻居可能不同。',
    blocks: [
      prose('选定一种遍历次序后，紧挨在某结点之前的是它的前驱，紧挨在它之后的是它的后继。'),
      panel(D.compare('从树形结构到中序序列',
        {title: '课件例树', panels: [svg(example, null, 1)]},
        {title: '按左、根、右排成一行', panels: [D.row('中序序列', sequence, [1], {}, true)]})),
      prose('B 的中序前驱是 D，后继是 G。首结点 D 没有前驱，末结点 F 没有后继，两处都记为 `nullptr`。')
    ],
    summary: '判断前驱和后继前，先确定遍历次序。'
  }));

  D.ch06Add(D.v3Lesson({
    id: 'ch06-th-tags', title: '线索与标志位', pages: '72–77', mode: 'storage',
    lead: '看到 leftChild 指向另一个结点时，程序需要知道该沿它进入左子树，还是沿它回到中序前驱。',
    blocks: [
      prose('仅凭指针值无法区分两种用途。每个结点增加两个标志位（课件命名为 `leftTag`、`rightTag`，本节简记为 `ltag`、`rtag`），分别解释左、右指针域。'),
      {type: 'table', headers: ['标志位', '0', '1'], rows: [['ltag', '左孩子', '前驱线索'], ['rtag', '右孩子', '后继线索']]},
      layers,
      codeBlock(`template <class ElemType>
struct ThreadBinTreeNode {
  ElemType data;
  ThreadBinTreeNode* leftChild = nullptr;
  ThreadBinTreeNode* rightChild = nullptr;
  int ltag = 0, rtag = 0;
};`)
    ],
    summary: '先读标志位，再沿指针移动。首项的空前驱和末项的空后继也用 1 标记。'
  }));

  const buildCode = `void InThreadHelp(Node* p, Node*& pre) {
  if (!p) return;
  InThreadHelp(p->leftChild, pre);
  if (!p->leftChild) { // @left
    p->leftChild = pre;
    p->ltag = 1;
  }
  if (pre && !pre->rightChild) { // @right
    pre->rightChild = p;
    pre->rtag = 1;
  }
  pre = p; // @visit
  InThreadHelp(p->rightChild, pre);
}

void InThread() {
  Node* pre = nullptr; // @start
  InThreadHelp(root, pre);
  if (pre) pre->rtag = 1; // @last
}`;

  D.ch06Add(D.v3Lesson({
    id: 'ch06-th-build', title: '中序线索化', pages: '78–81', mode: 'pointer',
    lead: '中序访问到 p 时，pre 指着刚访问过的结点。此时可以同时检查 p 的左域和 pre 的右域。',
    blocks: [
      prose(['若 `p` 的左域为空，就令 `p->leftChild = pre`、`p->ltag = 1`。若 `pre` 非空且右域为空，就令 `pre->rightChild = p`、`pre->rtag = 1`。',
        '补线索后令 `pre = p`，再处理右子树。遍历结束时，最后一个结点的右指针仍为空，把它的 `rtag` 置为 1。代码中的 `Node` 表示线索结点类型。']),
      lab, codeBlock(buildCode),
      {type: 'complexity', time: '$O(n)$，每个结点处理一次。', space: '$O(h)$，用于线索化时的递归栈。'}
    ],
    code: buildCode, fields: [treeField(sample)], splitDefault: true,
    run({s}) {
      const a = binary(s);
      const fields = threadFields(a);
      const t = D.trace();
      let pre = -1;
      function show(mark, note, p, focus = p) {
        t(mark, note, svg(a, fields, focus), threadTable(a, fields, focus),
          D.facts('当前指针', ['p', name(a, p)], ['pre', name(a, pre)]));
      }
      show('start', 'pre 初始化为 nullptr，空链域待处理。', -1);
      thread(a, fields, (mark, i, j) => {
        if (mark === 'left') show(mark, '把空左域标为前驱线索，指向 ' + name(a, j) + '。', i);
        if (mark === 'right') show(mark, '把 pre 的空右域标为后继线索，指向 ' + name(a, j) + '。', j, i);
        if (mark === 'visit') {
          pre = i;
          show(mark, '更新 pre，记住刚访问的 ' + name(a, i) + '。', i);
        }
        if (mark === 'last') show(mark, '末结点的右线索指向 nullptr。', -1, i);
      });
      return t.frames;
    },
    summary: '访问当前结点时补齐相邻的两个空域，再更新 pre。'
  }));

  const firstCode = `Node* GetFirst() {
  Node* p = root; // @start
  while (p && p->ltag == 0)
    p = p->leftChild; // @left
  return p; // @done
}`;

  D.ch06Add(D.v3Lesson({
    id: 'ch06-th-first', title: '寻找中序首结点', pages: '82', mode: 'pointer',
    lead: '中序遍历先处理左子树。找首结点时，从根出发沿真实左孩子一直走到底。',
    blocks: [
      prose('只有 `ltag == 0` 才能沿左指针向下走。遇到 `ltag == 1` 就停下，左指针此时保存的是前驱线索。'),
      codeBlock(firstCode), lab
    ],
    code: firstCode, fields: [treeField(sample)],
    run({s}) {
      const {a, fields} = threaded(s);
      const t = D.trace();
      const root = rootOf(a);
      t('start', 'p 从根开始：' + name(a, root) + '。', svg(a, fields, root));
      const i = first(fields, root, (mark, from, to) =>
        t(mark, moveNote(a, mark, from, to), svg(a, fields, to, [], [from, to])));
      t('done', i < 0 ? '空树没有首结点。' : name(a, i) + ' 的 ltag=1，它就是首结点。', svg(a, fields, i));
      return t.frames;
    },
    summary: '默认例树沿 A → B → D 找到中序首结点 D。'
  }));

  const nextCode = `Node* GetNext(Node* p) { // @start
  if (p->rtag == 1)
    return p->rightChild; // @thread
  p = p->rightChild; // @right
  while (p->ltag == 0)
    p = p->leftChild; // @left
  return p; // @done
}`;
  const nextCases = {
    D: '情况1：rtag=1 直接沿线索找 D 的后继 B',
    B: '情况2：rtag=0 进右子树找 B 的后继 G',
    F: '末结点 F 无后继'
  };

  D.ch06Add(D.v3Lesson({
    id: 'ch06-th-next', title: '寻找中序后继', pages: '83–84', mode: 'pointer',
    lead: '找 p 的中序后继，先读 rtag。右指针的两种用途对应两条路线。',
    blocks: [
      prose(['`p->rtag == 1` 时，`p->rightChild` 直接给出后继，耗时 $O(1)$。若线索指向 `nullptr`，说明已经到末结点。',
        '`p->rtag == 0` 时，先进入右孩子，再沿 `ltag == 0` 的左链走到底。右子树中最靠左的结点就是后继。']),
      codeBlock(nextCode), lab
    ],
    code: nextCode, fields: [D.pick('p', '当前结点', 'D', nextCases)], presets: presets(nextCases),
    run({p}) {
      const {a, fields} = threaded(sample);
      const i = a.findIndex(n => n?.v === p);
      const t = D.trace();
      t('start', '检查 ' + p + ' 的 rtag。', svg(a, fields, i), threadTable(a, fields, i));
      const successor = next(fields, i, (mark, from, to) => {
        t(mark, moveNote(a, mark, from, to), svg(a, fields, to < 0 ? from : to, [], [from, to]),
          threadTable(a, fields, from));
      });
      if (!fields[i].rt) t('done', p + ' 的后继是 ' + name(a, successor) + '。', svg(a, fields, successor));
      return t.frames;
    },
    summary: '右线索直接给出后继，有右孩子时找右子树的首结点。'
  }));

  const walkCode = `void InOrder(void (*Visit)(const ElemType&)) {
  Node* p;
  for (p = GetFirst(); p != nullptr; p = GetNext(p)) { // @next
    Visit(p->data); // @visit
  }
} // @done`;

  D.ch06Add(D.v3Lesson({
    id: 'ch06-th-inorder', title: '中序遍历线索二叉树', pages: '85', mode: 'algorithm',
    lead: '从 GetFirst() 返回的首结点出发，每访问一个结点，就用 GetNext(p) 找到下一站。',
    blocks: [
      prose('循环只需保存当前指针 `p`。沿末结点的右线索得到 `nullptr` 时，遍历结束。'),
      lab, codeBlock(walkCode),
      {type: 'complexity', time: '$O(n)$。每条经过的孩子边和后继线索至多走一次。', space: '$O(1)$ 辅助空间。首结点和后继的查找都用循环，无需递归栈。'}
    ],
    code: walkCode, fields: [treeField(sample)], splitDefault: true,
    run({s}) {
      const {a, fields} = threaded(s);
      const t = D.trace();
      const visited = [];
      function show(mark, note, i, edge) {
        t(mark, note, svg(a, fields, i, visited, edge), threadTable(a, fields, i),
          D.row('中序输出', visited.map(j => name(a, j)), [], {}, true));
      }
      let i = first(fields, rootOf(a), (mark, from, to) =>
        show('next', moveNote(a, mark, from, to), to, [from, to]));
      show('next', 'GetFirst() 返回 ' + name(a, i) + '。', i);
      while (i >= 0) {
        visited.push(i);
        show('visit', '输出 ' + name(a, i) + '。', i);
        i = next(fields, i, (mark, from, to) =>
          show('next', moveNote(a, mark, from, to), to < 0 ? from : to, [from, to]));
      }
      show('done', 'p 为 nullptr，遍历结束。', -1);
      return t.frames;
    },
    summary: '线索建好后，按首结点、逐次后继的顺序扫描整棵树。'
  }));

  const insertCode = `void InsertRightChild(Node* p, const ElemType& e) { // @start
  if (!p) return;
  Node* x = new Node{e, p, p->rightChild, 1, p->rtag}; // @new
  if (p->rtag == 0) {
    Node* q = p->rightChild;
    while (q->ltag == 0) q = q->leftChild;
    q->leftChild = x; // @fix
  }
  p->rightChild = x; // @attach
  p->rtag = 0;
}`;
  const insertCases = {
    A: '有右子树：在 A 右侧插 X（需改 F 的左线索）',
    D: '无右子树：在叶子 D 右侧插 X'
  };

  D.ch06Add(D.v3Lesson({
    id: 'ch06-th-insert-right', title: '插入右孩子', pages: '86–90', mode: 'pointer',
    lead: '把新结点 x 插成 p 的右孩子，中序序列中 x 就排在 p 之后。先保存 p 原来的右域，再接上 x。',
    blocks: [
      prose(['情况一：`p->rtag == 1`。x 继承 p 的旧右线索，左线索指回 p。最后令 `p->rightChild = x`、`p->rtag = 0`。',
        '情况二：`p->rtag == 0`。x 接管原右子树，左线索仍指回 p。原右子树最左结点 q 的左线索必须改指 x，因为中序中 x 插在了 p 和 q 之间。']),
      lab, codeBlock(insertCode)
    ],
    code: insertCode, fields: [D.pick('p', '插入位置', 'A', insertCases)],
    presets: presets(insertCases), splitDefault: true,
    run({p}) {
      const {a, fields} = threaded(full);
      const i = a.findIndex(n => n.v === p);
      const t = D.trace();
      const old = fields[i];
      const x = a.length;
      const q = old.rt ? -1 : first(fields, old.rp);
      function show(mark, note, focus, ...extra) {
        t(mark, note, svg(a, fields, focus), threadTable(a, fields, focus), ...extra);
      }
      show('start', '插入前，p 指向 ' + p + '。', i);
      const node = {v: 'X', l: -1, r: a[i].r, p: i};
      const links = {...node, lp: i, rp: old.rp, lt: true, rt: old.rt};
      a.push(node);
      fields.push(links);
      show('new', '创建 X，左线索指回 ' + p + '，右域继承原指针和标志。', i,
        D.facts('尚未接入的 X', ['leftChild', p], ['ltag', 1], ['rightChild', name(a, old.rp)], ['rtag', Number(old.rt)]));
      if (q >= 0) {
        fields[q].lp = x;
        show('fix', name(a, q) + ' 的左线索改指 X，接入 X 后显示新虚线。', q,
          D.facts('线索目标', ['q->leftChild', 'X']));
        a[node.r].p = x;
        fields[node.r].p = x;
      }
      a[i].r = old.r = old.rp = x;
      old.rt = false;
      show('attach', p + ' 的右指针接上 X，rtag 置为 0。', x);
      return t.frames;
    },
    summary: '保留旧右域的用途。有原右子树时，同时更新它的首结点的前驱线索。'
  }));

  const deleteCode = `void Destroy(Node* x) {
  if (!x) return;
  if (x->ltag == 0) Destroy(x->leftChild);
  if (x->rtag == 0) Destroy(x->rightChild);
  delete x; // @remove
}

void DeleteLeftChild(Node* p) { // @start
  if (!p || p->ltag == 1) return;
  Node* q = p->leftChild;
  while (q->ltag == 0) q = q->leftChild;
  Node* pre = q->leftChild; // @saved
  Destroy(p->leftChild);
  p->leftChild = pre; // @repair
  p->ltag = 1;
}`;
  const deleteCases = {C: '删 C 的左子树 F', A: '删 A 的整棵左子树', D: 'D 没有左子树'};

  D.ch06Add(D.v3Lesson({
    id: 'ch06-th-delete-left', title: '删除左子树', pages: '91–92', mode: 'pointer',
    lead: '删除 p 的左子树会移除中序序列里紧挨 p 之前的一段。先记下这一段之前的结点，再释放子树。',
    blocks: [
      prose(['若 `ltag == 1`，说明没有左子树，直接返回。否则找到左子树最左结点，把它的左线索保存为外部前驱 pre。',
        '释放时只沿标志为 0 的真实孩子递归，沿线索走可能误删祖先。释放完令 `p->leftChild = pre`、`p->ltag = 1`。']),
      lab, codeBlock(deleteCode)
    ],
    code: deleteCode, fields: [D.pick('p', '删除位置', 'C', deleteCases)],
    presets: presets(deleteCases), splitDefault: true,
    run({p}) {
      const {a, fields} = threaded(full);
      const i = a.findIndex(n => n.v === p);
      const t = D.trace();
      function show(mark, note, focus, pre = null) {
        t(mark, note, svg(a, fields, focus), threadTable(a, fields, focus),
          D.facts('边界指针', ['p', p], ['pre', pre === null ? '尚未保存' : name(a, pre)]));
      }
      if (fields[i].lt) {
        show('start', p + ' 的 ltag=1，没有左子树，直接返回。', i);
        return t.frames;
      }
      show('start', '准备删除 ' + p + ' 的左子树。', i);
      const root = a[i].l;
      const q = first(fields, root);
      const pre = fields[q].lp;
      show('saved', '保存 ' + name(a, q) + ' 的外部前驱 ' + name(a, pre) + '。', q, pre);
      function destroy(j) {
        const node = fields[j];
        if (!node.lt) destroy(node.lp);
        if (!node.rt) destroy(node.rp);
        const parent = a[j].p;
        const side = a[parent].l === j ? 'l' : 'r';
        a[parent][side] = -1;
        a[j] = fields[j] = null;
        show('remove', '按孩子链接后序释放 ' + node.v + '。', parent, pre);
      }
      destroy(root);
      fields[i].l = -1;
      fields[i].lp = pre;
      fields[i].lt = true;
      show('repair', p + ' 的左域改为前驱线索，指向 ' + name(a, pre) + '。', i, pre);
      return t.frames;
    },
    summary: '先保存外部前驱，只沿孩子边释放，最后恢复 p 的左线索。'
  }));
})(globalThis.DS);
