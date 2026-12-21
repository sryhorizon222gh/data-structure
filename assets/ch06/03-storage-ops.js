(function (D) {
  "use strict";

  const {binary, treeField, treePanel, nodeTable, getName, rootOf} = D.ch06Util;
  const sample = 'A B C D E # F';
  const slotField = (value) => D.int('i', '目标槽位（从 0 起）', value, 0, 30);
  const prose = text => ({type: 'prose', text});
  const linked = tri => ({type: 'widget', widget: 'bt-linked-nodes', props: {tri}});
  const layers = (code, explain) => ({
    type: 'codeLayers', core: code.replace(/ \/\/ @\w+/g, ''), explain
  });
  const lab = title => ({type: 'lab', title});
  const complexity = (time, space) => ({type: 'complexity', time, space});
  const name = (a, i) => a[i] ? getName(a, i) : 'nullptr';
  const target = (a, i) => D.require(a[i], '请选择一个实际存在的结点槽位。');

  D.ch06Add(D.v3Lesson({
    id: 'ch06-bt-seq',
    title: '顺序存储',
    pages: '26–28',
    mode: 'storage',
    lead: '纸上画的二叉树怎么放进一维连续数组？先给每个可能的位置编号，再把结点放进对应的槽。',
    blocks: [
      prose('根占槽 0。槽 $i$ 的左、右孩子分别在 $2i+1$ 和 $2i+2$，非根的双亲在 $\\lfloor(i-1)/2\\rfloor$。读孩子前先检查下标是否越界、槽是否为空。'),
      {type: 'widget', widget: 'bt-index-sync', props: {mode: 'seq'}, caption: '点树上的结点或数组槽，观察两边的对应位置。切换树形，比较空槽和空间利用率。'},
      {type: 'callout', tone: 'blue', label: '右斜树的最坏情况', text: '高为 $h$ 的右斜单支树只有 $h$ 个结点，末槽却是 $2^h-2$，因此至少需要 $2^h-1$ 个数组槽。'}
    ],
    summary: '完全二叉树占据连续槽位。一般二叉树要保留中间空槽，才能用下标还原左右方向。'
  }));

  const nodeFields = `template <class ElemType>
struct BinTreeNode {
  ElemType data;
  BinTreeNode<ElemType>* leftChild;
  BinTreeNode<ElemType>* rightChild;
`;
  const nodeCode = nodeFields + `};`;
  const fieldGuide = [
    ['`data`', '保存一个数据元素。'],
    ['`leftChild` / `rightChild`', '保存对应孩子的地址，缺少孩子时为 `nullptr`。']
  ];

  D.ch06Add(D.v3Lesson({
    id: 'ch06-bt-bilink',
    title: '二叉链表',
    pages: '29–30',
    mode: 'storage',
    lead: '每个实际存在的结点都有一个数据域和两个孩子指针域。沿左、右指针就能进入相应的子树。',
    blocks: [
      linked(false),
      {
        type: 'formula',
        math: String.raw`\text{空链域} = 2n - (n - 1) = n + 1`,
        condition: '非空二叉树，$n \\ge 1$。',
        proof: '每个结点提供两个孩子指针域，共 $2n$ 个。非根结点各有一条入边，每条边占用双亲的一个域，所以非空域共 $n-1$ 个。'
      },
      layers(nodeCode, fieldGuide)
    ],
    summary: '二叉链表只为已有结点分配记录。空链域只统计两个孩子指针域，外部根指针另计。'
  }));

  D.ch06Add(D.v3Lesson({
    id: 'ch06-bt-trilink',
    title: '三叉链表',
    pages: '31',
    mode: 'storage',
    lead: '在左右孩子指针之外加一个 parent 域，就能从当前结点直接回到双亲。',
    blocks: [
      linked(true),
      prose('已知结点地址时，三叉链表读一次 `parent` 就能找到双亲，耗时 $O(1)$。二叉链表只有向下的链接，从根找双亲最坏需要 $O(n)$。'),
      prose('根的 `parent` 为空。每个结点多占一个指针域，插接子树时也要同步更新受影响的双亲指针。')
    ],
    summary: '频繁向上查找时，可以用一个额外指针域换取直接访问双亲。'
  }));

  D.ch06Add(D.v3Lesson({
    id: 'ch06-bt-storage-compare',
    title: '三种存储结构的对比',
    pages: '26–31',
    mode: 'concept',
    lead: '选择存储结构时先看树形，再看程序常做什么操作。同一棵树可以用三种方式表示。',
    blocks: [
      {
        type: 'table',
        headers: ['比较项目', '数组顺序存储', '二叉链表', '三叉链表'],
        rows: [
          ['空间占用', '保留直到末结点的槽位', '每个结点两个指针域', '每个结点三个指针域'],
          ['找孩子', '$O(1)$，计算下标并检查槽位', '$O(1)$，读孩子指针', '$O(1)$，读孩子指针'],
          ['找双亲', '$O(1)$，由非根槽号计算', '最坏 $O(n)$，从根查找', '$O(1)$，读双亲指针'],
          ['增删子树', '按新位置调整槽位，可能扩容', '改接入口，销毁时逐个释放', '改接入口并维护双亲指针'],
          ['适用场景', '满树、完全树', '树形不规则，经常改接', '经常访问双亲']
        ]
      },
      {type: 'callout', tone: 'ok', label: '选型', text: '完全树优先考虑数组。树形不规则时优先考虑链式存储，频繁找双亲时再增加 `parent`。'}
    ],
    summary: '数组把关系编码在下标里，链表把关系存在指针域里。'
  }));

  const constructors = nodeFields + `
  BinTreeNode() : leftChild(nullptr), rightChild(nullptr) {}
  BinTreeNode(const ElemType& val,
              BinTreeNode<ElemType>* lChild = nullptr,
              BinTreeNode<ElemType>* rChild = nullptr)
      : data(val), leftChild(lChild), rightChild(rChild) {}
};`;

  D.ch06Add(D.v3Lesson({
    id: 'ch06-bt-node-def',
    title: '二叉树的结点定义',
    pages: '32–34',
    mode: 'concept',
    lead: '读结点模板时，先认出数据和两条链接，再看两个构造函数怎样给这些成员赋初值。',
    blocks: [
      linked(false),
      layers(constructors, [
        ['`template <class ElemType>`', '把数据类型留给使用者选择，两个孩子仍指向同类型结点。'],
        ...fieldGuide,
        ['`BinTreeNode()`', '将两个孩子指针置为 `nullptr`，避免使用未初始化的指针。基本类型的 data 应先赋值再读。'],
        ['`BinTreeNode(val, lChild, rChild)`', '保存数据和已有的孩子地址，省略孩子参数时对应链接为空。']
      ])
    ],
    summary: '创建结点时就初始化两条链接。只传入数据的构造调用会创建一个叶结点。'
  }));

  const classInterface = `template <class ElemType>
class BinaryTree {
  using Node = BinTreeNode<ElemType>;
  using Visitor = void (*)(const ElemType&);
protected:
  Node* root;
  Node* CopyTree(Node* t);
  void Destroy(Node*& r);
  void PreOrder(Node* r, Visitor Visit) const;
  void InOrder(Node* r, Visitor Visit) const;
  void PostOrder(Node* r, Visitor Visit) const;
  int Height(const Node* r) const;
  int NodeCount(const Node* r) const;
  Node* Parent(Node* r, const Node* p) const;

public:
  BinaryTree();
  virtual ~BinaryTree();
  Node* GetRoot() const;
  bool IsEmpty() const;
  Status GetElem(Node* p, ElemType& e) const;
  Status SetElem(Node* p, const ElemType& e);
  void InOrder(Visitor Visit) const;
  void PreOrder(Visitor Visit) const;
  void PostOrder(Visitor Visit) const;
  void LevelOrder(Visitor Visit) const;
  int NodeCount() const;
  Node* LeftChild(const Node* p) const;
  Node* RightChild(const Node* p) const;
  void InsertLeftChild(Node* p, const ElemType& e);
  void InsertRightChild(Node* p, const ElemType& e);
  void DeleteLeftChild(Node* p);
  void DeleteRightChild(Node* p);
  int Height() const;
  BinaryTree(const BinaryTree<ElemType>& t);
  BinaryTree(Node* r);
  BinaryTree<ElemType>& operator=(const BinaryTree<ElemType>& t);
};`;

  D.ch06Add(D.v3Lesson({
    id: 'ch06-bt-class',
    title: 'BinaryTree 类模板',
    pages: '25、35–38',
    mode: 'concept',
    lead: '整棵树只需保存一个根指针。公开函数从这棵树的根出发，递归辅助函数接着处理各棵子树。',
    blocks: [
      prose('从 `root` 沿孩子指针可以到达所有结点。课件将 `root` 和指定子树入口的递归辅助函数放在 `protected` 区，供类及其派生类实现内部操作。'),
      layers(`template <class ElemType>
class BinaryTree {
protected:
  BinTreeNode<ElemType>* root;
  int Height(const BinTreeNode<ElemType>* r) const;
  int NodeCount(const BinTreeNode<ElemType>* r) const;
  void Destroy(BinTreeNode<ElemType>*& r);
public:
  int Height() const { return Height(root); }
  int NodeCount() const { return NodeCount(root); }
  virtual ~BinaryTree() { Destroy(root); }
};`, [
        ['`root`', '指向整棵树的根，空树时为 `nullptr`。'],
        ['带 `r` 的辅助函数', '每层接收当前子树的入口，递归时把孩子指针传给下一层。'],
        ['公开接口', '调用者直接使用 `Height()` 或 `NodeCount()`，树对象负责传入自己的根。']
      ]),
      {type: 'details', title: '展开完整类接口（课件 p.35–38）', content: [
        layers(classInterface, [
          ['`Node` / `Visitor`', '缩写结点类型和课件的访问函数指针类型。'],
          ['`Status`', '课件使用的操作状态类型，由配套代码定义。']
        ])
      ]}
    ],
    summary: '公开接口处理整棵树，递归辅助函数处理给定入口下的子树。'
  }));

  const createCode = `// r 起初为空。next() 每次读取一个先序记号。
void Build(Node*& r) {
  auto token = next();
  if (token == "#") return; // @empty
  Node* x = new Node(token); // @allocate
  r = x; // @attach
  Build(x->leftChild);
  Build(x->rightChild);
}`;

  function preorderSource(s) {
    const tokens = D.words(s, 63, 7);
    const nodes = [];
    let cursor = 0;
    function read() {
      D.require(cursor < tokens.length, '先序输入提前结束，请用 # 补齐空子树。');
      const v = tokens[cursor++];
      if (v === '#') return -1;
      const i = nodes.length;
      const node = {v, l: -1, r: -1};
      nodes.push(node);
      node.l = read();
      node.r = read();
      return i;
    }
    read();
    D.require(cursor === tokens.length, '整棵树已读完，请移除多余的先序记号。');
    return nodes;
  }

  function runCreate({s, format}) {
    const source = format === 'preorder' ? preorderSource(s) : binary(s);
    const a = [];
    const trace = D.trace();
    function show(mark, note, focus) {
      trace(mark, note, treePanel(a, focus), nodeTable(a, focus));
    }
    function build(i, parent, side) {
      const entry = parent < 0 ? 'root' : name(a, parent) + (side === 'l' ? '.leftChild' : '.rightChild');
      if (i < 0) {
        show('empty', entry + ' 对应空子树，保持 nullptr。', parent);
        return;
      }
      const {v, l, r} = source[i];
      const j = a.length;
      a.push({v, l: -1, r: -1, p: -1});
      if (parent < 0) {
        trace('allocate', 'new 分配根结点 ' + v + '，root 仍为空。',
          treePanel(a, -1, '结点与孩子', -1), nodeTable(a, j));
      } else {
        show('allocate', 'new 分配结点 ' + v + '，两条孩子指针为空。', j);
      }
      if (parent >= 0) {
        a[parent][side] = j;
        a[j].p = parent;
      }
      show('attach', entry + ' 指向新结点 ' + v + '。', j);
      build(l, j, 'l');
      build(r, j, 'r');
    }
    build(rootOf(source), -1);
    return trace.frames;
  }

  const formatField = D.pick('format', '输入表示', 'preorder', {preorder: '带 # 的先序', slots: '层序槽数组'});
  const createInput = 'A B # # C # #';
  D.ch06Add(D.v3Lesson({
    id: 'ch06-bt-create',
    title: '二叉树的创建',
    pages: '35–38、66–69',
    mode: 'pointer',
    lead: '先用 new 分配结点，再把它的地址写入根指针或孩子指针域。重复这两步，就能把整棵树接起来。',
    blocks: [
      prose('`CreateRoot(d)` 在空树中执行 `root = new BinTreeNode<ElemType>(d)`。建整棵树时，对每棵非空子树重复分配、接入、递归建左右孩子。'),
      prose('层序槽数组按 $2i+1$ 和 $2i+2$ 找下一项。先序输入按根、左、右读取，用 `#` 标记每棵空子树。课件 p.66–69 另用先序与中序序列确定左右子树。'),
      layers(createCode, [
        ['`new Node(token)`', '这里的 Node 是字符数据结点类型，构造时将孩子指针置空。'],
        ['`Node*& r`', '让新结点地址直接写入外层的 root 或某个孩子指针域。'],
        ['`next()`', '示意从合法的先序输入读取下一个记号。层序槽实验改按下标定位同一棵子树。']
      ]),
      lab('观察分配与接入')
    ],
    code: createCode,
    fields: [formatField, D.text('s', '结点记号（空格分隔，# 表示空）', createInput, 503)],
    run: runCreate,
    presets: [
      {label: '带 # 的先序', values: {format: 'preorder', s: createInput}},
      {label: '层序槽数组', values: {format: 'slots', s: sample}}
    ],
    summary: '两种输入方式都在确定子树入口后分配结点，再把地址接到对应的指针域。'
  }));

  const searchCode = `Node* LeftChild(const Node* p) { return p ? p->leftChild : nullptr; }
Node* RightChild(const Node* p) { return p ? p->rightChild : nullptr; }

Node* Parent(Node* r, const Node* p) {
  if (!r || !p || r == p) return nullptr; // @empty
  if (r->leftChild == p || r->rightChild == p) return r; // @check
  if (Node* f = Parent(r->leftChild, p)) return f; // @left
  return Parent(r->rightChild, p); // @right
}
Node* LeftSibling(const Node* p) {
  Node* f = Parent(root, p); // @start
  return f && f->rightChild == p ? f->leftChild : nullptr; // @sibling
}`;

  function runSearch({s, i, operation}) {
    const a = binary(s);
    target(a, i);
    const trace = D.trace();
    function show(mark, note, focus) {
      trace(mark, note, treePanel(a, focus), nodeTable(a, focus));
    }
    function parent(r) {
      if (r < 0) return -1;
      if (r === i) {
        show('empty', '目标是根结点，没有双亲。', r);
        return -1;
      }
      const {l, r: right} = a[r];
      const found = l === i || right === i;
      show('check', '检查 ' + name(a, r) + ' 的两个孩子。' + (found ? '命中，返回该双亲。' : ''), r);
      if (found) return r;
      show('left', '在左子树继续搜索。', l);
      const f = parent(l);
      if (f >= 0) return f;
      show('right', '左子树未命中，在右子树继续搜索。', right);
      return parent(right);
    }
    const sibling = operation === 'sibling';
    if (sibling) show('start', '先从根查找目标结点的双亲。', i);
    const f = parent(rootOf(a));
    if (sibling) {
      const result = f >= 0 && a[f].r === i ? a[f].l : -1;
      show('sibling', '只有目标位于双亲右侧时，才读取双亲的左孩子。结果为 ' + name(a, result) + '。', result);
    }
    return trace.frames;
  }

  D.ch06Add(D.v3Lesson({
    id: 'ch06-bt-parent-child',
    title: '获取双亲与左右孩子',
    pages: '38、40–41',
    mode: 'algorithm',
    lead: '从结点到孩子只需读指针。二叉链表没有向上的链接，找双亲要从根检查谁的孩子指向目标。',
    blocks: [
      prose('`LeftChild(p)` 和 `RightChild(p)` 都只读一个指针域。找左兄弟先调用 `Parent(root, p)`，再确认 `p` 是右孩子，最后读取双亲的左指针。'),
      layers(searchCode, [
        ['`r->leftChild == p`', '比较结点地址。即使数据值相同，也可按槽位选择不同的目标。'],
        ['`Parent(r->leftChild, p)`', '先搜左子树，找到就立即返回。'],
        ['结点表的 `parent` 列', '供核对关系，搜索过程只读取左右孩子。']
      ]),
      lab('从根搜索双亲'),
      complexity('读孩子 $O(1)$，找双亲或左兄弟最坏 $O(n)$。', '读孩子 $O(1)$，递归搜索 $O(h)$。')
    ],
    code: searchCode,
    fields: [treeField(sample), slotField(4), D.pick('operation', '操作', 'parent', {parent: '找双亲', sibling: '找左兄弟'})],
    run: runSearch,
    splitDefault: true,
    presets: [
      {label: '找双亲 Parent(E)', values: {s: sample, i: 4, operation: 'parent'}},
      {label: '找左兄弟 LeftSibling(E)', values: {s: sample, i: 4, operation: 'sibling'}},
      {label: '根结点无双亲', values: {s: sample, i: 0, operation: 'parent'}}
    ],
    summary: '孩子指针直接读。左兄弟与目标同属一个双亲，而且目标必须在右侧。'
  }));

  const insertCode = `void InsertRightChild(Node* p, const ElemType& e) { // @start
  if (!p) return;
  Node* x = new Node(e); // @allocate
  x->rightChild = p->rightChild; // @adopt
  p->rightChild = x; // @attach
}`;

  function runInsert({s, i, v}) {
    const a = binary(s);
    target(a, i);
    const value = v.trim();
    D.require(value && value !== '#', '新结点名称不能为空或 #。');
    const trace = D.trace();
    const x = a.length;
    const old = a[i].r;
    function show(mark, note, focus) {
      trace(mark, note, treePanel(a, focus), nodeTable(a, focus),
        D.facts('右指针', ['p->rightChild', name(a, a[i].r)], ['x->rightChild', a[x] ? name(a, a[x].r) : '尚未分配']));
    }
    show('start', '先检查目标结点原来的右子树。', i);
    a.push({v: value, l: -1, r: -1, p: -1});
    show('allocate', '分配新结点。它尚未挂入树，先在结点表中查看。', x);
    a[x].r = old;
    show('adopt', '新结点接住旧右指针，此时 p 的右指针仍保持原值。', x);
    a[i].r = x;
    a[x].p = i;
    if (old >= 0) a[old].p = x;
    show('attach', 'p 的右指针改指向新结点，原右子树现在接在新结点下面。', x);
    return trace.frames;
  }

  D.ch06Add(D.v3Lesson({
    id: 'ch06-bt-insert-sub',
    title: '插入子树',
    pages: '42',
    mode: 'pointer',
    lead: '在 p 和原右子树之间插入一个新结点。先让新结点接住旧子树，再更新 p 的右指针。',
    blocks: [
      layers(insertCode, [
        ['`x->rightChild = p->rightChild`', '先复制旧入口。原来没有右孩子时，复制的是 `nullptr`。'],
        ['`p->rightChild = x`', '再把 x 挂到 p 下面。若交换两句，第二次赋值会让 x 指向自己。'],
        ['`InsertLeftChild(p, e)`', '同理，两个赋值中的 `rightChild` 都改为 `leftChild`。']
      ]),
      lab('观察右指针的两次改写'),
      complexity('$O(1)$，已知 p 的地址，只分配一个结点并改写常数条链接。', '$O(1)$。')
    ],
    code: insertCode,
    fields: [treeField(sample), slotField(0), D.text('v', '新结点名称', 'X', 7)],
    run: runInsert,
    splitDefault: true,
    presets: [
      {label: '在 A 右侧插入 X（接管原右子树）', values: {s: sample, i: 0, v: 'X'}},
      {label: '在叶子 D 右侧插入 X', values: {s: sample, i: 3, v: 'X'}}
    ],
    summary: '先保存原子树入口，再覆盖双亲的孩子指针。'
  }));

  const destroyCode = `void Destroy(Node*& r) {
  if (!r) return; // @empty
  Destroy(r->leftChild); // @left
  Destroy(r->rightChild); // @right
  delete r; // @free
  r = nullptr; // @clear
}`;

  function runDestroy({s, i}) {
    const a = binary(s);
    target(a, i);
    const trace = D.trace();
    const stack = [];
    function show(mark, note, focus) {
      trace(mark, note, treePanel(a, focus),
        D.callstack('递归调用栈', stack.map((frame, index) => ({
          fn: 'Destroy',
          args: {r: frame.entry},
          state: index === stack.length - 1 ? 'active' : 'waiting',
          resume: frame.resume
        })), {depthLabel: true}),
        nodeTable(a, focus));
    }
    function destroy(j, parent, side) {
      const entry = parent < 0 ? 'root' : name(a, parent) + (side === 'l' ? '.leftChild' : '.rightChild');
      const frame = {entry, resume: ''};
      stack.push(frame);
      if (j < 0) {
        show('empty', entry + ' 已为空，立即返回。', parent);
        stack.pop();
        return;
      }
      const {v, l, r} = a[j];
      show('left', '保留 ' + v + '，先处理它的左子树。', j);
      frame.resume = '左子树返回后，处理右子树。';
      destroy(l, j, 'l');
      frame.resume = '';
      show('right', '左子树处理完毕，接着处理右子树。', j);
      frame.resume = '右子树返回后，释放当前结点。';
      destroy(r, j, 'r');
      frame.resume = '';
      show('free', v + ' 的两条孩子指针均为空，现在执行 delete。', j);
      if (parent >= 0) a[parent][side] = -1;
      a[j] = null;
      stack.pop();
      show('clear', v + ' 已释放，' + entry + ' 被置为 nullptr，本层返回。', parent);
    }
    const p = a[i].p;
    destroy(i, p, p >= 0 && a[p].l === i ? 'l' : 'r');
    return trace.frames;
  }

  D.ch06Add(D.v3Lesson({
    id: 'ch06-bt-delete-sub',
    title: '删除子树',
    pages: '39',
    mode: 'recursion',
    lead: '销毁一棵子树时，先删左子树，再删右子树，最后释放当前结点并清空原来的入口。',
    blocks: [
      prose('课件的 `Destroy` 通过当前结点的两个指针域递归。执行这两次调用时，当前结点必须仍然存活。提前 `delete r` 会使随后的孩子指针读取访问已释放的内存。'),
      layers(destroyCode, [
        ['`Node*& r`', '即课件的 `BinTreeNode<ElemType>* &r`，引用调用方的指针变量。'],
        ['两次 `Destroy`', '分别引用当前结点的左、右指针域，返回时对应的域已经清空。'],
        ['`delete r` / `r = nullptr`', '先释放结点，再通过引用清空双亲的孩子指针或整棵树的根指针。']
      ]),
      lab('沿调用栈查看后序销毁'),
      complexity('$O(k)$，每个待删结点释放一次，$k$ 为待删结点数。', '$O(h)$，$h$ 为待删子树的高度。')
    ],
    code: destroyCode,
    fields: [treeField(sample), slotField(1)],
    run: runDestroy,
    splitDefault: true,
    presets: [
      {label: '删除 B 的整棵子树', values: {s: sample, i: 1}},
      {label: '只删单个叶子 D', values: {s: sample, i: 3}}
    ],
    summary: '后序保证处理孩子时双亲仍存活，指针引用保证释放后原入口被清空。'
  }));
})(globalThis.DS);
