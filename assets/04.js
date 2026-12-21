(function(D) {
  "use strict";
  const {lesson:L,ascii,list,int,pick,trace,row,table,facts,require:check}=D;
  const stack='栈', expression='表达式的应用', queue='队列', recursion='递归';
  const seqField=(preset)=>ascii('ops','操作序列',preset,150);
  const opHint='操作以空格分隔。+7 表示加入 7，- 表示取出，? 表示查看，! 表示清空。';
  function parseOps(ops,shared=false){
    return D.words(ops,24,12).map(s=>{
      const match=s.match(shared?/^([LR]):(\+[+-]?\d{1,5}|[-?!])$/:/^()(\+[+-]?\d{1,5}|[-?!])$/);
      check(match,shared?'双栈操作格式为 L:+7、R:-、L:? 或 R:!。':opHint);
      const [,side,op]=match;
      return {side,op,value:op.startsWith('+')?Number(op.slice(1)):null};
    });
  }

  const sequential=L('array-stack',stack,'栈的基本操作与顺序栈','4–22、53',{
    diagram: "stack-box",
    caption: "看图里封住的底和四周，再看 push 和 pop 的箭头都经过顶口。",
    problem: "A 到 F 依次入栈，再弹出三次，栈顶是谁？",
    points: ["六个槽从下标 0 编到 5。F 入栈后 top=5，依次弹出 F、E、D，top 退到 2，栈顶是 C。",
      "只能从栈顶进出，所以最后放入的最先出来。top 指向已有元素，空栈用 −1 表示，满栈时不能再递增。"],
    detailTitle: "按下标回放六次进栈",
    intuition: {mapping: [["叠碗、书堆最上层","栈顶 top"],["窄死胡同的唯一出口、课件中的弹匣","同一端进出，后进先出（LIFO）"],["最早放入的 A","栈底 elems[0]"]],
      boundary: "普通线性表允许在合法位置插删。栈只开放一端，不能抽走中间的 B。"},
    formal: {formulas: [
      {expr: "length = top + 1", purpose: "用一个下标求有效元素个数。",
       symbols: "top 是最后一个有效下标，maxSize 是容量。", why: "闭区间 [0, top] 有 top − 0 + 1 项。向前退到 −1 时正好为 0，最后可写位置为 maxSize − 1。",
       example: "六格全满时 top = 5，长度 6。弹出 F 后 top = 4，长度 5。"}
    ], table: {"headers":["结构","插入","删除"],"rows":[["一般线性表","任意合法位置","任意已有位置"],["栈","仅栈顶 Push","仅栈顶 Pop"]]}},
    walkthrough: ["图 4-2 从空栈开始，top = −1。压 A 后为 0，依次压 B、C、D、E、F 得 (A, B, C, D, E, F)。再压会发生上溢。","先取 F 再退到 E，接着弹 E、D，留下 A、B、C。清空后再读顶或弹出就是下溢。"],
    codeGuide: {vars: [["elems","连续的 maxSize 个槽"],["top","有效区右端，空时不允许解引用"]],
      decisions: "入栈先 ++top 再写，否则第一次就写到 −1。出栈先取值再 top--，否则会跳过 F。查看只读，清空只复位。"},
    summary: {
      core: "只在栈顶增删，基本操作 O(1)。",
      relation: "栈对线性表的操作位置作了限制。",
      whenToUse: "深度上界明确时可预留数组。",
      whenNot: "深度波动大时固定空间可能浪费。",
      pitfalls: "top = 0 已有一个元素。",
      examFocus: "按操作序列写出 top 和有效区。",
      realWorld: "编辑器用栈保存最近的撤销记录。",
      table: {"headers":["第 53 页","顺序栈","链栈"],"rows":[["存储","连续，预设容量","按需分配，每结点另存 next"],["上溢","满后无法再压入","无固定上限，仍可能分配失败"],["清空","复位下标 O(1)","逐个释放 O(n)"]]}
    }
  },String.raw`
template<class ElemType>
struct Stack {
  vector<ElemType> elems;
  int top = -1; // 空栈没有有效下标 // @start
  explicit Stack(int maxSize): elems(maxSize) {}
  int size() const { return top + 1; }
  bool push(ElemType e) {
    if (top == int(elems.size()) - 1) return false; // 防止上溢 // @full
    elems[++top] = e; // 先定位空槽 // @push
    return true;
  }
  ElemType peek() const {
    if (top == -1) throw underflow_error("empty"); // @empty
    return elems[top]; // 只读 // @peek
  }
  ElemType pop() {
    ElemType e = peek(); // 先检查并读取旧顶 // @pop
    top--; // 再缩短有效区 // @pop
    return e;
  }
  void clear() { top = -1; } // 保留数组 // @clear
};
`,[int('cap','栈容量',6,0,10),seqField('+A +B +C +D +E +F - - -')],({cap,ops})=>{
    const opsList=D.words(ops,24,12).map(op=>/^\+[A-Za-z]$/.test(op)
      ? {op,value:op[1]} : parseOps(op)[0]);
    const t=trace(),slots=Array(cap).fill(null);
    let top=-1;
    const show=(mark,note)=>t(mark,note,row('有效元素（底 → 顶）',slots.map((x,i)=>i<=top?x:null),top,top<0?{}:{[top]:'top'}),
      facts('', ['top',top],['长度',top+1],['容量',cap]));
    show('start','top = −1，栈为空。');
    for(const {op,value} of opsList){
      if(value!==null){
        if(top+1===cap)show('full','上溢，栈满，拒绝加入 '+value+'。');
        else{slots[++top]=value;show('push','先增加 top，再在该位置写入 '+value+'。');}
      }else if(op==='!'){top=-1;show('clear','top 重置为 −1，旧数据槽可复用。');}
      else if(top<0)show('empty','下溢，空栈无法读或弹出。');
      else if(op==='?')show('peek','栈顶为 '+slots[top]+'，top 不变。');
      else{
        if(!t.frames.some(f=>f.quiz))t.ask({type:'input',prompt:'下一步弹出 '+slots[top]+'，新的 top 是多少？',answer:String(top-1),derive:'取出旧顶，再把下标减一。'});
        const x=slots[top--];show('pop','读出 '+x+'，top 减 1。');
      }
    }
    if(!opsList.length)show('start','没有操作，保持初始状态。');
    return t.frames;
  },opHint+' 也可以用 +A 压入单个字母。', {exercises: [
    {"type":"input","prompt":"六格栈压入 A 到 F，再弹出 F、E、D，top 是多少？","answer":"2","derive":"剩 A、B、C 三项，下标为 0、1、2。"}
  ]});

  const shared=L('shared-stacks',stack,'两个栈共享一个数组','23–25',{
    diagram: "shared-stacks-tube",
    caption: "沿两端的箭头看两摞书往中间长，再数两个栈顶之间还有几格。",
    problem: "五格共用，左栈压入 7、9，右栈压入 2、3，最后一格归谁？",
    points: ["左顶在 1，右顶在 3，中间只剩下标 2。右栈先压入 4，占用该格。此时左栈再压 8 就失败。",
      "两端相向增长。判断有无空位看两个栈顶之间的距离；任一侧弹出一项，两侧就都能申请腾出的格子。"],
    detailTitle: "逐步计算共享空位",
    intuition: {mapping: [["图 4.5 左端外侧","top1 从 −1 向右增"],["右端外侧","top2 从 m 向左减"],["中间空位","两边按需取用"]],
      boundary: "−1 和 m 是空栈标志。实际栈底分别在 0 和 m−1。互补能降低单侧早满的概率，总容量仍为 m。"},
    formal: {formulas: [
      {expr: "top1 == -1；top2 == m", purpose: "分别判断两侧是否为空。",
       symbols: "m 是数组长度，两指针都记录本侧最后写入的位置。", why: "左长 top1+1，右长 m−top2。各自令长度为零就得到两个哨兵。",
       example: "m=5 时 (−1,3) 表示左空，右有两项。"},
      {expr: "top1 + 1 == top2", purpose: "判断任一侧还能否压入。",
       symbols: "未用区从 top1+1 到 top2−1。", why: "空位数 top2−top1−1 为零时两顶相邻。等到 top1 == top2 就已共用同一格，发生覆盖。",
       example: "(1,3) 还剩下标 2。右栈再压入后为 (1,2)，恰满。"}
    ]},
    walkthrough: ["五格中 L 压 7、9，R 压 2、3。此时只有中央一格，两边都能申请。","R 压 4 后拒绝 L 压 8。L 弹 9 让出下标 1，R 的栈顶仍为 4。"],
    codeGuide: {vars: [["left / right","对应 top1 / top2"],["fromLeft","选择本次操作的一侧"]],
      decisions: "先检查全局空位再向内移动。弹出只查本侧是否为空，读后向外退。"},
    summary: {
      core: "两栈共享连续的空闲区。",
      relation: "两段长度相加再加空位数恒为 m。",
      whenToUse: "两个栈的高峰错开。",
      whenNot: "两个栈同时需要超过总容量时仍会上溢。",
      pitfalls: "一侧空也可能全局满。",
      examFocus: "给定两顶下标求剩余容量。",
      realWorld: "固定内存池中共用两组临时记录。"
    }
  },String.raw`
struct Shared {
  vector<int> a;
  int left=-1,right;
  explicit Shared(int capacity):a(capacity),right(capacity) {} // @start
  bool push(bool fromLeft,int x) {
    if(left+1==right) return false; // 相邻时绝不能再写 // @full
    if(fromLeft) a[++left]=x; // 左顶向右 // @push
    else a[--right]=x; // 右顶向左 // @push
    return true;
  }
  int peek(bool fromLeft) {
    if(fromLeft ? left<0 : right==int(a.size())) throw underflow_error("empty"); // @empty
    return a[fromLeft?left:right]; // @peek
  }
  int pop(bool fromLeft) {
    int x=peek(fromLeft);
    if(fromLeft) --left; else ++right; // @pop
    return x;
  }
  void clear(bool fromLeft) { if(fromLeft) left=-1; else right=a.size(); } // @clear
};
`,[int('cap','共享容量',5,0,10),seqField('L:+7 L:+9 R:+2 R:+3 R:+4 L:+8 L:- R:?')],({cap,ops})=>{
    const parsed=parseOps(ops,true),t=trace(),a=Array(cap).fill(null);
    let l=-1,r=cap;
    const show=(mark,note)=>t(mark,note,row('L → 共享空位 ← R',a.map((x,i)=>i<=l||i>=r?x:null),[l,r],{[l]:'top1',[r]:'top2'}),facts('', ['top1',l],['top2',r],['中间空位',r-l-1]));
    show('start','两个栈顶分别在数组外侧。');
    for(const {side,op,value} of parsed){
      const left=side==='L',top=left?l:r;
      if(value!==null){
        if(l+1===r)show('full','两个栈顶相邻，无法再入栈。');
        else{
          if(r-l===2&&!t.frames.some(f=>f.quiz))t.ask({type:'input',prompt:side+' 再压入一项后还剩几格？',answer:'0',derive:'两顶之间只剩一格，写入后两顶相邻。'});
          a[left?++l:--r]=value;
          show('push',side+(left?' 向右 →':' 向左 ←')+' 写入 '+value+(l+1===r?'，两顶相邻，恰好用满。':'。'));
        }
      }else if(op==='!'){if(left)l=-1;else r=cap;show('clear',side+' 栈归空。');}
      else if(left?l<0:r===cap)show('empty',side+' 栈为空。');
      else if(op==='?')show('peek',side+' 栈顶值 '+a[top]+'。');
      else{if(left)--l;else++r;show('pop',side+' 栈弹出 '+a[top]+'，栈顶向外退一格。');}
    }
    if(!parsed.length)show('start','没有操作。');
    return t.frames;
  },'用 L:+7 或 R:+3 入栈，用 L:- 出栈，也可使用 ? 查看、! 清空。', {exercises: [
    {"type":"input","prompt":"m=8，top1=2，top2=6，还能成功压入几项？","answer":"3","derive":"下标 3、4、5 尚未使用。"}
  ]});

  function stackNodes(nodes,p,active=topId(nodes)){
    const detached=p&&p!==nodes[0];
    const items=nodes.map(({id,value},i)=>({id,addr:id,data:value,nextLabel:nodes[i+1]?.id??'nullptr',
      active:id===active,pointers:nodes[i]===p?['p']:[]}));
    const options={headLabel:'top'};
    if(detached){
      options.links=items.map((_,i)=>({from:i,to:i+1<items.length?i+1:'tail'}));
      options.links.push({from:p.id,to:nodes[0]?.id??'tail'});
      items.push({id:p.id,addr:p.id,data:p.value,nextLabel:topId(nodes),detached:true,pointers:['p'],active:true});
    }
    return D.nodes('链栈（栈顶 → 栈底）',items,options);
  }

  const linkStack=L('linked-stack',stack,'链栈的栈顶与结点释放','26–38',{
    diagram: "stack-box",
    caption: "把图中的顶口当成单链表的头，想象每一层靠一根 next 接到下一层。",
    problem: "链栈顶是 8，压入 4 时怎样保住下面的 8 和 1？",
    points: ["新建值为 4 的结点 p，让 p 的 next 先指向 8，再把 top 移到 p。沿链读到 4 → 8 → 1。",
      "出栈时反过来，先保存旧顶，让 top 接住后继，再释放旧顶。只查看栈顶时不改任何链接。"],
    detailTitle: "清空后再出栈会怎样",
    intuition: {mapping: [["最上面的卡片","top 直接指向首个数据结点"],["卡片上的内容和下一张地址","[data | next]"],["底层再无下一张","next = nullptr"]],
      boundary: "不带头结点。即使记下尾指针，删除尾结点仍须从头找前驱，最坏 O(n)。"},
    formal: {formulas: [
      {expr: "top == nullptr", purpose: "判断能否访问 data。",
       symbols: "top 保存首地址，next 指向较早入栈的结点。", why: "没有占位结点，首地址为空就没有数据；非空时沿 next 能走到栈底。",
       example: "仅剩 1 时 top 非空，但 top->next 为空。弹出后 top 才为空。"}
    ]},
    walkthrough: ["压 1 后压 8。先让新结点 p 的 next 指向 1，此时 top 仍指 1。再执行 top = p，8 才成为栈顶。","弹 8 时 p 保存旧顶，e 取得 8，top 沿 next 回到 1。此时旧顶已脱链，最后 delete p。"],
    codeGuide: {vars: [["p","临时保存新结点或待释放的旧顶"],["e","把数据带出结点"]],
      decisions: "先连再换，避免丢掉旧链。先移再删，避免读取已释放的 next。"},
    summary: {
      core: "头插、头删、取顶均为 O(1)。",
      relation: "与顺序栈遵守同一 LIFO 规则。",
      whenToUse: "深度事先未知。",
      whenNot: "内存紧张且元素很小时，指针开销占比高。",
      pitfalls: "仅将 top 置空会丢失释放路径。",
      examFocus: "画出改指针前后 p 与 top 的指向。",
      realWorld: "按需维护嵌套任务的返回位置。"
    }
  },String.raw`
struct LinkStack {
  struct Node {
    int data;
    Node *next;
    Node(int x, Node *link): data(x), next(link) {}
  };
  Node *top = nullptr; // 无头结点 // @start
  void push(int item) {
    Node *p = new Node(item, top); // 先保存旧链入口 // @new
    top = p; // 再换栈顶 // @push
  }
  int peek() const {
    if (!top) throw underflow_error("empty"); // @empty
    return top->data; // @peek
  }
  int pop() {
    if (!top) throw underflow_error("empty"); // @empty
    Node *p = top; // 留下释放地址 // @save
    int e = top->data; // @save
    top = top->next; // 仍可读取旧顶 // @pop
    delete p; // 只释放旧顶 // @free
    return e;
  }
  void clear() { while (top) pop(); } // @clear
  ~LinkStack() { clear(); }
};
`,[seqField('+1 +8 +4 ? - +6 - ! -')],({ops})=>{
    const parsed=parseOps(ops),a=[],t=trace();
    let next=0;
    const show=(mark,note,p)=>t(mark,note,stackNodes(a,p),
      facts('', ['top',topId(a)],['p',p?.id??'—'],['长度',a.length]));
    show('start','top = nullptr。');
    function pop(){
      const old=a[0];
      show('save','p 保存旧顶，e 取出 '+old.value+'。',old);
      if(!t.frames.some(f=>f.quiz))t.ask({type:'input',prompt:'top 后移后，哪个结点应被释放？填写结点编号。',answer:old.id,derive:'p 仍指向旧顶 '+old.id+'，新顶必须保留。'});
      a.shift();
      show('pop','top 已后移，p 指向的旧顶仍在内存中。',old);
      show('free','释放旧栈顶 '+old.id+'。');
    }
    for(const {op,value} of parsed){
      if(value!==null){const n={id:'N'+(++next),value};show('new','新结点 next 指向旧 top。',n);a.unshift(n);show('push','top 指向新结点。');}
      else if(op==='!'){while(a.length)pop();show('clear','链栈已清空。');}
      else if(!a.length)show('empty','空栈，操作失败。');
      else if(op==='?')show('peek','读取 top->data = '+a[0].value+'。');
      else pop();
    }
    if(!parsed.length)show('start','没有操作。');
    return t.frames;
  },opHint, {exercises: [
    {"type":"input","prompt":"栈顶到底是 8、1，执行 p = top 和 top = top->next 后，p->data 是几？","answer":"8","derive":"p 仍指旧顶，直到 delete p 前它仍可读。"}
  ]});

  const postfix=L('postfix',expression,'用栈计算后缀表达式','39–43',{
    diagram: "expr-stack-belt",
    caption: "沿图的传送带方向读标记，这一节把后缀式送进来，并用小盒暂存数字。",
    problem: "读到 32 26 −，先弹出 26，为什么算的是 32−26？",
    points: ["先弹出的 26 是右操作数，后弹出的 32 才是左操作数。把差 6 压回，遇到 5 和乘号得到 30。",
      "再算 28÷4 得 7，最后 30+7=37。每个二元运算都要有两个数可弹，结束时必须恰好剩一个结果。"],
    detailTitle: "按栈深检查表达式是否合法",
    intuition: {mapping: [["写完的子式","操作数栈中的一个值"],["先写左式，再写右式","左值在下，右值在顶"],["算符到来","把最近两个结果合为一个"]],
      boundary: "这里只计算二元后缀式。括号和优先级已编码在排列中，32 要整体读取，不能拆成 3、2。"},
    formal: {formulas: [
      {expr: "first op second", purpose: "确定算符左右两侧。",
       symbols: "first 是左值，second 是右值，op 是当前算符。", why: "右子式最后完成，结果最后压栈，所以先弹 second，再弹 first。加、乘会掩盖颠倒错误，减、除、乘方会暴露它。",
       example: "32 26 - 得 6，反过来得 −6。2 3 ^ 算 2³ = 8，反过来是 9。"},
      {expr: "栈深 = 已读数字数 − 已处理二元算符数", purpose: "检查缺项或多项。",
       symbols: "每个数字贡献一个值。", why: "一次运算弹二压一，净少一项。运算前至少两项，结束只能剩一项。",
       example: "32 26 - 5 * 28 4 / + 有五个数、四个算符，最终深度为 1。"}
    ]},
    walkthrough: ["从左向右扫 32 26 - 5 * 28 4 / +。减号先弹 26，再弹 32，压回 6。乘 5 后栈中只剩 30。","读到 / 时栈底到顶为 30、28、4。先取 4 作除数，再取 28 作被除数。30 留在栈底，压回 7 后再相加得 37。"],
    codeGuide: {vars: [["opnd","尚未被上层算式使用的值"],["second / first","按弹出顺序接收右值、左值"],["#","结束扫描，检查唯一结果"]],
      decisions: "每次 Pop 都检查 UNDER_FLOW。除法先检查 second 非零。^ 按幂计算，C++ 应调用 pow。"},
    summary: {
      core: "一遍扫描，时间 O(n)，最坏辅助空间 O(n)。",
      relation: "中缀转换把优先级决定提前做好。",
      whenToUse: "已有后缀指令流。",
      whenNot: "含括号的中缀输入须先解析。",
      pitfalls: "一次弹空和结束时剩多个值分别提示缺操作数和缺算符。",
      examFocus: "逐符号写栈，特别标明减法和除法顺序。",
      realWorld: "栈式虚拟机从栈顶取参数并压回结果。"
    }
  },String.raw`
// GetChar 跳过空白，Operate 按算符计算，乘方用 pow。
double PostfixExpressionCalculation() {
  LinkStack<double> opnd; // 保存子式结果 // @start
  double operand, first, second;
  for (char ch = GetChar(); ch != '#'; ch = GetChar()) {
    if (isdigit(ch) || ch == '.') {
      cin.putback(ch); // 退回首字符，整体读取多位数
      cin >> operand;
      opnd.Push(operand); // @push
    } else {
      if (!IsOperator(ch) || ch == '(' || ch == ')')
        throw Error("非法算符"); // @scan
      if (opnd.Pop(second) == UNDER_FLOW) throw Error("缺少右值"); // @right
      if (opnd.Pop(first) == UNDER_FLOW) throw Error("缺少左值"); // @pop
      if (ch == '/' && second == 0) throw Error("除数为零");
      opnd.Push(Operate(first, ch, second)); // 左在前，右在后 // @apply
    }
  }
  if (opnd.Pop(operand) == UNDER_FLOW) throw Error("缺少操作数");
  if (!opnd.IsEmpty()) throw Error("缺少操作符");
  return operand; // @done
}
`,[ascii('input','后缀表达式','32 26 - 5 * 28 4 / +',110)],({input})=>{
    const t=trace(),tokens=D.words(input.trim().replace(/#$/,''),30,13),s=[];
    const show=(mark,note,i,first,second,calc)=>t(mark,note,row('扫描',[...tokens,'#'],i),
      row('操作数栈（右端为顶）',s,s.length-1),
      facts('本步',['当前',tokens[i]??'#'],['first 左',first??'—'],['second 右',second??'—'],['计算',calc??'—']));
    show('start','从左向右读取完整的数或算符。',0);
    tokens.forEach((op,i)=>{
      if(/^[+-]?(?:\d+\.?\d*|\.\d+)$/.test(op)){
        s.push(Number(op));show('push','压入 '+op+'。',i);return;
      }
      check(/^[+*/^-]$/.test(op),'第 '+(i+1)+' 项不是数或合法二元算符。');
      check(s.length>=2,'算符 '+op+' 缺少操作数。');
      show('scan','读到 '+op+'，先确定左右操作数。',i);
      if('-/^'.includes(op)&&!t.frames.some(f=>f.quiz))
        t.ask({type:'input',prompt:'先弹出的右操作数 second 是多少？',answer:String(s.at(-1)),derive:'右子式最后完成，其值位于栈顶。'});
      const second=s.pop();
      show('right','先弹出右值，左值现在位于栈顶。',i,undefined,second);
      const first=s.pop(),expr=first+' '+op+' '+second;
      show('pop','再弹出左值，按原顺序计算。',i,first,second,expr);
      check(op!=='/'||second!==0,'除数不能为 0。');
      const v={'+':()=>first+second,'-':()=>first-second,'*':()=>first*second,'/':()=>first/second,'^':()=>first**second}[op]();
      check(Number.isFinite(v),'结果不是有限实数。');
      s.push(v);show('apply','将子式的结果压回栈顶。',i,first,second,expr+' = '+v);
    });
    check(s.length===1,s.length?'缺少操作符，栈中还有多个值。':'缺少操作数。');
    const result=s.pop();
    show('done','取出唯一结果 '+result+'，确认栈空。',tokens.length,undefined,undefined,result);
    return t.frames;
  },'以空格分隔数字和算符，末尾可省略 #。演示也接受带符号的数。', {exercises: [
    {"type":"input","prompt":"手推 20 8 - 6 3 / /，最终值是多少？","answer":"6","derive":"20−8 得 12，6÷3 得 2。最后先弹 2 再弹 12，算 12÷2。"}
  ]});

  const infix=L('infix-postfix',expression,'中缀式转换为后缀式','44–52',{
    diagram: "expr-stack-belt",
    caption: "顺着图的传送带看 a、b、c 直接出站，再看算符栈先放行乘号。",
    problem: "(32−26)×5+28÷4 中，加号出现时为什么先输出乘号？",
    points: ["数字直接输出。遇右括号先输出减号并去掉括号，读到加号时，栈顶乘号优先级更高，先输出它。",
      "除号比加号优先，留到读完 4 再弹。最终得到 `32 26 - 5 * 28 4 / +`。遇到同级运算还要看结合方向。"],
    detailTitle: "逐个比较栈顶与当前符号",
    intuition: {mapping: [["已读完的数或变量","直接写入后缀序列"],["还在等右式的算符","暂存于 optr，右端为顶"],["括号内的小算式","左括号隔开外层，右括号触发结算"]],
      boundary: "只处理二元运算。# 既是栈底哨兵，也是输入结束符。括号和 # 均不写入输出。"},
    formal: {formulas: [
      {expr: "OperPrior(op1, op2)", purpose: "按表 4-3 决定出栈还是继续读。",
       symbols: "行 op1 是栈顶，列 op2 是当前扫描符。", why: ">（2）弹出并输出，保留 op2 重比。<（1）压入并前进。=（0）消括号，# 对 #（3）结束，×（−1）表示不匹配。",
       example: "* 遇 +，先输出 *；新顶 # 遇同一个 +，再压 +。"},
      {expr: "+ > +，− > +，^ < ^", purpose: "同级时按结合方向确定先后。",
       symbols: "这里的 > 表示左边先算，< 表示右边先等入栈。", why: "加减、乘除左结合，先完成左子式。幂右结合，新 ^ 要先入后出。",
       example: "8−3+2 应算 (8−3)+2，输出 8 3 - 2 +。2^3^4 输出 2 3 4 ^ ^。"},
      {expr: "* < (，( < +，( = )", purpose: "把结算限制在括号内部。",
       symbols: "外来的 ( 开启新层，栈内 ( 标记本层底部。", why: "外来左括号优先入栈；入栈后它的优先级低，让内部算符进栈。遇 ) 先输出内部算符，再消去配对括号。",
       example: "a*(b+c) 扫到 ) 先输出 +，消掉 ( 后仍保留 *。"}
    ], table: {"headers":["op1 ↓ / op2 →","+","-","*","/","^","(",")","#"],"rows":[["+",">",">","<","<","<","<",">",">"],["-",">",">","<","<","<","<",">",">"],["*",">",">",">",">","<","<",">",">"],["/",">",">",">",">","<","<",">",">"],["^",">",">",">",">","<","<",">",">"],["(","<","<","<","<","<","<","=","×"],[")",">",">",">",">",">","×",">",">"],["#","<","<","<","<","<","<","×","="]]}},
    walkthrough: ["(32-26)*5+28/4 遇 ) 输出 -，消括号。读到 + 时先弹 *，前段输出为 32 26 - 5 *。","28 直接输出，/ 优先于 + 而入栈。读完 4，# 依次迫使 / 和 + 出栈，得到 32 26 - 5 * 28 4 / +。","作业 e+a/(b+c) 扫到 ) 前，栈底到顶为 # + / ( +，输出 e a b c。先处理最里面的 +，再考虑除法和外层加法。"],
    codeGuide: {vars: [["optr","只暂存算符、左括号和 #"],["op1 / op2","每次弹出后重新取顶，扫描符不变"],["operandCount","已输出部分能归约出的值数"]],
      decisions: "用期待操作数的状态检查相邻标记，再查表。每输出一个二元算符净少一个值，结束应为 1。"},
    summary: {
      core: "每个算符至多入栈和出栈各一次，时间和最坏辅助空间均为 O(n)。",
      relation: "后缀求值栈存数，这里存等待输出的算符。",
      whenToUse: "按固定优先级转换算式。",
      whenNot: "一元负号和函数参数需要额外语法规则。",
      pitfalls: "> 后不能跳过扫描符，= 时不能输出括号。",
      examFocus: "逐行记扫描符、比较关系、栈和输出。",
      realWorld: "表达式解析器可先生成后缀指令再重复求值。"
    }
  },String.raw`
// 按表 4-3 查行、列。输入已分词并检查二元语法，末尾有 #。
int OperPrior(char op1, char op2) {
  if (op1 == '#') return op2 == '#' ? 3 : op2 == ')' ? -1 : 1;
  if (op1 == '(') return op2 == ')' ? 0 : op2 == '#' ? -1 : 1;
  if (op1 == ')') return op2 == '(' ? -1 : 2;
  if (op1 == '+' || op1 == '-')
    return (op2 == '+' || op2 == '-' || op2 == ')' || op2 == '#') ? 2 : 1;
  return (op2 == '^' || op2 == '(') ? 1 : 2; // 乘方右结合
}
void InfixInToPostfix(const vector<string>& tokens) {
  LinkStack<char> optr;
  optr.Push('#'); // 栈底始终有可比较的符号 // @start
  int operandCount = 0;
  for (const auto &token : tokens) {
    if (IsOperand(token)) {
      cout << token << " "; ++operandCount; // 操作数直接输出 // @operand
      continue;
    }
    char op1, op2 = token[0];
    optr.Top(op1);
    while (OperPrior(op1, op2) == 2) { // 不读新符号 // @compare
      if (operandCount < 2) throw Error("缺少操作数");
      optr.Pop(op1); cout << op1 << " "; // 包括 # 触发的清栈 // @pop,drain
      --operandCount; // 两值合一
      optr.Top(op1); // 取新顶，与同一 op2 重比
    }
    switch (OperPrior(op1, op2)) {
      case -1: throw Error("括号不匹配");
      case 0: optr.Pop(op1); break; // 配对括号不输出 // @close
      case 1: optr.Push(op2); break; // 左括号也在这里入栈 // @open,operator
      case 3:
        if (operandCount != 1) throw Error("操作数个数错误");
        return; // 两个 # 相遇 // @done
    }
  }
}
`,[ascii('input','中缀表达式','(32-26)*5+28/4',78)],({input})=>{
    const source=input.trim().replace(/#$/,'');
    const a=source.match(/[A-Za-z_]\w*|\d+\.?\d*|\.\d+|[()+*/^+-]/g)||[];
    check(a.join('')===source.replace(/\s/g,'')&&a.length>0&&a.length<=32,'请输入 1 到 32 项合法标记，# 只能在末尾。');
    const t=trace(),out=[],ops=['#'],valStack=[],order='+-*/^()#';
    const prior=['>><<<<>>','>><<<<>>','>>>><<>>','>>>><<>>','>>>><<>>','<<<<<<=×','>>>>>×>>','<<<<<<×='];
    a.push('#');
    const applyOp=(sym)=>{
      if(valStack.length<2) return;
      const b=valStack.pop(), l=valStack.pop();
      const numL=Number(l), numB=Number(b);
      if(Number.isFinite(numL)&&Number.isFinite(numB)){
        const res=sym==='+'?numL+numB:sym==='-'?numL-numB:sym==='*'?numL*numB:sym==='/'?(numB?+(numL/numB).toFixed(2):'÷0'):numL**numB;
        valStack.push(String(res));
      } else {
        valStack.push('('+l+sym+b+')');
      }
    };
    const show=(mark,note,i,op1,relation)=>t(mark,note,
      row('中缀表达式扫描位置',a,i,Object.fromEntries(a.map((tok,idx)=>[idx,idx<i?'已扫':idx===i?'当前':'待扫'])),false,
        Object.fromEntries(a.map((_,idx)=>[idx,idx<i?'ok':idx===i?'blue':'muted']))),
      D.compare('两个栈同步演进',{
        title:'操作符栈 optr（右端为顶）',
        panels:[row('',ops,ops.length-1,{[ops.length-1]:'栈顶'},false,{[ops.length-1]:'next'})]
      },{
        title:'操作数 / 中间结果栈 opnd（右端为顶）',
        panels:[row('',valStack,valStack.length-1,{[valStack.length-1]:'栈顶'},false,{[valStack.length-1]:'blue'})]
      },'每弹出一个算符输出到后缀式，就相当于立刻消耗操作数栈顶的两项合并成新结果。'),
      row('后缀输出序列',out,out.length-1,{},true,Object.fromEntries(out.map((_,idx)=>[idx,'ok']))),
      facts('当前比较（表 4-3）',['栈顶 op1',op1??'—'],['扫描 op2',a[i]],['优先关系',relation??'—']));
    let want=true;
    show('start','压入栈底哨兵 #，准备从左向右扫描中缀式。',0);
    a.forEach((x,i)=>{
      if(!order.includes(x)){
        check(want,'相邻操作数之间缺少算符。');
        out.push(x);valStack.push(x);want=false;show('operand','读到操作数 '+x+'：直接输出到后缀式，同时压入操作数栈。',i);return;
      }
      check(x==='('?want:!want,x==='('? '左括号前缺少算符。':'在 '+x+' 前缺少操作数。');
      while(true){
        const op=ops.at(-1),rel=prior[order.indexOf(op)][order.indexOf(x)];
        check(rel!=='×','括号不匹配，请检查 '+op+' 与 '+x+'。');
        if(rel==='>'&&!t.frames.some(f=>f.quiz)){
          show('compare','比较栈顶 '+op+' 与当前扫描符 '+x+' 的优先级。',i,op,'待判定');
          t.ask({type:'input',prompt:'下一项输出哪个算符？',answer:op,derive:op+' > '+x+'，弹出栈顶，扫描位置不变。'});
        }
        if(rel==='>'){
          const popped=ops.pop();
          out.push(popped); applyOp(popped);
          show(x==='#'?'drain':'pop',op+' 优先级更高：弹出并输出 '+op+'（同步归约操作数栈），当前扫描位置仍停在 '+x+'。',i,op,'> 出栈');
          continue;
        }
        if(rel==='<'){
          ops.push(x);want=true;
          show(x==='('?'open':'operator',x==='('?'左括号开启内层子式，直接入操作符栈。':op===x?'乘方 ^ 右结合，新 ^ 压入栈顶。':'栈顶优先级更低，压入 '+x+' 等待右操作数。',i,op,'< 入栈');
        }else if(x===')'){
          ops.pop();show('close','右括号与最近的左括号配对抵消，两者均不输出。',i,op,'= 消括号');
        }else show('done','两个 # 相遇，转换完成！后缀式为 '+out.join(' ')+'。',i,op,'= 结束');
        break;
      }
    });
    return t.frames;
  },'上方同步展示操作符栈与对应操作数栈。也可试试 e+a/(b+c) 或右结合 2^3^4。', {
    presets: [
      {label: '默认数值式：(32-26)*5+28/4', values: {input: '(32-26)*5+28/4'}, step: 0},
      {label: '字母表达式：e+a/(b+c)', values: {input: 'e+a/(b+c)'}, step: 0},
      {label: '右结合乘方：2^3^4', values: {input: '2^3^4'}, step: 0}
    ],
    exercises: [
    {"type":"input","prompt":"把 e+a/(b+c) 转为后缀式，各项用一个空格分隔。","answer":["e a b c + / +","eabc+/+"],"derive":"括号内先得 b c +，再得 a b c + /，最后与 e 相加。"}
  ]});

  const lineQueue=L('linear-queue',queue,'先进先出与顺序队列的假溢出','54–61',{
    diagram: "queue-fake-overflow",
    caption: "先找图里前三个空格，再看 rear 已经顶到右边界。",
    problem: "三格队列放入 1、2、3 再取走 1，为什么 4 还进不去？",
    points: ["front 从 0 移到 1，队首变成 2。rear 仍为 3，已越过末槽。默认实现只向右写，无法复用槽 0。",
      "有空位却不能写叫假溢出。可以把 2、3 搬到前面，也可以让下标绕回去；后者无需整体搬移。"],
    detailTitle: "比较拒绝入队与搬移复用",
    intuition: {mapping: [["取号排队","先进先出 FIFO"],["窗口叫号","从队头 front 取"],["新任务排尾","在 rear 写入"]],
      boundary: "只许尾进头出。队头离开，后面的人可以留在原槽。"},
    formal: {formulas: [
      {expr: "rear - front", purpose: "求等待数。",
       symbols: "有效区为 [front, rear)。", why: "rear 是下一写入位，右端不计入。两端相等时没有可读项。",
       example: "五格写满取走三项，剩 5 − 3 = 2 项。"},
      {expr: "rear == maxSize && front > 0", purpose: "识别假上溢（假溢出）。",
       symbols: "maxSize 为槽数，front 为前段空槽数。", why: "尾端已无合法写入位，但长度仍小于容量。",
       example: "front = 3、rear = 5，槽 0、1、2 都空着，却不能写槽 5。"}
    ], table: {"headers":["策略","出队","入队"],"rows":[["只移下标","O(1)","尾端可能假溢出"],["每次出队后整体前移","O(n)","有空就能写"],["循环下标","O(1)","O(1) 判满并回绕"]]}},
    walkthrough: [
      "三格依次写 1、2、3，取走 1。槽 1、2 仍放着 2、3，rear 已到 3。",
      "再入 4 会失败。切到前移模式，将 2、3 搬到槽 0、1，再写 4。这次入队需 O(n)。",
      "若每次出队都前移，就要搬剩下的 n−1 项。下一节让下标绕回槽 0，直接复用空位。"
    ],
    codeGuide: {vars: [["slots","物理存储"],["front、rear","有效区两端"]],
      decisions: "peek 先判空，pop 读完才移动。搬移模式在 push 前调用 shift，按下标递增复制，避免覆盖未读项。"},
    summary: {
      core: "队尾进、队头出。",
      relation: "栈同端进出，后到先走。",
      whenToUse: "累计写入次数有上界时可用。",
      whenNot: "频繁周转时宜用循环队列。",
      pitfalls: "rear 等于容量时不能访问该槽。",
      examFocus: "凭 front 区分真满与假满。",
      realWorld: "打印服务按接单次序分发作业。"
    }
  },String.raw`
struct LinearQueue {
  vector<int> slots;
  int front=0,rear=0; // @start
  void shift() {
    // 从左向右搬，避免覆盖尚未读取的数据。
    for(int i=front;i<rear;++i)slots[i-front]=slots[i]; // @move
    rear-=front;front=0; // @shift
  }
  bool push(int x) {
    // rear 可以停在末槽之外，写之前先检查。
    if(rear==int(slots.size()))return false; // @full
    slots[rear++]=x; // @push
    return true;
  }
  int peek() const {
    if(front==rear)throw underflow_error("empty"); // @empty
    return slots[front]; // @peek
  }
  int pop(){ int x=peek();++front;return x; } // @pop
  void clear(){ front=rear=0; } // @clear
};
`,[int('cap','物理容量',3,1,10),seqField('+1 +2 +3 - +4 ?'),
    pick('mode','尾指针到末端时','fail',{fail:'不搬移',move:'前移后重试'})],({cap,ops,mode})=>{
    const parsed=parseOps(ops),t=trace(),a=Array(cap).fill(null);
    let front=0,rear=0;
    const show=(mark,note,values=a.slice(front,rear))=>t(mark,note,row('物理存储槽',a,[front,rear]),
      row('有效队列',values,0,{},true),facts('', ['front',front],['rear',rear],['长度',rear-front]));
    show('start','数组队列初始为空。');
    for(const {op,value} of parsed){
      if(value!==null){
        if(rear===cap&&front>0&&!t.frames.some(f=>f.quiz)){
          t.ask({type:'input',prompt:'现在要入队 '+value+'。尾端已到上限，前端还有几个空槽？',
            answer:String(front),derive:'有效区从槽 '+front+' 开始，前面有 '+front+' 格可复用，这是假上溢。'});
        }
        if(rear===cap&&front>0&&mode==='move'){
          const values=a.slice(front,rear);
          for(let i=front;i<rear;i++){a[i-front]=a[i];a[i]=null;show('move','搬移原槽 '+i+' 到 '+(i-front)+'。',values);}
          rear-=front;front=0;show('shift','移动完后修正 front 与 rear。');
        }
        if(rear===cap)show('full',front>0?'尾端已到容量上限，前部还有空位，发生假溢出。':'所有槽都被占用，队列已满。');
        else {a[rear++]=value;show('push','写入 '+value+'，rear 向右移。');}
      }else if(op==='!'){a.fill(null);front=rear=0;show('clear','清空并重设两个指针。');}
      else if(front===rear)show('empty','队列为空。');
      else if(op==='?')show('peek','队首为 '+a[front]+'。');
      else {const v=a[front];a[front++]=null;show('pop','取出 '+v+'，front 向右移。');}
    }
    if(!parsed.length)show('start','没有操作。');
    return t.frames;
  },opHint, {exercises: [
    {"type":"input","prompt":"六格写满出队四次，再入队前整体前移需要搬几项？","answer":"2","derive":"有效区 [4,6) 只有两项。"}
  ]});

  const ring=L('circular-queue',queue,'循环队列：留空一格与记录长度','62–78',{
    diagram: 'circular-queue-ring',
    problem: '四格数组 [10, 20, 30, 空] 还有一格，为什么拒绝 40？',
    caption: '按槽号 0 → 1 → 2 → 3 → 0 绕圈，左右两图是同一数组的两个时刻。',
    points: [
      '课件的留空法用 front 指队首，rear 指下一写入位。两者相等表示空，不能出队。若写完正好追上 front，就会和空队混淆，所以 m 格最多放 m−1 项。',
      '现在 front=0，rear=3。判满条件 `(rear + 1) % m == front` 成立，因为 (3+1)%4 = 0。拒绝写入，三个数都不动。',
      '取出 10 → front 变为 1 → 把 40 写到槽 3 → rear 从 3 回到 0。数组是 [空, 20, 30, 40]，从队首读出 20、30、40。',
      '留空法的长度是 `(rear - front + m) % m`。加一圈避免负余数，这里 (0−1+4)%4 = 3。',
      '计数法另存长度 length，入队加一、出队减一。length == 0 为空，length == m 为满，四格可全用。写入位 rear = (front + length) % m，满时即使算出位置也不能写。'
    ],
    extra: [{title:'再试一组 · 队首在槽 3',points:'m=4，front=3，length=2，元素占槽 3、0。计数法算得 rear=(3+2)%4=1；留空法用 (1−3+4)%4 也能还原长度 2。'}],
    summary: {
      core: "取模复用槽位，两端操作均为 O(1)。",
      relation: "回绕消除了线性队列的假溢出。",
      whenToUse: "容量固定且反复读写时适用。",
      whenNot: "不能预估峰值时须另设扩容或拒入策略。",
      pitfalls: "m = 1 时留空法容量为零，空和满条件同时成立。",
      examFocus: "先辨表示法，再算回绕后的长度与余量。",
      realWorld: "音频缓冲区循环复用已播放的数据槽。"
    }
  },String.raw`
struct Ring {
  vector<int> a;
  int front=0,rear=0,len=0;
  bool keepLength;
  Ring(int m,bool counted):a(m),keepLength(counted) {} // @start
  int next(int i) const { return (i+1)%int(a.size()); }
  // 计数法只维护 front 和 len，写端按需推导。
  int tail() const { return keepLength ? (front+len)%a.size() : rear; }
  int size() const { return keepLength?len:(rear-front+int(a.size()))%int(a.size()); }
  bool empty() const { return keepLength?len==0:front==rear; }
  bool push(int v) {
    if(keepLength?len==int(a.size()):next(rear)==front) return false; // @full
    // 通过判满后先写旧尾槽，再更新有效范围。
    int r=tail();
    a[r]=v; // @write
    if(keepLength) ++len; else rear=next(rear); // @advance
    return true;
  }
  int peek() const {
    if(empty()) throw underflow_error("empty"); // @empty
    return a[front]; // @peek
  }
  int pop() {
    int v=peek();
    front=next(front); // @pop
    if(keepLength) --len;
    return v;
  }
  void clear() { front=rear=len=0; } // @clear
};
`,[int('cap','物理容量 m',4,1,10),pick('mode','判满方式','spare',{spare:'留空一格（课件主实现）',count:'记录 length'}),
    seqField('+10 +20 +30 +40 - +40 ?')],({cap,mode,ops})=>{
    const {ring:ringPanel}=D;
    const counted=mode==='count',parsed=parseOps(ops),t=trace(),a=Array(cap).fill(null);
    let front=0,rear=0,len=0,askedFull=false,askedWrap=false,pinnedCountFull=false;
    const next=i=>(i+1)%cap;
    const end=()=>counted?(front+len)%cap:rear;
    const length=()=>counted?len:(rear-front+cap)%cap;
    const full=()=>counted?len===cap:next(rear)===front;
    function panels(options={}){
      const values=Array.from({length:length()},(_,i)=>a[(front+i)%cap]);
      const r=end(),n=next(r),tags={},tones={};
      a.forEach((value,i)=>{
        tags[i]=i+(i===front?' front':'')+(i===r?' rear':'');
        tones[i]=(i-front+cap)%cap<length()?'ok':'muted';
      });
      const step='('+r+'+1)%'+cap+' = '+n;
      const distance='('+r+'−'+front+'+'+cap+')%'+cap+' = '+length();
      return [
        D.compare('物理槽位与逻辑次序并排对照',{
          title:'物理存储：一维数组与圆环映射',
          badge:'容量 m = '+cap,
          panels:[
            row('物理数组 a[0..m-1]（灰虚线=空槽/留空位）',a,options.active,tags,false,{...tones,...options.tones}),
            ringPanel('圆环视角（末槽下一位绕回 0）',a,{front,rear:r,...options,tones:{...tones,...options.tones}})
          ]
        },{
          title:'逻辑队列次序（FIFO：队头 → 队尾）',
          badge:'当前 '+values.length+' 项',
          panels:[
            row('按出队先后排列',values,values.length?0:-1,
              Object.fromEntries(values.map((_,idx)=>[idx,idx===0?'队头':idx===values.length-1?'队尾':'第'+(idx+1)+'位'])),
              true,Object.fromEntries(values.map((_,idx)=>[idx,'ok']))),
            facts('状态公式',['front',front],[counted?'rear = (front+length)%m':'rear',counted?'('+front+'+'+len+')%'+cap+' = '+r:r],
              ['下一位 (rear+1)%m',step],
              [counted?'长度 length':'长度 (rear-front+m)%m',counted?len:distance],
              ['判满',(counted?'length == m':'(rear+1)%m == front')+(full()?'（已满）':'（未满）')],
              ['判空',(counted?'length == 0':'front == rear')+(length()?'（非空）':'（队空）')])
          ]
        },'即使 rear 绕回到了下标 0（物理位置在 front 左边），逻辑上它依然排在队尾。')
      ];
    }
    t('start','队列现在没有元素，front 和 rear 都在槽 0。',...panels());
    for(const {op,value} of parsed){
      if(value!==null){
        const old=end(), to=next(old);
        if(full()){
          if(counted){
            t('full','所有槽都已占用，length 等于 '+cap+'，拒绝把 '+value+' 入队。',...panels());
          }else{
            const arrow={from:old,to,label:'再走会撞 front',tone:'bad'};
            const warning={active:old,tones:{[old]:'bad'},arrow,note:'再写会让 rear == front\n与空队重合！'};
            if(!askedFull){
              t('full','看看 rear 指着的空位，再看看 front 在哪一格。',...panels({active:old,tones:{[old]:'muted'}}));
              t.pin('留空判满（剩 1 格拒入）').ask({
                prompt:'圆环里槽 '+old+' 明明还空着，现在要把 '+value+' 入队，留空法会放行还是拒绝？',
                options:[
                  {id:'reject',label:'拒绝入队（判满）',correct:true,
                    why:'若硬写进槽 '+old+'，rear 再走一步就会到槽 '+to+'，和 front 重合。空队也满足 front == rear。'},
                  {id:'fill',label:'直接写进槽 '+old+'，把 '+cap+' 格装满',
                    why:'写完后 rear 会与 front 重合。留空法没有记录 length，看到重合时就分不清是空还是满。'},
                  {id:'move',label:'把 front 往前挪一格',
                    why:length()?'还没出队，擅自挪动 front 会跳过当前队头。':'当前没有队头可以取出。容量只有 1，挪动 front 也会回到原格。'}
                ],
                revealNote:'这次拒绝入队，槽 '+old+' 继续留空。',
                revealPanels:panels(warning)
              });
              askedFull=true;
            }else{
              t('full','再写一项会让 rear 走到 front 所在的槽 '+to+'，因此拒绝入队。',...panels(warning));
            }
          }
          continue;
        }
        a[old]=value;
        const wrap=to<old, guessWrap=wrap&&!askedWrap;
        const formula='('+old+'+1)%'+cap+' = '+to;
        t('write','把 '+value+' 写入 rear 指着的槽 '+old+'，接下来要更新下一次的写入位置。',
          ...panels({active:old,tones:{[old]:'ok'}}));
        if(counted)len++;else rear=to;
        const advance={active:[old,to],tones:{[old]:'ok'},
          arrow:wrap?{from:old,to,label:formula,tone:'blue'}:null,
          note:wrap?'rear 从 '+old+' 回到 '+to:''};
        if(guessWrap){
          t.pin('回绕：rear '+old+' → '+to).ask({
            prompt:value+' 刚写进最后一格槽 '+old+'，现在要把 rear 移到下一次写入位，它会指到哪一格？',
            options:[
              {id:'wrap',label:'回到槽 0（回绕）',correct:true,
                why:'圆环走过末格会接回起点，('+old+' + 1) % '+cap+' = 0。'},
              {id:'overflow',label:'变成 '+cap+'（数组越界）',
                why:'直接加 1 才会越界。对容量取模，槽号会回到有效范围。'},
              {id:'stay',label:'停在槽 '+old+' 不动',
                why:'下一次能入队时，留在原槽的 rear 会覆盖刚写进去的 '+value+'。'}
            ],
            revealNote:'rear 绕回槽 0，front 仍在槽 '+front+'。',
            revealPanels:panels(advance)
          });
          askedWrap=true;
        }
        const countFull=counted&&full();
        const move=wrap?'rear 从槽 '+old+' 绕回槽 '+to+'。':old===to?'圆环只有一格，rear 仍在槽 '+to+'。':'rear 从槽 '+old+' 移到槽 '+to+'。';
        const note=countFull?'front == rear 但 length = '+len+'\n靠 length 判满！':advance.note;
        t('advance',move+(countFull?'所有格子都已占用，length 等于容量，所以这是满队。':''),
          ...panels({...advance,note}));
        if(countFull&&!pinnedCountFull){
          t.pin('计数法满队重合');
          pinnedCountFull=true;
        }
      }else if(op==='!'){
        a.fill(null);front=rear=len=0;
        t('clear','清空有效元素，把 front 和 rear 都移回槽 0。',...panels());
      }else if(!length()){
        t('empty','圆环里没有有效元素，不能'+(op==='?'?'查看':'取出')+'队头。',...panels());
      }else if(op==='?'){
        t('peek','看 front 指着的槽 '+front+'，队头是 '+a[front]+'。查看后两个指针都留在原位。',
          ...panels({active:front,tones:{[front]:'ok'}}));
      }else{
        const old=front,x=a[old];
        a[old]=null;front=next(front);if(counted)len--;
        const move=front<old?'绕回槽 '+front:front===old?'仍在槽 '+front:'移到槽 '+front;
        t('pop','从槽 '+old+' 取出 '+x+'，这一格腾空，front '+move+'。',
          ...panels({active:[old,front],tones:{[old]:'muted'}}));
      }
    }
    return t.frames;
  },opHint+' 默认先遇到留空判满，再出队腾空槽 0，最后看 rear 如何绕回下标 0。', {
    presets: [
      {label: '留空法：看剩 1 格判满', values: {cap: 4, mode: 'spare', ops: '+10 +20 +30 +40 - +40 ?'}, step: 7},
      {label: '留空法：看 rear 绕回下标 0', values: {cap: 4, mode: 'spare', ops: '+10 +20 +30 +40 - +40 ?'}, step: 10},
      {label: '计数法：装满全部 4 格', values: {cap: 4, mode: 'count', ops: '+10 +20 +30 +40 - +40 ?'}, step: 8}
    ],
    exercises: [
    {"type":"input","prompt":"留空法 m = 8，front = 6，rear = 3。当前长度是多少？","answer":"5","derive":"(3−6+8)%8 = 5，依次经过 6、7、0、1、2。"},
    {"prompt":"m = 5，front = 4，rear = 3。两种表示各尝试入队一项，哪种判断正确？","options":[{"id":"count","label":"留空法拒绝，计数法成功且变满","correct":true,"why":"下一槽 4 正是 front。计数法原有 4 项，可写槽 3，随后 length = 5。"},{"id":"both","label":"两者都能写，写后都为空","why":"留空法必须保留一槽。计数法写后头尾重合，计数为 5，表示满。"},{"id":"none","label":"两者都拒绝","why":"计数法无需预留槽，原有 4 项尚可再写一项。"}]}
  ]});

  const chainQueue=L('linked-queue',queue,'链式队列与最后一次出队','79–90',{
    diagram: "linked-queue-ends",
    caption: "看图的头出和尾进，再跟着 rear 看最后一次出队后它回到哪里。",
    problem: "7、9 先后入队，为什么取走 9 时还要改 rear？",
    points: ["取走 7 后，H 的后继变成 9，rear 仍指向 9。再取走 9，队里只剩头结点 H，rear 也必须退回 H。",
      "若 rear 仍指向已释放的 9，再入队 4 就会通过悬空指针写入。空队出队应失败且保持原状。"],
    detailTitle: "最后一次出队后再入队",
    intuition: {mapping: [["固定门柱 H","front 指向不存业务数据的头结点"],["第一位顾客","front->next"],["队尾标记","rear 指向末结点"]],
      boundary: "头结点始终保留。摘链只修改 next，其他指向旧结点的指针不会自动改变。"},
    formal: {formulas: [
      {expr: "rear == p", purpose: "判断删的是不是最后一项。",
       symbols: "p 保存原首个数据结点，rear 保存末结点。", why: "首尾是同一地址才说明只有一项。此时摘链后必须先执行 rear = front，再 delete p。",
       example: "H → 9 中 p 和 rear 都指向 9。摘下 9 后，H.next 为空，rear 还指着 9。"}
    ], table: {"headers":["时刻","front->next","rear"],"rows":[["只有 p","p","p"],["刚摘链","nullptr","p，尚未释放"],["复位后","nullptr","H，可释放 p"]]}},
    walkthrough: [
      "依次加入 7、9，得到 H → 7 → 9。取走 7 后 H 指向 9，rear 无需移动。",
      "再取 9，观察图中独立的 p。先把 rear 移回 H，再释放 p。否则 rear 悬空，下次写 rear->next 会访问已释放内存。",
      "空队再取会下溢。插入 4 时从 H 接出新结点，验证队尾已恢复。"
    ],
    codeGuide: {vars: [["head","内嵌哨兵，&head 对应 front"],["rear","始终提供尾插入口"],["p","待释放的旧队头"]],
      decisions: "peek 先判空。pop 暂存数据，摘链后比较地址，修正尾指针再释放。clear 逐项复用 pop。"},
    summary: {
      core: "固定头结点配合尾指针，两端操作 O(1)。",
      relation: "与数组的 rear 不同，链尾直接指向末结点。",
      whenToUse: "队长波动大时按需申请结点。",
      whenNot: "严格限制分配延迟时宜预分配。",
      pitfalls: "相同数据不代表同一结点。",
      examFocus: "画出末次出队前后所有指针。",
      realWorld: "任务队列清空后还要能接收下一批请求。"
    }
  },String.raw`
struct Node { int data; Node* next=nullptr; };
struct Queue {
  Node head{0};
  Node* rear=&head; // @start
  bool empty() const { return rear==&head; }
  void push(int x) {
    rear->next=new Node{x}; rear=rear->next; // @push
  }
  int peek() const {
    if(empty()) throw underflow_error("empty"); // @empty
    return head.next->data; // @peek
  }
  int pop() {
    int x=peek(); Node* p=head.next;
    // 摘链不会改变 rear，释放前先处理唯一结点。
    head.next=p->next; // @unlink
    if(rear==p) rear=&head; // @last
    delete p; // @free
    return x;
  }
  void clear(){ while(!empty()) pop(); } // @clear
  ~Queue(){ clear(); }
};
`,[seqField('+7 +9 - - - +4 ? !')],({ops})=>{
    const parsed=parseOps(ops),t=trace(),a=[];
    let id=0,rear='H';
    const show=(mark,note,p)=>{
      const items=[{id:'H',value:'哨兵'},...a].map(({id,value},i)=>({
        id,addr:id,data:value,nextLabel:a[i]?.id??'nullptr',
        pointers:[...(i===0?['front']:[]),...(id===rear?['rear']:[])]
      }));
      const options={headLabel:'front'};
      if(p){
        options.links=items.map((item,i)=>({from:item.id,to:a[i]?.id??'tail'}));
        options.links.push({from:p.id,to:a[0]?.id??'tail'});
        items.push({id:p.id,addr:p.id,data:p.value,nextLabel:a[0]?.id??'nullptr',
          active:true,detached:true,pointers:rear===p.id?['p','rear']:['p']});
      }
      t(mark,note,D.nodes('带头结点的链队列',items,options),
        facts('指针状态',['front','H'],['rear',rear],['链上数据项',a.length],['待释放 p',p?.id??'—']));
    };
    show('start','只有哨兵，rear 与 front 同指 H。');
    function pop(){
      const p=a.shift();
      show('unlink','head.next 跳过 '+p.id+'，p 仍持有它，尚未释放。',p);
      if(rear===p.id){
        if(!t.frames.some(f=>f.quiz))t.ask({type:'input',prompt:'rear == p。释放 p 前，rear 应改指哪个结点？填标识。',
          answer:'H',derive:'末项已经摘下，只有哨兵 H 能作为下次尾插的入口。'});
        rear='H';
        show('last','先令 rear = front。若直接 delete p，rear 将悬空，下次尾插会写入已释放的内存。',p);
        t.pin('末项出队，先修复 rear');
      }
      show('free','释放 '+p.id+'，返回 '+p.value+'。');
    }
    for(const {op,value} of parsed){
      if(value!==null){const n={id:'p'+(++id),value};a.push(n);rear=n.id;show('push','在原 rear 后接入 '+n.id+'，移动 rear。');}
      else if(op==='!'){while(a.length)pop();show('clear','链队列已清空。');}
      else if(!a.length)show('empty','队列为空。');
      else if(op==='?')show('peek','队首元素为 '+a[0].value+'。');
      else pop();
    }
    if(!parsed.length)show('start','没有操作。');
    return t.frames;
  },opHint, {exercises: [
    {"type":"input","prompt":"H → p1 → p2 中两个结点的值都是 7。出队一次后 rear 指向谁？填结点编号。","answer":"p2","derive":"p1 与 p2 地址不同，仍有 p2 排队，不能把 rear 退回 H。"}
  ]});

  const queueVariants=L('linked-queue-variants',queue,'无头链队列与单尾指针的循环链队列','91–92',{
    diagram: "linked-queue-ends",
    caption: "借图认清 front 与 rear 的两端，再想象去掉哨兵或把尾巴接回队头。",
    problem: "只有一个尾指针 rear，怎样找到先入队的 7？",
    points: ["无头循环链中，7 后接 9，尾结点 9 的 next 指回 7。取走 7 后，9 的 next 改为指向自己。",
      "只剩一项时再取出，rear 应置空。换成无头直链，删除唯一项时必须同时清空 front 和 rear。"],
    detailTitle: "对照直链和单尾环的空队条件",
    intuition: {mapping: [["无头直链","两端各保留一个指针"],["尾端牵住首项","尾结点的 next 保存队头地址"]],
      boundary: "循环链没有 nullptr 终点。先判断 rear 非空，才能读取 rear->next。"},
    formal: {formulas: [
      {expr: "rear->next == rear", purpose: "识别非空循环链的唯一结点。",
       symbols: "rear 是尾，rear->next 是首。", why: "单结点自环时首尾同址，删除后必须置空。多项时改尾的 next 即可跳过队头。",
       example: "7 自环时加入 9，得到 7 → 9 → 7，rear 指向 9，删 7 后 9 自环。"}
    ], table: {"headers":["操作","无头直链","单尾循环链"],"rows":[["首次入队","front、rear 同指新项","新项自环，rear 指向它"],["普通出队","front 前进","rear->next 跳过首项"],["最后出队","两指针都置空","rear 置空"]]}},
    walkthrough: [
      "直链从空开始，入 7 同时设两端，接 9 只改尾。取走 7 让 front 到 9，取走 9 同时清空两端。",
      "换成环，入 9 时先让 9 指向旧首 7，再让旧尾指向 9，最后移动 rear。出队直接改尾的 next，全程不用找前驱。"
    ],
    codeGuide: {vars: [["Node*&","允许函数改写调用者的指针"],["p","新申请或即将删除的结点"]],
      decisions: "直链检查首尾是否跨过空队边界。环形尾插先保存首项入口，删除自环时先置空 rear。"},
    summary: {
      core: "两种结构都只改常数个链接，入队出队 O(1)。",
      relation: "循环数组用取模，循环链靠 next。",
      whenToUse: "只保留一个队列入口时可用尾指针环。",
      whenNot: "需要随机访问时链式结构不合适。",
      pitfalls: "空环不可求 rear->next。",
      examFocus: "手画空队、单项和两项的链接。",
      realWorld: "轮转调度可移动尾指针切换当前任务。"
    }
  },String.raw`
struct Node { int data; Node* next=nullptr; }; // @start
void pushLinear(Node*& front,Node*& rear,int x) {
  Node* p=new Node{x};
  // 空直链没有前驱，首项要同时建立两个入口。
  if(rear)rear->next=p;else front=p; // @linear
  rear=p;
}
void pushRing(Node*& rear,int x) {
  Node* p=new Node{x};
  // 先保存旧队头，空环则让新结点指回自己。
  if(rear){p->next=rear->next;rear->next=p;}else p->next=p; // @ring
  rear=p;
}
int popLinear(Node*& front,Node*& rear) {
  if(!front)throw underflow_error("empty"); // @empty
  Node* p=front;int x=p->data;
  front=p->next;if(!front)rear=nullptr; // @popLinear
  delete p;return x;
}
int popRing(Node*& rear) {
  if(!rear)throw underflow_error("empty"); // @emptyRing
  Node* p=rear->next;int x=p->data;
  if(p==rear)rear=nullptr;else rear->next=p->next; // @popRing
  delete p;return x;
}
int peek(Node* front,Node* rear,bool ring) {
  Node* p=ring?(rear?rear->next:nullptr):front;
  if(!p)throw underflow_error("empty");
  return p->data; // @peek
}
`,[pick('mode','链式表示','ring',{ring:'循环链（只有 rear）',line:'无哨兵（front、rear）'}),
    seqField('+7 +9 ? - - - +4 !')],({mode,ops})=>{
    const parsed=parseOps(ops),t=trace(),chain=[],circular=mode==='ring';
    let next=1;
    const show=(mark,note)=>{
      const first=chain[0]?.id,last=chain.at(-1)?.id;
      const items=chain.map(({id,value},i)=>({
        id,addr:id,data:value,nextLabel:chain[i+1]?.id??(circular?first:'nullptr'),
        pointers:[...(id===first?[circular?'rear->next':'front']:[]),...(id===last?['rear']:[])]
      }));
      const options={headLabel:circular?'rear':'front'};
      if(circular&&last){
        options.tailLabel='闭环';
        options.links=[{from:'head',to:last},...items.map(item=>({from:item.id,to:item.nextLabel}))];
      }
      t(mark,note,D.nodes(circular?'单尾指针循环链':'无头结点直链',items,options),
        facts('入口',[circular?'rear->next':'front',first??(circular?'不可解引用':'nullptr')],['rear',last??'nullptr']));
    };
    show('start','空队列用 nullptr 表示。');
    const pop=()=>{
      const first=chain.shift();
      show(circular?'popRing':'popLinear','取出 '+first.value+'。'+(chain.length?'将队头入口更新为 '+chain[0].id+'。':circular?'单结点自环消失，rear 置空。':'末项离开，front 与 rear 同时置空。'));
    };
    for(const {op,value} of parsed){
      if(value!==null){
        chain.push({id:'p'+next++,value});
        show(circular?'ring':'linear',chain.length===1?(circular?'首项自环，rear 指向它。':'首项同时成为 front 和 rear。'):
          (circular?'新结点接回旧队头，原尾接新结点，再移动 rear。':'在尾端追加新结点并更新 rear。'));
      }else if(op==='!'){
        while(chain.length)pop();
        show(circular?'emptyRing':'empty','清空后无数据结点。');
      }else if(!chain.length)show(circular?'emptyRing':'empty','队列为空，操作失败。');
      else if(op==='?')show('peek','当前队头为 '+chain[0].value+'。');
      else pop();
    }
    if(!parsed.length)show('start','没有操作。');
    return t.frames;
  },opHint, {exercises: [
    {"type":"input","prompt":"循环链 p1 → p2 → p3 → p1，rear 指向 p3。出队一次后 rear->next 指向谁？","answer":"p2","derive":"尾仍为 p3，它的 next 越过 p1 改指 p2。"}
  ]});

  const train=L('train-siding',queue,'用 FIFO 辅轨调度车厢','93–99',{
    diagram: "train-siding-track",
    caption: "看进站的 1、2 暂停在哪里，以及 3 直出后辅轨只能从哪端放车。",
    problem: "车厢按 1 到 5 到达，想先发 3、4，1 和 2 暂时放哪？",
    points: ["把 1、2 依次送进先进先出的辅轨。3、4 直接出站，再从辅轨取 1，让 5 直出，最后取 2，得到 3、4、1、5、2。",
      "辅轨只能放行队首。若所需车厢已进辅轨却被别的车挡住，后来的车也无法帮它越过队首。"],
    detailTitle: "逐步检查目标序列能否实现",
    intuition: {mapping: [["左主轨按编号到达","No 记录第一节待处理车"],["辅轨单向通行","队尾进、队头出"],["右主轨下一个位置","当前目标 d"]],
      boundary: "车厢不能倒车或超车。先入辅轨的 1 必须先于 2 开往右主轨，用栈会错误地允许 2 抢先。"},
    formal: {formulas: [
      {expr: "d < No && (q.empty() || q.front() != d)", purpose: "判定调度无法完成。",
       symbols: "目标是 1 到 n 的排列，No 是尚未进站的最小编号。", why: "小于 No 的车已离开左侧。d 没有出站过，只能在辅轨里。若它不在队头，先放前车又会违反目标。",
       example: "目标 3、2、1 中，3 直出后 No = 4，辅轨 [1,2]，2 被 1 挡住。"}
    ], table: {"headers":["依次判断","动作","No 的变化"],"rows":[["队头等于 d","辅轨放车","不变"],["否则 No ≤ d","较小者暂存，d 直出","增至 d+1"],["否则","目标受阻","停机"]]}},
    walkthrough: [
      "要 3，先把 1 和 2 依次送入辅轨，No 从 1 到 3。3、4 接连直出，No 到 5。",
      "要 1，从辅轨放行，留下 2，No 仍为 5。5 直出后 No = 6，左侧已空。最后放走 2。"
    ],
    codeGuide: {vars: [["q","从队头到队尾的暂存车"],["d","本轮要求出站的车号"],["No","左侧候车号，n+1 表示已用尽"]],
      decisions: "先核对队头，避免把已暂存的目标误判为失败。只有直出或送入辅轨才消耗左侧车厢。"},
    summary: {
      core: "每车最多进出辅轨各一次，总时间 O(n)，辅助空间 O(n)。",
      relation: "FIFO 决定了可实现的排列。",
      whenToUse: "适合单条单向辅轨。",
      whenNot: "多条辅轨需要另选分流策略。",
      pitfalls: "放走辅轨队头不能增加 No。",
      examFocus: "逐项列 d、No、队头，指出首次受阻处。",
      realWorld: "单向输送线可以预判指定出货次序能否实现。"
    }
  },String.raw`
bool arrange(const vector<int>& goal) {
  int No=1; queue<int> q; // @start
  for(int d:goal) {
    // 先查辅轨。放走队头不会消耗左主轨的车。
    if(!q.empty()&&q.front()==d) q.pop(); // @out
    else if(No<=d) {
      // 目标尚在左侧，排在它前面的车只能暂存。
      while(No<d) q.push(No++); // @park
      ++No; // @direct
    } else return false; // @blocked
  }
  return q.empty(); // @done
}
`,[list('a','目标排列','3, 4, 1, 5, 2')],({a})=>{
    check(a.length>0&&new Set(a).size===a.length&&a.every(x=>x>=1&&x<=a.length),'目标必须是 1 到 n 的排列，每个车厢编号恰好一次。');
    const t=trace(),q=[],out=[];
    let No=1;
    const show=(mark,note,d)=>t(mark,note,
      facts('调度状态',['当前目标 d',d??'—'],['左侧待进站 No',No>a.length?No+'（左侧已空）':No],['辅轨队头',q[0]??'空']),
      row('辅轨队列（头 → 尾）',q,0,{},true),row('右主轨出站顺序',out));
    show('start','左主轨按 1 到 '+a.length+' 到达，辅轨为空。',a[0]);
    for(const d of a){
      if(q.length&&!t.frames.some(f=>f.quiz)){
        show('out','准备调度 '+d+'，先核对辅轨队头。',d);
        t.ask({type:'input',prompt:'若现在只从辅轨放行一节，能开出几号车？',answer:String(q[0]),
          derive:'辅轨只有一个出口，必须先放 '+q[0]+'。'+(q[0]===d?'恰好满足目标。':No<=d?'目标还在左侧，辅轨应等待。':'目标已被挡住。')});
      }
      if(q[0]===d){q.shift();out.push(d);show('out','辅轨队头 '+d+' 出站。',d);}
      else if(No<=d){
        while(No<d){q.push(No++);show('park','先把 '+q.at(-1)+' 送进辅轨。',d);}
        out.push(No++);show('direct','让 '+d+' 从主轨直出。',d);
      }else{show('blocked',d+' 已在辅轨且被队头 '+q[0]+' 挡住，无法完成。',d);return t.frames;}
    }
    show('done','所有车厢按目标顺序出站。');
    return t.frames;
  }, '', {exercises: [
    {"type":"input","prompt":"手推目标 4、1、3、2。第一节被挡住的目标车编号是多少？","answer":"3","derive":"4 直出后 No = 5，辅轨 [1,2,3]。1 出站后 2 在队头，3 不能越过它。"}
  ]});

  // 渲染器按栈底到栈顶接收数据。每步冻结一份快照，避免回填改写早先的等待帧。
  function workStack(title,frames,popped){
    return D.callstack(title,frames.map(f=>({...f,locals:f.locals?{...f.locals}:undefined})),{depthLabel:true,popped});
  }

  function factorialDemo(n,compare){
    const t=trace(),frames=[];
    let product=1,i=1;
    function show(mark,note,popped){
      const panel=workStack('阶乘工作栈',frames,popped);
      if(!compare)return t(mark,note,panel);
      t(mark,note,D.compare('同一个 '+n+'!，乘法何时发生？',
        {title:'普通递归',badge:'深度 '+frames.length,panels:[panel]},
        {title:'循环',badge:'O(1) 空间',panels:[facts('两个变量',['i',i],['product',product],
          ['进度',i>n?'循环结束，结果 '+product:'下一因子 '+i])]},
        '左边每深入一层，右边完成一次乘法。左边逐层返回时，右边已算完。'));
    }
    for(let k=n;k>=0;k--){
      const parent=frames.at(-1);
      if(parent){
        parent.state='waiting';
        parent.stage='暂停挂起，等待 fact('+k+') 返回结果';
        parent.resume='第 4 行：用返回值填 y，再执行第 5 行 return '+(k+1)+' * y';
      }
      frames.push({fn:'fact('+k+')',args:{n:k},locals:{x:'*',y:'*'},state:'active',stage:'检查递归出口 n == 0'});
      const f=frames.at(-1);
      if(k){
        f.locals={x:k-1,y:'待返回'};
        f.stage='即将调用 fact('+(k-1)+')';
        f.resume='第 4 行：等待 fact('+(k-1)+') 返回并赋值给 y';
        show('call','压入 '+f.fn+'，本层保留因子 '+k+'，准备暂停去算更小的阶乘。');
        if(!compare&&k===1)t.ask({type:'input',prompt:'下一步 fact(0) 刚入栈、还没返回时，共有几层 fact 帧？',
          answer:String(n+1),derive:'从 '+n+' 数到 0，两端都计入，共 '+(n+1)+' 层。'});
        if(compare){
          product*=i++;
          show('loop','右侧乘入 '+(i-1)+' 得 '+product+'，i 自增。左侧还没有执行乘法。');
        }
      }else{
        Object.assign(f,{state:'returning',ret:1,stage:'命中递归出口 n == 0，准备返回 1'});
        show('base','压入 fact(0)，不再调用下一层。此时 1 已算出，出口帧仍在栈中。');
        t.pin('递归出口');
        if(!compare&&n)t.ask({type:'choice',prompt:'销毁 fact(0) 后，谁在栈顶？它的 y 是多少？',options:[
          {id:'a',label:'fact(1)，y = 0',why:'0 是传入的参数。'},
          {id:'b',label:'fact(1)，y = 1',correct:true},
          {id:'c',label:'栈空',why:'调用 fact(0) 的那一层仍在等待。'}],derive:'最近的调用者 fact(1) 先恢复，接收 0! = 1。'});
      }
    }
    while(frames.length){
      const {fn,ret}=frames.pop(),p=frames.at(-1);
      const note=p?'恢复 '+p.fn+'，回填 y = '+ret+'。':'栈空，调用者收到 '+n+'! = '+ret+'。';
      if(p){
        p.locals.y=ret;
        p.state='active';
        delete p.resume;
        p.stage='已恢复到第 4 行并接收 y = '+ret+'，准备执行第 5 行 return '+p.args.n+' * '+ret;
      }
      show(p?'fill':'done','销毁 '+fn+'。'+note,{fn,ret,note});
      if(p){
        const k=p.args.n;
        p.ret=k*ret;
        p.state='returning';
        p.stage=k+' × '+ret+' = '+p.ret+'，准备返回';
        show('multiply',p.fn+' 只使用自己的 n 和刚收到的 y。'+p.stage+'。');
      }
    }
    return t.frames;
  }

  const factCode=String.raw`
long long fact(int n) {
  if(n==0) return 1; // @base
  int x=n-1; // @call
  long long y=fact(x); // @call,fill
  return n*y; // @multiply
} // @done
`;
  const call=L('recursion-stack',recursion,'递归条件、返回地址和工作栈','101–103、111–115',{
    diagram:'recursion-sticky-stack',
    caption:'从栈顶往下读便签。每张都写着 n，但只有栈顶这一张正在执行。',
    problem: "算 3! 时，为什么调用到 fact(0) 还记得要乘 3？",
    points: ["fact(3) 等 2!，fact(2) 等 1!，fact(1) 等 0!。每次调用把自己的参数和回来后要做的事留在栈里。",
      "0! 返回 1，按相反顺序完成 1×1、2×1、3×2，得到 6。参数要向出口缩小，否则调用无法结束。"],
    detailTitle: "沿返回地址恢复每一层",
    intuition:{mapping:[['一次调用的一张便签','独立栈帧，函数代码可以共用'],['便签上的空格','局部变量初值未知，课件用 * 表示'],['暂停处的书签','返回地址，指明调用者从哪里继续']],
      boundary:'直接递归是 f → f，间接递归是 f → g → f。两种路径都要有能到达的递归出口，且每轮都要让问题规模向出口缩小。'},
    formal:{paragraphs:['单链表也能递归定义。空链是出口，非空链是首结点加 next 指向的剩余链。单结点的 next 为 NULL，沿 next 每走一步就少一个结点。若有环，就不能保证走到空链。'],
      formulas:[{expr:'0! = 1，n! = n × (n−1)!（n > 0）',purpose:'把一次调用拆成一个小问题和一次待办乘法。',symbols:'n 为非负整数，x = n−1，y 接收 x!。',why:'每次减 1，恰好在 0 停下。空乘积取 1，回程的第一个因子才能保留。',example:'3! = 3 × (2 × (1 × 1)) = 6。'}],
      table:{headers:['工作栈保存的三项信息','以 fact(2) 等待 fact(1) 为例'],rows:[['返回地址','子调用完成后继续给本层 y 赋值'],['函数名与实参值','fact，n = 2'],['局部变量值','x = 1，y 从待返回变为 1']]}},
    walkthrough:['下行：fact(3) 留下 x = 2，fact(2) 另有 x = 1。压到 fact(0) 时四层共存，前三层都没完成乘法。','出口：fact(0) 准备交出 1。弹出它才轮到 fact(1) 接收 y = 1，算出 1 × 1 = 1。','上行：fact(2) 得到 1，返回 2。fact(3) 得到 2，返回 6。最后一帧销毁，调用者拿到 6。'],
    codeGuide:{vars:[['x','传给下一层的参数'],['y','仅在子调用结束后有值，出口不使用 x、y']],decisions:'将课件的 n * fact(n-1) 拆开写，便于观察赋值与乘法。图中把子调用的返回地址标在等待它的父帧上。'},
    summary:{core:'每次调用有独立的参数和局部变量，最近暂停的调用最先恢复。',relation:'工作栈按后进先出顺序保存未完成的调用。',whenToUse:'链表、树等可逐步缩小的结构。',whenNot:'深度可能超过栈容量时考虑循环。',pitfalls:'返回地址决定去哪里，返回值决定带回什么。',examFocus:'n 次乘法，峰值 n+1 帧，时间和辅助空间均为 O(n)。',realWorld:'调试器的调用栈可逐层查看同名变量。'}
  },factCode,[int('n','n',3,0,15)],({n})=>factorialDemo(n,false),'观察「正在返回」与下一步「已出栈」之间 y 的变化。',{exercises:[
    {type:'input',prompt:'fact(4) 中，fact(2) 刚销毁，栈顶的 y 已回填但还没乘。此时栈顶的 n × y 等于多少？',answer:'6',derive:'恢复 fact(3)，保留的 n 为 3，收到的 y 为 2! = 2。'},
    {type:'choice',prompt:'只保留 n == 0 出口，改成调用 fact(n−2)。从 3 开始为什么无法正常结束？',options:[
      {id:'a',label:'同名变量互相覆盖',why:'各层有独立的存储。'},{id:'b',label:'参数序列跳过了出口',correct:true}],derive:'3 → 1 → −1，已经越过 0。存在出口还要证明能够到达。'}
  ]});

  function hanoiDemo(n,manual){
    const t=trace(),pegs={A:Array.from({length:n},(_,i)=>n-i),B:[],C:[]},frames=[];
    let moves=0;
    function show(mark,note,popped){
      t(mark,note,...Object.keys(pegs).map(k=>row('柱 '+k+'（柱顶在右）',pegs[k])),
        facts('搬盘进度',['已移动',moves],['最少步数',2**n-1]),
        workStack(manual?'逻辑工作栈（顶层为 currArea，下方为 s 保存的父层）':'汉诺塔调用栈',frames,popped));
    }
    function enter(k,a,b,c,addr,mark){
      const args=manual?{nDisk:k,SourcePeg:a,AuxPeg:b,DestPeg:c}:{n:k,a,b,c};
      const stage=k<=1?'递归出口：'+(k?'直接搬一个盘':'空任务'):'阶段1：先借 '+c+' 把上面 '+(k-1)+' 个盘移到 '+b;
      frames.push({fn:(manual?'工作区':'hanoi')+'('+[k,a,b,c].join(', ')+')',args,
        locals:manual?{retAddr:addr}:undefined,state:'active',stage});
      show(mark,(manual?(mark==='start'?'保存入口副本，':'父工作区压入 s，')+'新工作区 retAddr = '+addr+'。':'进入新调用。')+stage+'。');
    }
    enter(n,'A','B','C',1,'start');
    if(n>1)t.ask(manual?{type:'input',prompt:'左子任务结束后要接着搬底盘。给左子工作区填哪个 retAddr？',
      answer:'2',derive:'L2 执行搬底盘，L3 会跳过这次移动。'}:
      {type:'input',prompt:'第一次递归调用的起点、中转、终点依次是哪三根柱？连续填三个大写字母。',
       answer:'ACB',derive:'小盘先去 B，只能借 C，因此调用 hanoi('+(n-1)+', A, C, B)。'});
    while(frames.length){
      const f=frames.at(-1);
      const {n:k,a,b,c}=manual?{n:f.args.nDisk,a:f.args.SourcePeg,b:f.args.AuxPeg,c:f.args.DestPeg}:f.args;
      if(k>1&&!f.phase){
        if(!manual)f.phase=2;
        f.state='waiting';
        f.stage='阶段1：暂停等待左子调用把 '+(k-1)+' 个盘移到 '+b;
        f.resume=manual?'L2：从 s 恢复后，把底盘从 '+a+' 移到 '+c:'第 9 行：左子调用返回后执行 moveDisk('+a+', '+c+')';
        enter(k-1,a,c,b,2,'left');
        continue;
      }
      if(k&&f.phase!==3){
        const disk=pegs[a].pop();
        pegs[c].push(disk);
        moves++;
        delete f.resume;
        f.stage=(k===1?'递归出口：':'阶段2：移动底盘，')+'盘 '+disk+' 从 '+a+' 到 '+c;
        show(k===1?'single':'move','第 '+moves+' 步。'+f.stage+'。');
        if(k===n)t.pin('最大盘到位');
        if(k>1){
          if(!manual)f.phase=3;
          f.state='waiting';
          f.stage='阶段3：暂停等待右子调用把 '+(k-1)+' 个盘从 '+b+' 移到 '+c;
          f.resume=manual?'L3：右子任务返回后，弹出并结束本工作区':'第 11 行：右子调用返回后结束本层并出栈';
          enter(k-1,b,a,c,3,'right');
          continue;
        }
      }
      f.state='returning';
      f.ret='void';
      f.stage=(k<=1?'递归出口，':'右侧已完成，')+'完成返回'+(manual?'，先保存 i = '+f.locals.retAddr:'');
      show(manual||k>1?'finish':k?'oneDone':'emptyDone',f.stage+'。本层不传数值，盘的位置已保留。');
      frames.pop();
      const p=frames.at(-1);
      if(p){
        p.state='active';
        delete p.resume;
        const resume=manual?f.locals.retAddr:p.phase;
        p.phase=resume;
        p.stage=resume===2?'恢复到阶段2：左子调用已完成，准备移动底盘':'恢复到阶段3：右子调用已完成，准备返回';
      }
      const note=(manual?'s.Pop(currArea) 后按 i 转到 L'+f.locals.retAddr+'。':'')+
        (p?'恢复 '+p.fn+'。'+p.stage:'栈空，全部 '+n+' 个盘已到 C，共移动 '+moves+' 次。');
      show('pop','销毁 '+f.fn+'。'+note,{fn:f.fn,ret:f.ret,note});
    }
    return t.frames;
  }

  const hanoi=L('hanoi',recursion,'汉诺塔的递归分解','104–110',{
    diagram:'hanoi-pegs',caption:'先看最大盘移动前的一刻。A 上只剩最大盘，C 必须空着，小盘只能全在 B。',
    problem: "三个盘从 A 搬到 C，最大盘什么时候才可以动？",
    points: ["先用 3 步把上面两个盘从 A 移到 B。第 4 步把最大盘从 A 移到 C。再用 3 步把 B 上两个盘搬到 C。",
      "每次只搬一个盘，大盘不能压小盘。两次子任务都少一个盘，但起点和借用柱不同，所以共用 3+1+3=7 步。"],
    detailTitle: "跟踪三根柱子的角色交换",
    intuition:{mapping:[['腾空起点上方和目标柱','借 C 将 n−1 个盘从 A 移到 B'],['移动露出的最大盘','从 A 直接移到 C'],['把小盘叠回去','借 A 将 n−1 个盘从 B 移到 C']],
      boundary:'一次子调用可以包含很多次合法移动。只有搬一个盘时才能一步完成。'},
    formal:{formulas:[{expr:'H(0) = 0，H(1) = 1，H(n) = 2H(n−1) + 1 = 2ⁿ − 1',purpose:'求三柱汉诺塔的最少移动次数。',symbols:'H(n) 只数搬盘，调用、等待和返回都不计步。',
      why:['① 空塔不用搬，单盘一步，故 H(0) = 0，H(1) = 1。','② 最大盘第一次动之前，必须把上面 n−1 个盘集中到另一柱。它最后一次动之后，还要把小盘叠回。这两段各至少 H(n−1) 步，最大盘至少动一次。三步分解恰好达到下界，故 H(n) = 2H(n−1) + 1。','③ 两边加 1，得 H(n) + 1 = 2[H(n−1) + 1]。','④ 连续展开 n 次，H(n) + 1 = 2ⁿ[H(0) + 1] = 2ⁿ，减去 1 即得闭式。'],
      example:'H(3) = 3 + 1 + 3 = 7。课件传说中的 64 个盘需要 2⁶⁴ − 1 次移动。'}]},
    walkthrough:['图 4-14 的三盘情形，左调用 hanoi(2,A,C,B) 依次搬 A→C、A→B、C→B。此时 C 已空。','左帧销毁，恢复原来的 a=A、c=C。第 4 步盘 3 从 A 到 C。','右调用 hanoi(2,B,A,C) 依次搬 B→A、B→C、A→C。右帧弹出后父层只需返回。'],
    codeGuide:{vars:[['n','本层负责的盘数'],['a、b、c','按起点、中转、终点排列，每层独立']],decisions:'左调用交换 b、c，右调用交换 a、b。沿用课件 n == 1 直接移动，另加 n == 0 处理空塔。'},
    summary:{core:'先确定最大盘何时能动，再递归安排两段小盘移动。',relation:'两次子调用依次执行，工作栈只保存当前路径。',whenToUse:'子问题的规则相同，只有规模与角色改变。',whenNot:'柱数变化时要重新推导最少步数。',pitfalls:'void 调用也要恢复返回地址。',examFocus:'时间 O(2ⁿ)，栈深 O(n)。',realWorld:'可按移动序列核对实体拼图的每一步。'}
  },String.raw`
void moveDisk(char a,char c) { cout<<a<<" -> "<<c<<'\n'; }
void hanoi(int n,char a,char b,char c) { // @start
  if(n==0) return; // @emptyDone
  if(n==1) {
    moveDisk(a,c); // @single
    return; // @oneDone
  }
  hanoi(n-1,a,c,b); // @left
  moveDisk(a,c); // @move
  hanoi(n-1,b,a,c); // @right
} // @finish,pop
`,[int('n','盘数',3,0,5)],({n})=>hanoiDemo(n,false),'盘号越大，盘越大。每根柱最右边是柱顶。',{exercises:[
    {type:'input',prompt:'令 G(n) = H(n) + 1，代入递推式后 G(n) = □ × G(n−1)。填系数。',answer:'2',derive:'2H(n−1) + 1 再加 1，恰好提出因子 2。'},
    {type:'input',prompt:'由 G(0) = 1 连续翻倍，H(5) 最少几步？',answer:'31',derive:'G(5) = 32，减去先前补的 1，得 31。'}
  ]});

  const tail=L('tail-recursion',recursion,'尾递归改循环','116–118',{
    diagram:'recursion-sticky-stack',caption:'每一张便签都保存一个还没乘的因子。若先乘再传下去，回来还有什么要做？',
    problem: "算 5!，能不能把要乘的数先乘好，再进入下一层？",
    points: ["把 tailFact 的参数写成 (n,acc)，(5,1) → (4,5) → (3,20) → (2,60) → (1,120) → (0,120)。n=0 时直接交回 120。",
      "普通递归返回后还要乘。尾递归先乘再传下去，回来就没别的工作了。右侧循环改按升序乘，product 依次为 1、2、6、24、120。"],
    detailTitle: "对照待乘因子与累积值",
    intuition:{mapping:[['先等小问题，再乘 n','普通递归，每层保留一项待办乘法'],['先把 n 乘进 acc，再交给下一层','尾递归，直接转交子调用的结果'],['从 1 开始逐项乘','循环，只更新 i 和 product']],
      boundary:'按第 117 页，尾递归只有一个递归调用点，调用是最后的动作。单向递归可以有多个末尾调用，参数由本层决定，彼此不依赖。还要检查结果是否需要合并。'},
    formal:{formulas:[{expr:'tailFact(n, acc) = acc × n!',purpose:'把回程的乘法移到调用之前。',symbols:'acc 保存已乘部分，n 是剩余规模。',why:'acc × n! = (acc × n) × (n−1)!。到 n = 0 时直接交出 acc。',example:'(3,1) → (2,3) → (1,6) → (0,6)。'}]},
    walkthrough:['左侧 fact(3) 下行保留 3、2、1 三个待乘因子，再加出口帧。右侧每轮结束时 product = i!（i 自增前），依次为 1、2、6。','左侧从 0! 返回才开始乘，右侧已结束。n = 0 时循环一次也不执行，初值 1 正好是答案。'],
    codeGuide:{vars:[['fact','课件 f 的展开写法，y 接收子结果'],['tailFact','用 acc 传递部分积'],['loopFact','i 从 1 递增到 n，product 从 1 起乘']],decisions:'普通递归返回后还要乘 n，必须保留待办信息。阶乘可调换因子顺序，因此升序循环与降序累乘结果相同。'},
    summary:{core:'判断尾递归要看子调用返回后还有没有运算。',relation:'递归把分解过程写得直观，循环可省去重复建帧。',whenToUse:'少量变量足以保存下一轮所需信息。',whenNot:'需要恢复多个分支时可改用显式栈。',pitfalls:'C++ 不保证尾调用优化，尾递归仍可能占 O(n) 栈空间。',examFocus:'普通递归和循环均耗时 O(n)，辅助空间分别为 O(n) 和 O(1)。',realWorld:'长序列的累计乘积可边读边更新。'}
  },factCode+String.raw`
long long tailFact(int n,long long acc=1) {
  if(n==0) return acc;
  return tailFact(n-1,acc*n);
}
long long loopFact(int n) {
  long long product=1;
  for(int i=1;i<=n;i++) product *= i; // @loop
  return product;
}
`,[int('n','n',5,0,15)],({n})=>factorialDemo(n,true),'左侧执行 fact，右侧执行 loopFact。中间的 tailFact 展示等价改写。',{exercises:[
    {type:'choice',prompt:'判断：return n * f(n-1) 是尾递归。',options:[{id:'t',label:'对',why:'return 中还有乘法。'},{id:'f',label:'错',correct:true}],derive:'只有子结果直接交给调用者时，才没有待办运算。'},
    {type:'input',prompt:'改错：product 初始化为 0 会让所有阶乘都变成 0。应改为几？',answer:'1',derive:'乘法单位元是 1，也能覆盖零次循环。'}
  ]});

  const fibonacci=L('fibonacci',recursion,'斐波那契与消除重复计算','119–121',{
    diagram:'fib-overlap-tree',caption:'沿左支找到 Fib(2)，再看根的右支。同一个 Fib(2) 连同两个孩子一起被重算。',
    problem: "Fib(4) 的结果是 3，为什么演示出现了 9 次调用？",
    points: ["Fib(4) 拆成 Fib(3) 和 Fib(2)，而 Fib(3) 又需要 Fib(2)。两次 Fib(2) 都从头算 1+0。",
      "记录刚算出的相邻两项，就能从 0、1 依次推出 1、2、3。这样不重复展开子树，也不必保留所有旧值。"],
    detailTitle: "按调用编号找重复子树",
    intuition:{mapping:[['树的每个结点','一次调用，同一下标可能出现多次'],['根到当前结点的路径','同时在栈的调用'],['纸上保留最近两项','滚动计算下一项，用过就向前移一格']],
      boundary:'Fib(n−1) 与 Fib(n−2) 的参数都可由 n 决定，但结果还要相加。朴素递归会反复展开相同子树。'},
    formal:{paragraphs:['Fib(0) = 0，Fib(1) = 1。n ≥ 2 时，Fib(n) = Fib(n−1) + Fib(n−2)。'],
      formulas:[{expr:'NumberOfCall(n) = 2·Fib(n+1) − 1 = O(2ⁿ)',purpose:'算清朴素递归的调用总数，包括根和出口。',symbols:'记 C(n) = NumberOfCall(n)，每次进入函数计一次。',
      why:['① C(0) = C(1) = 1。其余每个结点包含自身和两棵子树，C(n) = 1 + C(n−1) + C(n−2)。','② 令 S(n) = C(n) + 1，则 S(n) = [C(n−1)+1] + [C(n−2)+1] = S(n−1) + S(n−2)。','③ S(0) = S(1) = 2，恰好是 Fib(1)、Fib(2) 的两倍。递推相同，故 S(n) = 2·Fib(n+1)。','④ 减 1 得 C(n) = 2·Fib(n+1) − 1。每两级规模增长时调用数至少翻倍，而每层至多是上一层的两倍，故呈指数增长，O(2ⁿ) 是上界。'],
      example:'Fib(5) = 5，故 C(4) = 2 × 5 − 1 = 9。树上有九个结点，最长路径只有四层。'}]},
    walkthrough:['图 4-17 按先左后右进入：① Fib(4) → ② Fib(3) → ③ Fib(2)。④ Fib(1) 和 ⑤ Fib(0) 分别返回 1、0，③ 相加得 1。','⑥ Fib(1) 返回 1，② 得 2。根的右支 ⑦ Fib(2) 又调用 ⑧ Fib(1)、⑨ Fib(0)，重复了 ③ 的整棵子树。最终 2 + 1 = 3。','滚动法从 (0,1) 出发，依次得到 (1,1)、(1,2)、(2,3)。只做三次加法。'],
    codeGuide:{vars:[['twoback、oneback','第 i 轮开始时的 Fib(i−2)、Fib(i−1)'],['current','先求两项之和，再依次更新旧项'],['left、right','递归帧中分开接收两个子结果']],decisions:'分两句调用以固定演示顺序。迭代先处理 n ≤ 1，避免读到未赋值的 current。'},
    summary:{core:'重复计算来自不同路径到达相同子问题。',relation:'调用树含全部历史，工作栈只含未退出的路径。',whenToUse:'只需最后一项且每项只依赖前两项时用滚动法。',whenNot:'需要随时查询所有旧项时可保留整张表。',pitfalls:'先覆盖 twoback 再求和会把 oneback 加两次。',examFocus:'朴素递归时间 O(2ⁿ)、栈 O(n)。迭代时间 O(n)、辅助空间 O(1)。',realWorld:'连续计算只依赖前两期的数列时可以复用存储。'}
  },String.raw`
long long Fib(int n) { // @enter
  if(n<=1) return n; // @base
  long long left=Fib(n-1); // @left,fillLeft
  long long right=Fib(n-2); // @right,fillRight
  return left+right; // @sum
} // @done
long long iterate(int n) {
  if(n<=1) return n; // @base
  long long twoback=0, oneback=1, current;
  for(int i=2;i<=n;i++) {
    current=twoback+oneback; // @loop
    twoback=oneback; // @loop
    oneback=current; // @loop
  }
  return current;
}
`,[int('n','n',4,0,8)],({n})=>{
    const t=trace(),frames=[],counts=Array(n+1).fill(0);
    let calls=0,i=2,twoback=0,oneback=1,current;
    function show(mark,note,popped){
      const stats=counts.map((count,k)=>['Fib('+k+')',count,Math.max(0,count-1)]);
      t(mark,note,D.compare('求 Fib('+n+')',
        {title:'树形递归',badge:calls+' 次调用 · 深度 '+frames.length,panels:[
          workStack('当前路径',frames,popped),table('相同下标从第二次起算重复',['子问题','累计','重复'],stats)]},
        {title:'滚动迭代',badge:i>n?'完成':'下一轮 i = '+i,panels:[n<=1?facts('直接返回',['结果',n]):
          facts('已完成 '+(i-2)+' 轮',['twoback',twoback],['oneback',oneback],['current',current??'*'])]},
        '每进入一个递归结点，右侧至多推进一轮。右侧完成后保留结果。'));
    }
    function visit(k,slot){
      const parent=frames.at(-1);
      if(parent){
        parent.state='waiting';
        parent.stage='等待 Fib('+k+') 返回，赋给 '+slot;
      }
      counts[k]++;
      calls++;
      const fn=(calls<=9?'①②③④⑤⑥⑦⑧⑨'[calls-1]:'#'+calls)+' Fib('+k+')';
      const f={fn,args:{n:k},locals:{left:'*',right:'*'},stage:'检查出口',state:'active'};
      frames.push(f);
      show(slot||'enter','进入 '+fn+'。这是该下标第 '+counts[k]+' 次调用。');
      if(!parent&&k>=2)t.ask({type:'input',prompt:'若每项只算一次，从 i = 2 到 '+n+' 需要几轮加法？',answer:String(n-1),derive:'两个初值已知，包含首尾共 '+(n-1)+' 轮。'});
      if(i<=n){
        current=twoback+oneback;
        const note='第 i = '+i+' 轮，先算 '+twoback+' + '+oneback+' = '+current+'，再移动两项。';
        twoback=oneback;
        oneback=current;
        i++;
        show('loop',note);
      }
      if(k>1){
        visit(k-1,'left');
        visit(k-2,'right');
        f.ret=f.locals.left+f.locals.right;
        f.stage=f.locals.left+' + '+f.locals.right+' = '+f.ret+'，准备返回';
      }else{
        f.ret=k;
        f.stage='命中递归出口，返回 '+k;
      }
      f.state='returning';
      show(k>1?'sum':'base',fn+' '+f.stage+'。');
      frames.pop();
      const note=parent?'恢复 '+parent.fn+'，回填 '+slot+' = '+f.ret+'。':'栈空，共调用 '+calls+' 次，结果为 '+f.ret+'。';
      if(parent){
        parent.state='active';
        parent.locals[slot]=f.ret;
        parent.stage=slot==='left'?'保留 left，下一步求 right':'两项齐备，下一步相加';
      }
      show(!parent?'done':slot==='left'?'fillLeft':'fillRight','销毁 '+fn+'。'+note,{fn,ret:f.ret,note});
    }
    visit(n);
    return t.frames;
  },'默认 n = 4 对应图 4-17。序号按进入函数的先后排列。',{exercises:[
    {type:'input',prompt:'Fib(4) 中，Fib(1) 一共被调用几次？',answer:'3',derive:'④、⑥、⑧ 各一次，其中两次属于重复调用。'},
    {type:'input',prompt:'已知 Fib(6) = 8，朴素计算 Fib(5) 共调用几次？',answer:'15',derive:'2 × Fib(6) − 1 = 16 − 1 = 15。'}
  ]});

  const explicit=L('explicit-stack',recursion,'用显式栈模拟汉诺塔','122–125',{
    diagram:'hanoi-pegs',caption:'仍按相同规则搬盘。留意三根柱都没变、工作区却变化的步骤。',
    problem: "不用递归搬三个盘，做完左半部分怎样知道该回哪一步？",
    points: ["先把三盘任务的盘数、柱子和返回位置压栈，再把当前工作区改成两盘任务。若先改工作区，原来的信息就丢了。",
      "子任务结束后弹出记录，按返回标记决定移动大盘还是结束本层。栈空时七次移动已完成，三个盘都在 C。"],
    detailTitle: "逐次恢复工作区和返回标记",
    intuition:{mapping:[['正在执行的任务','当前工作区 currArea'],['暂时搁下的任务','LinkStack<Datatypes> s 保存参数和返回地址的副本'],['子任务结束时交回的路标','先取出 i = currArea.retAddr，再恢复父工作区']],
      boundary:'图中栈顶是当前工作区，下方是已保存的父层。课件额外压入的入口副本供最后一次 Pop 使用，不重复计作一层调用。'},
    formal:{paragraphs:['一个 Datatypes 记录盘数、三根柱的角色和本层结束时的返回地址。循环用 start、L2、L3 表示当前执行位置。给子任务的 retAddr 决定它退出后父层从哪里继续。'],
      table:{headers:['子任务的 retAddr','恢复后的去向','下一步'],rows:[['1（根）','L1','退出整个算法'],['2（左）','L2','搬父层底盘，再处理右侧'],['3（右）','L3','父层也已完成，继续弹栈']]}},
    walkthrough:['两盘起步。根记录 (1,2,A,B,C)，保存副本后左工作区改成 (2,1,A,C,B)。盘 1 从 A 到 B。','先记 i = 2，再弹出父记录恢复 (1,2,A,B,C)。进入 L2，盘 2 从 A 到 C。','保存父记录，右工作区为 (3,1,B,A,C)。盘 1 从 B 到 C。按 3 回到 L3，再按根的 1 转到 L1 退出。'],
    codeGuide:{vars:[['nDisk','本层盘数'],['SourcePeg、AuxPeg、DestPeg','起点、中转、终点'],['retAddr、i','本层的返回标签与弹栈前暂存的标签']],decisions:'把课件的 goto 改写成循环中的分支。start 对应进入子任务，L2 对应搬底盘，L3 与单盘出口共用弹栈代码。先 Push 再改参数，才能恢复原值。'},
    summary:{core:'显式保存参数和返回位置，循环就能按递归次序执行。',relation:'每次恢复工作区对应一次调用返回，void 只交还控制权。',whenToUse:'分支完成后需要从不同语句继续。',whenNot:'只需更新固定几个变量时直接循环更简单。',pitfalls:'先 Pop 再读 retAddr 会误读父层的返回地址。',examFocus:'移动 2ⁿ − 1 次，时间 O(2ⁿ)，显式栈空间 O(n)。',realWorld:'非递归深度优先遍历也要记住下一条待访问的边。'}
  },String.raw`
struct Datatypes {
  short int retAddr;
  int nDisk;
  char SourcePeg, AuxPeg, DestPeg;
};
void SimuTowers(int n,char A,char B,char C) {
  LinkStack<Datatypes> s;
  Datatypes currArea{1,n,A,B,C}; // @start
  s.Push(currArea); // 入口副本 // @start
  short int i;
  while(true) {
    if(currArea.nDisk>1) {
      s.Push(currArea); // @left
      --currArea.nDisk; // @left
      swap(currArea.AuxPeg,currArea.DestPeg); // @left
      currArea.retAddr=2; // @left
      continue;
    }
    if(currArea.nDisk==1)
      cout<<currArea.SourcePeg<<" -> "<<currArea.DestPeg<<'\n'; // @single
    do { // L3 或出口
      i=currArea.retAddr; // @finish
      s.Pop(currArea); // @pop
      if(i==1) return; // L1
    } while(i==3);
    // L2
    cout<<currArea.SourcePeg<<" -> "<<currArea.DestPeg<<'\n'; // @move
    s.Push(currArea); // @right
    --currArea.nDisk; // @right
    swap(currArea.SourcePeg,currArea.AuxPeg); // @right
    currArea.retAddr=3; // @right
  }
}
`,[int('n','盘数',3,0,5)],({n})=>hanoiDemo(n,true),'对照递归版观察同一盘号的移动顺序。retAddr 表示本层结束后要去的位置。',{exercises:[
    {type:'input',prompt:'右子任务返回后，父层也该结束。右子任务的 retAddr 应为几？',answer:'3',derive:'L3 继续恢复上一层。误填 2 会重复搬底盘。'},
    {type:'input',prompt:'根的左子任务结束时，若先 Pop 再读 currArea.retAddr，会误读成几？',answer:'1',derive:'Pop 已用根记录覆盖工作区，根的地址 1 会让程序提前退出。'}
  ]});

  const templateLesson=(group,subgroup)=>(id,title,pages,...body)=>
    Object.assign(L(id,group,title,pages,...body),{subgroup});
  const seqStackLesson=templateLesson(stack,'SeqStack 顺序栈类定义与全套实现');
  const linkStackLesson=templateLesson(stack,'LinkStack 链栈类定义与全套实现');
  const seqQueueLesson=templateLesson(queue,'SeqQueue 循环队列类定义与全套实现');
  const linkQueueLesson=templateLesson(queue,'LinkQueue 链式队列类定义与全套实现');
  const {ring:ringPanel}=D;
  const statusCode='enum Status { SUCCESS, FAIL, UNDER_FLOW, OVER_FLOW, RANGE_ERROR, NOT_PRESENT, ENTRY_FOUND };';
  const defaultSizeCode='constexpr int DEFAULT_SIZE = 1000;';
  const nodeCode=`template <class ElemType>
struct Node {
  ElemType data;
  Node<ElemType> *next;
  Node() : data{}, next(nullptr) {}
  Node(const ElemType &item, Node<ElemType> *link = nullptr) : data(item), next(link) {}
};`;

  function arrayCopyFrames(mode,source,used,metadata){
    const t=trace(), target=Array(source.length).fill(null);
    const sourcePanel=i=>row('源对象的堆块 A',source,i);
    const show=(mark,note,...panels)=>t(mark,note,sourcePanel(),...panels);
    if(mode==='self'){
      const identity=facts('对象身份',['源对象地址','A 对应的对象'],['this','A 对应的对象'],['堆块','A']);
      show('guard','源和目标是同一个对象。地址相等，跳过整个赋值分支。',identity);
      show('copyReturn','返回原对象的引用，仍由它持有堆块 A。',identity);
      return t.frames;
    }
    if(mode==='assign')
      show('guard','两个对象的地址不同。目标还持有自己的旧堆块 B。',row('目标旧堆块 B',[-1,null]));
    show('copyStart','按源容量分配独立堆块 C，先把槽位准备好。',row('新堆块 C',target));
    for(const i of used){
      target[i]=source[i];
      t('copySlot','有效槽 '+i+' 的 '+source[i]+' 从 A 复制到 C。',sourcePanel(i),row('新堆块 C',target,i));
    }
    if(mode==='assign'){
      show('release','新副本已经准备好，delete []elems 归还目标原来的堆块 B。',
        row('等待交接的堆块 C',target),facts('旧堆块',['B','已释放']));
      show('adopt','目标接管 C，临时对象的 elems 置为 nullptr，析构时安全跳过释放。',row('目标堆块 C',target));
    }
    show(mode==='assign'?'copyReturn':'copyDone',
      mode==='assign'?'return *this 返回目标对象的引用。A 与 C 分别由两个对象持有。':'拷贝构造完成。A 与 C 分别由两个对象持有。',
      row('目标堆块 C',target),facts('两者各自保存的字段',...metadata));
    return t.frames;
  }

  const seqStackSlots=(slots,top,active=top)=>
    row('堆数组 elems',slots,active,top<0?{}:{[top]:'top = '+top},false,
      Object.fromEntries(slots.map((_,i)=>[i,i>top?'muted':''])));
  const stackCapacity=(value=5)=>int('cap','栈容量 maxSize',value,0,10);
  const stackValues=()=>list('a','当前元素（从栈底到栈顶）','12, 9, 5',10);
  const stackOp=()=>pick('op','操作','push',{push:'Push 入栈',top:'Top 取顶',pop:'Pop 出栈'});
  const inputItem=()=>int('value','待加入的元素',7,-99999,99999);

  const seqStackClass=seqStackLesson('seqstack-class-def','1. SeqStack 类模板定义与构造/析构','11、13–15',{
    diagram: 'stack-box',
    caption: "底格下标是 0。标尺在底格外的 −1 时，整排槽都还没进入有效区。",
    problem: "刚申请五个槽，为什么 top 已经是 −1？",
    points: ["构造函数记录 maxSize=5，让 elems 指向数组。还没有元素可读，因此 top 停在第 0 格之前。",
      "第一项入栈才把 top 加到 0。即使从未入栈，析构时也要用 delete[] 释放整块数组。"],
    detailTitle: "核对对象成员与数组寿命",
    intuition: {mapping: [["盘架总格数","maxSize"],["已用的最高格","top"]],
      boundary: "分配空间与压入元素分开进行。"},
    formal: {formulas: [
      {expr: "−1 ≤ top < maxSize", purpose: "确定初始化范围。",
       symbols: "maxSize 计槽数，top 记下标。", why: "第一个有效下标为 0，最后一个为容量减一。没有元素时向前退一格。",
       example: "容量 5 时 top 初值为 −1，最大为 4。"}
    ]},
    walkthrough: ["`SeqStack<int>` 把 `ElemType` 定为 `int`。对象自己记三笔账：`top` 是顶盘的下标，`maxSize` 是槽数，`elems` 保存堆数组首地址。公开的 11 个成员管建栈、拆栈、查询和修改，也负责复制整套存储。","初始化列表把 `top` 设成 −1，把 `size` 记入 `maxSize`，令 `elems` 从 `nullptr` 开始。容量校验通过后，`new ElemType[maxSize]` 创建一排连续槽，返回的首地址才交给 `elems`。对象离开作用域时，`delete []elems` 成对归还这排槽。"],
    codeGuide: {vars: [["ElemType","元素类型"],["elems","由对象负责释放的数组首地址"]],
      decisions: ["初始化列表先将 elems 置空，首次分配前无需删除。","0 ≤ `size`，容量为 0 时空栈无法再入栈。对象固定字段占 O(1)，堆区占 O(maxSize) 个元素槽。对 `int`，构造没有逐格写值。类类型按容量默认构造，析构也会逐元素调用析构函数。"]},
    summary: {
      core: "构造建立空栈，析构释放数组。",
      relation: "new[] 和 delete[] 成对。",
      whenToUse: "最大深度已知。",
      whenNot: "深度无界时可能早满。",
      pitfalls: "PPT 第 14 页在首次赋值前执行 `if (elems != NULL) delete []elems;`。普通局部对象的 `elems` 此时是未初始化的指针，连拿它与空指针比较就可能触发未定义行为。",
      examFocus: "区分容量与初始长度。",
      realWorld: "用对象生命周期管理临时缓冲区。"
    }
  },`${statusCode}
${defaultSizeCode}

template <class ElemType>
class SeqStack {
protected:
  int top;
  int maxSize;
  ElemType *elems;
public:
  SeqStack(int size = DEFAULT_SIZE);
  virtual ~SeqStack();
  int GetLength() const;
  bool IsEmpty() const;
  void Clear();
  Status Push(const ElemType e);
  Status Top(ElemType &e) const;
  Status Pop(ElemType &e);
  void Traverse(void (*Visit)(const ElemType &)) const;
  SeqStack(const SeqStack<ElemType> &s);
  SeqStack<ElemType>& operator=(const SeqStack<ElemType> &s);
};

template <class ElemType>
SeqStack<ElemType>::SeqStack(int size)
  : top(-1), maxSize(size), elems(nullptr) { // 建立空栈，避免读取未初始化成员 // @init
  if (size < 0) throw std::invalid_argument("negative stack capacity");
  elems = new ElemType[maxSize]; // 只申请槽，不增加有效长度 // @allocate
}

template <class ElemType>
SeqStack<ElemType>::~SeqStack() {
  delete []elems; // 释放本对象拥有的存储 // @destroy
}
`,[stackCapacity(),pick('mode','观察阶段','construct',{construct:'构造空栈',destroy:'析构释放'})],({cap,mode})=>{
    const t=trace();
    t('init','构造先初始化成员，top = −1，elems 暂为 nullptr。',
      facts('对象字段',['top',-1],['maxSize',cap],['elems','nullptr']));
    t('allocate','new ElemType[maxSize] 申请 '+cap+' 个槽。有效元素仍有 0 个。',
      seqStackSlots(Array(cap).fill(null),-1),facts('对象字段',['top',-1],['maxSize',cap],['elems','堆块 A']));
    if(mode==='destroy')t('destroy','delete []elems 释放堆块 A，对象的生命周期随析构结束。',
      facts('内存状态',['堆块 A','已释放']));
    return t.frames;
  }, '', {exercises: [
    {"type":"input","prompt":"新建 SeqStack<int> s(5)，长度是多少？","answer":"0","derive":"5 是容量，top 初值为 −1。"}
  ]});

  const seqStackStatus=seqStackLesson('seqstack-status-traverse','2. 状态、清空与从顶到底遍历：GetLength / IsEmpty / Clear / Traverse','16–18、22',{
    diagram: 'stack-box',
    caption: "数长度要把底层第 0 格算上。遍历按图中的取盘方向，从上向下。",
    problem: "按 12、9、5 的顺序压栈，遍历会先输出谁？",
    points: ["top=2。让 i 从 2 降到 0，依次访问 5、9、12；i 变成 −1 时退出。",
      "移动的是局部下标 i，top 仍为 2。若把 top 本身减到 −1，就把遍历变成了清空。"],
    detailTitle: "对照遍历与 Clear 后的状态",
    intuition: {mapping: [["固定标尺","成员 top"],["移动的手指","局部变量 i"]],
      boundary: "遍历只读有效槽，清空才改变有效区。"},
    formal: {formulas: [
      {expr: "i = top, …, 0", purpose: "确定访问方向和次数。",
       symbols: "i 为有符号下标。", why: "从最高有效槽开始递减，包含下标 0，恰好访问 top+1 项。",
       example: "top=2 时按 2、1、0 访问；top=−1 时直接结束。"}
    ]},
    walkthrough: ["有 12、9、5 三只盘子时，对应下标 0、1、2，`top` 是 2。`GetLength()` 直接交回 `top + 1`，`IsEmpty()` 比较 `top == -1`。","`Clear()` 把 `top` 写回 −1，数组地址和容量仍留在对象手里。`Traverse` 另用 `i` 从 `top` 起步，每轮先把 `elems[i]` 交给 `Visit`，再令 `i--`，到 −1 停。传入 `Write<int>` 时，它每次打印一个值和一个空格。原来的 `top` 全程留在原位。"],
    codeGuide: {vars: [["Visit","访问一个元素的回调"],["Write","打印回调的具体实现"]],
      decisions: ["查询和遍历用 const。Clear 改写成员，不能加 const。","长度、判空和清空各 O(1)，遍历访问 n 项，除回调本身耗时外是 O(n)，辅助空间 O(1)。空栈的 `i` 一开始就是 −1，回调执行 0 次。"]},
    summary: {
      core: "长度看 top+1，判空看 −1。",
      relation: "遍历与连续 Pop 的次序相同。",
      whenToUse: "无损检查栈内容。",
      whenNot: "Clear 无法立即归还堆数组。",
      pitfalls: "PPT 第 22 页把类限定名写成了 `SqStack`，应为 `SeqStack`。`Clear()` 只结束元素在栈中的逻辑有效期，数组槽中的对象仍存活。",
      examFocus: "循环条件 i > 0 会漏掉栈底。",
      realWorld: "调试时打印调用记录。"
    }
  },`template <class ElemType>
int SeqStack<ElemType>::GetLength() const {
  return top + 1; // 返回有效元素数 // @length
}

template <class ElemType>
bool SeqStack<ElemType>::IsEmpty() const {
  return top == -1; // 空栈没有可读的顶 // @empty
}

template <class ElemType>
void SeqStack<ElemType>::Clear() {
  top = -1; // 保留数组供下次使用 // @clear
}

template <class ElemType>
void SeqStack<ElemType>::Traverse(void (*Visit)(const ElemType &)) const {
  for (int i = top; i >= 0; i--) // 先检查是否还有有效元素 // @loop
    (*Visit)(elems[i]); // 按栈顶到栈底顺序访问 // @visit
}

template <class ElemType>
void Write(const ElemType &e) {
  std::cout << e << ' '; // 按栈顶到栈底顺序访问 // @visit
}
`,[stackValues(),pick('op','操作','traverse',{length:'GetLength 求长度',empty:'IsEmpty 判空',clear:'Clear 清空',traverse:'Traverse 遍历'})],({a,op})=>{
    const t=trace(),slots=[...a,...Array(Math.max(0,Math.min(2,10-a.length))).fill(null)];
    let top=a.length-1;
    const seen=[];
    const show=(mark,note,i)=>t(mark,note,seqStackSlots(slots,top,i),
      facts('状态',['top',top],['长度',top+1],['空栈',top===-1],['Write 输出',seen.join(' ')||'（空）']));
    if(op==='length')show('length',top+' + 1 = '+a.length+'，这就是元素数。');
    if(op==='empty')show('empty','top == −1 的比较结果是 '+(top===-1)+'。');
    if(op==='clear'){
      if(a.length)show('clear','清空前 top 指着最后一项，准备撤掉整段有效区。');
      top=-1;
      show('clear','只写 top = −1。整排堆槽保留，旧值用灰色表示。');
    }
    if(op==='traverse'){
      show('loop','i 从 top = '+top+' 开始，原来的 top 不动。',top);
      for(let i=top;i>=0;i--){
        seen.push(slots[i]);
        show('visit','i = '+i+'，Write 输出 '+slots[i]+'，随后 i 减 1。',i);
      }
      show('loop','i = −1，条件 i >= 0 为假，结束遍历。',[]);
    }
    return t.frames;
  }, '', {exercises: [
    {"type":"input","prompt":"从底到顶为 12、9、5，遍历后 top 是多少？","answer":"2","derive":"只有 i 走到 −1，三个值仍在栈中。"}
  ]});

  const seqStackOps=seqStackLesson('seqstack-push-top-pop','3. 入栈、取顶与出栈：Push / Top / Pop','19–21',{
    diagram: 'stack-box',
    caption: "顶口是唯一操作位置。新元素写到旧顶上方一格，弹出时先用旧下标取值。",
    problem: "容量为 4，已有 12、9、5，压入 7 应先写还是先移动 top？",
    points: ["top 还指向下标 2 的 5。先用 `++top` 移到 3，再写 7。若先写，原来的 5 就被覆盖了。",
      "Top 只读 7。Pop 先取 7，再用 `top--` 退回 2。两者都要先判空，压栈前则要判满。"],
    detailTitle: "比较前置递增和后置递减",
    intuition: {mapping: [["操作回执","Status"],["接收值的位置","引用参数 e"]],
      boundary: "失败时不改 top。只有成功取顶或出栈才写输出参数。"},
    formal: {formulas: [
      {expr: "Push 用 ++top，Pop 用 top--", purpose: "选择正确的槽。",
       symbols: "前置给新下标，后置给旧下标。", why: "新元素需要下一空位；弹出的元素就在当前栈顶。",
       example: "top=2 时 Push 写 3。从相同初态 Pop 则读 2，最后 top=1。"}
    ]},
    walkthrough: ["`top == maxSize - 1` 时顶上再无空格，`Push` 直接返回 `OVER_FLOW`。还有空位时，`++top` 先把标尺向上挪一格，再用新下标写 `e`。","`Top` 和 `Pop` 先问 `IsEmpty()`，空时交回 `UNDER_FLOW`，调用者的接收变量 `e` 保留原值。取顶执行 `e = elems[top]`，标尺停在原位。出栈的 `top--` 为下标表达式提供旧值，`top` 自减，整条语句把旧栈顶值交给 `e`。三项成功都返回 `SUCCESS`。"],
    codeGuide: {vars: [["maxSize−1","最大合法下标"],["e","Push 输入或 Top、Pop 输出"]],
      decisions: ["先判边界再访问。课件假设元素赋值正常完成。","每项只访问一个槽，按元素赋值计 O(1)，额外空间 O(1)。容量为 0 时 `top` 与 `maxSize - 1` 同为 −1，入栈判满仍成立。"]},
    summary: {
      core: "Top 保留元素，Pop 移除元素。",
      relation: "两者空栈都返回 UNDER_FLOW。",
      whenToUse: "先预览再决定是否弹出。",
      whenNot: "无法直接删除中间元素。",
      pitfalls: "若把出栈写成 `elems[--top]`，会取到下面一项，只有一项时还会下标越界。`top--` 保证用旧下标，别把口诀理解成 `e` 的赋值一定先于自减副作用。",
      examFocus: "分别写出 Status、e 和 top。",
      realWorld: "先查看待撤销操作，确认后移除。"
    }
  },`template <class ElemType>
Status SeqStack<ElemType>::Push(const ElemType e) {
  if (top == maxSize - 1) return OVER_FLOW; // 满时不能再递增 // @full
  elems[++top] = e; // 先定位新槽，再写值 // @raise,write
  return SUCCESS; // @pushSuccess
}

template <class ElemType>
Status SeqStack<ElemType>::Top(ElemType &e) const {
  if (IsEmpty()) return UNDER_FLOW; // 失败时不写 e // @topUnder
  e = elems[top]; // 只读，保留栈顶 // @read
  return SUCCESS; // @topSuccess
}

template <class ElemType>
Status SeqStack<ElemType>::Pop(ElemType &e) {
  if (IsEmpty()) return UNDER_FLOW; // 空栈时不能读顶 // @popUnder
  e = elems[top--]; // 用旧下标取值，栈顶退一格 // @old,lower
  return SUCCESS; // @popSuccess
}
`,[stackCapacity(4),stackValues(),stackOp(),inputItem()],({cap,a,op,value})=>{
    check(a.length<=cap,'当前元素数不能超过栈容量。');
    const t=trace(),slots=[...a,...Array(cap-a.length).fill(null)];
    let top=a.length-1,output=null;
    const show=(mark,note,i,status='等待')=>t(mark,note,seqStackSlots(slots,top,i),
      facts('寄存状态',['top',top],['maxSize',cap],['输出 e',output],['Status',status]));
    if(op==='push'){
      if(top===cap-1)show('full','top == maxSize − 1，拒绝入栈。',top,'OVER_FLOW');
      else{
        top++;
        show('raise','++top 先把栈顶移到新下标 '+top+'，这条语句还要给该槽写值。',top);
        slots[top]=value;
        show('write','elems[++top] 用新下标 '+top+' 写入 '+value+'。',top);
        show('pushSuccess','写入完成，返回 SUCCESS。',top,'SUCCESS');
      }
    }else if(top<0)show(op==='top'?'topUnder':'popUnder','空栈没有可读的槽，输出参数未写入。',[],'UNDER_FLOW');
    else{
      const old=top;
      if(op==='pop'){
        show('old','下标表达式 top-- 提供旧下标 '+old+'，本次将访问该槽。',old);
        top--;
        output=slots[old];
        show('lower','top 自减到 '+top+'，e 取得旧槽的 '+output+'，旧槽退出有效区。',old);
      }else{
        output=slots[old];
        show('read','取顶读到 '+output+'，top 保持 '+top+'。',old);
      }
      show(op==='top'?'topSuccess':'popSuccess','输出 e = '+output+'，返回 SUCCESS。',top,'SUCCESS');
    }
    return t.frames;
  }, '', {exercises: [
    {"type":"input","prompt":"容量 0 时 Push(7) 返回哪个 Status？","answer":"OVER_FLOW","derive":"top 与 maxSize−1 同为 −1，判满成立。"}
  ]});

  const copyMode=()=>pick('mode','复制场景','copy',{copy:'深拷贝构造',assign:'普通赋值',self:'自赋值拦截'});
  const seqStackCopy=seqStackLesson('seqstack-copy-assign','4. 深拷贝构造与赋值运算符 operator=','13',{
    diagram: 'seqlist-deep-copy',
    caption: "右图每个对象都有独立的堆块，按相同下标抄有效值。",
    problem: "五槽栈里只有 12、9、5，复制时要读几项？",
    points: ["给副本申请五个槽，只复制下标 0、1、2，再让副本的 top 也等于 2。空余两格不属于栈。",
      "若只复制首地址，两次析构可能释放同一数组。已有对象做赋值，还要在处理旧空间前检查自赋值。"],
    detailTitle: "核对两个栈各自的所有权",
    intuition: {mapping: [["另备同规格架子","分配独立数组"],["照原格号摆放","按下标复制"]],
      boundary: "这是第 13 页接口的扩展。数组独立，元素复制语义取决于 ElemType。"},
    formal: {formulas: [
      {expr: "复制次数 = s.top + 1", purpose: "区分申请槽数与赋值次数。",
       symbols: "s 是源栈，i 是复制下标。", why: "只读闭区间 [0,s.top]，剩余槽没有有效数据。",
       example: "容量 5、top=2 时申请 5 格，赋值 3 次。"}
    ]},
    walkthrough: ["`SeqStack<int> b(a)` 要给新对象 `b` 另备一排槽。只抄首地址会让两个对象都以为自己拥有同一块数组，一方析构后另一方的指针就悬空。","拷贝构造委托给 `SeqStack(s.maxSize)`，随后把 `0..s.top` 的有效元素抄到同号槽位，最后记录 `top`。`b = a` 调用 `b.operator=(a)`，`this` 指向 `b`，`&s` 是右侧 `a` 的地址。不同才先备副本、释放目标旧数组、接管副本数组。`return *this` 按引用交回左侧对象。"],
    codeGuide: {vars: [["this / &s","目标地址与源地址"],["copy","临时拥有新数组的副本"]],
      decisions: ["接管后将 copy.elems 置空，防止临时对象析构时再次释放数组。","对 `int`，普通复制按有效元素数 n 做 O(n) 次写入，另占 O(maxSize) 个槽。自赋值只比较地址，O(1)。空栈也能复制，循环执行 0 次。"]},
    summary: {
      core: "同值、同容量、不同数组。",
      relation: "结合析构、拷贝构造和赋值考虑所有权。",
      whenToUse: "需要独立快照。",
      whenNot: "只读借用时可传常量引用。",
      pitfalls: "若先删目标的旧数组，分配或复制抛异常时目标可能已经丢掉旧值。`&s != this` 还专门保护 `a = a`，避免自己给自己换堆块。",
      examFocus: "区分 b(a)、b=a 与 a=a。",
      realWorld: "为搜索分支保留独立现场。"
    }
  },`template <class ElemType>
SeqStack<ElemType>::SeqStack(const SeqStack<ElemType> &s)
  : SeqStack(s.maxSize) { // 按源容量分配独立数组 // @copyStart
  for (int i = 0; i <= s.top; ++i)
    elems[i] = s.elems[i]; // 只复制有效区 // @copySlot
  top = s.top; // 复制完成才设置栈顶 // @copyDone
}

template <class ElemType>
SeqStack<ElemType>& SeqStack<ElemType>::operator=(const SeqStack<ElemType> &s) {
  if (&s != this) { // 自赋值无需重新分配 // @guard
    SeqStack<ElemType> copy(s);
    delete []elems; // 副本就绪才释放旧数组 // @release
    top = copy.top; // @adopt
    maxSize = copy.maxSize; // @adopt
    elems = copy.elems; // @adopt
    copy.elems = nullptr; // 防止副本析构时再次释放 // @adopt
  }
  return *this; // 返回左侧对象以支持连续赋值 // @copyReturn
}
`,[stackCapacity(),stackValues(),copyMode()],({cap,a,mode})=>{
    check(a.length<=cap,'源栈元素数不能超过容量。');
    return arrayCopyFrames(mode,[...a,...Array(cap-a.length).fill(null)],a.map((_,i)=>i),
      [['maxSize',cap],['top',a.length-1]]);
  }, '', {exercises: [
    {"type":"input","prompt":"容量 8、top=3，拷贝构造逐项赋值几次？","answer":"4","derive":"只复制下标 0 到 3。"}
  ]});

  const linkedNodes=values=>values.map((value,i)=>({id:'N'+i,value}));
  function chainPanel(title,nodes,active,tags={}){
    return row(title,nodes.map(node=>node.value),nodes.findIndex(node=>node.id===active),
      Object.fromEntries(nodes.map(({id},i)=>[i,tags[id]?id+' · '+tags[id]:id])),true);
  }
  const topFirst=a=>linkedNodes([...a].reverse());
  const topId=nodes=>nodes[0]?.id??'nullptr';

  const linkStackClass=linkStackLesson('linkstack-class-def','1. LinkStack 类模板定义、构造、析构与清空','28–31、34',{
    diagram: 'stack-box',
    caption: "把每只盘子想成一个结点。`top` 直接指向顶盘，空栈时 `top == nullptr`。",
    problem: "清空三个结点时，为什么不能先 delete top？",
    points: ["先用 p 记下旧栈顶，把 top 移到下一结点，再释放 p。剩余结点数从 3 到 2、1、0。",
      "后继地址存在旧结点里，释放后就不能再读它的 next。这个链栈没有头结点，top 为空就已清完。"],
    detailTitle: "从空栈构造追到析构",
    intuition: {mapping: [["链的入口","top"],["暂时摘下的一项","p 指向的旧顶"]],
      boundary: "无头结点，空栈构造时无需分配。清空后仍可复用，析构后对象生命周期结束。"},
    formal: {formulas: [
      {expr: "剩余结点数 = n − k", purpose: "判断循环能否结束。",
       symbols: "n 是初始长度，k 是已释放数。", why: "每轮只令 top 跨过一个结点，再删除旧顶。最后一项的 next 为空。",
       example: "5 → 9 → 12 中先释放 5，剩 2 项；三轮后 top 为空。"}
    ]},
    walkthrough: ["`Node<ElemType>` 从课件的 `node.h` 摘出来独立展示。`data` 装值，`next` 保存下面一个结点的地址。链栈无头结点，构造只把 `top` 置空，无须为数据结点申请空间。","清空循环先写 `p = top` 把旧栈顶存入局部指针，再写 `top = top->next`，沿旧栈顶的箭头走到下一项，最后 `delete p`。最后一项的 `next` 为 `nullptr`，因此移顶后循环能停。析构调用同一个 `Clear()` 收回所有结点。"],
    codeGuide: {vars: [["p","保存待释放地址"],["top","始终指向剩余链入口"]],
      decisions: ["析构复用 Clear。复制时用普通尾指针逐个追加，避免连续头插颠倒顺序。","构造 O(1)，清空和析构按结点数 n 用 O(n) 时间，循环只借一个指针。空栈直接跳过清空循环，重复清空也安全。"]},
    summary: {
      core: "先保存，再后移，最后释放。",
      relation: "Clear 相当于反复丢弃顶值。",
      whenToUse: "清理全部动态结点。",
      whenNot: "只想查看元素时不能清空。",
      pitfalls: "先 `delete top` 再读 `top->next` 会访问生命周期已结束的结点。复制链栈也不能只复制 `top`，两个对象会先后释放同一条链。",
      examFocus: "画出删除最后一个结点前后的指向。",
      realWorld: "退出任务时释放积压的临时记录。"
    }
  },`#include <new>

${statusCode}

${nodeCode}

template <class ElemType>
class LinkStack {
protected:
  Node<ElemType> *top;
public:
  LinkStack();
  virtual ~LinkStack();
  int GetLength() const;
  bool IsEmpty() const;
  void Clear();
  Status Push(const ElemType e);
  Status Top(ElemType &e) const;
  Status Pop(ElemType &e);
  void Traverse(void (*Visit)(const ElemType &)) const;
  LinkStack(const LinkStack<ElemType> &s);
  LinkStack<ElemType>& operator=(const LinkStack<ElemType> &s);
};

template <class ElemType>
LinkStack<ElemType>::LinkStack() : top(nullptr) {} // 建立空栈，避免读取未初始化成员 // @init

template <class ElemType>
LinkStack<ElemType>::~LinkStack() {
  Clear(); // 释放本对象拥有的存储 // @destroy
}

template <class ElemType>
void LinkStack<ElemType>::Clear() {
  while (top != nullptr) { // 先检查是否还有有效元素 // @loop
    Node<ElemType> *p = top; // 保留旧顶的释放地址 // @save
    top = top->next; // 趁旧顶有效时取得后继 // @move
    delete p; // 仅释放已经脱链的结点 // @free
  }
}

template <class ElemType>
LinkStack<ElemType>::LinkStack(const LinkStack<ElemType> &s) : LinkStack() {
  Node<ElemType> *tail = nullptr; // 尾插保留源栈的顺序
  for (const Node<ElemType> *p = s.top; p != nullptr; p = p->next) {
    Node<ElemType> *q = new Node<ElemType>(p->data);
    if (tail == nullptr) top = q; // 第一项建立入口
    else tail->next = q;
    tail = q;
  }
}

template <class ElemType>
LinkStack<ElemType>& LinkStack<ElemType>::operator=(const LinkStack<ElemType> &s) {
  if (&s != this) {
    LinkStack<ElemType> copy(s);
    std::swap(top, copy.top);
  }
  return *this;
}
`,[stackValues(),pick('mode','操作','clear',{construct:'构造空链栈',clear:'Clear 清空逐结点释放',destroy:'~LinkStack 销毁'})],({a,mode})=>{
    const t=trace(),nodes=mode==='construct'?[]:topFirst(a);
    const show=(mark,note,p,state)=>t(mark,note,stackNodes(nodes,p,p?.id),
      facts('指针账本',['top',topId(nodes)],['暂存 p',p?.id??'—'],['摘下的结点',state]));
    if(mode==='construct'){
      show('init','top 初始化为 nullptr，没有结点需要分配。');
      return t.frames;
    }
    if(mode==='destroy')show('destroy','析构函数先调用 Clear()。');
    show('loop','从 top 开始，只要它指向结点就继续。');
    while(nodes.length){
      const p=nodes[0];
      show('save','把旧栈顶 '+p.id+' 的地址暂存到 p。',p);
      nodes.shift();
      show('move','top 沿旧栈顶的 next 到 '+topId(nodes)+'，p 仍指向旧结点。',p,p.id+'（待释放）');
      show('free','释放 p 指向的 '+p.id+'，此后不再读这个结点。',null,p.id+'（已释放）');
    }
    show('loop','top == nullptr，清空循环退出。');
    if(mode==='destroy')t('destroy','Clear 返回，析构结束。',facts('对象状态',['LinkStack','生命周期结束']));
    return t.frames;
  }, '', {exercises: [
    {"type":"input","prompt":"清空含 3 个结点的栈后再析构，两次合计 delete 几次？","answer":"3","derive":"Clear 已释放三项，析构时循环零次。"}
  ]});

  const linkStackStatus=linkStackLesson('linkstack-status-traverse','2. 计数、判空与遍历：GetLength / IsEmpty / Traverse','32–33、38',{
    diagram: 'stack-box',
    caption: "从图中的顶盘开始，设想每项有一支箭头指向下一项。扫描始终用局部指针 `p`。",
    problem: "有三个结点的链栈，能用 top + 1 得到长度吗？",
    points: ["这里的 top 保存地址。令 p 从栈顶沿 next 移动，每经过一个结点，count 加一；走到空指针时得到 3。",
      "类里没存长度，所以计数需 O(n)。判空只检查 top，耗时 O(1)。遍历也应移动 p，保留原栈顶。"],
    detailTitle: "计数和访问怎样共用一条路径",
    intuition: {mapping: [["链入口","固定的 top"],["逐项点数","p 沿 next 移动"]],
      boundary: "这里没有长度成员，地址间距也无法表示结点数。"},
    formal: {formulas: [
      {expr: "count = 已访问的结点数", purpose: "验证计数循环。",
       symbols: "p 指下一项，count 初值 0。", why: "每经过一个非空结点只加一次，到 nullptr 时全部计入。",
       example: "5 → 9 → 12 的 count 依次变为 1、2、3。"}
    ]},
    walkthrough: ["链栈对象只存栈顶地址 `top`，成员中没有缓存长度。求长度要走遍每个结点。顺序栈的 `top` 是下标，+1 便得到长度。","`count` 从 0 起，`p = top` 让局部指针看第一项，每次 `count++` 后沿 `p->next` 下移，最后返回 `count`。`IsEmpty()` 一次比较 `top == nullptr`。`Traverse` 走同一条路，每步把 `p->data` 交给 `Visit`。"],
    codeGuide: {vars: [["count","已计入的项数"],["Visit","接收当前结点的数据"]],
      decisions: ["两次扫描都借局部常量指针，判空只比较入口。","判空 O(1)，计数以及遍历的链扫描是 O(n)，额外空间 O(1)。空栈起步就是 `nullptr`，长度为 0，回调一次也不执行。"]},
    summary: {
      core: "判空一次比较，求长走完全链。",
      relation: "与数组下标求长比较。",
      whenToUse: "不常查询长度时只维护 top。",
      whenNot: "频繁求长可另存计数。",
      pitfalls: "遍历若直接让成员 `top` 沿链走，栈会丢掉原入口。走动的是局部指针 `p`。",
      examFocus: "写出 p 到空时的 count 和 top。",
      realWorld: "不破坏现场地检查待办记录。"
    }
  },`template <class ElemType>
int LinkStack<ElemType>::GetLength() const {
  int count = 0;
  for (const Node<ElemType> *p = top; p != nullptr; p = p->next) // 只移动局部指针 // @countWalk
    count++; // @count
  return count; // 返回有效元素数 // @length
}

template <class ElemType>
bool LinkStack<ElemType>::IsEmpty() const {
  return top == nullptr; // 空栈没有可读的顶 // @empty
}

template <class ElemType>
void LinkStack<ElemType>::Traverse(void (*Visit)(const ElemType &)) const {
  for (const Node<ElemType> *p = top; p != nullptr; p = p->next) // 遍历不改变入口 // @visitWalk
    (*Visit)(p->data); // 按栈顶到栈底顺序访问 // @visit
}
`,[stackValues(),pick('op','操作','length',{length:'GetLength 求长度',empty:'IsEmpty 判空',traverse:'Traverse 遍历'})],({a,op})=>{
    const t=trace(),nodes=topFirst(a),seen=[];
    let count=0;
    const show=(mark,note,p)=>t(mark,note,stackNodes(nodes,null,p?.id??'nullptr'),
      facts('扫描状态',['top',topId(nodes)],['p',p?.id??'nullptr'],['count',count],['回调顺序',seen.join(' ')||'（空）']));
    if(op==='empty')show('empty','比较 top 与 nullptr，一次就得出 '+(!nodes.length)+'。');
    else{
      show(op==='length'?'countWalk':'visitWalk','p 从 top 出发。顺序栈用 top + 1，链栈沿 next 才能数到每一项。',nodes[0]);
      for(const p of nodes){
        if(op==='length'){
          count++;
          show('count','p 在 '+p.id+'，计数加到 '+count+'，接着看 p->next。',p);
        }else{
          seen.push(p.value);
          show('visit','把 '+p.value+' 交给 Visit，接着看 p->next。',p);
        }
      }
      if(op==='length')show('length','p 到 nullptr，返回 '+count+'。');
      else show('visitWalk','p 到 nullptr，遍历结束，top 仍在原位。');
    }
    return t.frames;
  }, '', {exercises: [
    {"type":"input","prompt":"空链栈调用 Traverse，Visit 执行几次？","answer":"0","derive":"起始 p 为空，循环体不执行。"}
  ]});

  const linkStackOps=linkStackLesson('linkstack-push-top-pop','3. 头插式入栈、取顶与出栈：Push / Top / Pop','35–37',{
    diagram: 'stack-box',
    caption: "新结点的 `next` 先接旧顶，`top` 才转向它。弹出时沿旧顶的 `next` 接下去。",
    problem: "在原有三个结点上压入 7，需要走到链尾吗？",
    points: ["把旧 top 作为新结点的后继，创建成功后让 top 指向 7。原来三个结点的位置都不变。",
      "栈顶就在链首。Top 读取 data，Pop 还要接回后继并释放旧顶。三种操作都不需要遍历。"],
    detailTitle: "追踪入栈和出栈的指针次序",
    intuition: {mapping: [["留住旧顶地址","p = top"],["带走旧顶内容","e = top->data"]],
      boundary: "只有非空时才能解引用。Top 不移顶也不释放。"},
    formal: {formulas: [
      {expr: "新 top = 旧 top->next", purpose: "确定 Pop 后的链入口。",
       symbols: "p 保存旧地址，next 指向较早入栈的一项。", why: "头插让新顶接住旧链，头删沿同一条边退回即可。",
       example: "5 → 9 弹出 5 后 top 指向 9，p 指向的 5 被释放。"}
    ]},
    walkthrough: ["`Push` 构造带值的新 `Node(item, top)`，其 `next` 初值是旧栈顶。分配成功再令 `top = p`，新结点成为栈顶，旧结点还在它下面。","取顶与出栈先判空，空时 `UNDER_FLOW`，`e` 保留原值。`Top` 只复制 `top->data`。`Pop` 先用 `p` 记旧顶，复制值到 `e`，取 `top->next` 移顶，最后释放 `p`。新顶由尚存活的旧结点提供。"],
    codeGuide: {vars: [["item","待压入的值"],["e","取顶或出栈的输出参数"]],
      decisions: ["先检查返回码。分配失败时保持原链，空栈读取不写 e。","三项都只处理链首，按结点操作计 O(1)。入栈多占一个结点，弹出归还一个，原来只有一个结点时 `top` 变 `nullptr`。"]},
    summary: {
      core: "头插先连后换，头删先移后删。",
      relation: "与顺序栈共享 Status 约定。",
      whenToUse: "栈深动态变化。",
      whenNot: "不能保证每次申请内存都成功。",
      pitfalls: "普通 `new` 分配失败通常抛异常，随后判空接不到该失败。本实现用 `std::nothrow` 申请结点，内存分配失败可走到 `OVER_FLOW`。",
      examFocus: "区分 SUCCESS、OVER_FLOW、UNDER_FLOW。",
      realWorld: "维护嵌套任务的临时状态。"
    }
  },`template <class ElemType>
Status LinkStack<ElemType>::Push(const ElemType item) {
  Node<ElemType> *p = new (std::nothrow) Node<ElemType>(item, top); // 新结点先接旧顶 // @newNode
  if (p == nullptr) return OVER_FLOW;
  top = p; // 成功后才改变入口 // @publish
  return SUCCESS; // @pushSuccess
}

template <class ElemType>
Status LinkStack<ElemType>::Top(ElemType &e) const {
  if (IsEmpty()) return UNDER_FLOW; // 失败时不写 e // @topUnder
  e = top->data; // 只读，保留栈顶 // @read
  return SUCCESS; // @topSuccess
}

template <class ElemType>
Status LinkStack<ElemType>::Pop(ElemType &e) {
  if (IsEmpty()) return UNDER_FLOW; // 空栈时不能读顶 // @popUnder
  Node<ElemType> *p = top; // 保留旧顶的释放地址 // @save
  e = top->data; // 释放前将值交给调用者 // @popRead
  top = top->next; // 趁旧顶有效时取得后继 // @move
  delete p; // 仅释放已经脱链的结点 // @free
  return SUCCESS; // @popSuccess
}
`,[stackValues(),stackOp(),inputItem()],({a,op,value})=>{
    const t=trace(),nodes=topFirst(a);
    let output=null;
    const show=(mark,note,p=null,status='等待')=>t(mark,note,stackNodes(nodes,p),
      facts('操作状态',['top',topId(nodes)],['暂存 p',p?.id??'—'],['输出 e',output],['Status',status]));
    if(op==='push'){
      const p={id:'新结点',value};
      t('newNode','新结点已装入 '+value+'，其 next 指向旧 top（'+topId(nodes)+'）。',
        stackNodes(nodes,p),facts('待接入的新结点',['p',p.id],['p->data',value],['p->next',topId(nodes)]));
      nodes.unshift(p);
      show('publish','top 改指新结点。沿它的 next 仍能找到原来的栈。',p);
    }else if(!nodes.length){
      show(op==='top'?'topUnder':'popUnder','top 为 nullptr，输出参数未写入。',null,'UNDER_FLOW');
      return t.frames;
    }else if(op==='top'){
      output=nodes[0].value;
      show('read','e 取得 '+output+'，top 继续指向同一结点。');
    }else{
      const p=nodes[0];
      show('save','p 先记住旧栈顶 '+p.id+'。',p);
      output=p.value;
      show('popRead','从旧顶取出 '+output+' 交给 e。',p);
      nodes.shift();
      show('move','top 沿 next 到 '+topId(nodes)+'，旧结点暂由 p 保管。',p);
      show('free','delete p 收回 '+p.id+'，不再通过 p 访问它。');
    }
    show({push:'pushSuccess',top:'topSuccess',pop:'popSuccess'}[op],'操作完成，返回 SUCCESS。',null,'SUCCESS');
    return t.frames;
  }, '', {exercises: [
    {"type":"input","prompt":"只剩一个结点，成功 Pop 后 top 等于什么？","answer":"nullptr","derive":"唯一结点的 next 为空，后移后 top 也为空。"}
  ]});

  const ringCapacity=()=>int('cap','物理槽数 maxSize',4,1,10);
  const ringFields=(rear=1)=>[ringCapacity(),int('front','队头下标 front',2,0,9),int('rear','下一写入下标 rear',rear,0,9)];
  const ringLength=(cap,front,rear)=>(rear-front+cap)%cap;
  function ringLayout(cap,front,rear){
    check(front<cap && rear<cap,'front 和 rear 必须小于物理槽数 maxSize。');
    const used=Array.from({length:ringLength(cap,front,rear)},(_,i)=>(front+i)%cap);
    const slots=Array(cap).fill(null);
    used.forEach((index,i)=>{slots[index]=10*(i+1);});
    return {slots,used};
  }
  const queueRing=(slots,front,rear,options={})=>
    ringPanel('循环队列堆数组',slots,{front,rear,...options});
  const queueState=(slots,front,rear,...entries)=>
    facts('队列状态',['front',front],['rear',rear],['长度',ringLength(slots.length,front,rear)],...entries);

  const seqQueueClass=seqQueueLesson('seqqueue-class-def','1. SeqQueue 类模板定义与构造/析构（附计数法定义）','67–70、78',{
    diagram: 'circular-queue-ring',
    caption: "堆里的槽依旧连续排列。钟面式画法让我们看到，末格的下一步会回到 0。",
    problem: "循环队列申请四格，为什么只承诺放三项？",
    points: ["构造后 front 和 rear 都是 0，表示空。若允许连续写满四格，rear 也会回到 0，单看下标就无法区分两种状态。",
      "本类留一个空位。若想用满四格，还要另存有效长度，用长度区分空和满。"],
    detailTitle: "对照留空法和计数法的成员",
    intuition: {mapping: [["elems","连续数组的首地址"],["maxSize","物理槽数"],["front、rear","环上的读写位置"]],
      boundary: "分配槽位只准备空间。第 67 页用两个下标，第 78 页改存 front、length，不能混用判满规则。"},
    formal: {formulas: [
      {expr: "可用容量 = maxSize - 1", purpose: "由计划存量反推构造参数。",
       symbols: "maxSize 是正整数，留空法保留一个槽。", why: "若装满整圈，rear 会追上 front，与初始状态相同。",
       example: "要同时容纳四项，应传 5。传 1 虽可构造，却不能入队。"}
    ], table: {"headers":["定义","初始化","最多存放"],"rows":[["留空法","front = rear = 0","maxSize−1"],["计数法","front = length = 0","maxSize"]]}},
    walkthrough: [
      "构造时先记录容量，两个下标同在 0。将 elems 初始化为空指针，避免读取未初始化地址。",
      "申请连续数组 A。切到析构模式，观察 delete[] 一次归还整块 A，空队也要释放。"
    ],
    codeGuide: {vars: [["size","调用者传入的物理槽数"],["elems","本对象负责释放的数组"]],
      decisions: "先拒绝非正容量以免取模除零，再用 new[] 建立数组。初次构造没有旧块要删，析构与 new[] 配对使用 delete[]。"},
    summary: {
      core: "构造确定容量与空队状态。",
      relation: "计数法用 length 替换 rear。",
      whenToUse: "能估算最大积压量时可预分配。",
      whenNot: "容量持续增长时固定数组受限。",
      pitfalls: "队空不意味着 elems 为空指针。",
      examFocus: "由最大有效长度求最小数组规模。",
      realWorld: "为串口接收缓冲区预留数据槽和判满槽。"
    }
  },`${statusCode}
${defaultSizeCode}

template <class ElemType>
class SeqQueue {
protected:
  // 留空法保存两端。第 78 页计数法将 rear 换为 length。
  int front, rear, maxSize;
  ElemType *elems;
public:
  SeqQueue(int size = DEFAULT_SIZE);
  virtual ~SeqQueue();
  int GetLength() const;
  bool IsEmpty() const;
  void Clear();
  Status EnQueue(const ElemType e);
  Status GetHead(ElemType &e) const;
  Status DelQueue(ElemType &e);
  void Traverse(void (*Visit)(const ElemType &)) const;
  SeqQueue(const SeqQueue<ElemType> &q);
  SeqQueue<ElemType>& operator=(const SeqQueue<ElemType> &q);
};

template <class ElemType>
SeqQueue<ElemType>::SeqQueue(int size)
  : front(0), rear(0), maxSize(size), elems(nullptr) { // @init
  // 容量必须为正，后续下标才能取模。
  if (size < 1) throw std::invalid_argument("queue needs at least one slot");
  elems = new ElemType[maxSize]; // @allocate
}

template <class ElemType>
SeqQueue<ElemType>::~SeqQueue() {
  // 即便逻辑为空，仍拥有整块数组。
  delete []elems; // @destroy
}
`,[ringCapacity(),pick('mode','观察阶段','construct',{construct:'构造空循环队列',destroy:'析构释放堆区'})],({cap,mode})=>{
    const t=trace(),slots=Array(cap).fill(null);
    t('init','front = rear = 0，elems 暂为 nullptr。',
      facts('对象字段',['front',0],['rear',0],['maxSize',cap],['elems','nullptr']));
    t('allocate','申请 '+cap+' 个连续槽，留下一个位置用于区分满与空。当前 front 与 rear 同在槽 0。',
      queueRing(slots,0,0),queueState(slots,0,0,['elems','堆块 A']));
    if(mode==='destroy')t('destroy','delete []elems 归还整块数组，环上的槽一并消失。',
      facts('内存状态',['堆块 A','已释放']));
    return t.frames;
  }, '', {exercises: [
    {"type":"input","prompt":"留空法要容纳峰值 64 项，构造参数最小是多少？","answer":"65","derive":"64 个有效槽加 1 个判满槽。"}
  ]});

  const seqQueueStatus=seqQueueLesson('seqqueue-status-traverse','2. 长度公式、判空、清空与环上遍历：GetLength / IsEmpty / Clear / Traverse','71–73、77',{
    diagram: 'circular-queue-ring',
    caption: "从 `front` 顺着环走到 `rear`，只数出发槽到终点之前的格子。",
    problem: "四格中 front=2、rear=1，怎样按顺序读出三项？",
    points: ["从槽 2 读 10 → 槽 3 读 20 → 槽 0 读 30。到槽 1 等于 rear，停下，不读这个槽。",
      "下标绕回后，数值大小不能表示先后。循环用 i != rear，长度用 (1−2+4)%4=3，遍历只移动 i。"],
    detailTitle: "回绕时怎样求长度和清空",
    intuition: {mapping: [["front","第一次回调的位置"],["rear","到达即停的边界"],["i","临时游标"]],
      boundary: "槽号的大小不代表先后。遍历可以越过零点，不能改变队头。"},
    formal: {formulas: [
      {expr: "(rear - front + maxSize) % maxSize", purpose: "常数时间求长度。",
       symbols: "rear 是不含在有效区内的终点。", why: "加一圈修正负差，再取余去掉多算的整圈。",
       example: "(1−2+4)%4 = 3，正好回调三次。"},
      {expr: "i = (i + 1) % maxSize", purpose: "按出队次序找下一个槽。",
       symbols: "i 从 front 起，在 i != rear 时访问。", why: "只用 i++ 会从末槽走到数组外，再也无法沿环遇到较小的 rear。",
       example: "依次访问 2、3、0，走到 1 立即停。"}
    ], table: {"headers":["成员","读取或更新","时间"],"rows":[["GetLength / IsEmpty","看两个下标","O(1)"],["Clear","下标归零，保留数组","O(1)"],["Traverse","每项调用一次 Visit","O(n)，按常数回调计"]]}},
    walkthrough: [
      "默认布局在 2、3、0 放 10、20、30。若用 i < rear，第一步 2 < 1 就失败。",
      "跟踪 i 从 3 绕到 0，读完 30 再停。切换 Clear，旧值变灰；再遍历空队，起点就是终点。"
    ],
    codeGuide: {vars: [["Visit","接收元素常量引用的回调"],["i","局部下标，独立于 front"]],
      decisions: "长度公式先提升为 long long 再加容量，避免中间和溢出。循环先判断终点再访问，空队不会调用 Visit。"},
    summary: {
      core: "遍历只读环上的有效区。",
      relation: "访问次数等于 GetLength()。",
      whenToUse: "适合按到达顺序检查所有项。",
      whenNot: "仅需判空时不必扫描。",
      pitfalls: "rear 槽不参与回调。",
      examFocus: "写出跨零点的下标和访问序列。",
      realWorld: "监控程序可读取缓冲区快照而不消费数据。"
    }
  },`template <class ElemType>
int SeqQueue<ElemType>::GetLength() const {
  // 先扩大中间计算范围，再加一圈消除负差。
  return (static_cast<long long>(rear) - front + maxSize) % maxSize; // @length
}

template <class ElemType>
bool SeqQueue<ElemType>::IsEmpty() const {
  return rear == front; // @empty
}

template <class ElemType>
void SeqQueue<ElemType>::Clear() {
  // 只重置有效区，保留已分配的槽。
  rear = front = 0; // @clear
}

template <class ElemType>
void SeqQueue<ElemType>::Traverse(void (*Visit)(const ElemType &)) const {
  // 遇到写端就停。取模让末槽的后继回到 0。
  for (int i = front; i != rear; i = (i + 1) % maxSize) // @loop,step
    (*Visit)(elems[i]); // @visit
}
`,[...ringFields(),pick('op','操作','traverse',{length:'GetLength 计算长度',empty:'IsEmpty 判空',clear:'Clear 清空',traverse:'Traverse 遍历'})],({cap,front,rear,op})=>{
    const {slots,used}=ringLayout(cap,front,rear),t=trace(),seen=[];
    const show=(mark,note,options={})=>t(mark,note,queueRing(slots,front,rear,options),
      queueState(slots,front,rear,['回调顺序',seen.join(' ')||'（空）']));
    if(op==='length')show('length','('+rear+' − '+front+' + '+cap+') % '+cap+' = '+used.length+'。有效槽数就是这个余数。',{active:used});
    if(op==='empty')show('empty',rear+' == '+front+' 的结果是 '+(rear===front)+'。',{active:[front,rear]});
    if(op==='clear'){
      if(used.length)show('clear','准备把两个下标复位，当前有效槽已经标出。',{active:used});
      front=rear=0;
      show('clear','两个下标回到 0。灰色旧值还在堆槽里，逻辑队列已空。',
        {tones:Object.fromEntries(used.map(i=>[i,'muted']))});
    }
    if(op==='traverse'){
      show('loop','令 i = front = '+front+'，只在 i != rear 时调用 Visit。',{active:front});
      for(const i of used){
        seen.push(slots[i]);
        show('visit','访问槽 '+i+' 的 '+slots[i]+'。',{active:i});
        const next=(i+1)%cap,formula='('+i+' + 1) % '+cap+' = '+next;
        show('step',formula+(next<i?'，从末槽回到 0。':'，走向下一槽。'),
          {active:[i,next],arrow:{from:i,to:next,label:formula,tone:'blue'}});
      }
      show('loop','i 已到 rear = '+rear+'，停止遍历。',{active:rear});
    }
    return t.frames;
  }, '', {exercises: [
    {"type":"input","prompt":"maxSize = 6，front = 4，rear = 2。第 3 次调用 Visit 访问哪个下标？","answer":"0","derive":"下标依次为 4、5、0、1，2 为终点。"}
  ]});

  const seqQueueOps=seqQueueLesson('seqqueue-ops','3. 入队、取头与出队：EnQueue / GetHead / DelQueue','74–76',{
    diagram: 'circular-queue-ring',
    caption: "入队将 `rear` 往前挪，出队将 `front` 往前挪。圆环走过末格便接回 0。",
    problem: "front=2、rear=3，放入 7 是写槽 3 还是槽 0？",
    points: ["先试算 (3+1)%4=0，与 front 不同，可以入队。把 7 写到当前槽 3，再让 rear 回到 0。",
      "队首还在槽 2。GetHead 只读这一格，DelQueue 才把 front 推到 3，使 7 成为新队首。"],
    detailTitle: "比较入队、查看和出队",
    intuition: {mapping: [["EnQueue","写旧尾槽后移动写端"],["GetHead","读取但保留"],["DelQueue","读取并移出有效区"]],
      boundary: "返回值 Status 说明操作是否成功。取出的数据由引用 e 带回，失败时不能把 e 当作新结果。"},
    formal: {formulas: [
      {expr: "(rear + 1) % maxSize == front", purpose: "在写入之前判满。",
       symbols: "rear 是候选槽，front 是读端。", why: "若下一槽碰到读端，写后将无法区分满和空。",
       example: "四格中 front = 2、rear = 3，下一位 0 不等于 2，能写 3。"}
    ], table: {"headers":["操作","失败条件与结果","成功后"],"rows":[["EnQueue","满，OVER_FLOW","rear 前进"],["GetHead","空，UNDER_FLOW","两端不动"],["DelQueue","空，UNDER_FLOW","front 前进"]]}},
    walkthrough: [
      "默认只有槽 2 有数据。入队写槽 3，再把 rear 绕到 0，长度增到 2。",
      "用同一初态分别运行取头和出队。两者都取出 10，只有出队使 front 到 3，队列变空。"
    ],
    codeGuide: {vars: [["e","入队传值，读队头时传引用"],["SUCCESS","操作已完成"]],
      decisions: "先检查能否操作，再访问原槽。出队无需覆盖旧值，推进 front 就将它排除在有效区外。"},
    summary: {
      core: "成功入队和出队各只移动一端。",
      relation: "GetHead 与 DelQueue 共用判空逻辑。",
      whenToUse: "需要先查看再决定是否消费时可用。",
      whenNot: "需要删除中间项时不适合。",
      pitfalls: "先推进再读会跳过旧队头。",
      examFocus: "比较连续取头和出队后的下标。",
      realWorld: "消费者先检查消息类型，确认能处理才出队。"
    }
  },`template <class ElemType>
Status SeqQueue<ElemType>::EnQueue(const ElemType e) {
  // 提前保留一个槽，避免写完与空队混淆。
  if ((rear + 1) % maxSize == front) return OVER_FLOW; // @full
  // 先写旧尾，成功后才扩大有效区。
  elems[rear] = e; // @write
  rear = (rear + 1) % maxSize; // @rear
  return SUCCESS; // @enSuccess
}

template <class ElemType>
Status SeqQueue<ElemType>::GetHead(ElemType &e) const {
  if (!IsEmpty()) { // @headGuard
    // 只交出副本，下一次仍读同一槽。
    e = elems[front]; // @head
    return SUCCESS; // @headSuccess
  }
  return UNDER_FLOW; // @headUnder
}

template <class ElemType>
Status SeqQueue<ElemType>::DelQueue(ElemType &e) {
  if (!IsEmpty()) { // @delGuard
    // 先交出旧队头，再将它移出有效区。
    e = elems[front]; // @read
    front = (front + 1) % maxSize; // @front
    return SUCCESS; // @delSuccess
  }
  return UNDER_FLOW; // @delUnder
}
`,[...ringFields(3),pick('op','操作','enqueue',{enqueue:'EnQueue 入队',head:'GetHead 取头',dequeue:'DelQueue 出队'}),inputItem()],({cap,front,rear,op,value})=>{
    const {slots}=ringLayout(cap,front,rear),t=trace();
    let output=null;
    const show=(mark,note,options={},status='等待')=>t(mark,note,queueRing(slots,front,rear,options),
      queueState(slots,front,rear,['输出 e',output],['Status',status]));
    const step=(from,to,tone='blue')=>{
      const label='('+from+' + 1) % '+cap+' = '+to;
      return {active:[from,to],arrow:from===to?null:{from,to,label,tone},note:label};
    };
    if(op==='enqueue'){
      const old=rear,next=(rear+1)%cap;
      if(next===front)show('full','rear 的下一格会撞上 front，保持原队列，返回 OVER_FLOW。',step(old,next,'bad'),'OVER_FLOW');
      else{
        slots[rear]=value;
        show('write','在旧 rear 指着的槽 '+rear+' 写入 '+value+'，准备推进后才计为有效。',{active:rear});
        rear=next;
        show('rear','推进 rear 到槽 '+rear+(rear<old?'，从末格回到 0。':'。'),step(old,rear));
        show('enSuccess','入队完成，返回 SUCCESS。',{active:old},'SUCCESS');
      }
    }else{
      const head=op==='head';
      show(head?'headGuard':'delGuard','比较 front 与 rear，判定队列'+(front===rear?'为空。':'非空。'),{active:[front,rear]});
      if(front===rear)show(head?'headUnder':'delUnder','空队没有队头，未写入输出参数，返回 UNDER_FLOW。',{},'UNDER_FLOW');
      else{
        const old=front;
        output=slots[front];
        show(head?'head':'read','将槽 '+front+' 的 '+output+' 交给 e。',{active:front});
        if(!head){
          front=(front+1)%cap;
          const moved=step(old,front);
          show('front','推进 front 到槽 '+front+(front<old?'，从末格回到 0。':'。'),
            {...moved,tones:{[old]:'muted'}});
        }
        show(head?'headSuccess':'delSuccess',head?'两个下标保持原位，返回 SUCCESS。':'原队头退出有效区，返回 SUCCESS。',
          head?{active:front}:{tones:{[old]:'muted'}},'SUCCESS');
      }
    }
    return t.frames;
  }, '', {exercises: [
    {"type":"input","prompt":"四格留空队列 front = 3、rear = 0，先 GetHead 再 DelQueue。最终 front 是多少？","answer":"0","derive":"只有出队推进一次，(3+1)%4 = 0，此时队空。"}
  ]});

  const seqQueueCopy=seqQueueLesson('seqqueue-copy-assign','4. 深拷贝构造与赋值运算符 operator=','68',{
    diagram: 'seqlist-deep-copy',
    caption: "副本独立分配同样多的槽，从 `front` 出发，将有效数据复制到相同下标。",
    problem: "四格队列从槽 2 绕到槽 0，复制时能从 0 连抄三格吗？",
    points: ["front=2、rear=1，实际访问顺序是 2 → 3 → 0。若复制 0、1、2，会误读预留槽 1，还漏掉槽 3。",
      "本例给副本另开数组，沿环复制到相同槽号，保留两个下标。空队没有有效项要抄，仍需保留容量。"],
    detailTitle: "核对回绕复制和自赋值",
    intuition: {mapping: [["源数组 A","只读来源"],["旧数组 B","赋值目标原有资源"],["新数组 C","独立副本"]],
      boundary: "第 68 页类接口的扩展。这里只保证数组独立，元素内部资源如何复制由 ElemType 自己决定。"},
    formal: {formulas: [
      {expr: "i = (i + 1) % maxSize", purpose: "逐项复制有效槽且保持原下标。",
       symbols: "i 从 q.front 走到 q.rear 之前。", why: "副本容量与源相同，逐槽同址编号复制后才能直接沿用源的两端下标。",
       example: "四格中复制 2、3、0，跳过 1。若改放 0、1、2，必须重算两端。"}
    ], table: {"headers":["场景","新数组","旧数组"],"rows":[["拷贝构造","按源容量创建","无"],["赋值","先建临时副本","成功后释放 B"],["自赋值","不创建","保留原块"]]}},
    walkthrough: [
      "先为 C 分配空间，沿环复制有效项，再写入 front、rear。空队也保留容量。",
      "赋值先比较对象地址。若不同，完成 C 后才释放 B，接管 C，再把临时对象的 elems 置空。"
    ],
    codeGuide: {vars: [["q","源对象的常量引用"],["this","左侧对象地址"],["copy","交接前拥有 C 的临时对象"]],
      decisions: "委托构造先建立完整空队列，复制元素若抛异常，临时资源可析构，目标旧块仍在。return *this 支持连续赋值。"},
    summary: {
      core: "独立分配，按环复制，确保每块数组只有一个释放者。",
      relation: "复制顺序与 Traverse 一致。",
      whenToUse: "需要可独立修改的队列快照。",
      whenNot: "只读传参宜用常量引用，省去分配。",
      pitfalls: "只复制 elems 地址会造成重复释放。",
      examFocus: "区分新建、赋值、自赋值三个分支。",
      realWorld: "模拟器保存队列检查点后继续运行原队列。"
    }
  },`template <class ElemType>
SeqQueue<ElemType>::SeqQueue(const SeqQueue<ElemType> &q)
  : SeqQueue(q.maxSize) { // @copyStart
  // 按源的边界绕行，只复制有效槽，保持下标一致。
  for (int i = q.front; i != q.rear; i = (i + 1) % maxSize)
    elems[i] = q.elems[i]; // @copySlot
  front = q.front; // @copyDone
  rear = q.rear; // @copyDone
}

template <class ElemType>
SeqQueue<ElemType>& SeqQueue<ElemType>::operator=(const SeqQueue<ElemType> &q) {
  if (&q != this) { // @guard
    // 先完成副本，若复制失败，目标旧块仍有效。
    SeqQueue<ElemType> copy(q);
    delete []elems; // @release
    front = copy.front; // @adopt
    rear = copy.rear; // @adopt
    maxSize = copy.maxSize; // @adopt
    elems = copy.elems; // @adopt
    // 取消临时对象对新数组的所有权，避免析构时重复释放。
    copy.elems = nullptr; // @adopt
  }
  return *this; // @copyReturn
}
`,[...ringFields(),copyMode()],({cap,front,rear,mode})=>{
    const {slots,used}=ringLayout(cap,front,rear);
    return arrayCopyFrames(mode,slots,used,[['maxSize',cap],['front',front],['rear',rear]]);
  }, '', {exercises: [
    {"type":"input","prompt":"八格队列 front = 6、rear = 2。普通赋值时循环执行几次元素赋值？","answer":"4","derive":"复制槽 6、7、0、1。分配八格不等于复制八项。"}
  ]});

  const queueValues=()=>list('a','当前元素（从队头到队尾）','10, 20, 30',10);
  const sentinel={id:'H',value:'哨兵'};
  const rearId=nodes=>nodes.at(-1)?.id??sentinel.id;
  const linkQueuePanel=(nodes,rear,active)=>
    chainPanel('从哨兵沿 next 走到 nullptr',[sentinel,...nodes],active,
      rear===sentinel.id?{H:'front = rear'}:{H:'front',[rear]:'rear'});

  const linkQueueClass=linkQueueLesson('linkqueue-class-def','1. LinkQueue 类模板定义、构造、析构与清空','80–83、86',{
    diagram: 'linked-queue-ends',
    caption: "左边是固定的头结点。队空时，`front` 和 `rear` 都指着这个哨兵。",
    problem: "清空 10 → 20 → 30，为什么还保留一个 H？",
    points: ["front 始终指向头结点 H。每次让 H 跳过首个数据结点，再释放被跳过的结点；最后 rear 回到 H。",
      "清空后还能从 H 接入新项。析构时队列不再使用，才把 H 一并释放。"],
    detailTitle: "区分 Clear 和析构的释放范围",
    intuition: {mapping: [["H","队列存活期间保留的哨兵"],["front->next","每轮待摘的首项"],["rear","下一次尾插的起点"]],
      boundary: "清空后对象还要复用。析构才结束对象的生命周期，连 H 一起释放。"},
    formal: {formulas: [
      {expr: "空队应满足 front->next == nullptr 且 rear == front", purpose: "验证清空后的两个入口。",
       symbols: "front 指向 H，rear 原指向链尾。", why: "摘完数据只保证 H 后面为空。旧尾被释放后 rear 仍保存旧地址，必须改回 H 才能再次尾插。",
       example: "H → 10 → 20 清空后只余 H，两根指针同指 H。"}
    ], table: {"headers":["阶段","释放的数据结点","哨兵"],"rows":[["构造","0","新建一个"],["Clear","全部 n 个","保留"],["析构","先调用 Clear","最后释放"]]}},
    walkthrough: [
      "构造空队时只申请 H，令其 next 为空，两指针都保存 H。",
      "清空时让 H 跳过 p，再释放 p，从 H 重新取首项。删掉原尾后不得解引用 rear，循环结束立即复位。",
      "切换到析构模式，观察清空后的最后一步。即使开始就为空，也要释放 H。"
    ],
    codeGuide: {vars: [["p","当前要释放的数据结点"],["front","整段清空过程中固定不动"]],
      decisions: "先接后继再释放，避免通过已删除的 p 取 next。本例禁用默认拷贝，防止两个对象共同释放一条链。"},
    summary: {
      core: "构造 O(1)，清空与析构按数据项数线性处理。",
      relation: "数组可只复位下标，链队需逐项回收。",
      whenToUse: "队列对象反复清空复用。",
      whenNot: "要求常数时间清空大量结点时不适合。",
      pitfalls: "漏掉 rear = front 会使判空出错并留下悬空指针。",
      examFocus: "比较 Clear 和析构的 delete 次数。",
      realWorld: "服务清除积压任务后仍需接收新请求。"
    }
  },`#include <new>

${statusCode}

${nodeCode}

template <class ElemType>
class LinkQueue {
protected:
  Node<ElemType> *front, *rear;
public:
  LinkQueue();
  virtual ~LinkQueue();
  int GetLength() const;
  bool IsEmpty() const;
  void Clear();
  Status EnQueue(const ElemType e);
  Status GetHead(ElemType &e) const;
  Status DelQueue(ElemType &e);
  void Traverse(void (*Visit)(const ElemType &)) const;
  // 禁止浅拷贝，避免两个对象释放同一条链。
  LinkQueue(const LinkQueue &) = delete;
  LinkQueue& operator=(const LinkQueue &) = delete;
};

template <class ElemType>
LinkQueue<ElemType>::LinkQueue() {
  // 建一个不存队列元素的哨兵，空队也有尾插入口。
  rear = front = new Node<ElemType>; // @init
}

template <class ElemType>
LinkQueue<ElemType>::~LinkQueue() {
  Clear(); // @destroy
  // 析构才释放哨兵，普通清空要保留它。
  delete front; // @deleteHead
}

template <class ElemType>
void LinkQueue<ElemType>::Clear() {
  Node<ElemType> *p = front->next; // @start
  while (p != nullptr) {
    // 先接回后继，释放后不能再读 p->next。
    front->next = p->next; // @unlink
    delete p; // @free
    p = front->next; // @advance
  }
  // 原尾可能已释放，恢复空队的尾插入口。
  rear = front; // @resetRear
}
`,[queueValues(),pick('mode','操作','clear',{construct:'构造带哨兵的空队列',clear:'Clear 清空并重置 rear',destroy:'析构释放哨兵'})],({a,mode})=>{
    const t=trace(),nodes=mode==='construct'?[]:linkedNodes(a);
    let rear=rearId(nodes),releasedRear=false;
    const show=(mark,note,p)=>t(mark,note,linkQueuePanel(nodes,rear,p?.id),
      facts('指针账本',['front',sentinel.id],['front->next',nodes[0]?.id??'nullptr'],
        ['rear',releasedRear?rear+'（已释放，待复位）':rear],['暂存 p',p?.id??'—']));
    if(mode==='construct'){
      show('init','默认结点 H 的 next 为 nullptr，front 和 rear 同时指向 H。',sentinel);
      return t.frames;
    }
    if(mode==='destroy')show('destroy','析构先调用 Clear()，哨兵此时还在。',sentinel);
    show('start','p 读取 front->next，准备逐个检查数据结点。',nodes[0]);
    while(nodes.length){
      const p=nodes.shift();
      show('unlink','哨兵的 next 跳过 '+p.id+'，改接 '+(nodes[0]?.id??'nullptr')+'，旧结点由 p 暂存。',p);
      releasedRear=rear===p.id;
      show('free','delete p 归还 '+p.id+'。'+(releasedRear?'rear 尚待复位，绝不能通过它访问结点。':''),null);
      show('advance','p 重新读取 front->next。',nodes[0]);
    }
    rear=sentinel.id;
    releasedRear=false;
    show('resetRear','rear = front，尾指针回到哨兵 H，空队可以再次接收尾插。',sentinel);
    if(mode==='destroy')t('deleteHead','delete front 归还哨兵 H，队列对象的生命周期结束。',
      facts('内存状态',['哨兵 H','已释放']));
    return t.frames;
  }, '', {exercises: [
    {"type":"input","prompt":"Clear 后 H.next 已为空，为使下次尾插安全，rear 应指向哪个结点？填标识。","answer":"H","derive":"旧尾已释放，必须让 rear = front，重新通过 H.next 接入。"}
  ]});

  const linkQueueStatus=linkQueueLesson('linkqueue-status-traverse','2. 长度、判空与遍历：GetLength / IsEmpty / Traverse','84–85、90',{
    diagram: 'linked-queue-ends',
    caption: "从哨兵的下一格起步，经过每个真实元素。尾指针最后停在末项处。",
    problem: "H → 10 → 20 → 30 有四个结点，为什么长度是 3？",
    points: ["p 从 front 的后继 10 开始，经过 10、20、30，count 从 0 增到 3。遇到 nullptr 就返回。",
      "H 只作入口，不能计数。直接比较 rear 和 front 可判空，本类求长度却要走过全部数据结点。"],
    detailTitle: "对照判空、计数与回调遍历",
    intuition: {mapping: [["H","只提供入口"],["p","沿 next 行走的局部指针"],["Visit","对每个数据域执行一次操作"]],
      boundary: "哨兵的 data 不代表队列元素。rear 本身在非空队中也要访问，终点是 nullptr。"},
    formal: {formulas: [
      {expr: "rear == front", purpose: "不扫描即可判空。",
       symbols: "front 固定在 H，非空时 rear 指向数据结点。", why: "有任意一项，尾指针就离开 H。只在没有数据时两个地址才相同。",
       example: "H → 10 中 rear 指向 10，虽只有一项仍为非空。"}
    ], table: {"headers":["操作","起点和终点","代价"],"rows":[["IsEmpty","比较两端地址","O(1)"],["GetLength","从 H.next 到 nullptr","O(n)"],["Traverse","同一路径，回调 n 次","另计回调耗时"]]}},
    walkthrough: [
      "对 H → 10 → 20，令 count = 0。p 先到 10，再到 20，计数变为 1、2。",
      "把计数换成 Visit，收到的仍是 10、20。空队从 nullptr 开始，循环一次也不执行。"
    ],
    codeGuide: {vars: [["count","已经过的数据结点数"],["const Node* p","只读游标，不移动成员指针"]],
      decisions: "从 front->next 起步跳过 H。每轮先确认 p 非空，处理当前数据后再走 next，保证尾项不漏。"},
    summary: {
      core: "求长与遍历走同一条链，判空只比较指针。",
      relation: "数组能靠下标差求长，独立分配的结点不能靠地址差计数。",
      whenToUse: "偶尔统计时可省去长度字段。",
      whenNot: "频繁求长时可额外维护计数。",
      pitfalls: "以 p != rear 为条件会漏掉末项。",
      examFocus: "找出多算哨兵或漏算链尾的循环。",
      realWorld: "按接单顺序查看待办任务，保留原队列。"
    }
  },`template <class ElemType>
int LinkQueue<ElemType>::GetLength() const {
  // 跳过哨兵，走到空指针才算完最后一项。
  int count = 0;
  for (const Node<ElemType> *p = front->next; p != nullptr; p = p->next) // @countWalk
    count++; // @count
  return count; // @length
}

template <class ElemType>
bool LinkQueue<ElemType>::IsEmpty() const {
  // 非空时尾指针必定离开哨兵，无需扫描。
  return rear == front; // @empty
}

template <class ElemType>
void LinkQueue<ElemType>::Traverse(void (*Visit)(const ElemType &)) const {
  for (const Node<ElemType> *p = front->next; p != nullptr; p = p->next) // @visitWalk
    // 只读数据域，移动的是局部指针。
    (*Visit)(p->data); // @visit
}
`,[queueValues(),pick('op','操作','length',{length:'GetLength 求长度',empty:'IsEmpty 判空',traverse:'Traverse 遍历'})],({a,op})=>{
    const t=trace(),nodes=linkedNodes(a),rear=rearId(nodes),seen=[];
    let count=0;
    const show=(mark,note,p)=>t(mark,note,linkQueuePanel(nodes,rear,p?.id),
      facts('扫描状态',['front',sentinel.id],['rear',rear],['p',p?.id??'nullptr'],
        ['count',count],['回调顺序',seen.join(' ')||'（空）']));
    if(op==='empty')show('empty','比较 rear 与 front，得到 '+(rear===sentinel.id)+'。',
      rear===sentinel.id?sentinel:nodes.at(-1));
    else{
      show(op==='length'?'countWalk':'visitWalk','跳过哨兵，从 front->next 起步。',nodes[0]);
      for(const p of nodes){
        if(op==='length'){
          count++;
          show('count','走到 '+p.id+'，只把数据结点记入 count，当前 count = '+count+'。',p);
        }else{
          seen.push(p.value);
          show('visit','把数据 '+p.value+' 交给 Visit，再沿 next 走。',p);
        }
      }
      if(op==='length')show('length','到达 nullptr，返回 '+count+'。');
      else show('visitWalk','到达 nullptr，遍历结束，front 和 rear 保持原位。');
    }
    return t.frames;
  }, '', {exercises: [
    {"type":"input","prompt":"H → 10 → 20 → 30，若误用 p != rear，从 H.next 起会调用几次 Visit？","answer":"2","derive":"只访问 10、20，到达 30 就提前停止。"}
  ]});

  const linkQueueOps=linkQueueLesson('linkqueue-ops','3. 入队、取头与出队：EnQueue / GetHead / DelQueue','87–89',{
    diagram: 'linked-queue-ends',
    caption: "尾插接在 `rear` 后，取头看 `front->next`。删掉末项时，尾指针回到哨兵。",
    problem: "同一段出队代码，怎样识别刚删掉的是最后一个结点？",
    points: ["默认选中“仅剩 1 项出队”，只取输入的首项 10 建队。让 p 指向 H 后面的 10，发现 p 和 rear 指向同一结点，摘下它时要把 rear 改回 front。",
      "若后面还有其他项，只让 H 接到下一项即可。无论哪种情况，都要在释放 p 前取出它的值。"],
    detailTitle: "检查单结点出队与空队尾插",
    intuition: {mapping: [["旧尾","连接新项的前驱"],["p","新结点或待删首项"],["e","传入数据或带出队头值"]],
      boundary: "首个数据在 front->next。空队仍有哨兵可供尾插，但不能读取队头。"},
    formal: {formulas: [
      {expr: "if (rear == p) rear = front", purpose: "删除前修复可能失效的尾指针。",
       symbols: "p 保存原首项，rear 指向末项。", why: "首尾地址相同说明队列将变空。先让 rear 指回存活的 H，才可释放 p。",
       example: "H → 10 → 20 删 10 不改尾；再删 20 必须复位。"}
    ], table: {"headers":["成员","成功时的改动","失败状态"],"rows":[["EnQueue","接新结点，再移动尾","分配失败 OVER_FLOW"],["GetHead","只写输出 e","空队 UNDER_FLOW"],["DelQueue","交出值、摘链、必要时复位、释放","空队 UNDER_FLOW"]]}},
    walkthrough: [
      "输入留空并选择尾插。旧尾为 H，先写 H.next = p，再令 rear 指向 p。若先移动，可能把新结点接到自己身上。",
      "仅剩一项时，先保存 p 与数据，令 H.next 为空。比较 rear 与 p，修正后再 delete。切到取头模式，两根指针都不动。"
    ],
    codeGuide: {vars: [["std::nothrow","分配失败时返回空指针"],["p->next","摘链前取得的后继"]],
      decisions: "分配成功后才接链。元素构造抛出的异常仍会传播。取头和出队都先判空，只有出队才改链接。"},
    summary: {
      core: "已有两端指针，尾插和摘首只需常数次指针操作。",
      relation: "DelQueue 比 GetHead 多出摘链和回收。",
      whenToUse: "适合持续到达的变长任务队列。",
      whenNot: "要求避免动态分配时考虑循环数组。",
      pitfalls: "不能在 delete p 后再读 p->next。",
      examFocus: "对比普通出队与唯一项出队的 rear。",
      realWorld: "消息处理器取走最后一条消息后仍需等待新消息。"
    }
  },`template <class ElemType>
Status LinkQueue<ElemType>::EnQueue(const ElemType e) {
  Node<ElemType> *p = new (std::nothrow) Node<ElemType>(e); // @newNode
  if (p == nullptr) return OVER_FLOW;
  // 先通过旧尾接入新结点，再移动尾指针。
  rear->next = p; // @attach
  rear = rear->next; // @moveRear
  return SUCCESS; // @enSuccess
}

template <class ElemType>
Status LinkQueue<ElemType>::GetHead(ElemType &e) const {
  if (!IsEmpty()) { // @headGuard
    // 跳过哨兵，只读首项，不摘链。
    e = front->next->data; // @head
    return SUCCESS; // @headSuccess
  }
  return UNDER_FLOW; // @headUnder
}

template <class ElemType>
Status LinkQueue<ElemType>::DelQueue(ElemType &e) {
  if (!IsEmpty()) { // @delGuard
    Node<ElemType> *p = front->next; // @save
    e = p->data; // @read
    // 先接回后继，释放后不能再读 p->next。
    front->next = p->next; // @unlink
    // 若原首项也是尾项，先修复 rear 再释放。
    if (rear == p) rear = front; // @checkRear,resetRear
    delete p; // @free
    return SUCCESS; // @delSuccess
  }
  return UNDER_FLOW; // @delUnder
}
`,[queueValues(),pick('op','操作','last',{
    enqueue:'尾插 EnQueue',head:'取头 GetHead',dequeue:'普通出队',last:'仅剩 1 项出队',under:'空队下溢 UNDER_FLOW'
  }),inputItem()],({a,op,value})=>{
    const nodes=linkedNodes(op==='last'?[a[0]??10]:op==='under'?[]:a),t=trace();
    let rear=rearId(nodes),output=null;
    const show=(mark,note,active,p=null,status='等待')=>t(mark,note,linkQueuePanel(nodes,rear,active),
      facts('操作状态',['front',sentinel.id],['front->next',nodes[0]?.id??'nullptr'],
        ['rear',rear],['暂存 p',p],['输出 e',output],['Status',status]));
    if(op==='enqueue'){
      const p={id:'新结点',value};
      show('newNode','申请新结点，写入 '+value+'，其 next 为 nullptr。',rear,p.id);
      nodes.push(p);
      show('attach','通过原 rear 的 next 挂上新结点，rear 暂时仍停在原处。',rear,p.id);
      rear=p.id;
      show('moveRear','rear 沿 next 指向新结点。',rear,p.id);
      show('enSuccess','队尾更新完毕，返回 SUCCESS。',rear,null,'SUCCESS');
      return t.frames;
    }
    const head=op==='head';
    show(head?'headGuard':'delGuard','检查 rear == front，当前队列'+(nodes.length?'非空。':'为空。'),sentinel.id);
    if(!nodes.length)show(head?'headUnder':'delUnder','空队没有数据结点，未写入输出参数。',sentinel.id,null,'UNDER_FLOW');
    else if(head){
      output=nodes[0].value;
      show('head','从 front->next 取得 '+output+'，两个成员指针留在原位。',nodes[0].id);
      show('headSuccess','取头完成，返回 SUCCESS。',nodes[0].id,null,'SUCCESS');
    }else{
      const p=nodes[0];
      show('save','p 保存真实队头 '+p.id+' 的地址。',p.id,p.id);
      output=p.value;
      show('read','把数据 '+output+' 交给 e。',p.id,p.id);
      nodes.shift();
      show('unlink','让哨兵直接接到 '+(nodes[0]?.id??'nullptr')+'，摘下的结点还由 p 持有。',sentinel.id,p.id);
      if(rear===p.id){
        rear=sentinel.id;
        show('resetRear','rear == p，正在删除最后一项。先把 rear 拉回 front，再释放 p。',sentinel.id,p.id);
      }else show('checkRear','rear 与 p 不同，保留队尾标记。',rear,p.id);
      show('free','delete p 归还 '+p.id+'。',sentinel.id);
      show('delSuccess','出队完成，返回 SUCCESS。',sentinel.id,null,'SUCCESS');
    }
    return t.frames;
  },'选择「仅剩 1 项出队」时取输入的首项，输入为空则用 10。「空队下溢」直接从空队起步。', {exercises: [
    {"type":"input","prompt":"空队依次 EnQueue(8)、GetHead(e)、DelQueue(e)。这三次操作共释放几个结点？","answer":"1","derive":"取头不删，出队只释放 8 所在结点，哨兵保留。"}
  ]});

  D.chapters[4]=[sequential,seqStackClass,seqStackStatus,seqStackOps,seqStackCopy,shared,
    linkStack,linkStackClass,linkStackStatus,linkStackOps,postfix,infix,lineQueue,
    ring,seqQueueClass,seqQueueStatus,seqQueueOps,seqQueueCopy,
    chainQueue,linkQueueClass,linkQueueStatus,linkQueueOps,queueVariants,train,call,hanoi,tail,fibonacci,explicit];
})(globalThis.DS);
