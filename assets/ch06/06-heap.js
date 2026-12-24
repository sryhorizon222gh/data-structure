// 第 6 章 V3.0 课文注册入口。
(function (D) {
  "use strict";

  const {heapTrace, heapValues, heapMode, diagram} = D.ch06Util;
  const minHeap = [2, 28, 47, 43, 36, 88, 83, 61];
  const maxHeap = [90, 70, 80, 30, 50, 60];
  const upInput = minHeap.slice(0, 7);
  const downInput = [88, 28, 47, 43, 36, 61, 83];
  const arrayField = (label, values) => ({...heapValues, label, value: values.join(', ')});
  const itemField = D.int('x', '新元素', 14, -99999, 99999);
  const preset = (label, a, mode, x) => ({
    label, values: {a: Array.isArray(a) ? a.join(', ') : a, mode, ...(x === undefined ? {} : {x})}
  });

  function tree(values) {
    const children = values.map((_, i) => [2 * i + 1, 2 * i + 2].filter(j => j < values.length));
    return diagram('按层编号，根为 0', values.map((value, i) => i + '：' + value), children, [0], [0]);
  }

  D.ch06Add(D.v3Lesson({
    id: 'ch06-heap-what',
    title: '什么是堆',
    pages: '93–96',
    mode: 'concept',
    lead: '如果有很多任务，每次都要立刻取出优先级最高的那一个，同时还会不断加入新任务，该怎么组织数据？',
    blocks: [
      {type: 'prose', text: [
        '**结构**：堆是一棵完全二叉树，最后一层从左向右连续摆放。',
        '**堆序性**：每个双亲都不大于自己的孩子（最小堆），或都不小于自己的孩子（最大堆）。'
      ]},
      {type: 'panel', panel: D.compare('同一个最大堆', {
        title: '完全二叉树', panels: [tree(maxHeap)]
      }, {
        title: '层序数组', panels: [D.row('下标与树中编号对应', maxHeap, [0])]
      })},
      {type: 'callout', tone: 'blue', text: '**堆不要求所有元素完全有序**。兄弟之间没有大小约束，例如 70 和 80 可以按图中的顺序放。沿每条父子路径比较，根一定是全堆的极值。'}
    ],
    summary: '完全二叉树决定元素放在哪里，堆序决定父子之间怎样比较。'
  }));

  D.ch06Add(D.v3Lesson({
    id: 'ch06-heap-minmax',
    title: '最大堆与最小堆',
    pages: '95–96',
    mode: 'concept',
    lead: '优先取最小值时用最小堆，优先取最大值时用最大堆。两种堆的父子下标关系相同。',
    blocks: [
      {type: 'formula', math: String.raw`k_i \le k_{2i+1},\quad k_i \le k_{2i+2}`, meaning: '最小堆的双亲不大于孩子。'},
      {type: 'formula', math: String.raw`k_i \ge k_{2i+1},\quad k_i \ge k_{2i+2}`, meaning: '最大堆的双亲不小于孩子。'},
      {type: 'prose', text: String.raw`两式的双亲下标都是 $i=0,1,\dots,\lfloor\frac{n-2}{2}\rfloor$。只比较存在的孩子，右孩子下标达到 $n$ 时跳过右侧。`},
      {type: 'panel', panel: D.compare('两种堆的根分别是 2 和 90', {
        title: '最小堆', panels: [tree(minHeap), D.row('层序数组', minHeap, [0])]
      }, {
        title: '最大堆', panels: [tree(maxHeap), D.row('层序数组', maxHeap, [0])]
      })},
      {type: 'table', headers: ['类型', '堆顶含义', '常见用途'], rows: [
        ['最小堆', '最小关键字', '哈夫曼构造中连续取出两个最小权值，Dijkstra 选取暂定距离最小的点'],
        ['最大堆', '最大关键字', '数值越大优先级越高时，先取出高优先级任务']
      ]}
    ],
    summary: '先确定要优先取出的极值，再选择堆序方向。'
  }));

  const emptyConstructor = `template<class ElemType>
MinHeap<ElemType>::MinHeap(int maxSize) {
  if (maxSize <= 0) throw std::invalid_argument("maxSize");
  maxHeapSize = maxSize;
  heap = new ElemType[maxHeapSize];
  currentSize = 0;
}`;

  D.ch06Add(D.v3Lesson({
    id: 'ch06-heap-array',
    title: '堆的数组表示',
    pages: '97–99',
    mode: 'storage',
    lead: '完全二叉树的层序编号连续，直接用编号当数组下标，就能在数组中定位双亲和孩子。',
    blocks: [
      {type: 'prose', text: '由性质 5，从 0 编号的结点 `i` 的孩子在 `2*i+1` 和 `2*i+2`，非根结点的双亲在 `(i-1)/2`（整数除法）。因此堆存入 `heap[0..currentSize-1]` 即可，无需左右指针。'},
      {type: 'widget', widget: 'bt-index-sync', props: {mode: 'prop5', n: 7}, caption: '选择一个编号，查看树中的结点与数组槽怎样对应。'},
      {type: 'codeLayers', title: '最小堆类模板与空堆构造', core: `template<class ElemType>
class MinHeap {
private:
  ElemType *heap;
  int currentSize;
  int maxHeapSize;
  void FilterDown(int start);
  void FilterUp(int end);

public:
  explicit MinHeap(int maxSize);
  MinHeap(ElemType a[], int maxSize, int n);
  ~MinHeap() { delete[] heap; }
  MinHeap(const MinHeap&) = delete;
  MinHeap& operator=(const MinHeap&) = delete;
  Status Insert(const ElemType& e);
  Status DeleteTop(ElemType& e);
  Status GetTop(ElemType& e) const;
  bool IsEmpty() const { return currentSize == 0; }
  bool IsFull() const { return currentSize == maxHeapSize; }
  int SizeOfHeap() const { return currentSize; }
  void SetEmpty() { currentSize = 0; }
  void Traverse(void (*Visit)(const ElemType&)) const;
};`, fullFunc: emptyConstructor, explain: [
        ['heap', '保存关键字的连续数组。'],
        ['currentSize', '当前元素个数。空堆构造完成后为 0。'],
        ['maxHeapSize', '数组容量。容量大于 0，构造时一次分配。']
      ]}
    ],
    summary: '数组容量和当前大小分别记录。堆的有效结点始终占据数组的连续前缀。'
  }));

  const downCode = `void FilterDown(int i) { // @start
  if (i >= currentSize) return;
  ElemType temp = heap[i];
  while (2 * i + 1 < currentSize) {
    int j = 2 * i + 1;
    if (j + 1 < currentSize && heap[j + 1] < heap[j]) ++j; // @choose
    if (temp <= heap[j]) break; // @stop
    heap[i] = heap[j]; // @down
    i = j;
  }
  heap[i] = temp; // @done
}`;

  const upCode = `void FilterUp(int j) { // @start
  ElemType temp = heap[j];
  while (j > 0) {
    int p = (j - 1) / 2; // @compare
    if (heap[p] <= temp) break; // @upstop
    heap[j] = heap[p]; // @up
    j = p;
  }
  heap[j] = temp; // @done
}`;

  const buildCode = `template<class ElemType>
MinHeap<ElemType>::MinHeap(ElemType a[], int maxSize, int n)
    : MinHeap(maxSize) {
  if (n < 0 || n > maxHeapSize) throw std::invalid_argument("n");
  for (int i = 0; i < n; ++i) heap[i] = a[i]; // @start
  currentSize = n;
  for (int i = currentSize / 2 - 1; i >= 0; --i)
    FilterDown(i); // @build
} // @done`;

  const insertCode = `Status Insert(const ElemType& e) { // @start
  if (IsFull()) return OVER_FLOW;
  heap[currentSize] = e; // @append
  FilterUp(currentSize);
  ++currentSize; // @done
  return SUCCESS;
}`;

  const popCode = `Status DeleteTop(ElemType& e) { // @start
  if (IsEmpty()) return UNDER_FLOW; // @empty
  e = heap[0]; // @save
  heap[0] = heap[currentSize - 1]; // @move
  --currentSize; // @shrink
  if (!IsEmpty()) FilterDown(0);
  return SUCCESS; // @done
}`;

  const codeLayer = (title, source, explain) => ({
    type: 'codeLayers', title, core: source.replace(/ \/\/ @[\w,]+$/gm, ''), explain
  });
  const logCost = note => ({type: 'complexity', time: '$O(\\log_2 n)$', space: '$O(1)$', note});

  function checkHeap(h, firstChild, message) {
    D.require(h.a.every((value, i) => i < firstChild ||
      !h.better(value, h.a[Math.floor((i - 1) / 2)])), message);
  }

  function runDown({a, mode}) {
    const h = heapTrace(a, mode === 'min');
    checkHeap(h, 3, '请使根的两棵子树先满足所选堆序，再观察根下沉。');
    h.show('start', '检查根结点，左右子树已满足堆序。');
    h.down(0);
    h.show('done', '向下调整结束，整棵树满足堆序。');
    return h.t.frames;
  }

  function appendAndSift({a, mode, x}) {
    const h = heapTrace(a, mode === 'min');
    checkHeap(h, 1, '请先输入符合所选堆序的数组，也可以留空。');
    h.show('start', '原堆满足堆序，准备在尾部放入 ' + x + '。');
    h.a.push(x);
    let j = h.a.length - 1;
    h.show('append', '把 ' + x + ' 放入尾槽 ' + j + '。', -1, j);
    while (j > 0) {
      const p = Math.floor((j - 1) / 2);
      h.show('compare', '比较子结点 ' + h.a[j] + ' 与双亲 ' + h.a[p] + '。', p, j);
      if (!h.better(h.a[j], h.a[p])) {
        h.show('upstop', '双亲与当前结点已满足堆序，停止上滤。', p, j);
        break;
      }
      [h.a[p], h.a[j]] = [h.a[j], h.a[p]];
      h.show('up', '交换槽 ' + p + ' 和 ' + j + '，新元素上浮到 ' + p + '。', p, j);
      j = p;
    }
    h.show('done', j === 0 ? '新元素到达堆顶，调整结束。' : '新元素停在槽 ' + j + '，调整结束。', j);
    return h.t.frames;
  }

  D.ch06Add(D.v3Lesson({
    id: 'ch06-heap-filterdown',
    title: '向下调整（FilterDown）',
    pages: '103、105',
    mode: 'algorithm',
    lead: '左右子树已经成堆，只剩当前根可能违反堆序。从当前根出发，每次沿一个孩子继续检查。',
    blocks: [
      {type: 'prose', text: '最小堆选较小的孩子，因为换上来的孩子必须同时不大于另一个孩子。最大堆选较大的孩子，因为换上来的值必须同时不小于另一个孩子。只有一个孩子时直接比较它。'},
      {type: 'prose', text: '当前值与所选孩子已满足堆序就停。否则交换两者，继续检查原值下沉后的位置，直到满足堆序或到达叶子。'},
      {type: 'lab'},
      codeLayer('FilterDown（课件 p.105）', downCode, [
        ['temp', '课件先保存原值，每步把较小孩子搬到父槽，最后把原值放进空出的槽。演示用交换显示同一条下沉路径。']
      ]),
      logCost('每轮最多下降一层，只保存当前下标和待放值。')
    ],
    code: downCode,
    fields: [arrayField('待下滤数组', downInput), heapMode],
    run: runDown,
    splitDefault: true,
    presets: [
      preset('最小堆下滤（88 下沉）', downInput, 'min'),
      preset('最大堆下滤（10 下沉）', [10, 70, 80, 30, 50, 60], 'max')
    ],
    summary: '与更优的孩子比较，只沿可能违例的路径向下修复。'
  }));

  const upFields = [arrayField('已有的堆', upInput), itemField, heapMode];
  const upPresets = [
    preset('最小堆上滤：14 上浮', upInput, 'min', 14),
    preset('最大堆上滤：95 冲到堆顶', maxHeap, 'max', 95)
  ];

  D.ch06Add(D.v3Lesson({
    id: 'ch06-heap-filterup',
    title: '向上调整（FilterUp）',
    pages: '108–109',
    mode: 'algorithm',
    lead: '新元素放到末尾时是一片叶子。此时只需检查它和双亲，必要时把新元素一层层往上移。',
    blocks: [
      {type: 'prose', text: '只要 $j>0$，就用 `p = (j - 1) / 2`（整数除法）找双亲。新值更优就交换并令 `j = p`。当父子已满足堆序，或到达下标 0 时，调整结束。'},
      {type: 'lab'},
      codeLayer('FilterUp（课件 p.109）', upCode, [
        ['temp', '保存新值，把路径上的双亲依次下移，循环结束后一次写回。'],
        ['p', '最小堆遇到较小或相等的双亲就停止，最大堆反转比较方向。']
      ]),
      logCost('每轮最多上升一层。')
    ],
    code: upCode.replace('@start', '@start,append'),
    fields: upFields,
    run: appendAndSift,
    splitDefault: true,
    presets: upPresets,
    summary: '从尾槽出发，沿双亲链上滤。'
  }));

  D.ch06Add(D.v3Lesson({
    id: 'ch06-heap-build',
    title: '建立一个堆',
    pages: '100–102、104、106',
    mode: 'algorithm',
    lead: '课件 p.104 的八个数先按输入顺序排成完全二叉树。第一轮从下标 3 开始，比较 43 与它唯一的孩子 2。',
    blocks: [
      {type: 'prose', text: String.raw`叶结点没有孩子，天然是合法的单结点堆。从最后一个非叶结点 $\lfloor\frac{n-2}{2}\rfloor$ 倒着下滤，处理每个双亲时，它的两棵子树都已成堆。从根开始时，这个前提还未成立。`},
      {type: 'lab'},
      codeLayer('MinHeap(a[], maxSize, n)（课件 p.106）', buildCode, [
        ['currentSize / 2 - 1', '以整数除法找最后一个非叶下标。空堆和单元素堆都跳过循环。'],
        ['FilterDown(i)', '依次处理课件例子的下标 3、2、1、0，最终 2 升到堆顶。']
      ]),
      {type: 'complexity', time: '$O(n)$', space: '$O(1)$', note: '能下沉至少一层的起点至多有一半，能下沉至少两层的至多有四分之一，逐层相加为线性。课件 p.113 按 $n/2$ 次 $O(\\log_2 n)$ 给出宽松上界 $O(n\\log_2 n)$，按层精确求和可收紧为 $O(n)$。辅助空间不计存放结果的堆数组。'}
    ],
    code: buildCode + '\n\n' + downCode.replace('@start', '@build').replace('@done', '@down'),
    fields: [heapValues, heapMode],
    run({a, mode}) {
      const h = heapTrace(a, mode === 'min');
      h.build();
      h.show('done', '建堆完成，有效区间满足堆序。');
      return h.t.frames;
    },
    splitDefault: true,
    presets: [
      preset('课件 p.104 最小堆建堆', heapValues.value, 'min'),
      preset('最大堆建堆', heapValues.value, 'max')
    ],
    summary: '倒序下滤保证孩子子树先成堆，自底向上建堆只需线性时间。'
  }));

  D.ch06Add(D.v3Lesson({
    id: 'ch06-heap-insert',
    title: '插入元素',
    pages: '107、110',
    mode: 'algorithm',
    lead: '插入分两步。先把新元素放到完全二叉树的下一个位置，再用上滤恢复堆序。',
    blocks: [
      {type: 'prose', text: [
        '① 有空余容量时，先写入 `heap[currentSize] = e`。这个槽正好是层序编号的下一格，完全二叉树的形状得以保持。',
        '② 调用 `FilterUp(currentSize)`，再把 `currentSize` 加一。上滤只沿双亲链进行。'
      ]},
      {type: 'lab'},
      codeLayer('Insert（课件 p.110）', insertCode, [
        ['IsFull()', '固定容量已满时返回 OVER_FLOW，插入前先检查。'],
        ['FilterUp(currentSize)', '把尾槽下标传给上滤函数，随后更新元素个数。']
      ]),
      logCost('容量充足时，尾部写入是常数时间，上滤至多经过树高那么多层。')
    ],
    code: insertCode + '\n\n' + upCode.replace('@start', '@append').replace('@done', '@up'),
    fields: [arrayField('已有的堆', minHeap), itemField, heapMode],
    run: appendAndSift,
    splitDefault: true,
    presets: [
      preset('最小堆插入 14', minHeap, 'min', 14),
      preset('最大堆插入 95', maxHeap, 'max', 95)
    ],
    summary: '末尾写入保持树形，上滤恢复堆序。'
  }));

  D.ch06Add(D.v3Lesson({
    id: 'ch06-heap-pop',
    title: '删除堆顶元素',
    pages: '111–113',
    mode: 'algorithm',
    lead: '先保存堆顶，再让最后一个元素补到根。缩短有效区间后，根以下的子树仍满足堆序。',
    blocks: [
      {type: 'prose', text: '整体左移需要 $O(n)$，还会改变结点的父子下标关系，原有子树的堆序可能被破坏。用尾元素补根只动根槽和尾槽，有效区间仍连续，完全二叉树没有空洞。'},
      {type: 'prose', text: '保存旧堆顶 → 尾元素补到下标 0 → 长度减一 → 对剩余的非空堆调用 `FilterDown(0)`。堆原来只有一个元素时，删完即结束。'},
      {type: 'lab'},
      codeLayer('DeleteTop（课件 p.112）', popCode, [
        ['e', '先保存旧堆顶，通过引用参数返回。'],
        ['--currentSize', '先缩小有效区间，再下滤。原尾槽已不参与比较。']
      ]),
      logCost('搬尾元素只需常数时间，下滤至多下降树高那么多层。')
    ],
    code: popCode + '\n\n' + downCode.replace('@start', '@shrink').replace('@done', '@down'),
    fields: [arrayField('待删除堆顶的堆', minHeap), heapMode],
    splitDefault: true,
    presets: [
      preset('最小堆删除堆顶 2', minHeap, 'min'),
      preset('最大堆删除堆顶 90', maxHeap, 'max')
    ],
    run({a, mode}) {
      const h = heapTrace(a, mode === 'min');
      checkHeap(h, 1, '请先输入符合所选堆序的数组。');
      h.show('start', '检查当前堆的有效区间。');
      if (!h.a.length) {
        h.show('empty', '堆为空，没有元素可以删除。');
        return h.t.frames;
      }
      const top = h.a[0];
      const tail = h.a.length - 1;
      h.show('save', '保存原堆顶 ' + top + '。', 0);
      h.a[0] = h.a[tail];
      h.show('move', '用末项 ' + h.a[0] + ' 覆盖根，下一步移除旧尾槽。', 0);
      h.a.pop();
      h.show('shrink', '缩短有效区间，当前大小为 ' + h.a.length + '。');
      if (h.a.length) h.down(0);
      h.show('done', '返回原堆顶 ' + top + '，删除完成。');
      return h.t.frames;
    },
    summary: '尾项补根并缩短区间，再通过一次下滤恢复堆序。'
  }));
})(globalThis.DS);
