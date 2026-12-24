(function (D) {
  "use strict";

  D.ch06Add(D.v3Lesson({
    id: 'ch06-bt-prop5',
    title: '性质5：完全二叉树的结点编号',
    pages: '19–22',
    mode: 'formula',
    lead: '先看编号 1 和 2，双亲都是 0；编号 3 和 4，双亲都是 1。把编号顺着层排开，父子下标立刻有规律。',
    blocks: [
      {type: 'widget', widget: 'bt-index-sync', props: {mode: 'prop5', n: 9}, caption: '点树上的结点或数组格，查看同一个下标的代入结果。'},
      {
        type: 'formula',
        math: String.raw`\lfloor \frac{i-1}{2} \rfloor`,
        meaning: '双亲下标。$i=0$ 是根，无双亲。',
        symbols: ['$i$ 是当前结点的下标，$n$ 是结点总数。'],
        condition: '完全二叉树从上到下、每层从左到右连续编号，范围是 $0$ 到 $n-1$。',
        example: String.raw`取 $i=3, n=9$，双亲下标为 $\lfloor \frac{3-1}{2} \rfloor=1$。`,
        proof: [
          '先证孩子下标。根的左右孩子候选下标分别是 $1$ 和 $2$，在编号范围内才存在。',
          '设前一个结点的孩子下标公式成立。按层编号时，孩子先按双亲顺序排，再按左右顺序排。若 $i$ 有左孩子，它就紧跟在 $i-1$ 的右孩子之后，下标为 $2(i-1)+2+1=2i+1$。若右孩子也存在，则紧跟左孩子，下标为 $2i+2$。完全二叉树的编号无空位，所以候选下标小于 $n$ 就存在。',
          String.raw`反推双亲下标：$i$ 为奇数时是左孩子，双亲为 $\frac{i-1}{2}$。$i>0$ 且为偶数时是右孩子，双亲为 $\frac{i}{2}-1$。按奇偶代入，两种取整式 $\lfloor \frac{i-1}{2} \rfloor = \lceil \frac{i}{2} \rceil - 1$ 都得到对应的双亲下标。`
        ]
      },
      {type: 'formula', math: '2i+1', meaning: '左孩子下标，仅当 $2i+1<n$ 时存在。', example: '取 $i=3, n=9$，左孩子下标为 $2\u00d73+1=7$。'},
      {type: 'formula', math: '2i+2', meaning: '右孩子下标，仅当 $2i+2<n$ 时存在。', example: '取 $i=3, n=9$，右孩子下标为 $2\u00d73+2=8$。'},
      {type: 'prose', text: '按编号奇偶还能直接判断左右位置和兄弟（课件 p.19）：若 $i>0$ 且为偶数，则 $i$ 是双亲的右孩子，左兄弟为 $i-1$；若 $i$ 为奇数且 $i<n-1$，则 $i$ 是双亲的左孩子，右兄弟为 $i+1$。'},
      {type: 'callout', tone: 'next', label: '先检查下标边界', text: String.raw`若 $2i+1 \ge n$，左孩子越界，右孩子也必然越界，因此 $i$ 是叶结点。`}
    ],
    summary: '完全二叉树的父子关系能从下标算出。堆采用顺序存储时，可以省掉左右孩子指针。'
  }));

  D.ch06Add(D.v3Lesson({
    id: 'ch06-bt-prop1',
    title: '性质1：结点数与分支数的关系',
    pages: '14',
    mode: 'formula',
    lead: '沿着分支从双亲走向孩子，每条分支都落在一个非根结点上。数这些结点，就能数出分支。',
    blocks: [
      {type: 'widget', widget: 'bt-complete-builder', props: {mode: 'prop1'}, caption: '改变结点数或树形，比较结点数和分支数。'},
      {
        type: 'formula',
        math: 'B = n - 1',
        symbols: ['$B$ 是分支数，$n$ 是结点数。'],
        condition: '$n>0$。',
        proof: '根没有入边。其余每个结点恰有一条从双亲进入的边，所以 $B=n-1$。'
      }
    ],
    summary: '非空二叉树的分支数比结点数少 1。'
  }));

  D.ch06Add(D.v3Lesson({
    id: 'ch06-bt-prop2',
    title: '性质2：已知树高，求结点数范围',
    pages: '15',
    mode: 'formula',
    lead: '同样的高度，可以每层只放一个结点，也可以每层都放满。这两种树给出了结点数的上下界。',
    blocks: [
      {type: 'widget', widget: 'bt-complete-builder', props: {mode: 'prop2'}, caption: '拖动树高，对照同一高度下结点最少和最多的树。'},
      {
        type: 'formula',
        math: 'h \\le n \\le 2^h - 1',
        symbols: ['$h$ 是树高，$n$ 是结点数。'],
        condition: '根在第 1 层，空树高为 $0$，因此 $h \\ge 0$。',
        proof: [
          '非空树的第 $k$ 层至少有 $1$ 个结点。每个结点最多有两个孩子，所以第 $k$ 层最多有 $2^{k-1}$ 个结点。',
          '逐层相加，最少有 $h$ 个结点，最多有 $2^0 + 2^1 + \\dots + 2^{h-1} = 2^h - 1$ 个。空树的两个界都是 $0$。'
        ]
      }
    ],
    summary: '单链达到下界，逐层填满达到上界。'
  }));

  D.ch06Add(D.v3Lesson({
    id: 'ch06-bt-prop3',
    title: '性质3：已知结点数，求树高范围',
    pages: '16',
    mode: 'formula',
    lead: '结点数相同时，逐层紧凑摆放可以让树最矮，每层只摆一个结点可以让树最高。',
    blocks: [
      {type: 'widget', widget: 'bt-complete-builder', props: {mode: 'prop3'}, caption: '拖动结点数，对照同样多的结点能摆出的最矮和最高的树。'},
      {
        type: 'formula',
        math: '\\lceil \\log_2(n+1) \\rceil \\le h \\le n',
        symbols: ['$n$ 是结点数，$h$ 是树高。$\\lceil x \\rceil$ 表示向上取整，即取大于或等于 $x$ 的最小整数。'],
        example: '$n=7$ 时，$3 \\le h \\le 7$。$n=8$ 时，三层放不下第 8 个结点，所以 $4 \\le h \\le 8$。',
        proof: '由性质2，$h \\le n$ 且 $n+1 \\le 2^h$，所以 $\\log_2(n+1) \\le h$。树高是整数，下界要向上取整。'
      }
    ],
    summary: '最小树高是能容纳这批结点的最少层数，最大树高等于结点数。'
  }));

  D.ch06Add(D.v3Lesson({
    id: 'ch06-bt-prop4',
    title: '性质4：完全二叉树的高度',
    pages: '18',
    mode: 'formula',
    lead: '完全二叉树先填满已有层，再开新的一层。从 7 个结点增到 8 个时，树高刚好从 3 变成 4。',
    blocks: [
      {type: 'widget', widget: 'bt-complete-builder', props: {mode: 'prop4'}, caption: '逐个增加结点，观察结点数达到 $2^k$ 时新的一层怎样出现。'},
      {
        type: 'formula',
        math: 'h = \\lceil \\log_2(n+1) \\rceil',
        symbols: ['$h$ 是完全二叉树的高度，$n$ 是结点数。'],
        proof: [
          '非空完全二叉树的前 $h-1$ 层都满，第 $h$ 层至少有一个结点，所以 $2^{h-1}-1 < n \\le 2^h-1$。',
          '不等式各项加 $1$ 后取对数，得到 $h-1 < \\log_2(n+1) \\le h$，所以 $h = \\lceil \\log_2(n+1) \\rceil$。空树代入 $n=0$，得到 $h=0$。'
        ]
      },
      {type: 'prose', text: '当 $n \\ge 1$ 时，也可写成 $h = \\lfloor \\log_2 n \\rfloor + 1$，其中 $\\lfloor x \\rfloor$ 表示向下取整。'}
    ],
    summary: '第 $2^k$ 个结点刚好开启第 $k+1$ 层。'
  }));

  D.ch06Add(D.v3Lesson({
    id: 'ch06-bt-prop6',
    title: '性质6：叶结点与度为2的结点',
    pages: '23–24',
    mode: 'formula',
    lead: '把结点按度分组，再算每组发出了多少条分支。对照这两次计数，就能看出叶结点的规律。',
    blocks: [
      {type: 'widget', widget: 'bt-complete-builder', props: {mode: 'prop6'}, caption: '切换树形，看 $n_0$、$n_1$、$n_2$ 怎样变化。'},
      {
        type: 'formula',
        math: 'n_0 = n_2 + 1',
        symbols: ['$n_0$、$n_1$、$n_2$ 分别是度为 0、1、2 的结点数，$n_0$ 就是叶结点数。'],
        condition: '$n>0$。',
        proof: [
          '按度分组计数，得到 $n=n_0+n_1+n_2$。数各组发出的分支，得到 $B=n_1+2n_2$。由性质1，$B=n-1$。',
          '代入得到 $n_0+n_1+n_2-1=n_1+2n_2$。每个度为 1 的结点在结点总数和分支总数中各贡献 1，所以两边的 $n_1$ 正好抵消，得到 $n_0=n_2+1$。'
        ]
      }
    ],
    summary: '非空二叉树的叶结点数总比度为 2 的结点数多 1。'
  }));

})(globalThis.DS);
