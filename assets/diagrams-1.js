(function () {
  "use strict";

  const S = (globalThis.DS_DIAGRAM_SPECS = globalThis.DS_DIAGRAM_SPECS || {});
  const ink = "#192821", green = "#24583f", muted = "#526158";
  const white = "#fffefa", pale = "#e5efe2", mint = "#d7f3a7";
  const cream = "#f5ebd9", ice = "#e7eef3", blush = "#fdeae6";
  const amber = "#98600c", red = "#a33227", blue = "#2c5d78";
  const font = "'Segoe UI','Microsoft YaHei',sans-serif";
  const escape = (value) => String(value).replace(/[&<>]/g, (c) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;"
  })[c]);

  function diagram(key, label, caption, content, height = 240) {
    S[key] = {
      label, caption, viewBox: `0 0 420 ${height}`,
      svg: `<g font-family="${font}" fill="${ink}" stroke-linecap="round" stroke-linejoin="round">${content}</g>`
    };
  }

  function t(x, y, value, { color = ink, size = 12, align = "middle", bold = false, code = false } = {}) {
    return `<text x="${x}" y="${y}" text-anchor="${align}" font-size="${size}px" fill="${color}"${bold ? ' font-weight="700"' : ""}${code ? ' font-family="Consolas,monospace"' : ""}>${escape(value)}</text>`;
  }

  function box(x, y, w, h, fill = white, stroke = green, radius = 8, dash = "") {
    return `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${radius}" fill="${fill}" stroke="${stroke}"${dash ? ` stroke-dasharray="${dash}"` : ""}/>`;
  }

  function path(d, color = green, width = 1.6, dash = "", fill = "none") {
    return `<path d="${d}" fill="${fill}" stroke="${color}" stroke-width="${width}"${dash ? ` stroke-dasharray="${dash}"` : ""}/>`;
  }

  function dot(x, y, r, fill = mint, stroke = green) {
    return `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}" stroke="${stroke}"/>`;
  }

  function tip(x, y, angle, color) {
    return `<polygon points="0,0 -8,-3.5 -8,3.5" transform="translate(${x} ${y}) rotate(${angle})" fill="${color}"/>`;
  }

  function curve(d, x, y, angle, color = green, width = 1.8, dash = "") {
    return path(d, color, width, dash) + tip(x, y, angle, color);
  }

  function arrow(x1, y1, x2, y2, color = green, dash = "") {
    const angle = Math.atan2(y2 - y1, x2 - x1) * 180 / Math.PI;
    return curve(`M${x1} ${y1}L${x2} ${y2}`, x2, y2, angle, color, 1.8, dash);
  }

  const title = (x, y, value, color = green) => t(x, y, value, { color, bold: true, size: 14 });
  const note = (x, y, value, color = muted) => t(x, y, value, { color, size: 11 });
  const code = (x, y, value, color = ink) => t(x, y, value, { color, code: true, bold: true });
  const row = (values, draw) => values.map(draw).join("");
  const cell = (x, y, w, h, value, fill = white, stroke = green) =>
    box(x, y, w, h, fill, stroke, 5) + code(x + w / 2, y + h / 2 + 4, value, stroke);
  const cross = (x, y) => path(`M${x - 5} ${y - 5}l10 10m0 -10l-10 10`, red, 2.5);

  // 第 1 章 · 绪论
  diagram("algo-program", "三个成绩依次计入总分", "每读一张成绩卡，总分就多计入一项。",
    row([72,65,83], (v,i) => cell(81+i*106,14,46,36,v,pale) +
      arrow(104+i*106,52,104+i*106,84,muted,"3 3")) +
    row([0,72,137,220], (v,i) => cell(19+i*106,80,64,38,v,i===3?mint:white) +
      (i ? arrow(i*106-22,99,i*106+17,99) : "")) +
    title(51,143,"初值") + title(369,143,"总分"), 158);

  diagram("data-hierarchy", "人事档案表中的数据对象、元素和项",
    "整张表是数据对象，一行是数据元素，一格是数据项。",
    box(18, 22, 218, 194, pale) + title(127, 47, "人事档案表") +
    box(32, 63, 190, 132) + box(33, 105, 188, 44, mint, "none", 0) +
    path("M32 105H222M32 149H222M115 63V195", green, 1) +
    t(73, 88, "姓名") + t(169, 88, "工资") + t(73, 132, "甲") +
    code(169, 132, "6500") + t(73, 176, "乙") + code(169, 176, "7200") +
    `<ellipse cx="169" cy="127" rx="31" ry="15" fill="none" stroke="${amber}" stroke-width="2"/>` +
    arrow(237, 45, 264, 45) + title(333, 45, "数据对象") + note(333, 63, "整张表") +
    arrow(224, 112, 264, 112) + title(333, 112, "数据元素") + note(333, 130, "单条记录：甲 / 6500") +
    curve("M188 139L245 177H264", 264, 177, 0, amber) +
    title(333, 177, "数据项", amber) + note(333, 195, "最小字段：工资"));

  diagram("logical-four", "集合、线性、树与图的逻辑关系",
    "看结点之间有没有连线，以及每个结点和几个结点相连。",
    box(16, 14, 188, 101, pale) + box(216, 14, 188, 101) +
    box(16, 125, 188, 101) + box(216, 125, 188, 101, ice, blue) +
    title(110, 35, "① 集合") + title(310, 35, "② 线性") +
    title(110, 146, "③ 树") + title(310, 146, "④ 图", blue) +
    `<ellipse cx="110" cy="75" rx="66" ry="28" fill="${white}" stroke="${green}"/>` +
    row([[70, 76], [103, 61], [121, 87], [151, 71]], ([x, y]) => dot(x, y, 7)) +
    row([0, 1, 2], (i) => arrow(256 + i * 40, 76, 274 + i * 40, 76)) +
    row(["1", "2", "3", "4"], (v, i) => cell(234 + i * 40, 65, 22, 22, v, pale)) +
    path("M110 167L65 203M110 167V203M110 167L155 203") +
    row([[110, 167], [65, 203], [110, 203], [155, 203]], ([x, y]) => dot(x, y, 8)) +
    path("M260 172L352 169L364 207L280 207Z M260 172L364 207 M280 207L352 169", blue) +
    row([[260, 172], [352, 169], [364, 207], [280, 207]], ([x, y]) => dot(x, y, 8, white, blue)));

  diagram("storage-seq-link", "顺序存储的连号座位与链接存储的寻宝纸条",
    "连续地址可以算号直达，分散地址要沿 next 逐个找。",
    box(16, 14, 388, 100, pale) + box(16, 126, 388, 100) +
    title(129, 38, "顺序存储 · 连号座位") +
    row([100, 104, 108], (v, i) => {
      const x = 31 + 61 * i;
      return box(x, 53, 59, 35, white, green, 5) + path(`M${x + 5} 77v6h49v-6`) + code(x + 29, 72, v);
    }) +
    arrow(310, 64, 210, 64) + code(311, 83, "100 + 2 × 4") + note(311, 100, "算号 O(1) 直达") +
    title(131, 151, "链接存储 · 寻宝纸条") +
    cell(31, 167, 65, 30, "100", cream, amber) + cell(173, 180, 65, 30, "320", cream, amber) +
    cell(322, 163, 65, 30, "208", cream, amber) +
    curve("M96 181Q135 174 173 193", 173, 193, 25, amber) +
    curve("M238 195Q280 202 322 178", 322, 178, -29, amber) +
    note(134, 171, "next") + note(281, 184, "next") + note(299, 216, "按纸条上的地址接力"));

  diagram("storage-index-hash", "姓氏目录索引与取余散列柜",
    "索引从目录找页块，散列从取余结果找柜号，同柜记录用链相连。",
    box(16, 16, 189, 208, pale) + box(215, 16, 189, 208, ice, blue) +
    title(110, 40, "索引存储 · 字典目录") + title(309, 40, "散列存储 · 储物柜", blue) +
    note(62, 65, "姓氏索引") + note(157, 65, "页块") +
    row(["陈", "李", "王"], (v, i) => {
      const y = 78 + 40 * i;
      return cell(33, y, 52, 28, v) + arrow(88, y + 14, 125, y + 14) +
        cell(129, y, 56, 28, `第 ${4 + i * 8} 页`, white);
    }) +
    code(309, 66, "12 % 5 = 22 % 5 = 2", blue) +
    row([0, 1, 2, 3, 4], (v, i) => cell(231 + i * 32, 106, 28, 31, v, i === 2 ? mint : white, blue)) +
    arrow(309, 74, 309, 101, blue) +
    curve("M309 138V154H272V170", 272, 170, 90, blue) +
    cell(251, 172, 42, 26, "12", white, blue) + arrow(294, 185, 324, 185, blue) +
    cell(328, 172, 42, 26, "22", white, blue) + note(310, 214, "同投 2 号柜，挂链串起来", blue));

  diagram("complexity-growth", "五类时间复杂度的增长趋势",
    "输入规模越大，折半查找、逐项扫描、两两配对和枚举分支的增长差异越明显。",
    arrow(41, 208, 41, 34, muted) + arrow(41, 208, 396, 208, muted) +
    note(42, 24, "操作量") + note(368, 224, "规模 n") +
    path("M42 59H300M42 106H300M42 153H300", pale, 1, "4 5") +
    path("M47 190H288", green, 2.6) +
    path("M47 190C61 171 110 161 288 158", blue, 2.6) +
    path("M47 196L288 124", green, 2.6) +
    path("M47 199Q174 196 288 82", amber, 2.6) +
    path("M47 201C158 200 243 196 264 157S279 75 288 42", red, 2.8) +
    row([
      [42, "O(2ⁿ)", "分支翻倍", red], [82, "O(n²)", "两两配对", amber],
      [124, "O(n)", "扫一遍", green], [158, "O(log n)", "折半", blue],
      [190, "O(1)", "一次直达", green]
    ], ([y, order, hint, color]) => dot(288, y, 3, color, color) +
      t(298, y + 4, order, { align: "start", color, code: true, bold: true }) +
      note(379, y + 4, hint, color)));
  // 第 2 章 · C++ 简介
  diagram("cpp-build-flow", "声明文件、实现文件和入口文件协作生成程序",
    "两个源文件各自编译，链接器再把产物合成一个可执行程序。",
    box(143, 15, 134, 45, pale) + code(210, 34, "hello.h") + note(210, 51, "接口声明菜单") +
    curve("M210 60V72H103V87", 103, 87, 90) + curve("M210 72H317V87", 317, 87, 90) +
    row([[103, "hello.cpp", "实现做法"], [317, "main.cpp", "调用入口"]], ([x, file, hint]) =>
      box(x - 70, 90, 140, 46) + code(x, 109, file) + note(x, 126, hint) +
      curve(`M${x} 136V160H${x < 210 ? 143 : 277}`, x < 210 ? 143 : 277, 160, x < 210 ? 0 : 180, blue)) +
    box(145, 146, 130, 28, ice, blue) + title(210, 165, "编译 ＋ 链接", blue) +
    arrow(210, 174, 210, 191) + box(138, 194, 144, 30, mint) + title(210, 214, "可执行程序"));

  diagram("var-ref-box", "值传递复制盒子，引用给同一盒子添加别名",
    "副本改为 9 时原值仍为 5，给引用 r 赋值则直接改写 a 所在的盒子。",
    box(16, 17, 188, 206, pale) + box(216, 17, 188, 206, ice, blue) +
    title(110, 44, "值传递 · 复印一份") + title(310, 44, "引用 & · 加个外号", blue) +
    code(64, 82, "a") + code(158, 82, "副本") +
    cell(34, 96, 60, 58, "5") + cell(128, 96, 60, 58, "9", cream, amber) +
    arrow(96, 124, 125, 124, muted, "3 3") + note(64, 174, "门牌 100") + note(158, 174, "门牌 104") +
    note(110, 201, "改副本，原盒 a 仍是 5") +
    cell(251, 66, 44, 25, "a") + cell(325, 66, 44, 25, "r", ice, blue) +
    arrow(273, 92, 293, 110) + arrow(347, 92, 327, 110, blue) +
    cell(262, 111, 96, 43, "9", mint) + note(310, 174, "同一个门牌 100") +
    note(310, 201, "r = 9，a 读到的也是 9", blue));

  diagram("cpp-stream-pipe", "输入流经过提取运算符进入变量，再送入输出流",
    "用 >> 读取整数会跳过前导空白，用 << 把变量值送到输出流。",
    path("M24 116H396", pale, 26) + path("M24 116H396", green, 1.3, "4 6") +
    box(16, 74, 99, 85, ice, blue) + title(65, 97, "键盘 / 文件", blue) +
    code(65, 130, "12  35", blue) +
    box(163, 74, 94, 85, pale) + title(210, 97, "变量盒") +
    cell(173, 107, 74, 20, "a = 12") + cell(173, 132, 74, 20, "b = 35") +
    box(305, 74, 99, 85, cream, amber) + title(354, 97, "屏幕 / 文件", amber) +
    code(354, 130, "12  35", amber) +
    arrow(116, 116, 162, 116, blue) + arrow(258, 116, 304, 116, amber) +
    code(139, 102, ">>", blue) + code(281, 102, "<<", amber) +
    path("M138 130V173H103", blue, 1) + note(103, 194, "读整数时自动跳过空格", blue) +
    path("M282 130V173H320", amber, 1) + note(320, 194, "按指定格式输出", amber));

  diagram("stack-heap-mem", "指针 p 和 q 保存相同地址，指向同一个整数", "0x400 是示意地址，8 才是对象的值。",
    title(95,26,"指针变量") + title(320,26,"动态对象") +
    cell(28,42,134,36,"p = 0x400",pale) + cell(28,108,134,36,"q = 0x400",ice,blue) +
    arrow(163,60,253,85) + arrow(163,126,253,100,blue) +
    box(255,57,130,73,mint) + code(320,80,"0x400") + title(320,111,"8"), 162);

  diagram("struct-vs-union", "结构体各字段独占一格，共用体的成员共享一格",
    "struct 的成员可以同时存值，union 的 tag 记录当前启用的成员。",
    box(16, 17, 188, 205, pale) + box(216, 17, 188, 205, cream, amber) +
    title(110, 43, "struct · 多格便当盒") + title(310, 43, "union · 共享变形盒", amber) +
    box(28, 88, 164, 79, white) +
    row(["name", "id", "salary"], (v, i) => cell(35 + 50 * i, 102, 49, 49, v, pale)) +
    note(110, 191, "三格独立，可以同时占用") +
    cell(267, 63, 86, 25, "tag: int", white, amber) + arrow(310, 88, 310, 103, amber) +
    box(235, 104, 150, 63, white, amber) + cell(247, 120, 50, 28, "int", mint) +
    note(310, 139, "或") + box(323, 120, 54, 28, "none", amber, 5, "3 3") +
    code(350, 138, "double", amber) + note(310, 191, "同一格，当前装着 int", amber));

  diagram("class-object-this", "Time 类饼干模具生成两个各自拥有 this 的对象",
    "用哪块饼干调用成员函数，this 就指向哪块饼干。",
    box(82, 15, 256, 81, pale) + title(210, 37, "饼干模具 · class Time") +
    box(95, 45, 108, 43) + box(217, 45, 108, 43) +
    dot(110, 66, 8, cream) + path("M110 55v4m0 14v4m-11-11h4m14 0h4", green, 2) +
    dot(110, 66, 3, white) + code(162, 63, "private") + note(162, 79, "内部齿轮") +
    dot(232, 66, 7, mint) + dot(232, 66, 3, pale) + code(279, 63, "public") + note(279, 79, "按钮接口") +
    curve("M210 96V113H108V132", 108, 132, 90) +
    curve("M210 113H312V132", 312, 132, 90) +
    row([[108, "t1"], [312, "t2"]], ([x, v]) =>
      box(x - 68, 136, 136, 78, cream, amber, 24) +
      dot(x - 44, 155, 3, amber, amber) + dot(x + 47, 189, 3, amber, amber) +
      dot(x - 42, 193, 3, amber, amber) + code(x, 163, v) +
      arrow(x, 192, x, 170, amber) + code(x, 205, "this", amber)));

  diagram("inherit-poly-tpl", "Point 继承、多态算薪与 Pair 模板实例化",
    "继承扩展原类型，多态让同一接口调用不同实现，模板按类型生成实例。",
    box(16, 15, 203, 210, pale) + box(229, 15, 175, 210, ice, blue) +
    title(117, 38, "继承与多态") + title(316, 38, "模板 · 同一个模具", blue) +
    cell(61, 48, 112, 26, "Point(x,y)") + arrow(117, 75, 117, 88) +
    note(161, 85, "加半径 r") + cell(51, 90, 132, 26, "Circle(x,y,r)", mint) +
    path("M32 125H203", green, 1) + code(117, 146, "earnings()") +
    curve("M117 152V161H68V173", 68, 173, 90) + curve("M117 161H167V173", 167, 173, 90) +
    box(28, 175, 80, 36) + box(127, 175, 80, 36) +
    note(68, 190, "计时员工") + note(68, 205, "时薪 × 工时") +
    note(167, 190, "固定薪员工") + note(167, 205, "按固定月薪") +
    cell(260, 56, 113, 32, "Pair<T>", white, blue) +
    curve("M316 89V107H245V191H259", 259, 191, 0, blue) +
    arrow(245, 134, 259, 134, blue) +
    cell(260, 119, 126, 31, "Pair<int>", white, blue) +
    cell(260, 176, 126, 31, "Pair<char>", white, blue) +
    note(326, 167, "换入不同的 T", blue));
  // 第 3 章 · 线性表
  diagram("seq-shift", "数组第 2 位插入时从右向左搬移，错误方向会覆盖旧值",
    "先把队尾移进空位，再逐格向左搬，最后把 X 写入第 2 位。",
    box(16, 14, 388, 101, pale) + box(16, 125, 388, 101, blush, red) +
    title(102, 35, "正确 · 从队尾右移") + title(102, 147, "错误 · 从左往右挪", red) +
    row(["A", "B", "C", "D", "空"], (v, i) =>
      cell(37 + i * 61, 70, 56, 28, v, i === 4 ? cream : white) +
      cell(37 + i * 61, 181, 56, 28, i === 2 ? "B" : v, i === 2 ? blush : white, i === 2 ? red : green)) +
    row([1, 2, 3], (i) => {
      const x = 65 + (4 - i) * 61;
      return curve(`M${x} 69Q${x + 30} 38 ${x + 61} 69`, x + 61, 69, 45) +
        note(x + 30, 48, ["①", "②", "③"][i - 1], green);
    }) +
    note(290, 34, "搬完后在第 2 位写入 X", green) +
    curve("M126 180Q157 147 187 180", 187, 180, 47, red) +
    cross(202, 194) + note(285, 168, "B 先写到第 3 位，盖掉 C", red));

  function linkNode(x, y, value, pointer = "next", fill = white, color = green) {
    return box(x, y, 76, 36, fill, color, 6) + path(`M${x + 34} ${y}v36`, color, 1) +
      code(x + 17, y + 22, value, color) + code(x + 55, y + 22, pointer, color);
  }

  diagram("singly-head-node", "带哨兵头结点的单链表",
    "空表也保留头结点，操作首项时可以统一从它的 next 开始。",
    title(210, 46, "固定旗手 · 头结点 head") +
    path("M53 95V66H76L70 72L76 78H53", green, 1.6, "", mint) +
    row([["—", "next"], ["11", "next"], ["24", "next"], ["35", "∅"]],
      ([v, next], i) => linkNode(20 + i * 101, 99, v, next, i ? white : pale) +
        (i < 3 ? arrow(97 + i * 101, 117, 120 + i * 101, 117) : "")) +
    note(58, 154, "哨兵不存数据") + note(362, 154, "链尾指向空") +
    box(83, 174, 254, 39, pale) + t(210, 198, "空表也留旗手，首项操作免特判"));

  diagram("linked-insert-compare", "p 指向 A，q 指向 X。先从 X 连到 B，再让 A 指向 X。", "",
    row(["H","A","B","C"],(v,i) => cell(15+i*112,126,50,32,v) +
      code(40+i*112,178,["H","p1","p2","p3"][i],muted)) +
    arrow(66,142,126,142) + arrow(290,142,350,142) + arrow(178,142,238,142,muted,"4 4") +
    cell(205,49,50,32,"X",mint) + code(230,99,"Q",muted) +
    title(152,26,"p") + arrow(152,32,152,124) + title(230,26,"q") + arrow(230,32,230,47) +
    curve("M256 65 Q302 66 266 124",266,124,120,blue) + title(341,83,"① X 接 B",blue) +
    curve("M165 124 Q175 74 203 65",203,65,-17) + title(80,85,"② A 接 X") +
    note(210,211,"虚线是第二步将被替换的旧连接"),226);

  diagram("dfs-example", "A 的左子树以 B 为根，最左叶子为 D", "沿虚线进入 A、B、D，等 D 的左子树返回才第一次输出。",
    path("M220 30L310 88L360 146L397 204 M120 88L174 146L223 204 M174 146L125 204") +
    path("M220 30L120 88L50 146",blue,3,"5 4") +
    row([[220,30],[120,88],[310,88],[50,146],[174,146],[360,146],[125,204],[223,204],[397,204]],
      ([x,y],i)=>dot(x,y,17,i===3?mint:white) + title(x,y+5,"ABCDEFGHI"[i])) +
    title(51,188,"先输出",blue),230);

  diagram("distance-via-d", "从 A 直达 C 长 50，经 D 到 C 长 25", "只画与本次松弛有关的三条边。虚线表示原路线。",
    arrow(64,136,356,136,muted,"5 4") + title(210,159,"50",muted) +
    arrow(61,124,191,46) + arrow(229,46,359,124) + title(106,73,"10") + title(314,73,"15") +
    row([[44,136,"A"],[210,34,"D"],[376,136,"C"]],([x,y,v])=>dot(x,y,19,pale)+title(x,y+5,v)) +
    title(210,106,"10 + 15 = 25"),180);

  function chain(x, y, values, color = green, fill = white) {
    return row(values, (value, i) =>
      cell(x + i * 47, y, 29, 26, value, fill, color) +
      (i ? arrow(x + i * 47 - 17, y + 13, x + i * 47 - 2, y + 13, color) : ""));
  }

  diagram("list-reverse", "逐个摘旧链表头并挂到新链表头完成逆置",
    "每次先用 next 备份后继，再把摘下的结点接在新链头部。",
    title(100, 28, "新链 · 头插") + title(312, 28, "旧链 · 摘头") +
    row([47, 108, 169], (y) => box(16, y, 388, 51, y === 169 ? pale : white, pale)) +
    chain(34, 62, ["A", "∅"], green, mint) + chain(237, 62, ["B", "C", "∅"], blue, ice) +
    chain(34, 123, ["B", "A", "∅"], green, mint) + chain(237, 123, ["C", "∅"], blue, ice) +
    chain(34, 184, ["C", "B", "A", "∅"], green, mint) + chain(237, 184, ["∅"], blue, ice) +
    arrow(225, 75, 137, 75) + note(181, 65, "① 摘 A", green) +
    arrow(225, 136, 165, 136) + note(195, 126, "② 摘 B", green) +
    arrow(230, 197, 211, 197) + note(217, 187, "③ 摘 C", green) +
    curve("M251 61Q273 43 298 61", 298, 61, 35, blue, 1.5, "3 3") +
    note(355, 59, "next 备份", blue) + note(350, 86, "供下轮使用", blue));

  diagram("circular-ring-list", "带哨兵的单向循环链表首尾相接",
    "从头结点出发沿箭头走一圈，再遇见头结点就停止。",
    curve("M252 36Q346 40 352 101", 352, 101, 84) +
    curve("M352 142Q343 205 246 206", 246, 206, 180) +
    curve("M174 206Q79 205 68 142", 68, 142, -100) +
    curve("M68 101Q78 40 168 36", 168, 36, -3) +
    box(171, 18, 78, 36, green) + t(210, 40, "头结点哨兵", { color: white, bold: true, size: 11 }) +
    cell(324, 103, 56, 36, "11", mint) + cell(182, 188, 56, 36, "24", mint) +
    cell(40, 103, 56, 36, "35", mint) +
    title(210, 115, "回到起点即停") + note(210, 137, "没有 nullptr 尽头"));

  diagram("doubly-linked-arrows", "双链表在 p 与 q 之间插入 x 的四根指针",
    "先让 x 记住左右邻居，再改写 p 和 q 朝向 x 的指针。",
    title(210, 26, "在 p 与 q 之间接入 x") +
    row(["p", "x", "q"], (v, i) => {
      const x = 23 + i * 132;
      return box(x, 91, 110, 52, i === 1 ? mint : white) +
        path(`M${x + 36} 91v52m38 -52v52`, green, 1) +
        note(x + 18, 120, "prior", amber) + code(x + 55, 120, v) + note(x + 92, 120, "next", blue);
    }) +
    curve("M115 91V72Q115 54 135 54H193V89", 193, 89, 90, blue) +
    curve("M247 91V72Q247 54 267 54H325V89", 325, 89, 90, blue) +
    note(157, 49, "③ p→next = x", blue) + note(289, 49, "① x→next = q", blue) +
    curve("M173 143V162Q173 181 153 181H95V146", 95, 146, -90, amber) +
    curve("M305 143V162Q305 181 285 181H227V146", 227, 146, -90, amber) +
    note(133, 201, "② x→prior = p", amber) + note(266, 201, "④ q→prior = x", amber) +
    note(210, 222, "上蓝：向右找后继　下琥珀：向左找前驱"));

  diagram("static-list-lockers", "静态链表下标组成数据链和备用链",
    "柜号是数组下标，next 写下一柜的编号，∅ 表示链尾。",
    title(210, 28, "储物柜数组 · next 存下标") +
    note(93, 60, "head = 0 · 数据链", green) +
    row([["—", "2"], ["空", "3"], ["11", "4"], ["空", "5"], ["24", "∅"], ["空", "∅"]],
      ([v, next], i) => {
        const x = 19 + i * 65;
        const used = i % 2 === 0;
        return box(x, 92, 57, 70, used ? pale : cream, used ? green : amber, 6) +
          box(x + 17, 79, 23, 20, used ? mint : white, used ? green : amber, 4) +
          code(x + 28, 93, i) + code(x + 28, 122, v) +
          path(`M${x} 132h57`, used ? green : amber, 1) + note(x + 28, 150, `next ${next}`);
      }) +
    row([47, 177], (x) => curve(`M${x} 78Q${x + 65} 42 ${x + 130} 78`, x + 130, 78, 28)) +
    row([112, 242], (x) => curve(`M${x} 163Q${x + 65} 208 ${x + 130} 163`, x + 130, 163, -34, amber, 1.8, "5 4")) +
    note(243, 218, "avail = 1 · 空柜备用链", amber));
  // 第 4 章 · 栈、队列和递归
  diagram("stack-box", "只有顶部敞口的四层栈盒，顶层数据最先取出",
    "push 和 pop 都走顶口，当前 top 指向存着 5 的第 2 层。",
    title(129, 23, "入栈 push") + title(247, 23, "出栈 pop", amber) +
    path("M114 76V204H258V76", pale, 1, "", pale) +
    path("M115 76L106 84V214L115 205Z M258 76L266 84V214L258 205Z M106 214H266L258 205H115Z",
      green, 1.2, "", green) +
    path("M114 77V203H258V77", green, 5) +
    box(125, 78, 122, 27, "none", muted, 4, "5 4") + note(186, 96, "[3] 空槽") +
    row([["[2] 顶层  5", mint], ["[1] 中层  9", white], ["[0] 底层 12", white]],
      ([v, fill], i) => cell(125, 109 + i * 31, 122, 27, v, fill)) +
    curve("M111 33Q150 32 153 70", 153, 70, 84, green, 3.4) +
    curve("M222 71Q222 37 254 34", 254, 34, -5, amber, 3.4) +
    path("M44 218V104", muted, 1.5) +
    arrow(44, 122, 103, 122) + title(69, 104, "top") +
    row([122, 153, 184], (y) => path(`M40 ${y}h8`, muted, 1.4)) +
    path("M39 218H102", muted, 1.3, "4 4") + note(79, 237, "top = -1（空盒）") +
    box(282, 105, 119, 54, pale) + title(341, 128, "后进先出") + code(341, 146, "LIFO") +
    cross(195, 225) + note(278, 239, "底部封死，不能抽取", red), 260);

  diagram("shared-stacks-tube", "两个栈从共享数组两端向中间增长",
    "两个栈顶之间还有空位就能继续入栈，相邻时才用满。",
    title(105, 40, "栈 1 · 从左往右") + title(318, 40, "栈 2 · 从右往左", blue) +
    arrow(45, 66, 174, 66) + arrow(372, 66, 289, 66, blue) +
    box(21, 94, 378, 65, pale, "none", 0) +
    path("M21 94H399M21 159H399", green, 6) +
    row(["12", "9", "5", "空", "空", "7", "4"], (v, i) => {
      const x = 24 + i * 53;
      const color = i < 3 ? green : i < 5 ? muted : blue;
      return box(x, 104, 50, 43, i < 3 ? mint : i < 5 ? white : ice,
        color, 5, i === 3 || i === 4 ? "4 4" : "") + code(x + 25, 130, v, color);
    }) +
    arrow(154, 186, 154, 151) + arrow(314, 186, 314, 151, blue) +
    code(154, 204, "top1 →") + code(314, 204, "← top2", blue) +
    note(210, 225, "撞面 top1 + 1 == top2 才满"));

  diagram("expr-stack-belt", "中缀表达式经算符栈转成后缀表达式",
    "操作数直接进入输出，读完输入后从栈顶先弹出优先级更高的乘号。",
    title(102, 38, "输入 · 中缀表达式") +
    box(26, 49, 235, 44, pale) +
    row(["a", "+", "b", "*", "c"], (v, i) =>
      cell(35 + i * 44, 56, 39, 30, v, i % 2 ? cream : white, i % 2 ? amber : green)) +
    curve("M116 94Q89 104 85 133", 85, 133, 99, amber) +
    curve("M251 94Q322 103 323 144", 323, 144, 89) + note(309, 106, "操作数直接输出", green) +
    path("M40 137V207H129V137", green, 4, "", pale) +
    cell(48, 140, 73, 27, "*", mint) + cell(48, 172, 73, 27, "+", cream, amber) +
    note(85, 226, "顶部开口的算符栈") +
    curve("M113 135Q171 109 198 167", 198, 167, 65, amber) +
    note(195, 124, "高优先级先出盒", amber) +
    box(206, 147, 193, 60, ice, blue) + title(302, 167, "输出 · 后缀表达式", blue) +
    code(302, 191, "a  b  c  *  +", blue));

  diagram("queue-fake-overflow", "顺序队列末尾顶墙而队首有空位",
    "rear 已到数组右边界，前三格虽然腾空，普通顺序队列也无法从右端入队。",
    title(131, 31, "奶茶单行道 · 顺序队列") +
    box(31, 52, 212, 27, pale, muted, 5, "4 4") + note(137, 69, "前面人走了，空出 3 格") +
    path("M34 89V94H240V89", muted, 1.4, "3 3") +
    row(["空", "空", "空", "C", "D"], (v, i) => {
      const x = 31 + i * 71;
      return box(x, 106, 67, 43, i < 3 ? "#f7faf4" : mint, i < 3 ? muted : green, 5, i < 3 ? "4 4" : "") +
        code(x + 33, 132, v) + code(x + 33, 167, `[${i}]`, muted);
    }) +
    path("M391 93V162", red, 7) +
    row([96, 109, 122, 135, 148], (y) => path(`M393 ${y + 7}l10 -7`, red, 1.4)) +
    arrow(277, 184, 277, 154) + code(277, 202, "front") +
    arrow(391, 183, 391, 165, red) + code(384, 202, "rear", red) +
    box(39, 184, 180, 30, blush, red) + title(129, 204, "假溢出 · 顶墙不让进", red));

  diagram("circular-queue-ring", "四格循环队列的留空判满与出队后回绕",
    "槽 0 有队头时拒绝写入槽 3。取出 10 后，写入 40，rear 从槽 3 绕回槽 0。",
    // 只在本节将拒入槽画成红色虚线，并让两行提示留在环心。
    '<style>#circular-queue .ring-slot.is-bad rect{stroke-dasharray:3 2}' +
    '#circular-queue .ring-note:has(tspan:nth-child(2)){font-size:9px;transform-box:fill-box;transform-origin:center;scale:.82 1}</style>' +
    row([false, true], (wrapped, i) => {
      const x = 109 + 202 * i, color = wrapped ? blue : red;
      return box(x - 95, 12, 190, 216, wrapped ? ice : pale) +
        title(x, 33, wrapped ? "② 出队后回绕" : "① 留空判满") +
        `<g transform="translate(${x} 120)">` +
        curve("M20 -55Q49 -47 55 -19", 55, -19, 78, muted, 1.2) +
        curve("M55 19Q48 49 20 55", 20, 55, 165, muted, 1.2) +
        curve("M-20 55Q-49 48 -55 19", -55, 19, -104, muted, 1.2) +
        curve("M-55 -19Q-49 -49 -20 -55", -20, -55, -15, color, 2, wrapped ? "" : "4 3") +
        row([[0, -57], [57, 0], [0, 57], [-57, 0]], ([dx, dy], slot) => {
          const value = (wrapped ? ["空", "20", "30", "40"] : ["10", "20", "30", "留空"])[slot];
          const spare = !wrapped && slot === 3, empty = wrapped && slot === 0;
          const stroke = spare ? red : empty ? blue : green;
          return box(dx - 18, dy - 16, 36, 32, spare || empty ? white : mint, stroke, 5, spare || empty ? "4 3" : "") +
            code(dx, dy, value, stroke) + note(dx, dy + 12, `[${slot}]`);
        }) +
        code(45, -54, wrapped ? "rear" : "front", wrapped ? blue : green) +
        code(wrapped ? 75 : -75, 33, wrapped ? "front" : "rear", wrapped ? green : red) +
        note(0, -8, wrapped ? "rear 回到 0" : "再写会撞上", color) +
        note(0, 9, wrapped ? "(3+1)%4 = 0" : "槽 0 的 front", color) +
        note(0, 94, wrapped ? "取出 10，40 写进槽 3" : "与空队重合，拒绝入队", color) + "</g>";
    }));

  diagram("linked-queue-ends", "链式队列头出尾进，取完最后一项要归位尾指针",
    "删除最后一个数据结点后，让 rear 和 front 都指回哨兵头。",
    code(111, 32, "front") + note(111, 49, "只从头出") +
    code(348, 32, "rear", blue) + note(348, 49, "只从尾进", blue) +
    arrow(111, 55, 68, 75) + arrow(348, 55, 348, 75, blue) +
    row(["哨兵头", "12", "9", "5"], (v, i) =>
      cell(31 + i * 94, 77, 70, 34, v, i ? white : pale) +
      (i < 3 ? arrow(103 + i * 94, 94, 123 + i * 94, 94) : "")) +
    box(18, 132, 384, 91, cream, amber) +
    title(130, 155, "最后 1 项出队后", amber) +
    code(86, 179, "front") + code(86, 204, "rear", blue) +
    arrow(113, 175, 157, 182) + arrow(113, 200, 157, 190, blue) +
    cell(161, 171, 65, 32, "哨兵头") + arrow(228, 187, 254, 187) + code(264, 191, "∅") +
    note(334, 182, "尾指针退回头结点", amber) + note(334, 201, "避免悬空野指针", amber));

  diagram("train-siding-track", "列车借单向 FIFO 辅轨按 3、1、2 出站",
    "先让 1 和 2 进辅轨，等 3 直通后，辅轨按队头顺序放行 1、2。",
    title(70, 35, "进站 1, 2, 3") + title(340, 35, "出站 3 → 1 → 2") +
    path("M24 81H396 M24 93H396 M105 87C144 87 130 177 174 177H250C294 177 280 87 318 87",
      muted, 2.2) +
    path("M107 92C136 99 122 187 174 187H250C303 187 289 98 320 92", muted, 2.2) +
    row([35, 54, 73, 91, 137, 157, 177, 197, 217, 237, 257, 277, 329, 349, 369, 389],
      (x) => path(`M${x} 77v20`, muted, 1.2)) +
    curve("M131 70H298", 298, 70, 0, green, 2.4) + title(214, 60, "3 直通") +
    curve("M111 107Q133 133 144 160", 144, 160, 66, amber) +
    curve("M279 160Q290 134 314 107", 314, 107, -48, amber) +
    title(211, 137, "单向 FIFO 辅轨", amber) +
    row([[175, "2"], [221, "1"]], ([x, v]) =>
      cell(x, 153, 34, 23, v, cream, amber) + dot(x + 8, 179, 3, ink, ink) + dot(x + 26, 179, 3, ink, ink)) +
    note(192, 204, "队尾") + note(238, 204, "队头") +
    note(210, 224, "辅轨只能由队头先放行", amber));

  diagram("recursion-sticky-stack", "阶乘调用压入便利贴栈并带结果逐层返回",
    "fact(0) 给出 1 后，从顶层开始依次算出 1、2 和 6。",
    path("M106 51V217H307V51", green, 3) +
    row([
      ["fact(0) = 1", "触底！", mint],
      ["fact(1)", "等 1×?", cream], ["fact(2)", "等 2×?", cream], ["fact(3)", "等 3×?", cream]
    ], ([call, hint, fill], i) => {
      const y = 57 + i * 39;
      return box(115, y, 183, 33, fill, i ? amber : green, 3) +
        path(`M282 ${y}v13h16`, i ? amber : green, 1, "", white) +
        code(166, y + 21, call) + note(254, y + 21, hint, i ? amber : green);
    }) +
    title(207, 29, "便利贴工作栈") +
    curve("M35 58V194", 35, 194, 90, amber, 2.5) +
    t(69, 112, "逐层压入", { color: amber }) + t(69, 132, "挂起等待", { color: amber }) +
    curve("M327 194V57", 327, 57, -90, green, 2.5) +
    note(370, 74, "逐层揭签") + note(370, 92, "带回结果") +
    row([6, 2, 1, 1], (v, i) => code(370, 115 + 24 * i, v, green)) +
    row([0, 1, 2], (i) => arrow(370, 127 + 24 * i, 370, 119 + 24 * i, green)));

  diagram("hanoi-pegs", "汉诺塔用中转柱把三个盘移到目标柱",
    "先递归移走上面两盘，再直移大盘，最后把两小盘搬回大盘上。",
    row([[76, "A 源柱"], [210, "B 中转柱"], [344, "C 目标柱"]], ([x, v]) =>
      path(`M${x} 99V197`, amber, 6) + box(x - 51, 195, 102, 9, cream, amber, 4) +
      title(x, 224, v)) +
    box(53, 133, 46, 17, ice, blue, 7) + box(39, 154, 74, 17, mint, green, 7) +
    box(25, 175, 102, 17, cream, amber, 7) +
    box(32, 126, 88, 48, "none", blue, 5, "4 3") +
    curve("M122 141C145 107 163 101 206 116", 206, 116, 19, blue) +
    note(142, 96, "① 打包移到 B", blue) +
    curve("M126 183C187 154 275 154 339 183", 339, 183, 25, green, 2.6) +
    note(234, 151, "② 大盘直接去 C", green) +
    curve("M214 94Q277 26 343 94", 343, 94, 46, amber) +
    note(277, 46, "③ 把 B 上盘搬回 C", amber));

  diagram("fib-overlap-tree", "斐波那契递归树的重复子问题与滚动计算",
    "递归树重复展开 Fib(2) 和 Fib(1)，滚动计算只需保留前两项。",
    box(16, 15, 206, 210, white, red) + box(231, 15, 173, 210, pale) +
    title(119, 38, "递归展开树", red) + title(317, 38, "滚动接力") +
    path("M119 76L63 94M119 76L171 94M63 116L42 141M63 116L87 141M171 116L146 141M171 116L193 141M42 163L34 184M42 163L80 184",
      muted, 1.3) +
    cell(88, 54, 62, 22, "Fib(4)") + cell(34, 94, 58, 22, "Fib(3)") +
    cell(142, 94, 58, 22, "Fib(2)", blush, red) +
    row([[20, "2"], [65, "1"], [124, "1"], [171, "0"], [12, "1"], [58, "0"]],
      ([x, v], i) => {
        const y = i < 4 ? 141 : 184;
        const color = v === "0" ? green : red;
        return box(x + (i >= 4 ? 8 : 0), y, 44, 21, v === "0" ? white : blush, color, 4) +
          t(x + (i >= 4 ? 30 : 22), y + 14, `Fib(${v})`, { code: true, color, size: 11 });
      }) +
    note(151, 215, "红框：重复傻算！", red) +
    note(317, 80, "前两数相加，接出下一项") +
    row([0, 1, 1, 2, 3], (v, i) =>
      cell(239 + i * 32, 105, 19, 28, v, i >= 3 ? mint : white) +
      (i < 4 ? arrow(259 + i * 32, 119, 270 + i * 32, 119) : "")) +
    path("M306 141v7h49v-7", green, 1.4) + note(330, 166, "1 + 2 接出 3", green) +
    note(317, 188, "只记前两数") + title(317, 209, "一遍算完 O(n)"));
  diagram("seqlist-memory-layout", "顺序表的栈区对象与堆区数组",
    "栈区对象记录首地址、表长和容量。堆区的 8 个槽位连续存放，当前使用前 4 格。",
    box(16, 14, 388, 87, ice, blue) +
    title(210, 38, "栈区对象控制块", blue) +
    cell(29, 53, 76, 32, "elems", white, blue) +
    cell(117, 53, 111, 32, "length = 4", white, blue) +
    cell(240, 53, 151, 32, "maxLength = 8", white, blue) +
    box(16, 115, 388, 111, pale) +
    title(224, 142, "堆区 · new ElemType[8] 连续数组") +
    curve("M67 85V104H49V158", 49, 158, 90, blue) +
    row([11, 13, 19, 27, null, null, null, null], (value, i) => {
      const x = 27 + i * 46;
      return (value === null ? box(x, 160, 44, 33, "#f3f4f3", muted, 4, "4 3") :
        cell(x, 160, 44, 33, value, mint)) + note(x + 22, 211, i);
    }));

  diagram("seqlist-deep-copy", "顺序表的浅拷贝与深拷贝",
    "浅拷贝让两个指针共用一块堆数组，析构时会重复释放。深拷贝为副本另行分配空间并复制元素。",
    box(12, 16, 192, 208, blush, red) + box(216, 16, 192, 208, pale) +
    title(108, 41, "浅拷贝翻车", red) + title(312, 41, "深拷贝独立") +
    row(["sa.elems", "sb.elems"], (label, i) => {
      const x = 24 + i * 88;
      return cell(x, 57, 80, 30, label, white, red) +
        arrow(x + 40, 87, 94 + i * 28, 126, red);
    }) +
    row([11, 13, 19], (value, i) => cell(57 + i * 34, 129, 34, 28, value, white, red)) +
    note(108, 177, "同一块堆数组", red) +
    cross(28, 201) + note(116, 205, "共用内存 · 改一变二 · 析构崩两次", red) +
    row(["sa.elems", "sb.elems"], (label, i) => {
      const x = 228 + i * 88;
      return cell(x, 57, 80, 30, label) +
        arrow(x + 40, 87, x + 40, 126) + code(x + 65, 110, "new[]", green) +
        row([11, 13, 19], (value, j) => cell(x + 1 + j * 26, 129, 26, 28, value, mint));
    }) +
    note(312, 177, "两块独立的堆数组") +
    title(312, 205, "各自安家 · 互不干扰"));

  diagram("seqlist-status-guard", "顺序表的边界门卫",
    "先检查逻辑位序，再检查插入容量等操作条件。取值成功时，GetElem 通过引用参数 e 写回元素。",
    title(210, 23, "GetElem / SetElem / InsertElem") +
    box(12, 94, 78, 54, ice, blue) +
    note(51, 113, "逻辑位序", blue) + code(51, 135, "i", blue) +
    arrow(90, 121, 105, 121, blue) +
    box(106, 79, 131, 84, cream, amber) +
    title(171.5, 100, "边界门卫", amber) +
    note(171.5, 119, "读写：1 ≤ i ≤ length") +
    note(171.5, 136, "插入：1 ≤ i ≤ length + 1") +
    note(171.5, 153, "插入还需有空槽") +
    curve("M237 104H250V78H265", 265, 78, 0, red) +
    curve("M237 139H250V165H265", 265, 165, 0, green) +
    box(267, 35, 141, 86, blush, red) +
    title(337.5, 54, "拦截 · 数据不变", red) +
    row(["RANGE_ERROR", "NOT_PRESENT", "OVER_FLOW"], (value, i) => code(337.5, 73 + i * 17, value, red)) +
    box(267, 128, 141, 101, pale) +
    title(337.5, 148, "放行") +
    code(337.5, 167, "elems[i-1]") +
    note(337.5, 183, "读写元素 · 取值经 e 带回") +
    code(337.5, 201, "SUCCESS", green) + code(337.5, 218, "ENTRY_FOUND", green));
})();
