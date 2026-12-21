(function (D) {
  "use strict";
  D.legacyQuizzes ??= {};
  D.legacyQuizzes[6] = {
    "tree-terms": [
      {
        "type": "input",
        "prompt": "A 的孩子是 B、C，B 的孩子只有 D，D 的孩子只有 E。E 在第几层？",
        "answer": "4",
        "derive": "路径 A → B → D → E 有三条边，从第 1 层起共四层。"
      }
    ],
    "binary-properties": [
      {
        "type": "input",
        "prompt": "一棵非空二叉树有 12 个度为 2 的结点和 7 个度为 1 的结点。叶子有几个？",
        "answer": "13",
        "derive": "单孩子结点各贡献一个结点和一条边，相减抵消。叶子数是 12 + 1。"
      },
      {
        "type": "input",
        "prompt": "含 100 个结点的完全二叉树有几层？",
        "answer": "7",
        "derive": "64 ≤ 100 < 128，即 2⁶ ≤ 100 < 2⁷。第 7 层已开始填充。"
      }
    ],
    "binary-storage": [
      {
        "type": "input",
        "prompt": "5 个结点一路向右，数组从槽 0 开始，最少要分配多少个槽？",
        "answer": "31",
        "derive": "实际占用 0、2、6、14、30，长度为末槽编号加一。"
      },
      {
        "type": "input",
        "prompt": "这棵 5 结点树改用二叉链，有多少个空孩子指针域？",
        "answer": "6",
        "derive": "共 10 个域，4 条边各占一个，余下 6 个。"
      }
    ],
    "binary-operations": [
      {
        "type": "input",
        "prompt": "把插入写成 p->r = X，随后 X->r = p->r。第二句执行后 X 的右指针指向谁？填变量名。",
        "answer": "X",
        "derive": "第一句已覆盖旧地址，第二句读回的就是 X，形成自环。"
      },
      {
        "type": "input",
        "prompt": "B 的左右孩子分别是叶子 D、E。销毁 B 子树，按代码写释放顺序（不加空格）。",
        "answer": "DEB",
        "derive": "先完成左、右两个调用，最后才允许释放 B。"
      }
    ],
    "binary-dfs": [
      {
        "type": "input",
        "prompt": "再试一组：A 的左右孩子是 B、C，B 只有右孩子 D，其余均为叶子。写中序序列（大写，连续书写）。",
        "answer": "BDAC",
        "derive": "先在 B 处跳过空左树，读 B、D，再回 A，最后读 C。"
      },
      {
        "type": "input",
        "prompt": "再试一组：A 的左右孩子是 B、C，B 有左右孩子 D、E，C 只有右孩子 F。写后序序列（大写，连续书写）。",
        "answer": "DEBFCA",
        "derive": "左树得到 DEB，右树得到 FC，最后追加 A。"
      }
    ],
    "binary-level-order": [
      {
        "type": "input",
        "prompt": "队首到队尾为 B、C，B 的左右孩子是 D、E。处理完 B 后，队首到队尾是什么？连续写大写字母。",
        "answer": "CDE",
        "derive": "B 离队，C 保持在队首，D 和 E 依次排在后面。"
      }
    ],
    "binary-measure": [
      {
        "type": "input",
        "prompt": "左右子树分别返回 (4,3) 和 (3,2)，本帧返回什么？按 数量,高度 填写。",
        "answers": [
          "8,4",
          "8，4",
          "(8,4)"
        ],
        "derive": "数量 1+4+3=8，高度 1+max(3,2)=4。"
      }
    ],
    "tree-reconstruction": [
      {
        "type": "input",
        "prompt": "先序 A B D C E，中序 D B A E C。重建后写后序（连续大写字母）。",
        "answer": "DBECA",
        "derive": "A 左段 DB 对应根 B、左孩子 D，右段 EC 对应根 C、左孩子 E。先写 DB，再写 EC，最后写 A。"
      }
    ],
    "expression-tree": [
      {
        "type": "input",
        "prompt": "后缀式 8 3 - 2 / 对应的前缀式是什么？各标记用一个空格分隔。",
        "answer": "/ - 8 3 2",
        "derive": "先建 (8−3)，再除以 2。先序先读除号，接着读减号和 8、3，最后读 2。"
      }
    ],
    "thread-build": [
      {
        "type": "input",
        "prompt": "默认树中 B 的中序后继是谁？",
        "answer": "G",
        "derive": "B 的 rtag=0，进入 E 再向左到 G。"
      },
      {
        "type": "input",
        "prompt": "末项 F 的 rtag 为几？",
        "answer": "1",
        "derive": "空后继仍属于线索。"
      }
    ],
    "thread-changes": [
      {
        "type": "input",
        "prompt": "默认在 A 的右侧插 X，哪个旧结点的前驱线索必须修改？",
        "answer": "F",
        "derive": "旧右树 C 的首项 F 紧跟 X。"
      },
      {
        "type": "input",
        "prompt": "默认删除 C 的左子树后，C 的左线索指向谁？",
        "answer": "A",
        "derive": "释放 F 前读出 F 的左线索 A。"
      }
    ],
    "heap-build": [
      {
        "type": "input",
        "prompt": "11 项数组从下标几开始建堆？",
        "answer": "4",
        "derive": "⌊11/2⌋−1=4。"
      },
      {
        "type": "input",
        "prompt": "最大堆父值 5，左 8 右 12，应先换上哪个值？",
        "answer": "12",
        "derive": "换上 8 会继续小于右孩子。"
      }
    ],
    "heap-edit": [
      {
        "type": "input",
        "prompt": "最小堆 2,5,4,9 删顶后，9 应先与谁交换？",
        "answer": "4",
        "derive": "比较 5 和 4，选较小的 4。"
      }
    ],
    "huffman-wpl": [
      {
        "type": "input",
        "prompt": "叶权 2、3、4、7 的最小 WPL 是多少？",
        "answer": "30",
        "derive": "2+3=5，4+5=9，7+9=16，合计 5+9+16=30。"
      }
    ],
    "huffman-code": [
      {
        "type": "input",
        "prompt": "使用课件码表 A=0、B=100、C=101、D=11，把 DBA 编成比特串。",
        "answer": "111000",
        "derive": "依次拼接 11、100、0。"
      },
      {
        "type": "input",
        "prompt": "仍用这张码表，把 010111 译成三个字符。",
        "answer": "ACD",
        "derive": "第一次到叶读去 0，第二次读去 101，第三次读去 11，每次到叶后都回根。"
      }
    ],
    "general-tree-storage": [
      {
        "type": "input",
        "prompt": "已知结点下标，系统最常做的操作是向上找双亲，且只偶尔枚举孩子。应优先用哪种表？填“双亲表”或“孩子表”。",
        "answer": "双亲表",
        "derive": "直接访问 parent[i] 即可 O(1) 找到双亲。单用孩子表找双亲，在最坏情况下要扫描全部孩子链。"
      },
      {
        "type": "input",
        "prompt": "A 的三个孩子依次为 B、C、D。孩子兄弟链中 C 的 nextSibling 是谁？",
        "answer": "D",
        "derive": "A 的 firstChild 是 B，组内顺序由 B → C → D 表示。"
      }
    ],
    "forest-binary": [
      {
        "type": "input",
        "prompt": "森林根依次为 A、D，A 有孩子 B、C，D 有孩子 E。转换后二叉树中 A 的右孩子是谁？",
        "answer": "D",
        "derive": "A 与 D 同属森林根组，A 的左孩子才是原来的首孩子 B。"
      },
      {
        "type": "input",
        "prompt": "二叉树根 A 的右链为 A → D → G，A 的左孩子 B 的右链为 B → C。还原后有几棵树？",
        "answer": "3",
        "derive": "A、D、G 是三棵树的根。B、C 在另一个右链组里，同为 A 的孩子。"
      }
    ],
    "forest-traversal": [
      {
        "type": "input",
        "prompt": "A 的孩子从左到右为 B、C。写出这棵树的后根序列，三个字母连写。",
        "answer": "BCA",
        "derive": "先处理全部孩子再访问 A；在二叉视图上，A 左边的 B → C 作为整体先被中序遍历。"
      },
      {
        "type": "input",
        "prompt": "森林依次是 A（孩子 B、C）与 D（孩子 E）。写出森林中序，五个字母连写。",
        "answer": "BCAED",
        "derive": "先处理 A 的孩子组 B、C 再访问 A，然后对剩余的 D 子森林先访 E 再访 D。"
      }
    ],
    "union-find": [
      {
        "type": "input",
        "prompt": "根 A、D 的 parent 分别为 −3、−4。按大小合并后，保留根的 parent 是多少？",
        "answer": "-7",
        "derive": "D 的组有 4 人，A 的组有 3 人。A 改指向 D，D 的根项更新为 −4+(−3)=−7。"
      },
      {
        "type": "input",
        "prompt": "A、B、C 的下标分别为 0、1、2，parent 为 [−3, 0, 1]。对 C 执行路径压缩后，parent[2] 是多少？",
        "answer": "0",
        "derive": "原路径 C → B → A，压缩后 C 直接存 A 的下标 0，A 的 −3 仍记录 3 个成员。"
      }
    ]
  };
  D.legacyQuizzes[6]["binary-properties"].frameQuizzes = [
    () => ({type:'input',prompt:'统计完成时，叶子数减去度为 2 的结点数应为多少？',answer:'1',derive:'每个非根消耗一条边，结点总数减去边数后只剩 n₀ − n₂ = 1。'})
  ];
  D.legacyQuizzes[6]["binary-dfs"].frameQuizzes = [
    (pattern, actionName) => ({type:'input',prompt:'刚进入根，第一步执行哪个字母？填 D、L 或 R。',answer:pattern[0],derive:pattern+' 从 '+pattern[0]+' 开始，先'+actionName[pattern[0]]+'。'}),
    (action, pattern, next, actionName) => ({type:'input',prompt:'刚完成 '+action+'，本帧接下来执行哪个字母？',answer:next,derive:'在 '+pattern+' 中找到刚完成的 '+action+'，后一个字母是 '+next+'，即'+actionName[next]+'。'})
  ];
  D.legacyQuizzes[6]["binary-level-order"].frameQuizzes = [
    (a) => ({type:'input',prompt:'根出队并处理完它的孩子后，队列长度是多少？',answer:String(D.ch06Util.kids(a,0).length),derive:'根已离队，队列中只剩根的非空孩子，每个孩子入队一次。'})
  ];
  D.legacyQuizzes[6]["tree-reconstruction"].frameQuizzes = [
    (k, l) => ({type:'input',prompt:'左子树有几个结点？',answer:String(k-l),derive:'根在中序下标 '+k+'，减去左界 '+l+' 得 '+(k-l)+'。'})
  ];
  D.legacyQuizzes[6]["thread-build"].frameQuizzes = [
    () => ({type:'input',prompt:'首项的 ltag 是几？',answer:'1',derive:'首项没有左孩子，左域标为前驱线索。'})
  ];
  D.legacyQuizzes[6]["heap-build"].frameQuizzes = [
    (a) => ({type:'input',prompt:'有 '+a.length+' 项，第一轮下滤从哪个下标开始？',answer:String(Math.floor(a.length/2)-1),derive:'最后一个非叶为 ⌊n/2⌋−1。倒序保证两棵子树先成堆，若直接从根筛一次，后面调整孩子可能再次破坏根的堆序。'})
  ];
  D.legacyQuizzes[6]["heap-edit"].frameQuizzes = [
    (j) => ({type:'input',prompt:'新值先与哪个下标的双亲比较？',answer:String(Math.floor((j-1)/2)),derive:'把末槽 '+j+' 减 1 再整除 2。'}),
    (b) => ({type:'input',prompt:'要保持数组连续，哪个下标的元素来补根？',answer:String(b.length-1),derive:'移走最后一项只缩短尾部，不会留下空洞。'})
  ];
  D.legacyQuizzes[6]["huffman-wpl"].frameQuizzes = [
    (a, pool) => ({type:'input',prompt:'第一轮放回的根权是多少？',answer:String(a[pool[0]].w+a[pool[1]].w),derive:'取候选池中最小的两个权相加。'})
  ];
  D.legacyQuizzes[6]["huffman-code"].frameQuizzes = [
    (input, leaf) => ({type:'input',prompt:'只读第一位 '+input[0]+' 后，能输出字符吗？填“能”或“不能”。',
        answer:leaf?'能':'不能',derive:leaf?'一步到达叶子，立即输出并回根。':'一步只到达内部结点，要继续读比特。'})
  ];
  D.legacyQuizzes[6]["forest-binary"].frameQuizzes = [
    () => ({type:'input',prompt:'如果转换后的二叉树根有右孩子，原结构是“单棵树”还是“多棵树”？',
        answer:'多棵树',derive:'根的右孩子是下一棵树的根。单棵树的根没有兄弟，因此右链接为空。'}),
    (f) => ({type:'input',prompt:'从二叉树根一路沿右链，连同起点一共读到几个根？',
        answer:String(f.roots.length),derive:'根层右指针串的是下一棵树，所以这条链的长度就是原森林的树数。'})
  ];
  D.legacyQuizzes[6]["union-find"].frameQuizzes = [
    (a, i, r) => ({type:'input',prompt:'压缩后 parent['+a[i]+'] 存哪个 0 起下标？',answer:String(r),
          derive:'路径上的非根项直接存根 '+a[r]+' 的下标 '+r+'；根项仍存负大小。'}),
    (a, small, large) => ({type:'input',prompt:'哪个根会改成另一个根的孩子？填写元素名。',answer:a[small],
            derive:a[small]+' 所在组较小，因此挂到 '+a[large]+' 下面。'})
  ];
})(globalThis.DS);
