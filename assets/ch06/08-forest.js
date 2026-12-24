(function (D) {
  "use strict";

  const {parseForest, encodeForest, diagram, treePanel, order} = D.ch06Util;
  const tree = {ids: 'A B C D E F G H', parents: '-1 0 0 0 1 1 3 3'};
  const forest = {ids: 'A B C D E F G H I', parents: '-1 0 0 0 -1 4 -1 6 6'};
  const pptTree = {ids: 'A B C D E F G H I J K L M N', parents: '-1 0 0 0 1 1 2 3 3 3 5 5 8 8'};
  const prose = text => ({type: 'prose', text});
  const table = (headers, rows) => ({type: 'table', headers, rows});
  const codeLayers = core => ({type: 'codeLayers', core});
  const reps = caption => ({type: 'widget', widget: 'general-tree-reps', caption});
  const add = config => D.ch06Add(D.v3Lesson(config));

  add({
    id: 'ch06-tree-parent-rep', title: '双亲表示法', pages: '141–142', mode: 'storage',
    lead: '把树的结点逐个放进一维数组。在每个结点旁边记下它的双亲编号。',
    blocks: [
      prose('每个数组元素存数据 `data` 和双亲下标 `parent`，根结点的 `parent` 为 `-1`。'),
      reps('选“双亲表示法”，点击结点查看其双亲下标。'),
      codeLayers('struct PTNode {\n  char data;\n  int parent;\n};')
    ],
    summary: '已知结点下标，查双亲是 $O(1)$。枚举孩子需扫描全表，耗时 $O(n)$。'
  });

  add({
    id: 'ch06-tree-child-rep', title: '孩子表示法', pages: '143', mode: 'storage',
    lead: '从结点出发直接找孩子。可以给每个结点预留指针槽，也可以为每组孩子挂一条链表。',
    blocks: [
      reps('切换“多重链表法”和“孩子链表法”，对照同一个结点的孩子。'),
      table(['表示法', '孩子如何存', '枚举孩子', '空间特点'], [
        ['多重链表法', '按树的度 $d$ 给每个结点固定开 $d$ 个孩子指针', '扫描 $d$ 个槽', '度小的结点有较多空指针'],
        ['孩子链表法', '每个结点挂一条单链表，每个链结点存一个孩子下标', '沿链走 $O(k)$，$k$ 为该结点的度', '只为实际存在的孩子分配链结点']
      ]),
      codeLayers('struct ChildLink {\n  int child;\n  ChildLink* next;\n};\nstruct ChildNode {\n  char data;\n  ChildLink* first;\n};')
    ],
    summary: '孩子链表按实际孩子数分配链结点。查双亲时最坏要扫描全部孩子链。'
  });

  add({
    id: 'ch06-tree-parent-child-rep', title: '双亲孩子表示法', pages: '144', mode: 'storage',
    lead: '在孩子链表法的顶点表中增加一个 parent 下标，保留向上查询和向下枚举的入口。',
    blocks: [
      reps('选“双亲孩子表示法”，查看同一结点的双亲下标和孩子链。'),
      table(['表示法', '找双亲', '找孩子', '空间开销'], [
        ['双亲表示法', '$O(1)$', '扫全表 $O(n)$', '每结点一个双亲下标'],
        ['孩子链表法', '$O(n)$（最坏）', '沿链 $O(k)$', '每结点一个链头，每条父子边一个链结点'],
        ['双亲孩子表示法', '$O(1)$', '沿链 $O(k)$', '孩子链表外每结点再加一个双亲下标']
      ]),
      prose('$k$ 是要查询的结点的孩子数。沿链访问的是该结点的直接孩子。')
    ],
    summary: '读取 parent 就能向上找双亲，从链头出发就能顺序枚举孩子。'
  });

  add({
    id: 'ch06-tree-cs-rep', title: '孩子兄弟表示法', pages: '145', mode: 'storage',
    lead: '无论一个结点有多少孩子，都可用两个固定指针保留孩子的次序。',
    blocks: [
      prose('左指针 **`firstChild`** 指向第一个孩子，右指针 **`nextSibling`** 指向下一个兄弟。找齐孩子时，先走一步左指针，再沿右指针走到底。'),
      reps('选“孩子兄弟表示法”，从一个双亲的首孩子沿兄弟链读完一组孩子。'),
      codeLayers('struct CSNode {\n  char data;\n  CSNode* firstChild;\n  CSNode* nextSibling;\n};')
    ],
    summary: '两个指针的结构与二叉链表相同。把首孩子画在左边、下一个兄弟画在右边，就能把任意多叉树表示成二叉树。'
  });

  function addLab(config, example, run, blocks = []) {
    const onlyTree = example !== forest;
    add({
      ...config,
      blocks: [...blocks, {type: 'lab'}],
      fields: [
        D.text('ids', '结点名', example.ids),
        D.list('parents', '双亲下标（根填 -1）', example.parents, 16)
      ],
      presets: [{label: '课件示例', values: {...example}}],
      splitDefault: true,
      run: ({ids, parents}) => run(parseForest(ids, parents, onlyTree))
    });
  }

  const sideBySide = (left, right) => D.compare('', {title: '', panels: [left]}, {title: '', panels: [right]});
  const generalPanel = (f, title, focus = -1) =>
    diagram(title, f.ids, f.children, f.roots, focus < 0 ? [] : [focus]);

  function convert(f, isForest) {
    const t = D.trace();
    const binary = encodeForest(f);
    const links = binary.map(({v}) => ({v, l: -1, r: -1}));
    const root = f.roots[0] ?? -1;
    const original = generalPanel(f, isForest ? '原森林' : '原树');
    const show = (mark, note, panel, focus = -1) =>
      t(mark, note, sideBySide(generalPanel(f, original.title, focus), panel));
    show('start', '识别每个结点的孩子组。', original);
    const peers = [];
    f.children.forEach(group => group.slice(1).forEach((j, k) => {
      const i = group[k];
      links[i].r = j;
      peers.push([String(i), String(j), '兄弟']);
      show('peer', '连接相邻兄弟 ' + f.ids[i] + ' → ' + f.ids[j] + '。',
        {...original, title: '相邻兄弟加线', edges: [...original.edges, ...peers]}, i);
    }));
    binary.forEach(({l}, i) => {
      if (l < 0) return;
      links[i].l = l;
      const remaining = original.edges.filter(([from, to]) => links[from].l < 0 || String(links[from].l) === to);
      show('first', f.ids[i] + ' 只保留到第一个孩子 ' + f.ids[l] + ' 的父子边。',
        {...original, title: '保留首孩子边', edges: [...remaining, ...peers]}, i);
    });
    const components = () => {
      if (!isForest) return treePanel(links, -1, '孩子兄弟二叉树', root);
      const roots = f.roots.filter((_, index) => index === 0 || links[f.roots[index - 1]].r < 0);
      const panel = diagram('孩子兄弟二叉树', f.ids,
        links.map(({l, r}) => [l, r].filter(i => i >= 0)), roots);
      panel.edges = panel.edges.map(([i, j]) => [i, j, links[i].l === Number(j) ? '左' : '右']);
      return panel;
    };
    if (isForest) {
      show('turn', '顺时针整理各棵树，保留彼此独立的根。', components());
    } else {
      const layout = components();
      const drawn = [];
      show('turn', '顺时针摆放结点，准备画出左右指针。', {...layout, edges: []});
      for (const [i, j] of layout.edges) {
        const side = links[i].l === Number(j) ? '左' : '右';
        drawn.push([i, j, side]);
        show('turn', f.ids[i] + ' 的' + side + '指针指向 ' + f.ids[j] + '。',
          {...layout, edges: [...drawn], active: [i, j]}, Number(j));
      }
    }
    f.roots.slice(1).forEach((j, k) => {
      const i = f.roots[k];
      links[i].r = j;
      show('join', f.ids[j] + ' 挂到 ' + f.ids[i] + ' 的右指针。', components(), j);
    });
    show('done', '转换完成，左右指针已确定。', treePanel(binary, -1, '结果二叉树', root));
    return t.frames;
  }

  function restore(f, isForest) {
    const t = D.trace();
    const binary = encodeForest(f);
    const root = f.roots[0] ?? -1;
    const restored = {ids: f.ids, children: f.ids.map(() => []), roots: []};
    const parents = f.ids.map(() => null);
    const removed = new Set();
    function show(mark, note, focus = -1) {
      const source = treePanel(binary, focus, '二叉树（保留原结点位置）', root);
      source.edges = source.edges.filter(([i, j]) => !(removed.has(Number(i)) && binary[i].r === Number(j)));
      t(mark, note, sideBySide(source, generalPanel(restored, isForest ? '已还原的森林' : '已还原的树', focus)),
        D.row('parent 数组', parents, focus));
    }
    show('start', '查看二叉树根的右链。');
    for (let i = root; i >= 0; i = binary[i].r) {
      restored.roots.push(i);
      parents[i] = -1;
      if (binary[i].r >= 0) removed.add(i);
      show('root', f.ids[i] + ' 是原结构中的根，双亲下标为 -1。', i);
    }
    function restoreChildren(i) {
      for (let c = binary[i].l; c >= 0; c = binary[c].r) {
        parents[c] = i;
        restored.children[i].push(c);
        if (binary[c].r >= 0) removed.add(c);
        show('child', '将 ' + f.ids[c] + ' 还原为 ' + f.ids[i] + ' 的直接孩子，断开已读取的右兄弟边。', c);
      }
      restored.children[i].forEach(restoreChildren);
    }
    restored.roots.forEach(restoreChildren);
    show('done', '已还原全部父子关系。');
    return t.frames;
  }

  const treeConvertCode = `CSNode* treeToBinary(const vector<vector<int>>& children, int root) { // @start
  vector<CSNode*> node(children.size());
  for (int i = 0; i < int(children.size()); ++i) {
    const auto& group = children[i];
    for (size_t k = 0; k + 1 < group.size(); ++k)
      node[group[k]]->nextSibling = node[group[k + 1]]; // @peer
    if (!group.empty())
      node[i]->firstChild = node[group[0]]; // @first
  }
  // 整理为二叉树：firstChild 作左孩子，nextSibling 作右孩子 // @turn
  return root < 0 ? nullptr : node[root]; // @done
}`;
  const forestConvertCode = `CSNode* forestToBinary(const vector<vector<int>>& children,
                       const vector<int>& roots) { // @start
  vector<CSNode*> node(children.size());
  for (int i = 0; i < int(children.size()); ++i) {
    const auto& group = children[i];
    for (size_t k = 0; k + 1 < group.size(); ++k)
      node[group[k]]->nextSibling = node[group[k + 1]]; // @peer
    if (!group.empty())
      node[i]->firstChild = node[group[0]]; // @first
  }
  // 各棵树先整理为根无右孩子的二叉树 // @turn
  for (size_t k = 0; k + 1 < roots.size(); ++k)
    node[roots[k]]->nextSibling = node[roots[k + 1]]; // @join
  return roots.empty() ? nullptr : node[roots[0]]; // @done
}`;
  const restoreCode = `// 沿根的右链识别原结构的各个根。 // @start
for (auto p = root; p; p = p->right) // @root
    roots.push_back(p);
for (auto p : roots) restoreChildren(p); // @done

void restoreChildren(Node* p) {
    for (auto c = p->left; c; c = c->right) // @child
        addChild(p, c);
    for (auto c = p->left; c; c = c->right)
        restoreChildren(c);
}`;

  addLab({
    id: 'ch06-tree-to-bt', title: '树转换为二叉树', pages: '146–150', mode: 'pointer',
    lead: '① 相邻兄弟加线。② 每个结点只保留与第一个孩子的连线。③ 顺时针轻转，整理成二叉树。',
    code: treeConvertCode,
    summary: '左指针指第一个孩子，右指针指下一个兄弟。单棵树转换后的根一定没有右孩子。'
  }, tree, f => convert(f, false));

  addLab({
    id: 'ch06-forest-to-bt', title: '森林转换为二叉树', pages: '151–153', mode: 'pointer',
    lead: '先把每棵树转成根无右孩子的二叉树。再把后一棵树的根挂作前一棵树根的右孩子。',
    code: forestConvertCode,
    summary: '左子树表示首树根的子树森林，右子树表示其余树。示例的根右链是 A → E → G。'
  }, forest, f => convert(f, true));

  addLab({
    id: 'ch06-bt-to-tree', title: '二叉树还原为树', pages: '154–156', mode: 'pointer',
    lead: '非空二叉树的根没有右孩子时，可以还原为单棵树。每个结点的左孩子及其整条右链都还原为该结点的直接孩子。',
    code: restoreCode,
    summary: '从左孩子进入孩子组，沿右链逐个恢复父子边，并移除右兄弟连线。'
  }, tree, f => restore(f, false));

  addLab({
    id: 'ch06-bt-to-forest', title: '二叉树还原为森林', pages: '154–156', mode: 'pointer',
    lead: '根有右孩子时，沿根的右链依次断开，得到森林各棵树的根。再把每个左孩子及其右链还原为同一组孩子。',
    code: restoreCode,
    summary: '根右链上的结点在 parent 数组中都填 -1。每组孩子的下标对应同一个双亲。'
  }, forest, f => restore(f, true));

  function traverse(f, sequence, isForest) {
    const t = D.trace();
    const binary = encodeForest(f);
    const root = f.roots[0] ?? -1;
    const output = [];
    const queue = [];
    const title = isForest ? '原森林' : '原树';
    function show(mark, note, i = -1) {
      const source = generalPanel(f, title, i);
      const right = sequence === 'FIFO'
        ? D.row('队列（左端为队头）', queue.map(j => f.ids[j]))
        : treePanel(binary, i, '孩子兄弟二叉树', root, {done: output});
      t(mark, note, sideBySide(source, right), D.row('输出序列', output.map(j => f.ids[j])));
    }
    function visit(i) {
      output.push(i);
      show('visit', '访问 ' + f.ids[i] + '，追加到输出序列。', i);
    }
    if (sequence === 'FIFO') {
      if (root >= 0) queue.push(root);
      show('start', root >= 0 ? '根结点入队。' : '空树的队列为空。', root);
      while (queue.length) {
        const i = queue.shift();
        visit(i);
        for (const child of f.children[i]) {
          queue.push(child);
          show('enqueue', f.ids[child] + ' 从队尾入队。', child);
        }
      }
    } else {
      show('start', '输出为空，从根开始递归。');
      function walkGroup(group, index = 0) {
        if (index >= group.length) return;
        const i = group[index];
        for (const action of sequence) {
          if (action === 'D') visit(i);
          else if (action === 'L') walkGroup(f.children[i]);
          else walkGroup(group, index + 1);
        }
      }
      walkGroup(f.roots);
      const binaryOrder = order(binary, root, sequence);
      D.require(binaryOrder.every((i, index) => i === output[index]) &&
        binaryOrder.length === output.length, '树与二叉树的遍历序列应逐项一致。');
    }
    show('done', sequence === 'FIFO' ? '队列为空，层序遍历结束。' : '两图的访问次序逐项一致。');
    return t.frames;
  }

  function traversalLesson(config, example, sequence, blocks) {
    const actions = {
      L: '    walk(p->firstChild);',
      D: '    visit(p); // @visit',
      R: '    walk(p->nextSibling);'
    };
    const code = sequence === 'FIFO' ? `void levelOrder(Node* root) {
    queue<Node*> q;
    if (root) q.push(root); // @start
    while (!q.empty()) {
        auto p = q.front();
        q.pop(); visit(p); // @visit
        for (auto c = p->firstChild; c; c = c->nextSibling)
            q.push(c); // @enqueue
    }
} // @done` : [
      'void walk(CSNode* p) { // @start',
      '    if (!p) return;',
      ...Array.from(sequence, action => actions[action]),
      '} // @done'
    ].join('\n');
    addLab({...config, mode: 'algorithm', code}, example,
      f => traverse(f, sequence, example === forest), blocks);
  }

  traversalLesson({
    id: 'ch06-tree-preorder', title: '先根遍历', pages: '157、161',
    lead: '先访问根，再从左到右依次先根遍历每棵子树。',
    summary: '树的先根遍历与它转换后的二叉树先序遍历（DLR）逐项相同。'
  }, pptTree, 'DLR', [
    prose('二叉树先访问当前根，再沿左指针进入孩子组，沿右指针递归处理同组剩余的兄弟。')
  ]);

  traversalLesson({
    id: 'ch06-tree-postorder', title: '后根遍历', pages: '158、161',
    lead: '先从左到右依次后根遍历每棵子树，最后访问根。',
    summary: '树的后根遍历对应二叉树中序遍历（LDR）。'
  }, pptTree, 'LDR', [
    prose('首孩子和它的右兄弟链都处在双亲的二叉左子树中。中序先走完整个左子树，再访问双亲，最后到双亲的下一个兄弟。二叉后序会把当前结点推迟到其兄弟之后访问。')
  ]);

  traversalLesson({
    id: 'ch06-tree-levelorder', title: '层序遍历', pages: '159–160',
    lead: '根先入队。每次取出并访问队头，再把它的全部孩子从左到右依次放入队尾。',
    summary: '队列先进先出，保证先访问较高层，同层按从左到右的顺序访问。'
  }, pptTree, 'FIFO');

  traversalLesson({
    id: 'ch06-forest-preorder', title: '先根遍历', pages: '162',
    lead: '访问第一棵树的根，先根遍历第一棵树的子树森林，再先根遍历其余树组成的森林。',
    summary: '对应二叉树先序（DLR）。示例输出 A B C D E F G H I。'
  }, forest, 'DLR');

  traversalLesson({
    id: 'ch06-forest-inorder', title: '中根遍历', pages: '163',
    lead: '先中根遍历第一棵树的子树森林，再访问第一棵树的根，最后中根遍历其余树组成的森林。',
    summary: '等价于逐棵树做后根遍历，对应二叉树中序（LDR）。示例输出 B C D A F E H I G。'
  }, forest, 'LDR');

  traversalLesson({
    id: 'ch06-forest-postorder', title: '后根遍历', pages: '164',
    lead: '先后根遍历第一棵树的子树森林，再后根遍历其余树组成的森林，最后访问第一棵树的根。',
    summary: '对应二叉树后序（LRD）。按示例连线和递归规则，输出 D C B F I H G E A。'
  }, forest, 'LRD', [{
    type: 'callout', tone: 'blue', label: '区分森林后根与逐树后根',
    text: '按课件的森林后根定义，首树的根要等其余树也走完才访问。逐棵树做后根会先结束当前树，对应森林中根。'
  }]);

  add({
    id: 'ch06-forest-traversal-map', title: '与二叉树遍历的对应关系', pages: '161、165', mode: 'concept',
    lead: '用同一组 A 至 I 的结点对照五种遍历。三棵树的根依次为 A、E、G。',
    blocks: [
      prose('A 的孩子为 B、C、D，E 的孩子为 F，G 的孩子为 H、I。表中“逐棵”表示分别转换并遍历三棵树，按 A、E、G 的顺序列出各棵树的结果。'),
      table(['树或森林的遍历', '对应的二叉树遍历', '示例序列'], [
        ['树先根（逐棵）', '先序 DLR', 'A B C D ｜ E F ｜ G H I'],
        ['树后根（逐棵）', '中序 LDR', 'B C D A ｜ F E ｜ H I G'],
        ['森林先根', '先序 DLR', 'A B C D E F G H I'],
        ['森林中根', '中序 LDR', 'B C D A F E H I G'],
        ['森林后根', '后序 LRD', 'D C B F I H G E A']
      ]),
      prose('二叉左子树从首孩子开始，包含首孩子右链上的所有兄弟，也就是当前结点的全部孩子及其后代。二叉右子树从当前结点的下一个兄弟开始。因此 L → D → R 会先走完孩子组，再访问当前根，最后处理剩余兄弟。')
    ],
    summary: '左边是当前根的子树森林，右边是同组剩余的树。调整访问根的位置，就得到三种森林遍历。'
  });
})(globalThis.DS);
