(function (D) {
  "use strict";

  const {diagram, kids, huffSource, huffTrace} = D.ch06Util;
  const message = 'AADDBCAAABDDCADAAADDCDDBAACCA';
  const exampleWeights = [7, 5, 2, 4];
  const pptCodes = {A: '0', B: '100', C: '101', D: '11'};
  const contributionHeaders = ['字符', '频数', '码字', '码长', '加权长度'];

  const pathExample = D.treeSvg('从根到叶结点的路径', {
    width: 420, height: 260,
    nodes: [
      {id: 'R', label: 'R', x: 145, y: 30},
      {id: 'A', label: 'A', x: 55, y: 95, sub: '1 条边', tone: 'ok'},
      {id: 'P', label: 'P', x: 235, y: 95},
      {id: 'B', label: 'B', x: 145, y: 160, sub: '2 条边', tone: 'ok'},
      {id: 'Q', label: 'Q', x: 325, y: 160},
      {id: 'C', label: 'C', x: 375, y: 225, sub: '3 条边', tone: 'ok'}
    ],
    edges: [
      {from: 'R', to: 'A'}, {from: 'R', to: 'P'}, {from: 'P', to: 'B'},
      {from: 'P', to: 'Q'}, {from: 'Q', to: 'C'}
    ]
  });

  D.ch06Add(D.v3Lesson({
    id: 'ch06-huff-path',
    title: '路径与路径长度',
    pages: '114–115',
    mode: 'concept',
    lead: '从根走到叶结点，走过几条边，路径长度就是几。根到自身的路径长度是 0。',
    blocks: [
      {type: 'prose', text: '路径是从一个结点到另一个结点经过的分支序列。路径长度是这段路径经过的分支数，也就是边数。'},
      {type: 'panel', panel: pathExample},
      {type: 'prose', text: '图中从根到 $A$、$B$、$C$ 的路径长度分别是 1、2、3，树的路径长度为 $1+2+3=6$。'}
    ],
    summary: '结点的路径长度从根开始数边。树的路径长度把各叶结点的路径长度相加。'
  }));

  const wplTrees = [
    {title: '图 (a) · WPL = 36', shape: [[7, 5], [2, 4]]},
    {title: '图 (b) · WPL = 46', shape: [2, [4, [7, 5]]]},
    {title: '图 (c) · WPL = 35', shape: [7, [5, [2, 4]]]}
  ].map(({title, shape}) => {
    const a = [];
    function add(value) {
      if (!Array.isArray(value)) return a.push({w: value, l: -1, r: -1}) - 1;
      const l = add(value[0]);
      const r = add(value[1]);
      return a.push({w: a[l].w + a[r].w, l, r}) - 1;
    }
    return {title, a, root: add(shape)};
  });

  D.ch06Add(D.v3Lesson({
    id: 'ch06-huff-weight',
    title: '权值与带权路径长度',
    pages: '115–116',
    mode: 'concept',
    lead: '给每个叶结点贴上「出现频率」或「重要程度」作为权值 $w_i$。走到这个叶结点的代价是 $w_i \\times l_i$。',
    blocks: [
      {type: 'prose', text: '从根到叶结点的边数是 $l_i$。给路径上的每一条边计一次 $w_i$，相加就得到该叶结点的带权路径长度。'},
      {type: 'widget', widget: 'huffman-wpl', props: {trees: [wplTrees[2]]},
        caption: '点任意叶结点，沿高亮路径数边，再核对权值、路径长度和乘积。'}
    ],
    summary: '单个叶结点的带权路径长度等于叶权乘以从根到该叶的边数。'
  }));

  D.ch06Add(D.v3Lesson({
    id: 'ch06-huff-wpl',
    title: '树的带权路径长度（WPL）',
    pages: '116–118',
    mode: 'formula',
    lead: '用同一组叶权 7、5、2、4 排出三棵树。叶结点的深度一变，带权路径长度的总和也可能改变。',
    blocks: [
      {type: 'widget', widget: 'huffman-wpl', props: {trees: wplTrees},
        caption: '切换课件图 (a)、(b)、(c)，点叶结点查看它在总和中的一项。'},
      {type: 'formula', math: 'WPL = \\sum_{i=1}^{n} w_i l_i',
        meaning: '把所有叶结点的带权路径长度相加。',
        symbols: ['$n$ 是叶结点数', '$w_i$ 是第 $i$ 个叶结点的权值', '$l_i$ 是从根到该叶结点的边数'],
        example: '图 (c) 中，$7×1 + 5×2 + 2×3 + 4×3 = 35$。',
        proof: '令内部结点的权等于其子树所有叶权之和。叶结点 $i$ 有 $l_i$ 个祖先，每个祖先的权都包含一次 $w_i$。因此内部结点权之和也等于 WPL，图 (c) 中为 $6+11+18=35$。'}
    ],
    summary: '可以按叶结点累加权值与深度的乘积，也可以按内部结点累加子树的叶权和。'
  }));

  D.ch06Add(D.v3Lesson({
    id: 'ch06-huff-what',
    title: '什么是哈夫曼树',
    pages: '118–119',
    mode: 'concept',
    lead: '在给定 $n$ 个带权叶结点构成的所有二叉树中，**WPL 最小**的二叉树叫哈夫曼树，也叫最优二叉树。',
    blocks: [
      {type: 'prose', text: '权值较大的叶结点多走一层，增加的代价也较大。若重叶比轻叶更深，交换两者就能降低 WPL。'},
      {type: 'callout', tone: 'blue', label: '正权哈夫曼树的性质',
        text: '较重的叶结点深度不会超过较轻的叶结点，最小权值的叶结点位于最深层。树中没有度为 1 的结点，$n$ 个叶结点对应 $n-1$ 个内部结点，共 $2n-1$ 个结点。左右子树可以互换，最优树形未必唯一，最小 WPL 唯一。'}
    ],
    summary: '课件图 (c) 达到这组叶权的最小 WPL 35，因此是一棵哈夫曼树。'
  }));

  function collectLeaves(nodes, root) {
    const leaves = [];
    function visit(i, prefix) {
      const {l, r, s, w} = nodes[i];
      if (l < 0) {
        leaves.push({i, s, w, prefix});
        return;
      }
      visit(l, prefix + '0');
      visit(r, prefix + '1');
    }
    visit(root, '');
    return leaves;
  }

  D.ch06Add(D.v3Lesson({
    id: 'ch06-huff-build',
    title: '哈夫曼树的构造过程',
    pages: '120–122',
    mode: 'algorithm',
    lead: '每轮从候选森林中取出最轻的两棵树。合并后的新根带着两棵树的权值之和，参加下一轮选择。',
    blocks: [
      {type: 'prose', text: [
        '① 把 $n$ 个带权叶结点各自作为一棵树，组成森林。② 取出根权最小的两棵树，接到同一个新根下，新根权为两者之和。',
        '③ 从森林中移除旧的两棵树，加入新树。④ 重复选择与合并，直到森林里只剩一棵树。'
      ]},
      {type: 'lab', title: '逐轮合并候选树'},
      {type: 'complexity', time: '最小堆 $O(n \\log n)$，线性 Select $O(n^2)$', space: '$O(n)$',
        note: '共合并 $n-1$ 次。每次合并都使两棵子树内的叶结点加深一层。'}
    ],
    code: huffSource,
    fields: [D.list('w', '叶结点权值', '7, 5, 2, 4', 9)],
    presets: [
      {label: '课件例（7, 5, 2, 4）', values: {w: '7, 5, 2, 4'}},
      {label: '等权（5, 5, 5, 5）', values: {w: '5, 5, 5, 5'}},
      {label: '偏斜权（1, 2, 4, 8）', values: {w: '1, 2, 4, 8'}}
    ],
    splitDefault: true,
    run({w}) {
      D.require(w.length && w.every(x => Number.isInteger(x) && x > 0), '请输入至少一个正整数权值。');
      const step = D.trace();
      const {a, root, total} = huffTrace(w.map((_, i) => String.fromCharCode(65 + i)), w, step);
      const rows = collectLeaves(a, root).map(({s, w, prefix}) => [s, w, prefix.length, w * prefix.length]);
      step('done', '按叶结点复算 WPL，与累计合并权值核对。',
        step.frames.at(-1).panels[0],
        D.table('叶结点贡献', ['叶结点', '权值', '路径长度', '加权长度'], rows),
        D.facts('最小 WPL', ['叶结点贡献之和', rows.reduce((sum, row) => sum + row[3], 0)], ['内部权之和', total]));
      return step.frames;
    },
    summary: '依次合并出权值 6、11、18 的新根，三次合并的权值之和是 35。'
  }));

  const nodeCode = `template<class WeightType>
struct HuffmanTreeNode {
  WeightType weight;
  int parent = -1, leftChild = -1, rightChild = -1;
};`;
  const selectCode = `void Select(int i, int& r1, int& r2) {
  r1 = r2 = -1;
  for (int j = 0; j < i; ++j) {
    if (nodes[j].parent != -1) continue;
    if (r1 == -1 || nodes[j].weight < nodes[r1].weight) {
      r2 = r1;
      r1 = j;
    } else if (r2 == -1 || nodes[j].weight < nodes[r2].weight) {
      r2 = j;
    }
  }
}`;
  const createCode = `void CreatHuffmanTree(CharType ch[], WeightType w[], int n) {
  num = n;
  nodes = new HuffmanTreeNode<WeightType>[2*n-1];
  LeafChars = new CharType[n];
  LeafCharCodes = new String[n];
  for (int i = 0; i < n; ++i) {
    nodes[i].weight = w[i];
    LeafChars[i] = ch[i];
  }
  for (int i = n; i < 2*n-1; ++i) {
    int r1, r2;
    Select(i, r1, r2);
    nodes[r1].parent = nodes[r2].parent = i;
    nodes[i] = {nodes[r1].weight + nodes[r2].weight, -1, r1, r2};
  }
}`;

  const arrayExample = huffTrace([], exampleWeights, D.trace()).a;
  const parents = arrayExample.map(() => -1);
  arrayExample.forEach((_, i) => kids(arrayExample, i).forEach(j => { parents[j] = i; }));

  D.ch06Add(D.v3Lesson({
    id: 'ch06-huff-code-impl',
    title: '哈夫曼树的代码实现',
    pages: '132–137',
    mode: 'storage',
    lead: '课件用固定大小的数组保存整棵树。结点之间通过数组下标连接，空连接记为 -1。',
    blocks: [
      {type: 'prose', text: [
        '给正数 $n$ 个叶结点分配 `nodes[0..2n-2]`。先把叶结点写入 `0..n-1`，每合并一次，就把一个新内部结点写入接下来的一槽。',
        '`Select(i, r1, r2)` 只扫描已写入的前 $i$ 槽，并且只比较 `parent == -1` 的结点。这些结点仍是候选森林中的根。'
      ]},
      {type: 'table', caption: '权值 7、5、2、4 的结点数组',
        headers: ['下标', 'weight', 'parent', 'leftChild', 'rightChild'],
        rows: arrayExample.map(({w, l, r}, i) => [i, w, parents[i], l, r].map(String))},
      {type: 'codeLayers', title: 'HuffmanTreeNode、Select 与 CreatHuffmanTree', core: selectCode,
        explain: [['HuffmanTreeNode', '用三个下标保存双亲、左孩子和右孩子。'], ['Select', '从尚无双亲的结点中保留最轻的两根。'],
          ['CreatHuffmanTree', '写入新根后，更新原来两个根的 parent。']],
        fullFunc: [nodeCode, selectCode, createCode].join('\n\n')}
    ],
    summary: '最后一槽 $2n-2$ 是根，叶结点集中在数组开头，便于逐叶生成码字。'
  }));

  D.ch06Add(D.v3Lesson({
    id: 'ch06-huff-why-code',
    title: '为什么需要哈夫曼编码',
    pages: '123–125',
    mode: 'concept',
    lead: '高频字符用短码、低频字符用长码，整段电文的总比特数就能明显缩短。',
    blocks: [
      {type: 'prose', text: '课件电文 `' + message + '` 共 29 个字符。A、B、C、D 分别出现 12、3、5、9 次。'},
      {type: 'table', caption: '课件 p.130–131 的码表和正文长度',
        headers: ['编码方案', 'A（12 次）', 'B（3 次）', 'C（5 次）', 'D（9 次）', '总比特数'],
        rows: [
          ['等长编码', '`00`', '`10`', '`01`', '`11`', '$29×2=58$'],
          ['哈夫曼编码', '`0`', '`100`', '`101`', '`11`', '$12×1+3×3+5×3+9×2=54$']
        ]}
    ],
    summary: 'A 的码长少一位，节省 12 位。B 和 C 各多一位，合计增加 8 位，正文共节省 4 位。'
  }));

  D.ch06Add(D.v3Lesson({
    id: 'ch06-huff-prefix',
    title: '什么是前缀编码',
    pages: '124–125',
    mode: 'concept',
    lead: '若 `A=0, B=01, C=1`，收到 `01` 究竟是 `B` 还是 `AC`？同一串比特有两种切法。',
    blocks: [
      {type: 'prose', text: '前缀编码要求任意一个字符的码字都不是另一个字符码字的前缀。这样就能从左到右无歧义切分，读完一个完整码字时立即输出字符。'},
      {type: 'table', headers: ['方案', '码字', '从左到右切分'],
        rows: [
          ['非前缀码（有歧义）', '`A=0, B=01, C=1`', '`01` → B，或 `0 | 1` → AC'],
          ['前缀码（唯一译码）', '`A=0, B=10, C=11`', '`01011` 只能切成 `0 | 10 | 11` → ABC']
        ]}
    ],
    summary: '前缀码的完整码字已经确定了边界，后续比特从下一个字符开始读。'
  }));

  const pptTree = huffTrace(['A', 'B', 'C', 'D'], [12, 3, 5, 9], D.trace());

  function codeDiagram({a, root}, active = root, from = -1) {
    const labels = a.map(({s, w}) => s === null ? String(w) : (s === ' ' ? '␠' : s) + '(' + w + ')');
    const graph = diagram('编码二叉树', labels, a.map((_, i) => kids(a, i)), [root], [active]);
    return D.treeSvg(graph.title, {
      width: 560, height: 300,
      nodes: graph.ids.map(id => ({
        id, label: graph.labels[id], x: graph.positions[id][0] * 560,
        y: graph.positions[id][1] * 280, r: 23, tone: Number(id) === active ? 'blue' : undefined
      })),
      edges: graph.edges.map(([u, v]) => ({
        from: u, to: v, label: a[u].l === Number(v) ? '0' : '1', r: 23,
        tone: Number(u) === from && Number(v) === active ? 'next' : undefined,
        thick: Number(u) === from && Number(v) === active
      }))
    });
  }

  D.ch06Add(D.v3Lesson({
    id: 'ch06-huff-code-tree',
    title: '编码与二叉树的关系',
    pages: '126–128',
    mode: 'concept',
    lead: '左分支标 `0`，右分支标 `1`，**只把字符放在叶结点上**。从根到叶依次读分支标记，就得到字符的码字。',
    blocks: [
      {type: 'panel', panel: codeDiagram(pptTree, -1)},
      {type: 'prose', text: '叶结点没有孩子，因此走到一个叶结点的路径不可能是通向另一个叶结点的路径的前缀。'},
      {type: 'formula', math: 'WL = \\sum_{i=1}^{n} w_i l_i = WPL',
        symbols: ['$n$ 是不同字符数', '$w_i$ 是字符频数', '$l_i$ 是码长，也是叶结点的深度'],
        meaning: '对至少两种字符，最小化二进制前缀编码的正文长度，等价于以频数为叶权构造哈夫曼树。'}
    ],
    summary: '图中 A、B、C、D 的码字依次是 ' + Object.values(pptCodes).join('、') + '。'
  }));

  const encodeCode = `void GenerateCodes(const vector<Node>& t, int u, string prefix,
                   map<char, string>& codes) {
  if (t[u].l == -1) {
    codes[t[u].symbol] = prefix.empty() ? "0" : prefix; // @code
    return;
  }
  GenerateCodes(t, t[u].l, prefix + "0", codes);
  GenerateCodes(t, t[u].r, prefix + "1", codes);
}`;
  const bottomUpCode = `string LeafCode(int i) {
  string code;
  for (int p = nodes[i].parent; p != -1; p = nodes[i].parent) {
    code += nodes[p].leftChild == i ? '0' : '1';
    i = p;
  }
  reverse(code.begin(), code.end());
  return code.empty() ? "0" : code;
}`;

  D.ch06Add(D.v3Lesson({
    id: 'ch06-huff-encode',
    title: '哈夫曼编码的生成',
    pages: '129–131、138–139',
    mode: 'algorithm',
    lead: '先统计每个字符的频数，再用频数构造哈夫曼树。同一条根到叶的路径，可以从两个方向读出码字。',
    blocks: [
      {type: 'prose', text: [
        '**自底向上**。从叶结点沿 `parent` 回到根，依据当前结点在双亲的左侧还是右侧记录 0 或 1，再把记录逆序。课件的头插法在记录时就完成了逆序。',
        '**自顶向下**。从根做 DFS，左递归传入 `prefix + "0"`，右递归传入 `prefix + "1"`，到叶结点时保存码字。单字符文本约定每次出现用一位 `0`。'
      ]},
      {type: 'lab', title: '从电文生成码表'},
      {type: 'codeLayers', title: '生成叶结点的码字', core: encodeCode.replace(' // @code', ''),
        explain: [['prefix', '保存从根到当前结点的比特序列。'], ['LeafCode', '沿双亲上行收集分支标记，再逆序。']],
        fullFunc: bottomUpCode},
      {type: 'complexity', time: '$O(N+n \\log n+L)$', space: '$O(n+L)$',
        note: '$N$ 为文本字符数，$n$ 为字符种类数，$L$ 为码表中所有码字的长度之和。时间包含统计频数、用最小堆建树和生成码表。'}
    ],
    code: huffSource + encodeCode,
    fields: [D.text('s', '电文（最多 9 种字符）', message, 64)],
    presets: [
      {label: '课件电文', values: {s: message}},
      {label: '单一字符', values: {s: 'AAAAA'}}
    ],
    splitDefault: true,
    run({s}) {
      const symbols = [...s];
      const counts = new Map();
      for (const c of symbols) counts.set(c, (counts.get(c) ?? 0) + 1);
      const names = [...counts.keys()].sort();
      D.require(names.length > 0 && names.length <= 9, '电文须包含 1 到 9 种字符。');
      const step = D.trace();
      const tree = huffTrace(names, names.map(c => counts.get(c)), step);
      step('done', '树已建成，从根开始读取分支标记。', codeDiagram(tree));
      const rows = [];
      let total = 0;
      for (const {i, s: c, w, prefix} of collectLeaves(tree.a, tree.root)) {
        const code = prefix || '0';
        rows.push([c, w, code, code.length, w * code.length]);
        total += w * code.length;
        step('code', '到达叶结点，记录码字 ' + code + '。',
          codeDiagram(tree, i), D.table('已生成的码字', contributionHeaders, rows, rows.length - 1));
      }
      const fixed = symbols.length * Math.max(1, Math.ceil(Math.log2(names.length)));
      step('code', '按频数乘码长累加，比较两种编码的正文位数。',
        codeDiagram(tree), D.table('完整码表', contributionHeaders, rows),
        D.facts('正文长度', ['哈夫曼编码', total + ' 位'], ['等长编码', fixed + ' 位']));
      return step.frames;
    },
    summary: '课件例先合并频数 3 与 5，再合并 8 与 9，最后合并 12 与 17，正文共 54 位。'
  }));

  const decodeCode = `string Decode(const string& bits) {
  const int root = 2 * num - 2;
  int p = root;
  string out; // @start
  for (char bit : bits) {
    if (bit != '0' && bit != '1') throw Error("非法比特");
    p = bit == '0' ? nodes[p].leftChild : nodes[p].rightChild; // @bit
    if (p == -1) throw Error("无对应分支");
    if (nodes[p].leftChild == -1 && nodes[p].rightChild == -1) {
      out += LeafChars[p]; // @emit
      p = root;
    }
  }
  if (p != root) throw Error("末尾码字不完整"); // @incomplete
  return out; // @done
}`;

  D.ch06Add(D.v3Lesson({
    id: 'ch06-huff-decode',
    title: '哈夫曼编码的译码',
    pages: '140',
    mode: 'algorithm',
    lead: '从根出发逐位读比特，遇 `0` 走左、遇 `1` 走右。到达叶结点就输出字符，并**立刻回到根**继续读。',
    blocks: [
      {type: 'prose', text: '末位处理完毕后必须刚好停在根。若停在内部结点，最后一个码字还缺比特。'},
      {type: 'lab', title: '沿课件编码树逐位译码'},
      {type: 'codeLayers', title: 'Decode（至少两种字符）',
        core: decodeCode.replace(/ \/\/ @\w+/g, ''),
        explain: [['p', '当前结点下标，输出字符后清回根下标。'], ['p != root', '所有比特都已读取，但最后一段路径还未到叶。']]},
      {type: 'complexity', time: '$O(|bits|)$', space: '$O(1)$ 额外空间（输出除外）'}
    ],
    code: decodeCode,
    fields: [D.ascii('bits', '待译码比特串', '010111', 64)],
    presets: [
      {label: '完整码串（010111）', values: {bits: '010111'}},
      {label: '末尾缺位（010）', values: {bits: '010'}}
    ],
    splitDefault: true,
    run({bits}) {
      D.require(/^[01]*$/.test(bits), '比特串只能包含 0 和 1。');
      const step = D.trace();
      const {a, root} = pptTree;
      let current = root;
      let output = '';
      function show(mark, note, consumed, from = -1) {
        step(mark, note, codeDiagram(pptTree, current, from),
          D.facts('译码状态', ['已读比特', bits.slice(0, consumed) || '∅'],
            ['剩余比特', bits.slice(consumed) || '∅'], ['已译字符', output || '∅']));
      }
      show('start', '从根开始读入比特。', 0);
      for (const [i, bit] of [...bits].entries()) {
        const from = current;
        current = bit === '0' ? a[current].l : a[current].r;
        show('bit', '读到 ' + bit + '，沿对应分支前进。', i + 1, from);
        if (a[current].l < 0) {
          const c = a[current].s;
          output += c;
          current = root;
          show('emit', '输出 ' + c + '，回到根结点。', i + 1);
        }
      }
      if (current === root) show('done', '读完时位于根结点，译码完整。', bits.length);
      else show('incomplete', '读完时停在内部结点，末尾码字不完整。', bits.length);
      return step.frames;
    },
    summary: '课件码树将 010111 切为 0、101、11，依次译出 A、C、D。'
  }));
})(globalThis.DS);
