(function (D) {
  "use strict";

  D.ch06Add(D.v3Lesson({
    id: 'ch06-tree',
    title: '6.1 树',
    pages: '3–10',
    mode: 'concept',
    lead: '线性表把元素排成一列，树把元素分成一层层。一个结点可以带出多个分支，每个分支还能继续展开。',
    blocks: [
      {
        type: 'analogy',
        title: '文件夹类比',
        text: '只看电脑里的目录：打开根目录，里面的子文件夹还可以一层层展开。',
        mapping: [['根目录', '根结点'], ['子文件夹及其下级目录', '子树'], ['空文件夹', '叶结点']]
      },
      {type: 'heading', text: '在一棵树里看清所有常用术语'},
      {type: 'widget', widget: 'tree-terms', caption: '点术语看示例，点结点看它的关系和层次。'},
      {
        type: 'prose',
        text: [
          '$n=0$ 时是空树。$n>0$ 时有唯一的根结点，其余结点分成互不相交的子树。每棵子树本身也是一棵树。',
          '结点的度是直接孩子的个数，树的度是各结点的度的最大值。',
          '根在第 1 层，孩子比双亲低一层。最深结点的层数就是树的深度，也称树高。',
          '森林是若干棵互不相交的树。去掉一棵树的根，它的各棵子树就组成森林。'
        ]
      },
      {type: 'heading', text: '树的表示方法与基本操作'},
      {
        type: 'table',
        headers: ['表示法', '适用场景'],
        rows: [
          ['树形表示法', '用连线直观看双亲和孩子。'],
          ['嵌套集合（文氏图）', '用区域包含关系看子树的范围。'],
          ['凹入目录表示法', '用缩进读目录或提纲的层次。'],
          ['广义表 / 二元组 $T=(K,R)$', '用括号紧凑记录子树，或用结点集 $K$ 和双亲到孩子的关系集 $R$ 描述树。']
        ]
      },
      {
        type: 'details',
        title: '树的基本操作接口（课件 p.10）',
        content: [{
          type: 'table',
          headers: ['接口', '作用'],
          rows: [
            ['`Root()`', '取得根结点。'],
            ['`CreateRoot(d)`', '在空树中创建数据为 `d` 的根。'],
            ['`FirstChild(p)`', '取得 `p` 的第一个孩子。'],
            ['`NextSibling(p)`', '取得 `p` 的下一个兄弟。课件另列参数 `y`。'],
            ['`Parent(p)`', '取得 `p` 的双亲。'],
            ['`InsertChild(p, d)`', '为 `p` 插入数据为 `d` 的孩子。'],
            ['`DeleteSubTree(p)`', '删除以 `p` 为根的整棵子树。']
          ]
        }]
      }
    ],
    summary: '从根往下看，每个孩子都带出一棵子树。树的术语和操作都可以沿这些分支理解。'
  }));

  D.ch06Add(D.v3Lesson({
    id: 'ch06-bt-what',
    title: '什么是二叉树',
    pages: '11–13',
    mode: 'concept',
    lead: '一个结点只有一个孩子时，孩子在左边还是右边，决定了二叉树的形态。',
    blocks: [
      {type: 'prose', text: '二叉树可以为空。非空时，它由一个根结点和两棵互不相交的二叉子树组成，分别是左子树和右子树。两棵子树都可以为空。'},
      {type: 'widget', widget: 'bt-shapes', caption: '五种基本形态中，A/B 只有左孩子 B，A\\B 只有右孩子 B。'},
      {
        type: 'table',
        headers: ['比较项', '普通树', '二叉树'],
        rows: [
          ['结点的度', '没有固定上限', '最多为 2'],
          ['孩子的位置', '没有固定的左、右位置', '固定区分左、右，只有一个孩子时也一样']
        ]
      }
    ],
    summary: '读二叉树时，既要数孩子，也要认清每个孩子的位置。'
  }));

  D.ch06Add(D.v3Lesson({
    id: 'ch06-bt-full',
    title: '满二叉树',
    pages: '17',
    mode: 'concept',
    lead: '根占满第 1 层，往下每一层都占满。这棵二叉树的结点数就达到了同一高度下的上限。',
    blocks: [
      {type: 'prose', text: '高度为 $h$ 的二叉树有最多的 $2^h-1$ 个结点时，称为满二叉树。第 $k$ 层恰有 $2^{k-1}$ 个结点。'},
      {type: 'widget', widget: 'bt-complete-builder', props: {mode: 'full'}, caption: '选中「满」，拖动树高，看每层能容纳多少结点。'},
      {type: 'prose', text: '所有叶结点都在第 $h$ 层，其余结点都有两个孩子。'}
    ],
    summary: '满二叉树的每一层都满，高度确定后，结点数也随之确定。'
  }));

  D.ch06Add(D.v3Lesson({
    id: 'ch06-bt-complete',
    title: '完全二叉树',
    pages: '17',
    mode: 'concept',
    lead: '完全二叉树按层摆放结点。前面的层都要满，最后一层从左边开始连续摆放。',
    blocks: [
      {type: 'analogy', title: '电影院入座', text: '每排从左到右依次入座，前排坐满才进下一排，中间不留空位。'},
      {type: 'widget', widget: 'bt-complete-builder', props: {mode: 'complete'}, caption: '拖动滑块增减结点，再切换「非完全反例」，找出被跳过的位置。'},
      {
        type: 'table',
        headers: ['形态', '各层怎样排'],
        rows: [
          ['满二叉树', '每层都满'],
          ['完全二叉树', '末层之前各层都满，末层从左起连续'],
          ['非完全二叉树', '末层之前有空位，或末层的结点跳过了左边的空位']
        ]
      }
    ],
    summary: '满二叉树一定是完全二叉树，反之未必。'
  }));

})(globalThis.DS);
