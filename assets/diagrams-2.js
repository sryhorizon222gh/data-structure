(function () {
  "use strict";

  const S = (globalThis.DS_DIAGRAM_SPECS = globalThis.DS_DIAGRAM_SPECS || {});
  const ink = "#192821", green = "#24583f", deep = "#143127", muted = "#526158";
  const paper = "#fffefa", pale = "#e5efe2", mint = "#d7f3a7", cream = "#f5ebd9";
  const ice = "#e7eef3", blush = "#fdeae6", amber = "#98600c", red = "#a33227", blue = "#2c5d78";
  const font = "'Segoe UI','Microsoft YaHei',sans-serif";
  const markers = {[green]: "ds-arrow", [red]: "ds-arrow-red", [blue]: "ds-arrow-blue", [amber]: "ds-arrow-amber"};

  function diagram(key, label, caption, content, height = 240) {
    S[key] = {
      label, caption, viewBox: "0 0 420 " + height,
      svg: '<g font-family="' + font + '" fill="' + ink + '" stroke-linecap="round" stroke-linejoin="round">' + content + '</g>'
    };
  }

  function t(x, y, value, color = ink, size = 12, code = false) {
    const escaped = String(value).replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;");
    const mono = code ? ' font-family="Consolas,monospace"' : "";
    return '<text x="'+x+'" y="'+y+'" text-anchor="middle" font-size="'+size+'px" fill="'+color+'"'+mono+'>'+escaped+'</text>';
  }

  function box(x, y, w, h, fill = paper, stroke = green, radius = 6, dash = "") {
    return '<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="'+radius+'" fill="'+fill+'" stroke="'+stroke+'"'+
      (dash ? ' stroke-dasharray="'+dash+'"' : "")+'/>';
  }

  function line(d, color = green, width = 1.5, dash = "", arrow = false) {
    return '<path d="'+d+'" fill="none" stroke="'+color+'" stroke-width="'+width+'"'+
      (dash ? ' stroke-dasharray="'+dash+'"' : "")+
      (arrow ? ' marker-end="url(#'+markers[color]+')"' : "")+'/>';
  }

  const a = (d, color = green, dash = "") => line(d, color, 1.8, dash, true);

  function circle(x, y, r, fill = paper, stroke = green, dash = "") {
    return '<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+fill+'" stroke="'+stroke+'"'+
      (dash ? ' stroke-dasharray="'+dash+'"' : "")+'/>';
  }

  function card(x, y, w, h, value, fill = paper, color = green, code = false) {
    return box(x, y, w, h, fill, color) + t(x + w/2, y + h/2 + 4, value, color, 12, code);
  }

  function node(x, y, value, fill = paper, color = green) {
    return circle(x, y, 12, fill, color) + t(x, y + 4, value, color, 12, true);
  }

  function cells(values, x, y, w, fills = {}, h = w) {
    return Array.from(values, (value, i) =>
      box(x + i*w, y, w, h, fills[i] || paper, green, 0) +
      t(x + (i + 0.5)*w, y + h/2 + 4, value, value === "0" ? muted : ink, 12, true)
    ).join("");
  }

  const footer = (y, text, fill = pale, color = deep) => card(16, y, 388, 28, text, fill, color);
  const panels = (left, right) =>
    box(16, 16, 188, 178, paper, pale) + box(216, 16, 188, 178, paper, pale) +
    t(110, 39, left, deep, 14) + t(310, 39, right, deep, 14);

  // 第 5 章：串、数组和广义表
  diagram("string-slice-storage", "字符格中高亮 car，下方对比顺序串和块链串",
    "从下标 8 起连续取三格得到 car。",
    t(210, 30, '在 "It is a car" 中取连续子串', deep, 14) +
    cells("It is a car", 34, 44, 32, {8: mint, 9: mint, 10: mint}) +
    line("M290 82 v7 h96 v-7") + t(338, 106, "起始下标 8") +
    line("M210 122 V214", muted, 1, "3 5") +
    t(111, 142, "连续字节串", deep, 14) + cells(["s","t","r","i","n","g","\\0"], 20, 157, 26, {6: cream}) +
    t(111, 207, "末尾用 \\0 标记结束") + t(310, 142, "块链串", deep, 14) +
    card(225, 157, 67, 28, "[stri]", pale, green, true) + a("M295 171 H320") +
    card(326, 157, 64, 28, "[ng·]", pale, green, true) + t(310, 207, "· 表示块内空位"));

  diagram("bf-vs-kmp-ruler", "BF 回退主串与 KMP 滑动模式串的对齐滑尺",
    "同在 C 处失配，BF 让 i 回退，KMP 保留已匹配的后缀 A。",
    t(62, 25, "BF 回退", red, 14) +
    t(38, 52, "主串") + cells("ABACABAB", 66, 33, 28, {3: blush}) +
    t(38, 80, "模式") + cells("ABAB", 66, 61, 28, {3: blush}) + t(181, 80, "×", red, 14) +
    a("M164 92 C160 115 108 115 108 93", red) + t(285, 106, "主串 i 退到起点下一格重来", red) +
    line("M16 120 H404", muted, 1, "3 5") + t(65, 142, "KMP 滑动", green, 14) +
    t(38, 168, "主串") + cells("ABACABAB", 66, 149, 28, {0: pale, 1: pale, 2: ice, 3: blush}) +
    t(38, 196, "原模式") + cells("ABAB", 66, 177, 28, {0: mint, 1: pale, 2: ice, 3: blush}) +
    t(350, 162, "已匹配 ABA", green, 11) + t(350, 176, "i=3 停在 C", red, 11) +
    t(350, 194, "尾部 A 可复用", blue, 11) +
    t(38, 224, "滑动后") + cells("ABAB", 122, 205, 28, {0: mint, 1: cream}) + a("M80 209 Q91 230 116 222") +
    t(310, 222, "j=1 的 B 接着比 C", amber, 12) +
    t(210, 252, "next[3] = 1", blue, 14, true), 270);

  diagram("wildcard-dp-grid", "棋盘格上的问号斜箭头和星号横竖箭头",
    "问号斜走吃一个字符，星号可向右跳过或向下继续吃字符。",
    t(211, 27, "模式前缀变长 →", deep, 14) + t(48, 105, "字符前缀") + t(48, 124, "变长 ↓") +
    t(175, 48, "?", blue, 14, true) + t(251, 48, "*", green, 14, true) +
    [0,1,2].map((row) => cells(["","",""], 94, 55+row*46, 76, row === 1 ? {1: mint} : {}, 46)).join("") +
    a("M121 77 L186 120", blue) + t(133, 116, "吃 1 个", blue, 11) +
    a("M195 124 H266") + t(236, 113, "匹配 0 个", green, 11) +
    a("M194 130 V173") + t(226, 175, "多吃 1 个", green, 11) +
    footer(200, "右移时跳过 *，下移时保留 * 以便继续匹配。"));

  diagram("array-tape-flatten", "三行四列矩阵按行展开并高亮下标 6",
    "从零开始计数，(1, 2) 的一维下标是 1 × 4 + 2 = 6。",
    [0,1,2,3].map((i) => t(153+i*38, 25, i, muted, 11, true)).join("") +
    [0,1,2].map((row) => t(117, 52+row*32, row, muted, 11, true) +
      cells([0,1,2,3].map((col) => "a"+row+col), 134, 32+row*32, 38, row === 1 ? {2: mint} : {}, 32)).join("") +
    t(336, 84, "(1, 2)", green, 12, true) + line("M307 80 H250") + a("M210 133 V157") +
    cells(Array.from({length:12}, (_,i) => "a"+Math.floor(i/4)+i%4), 24, 164, 31, {0:pale,1:pale,2:pale,3:pale,6:mint}) +
    line("M24 201 v8 h124 v-8 M148 201 v8 h62 v-8") +
    t(86, 228, "跳过整整 1 × 4 格") + t(216, 228, "再往右数 2 格") + t(330, 228, "落在下标 6", green), 248);

  diagram("sparse-fast-transpose", "稀疏矩阵的非零项与转置预留货架",
    "先按原列计数并预留货架，再扫描一次，把行列互换后直接落位。",
    t(77, 28, "原矩阵", deep, 14) + t(278, 25, "转置三元组货架", deep, 14) +
    [0,1,2].map((i) => t(45+i*32, 49, i, muted, 11, true) + t(16, 76+i*32, i, muted, 11, true)).join("") +
    cells(["0","7","0"],29,56,32,{1:mint}) + cells(["4","9","0"],29,88,32,{0:mint,1:mint}) +
    cells(["5","0","0"],29,120,32,{0:mint}) +
    card(153,34,251,28,"cnum = [2, 2, 0]",pale) + a("M278 65 V76") +
    card(153,80,251,28,"初始 cpot = [0, 2, 4]",cream,amber) +
    t(214,125,"原列 0 占两槽",muted,11) + t(342,125,"原列 1 占两槽",muted,11) +
    line("M153 137 v-5 h122 v5 M281 137 v-5 h122 v5",muted,1) +
    [0,1,2,3].map((i) => t(182+i*64,151,"B["+i+"]",i===2?green:muted,11,true) +
      card(153+i*64,156,58,32,["(0,1,4)","(0,2,5)","(1,0,7)","(1,1,9)"][i],i===2?mint:pale,green,true)).join("") +
    card(29,167,96,26,"(0,1,7)",ice,blue,true) +
    a("M77 196 V210 H310 V192",blue) +
    t(182,204,"交换行列，写进 B[2]",blue,11) +
    t(101,236,"浅色是其余项的最终落点",muted,11) +
    t(311,236,"cpot[1]: 2 → 3",green,13,true),250);

  diagram("cross-list-skewers", "十字链表的横向行链与纵向列链共享结点",
    "同一颗三元组方珠同时挂在 right 和 down 两条链上。",
    t(42,29,"横 right",green,11,true) + t(370,215,"纵 down",blue,11,true) +
    box(124,49,267,144,paper,pale,0) +
    line("M213 49 V193 M302 49 V193 M124 97 H391 M124 145 H391",muted,1,"2 6") +
    [0,1,2].map((i) => t(168+i*89,30,"colHead["+i+"]",blue,11,true) +
      t(66,77+i*48,"rowHead["+i+"]",green,11,true)).join("") +
    a("M168 39 V57",blue) + a("M257 39 V153",blue) + a("M346 39 V57",blue) +
    a("M108 73 H131") + a("M204 73 H309") + a("M108 169 H220") + t(142,125,"∅",muted) +
    card(133,59,70,28,"(0,0,7)",mint,green,true) + card(311,59,70,28,"(0,2,4)",mint,green,true) +
    card(222,155,70,28,"(2,1,9)",mint,green,true) + t(210,233,"方珠保存 (行, 列, 值)，横向和纵向都能找到它。"),250);

  diagram("glist-nested-boxes", "广义表的嵌套箱、表头、表尾与深度",
    "最外层箱的首项是原子 a，余下两项仍组成一张广义表。",
    box(24,17,372,128,cream,amber) + t(210,41,"(a, (b, c), ())",ink,14,true) +
    card(43,74,61,38,"a",mint,green,true) + t(73,129,"原子",muted,11) +
    box(121,54,155,78,paper,amber) + t(198,77,"(b, c)",amber,12,true) +
    card(139,88,49,30,"b",mint,green,true) + card(208,88,49,30,"c",mint,green,true) +
    box(295,63,82,66,paper,amber) + t(336,86,"()",amber,12,true) + t(336,111,"空箱") +
    card(25,157,109,31,"head = a",pale,green,true) + card(144,157,252,31,"tail = ((b, c), ())",mint,green,true) +
    t(270,206,"tail 永远仍是箱子",green,14) + t(210,226,"最多剥开 2 层箱子，深度 = 2"));

  // 第 6 章：树和森林
  diagram("tree-family-anatomy", "三层树的根、双亲、兄弟、堂兄弟和叶子",
    "每个非根结点恰有一条连向双亲的边，因此边数是 n − 1。",
    line("M210 43 L141 101 M210 43 L286 101 M141 101 L98 161 M141 101 L188 161 M286 101 L286 161",green,2) +
    line("M224 39 H255 M127 101 H88 M98 177 v9 h90 v-9 M188 191 v9 h98 v-9 M298 161 H329",muted,1) +
    t(46,48,"第 1 层",muted) + t(46,106,"第 2 层",muted) + t(46,165,"第 3 层",muted) +
    node(210,43,"A",mint) + node(141,101,"B",pale) + node(286,101,"C",pale) +
    node(98,161,"D") + node(188,161,"E") + node(286,161,"F") +
    t(270,43,"根") + t(99,91,"双亲") + t(215,105,"B、C 是兄弟",green,11) +
    t(143,199,"兄弟",green,11) + t(237,216,"堂兄弟",green,11) + t(362,165,"叶子（度=0）",green,11) +
    footer(227,"每条边对应 1 个非根结点 → 边数 = n − 1"),270);

  diagram("binary-storage-compare", "完全二叉树和右斜树的数组及链式存储对比",
    "完全二叉树能紧密铺满数组，右斜树用二叉链可按结点分配。",
    panels("完全二叉树","右斜树") +
    line("M110 63 L68 91 M110 63 L154 91 M68 91 L40 121 M68 91 L95 121 M154 91 L154 121") +
    [[110,63],[68,91],[154,91],[40,121],[95,121],[154,121]].map(([x,y],i)=>node(x,y,i,i===0?mint:paper)).join("") +
    a("M108 129 V141") + cells("012345",26,147,28,{0:mint}) +
    line("M252 64 L287 86 L322 108") + node(252,64,"A",mint) + node(287,86,"B") + node(322,108,"C") +
    Array.from("A·B···C",(value,i) => value === "·"
      ? box(226+i*24,145,24,26,blush,red,0,"3 3")
      : box(226+i*24,145,24,26,pale,green,0) + t(238+i*24,163,value,green,12,true)).join("") +
    t(310,186,"空槽占位",red,11) +
    t(110,214,"孩子下标 2i+1 / 2i+2",green,12,true) +
    card(224,200,172,28,"[L | data | R]  按需分配",pale));

  diagram("tree-walk-ribbon", "绕二叉树散步时从三个方位经过 B",
    "第一次从左边经过记为先序，第二次在下方记为中序，第三次从右边经过记为后序。",
    line("M190 39 C149 21 93 64 69 101 Q33 145 65 183 Q100 213 137 182 Q155 166 150 139 Q177 160 182 191 Q236 210 282 178 Q320 142 297 99 Q270 58 190 39Z",muted,1.5,"4 5") +
    line("M190 61 L120 111 M190 61 L251 111 M120 111 L80 163 M120 111 L150 163 M251 111 L260 163",green,2) +
    node(190,61,"A",mint) + node(120,111,"B",pale) + node(251,111,"C") +
    node(80,163,"D") + node(150,163,"E") + node(260,163,"F") +
    circle(92,111,5,mint,green) + t(52,104,"① 先序",green) +
    circle(120,137,5,cream,amber) + t(110,154,"② 中序",amber,11) +
    circle(150,111,5,ice,blue) + t(177,115,"③ 后序",blue,11) +
    card(235,194,169,32,"按层排队扫光 = 层序",ice,blue) +
    t(114,220,"沿虚线绕树外廓走",muted));

  diagram("threaded-tree-shortcuts", "二叉树的实线孩子边和虚线中序线索",
    "B 的空右指针连向中序后继 A，C 的空左指针连向中序前驱 A。",
    line("M210 62 L106 138 M210 62 L314 138",green,2.5) +
    a("M116 145 C165 170 211 155 210 77",amber,"5 5") +
    a("M304 146 C259 172 233 116 218 76",amber,"5 5") +
    node(210,62,"A",mint) + node(106,138,"B") + node(314,138,"C") +
    t(111,70,"亲孩子 tag=0",green) + t(103,171,"B 的后继",amber) + t(316,171,"C 的前驱",amber) +
    t(210,190,"中序访问 B → A → C",deep) + footer(200,"空指针变捷径路标 tag=1",cream,amber));

  diagram("heap-bubble-shift", "最小堆中新值上滤与末尾值下滤",
    "新来的 3 沿父链上滤，删顶换上的 18 每次与更小的孩子交换。",
    panels("插入 3 · 上滤","删顶后换上 18 · 下滤") +
    line("M96 65 L61 104 M96 65 L145 104 M61 104 L43 150 M61 104 L94 150") +
    node(96,65,5) + node(61,104,8) + node(145,104,9) + node(43,150,12) + node(94,150,3,mint) +
    a("M88 138 Q79 122 69 115") + a("M65 91 Q73 67 81 65") +
    t(110,180,"3 与 8、5 依次交换",green,11) +
    line("M307 65 L271 104 M307 65 L351 104 M271 104 L250 150 M271 104 L296 150") +
    node(307,65,18,cream,amber) + node(271,104,8,mint) + node(351,104,9) +
    node(250,150,12,mint) + node(296,150,14) +
    a("M293 66 Q273 71 270 89",amber) + a("M256 107 Q241 118 246 135",amber) +
    t(311,180,"先选 8，再选 12",amber,11) +
    footer(200,"每轮交换后继续沿同一条路径检查堆序。"));

  diagram("huffman-prefix-tree", "哈夫曼树中 e 的短码 0 和 z 的长码 111",
    "沿左枝读 0、右枝读 1，从根走到字符所在叶子得到编码。",
    line("M162 33 L82 79 M162 33 L240 79 M240 79 L170 125 M240 79 L312 125 M312 125 L250 174 M312 125 L364 174",green,2) +
    [[119,48],[200,93],[273,142]].map(([x,y])=>t(x,y,"0",green,12,true)).join("") +
    [[205,48],[281,93],[349,142]].map(([x,y])=>t(x,y,"1",blue,12,true)).join("") +
    node(162,33,100,pale) + node(240,79,55,pale) + node(312,125,20,pale) +
    card(39,74,86,28,"e(45)  0",mint,green,true) + card(123,121,94,28,"a(35)  10",mint,green,true) +
    card(199,167,102,28,"t(15)  110",mint,green,true) + card(321,167,84,28,"z(5)  111",mint,green,true) +
    footer(200,"字符全住叶子，绝无前缀冲突。"));

  diagram("forest-tilt-binary", "森林保留长子并横连兄弟后转为二叉树",
    "横向兄弟链约定为右孩子，长子边约定为左孩子。",
    t(77,33,"① 两棵树",deep,14) + t(210,33,"② 留长子连兄弟",deep,14) + t(343,33,"③ 右倾成二叉树",deep,14) +
    line("M53 65 L28 113 M53 65 V113 M53 65 L78 113 M108 65 V113") +
    [[53,65,"A"],[108,65,"F"],[28,113,"B"],[53,113,"C"],[78,113,"D"],[108,113,"G"]].map(([x,y,v])=>node(x,y,v)).join("") +
    a("M124 87 H143") +
    line("M171 65 L158 113 M243 65 V113") + line("M183 65 H231 M170 113 H174 M198 113 H202",blue,2) +
    line("M172 77 L184 101 M178 74 L206 101",red,1,"3 4") +
    [[171,65,"A"],[243,65,"F"],[158,113,"B"],[186,113,"C"],[214,113,"D"],[243,113,"G"]].map(([x,y,v])=>node(x,y,v)).join("") +
    a("M258 88 H279") + t(268,135,"45°",muted,11) +
    line("M341 63 L304 101 M379 101 L352 137",green,2) +
    line("M341 63 L379 101 M304 101 L322 145 M322 145 L343 178",blue,2) +
    [[341,63,"A"],[379,101,"F"],[304,101,"B"],[352,137,"G"],[322,145,"C"],[343,178,"D"]].map(([x,y,v])=>node(x,y,v)).join("") +
    t(77,160,"每个孩子各有子边",muted,11) + t(203,162,"红虚线子边删除",red,11) +
    footer(200,"顺时针倾斜 45° 后画成二叉树，左儿子，右兄弟。"));

  diagram("union-find-clans", "并查集按大小合并和查找后压缩路径",
    "小门派的根接到大门派的根，查找经过的结点可直接认总掌门。",
    panels("按大小合并","路径压缩") +
    a("M55 132 L76 82") + a("M99 132 L85 82") + a("M158 132 L158 83") + a("M144 67 H95",amber) +
    node(80,68,"A",mint) + node(55,145,"B") + node(103,145,"C") + node(158,68,"D",cream,amber) + node(158,145,"E") +
    t(120,105,"2 人 → 3 人",amber,11) + t(110,181,"小掌门拜入大掌门门下",green,11) +
    a("M365 143 H325",red,"4 4") + a("M298 143 H260",red,"4 4") +
    a("M247 130 Q248 83 297 69") + a("M312 128 V82") + a("M377 130 Q376 83 326 69") +
    node(312,67,"R",mint) + node(247,143,"A") + node(312,143,"B") + node(377,143,"C") +
    t(312,180,"旧链用虚线，压缩后直连根",green,11) +
    footer(200,"按大小合并限制树高，路径压缩缩短下次查找。"));

  // 第 7 章：图
  function bridge(d) {
    return line(d, amber, 10) + line(d, cream, 7);
  }

  diagram("seven-bridges-map", "哥尼斯堡七桥地图，四块陆地的桥数都是奇数",
    "四块陆地的度数为 3、3、5、3，无法沿一笔路线恰好走完七座桥。",
    box(16,16,388,178,ice,blue,12) +
    box(26,24,368,37,pale,green,10) + box(26,151,368,35,pale,green,10) +
    box(81,88,85,39,pale,green,18) + box(259,88,85,39,pale,green,18) +
    bridge("M72 59 Q69 76 103 90") + bridge("M169 59 Q174 76 144 89") +
    bridge("M319 59 Q337 73 316 89") + bridge("M165 107 Q210 84 260 107") +
    bridge("M71 152 Q68 140 101 126") + bridge("M169 152 Q173 139 144 126") +
    bridge("M318 152 Q337 139 315 126") +
    t(210,46,"A 北岸  度=3",red) + t(210,174,"B 南岸  度=3",red) +
    t(123,112,"C  度=5",red) + t(302,112,"D  度=3",red) +
    footer(200,"有进必有出，起终点最多容纳两个奇点，四个奇点走不通。",blush,red));

  diagram("graph-storage-compare", "三点有向图的邻接矩阵、邻接表和十字链表",
    "同一条弧可用格子表示、挂在起点的邻接表里，或同时挂进出两条链。",
    a("M123 35 H197") + a("M221 35 H295") + node(110,35,"A",mint) + node(210,35,"B",mint) + node(308,35,"C",mint) +
    box(16,60,124,157,paper,pale) + box(148,60,124,157,paper,pale) + box(280,60,124,157,paper,pale) +
    t(78,82,"邻接矩阵",deep,14) + t(210,82,"邻接表",deep,14) + t(342,82,"十字链表",deep,14) +
    ["A","B","C"].map((v,i)=>t(64+i*22,104,v,muted,11,true)+t(39,125+i*22,v,muted,11,true)).join("") +
    cells("010",53,110,22,{1:mint}) + cells("001",53,132,22,{2:mint}) + cells("000",53,154,22) +
    t(78,201,"查边 O(1)",green) +
    ["A","B","C"].map((v,i)=>node(175,116+i*27,v,pale)+a("M190 "+(116+i*27)+" H217")+
      card(221,105+i*27,32,22,["B","C","∅"][i],paper,green,true)).join("") +
    t(210,201,"只挂实际邻居",green) +
    t(342,105,"A 的出弧链",green,11) + a("M342 110 V129") +
    card(306,133,72,26,"弧 A→B",mint) + a("M342 178 V161",blue) +
    t(342,191,"B 的入弧链",blue,11) + t(342,207,"同一弧结点",muted,11));

  diagram("dfs-vs-bfs-maze", "DFS 迷宫回溯与 BFS 同心波纹",
    "DFS 用栈返回岔路，BFS 用队列按步数由近及远访问。",
    panels("DFS 走迷宫","BFS 水面波纹") +
    line("M30 55 H184 V158 H30 V106 M81 85 H122 V125 H91 M150 56 V111 H184 M52 158 V126 H75 M93 105 H110",muted,3) +
    line("M35 96 H67 V68 H138 V133 H160 V118",deep,3) +
    a("M154 137 H133 V73 H70",red,"4 4") +
    circle(35,96,4,mint,green) + t(171,120,"×",red,14) +
    t(105,180,"撞墙后沿栈退回岔路",red,11) +
    circle(310,114,55,ice,blue,"4 5") + circle(310,114,30,pale,green,"4 4") + circle(310,114,5,mint,green) +
    t(310,105,"起点",deep,11) + t(310,138,"1 步圈",green,11) + t(310,162,"2 步圈",blue,11) +
    t(310,184,"队列先访问最近一圈",blue,11) +
    footer(200,"DFS 沿一条路深入，BFS 按距离逐层展开。"));

  function village(x, prim) {
    return (prim ? circle(x+29,88,24,pale,green,"4 4") : "") +
      line("M"+(x+29)+" 88 H"+(x+143),muted,1.2) +
      line("M"+(x+29)+" 88 H"+(x+(prim ? 129 : 143)),green,prim ? 3 : 4,"",prim) +
      line("M"+(x+29)+" 88 V145 L"+(x+143)+" 88 V145 H"+(x+29),muted,1.2) +
      (!prim ? line("M"+(x+29)+" 145 H"+(x+143),green,4) : "") +
      t(x+85,80,1,green,12,true) + t(x+85,137,2,green,12,true) +
      t(x+13,121,3,muted,11,true) + t(x+161,121,4,muted,11,true) + t(x+100,111,5,muted,11,true) +
      node(x+29,88,"A",mint) + node(x+143,88,"B") + node(x+29,145,"C") + node(x+143,145,"D");
  }

  diagram("mst-kruskal-vs-prim", "最小生成树两种算法选边范围的对比",
    "Kruskal 在全图挑最便宜的无环边，Prim 只在树的边界上挑最便宜的跨圈边。",
    panels("Kruskal","Prim") + village(24,false) + village(228,true) +
    t(110,176,"挑全图最便宜，并查集防成环",green,11) + t(257,60,"U",green,12,true) +
    t(310,176,"从大本营滚雪球扩张",green,11) +
    footer(200,"左边已选边 1、2，右边从 U={A} 跨圈先选边 1。"));

  diagram("shortest-path-trio", "Dijkstra 安全区与三点负权失效反例",
    "A→C→B 的代价是 1，比 Dijkstra 提前锁定的 B=2 更短。",
    panels("Dijkstra · 逐个锁定","负权反例") +
    circle(103,104,61,pale,green,"4 5") +
    a("M76 101 H129") + a("M151 112 L170 144",blue) +
    node(63,101,"A",mint) + node(143,101,"B",mint) + node(178,156,"C") +
    t(63,127,"起点 0",green,11) + t(142,82,"已确定 2",green,11) +
    t(90,151,"已确定区",green,11) + t(110,181,"每次锁定最近的未确定点",green,11) +
    a("M260 70 H357") + a("M254 82 L300 128") + a("M319 128 L363 82",red) +
    node(248,70,"A",mint) + node(370,70,"B",blush,red) + node(309,139,"C") +
    t(310,62,2,green,12,true) + t(271,110,5,green,12,true) + t(348,113,"-4",red,12,true) +
    t(310,168,"绕远路拿补贴，推翻 B=2！",red,11) + t(310,185,"5 − 4 = 1",red,12,true) +
    footer(200,"非负用 Dijkstra  /  有负权用 Bellman-Ford  /  全点对用 Floyd",ice,blue));

  diagram("aov-skill-tree", "穿袜子和穿裤子是穿鞋的两项前置活动",
    "拓扑排序先解锁入度为零的活动，穿鞋要等两项前置活动都完成。",
    card(38,25,143,26,"入度=0 先解锁",mint) + card(239,25,143,26,"入度=0 先解锁",mint) +
    card(52,63,115,37,"穿袜子",pale) + card(253,63,115,37,"穿裤子",pale) +
    a("M110 104 Q110 133 168 137") + a("M310 104 Q310 133 252 137") +
    card(171,122,78,37,"穿鞋",ice,blue) + t(210,181,"两项前置都完成，入度才降到 0。") +
    box(70,193,280,32,blush,red,16) +
    a("M117 211 C104 188 87 218 109 216",red) + t(230,213,"若有环则互相等待卡死",red));

  diagram("aoe-cooking-timeline", "烧水与备菜并行的十分钟关键路径时间轴",
    "烧水要满十分钟，洗菜加切菜共五分钟，可以推迟五分钟开工。",
    line("M35 52 H385",muted,1.5) +
    Array.from({length:11},(_,i)=>line("M"+(35+i*35)+" 49 v7",muted,1)+t(35+i*35,41,i,muted,11,true)).join("") +
    t(210,26,"时间轴（分钟）",deep,14) +
    line("M35 57 V180 M140 57 V180 M210 57 V180 M385 57 V180",muted,1,"3 6") +
    box(35,68,350,35,deep,deep,6) + t(210,90,"烧水（10 分钟）",paper,14) +
    t(210,122,"关键活动 · 摸鱼余量 l-e = 0",green) +
    card(35,136,105,34,"洗菜（3 分）",mint) + card(140,136,70,34,"切菜 2 分",pale) +
    box(210,136,175,34,cream,amber,5,"5 4") + t(297,157,"可晚开工 5 分钟（余量）",amber,11) +
    t(130,188,"洗菜 → 切菜",green,11) + t(297,188,"并行路线的时间余量",amber,11) +
    footer(200,"最短总工期 = 最慢那条路（最长路径 10 分钟）"));
})();
