(function(D) {
  "use strict";
  const {lesson:L,list,int,text,pick,trace,row,table,facts,require:check}=D;
  const definition='线性表的定义', sequential='顺序表', linked='链式表示', applications='线性表的应用';
  const value=int('x','元素值',24,-99999,99999);
  const position=int('i','位置（从 1 起）',3,1,13);
  const listField=list('a','初始元素','11, 13, 19, 27, 29, 31, 35');

  function choice(prompt,derive,right,wrong,why) {
    const options = [{id:'a',label:right,correct:true},{id:'b',label:wrong,why}];
    return {type:'choice',prompt,derive,options:prompt.length%2 ? options.reverse() : options};
  }
  const fill=(prompt,answer,match,why,derive)=>({type:'input',prompt,answer,commonMistakes:[{match,why}],derive});

  const adt=L('linear-list',definition,'线性表及其操作接口','3–5',{
    diagram: "logical-four",
    caption: "先找图中的线性结构，沿着一条线认出成绩的前后邻居。",
    problem: "成绩 72、65、83 排在开头，第 3 项该读哪格？",
    points: ["第 1 项在 a[0]，第 2 项在 a[1]，第 3 项在 a[2]，读到 83。若拿着 83 问位置，查找方向就反过来。",
      "GetElem 已知位序取值，LocateElem 已知值找位序。接口从 1 数，数组从 0 数，转换只做一次。"],
    detailTitle: "对照按位取值和按值定位",
    intuition: {paragraphs: ['成绩 (72, 65, 83, 94, 87, 98, 57) 按登记顺序排列。83 的直接前驱是 65，直接后继是 94。职工编号 ("0108", "0110", "0122", "0132", "0718") 也能排成表，用字符串才能保留开头的零。'], boundary: '首项无前驱，末项无后继。只有一项时两者都没有。空表连首项也没有。'},
    formal: {paragraphs: ['线性表是 n 个同类型元素组成的有限序列，记作 L = (a₁, a₂, ..., aₙ)。表长 n ≥ 0，n = 0 时 L = ()。元素可以是一整条职工记录，记录中的六个字段合起来只占一个逻辑位置。'], formulas: [
      {expr:'k = i − 1，i = k + 1',purpose:'在接口和数组之间换算。',symbols:'i 为序号 1…n，k 为下标 0…n−1。',why:'第一个元素距起点零格，第 i 个元素前面恰有 i−1 格。',example:'第 7 项 57 存在 a[6]。'}
    ]},
    walkthrough: ['初始化后用求长度、判空确认状态。成绩表 n = 7，取第 3 项时跨过前两项，读 a[2] 得 83。',
      '反过来定位 83，先比较 72、65，再在下标 2 命中，送回序号 3。重复时取第一次，没找到用 0 表示。',
      '修改只替换原值。插入或删除会改变后续序号，清空后长度归零。'],
    codeGuide: {paragraphs: ['at 接收序号 position，locate 接收目标 key。const 引用让两者共享原表并只读。'], decisions: ['按位访问在数组上只需一次寻址。按值寻找没有现成的下标，最坏比较 n 次。']},
    summary: {core: '线性表规定元素的先后关系。', relation: '顺序表和链表都能实现这些接口。',
      whenToUse: '需要按次序保存同类记录。', whenNot: '一人有多个直接下属时应考虑树。',
      pitfalls: '顺序不意味着按值排序。', examFocus: '区分下标 0 和定位失败的返回值 0。', realWorld: '在花名册中按序号取人、按工号找位置。'}
  },`
int at(const vector<int>& a,int position) {
  return a.at(position-1); // @get
}
int locate(const vector<int>& a,int key) {
  for(int i=0;i<int(a.size());++i)
    if(a[i]==key) return i+1; // @find
  return 0; // @miss
}
int length(const vector<int>& a) { return a.size(); } // @start,size
`,[list('a','按登记顺序输入成绩','72, 65, 83, 94, 87, 98, 57'),position,value,pick('op','操作','get',{get:'取第 i 项',find:'查找元素值',size:'长度与判空'})],
  ({a,i,x,op})=>{
    if(op==='get') check(i<=a.length,'取值时位置必须在 1 到表长之间。');
    const t=trace(), view=(mark,note,index)=>t(mark,note,row('逻辑位置',a,index,Object.fromEntries(a.map((_,j)=>[j,'第 '+(j+1)+' 项']))));
    view('start','当前线性表有 '+a.length+' 项。');
    if(op==='get')view('get','第 '+i+' 项是 '+a[i-1]+'，数组下标为 '+(i-1)+'。',i-1);
    if(op==='find'){
      const j=a.indexOf(x);
      for(let k=0;k<(j<0?a.length:j+1);k++)view('find','比较第 '+(k+1)+' 项，值为 '+a[k]+'。',k);
      view(j<0?'miss':'find',j<0?'未命中，返回 0。':'第一次命中在第 '+(j+1)+' 项。',j);
    }
    if(op==='size')view('size',a.length?'长度 '+a.length+'，判空为假。':'长度 0，判空为真。');
    return t.frames;
  },'',{exercises: [fill('成绩表中 98 的直接前驱对应哪个数组下标？',4,5,'5 是前驱的逻辑序号。','98 在第 6 位，前驱 87 在第 5 位，下标为 5−1。')]});

  const seq=L('seq-list',sequential,'顺序表的容量、访问和遍历','6–17、21',{
    diagram: "storage-seq-link",
    caption: "看图中上方连号座位，想象前 4 座有人、后 4 座待用。",
    problem: "八个槽只存了 11、13、19、27，能改第 5 项吗？",
    points: ["先改第 3 项。把位序 3 减一，在 a[2] 写 24，结果为 [11,13,24,27]，长度仍是 4。",
      "能否修改看有效长度，能否再插入才看剩余容量。遍历到 27 就停，否则会把预留槽也当成数据。"],
    detailTitle: "区分有效区和预留区",
    intuition: {paragraphs: ['把一排座位从 0 编到 7。前四座依次坐着 11、13、19、27。再往右有座位，名单却到此为止。'], boundary: '有效区是 [0, length)，预留区是 [length, maxLength)。即使预留格里留着旧值，也不能用 GetElem 读取。'},
    formal: {paragraphs: ['顺序表用物理地址连续的一块空间存储元素，逻辑相邻的两项占相邻槽。每格宽度相同，因此给定序号即可随机访问，耗时 O(1)。始终保持 0 ≤ length ≤ maxLength。'], formulas: [
      {expr:'地址(aᵢ) = B + (i−1) × w',purpose:'求第 i 项的起始字节地址。',symbols:'B 是首地址，w 是单个元素占用的字节数。',why:'从首地址跳过 i−1 个等宽槽，无须读取途中的值。',example:'B = 1000，w = 4，第 3 项从 1008 开始。'}
    ]},
    walkthrough: ['设容量 8、长度 4。读第 3 项直接到下标 2，改成 24 后表长仍为 4。',
      '遍历依次访问下标 0、1、2、3。到 4 就停，遍历 n 项耗时 O(n)。',
      '切换到清空，观察所有槽变成预留。容量仍为 8，下次追加从下标 0 开始。'],
    codeGuide: {paragraphs: ['简化示例用 vector 预建 cap 个槽，elems.size() 对应教材的 maxLength，另用 length 记录有效项数。'], decisions: ['演示入口先核对容量和位置。类模板会把位置检查放进 GetElem 和 SetElem。']},
    summary: {core: '连续等宽存储支持按位直达。', relation: '表长决定遍历终点，容量决定还能否插入。',
      whenToUse: '位置已知且经常读取。', whenNot: '频繁在表头插入会反复搬移。',
      pitfalls: 'length 是首个未用下标，满表时它已经越界。', examFocus: '按地址算序号，区分表满和表空。', realWorld: '为每天的测量值预留固定空间。'}
  },`
class Seq {
  vector<int> elems;
  int length=0;
public:
  Seq(int cap,const vector<int>& values):elems(cap),length(values.size()) {
    copy(values.begin(),values.end(),elems.begin()); // @start
  }
  int get(int i) const { return elems[i-1]; } // @get
  void set(int i,int x) { elems[i-1]=x; } // @set
  int size() const { return length; }
  bool empty() const { return length==0; }
  void clear() { length=0; } // @clear
  void traverse() const {
    for(int i=0;i<length;++i) cout<<elems[i]<<' '; // @read
  }
};
`,[list('a','初始元素','11, 13, 19, 27'),int('cap','容量',8,0,13),position,value,pick('op','操作','set',{get:'取元素',set:'修改元素',read:'遍历',clear:'清空'})],
  ({a,cap,i,x,op})=>{
    check(a.length<=cap,'初始元素不能超过容量。');
    if(op==='get'||op==='set')check(i<=a.length,'位置须指向一个有效元素。');
    const t=trace(), slots=Array(cap).fill(null), output=[];
    let length=a.length;
    a.forEach((e,j)=>{slots[j]=e;});
    const show=(mark,note,j)=>t(mark,note,seqSlots('物理存储槽',slots,length,j),facts('', ['length',length],['maxLength',cap],['IsEmpty',length===0]),row('访问结果',output));
    show('start','有 '+length+' 个有效元素，其余槽可复用。');
    if(op==='get'){output.push(slots[i-1]);show('get','直接读 a['+(i-1)+']。',i-1);}
    if(op==='set'){slots[i-1]=x;show('set','写 a['+(i-1)+'] = '+x+'。',i-1);}
    if(op==='read'){for(let j=0;j<length;j++){output.push(slots[j]);show('read','访问第 '+(j+1)+' 个数据元素。',j);}if(!length)show('read','表为空，遍历无需访问。');}
    if(op==='clear'){length=0;show('clear','长度重置为 0，预留空间仍留在数组中。');}
    return t.frames;
  },'',{exercises: [choice('容量 8、长度 4，SetElem(5, 24) 会怎样？','合法修改位置只有 1 到 4。要增加第 5 项应调用插入。','返回 RANGE_ERROR','写入并自动增长','SetElem 只能替换已有项。')]});

  const seqEditStory = [
    {
      heading: '同样在第 4 位插入 24：顺序表搬元素，链表只改两根指针',
      prose: [
        '在 `(11, 13, 19, 27, 29, 31, 35)` 的第 4 位插入 `24`，顺序表必须把 27～35 依次右移一格腾出空位；而且**必须从最右边的 35 开始搬**，先搬 27 会把还没移走的 29 覆盖掉。',
        '把这件事和单链表放在一起看，就能彻底分清**定位成本**和**修改成本**：'
      ],
      panel: D.compare('同一位置（第 4 位）插入同一个元素 24', {
        title: '顺序表（数组）',
        badge: '定位 O(1) · 修改 O(n)',
        panels: [
          row('连续内存：必须右移 4 项', [11, 13, 19, 24, 27, 29, 31, 35, '·'], 3, {3:'新写入',4:'右移',5:'右移',6:'右移',7:'右移'}, false, {3:'next',4:'blue',5:'blue',6:'blue',7:'blue',8:'muted'}),
          facts('', ['定位第 4 位', 'O(1) 算下标'], ['搬移元素', '4 次（n−i+1）'])
        ]
      }, {
        title: '单链表（指针链）',
        badge: '定位 O(n) · 修改 O(1)',
        panels: [
          row('只改前驱 19 和新结点 24 的 next', ['H', 11, 13, 19, 24, 27, 29, 31, 35], 4, {3:'p(前驱)',4:'q(新)'}, true, {3:'blue',4:'next',5:'ok'}),
          facts('', ['定位前驱 19', 'O(n) 走 3 步'], ['改写指针', '2 次（零元素搬移）'])
        ]
      }, '顺序表胜在按位置直达，输在插入/删除后方元素整体挪动；单链表恰恰相反——已知前驱时修改只要 O(1)，但按位序找前驱需要顺链走过去。')
    },
    {
      heading: '为什么插入从右往左搬，删除却要从左往右搬？',
      prose: [
        '记住一条原则：**永远从空位旁边开始搬，保证下一次还要读取的元素不被提前覆盖**。插入时空槽在最右端，所以从表尾 `n` 倒着往 `i` 右移；删除时缺口就在第 `i` 位，所以从 `i+1` 正着往表尾左移。',
        '表尾插入（`i = n + 1`）和表尾删除（`i = n`）后面没有任何元素要搬，循环执行 0 次，都是 **O(1)**。'
      ]
    }
  ];

  const move=L('seq-edit',sequential,'顺序表插入、删除与移动次数','18–20、22–25',{
    diagram: "seq-shift",
    caption: "对照图中两种搬法，看看谁先挪能保住原来第 3 格的值。",
    problem: "在 19 和 27 之间插入 24，为什么必须先搬最末尾的 35 而不是先搬 27？",
    points: ["从末尾开始，把 35、31、29、27 依次右移一格，再把 24 写进下标 3。若先搬 27，会覆盖还没移走的 29。",
      "删除时方向相反。先保存第 4 项，再从 27 开始向左补空位。插入和删除都要保证下一次读取的数还在。"],
    detailTitle: "逐格检查搬移方向",
    intuition: {paragraphs: ['让空位沿着队伍移动。插入时空位在最右端，从尾项开始右移。删除时空位就在被删处，先让它右边的邻居左移。'], boundary: '插入须有空槽，允许 i = n+1。删除须有原元素，只能取 1 ≤ i ≤ n。只统计搬动旧元素的次数。'},
    formal: {paragraphs: ['设 n 是操作前表长。插入要搬原第 i 到第 n 项，共 n−i+1 项。删除只搬第 i+1 到第 n 项，共 n−i 项。下面分别对合法位置等概率取平均。'], formulas: [
      {expr:'E插 = (n + … + 1 + 0)/(n+1) = n/2',purpose:'估计有空槽时一次插入的平均代价。',symbols:'① n 项有 n+1 个空隙，每个概率为 1/(n+1)。',why:'② i 从 1 到 n+1，代价从 n 降到 0。③ 首尾配对求和为 n(n+1)/2，再除以 n+1。',example:'④ n=7，(7+6+5+4+3+2+1+0)/8 = 28/8 = 3.5 次。'},
      {expr:'E删 = ((n−1) + … + 1 + 0)/n = (n−1)/2',purpose:'估计一次成功删除的平均代价。',symbols:'① n > 0，有 n 个可删位置，每个概率为 1/n。',why:'② i 从 1 到 n，代价从 n−1 降到 0。③ 等差求和得 n(n−1)/2，再除以 n。',example:'④ n=8，(7+6+5+4+3+2+1+0)/8 = 28/8 = 3.5 次。'}
    ]},
    walkthrough: ['插入前有 (11,13,19,27,29,31,35)。j 从 7 降到 4，依次右移 35、31、29、27，再将 24 写入下标 3。共搬 7−4+1 = 4 次。',
      '删除从 (11,13,19,24,27,29,31,35) 开始。先取出 24，j 从 4 增至 7，依次左移 27、29、31、35。共搬 8−4 = 4 次。',
      '反向操作会怎样？插入若先搬 27，就会盖住 29。删除若先搬 35，就会盖住 31。对照面板中每一步的源格，找出第一次读到错误值的位置。'],
    codeGuide: {paragraphs: ['插入时 j 是目的下标，读 j−1。删除时 j 是源下标，写 j−1。两种循环都用旧 n 控制范围，最后才修改表长。'], decisions: ['每一步都要保证下次待读的值仍在。尾插和尾删循环执行零次，耗时 O(1)。平均和最坏时间均为 O(n)，原地搬移只需 O(1) 辅助空间。']},
    summary: {core: '搬移从空位旁边开始。', relation: '尾插是 i = n+1 的特例。',
      whenToUse: '尾部增删或偶尔在中间编辑。', whenNot: '经常在已知结点后插入可考虑链表。',
      pitfalls: '平均数可以是小数，单次搬移次数一定是整数。', examFocus: '先写位置范围，再列每个位置的代价。', realWorld: '在有序名单中插队后保持其他人的相对次序。'}
  },`
bool insert(vector<int>& e,int& n,int i,int x) {
  if(n==int(e.size()) || i<1 || i>n+1) return false; // @start
  for(int j=n;j>=i;--j) e[j]=e[j-1]; // 从空槽开始右移 // @right
  e[i-1]=x; // @write
  ++n; // @grow
  return true;
}
bool erase(vector<int>& e,int& n,int i,int& x) {
  if(i<1 || i>n) return false; // @eraseStart
  x=e[i-1]; // @take
  for(int j=i;j<n;++j) e[j-1]=e[j]; // 从缺口开始左移 // @left
  --n; // @shrink
  return true;
}
`,[listField,int('i','位置',4,1,13),value,int('cap','容量',9,0,14),pick('op','操作','insert',{insert:'插入',erase:'删除输入表中的一项',sample:'课件删除示例（固定八项、第 4 位、容量 9）'})],({a,i,x,cap,op})=>{
    if(op==='sample'){a=[11,13,19,24,27,29,31,35];i=4;cap=9;}
    const n=a.length, insert=op==='insert', t=trace();
    check(n<=cap,'初始元素不能超过容量。');
    check(i<=(insert?n+1:n),'位置超出本操作允许的区间。');
    const slots=[...a,...Array(cap-n).fill(null)];
    let length=n,moves=0;
    const wrong=slots.slice();
    const show=(mark,note,j)=>{
      const moving=mark==='right'||mark==='left';
      const k=insert?i+moves-1:n-moves;
      if(moving) {
        if(insert) wrong[k]=wrong[k-1];
        else wrong[k-1]=wrong[k];
      }
      t(mark,note,moving?D.compare('同一步，方向相反',
        {title:insert?'正确：从右向左':'正确：从左向右',panels:[row('保留未读值',slots,j)]},
        {title:'反例：逆着正确顺序复制',panels:[row('观察下一次要读的格子',wrong,[k-1,k])]},
        moves===1?'先看被覆盖的值是否还需要搬。':'比较两边重复出现的值。'):row('顺序表存储槽',slots,j),
        facts('', ['长度',length],['移动次数',moves],['容量',cap]));
    };
    show(insert?'start':'eraseStart','操作位置为第 '+i+' 项'+(insert?'插入。':'删除。'),i-1);
    if(insert){
      if(n===cap){show('start','表满，返回失败，未移动元素。');return t.frames;}
      if(n>i)t.ask(choice('右移时先搬哪一项？','末项右侧有空槽，搬完才能覆盖它原来的位置。','原末项','原第 i 项','会提前覆盖第 i+1 项。'));
      for(let j=n;j>=i;j--){slots[j]=slots[j-1];moves++;show('right','复制 a['+(j-1)+'] 到 a['+j+']。',[j-1,j]);}
      slots[i-1]=x;show('write','在已腾出的下标 '+(i-1)+' 写入 '+x+'。',i-1);
      length++;show('grow','有效长度加 1。');
    }else{
      show('take','读出待删除值 '+slots[i-1]+'。',i-1);
      for(let j=i;j<n;j++){slots[j-1]=slots[j];moves++;show('left','复制 a['+j+'] 到 a['+(j-1)+']。',[j-1,j]);}
      length--;show('shrink','有效长度减 1，末槽的内容不再属于表。');
    }
    return t.frames;
  },'可用上方预设直接对比正反搬移方向、表尾 O(1) 插入与课件删除示例。',{
    story: seqEditStory,
    presets: [
      {label: '中间插入（观察正反方向对比）', values: {a: '11, 13, 19, 27, 29, 31, 35', i: 4, x: 24, cap: 9, op: 'insert'}, step: 2},
      {label: '表尾插入（移动 0 次 O(1)）', values: {a: '11, 13, 19, 27, 29, 31, 35', i: 8, x: 24, cap: 9, op: 'insert'}, step: 1},
      {label: '课件删除示例（从左向右补位）', values: {op: 'sample'}, step: 2}
    ],
    exercises: [fill('长度 8，各位置等概率删除，平均搬几次？',3.5,4,'4 是删除第 4 项的单次代价。','(7+6+5+4+3+2+1+0)/8 = 3.5。'),
    choice('七项示例在第 4 位插入 24，误用 for(int j=i; j<=n; ++j) elems[j]=elems[j-1]，再写入 24，最后五项是什么？','j=4 用 27 覆盖 29，j=5 读到的仍是 27，直至末尾。最后只改下标 3。','24,27,27,27,27','24,27,29,31,35','这是倒序搬移才能保住的结果。')]});

  function seqSlots(title, slots, length, active = []) {
    const tags = slots.map((_, i) => i + (i < length ? ' · 有效' : ' · 预留'));
    return row(title, slots, active, tags);
  }

  const seqClass=L('seqlist-class-def',sequential,'1. SeqList 类模板定义与内存布局','7–9',{
    diagram: "seqlist-memory-layout",
    caption: "顺着 elems 的箭头找第一格，再用 length 数已入座的人，用 maxLength 数整排座位。",
    problem: "容量 6、长度 4 的表，六个整数都放在对象内部吗？",
    points: ["对象里记录 length=4、maxLength=6 和数组首地址 elems。沿地址才找到六个槽，前四格存 1、2、3、4。",
      "把元素类型换成 double，数组每格的宽度会变。访问第 i 项仍从首地址跨过 i−1 格。"],
    detailTitle: "从成员字段找到各个接口",
    intuition: {paragraphs: ['局部对象像一张登记卡，elems 记下整排槽的起点，length 记已用数，maxLength 记总数。'], boundary: '地址是示意值。对象的大小还可能包含对齐填充和虚函数表指针，不能把堆数组算进 sizeof(对象)。'},
    formal: {paragraphs: ['模板参数 ElemType 决定每格的类型。protected 限制对三个字段的直接访问，public 成员负责维持 0 ≤ length ≤ maxLength。']},
    walkthrough: ['选 int，每格按 4 字节计。容量 6 占 24 字节元素空间，长度 4 只允许访问下标 0 到 3。',
      '改选 double，每格按 8 字节计，数组变为 48 字节。有效项数和可插入的空位数都没变。'],
    codeGuide: {paragraphs: ['看签名先找数据流向。const ElemType & 是只读输入，ElemType & 可带回结果，函数尾的 const 限制对对象状态的修改。'], decisions: ['GetElem 用 ENTRY_FOUND 或 NOT_PRESENT 报告取值结果。编辑成功用 SUCCESS，位置不合法用 RANGE_ERROR，插入遇满表用 OVER_FLOW。']},
    summary: {core: '三个字段分别回答从哪里开始、用了多少、能装多少。', relation: '构造建立这些关系，编辑操作要保持它们。',
      whenToUse: '同一套算法处理不同元素类型。', whenNot: '需要自动扩容时，固定容量接口不够。',
      pitfalls: '指针大小不能推出数组长度。', examFocus: '区分字段空间与堆上元素空间。', realWorld: '按记录大小估算批量存储需求。'}
  },`
enum Status { SUCCESS, OVER_FLOW, RANGE_ERROR, NOT_PRESENT, ENTRY_FOUND }; // @enum
constexpr int DEFAULT_SIZE = 1000;

template <class ElemType>
class SeqList {
protected:
  int length; // 只允许读取前 length 格 // @fields
  int maxLength; // 决定何时拒绝插入 // @fields
  ElemType *elems; // 持有独立数组的首地址 // @fields
public:
  SeqList(int size = DEFAULT_SIZE); // @ctors
  SeqList(ElemType v[], int n, int size = DEFAULT_SIZE); // @ctors
  virtual ~SeqList(); // @ctors
  int GetLength() const; // @query
  bool IsEmpty() const; // @query
  void Clear(); // @edit
  void Traverse(void (*Visit)(const ElemType &)) const; // @query
  int LocateElem(const ElemType &e) const; // @query
  Status GetElem(int i, ElemType &e) const; // @query
  Status SetElem(int i, const ElemType &e); // @edit
  Status DeleteElem(int i, ElemType &e); // @edit
  Status InsertElem(int i, const ElemType &e); // @edit
  Status InsertElem(const ElemType &e); // @edit
  SeqList(const SeqList<ElemType> &sa); // @copy
  SeqList<ElemType>& operator=(const SeqList<ElemType> &sa); // @copy
};
`,[
    pick('elemType','元素类型 ElemType','int',{int:'int（4 字节）',char:'char（1 字节）',double:'double（8 字节）'}),
    int('cap','容量 maxLength',6,1,12),int('len','当前长度 length',4,0,12)
  ],({elemType,cap,len})=>{
    check(len<=cap,'当前长度不能超过容量。');
    const t=trace(), bytes={int:4,char:1,double:8}[elemType];
    t('enum','接口用有名字的状态码交代处理结果。',
      row('Status 状态码',['SUCCESS','OVER_FLOW','RANGE_ERROR','NOT_PRESENT','ENTRY_FOUND']));
    t('fields','局部对象在栈上记三笔账，elems 保存堆数组的首地址。',
      table('栈上控制块（仅统计字段）',['字段','值','常见 64 位示例'],[
        ['elems','0x1000','8 B'],['length',len,'4 B'],['maxLength',cap,'4 B']
      ]));
    const slots=Array.from({length:cap},(_,i)=>i>=len?null:elemType==='char'?String.fromCharCode(65+i):elemType==='double'?i+0.5:i+1);
    t('ctors','构造时为整排槽位一次分配连续空间，前 length 格是有效区。',
      seqSlots('堆数组 0x1000',slots,len),
      facts('堆区元素存储',['ElemType',elemType],['单元素字节',bytes],['总字节',cap*bytes]));
    const interfaces=[
      ['构造析构','SeqList(size)、SeqList(v, n, size)、~SeqList()',3],
      ['查询遍历','GetLength、IsEmpty、Traverse、LocateElem、GetElem',5],
      ['增删改','Clear、SetElem、DeleteElem、InsertElem(i, e)、InsertElem(e)',5],
      ['深拷贝赋值','SeqList(sa)、operator=',2]
    ];
    ['ctors','query','edit','copy'].forEach((mark,i)=>{
      t(mark,'15 个公开成员速览。当前查看'+interfaces[i][0]+'。',
        table('公开接口',['分组','签名速览','数量'],interfaces,i));
    });
    return t.frames;
  },'',{exercises: [fill('每格 8 字节，容量 6，长度 4，数组元素区共多少字节？',48,32,'32 只算了有效区。','分配覆盖全部六格，6 × 8 = 48。')]});

  const seqConstructors=L('seqlist-constructors',sequential,'2. 构造函数：空表与数组初始化','8、10–11',{
    diagram: "seqlist-memory-layout",
    caption: "两种构造都先订一排连续座位。数组构造再照着 v 的名单从左往右安排。",
    problem: "用 [11,13,19,27] 建一张容量为 6 的表，要复制几格？",
    points: ["先申请 6 格，再按下标 0 到 3 复制四个数。新表长度是 4，末两格预留，不能从源数组继续读。",
      "若只给容量，就构造空表。两种构造都需要空间，区别在于有没有初始元素要写入。"],
    detailTitle: "比较空表构造和数组构造",
    intuition: {paragraphs: ['先准备一排独立的槽，再决定要填几格。空表只做准备，数组构造还要把值逐个抄进来。'], boundary: '调用前保证 size 非负、0 ≤ n ≤ size，且 v 至少有 n 项可读。课件代码没有检查这些前提。'},
    formal: {paragraphs: ['构造函数与类同名，无返回类型。size 指定容量，省略时取声明中的 DEFAULT_SIZE。v[] 给出数据起点，n 单独给出复制项数。']},
    walkthrough: ['SeqList<int> a(6) 申请六格，记录容量 6、长度 0。',
      '用 v = {11,13,19,27} 构造 b(v,4,6)，先记长度 4，再复制下标 0 到 3。之后修改 v[0]，b 的首项仍是 11。'],
    codeGuide: {paragraphs: ['new ElemType[size] 为整个容量分配空间。assert(elems) 检查指针，普通抛异常的 new 分配失败时通常在断言前就已抛出。'], decisions: ['复制循环以 length 为界，用 size 会在 n 较小时越过源数据。']},
    summary: {core: '分配看 size，复制看 n。', relation: '拷贝构造从另一张表取得这两个数。',
      whenToUse: '已知初始数据量和容量上限。', whenNot: 'n 大于 size 时应先调整容量。',
      pitfalls: '断言不能验证源数组长度。', examFocus: '写出两种构造完成后的字段值。', realWorld: '载入四条初始记录，预留两格待追加。'}
  },`
template <class ElemType>
SeqList<ElemType>::SeqList(int size) {
  elems = new ElemType[size]; // @emptyAlloc
  assert(elems); // @emptyAssert
  maxLength = size; // @emptyCap
  length = 0; // 已有空间，尚无数据 // @emptyLength
}

template <class ElemType>
SeqList<ElemType>::SeqList(ElemType v[], int n, int size) {
  elems = new ElemType[size]; // @arrayAlloc
  assert(elems); // @arrayAssert
  maxLength = size; // @arrayCap
  length = n; // 只从源数组读取 n 项 // @arrayLength
  for (int i = 0; i < length; i++)
    elems[i] = v[i]; // @copy
}
`,[
    pick('mode','构造方式','array',{empty:'空表构造 SeqList(size)',array:'数组初始化 SeqList(v, n, size)'}),
    list('v','源数组 v','11, 13, 19, 27'),int('size','容量 size',6,1,12)
  ],({mode,v,size})=>{
    const array=mode==='array';
    if(array) check(v.length<=size,'源数组元素数不能超过容量。');
    const t=trace(), slots=Array(size).fill(null);
    let length='待写入', capacity='待写入';
    const show=(mark,note,i)=>t(mark,note,
      ...(array?[row('源数组 v',v,i)]:[]),
      row('堆数组 elems（· 表示尚未写入）',slots,i),
      facts('对象控制块',['elems','0x1000'],['length',length],['maxLength',capacity]));
    show(mode+'Alloc','new[] 拿到 '+size+' 个连续的 int 槽，尚未写入任何值。');
    show(mode+'Assert','elems 指向 0x1000，非空断言通过。');
    capacity=size;
    show(mode+'Cap','写入 maxLength = '+capacity+'。');
    length=array?v.length:0;
    show(mode+'Length','写入 length = '+length+(length?'，随后逐项初始化有效区。':'，空表构造完成。'));
    if(array) v.forEach((value,i)=>{
      slots[i]=value;
      show('copy','把 v['+i+'] 的 '+value+' 写进 elems['+i+']。',i);
    });
    return t.frames;
  },'',{exercises: [choice('v 只有三项，构造 b(v,3,6) 时循环应复制几项？','i 从 0 到 2，剩余三格保留。','3 项','6 项','v[3] 已经越界。')]});

  const seqDestructor=L('seqlist-destructor',sequential,'3. 析构函数 ~SeqList() 与内存释放','8、12',{
    diagram: "seqlist-memory-layout",
    caption: "栈上的局部对象离开作用域时，析构函数沿 elems 找到并归还整块堆数组。",
    problem: "长度只有 4，析构时剩下的两个空槽怎么办？",
    points: ["elems 保存整块六槽数组的首地址。执行 `delete[] elems` 时整块存储一起释放，无须逐项删四次。",
      "申请用的是数组形式的 new，释放也必须用数组形式。只把 length 清零，数组仍然占用内存。"],
    detailTitle: "核对分配和释放记录",
    intuition: {paragraphs: ['对象保管数组的地址。交还整块数组后，对象才结束自己的清理工作。'], boundary: '空表也可能持有整块数组。释放责任由所有权决定，与 length 是否为零无关。'},
    formal: {paragraphs: ['~SeqList() 无参数、无返回类型。类声明中的 virtual 支持通过基类指针删除派生对象时执行相应析构。new[] 对应 delete[]。']},
    walkthrough: ['容量 6、长度 4 的局部表离开作用域，自动进入析构函数。',
      'delete[] elems 结束数组元素的生命周期，归还全部六格。改选反例，比较漏写方括号与完全漏掉释放的后果。'],
    codeGuide: {paragraphs: ['无需把 length 传给 delete[]。若元素本身有析构函数，数组释放还会逐个析构元素。'], decisions: ['同一块分配只能归还一次。普通 delete 与数组分配不匹配，行为未定义。']},
    summary: {core: '每块独占数组应恰好释放一次。', relation: 'Clear 保留数组，析构结束所有权。',
      whenToUse: '让局部对象离开作用域自动清理。', whenNot: '还要复用表时不要手动析构。',
      pitfalls: '漏掉释放会泄漏。', examFocus: '判断分配和释放方式是否匹配。', realWorld: '批处理退出时自动回收缓存。'}
  },`
template <class ElemType>
SeqList<ElemType>::~SeqList() { // @scope
  delete []elems; // 与数组形式的 new 配对 // @release
}

void ScopeDemo(int v[], int n, int cap) {
  {
    SeqList<int> local(v, n, cap); // @alive
  } // 离开作用域，自动调用 virtual ~SeqList() // @scope
}
// 反例：用 delete elems 或省略释放语句。 // @wrong
`,[
    list('a','当前有效元素','11, 13, 19, 27'),int('cap','容量 maxLength',6,1,12),
    pick('style','释放方式对比','correct',{correct:'规范：delete []elems;',wrong:'反例：漏写 [] 或忘记释放'})
  ],({a,cap,style})=>{
    check(a.length<=cap,'有效元素不能超过容量。');
    const t=trace(), slots=[...a,...Array(cap-a.length).fill(null)];
    const ledger=(status,owner)=>table('内存账本',['项目','地址／范围','状态'],[
      ['局部对象','栈控制块',owner],['堆数组','0x1000 起的 '+cap+' 槽',status]
    ]);
    t('alive','对象存活，栈控制块通过 elems 持有整块堆数组。',
      seqSlots('堆数组 0x1000',slots,a.length),ledger('占用','存活'),
      facts('对象控制块',['elems','0x1000'],['length',a.length],['maxLength',cap]));
    t('scope','执行到右花括号，自动进入 ~SeqList()。',ledger('等待归还','正在析构'));
    if(style==='correct'){
      t('release','delete[] 一次归还 '+cap+' 个槽，随后对象的存储结束使用。',
        ledger('整块已释放','作用域结束'),facts('结果',['状态','堆内存已安全归还，零泄漏'],['回收槽位',cap]));
    }else{
      t('wrong','反例只做账面演示。漏写 [] 会触发未定义行为，忘记释放会漏掉整块堆内存。',
        table('内存账本',['反例','后果'],[
          ['delete elems','与 new[] 失配，未定义行为'],['省略释放',cap+' 个槽泄漏']
        ],0),facts('风险',['仅释放首元素','错误想象，实际结果无保证'],['整块泄漏','忘记释放时发生']));
    }
    return t.frames;
  },'',{exercises: [choice('刚 Clear 的表离开作用域，还要释放数组吗？','Clear 只改长度，elems 仍指向原来的分配。','仍需 delete[]','无需释放','空表也占用预留空间。')]});

  const seqCopyCtor=L('seqlist-copy-ctor',sequential,'4. 拷贝构造函数（浅拷贝 vs 深拷贝）','9',{
    diagram: "seqlist-deep-copy",
    caption: "左图的两支箭头指向同一排座位，右图给副本另订了一排。",
    problem: "用 sa 创建 sb，再把副本首项改成 99，sa 也会变吗？",
    points: ["深拷贝给 sb 另开五个槽，复制 11、13、19。改完后 sb 从 99 开始，sa 仍从 11 开始。",
      "若只复制 elems 的地址，两张表就共用一块数组，改写会相互影响，析构时还可能重复释放。"],
    detailTitle: "沿两块数组追踪浅拷贝风险",
    intuition: {paragraphs: ['只抄门牌号，两人打开的是同一扇门。深拷贝另找一间房，把有效物品逐件搬过去，原件仍留在原处。'], boundary: '这里的深拷贝指两表拥有独立数组。元素内部资源如何复制，取决于 ElemType 自己的复制语义。'},
    formal: {paragraphs: ['SeqList(const SeqList<ElemType> &sa) 初始化新对象。常引用避免按值传参再次调用拷贝构造，同时保护源表。构造函数没有返回值。']},
    walkthrough: ['sa 指向 0x1000。浅拷贝使 sb 也指向 0x1000，写 sb 的首项为 99，sa 也读到 99。',
      'sb 先析构，sa.elems 悬空。sa 再析构就会二次释放，行为未定义。',
      '深拷贝给 sb 分配 0x2000，复制三项后改首项。sa 仍读到 11，两块数组可以分别释放。'],
    codeGuide: {paragraphs: ['沿着 maxLength、length、elems 三行看。两个整数可直接复制，指针要通过 new[] 获得新值。'], decisions: ['按容量分配，按长度复制。即使源表为空，仍要保留它的容量。']},
    summary: {core: '值相同，数组独立。', relation: '拷贝构造创建新对象，赋值处理已有对象。',
      whenToUse: '保留一份可独立修改的快照。', whenNot: '只需读取时可传常引用。',
      pitfalls: '浅拷贝即使从不写入也有二次释放风险。', examFocus: '画出第一次析构后另一指针的状态。', realWorld: '编辑前保存可恢复的名单。'}
  },`
template <class ElemType>
SeqList<ElemType>::SeqList(const SeqList<ElemType> &sa) {
  maxLength = sa.maxLength; // @start
  length = sa.length; // @start
  elems = new ElemType[maxLength]; // 副本独占新数组 // @allocate
  assert(elems); // @allocate
  for (int i = 0; i < length; i++)
    elems[i] = sa.elems[i]; // @copy
}
// 默认逐成员复制：sb.elems = sa.elems（两表指向同一块） // @shallow
// 观察副本首项修改：sb.elems[0] = newVal（示意类内部访问） // @change
// sb 先析构，再析构 sa；析构体执行 delete []elems。 // @destroy
`,[
    list('a','原表 sa 元素','11, 13, 19'),int('cap','容量 maxLength',5,1,10),
    int('newVal','拷贝后改副本第 1 项为',99,-99999,99999),
    pick('mode','拷贝机制','deep',{deep:'自定义深拷贝（正确）',shallow:'默认浅拷贝（翻车对比）'})
  ],({a,cap,newVal,mode})=>{
    check(a.length<=cap,'元素数不能超过容量。');
    const t=trace(), deep=mode==='deep', source=[...a,...Array(cap-a.length).fill(null)];
    const target=deep?Array(cap).fill(null):source, address=deep?'0x2000':'0x1000';
    let sourceState='0x1000', targetState='尚未分配', written=deep?0:a.length;
    const show=(mark,note,i)=>t(mark,note,
      ...(sourceState==='0x1000'?[seqSlots('sa 数组',source,a.length,i)]:[]),
      ...(targetState===address?[seqSlots('sb 数组',target,written,i)]:[]),
      facts('内存账本',['sa.elems',sourceState],['sb.elems',targetState],
        ['length',a.length],['maxLength',cap]));
    show('start','创建 sb(sa)，先从 sa 复制容量与长度。');
    targetState=address;
    if(deep){
      show('allocate','new[] 给 sb 独立的 0x2000，地址非空。');
      a.forEach((value,i)=>{
        target[i]=value;
        written++;
        show('copy','从 sa.elems['+i+'] 复制 '+value+' 到 sb 的对应槽。',i);
      });
    }else{
      show('shallow','默认复制抄走了 0x1000 这个地址，两表现在看的是同一排槽。');
    }
    t.ask(choice('假设只复制指针，sb 析构后 sa.elems 会怎样？','两个指针都存着 0x1000，释放后该地址不再有效。','成为悬空指针','自动变成空指针','delete[] 不会改写其他对象的指针。'));
    if(a.length) target[0]=newVal;
    if(a.length) show('change','将 sb 首项写成 '+newVal+'。'+(deep?'sa 保持原值。':'sa 通过同一块数组也读到 '+newVal+'。'),0);
    targetState='已释放 '+address;
    if(!deep) sourceState='悬空 0x1000';
    show('destroy','sb 先析构，释放 '+address+'。'+(deep?'sa 仍持有自己的数组。':'sa 的指针已经悬空。'));
    sourceState=deep?'已释放 0x1000':'Double Free 警报';
    show('destroy',deep?'sa 再归还 0x1000，两块内存各释放一次。':'sa 再次请求释放 0x1000。Double Free 属于未定义行为，可能崩溃。');
    return t.frames;
  },'',{exercises: [choice('浅拷贝后从未修改副本，两个对象正常析构是否安全？','两个析构函数仍会对同一地址调用 delete[]。','仍有二次释放风险','安全，因为内容没变','风险来自所有权重复，与是否写入无关。')]});

  const seqCopyAssign=L('seqlist-copy-assign',sequential,'5. 赋值运算符 operator= 与自赋值防线','9',{
    diagram: "seqlist-deep-copy",
    caption: "看右侧的独立数组。赋值时，目标对象已经有一块旧数组，得先辨认对象身份。",
    problem: "sb 已存 5、8，再执行 sb = sa，原来的数组怎么办？",
    points: ["先检查两个对象是否相同。若不同，本例释放 sb 的旧数组，按 sa 的容量重新申请，再复制 11、13、19、27。",
      "若执行 sa = sa，源和目标就是同一个对象。先释放会连要读的源也删掉，所以要在释放之前检查 `this == &sa`。"],
    detailTitle: "对照普通赋值与自赋值",
    intuition: {paragraphs: ['把目标的旧内容换成源表的内容前，先看两张登记卡是不是同一张。即使两份成绩完全相同，也可能属于两个独立对象。'], boundary: '本例按教材思路先释放后分配，假设分配和复制成功。若新分配抛异常，旧指针可能悬空，工程实现可先准备好副本再交换。'},
    formal: {paragraphs: ['sa 是右侧常引用，this 指向左侧对象。&sa != this 比较对象地址。operator= 返回 SeqList<ElemType>&，让 a = b = c 能继续使用赋值结果。']},
    walkthrough: ['普通赋值先归还 sb 的 0x1000，再按 sa 的容量申请 0x3000，逐项复制。sa 的 0x2000 不动。',
      '换成 sa = sa，两边地址相同，跳过整个 if。若省去判断，delete[] 会连唯一的数据源也一起销毁，重新分配无法找回旧值。'],
    codeGuide: {paragraphs: ['先检查身份，再改目标。普通赋值要处理旧资源，新对象的拷贝构造没有这一步。'], decisions: ['return *this 放在 if 外，两个分支都返回左侧对象本身的引用。']},
    summary: {core: '先辨认对象，再替换资源。', relation: '析构、拷贝构造、赋值共同管理所有权。',
      whenToUse: '目标对象已存在且需要独立副本。', whenNot: '声明新对象时应走构造。',
      pitfalls: '比较元素是否相等无法判断对象身份。', examFocus: '追踪自赋值时跳过的语句和返回类型。', realWorld: '用已保存的名单覆盖当前版本。'}
  },`
template <class ElemType>
SeqList<ElemType>& SeqList<ElemType>::operator=(const SeqList<ElemType> &sa) {
  if (&sa != this) { // 自赋值时保住唯一的数据源 // @guard
    delete []elems; // @release
    maxLength = sa.maxLength; // @metadata
    length = sa.length; // @metadata
    elems = new ElemType[maxLength]; // @allocate
    assert(elems); // @allocate
    for (int i = 0; i < length; i++)
      elems[i] = sa.elems[i]; // @copy
  }
  return *this; // 返回左侧对象，支持连续赋值 // @return
}
`,[
    list('lhs','目标表 sb 原内容','5, 8'),list('rhs','源表 sa 内容','11, 13, 19, 27'),
    int('cap','sa 容量',6,1,10),
    pick('caseType','赋值场景','normal',{normal:'普通赋值 sb = sa',self:'自赋值 sa = sa'})
  ],({lhs,rhs,cap,caseType})=>{
    check(rhs.length<=cap,'源表 sa 的元素数不能超过容量。');
    const t=trace(), self=caseType==='self', source=[...rhs,...Array(cap-rhs.length).fill(null)];
    const predict=()=>t.ask(choice('执行 sa = sa 时，若去掉判断，delete[] 会释放谁的数组？','this 和 &sa 是同一地址，目标也是唯一的源。','源和目标共用的唯一数组','仅释放目标，源仍完好','这里只有一个对象。'));
    if(self){
      const show=(mark,note)=>t(mark,note,seqSlots('sa 自己的数组',source,rhs.length),
        facts('对象身份',['&sa','对象 A'],['this','对象 A'],['elems','0x2000'],
          ['length',rhs.length],['maxLength',cap]));
      show('guard','&sa 和 this 都指向对象 A。');
      predict();
      show('return','return *this 返回 sa 的引用，原数组照常可用。');
      return t.frames;
    }
    let length=lhs.length, capacity=Math.max(1,lhs.length);
    let address='0x1000', slots=[...lhs,...Array(capacity-length).fill(null)], written=length;
    const show=(mark,note,i)=>t(mark,note,seqSlots('源表 sa · 0x2000',source,rhs.length,i),
      ...(slots?[seqSlots('目标表 sb · '+address,slots,written,i)]:[]),
      facts('目标表 sb',['elems',address],['length',length],['maxLength',capacity]));
    show('guard','&sa 指向对象 A，this 指向对象 B。地址不同，进入 if。');
    predict();
    slots=null;
    address='0x1000 已释放';
    show('release','delete[] 归还 sb 的旧堆块 0x1000，等待重新分配。');
    capacity=cap;
    length=rhs.length;
    show('metadata','从 sa 复制 maxLength 和 length。');
    address='0x3000';
    slots=Array(capacity).fill(null);
    written=0;
    show('allocate','new[] 给 sb 分配 0x3000，非空断言通过。');
    rhs.forEach((value,i)=>{
      slots[i]=value;
      written++;
      show('copy','把 sa.elems['+i+'] 的 '+value+' 写到 sb.elems['+i+']。',i);
    });
    show('return','return *this 返回 sb 的引用。两个对象现在各管各的数组。');
    return t.frames;
  },'',{exercises: [choice('a = b = c 中，b = c 返回谁的引用？','在内层赋值中 this 指向 b，解引用得到 b。','b','c','c 是源参数，返回语句用的是 *this。')]});

  const seqStatus=L('seqlist-status-clear',sequential,'6. 状态查询与清空：GetLength / IsEmpty / Clear','8、13、21',{
    diagram: "seqlist-memory-layout",
    caption: "盯住控制块中的 length。把它改成 0，箭头和整排堆槽还在原地。",
    problem: "清空 [11,13,19,27] 后，为什么图中还能看见旧数？",
    points: ["Clear 把 length 从 4 改成 0。GetLength 返回 0，IsEmpty 为真，容量仍为 6。",
      "有效范围由长度划定。下一次追加会从下标 0 写起，所以清空不需要遍历旧元素。"],
    detailTitle: "清空前后逐项查询状态",
    intuition: {paragraphs: ['把有效区的终点拉回起点，原来的每一格就都能重新使用。'], boundary: '清空不销毁数组里的对象，也不保证擦除旧数据。'},
    formal: {paragraphs: ['三个成员都无参数。GetLength() const 返回 int 表长，IsEmpty() const 返回布尔值 length == 0。Clear() 改变长度，返回 void。']},
    walkthrough: ['原有四项、容量六格，两个查询分别得到 4 和 false。',
      'Clear 后得到 0 和 true，六格全部预留。再次 Clear 状态不变，下一次追加写下标 0。'],
    codeGuide: {paragraphs: ['查询直接使用成员 length，不必扫描数组找结束标记。'], decisions: ['Clear 只赋一次零，三个操作都是 O(1)。只有前两个函数能在常量表上调用。']},
    summary: {core: '是否为空只看有效项数。', relation: '清空后可追加，析构后对象已失效。',
      whenToUse: '分轮重用同一缓冲区。', whenNot: '需要立即释放内存时仅清空不够。',
      pitfalls: '元素值 0 也能是有效数据。', examFocus: '区分零长度、零容量和空指针。', realWorld: '每轮采样前重置计数。'}
  },`
template <class ElemType>
int SeqList<ElemType>::GetLength() const { return length; } // @length

template <class ElemType>
bool SeqList<ElemType>::IsEmpty() const { return length == 0; } // @empty

template <class ElemType>
void SeqList<ElemType>::Clear() { length = 0; } // 保留数组供下轮复用 // @clear
`,[
    list('a','当前元素','11, 13, 19, 27'),int('cap','容量 maxLength',6,1,12),
    pick('op','调用成员','clear',{len:'GetLength() 求表长',empty:'IsEmpty() 判空',clear:'Clear() 清空顺序表'})
  ],({a,cap,op})=>{
    check(a.length<=cap,'当前元素数不能超过容量。');
    const t=trace(), slots=[...a,...Array(cap-a.length).fill(null)];
    const show=(mark,note,length,result)=>t(mark,note,seqSlots('堆数组 elems · 0x1000',slots,length),
      facts('对象状态',['length',length],['maxLength',cap],['有效槽',length],['可复用槽',cap-length],['调用结果',result]));
    if(op==='clear'){
      show('clear','调用前，前 '+a.length+' 格属于顺序表。',a.length,'准备清空');
      show('clear','length 置 0。原值还在未激活槽中，整块空间可直接复用。',0,'清空完成');
    }else if(op==='len'){
      show('length','直接读取并返回 length。',a.length,a.length);
    }else{
      show('empty','检查 length == 0，得到 '+(a.length===0)+'。',a.length,a.length===0);
    }
    return t.frames;
  },'',{exercises: [choice('容量 6 的表只含一个 0，IsEmpty() 返回什么？','有一项，length == 0 为假。','false','true','把元素值当成了元素个数。')]});

  const seqTraverse=L('seqlist-traverse',sequential,'7. 函数指针遍历 Traverse','8、14',{
    diagram: "seqlist-memory-layout",
    caption: "沿着 elems 指向的那排座位走，只访问前 length 格，每格交给 Visit 处理一次。",
    problem: "遍历五个数，为什么循环结束时 i 是 6？",
    points: ["i 从 1 起，每轮把 elems[i−1] 交给 Visit，依次输出 11、12、19、24、35。i 增到 6 时条件失败，没有第六次访问。",
      "Traverse 决定按什么顺序走，函数指针 Visit 决定每项怎样处理。换回调不会改变走过的项数。"],
    detailTitle: "把输出函数换成另一个回调",
    intuition: {paragraphs: ['让点名的人负责按序叫到每个人，让被指定的处理函数决定听到一个数后怎么做。'], boundary: 'Visit 要指向签名匹配的可调用函数。空表不进入循环，过滤掉某项的输出也仍算访问了一次。'},
    formal: {paragraphs: ['Traverse 返回 void。void (*Visit)(const ElemType &) 声明函数指针，指向接收一个元素常引用、无返回值的函数。末尾 const 表明遍历不改变表状态。']},
    walkthrough: ['对 (11,12,19,24,35) 选择 PrintEven。i=1 把 elems[0] 送给回调，11 为奇数，没有输出。',
      'i=2 时输出 12。走到 i=5 仍要处理 35，最终调用五次，只输出 12 和 24。'],
    codeGuide: {paragraphs: ['先读 (*Visit)，再看右边的参数列表。常引用避免复制元素，也禁止通过这个参数改写元素。'], decisions: ['从 1 数到 length，访问时减一。每次回调为常数时间时，总时间为 O(n)。']},
    summary: {core: '遍历管次序，回调管处理。', relation: 'LocateElem 可以早停，Traverse 访问全部有效项。',
      whenToUse: '切换打印、统计等只读处理。', whenNot: '要原地改值时不能通过这个常引用写入。',
      pitfalls: '漏掉函数指针括号会改变声明含义。', examFocus: '区分调用次数和输出项数。', realWorld: '同一份记录可生成不同格式的报表。'}
  },`
template <class ElemType>
void SeqList<ElemType>::Traverse(void (*Visit)(const ElemType &)) const {
  for (int i = 1; i <= length; i++) // @loop
    (*Visit)(elems[i - 1]); // 将当前元素交给指定回调 // @write,square,even
}

void Write(const int &e) { cout << e << ' '; } // @write
void PrintSquare(const int &e) { cout << 1LL * e * e << ' '; } // @square
void PrintEven(const int &e) { if (e % 2 == 0) Write(e); } // @even
`,[
    list('a','顺序表元素','11, 12, 19, 24, 35'),
    pick('fn','传入的回调函数 Visit','write',{write:'Write（原样输出）',square:'PrintSquare（输出平方）',even:'PrintEven（只输出偶数）'})
  ],({a,fn})=>{
    const t=trace(), output=[], name={write:'Write',square:'PrintSquare',even:'PrintEven'}[fn];
    const show=(mark,note,i)=>t(mark,note,row('顺序表 elems',a,i),row('累积输出',output),
      facts('遍历现场',['Visit',name],['length',a.length],
        ['逻辑位序 i',i===undefined?'·':i+1],['物理下标 i − 1',i===undefined?'·':i]));
    show('loop',a.length?'从 i = 1 开始检查 i <= length。':'length = 0，1 <= 0 为假，循环 0 次，直接结束。');
    a.forEach((value,index)=>{
      const skip=fn==='even' && value%2!==0, result=fn==='square'?value*value:value;
      if(!skip) output.push(result);
      show(fn,'逻辑位序 '+(index+1)+' → 下标 '+index+' → (*Visit)(elems['+index+']) 调用 '+
        name+'('+value+')'+(skip?'，奇数跳过，输出保持原样。':'，追加 '+result+'。'),index);
    });
    if(a.length) show('loop','i = '+(a.length+1)+'，超过 length，遍历结束。');
    return t.frames;
  },'',{exercises: [fill('对 (1,3,5) 调用 Traverse(PrintEven)，回调执行几次？',3,0,'没有输出仍然执行了判断。','每一项都先传给 PrintEven，奇偶判断在回调内部完成。')]});

  const seqLocate=L('seqlist-locate',sequential,'8. 按值定位 LocateElem','8、15',{
    diagram: "seqlist-memory-layout",
    caption: "从下标 0 向右比较，命中就停。空表连第一格也不读。",
    problem: "[11,24,19,24,35] 中两个 24，LocateElem 返回哪个位置？",
    points: ["先比 11，再比 24。第二次比较相等，立刻返回 2，后面的 24 没有被访问。",
      "返回的是从 1 开始的位序。若一直不等，查完整个有效区才返回 0，最坏要比 n 次。"],
    detailTitle: "重复值和查找失败的停止位置",
    intuition: {paragraphs: ['从左往右逐格比对。每越过一格，就多确认了一项不等于目标。'], boundary: '重复值在第一次相等时停止。空表直接返回 0，不能先读 elems[0]。'},
    formal: {paragraphs: ['const ElemType &e 提供只读目标，成员函数本身也是 const。返回 int，成功为序号 1…length，失败为 0。']},
    walkthrough: ['在 (11,24,19,24,35) 中找 24。下标 0 不等，i 增至 1，第二次比较相等，返回 2。',
      '改找 99。五次不等后 i=5，左条件为假，不再求右条件，返回 0。'],
    codeGuide: {paragraphs: ['i 在循环里是下标。&& 从左往右短路求值，必须先判断 i < length 再读取元素。'], decisions: ['只有命中才用 i+1 转成序号。首项命中只比较一次，找不到要比较 n 次。']},
    summary: {core: '循环退出有命中和到达边界两种原因。', relation: 'GetElem 的输入和输出方向与定位相反。',
      whenToUse: '无序表按值找第一项。', whenNot: '要找所有重复项时不能首次命中就返回。',
      pitfalls: '交换两个条件可能读到有效区外。', examFocus: '推演末项命中和查找失败时的 i。', realWorld: '定位首次出现的异常读数。'}
  },`
template <class ElemType>
int SeqList<ElemType>::LocateElem(const ElemType &e) const {
  int i = 0; // @start
  while (i < length && elems[i] != e) // 先判界，防止读过表尾 // @step,done
    i++; // @step
  return i < length ? i + 1 : 0; // @done
}
`,[
    list('a','顺序表元素','11, 24, 19, 24, 35'),
    int('e','查找目标 e',24,-99999,99999)
  ],({a,e})=>{
    const t=trace(), length=a.length;
    const show=(mark,note,i,active,comparison,result)=>t(mark,note,
      seqSlots('堆数组 elems',a,length,active),
      facts('定位现场',['length',length],['目标 e',e],['下标 i',i],
        ['elems[i] != e',comparison],['i < length ? i + 1 : 0',result]));
    let i=0;
    show('start','从下标 0 起步，先检查有效区。',i,[]);
    while(i<length && a[i]!==e){
      const compared=i;
      i++;
      show('step','下标 '+compared+' 的值不同，i 自增到 '+i+'。',i,compared,a[compared]+' != '+e+' → 真');
    }
    const found=i<length;
    show('done',found?'当前值相等，返回首次命中的逻辑位序。':'i < length 为假，短路跳过元素读取，返回 0。',
      i,found?i:[],found?a[i]+' != '+e+' → 假':'短路，未读取',found?i+1:0);
    return t.frames;
  },'',{exercises: [fill('在 (9,9,2) 查找 9，返回多少？',1,0,'0 是命中下标，也是接口保留的失败返回值。','第一次比较即相等，返回 0+1。')]});

  const seqGet=L('seqlist-get',sequential,'9. 按位取值 GetElem 与 Status 返回码','9、16',{
    diagram: "seqlist-status-guard",
    caption: "门卫先看位序是否落在有效区，通过后才从下标 i−1 取值。",
    problem: "GetElem 取第 3 项时，19 和 ENTRY_FOUND 分别交给谁？",
    points: ["先检查 3 在 1 到 4 之间，再把 elems[2] 的 19 写进输出参数 e，函数返回 ENTRY_FOUND。",
      "调用者先看状态，再使用 e。若请求第 5 项，即便数组有六格也不能读；e 里留下的旧值不代表取值成功。"],
    detailTitle: "跟踪返回码与输出参数",
    intuition: {paragraphs: ['把操作结果和取出的数据分开交付。调用者先看状态，再决定是否使用手中的变量。'], boundary: '合法序号是 1 到 length。空表没有合法序号，预留槽不能取。'},
    formal: {paragraphs: ['GetElem(int i, ElemType &e) const 用 i 指定序号。返回类型 Status 报告结果，可写引用 e 直接对应调用者的变量。末尾 const 约束表自身。']},
    walkthrough: ['令 out 初值为 99。在 (11,13,19,27) 调用 GetElem(3,out)，下标 2 的 19 写进 out，返回 ENTRY_FOUND。',
      '再调用 GetElem(5,out)，返回 NOT_PRESENT，out 仍是 19。这是上次的结果。'],
    codeGuide: {paragraphs: ['i < 1 '], decisions: [''], decisions: [' i > length 任一成立就返回，先挡住 0 才能安全计算访问位置。'], decisions: ['只有合法分支才执行 e = elems[i-1]。若 e 按值传递，赋值只会改局部副本。']},
    summary: {core: '用返回码判断是否取得新值。', relation: 'GetElem 与 DeleteElem 都能带回元素，只有删除会缩表。',
      whenToUse: '已知序号，要求 O(1) 读取。', whenNot: '只知道元素值时应先定位。',
      pitfalls: '取值失败用 NOT_PRESENT。', examFocus: '追踪失败后输出变量是否变化。', realWorld: '按行号读取一条记录。'}
  },`
template <class ElemType>
Status SeqList<ElemType>::GetElem(int i, ElemType &e) const {
  if (i < 1 || i > length) // @guard
    return NOT_PRESENT; // @miss
  else {
    e = elems[i - 1]; // 用引用把结果交给调用者 // @read
    return ENTRY_FOUND; // @found
  }
}
`,[
    list('a','顺序表元素','11, 13, 19, 27'),
    int('cap','容量 maxLength',6,1,12),
    int('i','逻辑位序 i（可试 0 或越界）',3,0,13)
  ],({a,cap,i})=>{
    check(a.length<=cap,'当前元素数不能超过容量。');
    const t=trace(), length=a.length, slots=[...a,...Array(cap-length).fill(null)];
    const invalid=i<1 || i>length;
    let output='原值';
    const show=(mark,note,active,status)=>t(mark,note,seqSlots('堆数组 elems',slots,length,active),
      facts('取值现场',['i',i],['length',length],['maxLength',cap],
        ['i < 1 || i > length',invalid?'真':'假'],['引用 e',output],['Status',status]));
    show('guard','先检查 i 是否在有效位序内。');
    if(invalid){
      show('miss','查无此位，返回 NOT_PRESENT，引用变量 e 保持原值。',[], 'NOT_PRESENT');
    }else{
      output=slots[i-1];
      show('read','从 elems['+(i-1)+'] 读出 '+output+'，赋给调用者的 e。',i-1);
      show('found','返回 ENTRY_FOUND，调用者可使用 e 中的值。',i-1,'ENTRY_FOUND');
    }
    return t.frames;
  },'',{exercises: [choice('空表上 GetElem(1,out)，原 out=7，会发生什么？','1 大于表长 0，函数在给 e 赋值前就返回。','NOT_PRESENT，out 仍为 7','RANGE_ERROR，out 变为 0','混用了修改接口的状态码，还假设失败时会清零。')]});

  const seqSet=L('seqlist-set',sequential,'10. 按位修改 SetElem','9、17',{
    diagram: "seqlist-status-guard",
    caption: "通过位序检查后原地覆写，表长和容量照旧。",
    problem: "把第 2 项改成 88，原来的 13 移到哪里？",
    points: ["SetElem 确认位序 2 有效，直接把 elems[1] 从 13 覆盖为 88。得到 [11,88,19,27]，其他三项都没动。",
      "替换只写一格，耗时 O(1)。若希望同时保留 13 和 88，要用插入操作腾出新位置。"],
    detailTitle: "对照合法修改与越界返回",
    intuition: {paragraphs: ['找到原来的格子直接覆盖。没有人需要让位，满表也可以改。'], boundary: '必须满足 1 ≤ i ≤ length。即使有空槽，length+1 也没有旧元素可替换。'},
    formal: {paragraphs: ['SetElem(int i, const ElemType &e) 返回 Status。i 指定已有位置，e 以常引用提供新值。函数要改数组内容，因此接口没有尾部 const。']},
    walkthrough: ['把 (11,13,19,27) 的第 2 项改为 88。检查通过后写 elems[1]，返回 SUCCESS，长度仍为 4。',
      '再试第 5 位，检查失败，返回 RANGE_ERROR，四项都保持原样。'],
    codeGuide: {paragraphs: ['赋值方向是 elems[i-1] = e，与 GetElem 相反。常引用限制的是输入 e。'], decisions: ['不检查是否满表，因为替换不新增槽位。一次定位、一次赋值即可完成。']},
    summary: {core: '改值不改长度和顺序。', relation: '新增末项要用 InsertElem。',
      whenToUse: '已知序号并要纠正数据。', whenNot: '要保留原值且增加一项时应插入。',
      pitfalls: '不能用容量替代表长判界。', examFocus: '辨析满表修改与满表插入。', realWorld: '修改名单中某一人的联系方式。'}
  },`
template <class ElemType>
Status SeqList<ElemType>::SetElem(int i, const ElemType &e) {
  if (i < 1 || i > length) // @guard
    return RANGE_ERROR; // @error
  else {
    elems[i - 1] = e; // 只替换原有元素 // @write
    return SUCCESS; // @ok
  }
}
`,[
    list('a','顺序表元素','11, 13, 19, 27'),
    int('cap','容量 maxLength',6,1,12),
    int('i','修改位序 i（可试 0 或越界）',2,0,13),
    int('e','新元素值 e',88,-99999,99999)
  ],({a,cap,i,e})=>{
    check(a.length<=cap,'当前元素数不能超过容量。');
    const t=trace(), length=a.length, slots=[...a,...Array(cap-length).fill(null)];
    const invalid=i<1 || i>length;
    const show=(mark,note,active,status)=>t(mark,note,seqSlots('堆数组 elems',slots,length,active),
      facts('修改现场',['i',i],['length',length],['maxLength',cap],['新值 e',e],
        ['i < 1 || i > length',invalid?'真':'假'],['Status',status]));
    show('guard','先确认这格已经有有效元素。');
    if(invalid){
      show('error','返回 RANGE_ERROR，数组毫发无损。',[],'RANGE_ERROR');
    }else{
      const old=slots[i-1];
      slots[i-1]=e;
      show('write','elems['+(i-1)+'] 的旧值 '+old+' 覆写为 '+e+'。',i-1);
      show('ok','返回 SUCCESS，表长仍为 '+length+'。',i-1,'SUCCESS');
    }
    return t.frames;
  },'',{exercises: [choice('长度和容量都是 4，SetElem(4,88) 返回什么？','第 4 项存在，改写下标 3 无须额外空间。','SUCCESS','OVER_FLOW','只有需要新槽的操作才会遇到容量不足。')]});

  const seqInsertAt=L('seqlist-insert-at',sequential,'11. 任意位置插入 InsertElem(i, e)','9、19',{
    diagram: "seqlist-status-guard",
    caption: "先过容量与位序两道检查，再从最后一个有效元素开始向右搬。",
    problem: "在 [11,13,19,27] 的第 2 位插入 24，要搬几次？",
    points: ["27 移到下标 4 → 19 移到 3 → 13 移到 2 → 24 写入 1。原有三项右移，最后长度从 4 加到 5。",
      "目的下标 j 从旧长度往小走，源格是 j−1。若从前往后搬，下一轮会读到刚刚写进去的值。"],
    detailTitle: "追踪 j 和两种失败状态",
    intuition: {paragraphs: ['把队尾右边的空位一步步传到插入点。空位本来就在插入点时，循环自然跳过。'], boundary: '先判 length == maxLength，满表返回 OVER_FLOW。否则 i < 1 || i > length + 1 才返回 RANGE_ERROR。空表有容量时只能插第 1 位。'},
    formal: {paragraphs: ['i 是新元素将占的序号，const ElemType &e 提供待插值。成功返回 SUCCESS，原来第 i 到第 n 项各右移一格，n 为旧长度。']},
    walkthrough: ['对 (11,13,19,27) 在第 2 位插入 24。j=4 先把 27 送入下标 4，j=3 再把 19 送入下标 3。',
      'j=2 把 13 送到下标 2。此时才能覆盖下标 1，写入 24，表长从 4 增至 5。'],
    codeGuide: {paragraphs: ['j 是目的下标，从 length 递减到 i。最后一次读取 i−1，恰好保住原第 i 项。'], decisions: ['等移动完成再写 e，最后 length++。若 i=n+1，初始 j 已小于 i，搬移零次。']},
    summary: {core: '插入第 i 位搬 n−i+1 次。', relation: '尾插重载省去了位序检查和搬移。',
      whenToUse: '需要保持原有元素的相对次序。', whenNot: '满表应先解决容量限制。',
      pitfalls: 'j > i 会漏掉原第 i 项。', examFocus: '两个错误并存时按检查顺序确定返回码。', realWorld: '在日程中插入一场会议。'}
  },`
template <class ElemType>
Status SeqList<ElemType>::InsertElem(int i, const ElemType &e) {
  if (length == maxLength) // @fullCheck
    return OVER_FLOW; // @overflow
  else if (i < 1 || i > length + 1) // @rangeCheck
    return RANGE_ERROR; // @rangeError
  else {
    for (int j = length; j >= i; j--)
      elems[j] = elems[j - 1]; // 倒序保住未读的源格 // @shift
    elems[i - 1] = e; // @write
    length++; // @grow
    return SUCCESS; // @ok
  }
}
`,[
    list('a','顺序表元素','11, 13, 19, 27'),
    int('cap','容量 maxLength',6,1,12),
    int('i','插入位序 i（可试 0/越界/表尾）',2,0,13),
    int('e','待插元素 e',24,-99999,99999)
  ],({a,cap,i,e})=>{
    check(a.length<=cap,'当前元素数不能超过容量。');
    const t=trace(), slots=[...a,...Array(cap-a.length).fill(null)];
    let length=a.length, moved=0;
    const show=(mark,note,active,status,j)=>t(mark,note,seqSlots('堆数组 elems',slots,length,active),
      facts('插入现场',['i',i],['j',j],['e',e],['length',length],['maxLength',cap],
        ['移动次数',moved],['Status',status]));
    show('fullCheck','第一道检查，比较 length 和 maxLength。');
    if(length===cap){
      show('overflow','表已满，直接返回 OVER_FLOW。',[],'OVER_FLOW');
      return t.frames;
    }
    show('rangeCheck','第二道检查，允许位序 1 到 '+(length+1)+'。');
    if(i<1 || i>length+1){
      show('rangeError','位序越界，返回 RANGE_ERROR。',[],'RANGE_ERROR');
      return t.frames;
    }
    for(let j=length;j>=i;j--){
      slots[j]=slots[j-1];
      moved++;
      show('shift','把 elems['+(j-1)+'] 的 '+slots[j]+' 搬到 elems['+j+']。',[j-1,j],undefined,j);
    }
    slots[i-1]=e;
    show('write','把 '+e+' 写进 elems['+(i-1)+']。',i-1);
    length++;
    show('grow','length 加一，尾后一格进入有效区。',length-1);
    show('ok','返回 SUCCESS，共移动 '+moved+' 次。',i-1,'SUCCESS');
    return t.frames;
  },'',{exercises: [choice('表已满且 i=0，调用 InsertElem(i,e) 返回什么？','先执行判满分支并立即返回，位置条件不会执行。','OVER_FLOW','RANGE_ERROR','位置虽错，但检查在判满之后。'),
    fill('长度 4 且有空位，第 2 位插入要搬几项？',3,2,'还要搬原第 2 项。','第 2、3、4 项都要右移，共 4−2+1 项。')]});

  const seqInsertTail=L('seqlist-insert-tail',sequential,'12. 表尾追加重载 InsertElem(e)','9、20',{
    diagram: "seqlist-memory-layout",
    caption: "下标 length 正好是有效区右边第一格，先写入，再扩大有效区。",
    problem: "表里有四项，追加 31 时为什么写 elems[4]？",
    points: ["原四项占下标 0 至 3，第一格空位正好是旧 length。写入 31 后，长度从 4 变成 5。",
      "追加位置已知，不用搬移。再追加一次时容量已经用完，必须在写入前拒绝。"],
    detailTitle: "对照最后一格和满表",
    intuition: {paragraphs: ['把 length 看成已用槽数。从 0 开始编下标，跳过这些槽，恰好落在第一格空位。'], boundary: '仅在 length < maxLength 时下标 length 可写。满表直接返回 OVER_FLOW，不自动扩容。'},
    formal: {paragraphs: ['单参数重载 InsertElem(const ElemType &e) 以常引用接收新元素。位置由表自己算，成功返回 SUCCESS。']},
    walkthrough: ['长度 4、容量 5，追加 31。先写 elems[4]，再将长度增至 5。',
      '此时再追加会在判满处返回，避免访问不存在的 elems[5]。空表首次追加则写 elems[0]。'],
    codeGuide: {paragraphs: ['新序号为旧 length+1，减一换算后正好是旧 length。'], decisions: ['先写再增，避免跳过首个空槽。未移动旧元素，固定容量下耗时 O(1)。']},
    summary: {core: '尾插的目的下标等于旧长度。', relation: '等价于双参数版本插入第 n+1 位。',
      whenToUse: '按到达次序追加。', whenNot: '中间插入需要传入位序。',
      pitfalls: '先自增会跳格，最后一格还可能越界。', examFocus: '区分末项下标与追加下标。', realWorld: '向采样表追加最新读数。'}
  },`
template <class ElemType>
Status SeqList<ElemType>::InsertElem(const ElemType &e) {
  if (length == maxLength) // @fullCheck
    return OVER_FLOW; // @overflow
  else {
    elems[length] = e; // 旧长度恰好是空槽下标 // @write
    length++; // @grow
    return SUCCESS; // @ok
  }
}
`,[
    list('a','顺序表元素','11, 13, 19, 27'),
    int('cap','容量 maxLength',5,1,12),
    int('e','表尾追加元素 e',31,-99999,99999)
  ],({a,cap,e})=>{
    check(a.length<=cap,'当前元素数不能超过容量。');
    const t=trace(), slots=[...a,...Array(cap-a.length).fill(null)];
    let length=a.length;
    const show=(mark,note,active,status)=>t(mark,note,seqSlots('堆数组 elems',slots,length,active),
      facts('追加现场',['length',length],['maxLength',cap],['e',e],['移动次数',0],['Status',status]));
    show('fullCheck','先检查队尾是否还有空槽。');
    if(length===cap){
      show('overflow','满表，返回 OVER_FLOW。',[],'OVER_FLOW');
      return t.frames;
    }
    slots[length]=e;
    show('write','把 '+e+' 直接写进 elems['+length+']。',length);
    length++;
    show('grow','length 加一，刚写入的槽进入有效区。',length-1);
    show('ok','返回 SUCCESS，原有元素移动 0 次。',length-1,'SUCCESS');
    return t.frames;
  },'',{exercises: [fill('容量 5、长度 4，追加成功时写哪个下标？',4,3,'下标 3 仍存着旧末项。','新元素的序号是 5，下标为 5−1。')]});

  const seqDelete=L('seqlist-delete',sequential,'13. 按位删除 DeleteElem(i, e)','9、18',{
    diagram: "seqlist-status-guard",
    caption: "先把删除值交还调用者，再从左往右依次补洞，最后缩小有效区。",
    problem: "删掉第 2 项 13，为什么先把它复制给 e？",
    points: ["19 左移后就会覆盖 13。先保存 13，再依次左移 19、27、35，长度从 5 减为 4，结果是 [11,19,27,35]。",
      "左移从空位右边开始，读后一个槽，写前一个槽。原末格即使还留着 35，也已退出有效区。"],
    detailTitle: "检查输出值和移动次数",
    intuition: {paragraphs: ['先把离队者的信息交给调用者，接着让右边的邻居依次向左补位。'], boundary: '只有 1 ≤ i ≤ length 才能删。空表或越界返回 RANGE_ERROR，表和输出变量都不变。'},
    formal: {paragraphs: ['DeleteElem(int i, ElemType &e) 的 i 是原序号，e 是可写引用，带回被删值。成功返回 SUCCESS。表长减一，容量不变。']},
    walkthrough: ['从 (11,13,19,27,35) 删第 2 项。先把 13 存入 e，再用 19、27、35 依次填下标 1、2、3。',
      '长度从 5 减到 4，末槽残留的 35 不再参与遍历。若先补洞再取值，得到的会是 19。'],
    codeGuide: {paragraphs: ['j 从 i 开始，指向原第 i+1 项的下标。j < length 保证最后读的是旧末项。'], decisions: ['复制方向是 elems[j-1] = elems[j]。先减长度会漏搬末项。尾删时循环直接跳过，仍需带回 e。']},
    summary: {core: '删除第 i 项搬 n−i 次。', relation: '与插入相比少搬一项，被删元素无需保留在表中。',
      whenToUse: '按序号移除并取得旧值。', whenNot: '频繁从头移除会反复移动整个后缀。',
      pitfalls: '旧末槽不必清零。', examFocus: '写出循环上下界、返回码与 e 的最终值。', realWorld: '撤销一条记录并放入历史列表。'}
  },`
template <class ElemType>
Status SeqList<ElemType>::DeleteElem(int i, ElemType &e) {
  if (i < 1 || i > length) // @guard
    return RANGE_ERROR; // @error
  else {
    e = elems[i - 1]; // 补位前先保存原值 // @save
    for (int j = i; j < length; j++)
      elems[j - 1] = elems[j]; // 依次用右邻补位 // @shift
    length--; // @shrink
    return SUCCESS; // @ok
  }
}
`,[
    list('a','顺序表元素','11, 13, 19, 27, 35'),
    int('cap','容量 maxLength',6,1,12),
    int('i','删除位序 i（可试 0 或越界）',2,0,13)
  ],({a,cap,i})=>{
    check(a.length<=cap,'当前元素数不能超过容量。');
    const t=trace(), slots=[...a,...Array(cap-a.length).fill(null)];
    let length=a.length, moved=0, output='原值';
    const show=(mark,note,active,status,j)=>t(mark,note,seqSlots('堆数组 elems',slots,length,active),
      facts('删除现场',['i',i],['j',j],['length',length],['maxLength',cap],
        ['引用 e',output],['移动次数',moved],['Status',status]));
    show('guard','先检查 i 是否在有效位序内。');
    if(i<1 || i>length){
      show('error','位序无效，返回 RANGE_ERROR，数组和引用 e 保持原样。',[],'RANGE_ERROR');
      return t.frames;
    }
    output=slots[i-1];
    show('save','把 elems['+(i-1)+'] 的 '+output+' 存入调用者的 e。',i-1);
    for(let j=i;j<length;j++){
      slots[j-1]=slots[j];
      moved++;
      show('shift','把 elems['+j+'] 的 '+slots[j]+' 搬到 elems['+(j-1)+']。',[j-1,j],undefined,j);
    }
    length--;
    show('shrink','length 减一，旧末槽仍有 '+slots[length]+'，现在已滑出有效区。',length);
    show('ok','返回 SUCCESS，带回 '+output+'，共移动 '+moved+' 次。',[],'SUCCESS');
    return t.frames;
  },'',{exercises: [choice('仅有一项 42，DeleteElem(1,e) 的结果是什么？','先保存 42。j=1 时 j < 1 为假，随后长度减到 0。','SUCCESS，e=42，移动 0 次','SUCCESS，e=42，移动 1 次','把保存输出值也算成了表内搬移。')]});

  for (const member of [seqClass,seqConstructors,seqDestructor,seqCopyCtor,seqCopyAssign,
    seqStatus,seqTraverse,seqLocate,seqGet,seqSet,seqInsertAt,seqInsertTail,seqDelete]) {
    member.subgroup = 'SeqList 类定义与全套实现';
  }

  // 地址标签固定，按 next 排列主链。被摘下的结点仍可由局部指针持有。
  function chainView(title,heap,p,q,change={},loose=[]) {
    const ids=[];
    for(let id='H';id!=null && !ids.includes(id);id=heap.get(id).next) ids.push(id);
    // 预留插入位置，让 q 与后继相邻。实际连线仍按 next 绘制。
    if(q==='Q' && !ids.includes(q)) ids.splice(ids.indexOf(p)+1,0,q);
    for(const id of heap.keys()) if(!ids.includes(id)) ids.push(id);
    const items=ids.map(id=>({
      id,addr:id,data:id==='H'?'头结点':heap.get(id).data,nextLabel:addr(heap.get(id).next),
      pointers:[id==='H'?'head':'',id===p?'p':'',id===q?'q':''].filter(Boolean),
      active:id===p,
      tone:loose.includes(id)?'bad':id===q?'next':id===change.done?'ok':'',
      detached:loose.includes(id)
    }));
    const links=ids.map(from=>{
      const to=heap.get(from).next??'tail';
      const self=from===to;
      return {
        from,to,
        style:from===change.from?'new':from===change.pending?'dashed':'solid',
        tone:self?'bad':from===change.from?'next':'',
        label:self?'自环!':from===change.from?(change.label||''):''
      };
    });
    if(change.from && 'old' in change && change.old!==heap.get(change.from).next)
      links.push({from:change.from,to:change.old??'tail',style:'removed',label:'原指向已覆盖'});
    return D.nodes(title,items,{links,note:change.note,detachedLabel:change.detachedLabel});
  }

  const basicLink=L('singly-list',linked,'单链表结点、头结点和定位','26–30、35–48',{
    diagram: "singly-head-node",
    caption: "从图中的固定旗手出发，顺着 next 找到第一张写有数据的纸条。",
    problem: "查学号 99110，为什么不能从头地址直接加 2？",
    points: ["head 指向头结点 H。先读 H 的 next 到 99101，再沿 next 到 99104、99110，第三项命中。",
      "各结点可以分散存放，next 保存下一项的地址。移动局部指针 p 就能继续查，改写 H 的 next 却会改变入口。"],
    detailTitle: "有无头结点时怎样找首项",
    intuition:{paragraphs:['把学号写在分散的卡片上。拿到第一张后，按卡上写的下一张地址去取，地址大小不决定先后。'],
      mapping:[['学号','data'],['下一张的地址','next'],['固定入口的地址','head'],['当前位置','p']],
      boundary:'不带头结点时 head 直接指首项，空表时为空。带头结点时 head 始终指向 H，H 不存有效学号。'},
    formal:{paragraphs:['单链表的每个结点有数据域 data 和指针域 next。尾结点的 next 为空，课件画作 ∧，代码写 nullptr。它表示没有后继，不能再读 data。',
      '把 H 看成第 0 位，空表满足 head->next == nullptr。插删第 1 位也有前驱 H，因此空表和非空表共用同一入口，首位与中间位置都只改前驱的 next，head 保持不动。']},
    walkthrough:['课件的学号表为 (99101, 99104, 99110, 99201, 99208)。从 H 的 next 取到 99101，此时 p 已在第 1 项。',
      '找 99110 时，第一次不等便沿 next 到 99104，再走一步命中第 3 项。若找 99209，越过 99208 后 p 为空，五次比较均未命中。'],
    codeGuide:{vars:[['head','保存头结点地址'],['p','沿 next 移动的局部指针'],['i','从 1 开始的位序']],
      decisions:'按位读取从首项前进 i−1 步。建表时让 p 停在尾部，省去每次从头寻找表尾的路程。'},
    summary:{core:'结点可以分散存放，next 决定逻辑次序。',relation:'GetElem 找本项，插删先找前驱。',whenToUse:'规模难预估且常在已知前驱后增删。',whenNot:'频繁按下标随机读取。',pitfalls:'头结点不算第 1 项，空指针不能解引用。',examFocus:'区分头指针、头结点、首元结点，按位访问最坏 O(n)。',realWorld:'按登记顺序维护学生名单。'}
  },`
struct Node { int data; Node* next; };
void build(Node* head,int v[],int n) {
  Node* p=head; // 空表的尾部就是头结点 // @buildStart
  for(int j=0;j<n;j++){
    p->next=new Node{v[j],nullptr}; // @build
    p=p->next; // 保持 p 在新尾部 // @advance
  }
}
Node* find(Node* head,int key) {
  Node* p=head->next; // 跳过头结点 // @start
  while(p && p->data!=key) p=p->next; // @walk
  return p; // @found
}
Node* at(Node* head,int i) {
  Node* p=head->next; // @getStart
  for(int count=1;p && count<i;++count) p=p->next; // @step
  return p; // @get
}
void setAt(Node* head,int i,int x) {
  if(Node* p=at(head,i)) p->data=x; // 只改数据域 // @set
}
void visit(Node* head) {
  Node* p=head->next; // @readStart
  while(p){
    cout<<p->data<<' '; // @read
    p=p->next; // @next
  }
}
void clear(Node* head) {
  while(Node* p=head->next) { // @clearStart
    head->next=p->next; // 保留剩余链入口 // @unlink
    delete p; // @free
  }
}
`,[list('a','学号','99101, 99104, 99110, 99201, 99208'),position,int('x','目标或新值',99110,-99999,99999),
    pick('op','操作','find',{find:'按值定位',get:'按位置取值',set:'修改指定位置',read:'遍历',build:'尾插构造',clear:'清空链表'})],({a,i,x,op})=>{
    const t=trace(), heap=linkHeap(op==='build'?[]:a), output=[];
    let p=op==='build'?'H':heap.get('H').next;
    const show=(mark,note,loose=[])=>t(mark,note,chainView('从 head 沿 next 读表',heap,p,null,{},loose),
      facts('游标',['p',addr(p)],['已读',output.join(' → ')||'—']));
    show(({find:'start',get:'getStart',set:'getStart',read:'readStart',build:'buildStart',clear:'clearStart'})[op],
      op==='build'?'先把 H 当作空表的尾部。':p?'p 指向 H 后的首项。':'H 的 next 为空，表中没有学号。');
    if(p && op!=='build') t.ask(choice('要保留整张表并前往后继，应改谁？','移动局部游标不改变任何一条链接。','p = p->next','head->next = p->next','这样会把首项摘掉。'));
    if(op==='build') a.forEach((data,j)=>{
      const id='p'+(j+1);
      heap.set(id,{data,next:null}); heap.get(p).next=id;
      show('build','旧尾接上 '+data+'，新结点的 next 为空。');
      p=id; show('advance','p 移到新尾部。');
    });
    if(op==='clear') while(p){
      heap.get('H').next=heap.get(p).next;
      show('unlink','H 先接住后继，p 仍保存待释放地址。',[p]);
      heap.delete(p); p=null; show('free','已释放原首项，下一轮重新读 H 的 next。');
      p=heap.get('H').next;
      if(p) show('clearStart','p 指向新的首项。');
    }
    if(op==='read') while(p){
      output.push(heap.get(p).data); show('read','访问当前学号。');
      p=heap.get(p).next; show('next',p?'沿 next 到下一项。':'已越过尾结点。');
    }
    if(['find','get','set'].includes(op)){
      const find=op==='find';
      let count=1;
      while(p && (find?heap.get(p).data!==x:count<i)){
        const old=heap.get(p);
        p=old.next; count++;
        show(find?'walk':'step','越过 '+old.data+'，p 现在指向 '+addr(p)+'。');
      }
      show(find?'found':'get',p?'第 '+count+' 项的值为 '+heap.get(p).data+'。':'返回 nullptr，没有对应项。');
      if(p && op==='set'){heap.get(p).data=x;show('set','写入 '+x+'，地址和 next 不变。');}
    }
    return t.frames;
  },'',{exercises:[choice('带头结点的学号表删空后，哪个条件成立？','所有数据结点都已摘下，H 仍供下次插入。','head->next == nullptr','head == nullptr','这对应不带头结点的空表。'),
    fill('从首项 99101 走到 99201，p 需沿 next 走几步？','3','4','首项已经在手中。','第 4 项与第 1 项相隔 3 条边。')]});

  const linkedStory = [
    {
      heading: '先看看 B 的地址存在哪里',
      prose: [
        '我们想把新结点 **X** 插在 **A** 和 **B** 之间。核心原则只有一句：**先把 B 的地址交给 X，因为一会儿 A 的 `next` 就要改成指向 X 了。**',
        '下面图中，`head` 指向带哨兵的头结点 H，`p` 停在前驱 A，`q` 指向刚申请好的 X。此时沿着 A 的 `next`（地址 `p2`）仍然能找到 B。'
      ],
      panel: D.nodes('插入前：B 的地址目前只存在 A.next 里', [
        {id:'H', addr:'H', data:'头结点', nextLabel:'p1', pointers:['head']},
        {id:'p1', addr:'p1', data:'A', nextLabel:'p2', pointers:['p'], active:true},
        {id:'Q', addr:'Q', data:'X', nextLabel:'nullptr', pointers:['q'], tone:'next'},
        {id:'p2', addr:'p2', data:'B', nextLabel:'p3'},
        {id:'p3', addr:'p3', data:'C', nextLabel:'nullptr'}
      ], {
        links:[
          {from:'head',to:'H'},{from:'H',to:'p1'},
          {from:'p1',to:'p2',style:'dashed',label:'待改写'},
          {from:'Q',to:'tail',tone:'muted'},
          {from:'p2',to:'p3'},{from:'p3',to:'tail'}
        ],
        note:'注意看虚线：现在只有 A 保存着 B 的地址 `p2`。'
      })
    },
    {
      heading: '第一步：先把 B 的地址复制一份给 X',
      code: 'q->next = p->next; // 读取 A.next (p2)，写入 X.next',
      prose: [
        '这一句只读了 `p->next` 并写入 `q->next`。**A 的箭头还在原地没动**，现在 A 和 X 都指向同一个 B。我们只复制了一个地址，既没有复制 B，也没有搬动后面的任何结点。'
      ],
      panel: D.nodes('执行 q->next = p->next 之后', [
        {id:'H', addr:'H', data:'头结点', nextLabel:'p1', pointers:['head']},
        {id:'p1', addr:'p1', data:'A', nextLabel:'p2', pointers:['p'], active:true},
        {id:'Q', addr:'Q', data:'X', nextLabel:'p2', pointers:['q'], tone:'next'},
        {id:'p2', addr:'p2', data:'B', nextLabel:'p3', tone:'ok'},
        {id:'p3', addr:'p3', data:'C', nextLabel:'nullptr'}
      ], {
        links:[
          {from:'head',to:'H'},{from:'H',to:'p1'},
          {from:'p1',to:'p2',style:'dashed',label:'仍在'},
          {from:'Q',to:'p2',style:'new',tone:'next',label:'① 新接住 B'},
          {from:'p2',to:'p3'},{from:'p3',to:'tail'}
        ],
        note:'此时从 `head` 顺着走仍是 A → B → C，但 X 已经安全接住了 B 的入口。'
      })
    },
    {
      heading: '第二步：现在可以放心地改 A 的箭头',
      code: 'p->next = q; // 覆盖 A.next，改为指向 X (Q)',
      prose: [
        '从 `head` 出发，经过 A 会走到 X，再沿着 X 刚才保存的地址回到 B 和 C。插入完成。',
        '**已知前驱 `p` 时，改链只需要两次指针赋值，耗时 O(1)。** 如果只知道要插入第 `i` 位，还要先从 H 走 `i − 1` 步找到前驱，最坏需要 O(n)。尾插时原后继恰好是 `nullptr`，这两句照样成立，不用特判。'
      ],
      panel: D.nodes('执行 p->next = q 之后：整条链重新接通', [
        {id:'H', addr:'H', data:'头结点', nextLabel:'p1', pointers:['head']},
        {id:'p1', addr:'p1', data:'A', nextLabel:'Q', pointers:['p'], active:true},
        {id:'Q', addr:'Q', data:'X', nextLabel:'p2', pointers:['q'], tone:'ok'},
        {id:'p2', addr:'p2', data:'B', nextLabel:'p3', tone:'ok'},
        {id:'p3', addr:'p3', data:'C', nextLabel:'nullptr'}
      ], {
        links:[
          {from:'head',to:'H'},{from:'H',to:'p1'},
          {from:'p1',to:'Q',style:'new',tone:'next',label:'② 接入 X'},
          {from:'p1',to:'p2',style:'removed',label:'旧边覆盖'},
          {from:'Q',to:'p2',tone:'ok'},{from:'p2',to:'p3'},{from:'p3',to:'tail'}
        ]
      })
    },
    {
      heading: '如果把两句反过来写呢？',
      code: 'p->next = q;       // 错①：覆盖了原 A.next，B 的唯一入口丢失\nq->next = p->next; // 错②：读到的是刚刚写进去的 Q，X 指向自己',
      prose: [
        '先执行 `p->next = q`，A 立刻改指 X。此时再读 `p->next`，读到的已经是 X 自己的地址 `Q`；第二句就会让 **X 指向自己形成自环**，而 B 和 C 再也没有任何指针能走到，直接泄漏。'
      ],
      panel: D.nodes('反例结果：X 自环，B → C 彻底失联', [
        {id:'H', addr:'H', data:'头结点', nextLabel:'p1', pointers:['head']},
        {id:'p1', addr:'p1', data:'A', nextLabel:'Q', pointers:['p'], active:true},
        {id:'Q', addr:'Q', data:'X', nextLabel:'Q', pointers:['q'], tone:'bad'},
        {id:'p2', addr:'p2', data:'B', nextLabel:'p3', detached:true, tone:'bad'},
        {id:'p3', addr:'p3', data:'C', nextLabel:'nullptr', detached:true, tone:'bad'}
      ], {
        links:[
          {from:'head',to:'H'},{from:'H',to:'p1'},
          {from:'p1',to:'Q',tone:'next'},{from:'p1',to:'p2',style:'removed',label:'唯一入口丢失'},
          {from:'Q',to:'Q',style:'new',tone:'bad',label:'自环!'},
          {from:'p2',to:'p3',tone:'bad'},{from:'p3',to:'tail',tone:'bad'}
        ],
        detachedLabel:'无法从 head 到达（内存泄漏）'
      })
    },
    {
      kind: 'branch',
      question: '删除第 i 个结点时，为什么也要先用 q 存下来？',
      answer: [
        '同样是为了**在覆盖前驱的 `next` 之前，留住待释放结点的地址**。删除分三步：',
        '① `Node* q = p->next;` 记住待删结点 B；② `p->next = q->next;` 让前驱 A 绕过 B 直接接上 C；③ 趁 `q` 仍有效取出 `e = q->data`，最后再 `delete q;` 释放内存。',
        '如果直接写 `p->next = p->next->next`，虽然表不断链，但 B 的地址彻底丢失无法释放；如果先 `delete q` 再读 `q->next`，则属于访问已释放内存的未定义行为。'
      ],
      code: 'Node* q = p->next;   // ① 留住待删结点地址\np->next = q->next;   // ② 绕过 q，保住后继\ne = q->data;         // 趁 q 有效取回数据\ndelete q;            // ③ 释放结点，之后不再解引用 q'
    }
  ];

  const pointer=L('linked-edit',linked,'单链表插入与删除的改链顺序','31–34、49–51',{
    diagram: 'linked-insert-compare',
    problem: '单链表插入时，为什么要先把新结点的 next 接好，再改前驱的 next？',
    caption: '箭头表示指向。p、q 是变量，p1、p2、Q 是示意地址。',
    points: [
      '原链 H → A → B → C。H 是第 0 位的头结点。p 指向前驱 A，q 指向新结点 X。',
      '① `q->next = p->next;` 把 B 的地址复制给 X。A 仍指向 B。',
      '② `p->next = q;` 让 A 指向 X。现在从 H 能走到 A → X → B → C。',
      '若没另存 B 就交换两句，A 先指向 X，再读 `p->next` 就只得到 X。于是 X 指向自己，B 和 C 失联。',
      '已知前驱时改链只需 O(1)。按位序 i 从 H 走 i−1 步找前驱，最坏 O(n)。有 n 项时可插入第 1 至 n+1 位，尾插时原后继为空。',
      {kind:'note',label:'从原链删除 B',text:'只可删第 1 至 n 项。q 先记住 B → A 改指 C → 取出 B 的值 → `delete q`。先释放就不能再读 B 的后继。'}
    ],
    extra: [{title:'如果链表不带头结点，第 1 位插删有什么区别？（课件 31、34 页）',points:[
      '首项没有前驱结点，只能直接改 `head` 本身。插入第 1 位时先让 `q->next = head`，再令 `head = q`；删除第 1 位时先判非空，保存 `q = head`，再令 `head = q->next`，取值后 `delete q`。加上头结点 H 后，第 1 位与中间位置就能用同一套代码处理。'
    ]}],
    summary:{core:'覆盖任何一条指针边之前，先确认所有还要用到的结点仍然有指针指着。',relation:'后续 LinkList 的 Clear 反复删第 1 项，单链逆置则是反复头插。',whenToUse:'已知前驱时，局部插入和删除只需 O(1) 改链。',whenNot:'只给位序 i 时，寻找前驱仍需 O(n) 遍历。',pitfalls:'摘链不会自动释放内存，`delete q` 也不会自动把 `q` 置为 `nullptr`。',examFocus:'逐行列出 p->next、q->next 和从 head 可达的结点。',realWorld:'从任务队列取消一项时，既要保留后续任务，也要释放取消项。'}
  },`
struct Node { string data; Node* next; };
bool insert(Node* head,int& n,int i,const string& x) {
  if(i<1 || i>n+1) return false; // 允许尾插 // @insGuard
  Node* p=head; // 第 1 位也有前驱 // @insStart
  for(int count=1;count<i;++count) p=p->next; // @insWalk
  Node* q = new Node{x, nullptr}; // @alloc
  // 反例① p->next = q; 覆盖原后继地址。 // @brokenInsert
  // 反例② q->next = p->next; 新结点指向自己。 // @selfLoop
  q->next = p->next; // ① X 先接住后半链 // @keep
  p->next = q; // ② 前驱再接入 X // @attach
  ++n; return true; // @inserted
}
bool erase(Node* head,int& n,int i,string& e) {
  if(i<1 || i>n) return false; // 必须有这一项 // @delGuard
  Node* p=head; // @delStart
  for(int count=1;count<i;++count) p=p->next; // @delWalk
  // 反例：直接 p->next = p->next->next 会丢掉待释放地址。 // @brokenErase
  Node* q = p->next; // ① 留下待删地址 // @save
  p->next = q->next; // ② 绕过 q，保留后继 // @bypass
  e=q->data; --n; // 趁 q 有效取回数据 // @output
  delete q; // ③ 此后不再解引用 q // @free
  return true; // @erased
}
`,[text('a','结点（空格或逗号分隔）','A, B, C',100),int('i','插入或删除位序',2,-99,99),
    text('x','新结点值 x','X',8),pick('op','演示模式','insert',{
      insert:'正确插入',brokenInsert:'反例：先覆盖前驱',erase:'正确删除',brokenErase:'反例：漏存待删地址'
    })],({a,i,x,op})=>{
    check(['insert','brokenInsert','erase','brokenErase'].includes(op),'请选择插入或删除演示。');
    const values=D.words(a,12,8), ins=op==='insert'||op==='brokenInsert';
    const limit=values.length+(ins?1:0);
    if(ins) check(x.trim() && !/[\s,，]/u.test(x.trim()) && x.trim().length<=8,'请输入一个 1 到 8 字符的结点值。');
    const t=trace(), heap=linkHeap(values), prefix=ins?'ins':'del';
    let p=null,q=null,n=values.length,e='—';
    const show=(mark,note,change={},loose=[])=>t(mark,note,
      chainView('带头结点的单链表',heap,p,q,change,loose),
      facts('当前指针与计数',['i',i],['p',p??'—'],['p->next',p?addr(heap.get(p).next):'—'],
        ['q',q??'—'],['q->next',heap.has(q)?addr(heap.get(q).next):'—'],['n',n],['e',e]));
    if(!Number.isInteger(i)||i<1||i>limit){
      show(prefix+'Guard',limit?'位序越界，合法范围为 1 到 '+limit+'，返回 false，原表不变。':'空表没有可删项，返回 false。');
      return t.frames;
    }
    show(prefix+'Guard','位序合法，准备从头结点 H 出发找第 '+i+' 位的前驱。');
    p='H';
    show(prefix+'Start',i===1?'第 1 位的前驱就是 H，无需前进。':'从 H 起步，沿 next 走 '+(i-1)+' 步即可到达前驱。');
    for(let j=1;j<i;j++){
      p=heap.get(p).next;
      show(prefix+'Walk','已走 '+j+' 步，p 停在 '+heap.get(p).data+'，还需 '+(i-1-j)+' 步。');
    }
    const old=heap.get(p).next;
    t.pin('前驱就位');
    if(ins){
      q='Q'; heap.set(q,{data:x.trim(),next:null});
      show('alloc','q 指向新结点 '+heap.get(q).data+'（地址 Q）。前驱仍指向 '+addr(old)+'。',{pending:p});
      t.ask(choice('要让插入适用于所有位置，应该先改哪根指针？','先复制原后继地址，前驱随后才可改指 Q。','q->next = p->next','p->next = q','在表中间会丢掉旧后继。'));
      if(op==='brokenInsert'){
        heap.get(p).next=q;
        const lost=[];
        for(let id=old;id;id=heap.get(id).next) lost.push(id);
        show('brokenInsert',old?'前驱提前指向 Q，Q.next 仍为空。从 head 已到不了 '+lost.map(id=>heap.get(id).data).join(' → ')+'，泄漏 '+lost.length+' 个结点。':'尾插时原后继恰好为空，没有后半链可丢。切换到第 2 位即可看到失联对比。',{from:p,old,label:'过早覆盖',detachedLabel:'已失联（内存泄漏）'},lost);
        heap.get(q).next=q;
        show('selfLoop','再读 p->next 得到的已是 Q。'+heap.get(q).data+' 指向自己形成自环，沿 next 会一直绕圈。',{from:q,detachedLabel:'已失联（内存泄漏）'},lost);
        return t.frames;
      }
      heap.get(q).next=old;
      show('keep',old?'① '+heap.get(q).data+' 和 '+heap.get(p).data+' 现在都指向 '+heap.get(old).data+'。从 head 仍能完整读到原表。':'① 尾插时复制到的是 nullptr，新结点已满足尾结点条件。',{from:q,old:null,pending:p,label:'① 接住后继'});
      t.pin('先接后继');
      heap.get(p).next=q;
      show('attach','② 前驱改指 '+heap.get(q).data+'，旧边被安全替换，从 head 可一路走到 '+addr(old)+'。',{from:p,old,label:'② 接入新结点'});
      n++; show('inserted','接入完成，长度加一，返回 true。',{done:q});
    }else{
      const after=heap.get(old).next;
      if(op==='brokenErase'){
        heap.get(p).next=after;
        show('brokenErase','直接跨过 '+heap.get(old).data+'，却没有 q 记住 '+old+'。从 head 已找不到它，也无法 delete，泄漏一个结点。',{from:p,old,detachedLabel:'已失联（无法释放）'},[old]);
        return t.frames;
      }
      q=old;
      show('save','① p 在前驱，q 记住待删结点 '+heap.get(q).data+'，两者之间的边还在。',{pending:p});
      t.ask(choice('记住 q 后，怎样才能安全保住后继？','必须在 q 仍有效时读出它的 next。','先让 p->next = q->next','先 delete q，再读 q->next','释放后再解引用悬空指针属于未定义行为。'));
      heap.get(p).next=after;
      show('bypass','② p 绕过 q 直接接到 '+addr(after)+'。q 仍指着右侧待释放结点，此时读值完全安全。',{from:p,old,label:'绕过 q',detachedLabel:'已摘下，等待释放'},[q]);
      t.pin('绕过待删结点');
      e=heap.get(q).data; n--;
      show('output','趁 q 仍有效取回数据 '+e+'，长度减一。现在才可释放内存。',{detachedLabel:'已取值，准备 delete'},[q]);
      heap.delete(q); q='悬空';
      show('free','③ delete q 释放了待删结点。p 的后继仍是 '+addr(after)+'，之后不能再解引用 q。');
      show('erased','返回 true，输出参数 e 保留 '+e+'。');
    }
    return t.frames;
  },'用相同的第 2 位对照正反例。地址 p1、p2 等固定不变，结点上方的 p、q 才是变量。',{
    story: linkedStory,
    codeBoundary: '示例以带头结点单链表展示改链顺序（位序 i 从 1 开始）。完整类模板实现见下一节 LinkList。',
    presets: [
      {label: '看慢动作（正确插入）', values: {a: 'A, B, C', i: 2, x: 'X', op: 'insert'}, step: 0, autoPlay: true},
      {label: '对比反过来的顺序', values: {a: 'A, B, C', i: 2, x: 'X', op: 'brokenInsert'}, step: 3},
      {label: '换成尾插（i = 4）', values: {a: 'A, B, C', i: 4, x: 'X', op: 'insert'}, step: 5},
      {label: '看正确删除', values: {a: 'A, B, C', i: 2, op: 'erase'}, step: 3},
      {label: '漏存 q 的删除反例', values: {a: 'A, B, C', i: 2, op: 'brokenErase'}, step: 3}
    ],
    exercises:[
      choice('A → B 中先让 A.next = X，再令 X.next = A.next，会得到什么？','第二次读取 A.next 时它已经指向 X。没有别的入口时 B 失联。','X 指向自己，B 失联','X 接到 B','赋值不会保存 A.next 的历史值。'),
      choice('H → 11 → 24 → 35，删除第 2 项，已绕过 q 但尚未释放，指针如何分布？','p 走一步到 11，q 暂存 24。改写的是 11 的 next，24 的 next 未改。','p 指 11，q 指 24，两者的 next 都指 35','p 指 11，q 已指 35','给 p->next 赋值并不移动 q。')
    ]
  });

  // 新增链表类小节与共用演示
  const subLink=(id,title,pages,principle,code,fields,run,hint,extra)=>
    Object.assign(L(id,linked,title,pages,principle,code,fields,run,hint,extra),{
      subgroup:'LinkList 单链表类定义与全套实现'
    });
  const linkValues=list('a','链表元素','11, 24, 35');
  const linkPos=int('i','位序 i（可试越界）',2,-99,99);
  const linkValue=int('x','元素值 e',24,-99999,99999);
  const addr=p=>p??'nullptr';
  const linkStatusCode=`
#ifndef DS_CHAPTER3_LINK_STATUS_DEFINED
#define DS_CHAPTER3_LINK_STATUS_DEFINED
enum Status { SUCCESS, FAIL, UNDER_FLOW, OVER_FLOW, RANGE_ERROR, NOT_PRESENT, ENTRY_FOUND }; // @status
#endif
`;

  function linkHeap(values,doubly=false,prefix='') {
    const ids=[prefix+'H',...values.map((_,i)=>prefix+'p'+(i+1))];
    return new Map(ids.map((id,i)=>[id,{
      data:i===0?'哨兵（不读 data）':values[i-1],
      next:ids[i+1]??(doubly?ids[0]:null),
      prior:doubly?(ids[i-1]??ids[ids.length-1]):null
    }]));
  }

  function linkMemory(title,nodes,focus,doubly=false) {
    const ids=[...nodes.keys()];
    const columns=doubly?['地址','prior','data','next']:['地址','data','next'];
    return table(title,columns,ids.map(id=>{
      const {data,next,prior}=nodes.get(id);
      return doubly?[id,addr(prior),data,addr(next)]:[id,data,addr(next)];
    }),ids.indexOf(focus));
  }

  function linkClassDemo(a,doubly=false) {
    const t=trace(), name=doubly?'DblLinkList':'LinkList', nodes=linkHeap(a,doubly);
    const sample=a.length?'p1':'H';
    t('status','操作结果用 Status 枚举名回报，元素值可以照常是 0 或负数。',
      row('Status 状态码',['SUCCESS','FAIL','UNDER_FLOW','OVER_FLOW','RANGE_ERROR','NOT_PRESENT','ENTRY_FOUND']));
    t('node','地址是演示标签。看看'+(a.length?'第一个数据结点':'空表的头结点')+'存了哪些字段。',
      linkMemory('结点字段',new Map([[sample,nodes.get(sample)]]),sample,doubly));
    t.pin('打开一个结点');
    t('fields','局部表对象记录 head 和 length，head 指向单独申请的哨兵。',
      table('对象内的数据成员',['字段','类型','当前值'],[
        ['head',doubly?'DblNode<int> *':'Node<int> *','H'],['length','int',a.length]
      ]),linkMemory('沿 head 查看堆上的结点',nodes,'H',doubly));
    const interfaces=[
      ['构造与析构',name+'()、'+name+'(v, n)、~'+name+'()',3],
      ['查询与遍历','GetLength、IsEmpty、Traverse、LocateElem、GetElem',5],
      ['清空与增删改','Clear、SetElem、DeleteElem、InsertElem(i, e)、InsertElem(e)',5],
      ['深拷贝与赋值',name+'(la)、operator=',2]
    ];
    ['life','query','edit','copy'].forEach((mark,i)=>t(mark,'15 个公开成员，现在看'+interfaces[i][0]+'。',
      table('接口速览',['分组','成员','数量'],interfaces,i)));
    return t.frames;
  }

  function linkCopyDemo({a,b,op},doubly=false) {
    const t=trace(), source=linkHeap(a,doubly,'A.');
    const self=op==='self', shallow=op==='shallow', assign=op==='assign';
    let target=assign?linkHeap(b,doubly,'B.'):self||shallow?source:new Map();
    const end=doubly?'A.H':null;
    let size=self||shallow?a.length:assign?b.length:0;
    const show=(mark,note,from,to,result='待完成')=>{
      const destroyed=shallow&&source.size===0;
      const targetHead=self||shallow?'A.H':target.size?'B.H':'尚未分配';
      t(mark,note,linkMemory('源表 la 的堆结点',source,from,doubly),
        linkMemory(self?'左侧也是 la，以下为同一组结点':shallow?'假想目标看到同一组结点':'目标表 lb 的堆结点',target,to,doubly),
        facts('控制块',['la.head','A.H'],['la.length',a.length],['目标 head',destroyed?'对象已销毁':targetHead],
          ['目标 length',destroyed?'对象已销毁':size],['结果',result]));
    };
    if (shallow) {
      show('shallow','假如省去自定义拷贝，默认成员复制只抄下 head 地址。','A.H','A.H');
      t.pin('两个头指针指到同处');
      source.clear();
      show('shallow','模拟 lb 先析构，整条链已经释放。la 的 head 还存着 A.H，之后使用它会触发未定义行为。',null,null,'la.head 悬空，重复释放风险');
      t.pin('共享内存的后果');
      return t.frames;
    }
    if (assign||self) {
      show('guard',self?'&la == this，两边是同一对象，整个 Clear 和复制分支都跳过。':
        '&la != this，先释放 lb 的旧数据结点，A.H 完全不参与。','A.H',self?'A.H':'B.H');
      t.pin('检查对象地址');
      if (self) {
        show('returnThis','原表原样保留。*this 就是自身，按引用返回。','A.H','A.H','返回 la 的引用');
        return t.frames;
      }
      target=linkHeap([],doubly,'B.');
      size=0;
      show('copyClear','Clear 释放旧数据结点，lb 自己的 B.H 留下。','A.H','B.H');
    } else {
      target=linkHeap([],doubly,'B.');
      show('copyHead','委托无参构造，为尚在建造的 lb 单独申请 B.H。','A.H','B.H');
      t.pin('新头结点与源分开');
    }
    let p=source.get('A.H').next, tail='B.H';
    show('copyScan','源表游标从 A.H->next 出发，目标从自己的哨兵开始。',p,tail);
    while (p!==end) {
      const data=source.get(p).data, q='B.new'+(size+1);
      target.set(q,{data,next:doubly?'B.H':null,prior:tail});
      target.get(tail).next=q;
      if (doubly) target.get('B.H').prior=q;
      size++;
      show(assign?'assignNode':'copyNode','读取 '+p+' 的 data = '+data+'，在目标表申请并尾接 '+q+'。',p,q);
      p=source.get(p).next;
      tail=q;
    }
    show('copyScan','源游标到达 '+addr(end)+'，复制循环停止。',p,tail,'复制完成');
    if (assign) show('returnThis','返回 lb 这个对象的引用。','A.H','B.H','&返回值 == &lb');
    return t.frames;
  }

  function linkQueryDemo({a,op,x},doubly=false) {
    const t=trace(), nodes=linkHeap(a,doubly), output=[];
    const end=doubly?'H':null;
    if (op==='length'||op==='empty') {
      const result=op==='length'?a.length:a.length===0;
      t(op,'先看对象的 length，整张堆结点表保持原样。',
        linkMemory('当前链表',nodes,'H',doubly),facts('控制块',['length',a.length]));
      t(op,'直接返回 '+result+'，数据结点访问次数为 0。',
        facts('查询结果',['length',a.length],['返回值',result],['访问数据结点',0]));
      t.pin('O(1) 查询');
      return t.frames;
    }
    const locate=op==='locate', callback=doubly?'DblWrite':op==='double'?'LinkWriteDouble':'LinkWrite';
    let p=nodes.get('H').next, count=1;
    const show=(mark,note,condition='待检查',result='—')=>t(mark,note,
      linkMemory('当前链表',nodes,p,doubly),
      facts(locate?'定位游标':'遍历游标',['p',addr(p)],['终止地址',addr(end)],['逻辑位序 count',count],
        [locate?'目标 e':'回调',locate?x:callback],['条件',condition],['返回位置',result]),
      ...(locate?[]:[row('回调累积输出',output,output.length-1,{},false,{[output.length-1]:'ok'})]));
    show(locate?'locateStart':'scan','p 从 head->next 出发，哨兵不参加访问。');
    if (locate) {
      while (p!==end) {
        const data=nodes.get(p).data;
        show('compare','p 尚未到终点，再比较 data '+data+' 与 e '+x+'。',data!==x);
        if (data===x) break;
        count++;
        show('count','本项未命中，count 加 1，接下来随 p 一起指向下一位。');
        p=nodes.get(p).next;
        show('locateNext','p = p->next，游标现在指向 '+addr(p)+'。');
      }
      if (p===end) {
        show('compare','第一项为假，&& 短路，本帧不读取 p->data。',false);
        t.pin('到站后短路');
      }
      show(p===end?'miss':'found',p===end?'走完全表，返回 0。':'第一次相等时停在第 '+count+' 位。',false,p===end?0:count);
      t.pin('返回位序');
      return t.frames;
    }
    while (p!==end) {
      const data=nodes.get(p).data;
      output.push(op==='double'?data*2:data);
      show(op==='double'?'visitDouble':doubly?'visit':'visitWrite','调用回调，读到 '+data+'，输出 '+output[output.length-1]+'。',true);
      p=nodes.get(p).next;
      count++;
      show('scan','p = p->next，游标前进到 '+addr(p)+'。');
    }
    show('scan','p 到达 '+addr(end)+'，循环条件为假，遍历结束。',false);
    t.pin('终止条件');
    return t.frames;
  }

  function linkGetSetDemo({a,i,x,op},doubly=false) {
    const t=trace(), nodes=linkHeap(a,doubly), read=op==='get';
    const guard=read?'getGuard':'setGuard', access=read?'getValue':'setValue';
    const move=read?'getNext':'setNext', end=read?'getDone':'setDone';
    let p=doubly?nodes.get('H').next:null, data=read?'保持原值':x, count=1;
    const show=(mark,note,status='—')=>t(mark,note,linkMemory('堆上的链表',nodes,p,doubly),
      facts('按位访问',['i',i],['length',a.length],['p',addr(p)],['当前位序',p&&p!=='H'?count:'—'],['调用者 e',data],['Status',status]));
    show(guard,'先检查合法位序 1 到 '+a.length+'，空表的这个区间为空。');
    if (i<1||i>a.length) {
      show(guard,'位序越界，原结点和调用者变量均保持现状。',read&&doubly?'NOT_PRESENT':'RANGE_ERROR');
      t.pin('门卫拦截');
      return t.frames;
    }
    p=nodes.get('H').next;
    show(move,'从首个数据结点开始，这时 count = 1。');
    while (count<i) {
      p=nodes.get(p).next;
      count++;
      show(move,'沿 next 前进一步，现在 p 对应第 '+count+' 项。');
    }
    const node=nodes.get(p), previous=node.data;
    if (read) data=previous;
    else node.data=x;
    show(access,read?'经引用把 p->data 的 '+previous+' 写给调用者的 e。':
      '只把 '+p+' 的 data 从 '+previous+' 改为 '+x+'，地址和指针域照旧。');
    t.pin(read?'取到数据':'覆写数据域');
    show(end,'读写完成，返回状态码。',read?'ENTRY_FOUND':'SUCCESS');
    return t.frames;
  }

  const linkClass=subLink('linklist-class-def','1. Node 结点与 LinkList 类模板定义','35–40',{
    diagram:'singly-head-node',
    caption:'head 含有头结点地址，真正的第一项要再顺着头结点的 next 找一回。',
    problem: "表里只有 11、24、35，为什么图上有四个结点？",
    points: ["head → H → 11 → 24 → 35 → nullptr。H 提供固定入口，只有后面三个结点参与计数，所以 length=3。",
      "Node 保存数据和后继地址，LinkList 管理整条链。分清这两层，就能看懂为什么通过 head 找 H，再通过 H 找首项。"],
    detailTitle: "从结点字段读到链表接口",
    intuition:{paragraphs:['每张登记卡只记录一位学生和下一张卡的位置。名册封面只需保留入口和总人数。'],
      mapping:[['登记卡','Node<ElemType>'],['封面','LinkList<ElemType>'],['人数','length']],
      boundary:'H 是独立结点，H.data 不参与比较或输出。'},
    formal:{paragraphs:['Node 的 data 类型由 ElemType 决定，next 指向同类型结点。无参构造将 next 置空，有参构造同时接收元素 e 与后继 link。',
      'LinkList 的 protected 成员 head 和 length 描述整表。沿 head->next 到 nullptr 数出的数据结点数必须等于 length。public 接口负责维持这个条件。'],
      table:{headers:['接口','返回信息'],rows:[['LocateElem','首个匹配位序，未找到为 0'],['GetElem','Status 表示结果，引用 e 带回值'],['InsertElem / DeleteElem','Status 表示操作是否成功']]}},
    walkthrough:['空表只有 H，length = 0。接入 11、24、35 后，H.next 指向 11 所在地址，35 的 next 为空。','此时共有四个结点，GetLength 仍返回 3。把首项改为 0，头指针和长度都不变。'],
    codeGuide:{vars:[['link','构造结点时传入的后继地址'],['Status','将操作结果与元素值分开']],
      decisions:'第 39 页 LocateElem 声明与第 46 页定义的 const 有出入，这里统一采用第 46 页的只读签名。'},
    summary:{core:'Node 管一项，LinkList 管入口、长度和操作。',relation:'后续成员函数共用这两个模板。',whenToUse:'多种元素类型共享一套链式操作。',whenNot:'需要按下标直接寻址时考虑顺序表。',pitfalls:'不能把 H.data 当作首项。',examFocus:'区分 head、head->next 和 length。',realWorld:'同一名单模板可存学号或完整学生记录。'}
  },linkStatusCode+`
template <class ElemType>
struct Node {
  // 每个结点只记录自己的值和直接后继
  ElemType data; // @node
  Node<ElemType> *next; // @node

  Node();
  Node(ElemType e, Node<ElemType> *link = nullptr);
};

template <class ElemType>
Node<ElemType>::Node() : next(nullptr) {} // @node

template <class ElemType>
Node<ElemType>::Node(ElemType e, Node<ElemType> *link) : data(e), next(link) {} // @node

template <class ElemType>
class LinkList {
protected:
  // 固定入口，空表也保留头结点
  Node<ElemType> *head; // @fields
  int length; // 只统计数据结点 // @fields
public:
  LinkList(); // @life
  LinkList(ElemType v[], int n); // @life
  virtual ~LinkList(); // @life
  int GetLength() const; // @query
  bool IsEmpty() const; // @query
  void Clear(); // @edit
  void Traverse(void (*Visit)(const ElemType &)) const; // @query
  int LocateElem(const ElemType &e) const; // @query
  // 状态和元素分别返回，避免把合法的 0 当作错误
  Status GetElem(int i, ElemType &e) const; // @query
  Status SetElem(int i, const ElemType &e); // @edit
  Status DeleteElem(int i, ElemType &e); // @edit
  Status InsertElem(int i, const ElemType &e); // @edit
  Status InsertElem(const ElemType &e); // @edit
  LinkList(const LinkList<ElemType> &la); // @copy
  LinkList<ElemType> &operator=(const LinkList<ElemType> &la); // @copy
};
`,[linkValues],({a})=>linkClassDemo(a),'改一下数据，观察结点的地址标签、data 和 next 各记录什么。',{exercises:[
    choice('带头结点的表长为 3，沿 head 一共能看到几个结点？','头结点也占用空间，但不计入 length。','4 个','3 个','漏掉了 H。')
  ]});

  const linkCtor=subLink('linklist-ctor-dtor','2. 构造、析构与清空：LinkList / ~LinkList / Clear','36–37、41–44',{
    diagram:'singly-head-node',
    caption:'无参构造留下一个指向 nullptr 的头结点，清空也回到同一个形状。',
    problem: "从空表开始，怎样按原顺序接入 11、24、35？",
    points: ["先创建 H，让尾指针停在 H。接入 11 后尾指针移到 11，再接 24 和 35。每次接在旧尾后面，顺序就不会反过来。",
      "Clear 逐个释放数据结点，留下 H 供下次使用；析构时还要释放 H。若先释放当前结点再读 next，就找不到余下的链。"],
    detailTitle: "比较建表、清空与析构",
    intuition:{paragraphs:['清空时逐张取走登记卡，留下能继续使用的封面。销毁时连入口也要收回。'],
      mapping:[['空名单','H.next 为空'],['最后接入的一项','建表时的 p'],['待收回的第一项','清空时的 p']],
      boundary:'即使从未插入数据，构造时申请的 H 也需要在析构时释放。'},
    formal:{paragraphs:['无参构造建立 H 并令 length = 0。数组构造要求 n ≥ 0 且 v 至少有 n 项，按 v[0] 到 v[n−1] 依次尾插，最后登记 n。',
      'Clear 结束时 head 不变、head->next 为空、length 为 0。析构在此基础上 delete head。建表、清空与析构各走一趟，时间 O(n)，游标空间 O(1)。']},
    walkthrough:['建 (11, 24) 时 p 从 H 起步。接 11 后移到 11，再接 24；若不移动 p，第二次会覆盖 H.next。','清空时 p 指 11。先让 H.next 指 24，再释放 11，从 H.next 重新取 p。下一轮 H.next 变空，释放 24。','若由析构调用，再释放 H；普通 Clear 到此已可接受下一次插入。'],
    codeGuide:{vars:[['p','建表时指尾部，清空时指待删首项'],['head->next','保存未释放部分的入口']],
      decisions:'数组版委托无参构造，复用建立 H 的步骤。类名大小写统一为第 38 页的 LinkList。'},
    summary:{core:'Clear 留头，析构再释放头。',relation:'清空相当于反复摘下第 1 项。',whenToUse:'复用同一对象时调用 Clear。',whenNot:'普通清空时不能销毁 H。',pitfalls:'delete p 后不能再读 p->next。',examFocus:'追踪空表和单元素表的释放次数。',realWorld:'每学期清空选课名单，课程对象销毁时回收入口。'}
  },`
template <class ElemType>
LinkList<ElemType>::LinkList() {
  head = new Node<ElemType>; // 给空表保留固定入口 // @head
  length = 0; // @zero
}

template <class ElemType>
LinkList<ElemType>::LinkList(ElemType v[], int n) : LinkList() {
  Node<ElemType> *p = head; // @tail
  for (int i = 0; i < n; i++) {
    p->next = new Node<ElemType>(v[i], nullptr); // @append
    p = p->next; // 保持 p 指向新尾部 // @advance
  }
  length = n; // @length
}

template <class ElemType>
LinkList<ElemType>::~LinkList() {
  Clear(); // @dtor
  delete head; // Clear 只释放数据结点 // @freeHead
}

template <class ElemType>
void LinkList<ElemType>::Clear() {
  Node<ElemType> *p = head->next; // @first
  while (p != nullptr) {
    head->next = p->next; // 先保存剩余链入口 // @detach
    delete p; // @free
    p = head->next; // @first
  }
  length = 0; // @zero
}
`,[pick('op','生命期操作','array',{
    empty:'无参空表构造',array:'数组尾插构造',clear:'Clear 清空',destroy:'~LinkList 销毁'
  }),linkValues],({a,op})=>{
    const t=trace(), build=op==='empty'||op==='array', nodes=linkHeap(build?[]:a);
    let length=build?'尚未登记':a.length, p=null;
    const show=(mark,note,life='存活')=>t(mark,note,nodes.has('H')?chainView('堆结点与 next 域',nodes,p,null,{},mark==='detach'?[p]:[]):facts('释放完毕',['剩余结点',0]),
      facts('内存账本',['head',nodes.has('H')?'H':'对象已销毁'],['length',length],['p',mark==='free'?'悬空':addr(p)],['头结点状态',life]));
    if (build) {
      show('head','new Node 申请哨兵 H，H.next 起初就是 nullptr。');
      t.pin('申请头结点');
      length=0;
      show('zero','空链上没有数据项，length = 0。');
      if (op==='empty') return t.frames;
      p='H';
      show('tail','p 暂时充当尾指针，从哨兵 H 开始。');
      a.forEach((data,i)=>{
        const q='p'+(i+1);
        nodes.set(q,{data,next:null});
        nodes.get(p).next=q;
        show('append',p+' 的 next 接到新结点 '+q+'，新结点的 next 是 nullptr。');
        p=q;
        show('advance','p 跟上到 '+p+'，下一项接在它后面。');
      });
      length=a.length;
      show('length','数组中的 '+length+' 项均已接好，登记长度。');
      t.pin('长度入账');
      return t.frames;
    }
    if (op==='destroy') show('dtor','析构先调用 Clear，暂时保留 H。');
    p=nodes.get('H').next;
    show('first','p 接住当前首项地址，准备反复摘头。');
    t.pin('检查首项');
    while (p!==null) {
      nodes.get('H').next=nodes.get(p).next;
      show('detach','H.next 跳过 '+p+'，这块结点还在堆上，只有局部 p 暂时记得它。');
      nodes.delete(p);
      show('free','delete 释放 '+p+'，此刻 p 悬空，不能解引用。');
      p=nodes.get('H').next;
      show('first','从仍然有效的 H.next 重新取得 p。');
    }
    length=0;
    show('zero','所有数据结点已释放。H.next 为空，清空的表仍能再插入。');
    t.pin('哨兵留到最后');
    if (op==='destroy') {
      nodes.delete('H');
      length='对象已销毁';
      show('freeHead','最后 delete head，H 从堆结点账本上划去。','已释放');
      t.pin('释放哨兵');
    }
    return t.frames;
  },'数组可留空。分别试清空和析构，比较最后一帧还有没有头结点 H。',{exercises:[
    choice('Clear 为什么先执行 head->next = p->next？','先通过仍有效的 p 取得后继，下一轮从 H 重新取首项。','保住剩余链的入口','delete p 后同样能读后继','释放后解引用是未定义行为。'),
    choice('已经 Clear 过的空表，析构时还要释放什么？','Clear 保留构造时申请的头结点。','仍要 delete head','无需释放','头结点也由 new 创建。')
  ]});

  const linkCopy=subLink('linklist-copy-assign','3. 深拷贝构造与赋值运算符 operator=','40',{
    diagram:'seqlist-deep-copy',
    caption:'借图辨认两个对象的所有权。单链表的深拷贝为每个有效结点分别申请新地址。',
    problem: "复制 11 → 24 → 35，为什么不能只写 head = 源表.head？",
    points: ["源游标逐项读值，目标每读一项就新建一个结点并接到尾部。复制完，两个 24 值相同，地址不同。",
      "拷贝构造从新头结点开始。给已有表赋值要先排除自赋值，再清掉旧数据，否则可能把源链一起清空。"],
    detailTitle: "追踪源游标和目标尾指针",
    intuition:{paragraphs:['两个人抄下同一张卡的地址，手里只有一套卡。独立副本要重新制作每张卡，再按原顺序连接。'],
      mapping:[['原表','la，入口 A.H'],['副本','lb，入口 B.H'],['抄写的内容','p->data']],
      boundary:'深拷贝保证链表结点独立。若元素本身含指针，其内部资源如何复制由 ElemType 决定。'},
    formal:{paragraphs:['第 40 页只列出两个声明。下面补全一种实现。拷贝构造面对新对象，先建独立头结点；赋值面对已有对象，先排除自赋值，再清空旧数据，保留目标头结点。',
      '复制 n 项耗时 O(n)，目标新增 n 个数据结点。若赋值前目标有 m 项，还要花 O(m) 清空，合计 O(m+n)。']},
    walkthrough:['la 为 (11, 24)，lb 原有 (7)。执行 lb = la 时先释放 7，保留 B.H。','从 A.H 后读出 11，申请 B.new1，再复制 24 到 B.new2。两个 11 的地址不同，销毁 lb 不会释放 A 的结点。','执行 la = la 时两个对象地址相同，直接返回。若先 Clear，源表也被清空。'],
    codeGuide:{vars:[['p','读取源表'],['tail','目标表的尾结点'],['q','新申请的目标结点']],
      decisions:'每次尾接后立即更新长度。operator= 返回 *this 的引用，支持连续赋值。'},
    summary:{core:'逐项复制数据，重新建立链接。',relation:'复制复用尾插，赋值还复用 Clear。',whenToUse:'两份名单需要独立修改或销毁。',whenNot:'只需临时只读访问时可传 const 引用。',pitfalls:'浅拷贝会造成悬空访问或重复释放。',examFocus:'比较构造、普通赋值、自赋值的执行路径。',realWorld:'保留一份修改前的名单快照。'}
  },`
template <class ElemType>
LinkList<ElemType>::LinkList(const LinkList<ElemType> &la) : LinkList() { // @copyHead
  Node<ElemType> *tail = head;
  for (Node<ElemType> *p = la.head->next; p != nullptr; p = p->next) { // @copyScan
    Node<ElemType> *q = new Node<ElemType>(p->data, nullptr); // 只复制值 // @copyNode
    tail->next = q; // @copyNode
    tail = q;
    length++;
  }
}

template <class ElemType>
LinkList<ElemType> &LinkList<ElemType>::operator=(const LinkList<ElemType> &la) {
  if (&la != this) { // 先排除自赋值，保护源数据 // @guard
    Clear(); // 复用目标头结点 // @copyClear
    Node<ElemType> *tail = head;
    for (Node<ElemType> *p = la.head->next; p != nullptr; p = p->next) { // @copyScan
      Node<ElemType> *q = new Node<ElemType>(p->data, nullptr); // @assignNode
      tail->next = q; // @assignNode
      tail = q;
      length++;
    }
  }
  return *this; // @returnThis
}

// 假如省去自定义拷贝构造，默认成员复制会让 lb.head == la.head。 // @shallow
`,[pick('op','复制方式','copy',{
    copy:'深拷贝构造',shallow:'默认浅拷贝翻车',assign:'普通赋值 lb = la',self:'自赋值 la = la'
  }),linkValues,list('b','赋值前 lb 的元素','7, 8')],args=>linkCopyDemo(args),
  'A. 与 B. 是两组结点的地址前缀。比较两个 head 指向何处，留空也可以复制。',{exercises:[
    choice('若 la = la 先执行 Clear 再检查对象地址，会发生什么？','左右两侧指向同一个对象，清空目标也清空了源。','原数据已经丢失','仍能从右侧恢复','引用没有创建另一份链表。')
  ]});

  const linkStatus=subLink('linklist-status-traverse','4. 长度、判空与函数指针遍历：GetLength / IsEmpty / Traverse','39、45',{
    diagram:'singly-head-node',
    caption:'顺着首项走到 nullptr，每份数据按相同的约定交给回调。',
    problem: "已经知道 length=3，为什么输出三个数还得沿链走？",
    points: ["读 length 立即得到 3，却还不知道各项的值。让 p 从 H 的后继出发，访问 11 → 24 → 35，到 nullptr 停。",
      "读长度和判空只看状态，耗时 O(1)。遍历需要对每项调用一次 Visit，若每次处理为常数时间，总耗时 O(n)。"],
    detailTitle: "核对访问次数与空表状态",
    intuition:{paragraphs:['看人数可以直接读登记总数。要逐人报出学号，则需翻到每一张卡。'],
      mapping:[['总人数','length'],['逐人处理的规则','Visit'],['当前登记卡','p']],
      boundary:'空表也有 H，不能用 head == nullptr 判空。遍历空表时回调调用零次。'},
    formal:{paragraphs:['GetLength 返回 length，IsEmpty 返回 length == 0，两者均为 O(1)，前提是每次增删都维护长度。',
      'Traverse 接收函数指针 void (*Visit)(const ElemType &)。它逐个传入元素的常量引用，调用 n 次，走链耗时 O(n)，回调自身的工作另计。']},
    walkthrough:['对 (11, 24, 35)，GetLength 返回 3，IsEmpty 返回 false。','p 从 11 开始，每次先调用 Visit 再后移。换成翻倍输出函数，依次打印 22、48、70，表内仍为 11、24、35。'],
    codeGuide:{vars:[['Visit','签名匹配的有效函数指针'],['(*Visit)(p->data)','对当前数据调用传入的函数']],
      decisions:'从 head->next 开始避免访问头结点。把访问动作交给参数，同一段循环可用于不同输出。'},
    summary:{core:'查状态读长度，遍历逐项回调。',relation:'插删时维护 length 换来常数时间查询。',whenToUse:'按同一规则处理所有元素。',whenNot:'只需判空就不用走完整条链。',pitfalls:'不要传入空函数指针。',examFocus:'读懂函数指针签名和回调次数。',realWorld:'同一名单可逐项显示或导出。'}
  },`
template <class ElemType>
// 增删已经维护长度，查询无须走链
int LinkList<ElemType>::GetLength() const { return length; } // @length

template <class ElemType>
bool LinkList<ElemType>::IsEmpty() const { return length == 0; } // @empty

template <class ElemType>
void LinkList<ElemType>::Traverse(void (*Visit)(const ElemType &)) const {
  Node<ElemType> *p = head->next; // 从首个有效元素开始 // @scan
  while (p != nullptr) { // @scan
    (*Visit)(p->data); // 将处理规则交给调用者 // @visitWrite,visitDouble
    p = p->next; // @scan
  }
}

void LinkWrite(const int &e) { cout << e << ' '; } // @visitWrite
void LinkWriteDouble(const int &e) { cout << 2LL * e << ' '; } // @visitDouble
`,[pick('op','成员操作','write',{
    length:'GetLength 求长度',empty:'IsEmpty 判空',write:'Traverse 原样输出',double:'Traverse 翻倍输出'
  }),linkValues],args=>linkQueryDemo(args),'试着清空元素，再看看回调输出和两个状态查询的结果。',{exercises:[
    choice('对 3 项调用翻倍输出，再查询长度和首项，会怎样？','回调只输出计算结果，既没有写回也没有增删。','长度和首项都不变','长度不变，首项翻倍','输出表达式没有给 data 赋值。')
  ]});

  const linkLocate=subLink('linklist-locate','5. 按值定位 LocateElem','39、46',{
    diagram:'singly-head-node',
    caption:'定位从首项起步。p 合法时才允许看它的 data。',
    problem: "找 24 时，指针和位序怎样一起移动？",
    points: ["p 指向 11 时 count=1。比较失败后沿 next 前进，同时把 count 加到 2。此时 p 指向 24，返回 2。",
      "地址只告诉程序当前在哪里，位序要自己计数。碰到第一个相等项就停，遇到空指针说明未找到。"],
    detailTitle: "查找失败时怎样退出",
    intuition:{paragraphs:['从第一张卡开始编号，每看完一张不匹配的卡才把序号加一。第一次匹配就停。'],
      mapping:[['正在核对的卡','p'],['当前序号','count'],['待查值','e']],
      boundary:'合法位序从 1 起，因此 0 可表示未找到，即使所查元素本身就是 0。'},
    formal:{paragraphs:['每次测试条件时，若 p 有效，count 就是它的位序。仅 p 非空且 data 不等于 e 时才继续。',
      '逻辑与从左到右短路求值。p 为空时不会执行右边的比较。首项命中只比较一次，尾项命中或缺席最多比较 n 次。']},
    walkthrough:['在 (11, 24, 24) 查 24。p 指 11、count = 1，未命中，计数加一并移到首个 24。','这次不等条件为假，返回 2。若改查 35，走完第三项后 count 虽为 4，p 已为空，返回 0。'],
    codeGuide:{vars:[['p','从 head->next 起步'],['count','与 p 同步前进的位序']],
      decisions:'循环退出有命中和到尾两种原因，最后用 p 是否为空决定返回 count 还是 0。'},
    summary:{core:'先判指针，再比值，返回第一次命中的位序。',relation:'LocateElem 由值找位置，GetElem 由位置读值。',whenToUse:'需要第一次出现的位置。',whenNot:'查找全部重复项时需继续遍历。',pitfalls:'交换两个条件会在空表或未命中时解引用空指针。',examFocus:'区分退出时的 count 和实际返回值。',realWorld:'确定某学号第一次签到的次序。'}
  },`
template <class ElemType>
int LinkList<ElemType>::LocateElem(const ElemType &e) const {
  Node<ElemType> *p = head->next; // @locateStart
  int count = 1; // 首项位序从 1 起 // @locateStart
  while (p != nullptr && p->data != e) { // 先判空，利用短路保护 data // @compare
    count++; // @count
    p = p->next; // @locateNext
  }
  return p != nullptr ? count : 0; // 到尾仍未命中才返回 0 // @found,miss
}
`,[linkValues,linkValue],args=>linkQueryDemo({...args,op:'locate'}),
  '把目标改成不存在的值，观察 p 到达 nullptr 后为什么不再读取 data。',{exercises:[
    fill('在 (11, 0, 0) 中调用 LocateElem(0) 返回多少？','2','0','0 是目标值，返回的应是位序。','第二项已命中，第三项不再比较。')
  ]});

  const linkGetSet=subLink('linklist-get-set','6. 按位取值与修改：GetElem / SetElem','40、47–48',{
    diagram:'seqlist-status-guard',
    caption:'借图看共同的位序门卫，进门以后单链表需要沿 next 步行。',
    problem: "同样定位到第 2 项，GetElem 和 SetElem 的赋值方向有何不同？",
    points: ["p 先指向 11，再走一步到 24。取值把结点的 data 复制到 e；修改则把新值写进 data。",
      "两种操作都先走 i−1 步，最坏 O(n)。读写本身只碰一个数据域，next 和 length 不变。"],
    detailTitle: "逐行比较读和写",
    intuition:{paragraphs:['要读写某张卡，就停在卡本身。要把它从名单中摘掉，则得找到上一张卡，修改上一张记录的地址。'],
      mapping:[['第 i 张卡','p 所指的目标结点'],['卡上的内容','p->data'],['外部变量','引用 e']],
      boundary:'读写要求 1 ≤ i ≤ length。第 length+1 位可以插入，却没有现成元素可读写。'},
    formal:{paragraphs:['GetElem 与 SetElem 都先检查位序，非法返回 RANGE_ERROR，不修改调用者变量和链表。合法时从第 1 项出发，最坏耗时 O(n)。'],
      table:{headers:['操作','数据流向','成功返回'],rows:[['GetElem','p->data → e','ENTRY_FOUND'],['SetElem','e → p->data','SUCCESS']]}},
    walkthrough:['从 (11, 24, 35) 取第 2 项，p 先指 11，走一步到 24，将 24 写给 e。','改第 2 项为 99 时仍走一步，写入后得到 (11, 99, 35)。结点地址、next 和 length 均未改变。'],
    codeGuide:{vars:[['ElemType &e','GetElem 的输出引用'],['const ElemType &e','SetElem 的只读输入']],
      decisions:'count = 1 对应首项，i = 1 时循环零次。若 p 从 H 出发，走相同步数只到前驱。'},
    summary:{core:'先找本项，再按引用方向传值。',relation:'插删改前驱的指针域，SetElem 改本项的数据域。',whenToUse:'已知合法位序，需要取值或替换。',whenNot:'只有目标值时先按值定位。',pitfalls:'GetElem 的成功码是 ENTRY_FOUND。',examFocus:'写出首项、末项与越界时的步数和返回码。',realWorld:'更正名单第 i 项的学号。'}
  },`
template <class ElemType>
Status LinkList<ElemType>::GetElem(int i, ElemType &e) const {
  if (i < 1 || i > length) return RANGE_ERROR; // @getGuard
  Node<ElemType> *p = head->next; // 要找本项，从第 1 项起步 // @getNext
  for (int count = 1; count < i; count++)
    p = p->next; // @getNext
  e = p->data; // 输出给调用者，链表不变 // @getValue
  return ENTRY_FOUND; // @getDone
}

template <class ElemType>
Status LinkList<ElemType>::SetElem(int i, const ElemType &e) {
  if (i < 1 || i > length) return RANGE_ERROR; // @setGuard
  Node<ElemType> *p = head->next; // 要找本项，从第 1 项起步 // @setNext
  for (int count = 1; count < i; count++)
    p = p->next; // @setNext
  p->data = e; // 只写数据域，保留链接 // @setValue
  return SUCCESS; // @setDone
}
`,[pick('op','按位操作','get',{get:'GetElem 取值',set:'SetElem 修改'}),linkValues,linkPos,linkValue],
  args=>linkGetSetDemo(args),'GetElem 把 e 当输出栏。试 i = 0、i = 1 和 i = length + 1。',{exercises:[
    choice('GetElem(1,e) 与 DeleteElem(1,e) 都走零步，p 分别指向哪里？','取值要读本项，删除要改前驱的 next。','首个数据结点、H','两者都指 H','H 的数据域不是首项。')
  ]});

  const linkInsert=subLink('linklist-insert','7. 任意位置插入与表尾追加：InsertElem(i, e) / InsertElem(e)','40、50–51',{
    diagram:'linked-insert-compare',
    caption:'先让 q 记住原后继，再从 p 接到 q，队伍后半截就不会丢。',
    problem: "在 11 和原来的 24 之间再插一个 24，怎样区分新旧结点？",
    points: ["先找到前驱 11。新结点的 next 保存旧 24 的地址，再让 11 指向新结点。结果为 11 → 新 24 → 旧 24 → 35。",
      "值相等不代表地址相同。专用追加也要找到旧尾，本类没有单独的尾指针，仍需从头走到尾。"],
    detailTitle: "按位插入和尾插怎样找前驱",
    intuition:{paragraphs:['在相邻两张登记卡之间加入一张。先把原有下一张的地址抄到新卡，再让前一张指向新卡。'],
      mapping:[['插入点前一张','p'],['新卡','q'],['原下一张的地址','改写前的 p->next']],
      boundary:'n 个元素有 n+1 个插入位置。空表只能插第 1 位，前驱就是 H。'},
    formal:{paragraphs:['按位版先验证 1 ≤ i ≤ length+1，从 H 走 i−1 步。构造 q 时把 p->next 传给 link，等价于先完成 q->next = p->next。再令 p->next = q 并增加长度。',
      '尾插版已知新结点后继为空，可先申请 q，再从 H 走到 p->next 为空。类中没有尾指针，两种写法在表尾都要走 n 步，实际接链只需 O(1)。']},
    walkthrough:['再试一组，在 (11, 35) 第 2 位插入 24。p 到 11，q 的构造参数为 24 和 35 的地址。此时 11 仍指 35。','让 11 指向 q，长度从 2 变 3。若对原表调用单参数版本，则 p 走到 35，得到 (11, 35, 24)。'],
    codeGuide:{vars:[['p','从第 0 位找前驱'],['q','尚未接入的新结点']],
      decisions:'按位版先验范围，非法时不分配。尾插版循环只负责移动 p，退出时 p 有效且其 next 为空。'},
    summary:{core:'新结点先接后继，前驱再接新结点。',relation:'第 50 页在构造时完成第一根链接。',whenToUse:'给定位序用双参数版，仅追加用单参数版。',whenNot:'连续大量尾插时可像数组构造那样保留尾指针。',pitfalls:'位序上限是 length+1。',examFocus:'解释空表尾插为何无需特殊分支。',realWorld:'按指定次序补录学生或直接在末尾登记。'}
  },`
template <class ElemType>
Status LinkList<ElemType>::InsertElem(int i, const ElemType &e) {
  if (i < 1 || i > length + 1) return RANGE_ERROR; // @guard
  Node<ElemType> *p = head; // H 也是合法前驱 // @find
  for (int count = 1; count < i; count++)
    p = p->next; // @find
  Node<ElemType> *q = new Node<ElemType>(e, p->next); // 构造时保存原后继 // @newAt
  p->next = q; // 新结点已接好后继，才可覆盖旧边 // @attach
  length++; // @length
  return SUCCESS; // @done
}

template <class ElemType>
Status LinkList<ElemType>::InsertElem(const ElemType &e) {
  Node<ElemType> *q = new Node<ElemType>(e, nullptr); // @newTail
  Node<ElemType> *p = head; // @tailWalk
  for (; p->next != nullptr; p = p->next) {} // 停在尾结点，不能走到空指针 // @tailWalk
  p->next = q; // 新结点已接好后继，才可覆盖旧边 // @attach
  length++; // @length
  return SUCCESS; // @done
}
`,[pick('op','插入方式','at',{at:'任意位置插入',tail:'表尾追加重载'}),linkValues,linkPos,linkValue],({a,i,x,op})=>{
    const t=trace(), nodes=linkHeap(a), at=op==='at';
    let p='H', q=null, length=a.length, steps=0;
    const show=(mark,note,result='—')=>t(mark,note,chainView('插入前后的链接',nodes,mark==='newTail'||mark==='guard'?null:p,q,
        mark==='attach'?{from:p,old:nodes.get(q).next}:mark==='newAt'?{from:q,pending:p}:{}),
      facts('插入游标',['i',at?i:'尾插版无 i'],['p',mark==='newTail'||mark==='guard'?'—':p],['q',q??'—'],['p->next',mark==='newTail'||mark==='guard'?'—':addr(nodes.get(p).next)],
        ['前进一步的次数',steps],['length',length],['Status',result]));
    if (at) {
      show('guard','检查 1 ≤ i ≤ '+(length+1)+'，插入允许在当前尾部之后。');
      if (i<1||i>length+1) {
        show('guard','位序越界，尚未分配新结点。','RANGE_ERROR');
        t.pin('门卫拦截');
        return t.frames;
      }
      show('find','p 从 H 开始寻找插入位置的前驱。');
      for (let count=1;count<i;count++) {
        p=nodes.get(p).next;
        steps++;
        show('find','p 沿 next 到 '+p+'。');
      }
    }
    q='Q';
    nodes.set(q,{data:x,next:at?nodes.get(p).next:null});
    show(at?'newAt':'newTail','new 申请 Q；Q.next = '+addr(nodes.get(q).next)+'，此刻还没有旧结点指向 Q。');
    t.pin('先写新结点的 next');
    if (!at) {
      show('tailWalk','p 从 H 开始测试 p->next 是否为空。');
      while (nodes.get(p).next!==null) {
        p=nodes.get(p).next;
        steps++;
        show('tailWalk','沿 next 前进到 '+p+'。');
      }
      show('tailWalk','p->next == nullptr，当前 p 就是尾部。');
      t.pin('走到旧尾');
    }
    nodes.get(p).next=q;
    show('attach',p+' 的 next 改成 Q，新结点现在可由 head 到达。');
    t.pin('前驱接到 Q');
    length++;
    show('length','新结点已经接好，length 加 1。');
    show('done','插入完成，返回 SUCCESS。','SUCCESS');
    return t.frames;
  },'任意位置可试 i = 1 和 i = length + 1。切换尾插，看 p 总共走了多少步。',{exercises:[
    choice('在 11 → 35 第 2 位插入 24，构造 q 的第二个参数应是什么？','p 指向 11，原 p->next 保存 35 的地址。','p->next','p','传 p 会把新结点接回前驱，接入后形成环。'),
    fill('长度为 3 且只保存 head，单参数尾插时 p 从 H 前进几步？','3','2','从 H 到首项还需一步。','H 到第 3 项共三条边。')
  ]});

  const linkDelete=subLink('linklist-delete','8. 按位删除 DeleteElem(i, e)','40、49',{
    diagram:'seqlist-status-guard',
    caption:'先验位序，删除时改的是前驱 next；其余数据结点原地不动。',
    problem: "删除 24 之后，如何让 11 仍能找到 35？",
    points: ["p 指向 11，q 保存 24 的地址。把 q 的后继交给 p 的 next，链变成 11 → 35。此时仍可通过 q 取出 24。",
      "取值后才释放 q，再也不能通过它读取后继。若只绕过结点却没保存地址，就无法释放那块存储。"],
    detailTitle: "首删、尾删共用哪句代码",
    intuition:{paragraphs:['先拿住要撤下的卡，再让上一张卡直接指向下一张。撤下的卡仍在手里，可以抄完学号再回收。'],
      mapping:[['上一张','p'],['撤下的卡','q'],['交给调用者的值','e']],
      boundary:'删除只接受 1 到 length。删首项时 p 停在 H，删尾项时 q->next 为空，两种情况都执行同一句绕接。'},
    formal:{paragraphs:['先验证范围，越界返回 RANGE_ERROR，e 和表均保持原状。合法时从 H 走 i−1 步，令 q = p->next，此时 q 一定有效。',
      'p->next = q->next 后只有 q 保留待删地址。通过 e = q->data 输出旧值，length 减一，再 delete q，返回 SUCCESS。找前驱最坏 O(n)，已知前驱的摘链为 O(1)。']},
    walkthrough:['对 (11, 24, 35) 删除第 2 项。走一步，p 指 11；q 记住 24。让 11 指 35，24 暂时离开主链。','e 取到 24，长度从 3 减到 2，释放 24 所在结点。若原表只有 24，则 H 直接改指 nullptr，长度变 0。'],
    codeGuide:{vars:[['p','被改写 next 的前驱'],['q','暂时持有待释放结点'],['e','输出引用，释放后仍保存值']],
      decisions:'删除完成前必须读完 q->next 和 q->data。delete q 后局部指针悬空，不能继续解引用。'},
    summary:{core:'保存、绕接、取值、减长、释放。',relation:'与插入共用找前驱的循环，合法上限少一位。',whenToUse:'按位移除并取回元素。',whenNot:'只想读取时用 GetElem。',pitfalls:'漏存 q 会泄漏，提前释放会造成悬空读取。',examFocus:'画出删唯一项前后的 H 和 e。',realWorld:'撤销第 i 项报名并返回被撤销的学号。'}
  },`
template <class ElemType>
Status LinkList<ElemType>::DeleteElem(int i, ElemType &e) {
  if (i < 1 || i > length) return RANGE_ERROR; // @guard
  Node<ElemType> *p = head; // 从 H 找前驱 // @find
  for (int count = 1; count < i; count++)
    p = p->next; // @find
  Node<ElemType> *q = p->next; // 保存待释放地址 // @save
  p->next = q->next; // 先保住后继 // @detach
  e = q->data; // 在释放前读完旧值 // @output
  length--; // @length
  delete q; // @free
  return SUCCESS; // @done
}
`,[linkValues,linkPos],({a,i})=>{
    const t=trace(), nodes=linkHeap(a);
    let p='H', q=null, length=a.length, output='保持原值';
    const show=(mark,note,result='—')=>t(mark,note,chainView('删除前后的链接',nodes,mark==='guard'?null:p,q,
        mark==='detach'?{from:p,old:q}:mark==='save'?{pending:p}:{},q && nodes.has(q) && mark!=='save'?[q]:[]),
      facts('删除游标',['i',i],['p',mark==='guard'?'—':p],['q',q&&!nodes.has(q)?'悬空':q??'—'],['length',length],['调用者 e',output],['Status',result]));
    show('guard','删除的合法位序为 1 到 '+length+'，空表没有可删元素。');
    if (i<1||i>length) {
      show('guard','位序越界，直接返回 RANGE_ERROR。','RANGE_ERROR');
      t.pin('门卫拦截');
      return t.frames;
    }
    show('find','从哨兵 H 起步寻找前驱。');
    for (let count=1;count<i;count++) {
      p=nodes.get(p).next;
      show('find','p 走到 '+p+'。');
    }
    q=nodes.get(p).next;
    show('save','把待删地址 '+q+' 保存到局部指针 q。');
    nodes.get(p).next=nodes.get(q).next;
    show('detach','把 '+p+' 的 next 改为 '+addr(nodes.get(p).next)+'；q 仍在堆上。');
    t.pin('前驱跳过待删结点');
    output=nodes.get(q).data;
    show('output','通过引用 e 把待删值 '+output+' 交给调用者。');
    length--;
    show('length','数据项少了一件，length 减 1。');
    nodes.delete(q);
    show('free','delete q 释放 '+q+'，局部 q 现在悬空。');
    t.pin('释放堆内存');
    show('done','返回 SUCCESS，输出变量保留刚才抄出的值。','SUCCESS');
    return t.frames;
  },'试空表、删首项、删末项，观察前驱指向和引用 e 的变化。',{exercises:[
    choice('只有一个值为 0 的结点，DeleteElem(1,e) 后会怎样？','p 留在 H，q 的后继为空，0 是正常的元素值。','SUCCESS，e = 0，H.next 为空','RANGE_ERROR，因为元素为 0','范围检查依据位序和长度。'),
    choice('为何不能绕接后立即 delete q，再执行 e = q->data？','绕接只改变可达性，释放才结束结点的生命期。','释放后不能再读取数据域','只有 next 失效，data 仍有效','两个域都属于已释放的结点。')
  ]});

  const reverse=L('reverse-list',linked,'原地逆置单链与存储密度','52–55',{
    diagram: "list-reverse",
    caption: "跟着图从旧链摘下第一位，再看它如何挂到新链最前面。",
    problem: "11 → 24 → 35 原地逆置，摘下 11 后从哪里继续？",
    points: ["先保存 24 的地址，再把 11 接到新链首。接着头插 24 得 24 → 11，最后头插 35 得 35 → 24 → 11。",
      "每个结点只改链接，数据不用搬家。用固定几个指针即可完成逆置，但每个结点仍要留出 next 的空间。"],
    detailTitle: "追踪未处理链与存储密度",
    intuition:{paragraphs:['把一叠卡片逐张从顶上取下，每次压到另一叠的最上面。先取的 11 最终在底部。'],
      mapping:[['未取的第一张','p'],['取走后剩下的第一张','next'],['已翻好的一叠的入口','head->next']],
      boundary:'摘下首项时不要释放它，稍后还要把同一个结点接回去。'},
    formal:{paragraphs:['每轮开始时，H 后面是已处理前缀的逆序，p 起的部分保持原序。每轮恰移动一个结点，n 轮后 p 为空，耗时 O(n)。只需 p 和 next 两个局部指针，辅助空间 O(1)。',
      '原地逆置不增加结点，原结点的指针开销依然存在。按课件逐结点比较，忽略对齐填充、头结点、分配器开销及顺序表空槽。'],
      formulas:[{expr:'存储密度 = 结点数据本身所占存储量 / 结点结构所占存储总量',
        purpose:'衡量每个结点中真正用来存数据的比例。',symbols:'设数据域占 d 字节，指针占 l 字节。顺序表每项占 d，单链表每项占 d+l。',
        why:'顺序表靠相邻位置表达次序，密度为 d/d。单链表每项多一个 next，密度为 d/(d+l)。固定 l 时，d 越小，指针占比越大。',
        example:'取 int 为 4 字节、64 位指针为 8 字节。顺序表 4/4 = 1，单链表 4/(4+8) = 1/3 ≈ 33.3%。数据改为 24 字节后，24/32 = 75%。实际结构体大小还可能因对齐而增加。'}],
      table:{headers:['比较条件','顺序表','单链表'],rows:[
        ['逐项存储密度','1','d/(d+l) < 1'],['按位访问','随机存取 O(1)','顺链最坏 O(n)'],
        ['中间插删','已知下标仍可能搬移 O(n) 项','已知前驱改链 O(1)，按位找前驱最坏 O(n)'],
        ['容量','连续空间，满后扩容需另分配并搬移','按需申请单个结点'],
        ['适用场景','规模稳定，常按位读取','规模多变，常在已知前驱后插删']]}},
    walkthrough:['① p 记住 11，清空 H.next，复用 H 建空的新链。','② 保存 next 指向 24，防止改写 11.next 后丢掉 24 → 35。',
      '③ 令 11.next 指向原新链首 nullptr，再令 H.next 指向 11。p 回到 next 所记的 24。','④ 重复头插，先得 24 → 11，再得 35 → 24 → 11。p 为空时结束，三个地址都没有变。'],
    codeGuide:{vars:[['p->next','当前结点的指针域，即将改写'],['next','局部变量，暂存旧后继']],
      decisions:'先让 p 接到已逆置部分，再更新 H 的 next。若先把 H.next 设为 p，再用它给 p->next 赋值，会形成自环。'},
    summary:{core:'逐个摘头、逐个头插，原地逆置。',relation:'逆置复用了插入时先保后继的原则。',whenToUse:'已有单链表需要反向重排。',whenNot:'只需偶尔倒序输出且需保留原链时，避免直接改链。',pitfalls:'按值查找无序顺序表也可能要 O(n)，随机存取说的是按位。',examFocus:'跟踪两条链的入口，计算密度时写明是否计填充。',realWorld:'将按时间从新到旧串联的记录改为从旧到新。'}
  },`
struct Node { int data; Node* next; };
void reverse(Node* head) {
  Node* p=head->next; // 先记住原表入口 // @start
  head->next=nullptr; // 复用头结点，建立空的新链 // @empty
  while(p){ // @loop
    Node* next=p->next; // 保护剩余链 // @save
    p->next=head->next; // 接住已逆置部分 // @join
    head->next=p; // 头插完成 // @front
    p=next; // 回到未处理部分 // @advance
  }
} // @done
`,[list('a','原链','11, 24, 35'),int('data','数据字节',4,1,32),int('link','指针字节',8,1,32)],({a,data,link})=>{
    const t=trace(), heap=linkHeap(a);
    let p=heap.get('H').next;
    const show=(mark,note,next,changed)=> {
      const items=[...heap.keys()].map(id=>({
        id,addr:id,data:id==='H'?'头结点':heap.get(id).data,nextLabel:addr(heap.get(id).next),
        pointers:[id==='H'?'head':'',p===id?'p':'',next===id?'next':''].filter(Boolean),active:p===id
      }));
      const links=items.map(({id})=>({from:id,to:heap.get(id).next??'tail',style:id===changed?'new':'solid'}));
      t(mark,note,D.nodes('地址固定，沿箭头读出两段链',items,{links}),
        facts('三个入口',['head->next',addr(heap.get('H').next)],['p',addr(p)],['next',next===undefined?'—':addr(next)]));
    };
    show('start','p 保存原首项，H 暂时仍连着原表。');
    heap.get('H').next=null; show('empty','H 后已为空，未处理部分由 p 保管。',undefined,'H');
    while(p){
      show('loop','准备摘下 '+heap.get(p).data+'。');
      if(p==='p1') t.ask(choice('拆下 p 之前为什么要先保存 p->next？','下一句会把 p 的指针域改作连接新链。','保留剩余原链的入口','为了重新申请 p','原结点可直接重用。'));
      const next=heap.get(p).next;
      show('save','next 保存 '+addr(next)+'，可以改写当前结点了。',next);
      heap.get(p).next=heap.get('H').next;
      show('join','p 的 next 接到已逆置部分，局部变量 next 仍保管剩余链。',next,p);
      heap.get('H').next=p;
      show('front','H 改指 '+p+'，它成为新的首项。',next,'H');
      p=next; show('advance',p?'p 回到原链下一项。':'p 为空，未处理部分已用完。');
    }
    const total=data+link;
    t('done','逆置完成。调整数据字节数，比较固定指针开销的影响。',chainView('按逆置后的顺序排列',heap),
      D.compare('相同数据的两种表示',
        {title:'顺序表',badge:'密度 100%',panels:[facts('每项 '+data+' 字节',['按位','O(1)'],['中间插删','搬移最坏 O(n)'],['扩容','另找连续空间并搬移'],['适合','规模稳定、按位读多'])]},
        {title:'单链表',badge:'密度 '+(100*data/total).toFixed(1)+'%',panels:[facts('每项 '+total+' 字节',['按位','最坏 O(n)'],['已知前驱插删','O(1)'],['扩容','按需申请结点'],['适合','规模多变、局部插删多'])]},
        '忽略填充，顺序表 '+data+'/'+data+' = 1，单链表 '+data+'/('+data+'+'+link+')。'));
    return t.frames;
  },'',{exercises:[choice('名单大小稳定，常按随机位序读取，很少插删，选哪种？','顺序表能直接计算地址，且每项无 next 开销。','顺序表','单链表','链表需从入口逐项走到指定位置。'),
    fill('数据 8 字节、指针 8 字节，忽略填充，单链表密度为百分之几？只填数字。','50','100','分母必须计入 next。','8 / (8+8) = 50%。')]});

  const circular=L('circular-list',linked,'单循环链与带头结点的遍历','56–57',{
    diagram: "circular-ring-list",
    caption: "沿图中的箭头绕一圈，看看队尾把你送回了哪一个结点。",
    problem: "环里有两个 8，读到第二个 8 就该停吗？",
    points: ["从 H 的下一项开始，依次读 8 → 4 → 8。下一步回到 H，才结束这一圈。用数据值判断会把不同结点混在一起。",
      "带头结点的环比较地址。尾结点的 next 指回 H，若继续等 nullptr，非空环就会一直绕下去。"],
    detailTitle: "换成没有头结点的环",
    intuition:{paragraphs:['把单程线路的终点接回总站 H。末站知道总站在哪里，但没记录上一站。'],
      mapping:[['总站','头结点 head，不输出'],['末站的下一站','rear->next 即 head'],['首个乘客站','head->next']],
      boundary:'空环让 rear = head，头结点自指。若不设哨兵，非空时 head 本身就是首项，空表才用 nullptr。'},
    formal:{paragraphs:['带头环从首项起先判 p != head。每轮沿 next 前进一步，恰好访问 n 项，用时 O(n)，辅助空间 O(1)。写成 p != nullptr 会死循环，还会误读哨兵。'],
      formulas:[{expr:'rear->next = head，rear->next->next = head->next',
        purpose:'从唯一的尾指针找到两个入口。',symbols:'rear 指尾，head 指哨兵，等号表示地址相等。',
        why:'尾插只需把新项接在 rear 和 head 之间并更新 rear。首插、首删都已知前驱 head，空与非空切换时同步更新 rear。',
        example:'H → 8 → 4 → H，删除尾项 4 还要找到 8。单向链接无法倒走，最坏 O(n)。'}],
      table:{headers:['结构','起步','结束'],rows:[['带头','p = head->next','读前检查 p == head'],['无头非空','p = head','读后前进，再判 p == head']]}},
    walkthrough:['① H.next 指向 p1，先输出 8。','② p2 输出 4，p3 虽也存 8，地址仍不同于 H，照常输出。','③ p3.next 回到 H，第四次检查失败。空环第一次检查就失败。'],
    codeGuide:{vars:[['sentinel','是否设头结点'],['p','当前地址，不改 next']],decisions:'无头环先排除空指针，再用 do/while 保证首项能被读到。'},
    summary:{core:'用地址识别一圈。',relation:'普通链尾的空指针换成了回边。',whenToUse:'反复轮转或频繁尾插、首删。',whenNot:'频繁尾删需要快速找前驱。',pitfalls:'按值判停会被重复值误导。',examFocus:'分清空环与单项环的访问次数。',realWorld:'轮询一组可重复访问的任务。'}
  },`
struct Node { int data; Node* next; };
void walk(Node* head, bool sentinel) { // @start
  if (!head) return; // 无头空表没有首项 // @empty
  if (sentinel) {
    // 跳过哨兵，回到它时恰好读完一圈
    for (Node* p = head->next; p != head; p = p->next)
      cout << p->data << ' '; // @head
  } else {
    Node* p = head;
    do {
      cout << p->data << ' '; // @bare
      p = p->next;
    } while (p != head);
  }
} // @done
`,[list('a','环内元素','8, 4, 8'),pick('kind','结构','head',{head:'带哨兵',bare:'首项为 head'})],({a,kind})=>{
    const t=trace(),visited=[],hasHead=kind==='head';
    const ids=[...(hasHead?['H']:[]),...a.map((_,i)=>'p'+(i+1))];
    const links=ids.map((from,i)=>({from,to:ids[(i+1)%ids.length]}));
    const show=(mark,note,p)=>t(mark,note,D.nodes('沿 next 回到 head',ids.map((id,i)=>({
      id,addr:id,data:id==='H'?'哨兵':a[i-Number(hasHead)],nextLabel:links[i].to,
      active:id===p,pointers:[...(id===p?['p']:[]),...(i===ids.length-1?['rear']:[])]
    })),{links,tailLabel:ids.length?'↩ '+ids[0]:'nullptr'}),row('遍历输出',visited));
    show('start',hasHead?'从 H.next 起步。':'先判断首项是否存在。',hasHead?links[0].to:ids[0]);
    if(hasHead)t.ask(choice('若把循环条件换成 p != nullptr 呢？','尾结点指回 H，空环也自指。','无法正常停下','走完一圈就停','回到 H 时 p 仍非空。'));
    if(!ids.length)show('empty','无头空表直接返回。');
    a.forEach((v,i)=>{visited.push(v);show(kind,'输出 '+v+'，随后沿 next 前进。',ids[i+Number(hasHead)]);});
    show('done',ids.length?'p == head，停止，不再输出。':'没有数据。',ids[0]);
    return t.frames;
  },'',{exercises:[choice('只存 rear 的带头单循环链，哪项最坏仍需 O(n)？','尾删需要旧尾的前驱。','尾删','首删','rear->next 已给出首项的前驱。')]});

  const double=L('doubly-linked',linked,'双向循环链的改链','58–75',{
    diagram: "doubly-linked-arrows",
    caption: "看图里 x 伸向 p 和 q 的两根箭头，再找两位邻居回指 x 的箭头。",
    problem: "在 15 和 20 之间插入 24，为什么必须改四个指针域？",
    points: ["先让新结点的 prior 指向 15、next 指向 20。再让 15 的 next 和 20 的 prior 都指向新结点。",
      "正向应读到 15 → 24 → 20，反向也要读到 20 → 24 → 15。只改正向链接，倒着走仍会跳过 24。"],
    detailTitle: "反向检查插入和删除",
    intuition:{paragraphs:['每个座位都记着左右座号。加座时新座先记好两边，再请两边更新记录。图中的新座 x 在下面记作 q，右邻记作 p。'],
      mapping:[['左邻地址','prior'],['座位上的值','data'],['右邻地址','next']],
      boundary:'H 也参与双向连接。插到 H 前就是尾插，删除只允许选数据结点。'},
    formal:{paragraphs:['DblNode 有 prior | data | next 三域。每项多存一个指针，换来已知 p 时 O(1) 的前驱访问与局部插删。按位寻找 p 仍最坏 O(n)。'],
      formulas:[{expr:'v->next->prior == v 且 v->prior->next == v',
        purpose:'检查操作完成后两个方向是否互逆。',symbols:'v 是任一留在环中的结点，包括 H。令 L 为 p 的旧前驱，R 为旧后继。',
        why:'插入把 L ⇄ p 换成 L ⇄ q ⇄ p，两对邻接要写四个域。删除 p 只需让 L 和 R 互指，再释放 p。',
        example:'若 H ⇄ p ⇄ H 只有一项，删除后 L 和 R 同为 H，写的是 H.next 和 H.prior 两个不同的域。'}],
      table:{headers:['插入顺序','赋值','此时的效果'],rows:[
        ['①','q->prior = p->prior','保存旧左邻 L'],['②','q->next = p','新结点两端就绪'],
        ['③','p->prior->next = q','利用旧 prior 把 L.next 改到 q'],['④','p->prior = q','反向也经过 q']]}},
    walkthrough:['① 在 20 前插入 24。p 指 20，p->prior 指 15。先写 q.prior 指向 15，再写 q.next 指向 20。','② 改 15.next 后正向为 15 → 24 → 20，反向从 20 仍直达 15。最后改 20.prior 使它指向 24。','③ 若要撤销，改用 p 指向 24。先令 15.next 指向 20，再令 20.prior 指向 15。此时 24 已脱链，才可 delete p。'],
    codeGuide:{vars:[['p','插入时的右邻，删除时的目标'],['q','新分配的结点']],
      decisions:'若颠倒最后两句，p->prior 已是 q，再写 p->prior->next = q 就等于 q->next = q。原左邻仍直达 p，新结点自环。'},
    summary:{core:'插入写四域，删除接两域再释放。',relation:'多一条 prior 就能从目标找前驱。',whenToUse:'已持有结点地址且频繁移除。',whenNot:'内存紧张且只需顺序扫描。',pitfalls:'只检查正向会漏掉反向断链。',examFocus:'写出每次赋值实际改动的结点与域。',realWorld:'最近最少使用缓存中，按索引找到结点后把它移到表首。'}
  },`
struct DblNode { DblNode *prior; int data; DblNode *next; };
void insertBefore(DblNode* p, int e) {
  DblNode* q = new DblNode{nullptr, e, nullptr}; // @new
  q->prior = p->prior; // 保存左邻 // @left
  q->next = p; // @right
  p->prior->next = q; // 仍靠 p 找旧左邻 // @next
  p->prior = q; // 最后覆盖旧入口 // @prior
}
void erase(DblNode* p) {
  p->prior->next = p->next; // 正向跳过 p // @bypass
  p->next->prior = p->prior; // 反向跳过 p // @backlink
  delete p; // 两侧都已脱离 p // @free
}
// 调用前已检查位序，插入时允许 n+1
DblNode* at(DblNode* head, int i) {
  DblNode* p = head->next; // @start
  for (int count = 1; count < i; count++) p = p->next; // @walk
  return p;
}
void visitBack(DblNode* head) {
  for (DblNode* p = head->prior; p != head; p = p->prior)
    cout << p->data << ' '; // @back
}
void clear(DblNode* head) {
  while (head->next != head) erase(head->next); // @clear
}
int get(DblNode* p) { return p->data; } // @read
void set(DblNode* p, int e) { p->data = e; } // @set
`,[list('a','结点值','9, 15, 20'),position,value,
    pick('op','操作','insert',{insert:'插入',erase:'删除',get:'按位置取值',set:'修改指定位置',read:'反向遍历',clear:'清空'})],({a,i,x,op})=>{
    const byPos=op!=='read'&&op!=='clear';
    if(byPos)check(i>=1&&i<=a.length+Number(op==='insert'),'位置超过该操作的范围。');
    const t=trace(),nodes=linkHeap(a,true),result=[];
    let p=nodes.get('H')[op==='read'?'prior':'next'];
    const show=(mark,note,focus=p)=>t(mark,note,linkMemory('高亮当前读写的结点',nodes,focus,true),
      facts('游标',['p',addr(p)],['q',nodes.has('Q')?'Q':'—']),row('读取结果',result));
    function erase(){
      const {prior:left,next:right}=nodes.get(p);
      nodes.get(left).next=right;
      show('bypass',left+'.next = '+right+'，反向仍经过 '+p+'。',left);
      nodes.get(right).prior=left;
      show('backlink',right+'.prior = '+left+'，两边都绕过 '+p+'。',right);
      nodes.delete(p);
      show('free','释放 '+p+'，p 已悬空，不再解引用。',right);
    }
    if(byPos){
      show('start','从 H.next 定位第 '+i+' 个位置。');
      for(let k=1;k<i;k++){p=nodes.get(p).next;show('walk','p 移到 '+p+'。');}
    }
    if(op==='insert'){
      const left=nodes.get(p).prior,q={data:x,prior:null,next:null};
      nodes.set('Q',q);
      show('new','在 '+p+' 前申请 Q，旧左邻为 '+left+'。','Q');
      q.prior=left;show('left','① Q.prior = '+left+'，记住旧左邻。','Q');
      q.next=p;show('right','② Q.next = '+p+'，邻居还没有指向 Q。','Q');
      t.ask(choice('若先写 p->prior = q，再写 p->prior->next = q，会怎样？','第二句会沿更新后的 prior 找到 Q 自己。','Q.next 指向 Q','旧左邻的 next 指向 Q','p->prior 已不再指旧左邻。'));
      nodes.get(left).next='Q';show('next','③ '+left+'.next = Q，正向已接通。',left);
      nodes.get(p).prior='Q';show('prior','④ '+p+'.prior = Q，反向也经过 Q。');
    }
    if(op==='erase')erase();
    if(op==='clear'){
      while(p!=='H'){show('clear','删除当前首项。');erase();p=nodes.get('H').next;}
      show('clear','H 双向自指，清空结束。');
    }
    if(op==='get'){result.push(nodes.get(p).data);show('read','读取 p 的数据。');}
    if(op==='set'){nodes.get(p).data=x;show('set','仅改 data。');}
    if(op==='read'){
      while(p!=='H'){result.push(nodes.get(p).data);show('back','输出后沿 prior 前进。');p=nodes.get(p).prior;}
      show('back','回到 H，反向遍历结束。');
    }
    return t.frames;
  },'',{exercises:[choice('删 p 时只执行 p->prior->next = p->next 就释放，哪里留下悬空指针？','右邻还向左指着被释放的 p。','原后继的 prior','原前驱的 next','该域已改指后继。')]});

  // 新增双向循环链表类小节
  const subDbl=(id,title,pages,principle,code,fields,run,hint,extra)=>
    Object.assign(L(id,linked,title,pages,principle,code,fields,run,hint,extra),{
      subgroup:'DblLinkList 双向循环链表类定义与全套实现'
    });

  const dblClass=subDbl('dbllist-class-def','1. DblNode 结点与 DblLinkList 类模板定义','59–64',{
    diagram:'doubly-linked-arrows',
    caption:'每个结点可向前和向后走，沿任一个方向都能绕回哨兵 H。',
    problem: "双向环中，怎样从 H 一步找到 35？",
    points: ["H 的 next 指向首项 11，prior 指向尾项 35。沿 next 经过 11、24、35 后又回到 H。",
      "每个结点都记住前后两个邻居。H 也在环中，但不计入 length，因此三项数据要用四个结点。"],
    detailTitle: "检查空环与非空环的两个入口",
    intuition:{paragraphs:['从环上的固定座位 H 看，右边是第一人，左边就是最后一人。整张表只要记住 H 和人数。'],
      mapping:[['一个座位','DblNode 的 prior、data、next'],['固定座位','head 指向的哨兵'],['人数','length']],
      boundary:'刚构造出的独立结点允许两指针为空。成为完整空表后，H 的两个域都必须指向 H。'},
    formal:{paragraphs:['第 59–64 页把结点和表分开定义。protected 成员维护结构，公开接口分为生命期、查询、修改和复制。第 64 页重复的 GetElem 只声明一次，LocateElem 声明和定义统一加 const。'],
      formulas:[{expr:'结点总数 = length + 1',purpose:'区分存储数量和逻辑长度。',symbols:'length 只数数据项，额外的 1 是 H。',
        why:'H 不存有效元素，但也有 prior 和 next，所以首尾的邻接关系与内部结点一样。每个结点比单链多一个指针。',
        example:'11、24、35 共用 4 个结点，H.next 指 11，H.prior 指 35，取两端各 O(1)。'}]},
    walkthrough:['① 看对象的 head，沿地址找到 H。','② 从 H.next 顺行到末项，检查末项的 next 是否回到 H。','③ 从 H.prior 逆行，核对顺序为 35、24、11。空表两次起步都在 H。'],
    codeGuide:{vars:[['DblNode','存一个元素及两侧地址'],['DblLinkList','管理整环的所有权与长度']],
      decisions:'把 head 和 length 放在 protected 内，让外部通过成员操作同步维护指针和计数。'},
    summary:{core:'表管入口与长度，结点管双向邻接。',relation:'在单链结点上增加 prior 并封环。',whenToUse:'常取两端或反向访问。',whenNot:'需要按位随机存取时仍需逐项定位。',pitfalls:'不要把 H 的 data 当成第 1 项。',examFocus:'画出空环和单项环各指针域。',realWorld:'双端队列可用一个哨兵管理首尾。'}
  },linkStatusCode+`
template <class ElemType>
struct DblNode {
  // 结点只记录局部邻接，整环由表对象维护
  ElemType data; // @node
  DblNode<ElemType> *prior; // @node
  DblNode<ElemType> *next; // @node

  DblNode();
  DblNode(ElemType e, DblNode<ElemType> *priorlink = nullptr,
          DblNode<ElemType> *nextlink = nullptr);
};

template <class ElemType>
DblNode<ElemType>::DblNode() : prior(nullptr), next(nullptr) {} // @node

template <class ElemType>
DblNode<ElemType>::DblNode(ElemType e, DblNode<ElemType> *priorlink,
                          DblNode<ElemType> *nextlink)
    : data(e), prior(priorlink), next(nextlink) {} // @node

template <class ElemType>
class DblLinkList {
protected:
  DblNode<ElemType> *head; // @fields
  int length; // 不计哨兵 // @fields
public:
  DblLinkList(); // @life
  DblLinkList(ElemType v[], int n); // @life
  virtual ~DblLinkList(); // @life
  int GetLength() const; // @query
  bool IsEmpty() const; // @query
  void Clear(); // @edit
  void Traverse(void (*Visit)(const ElemType &)) const; // @query
  int LocateElem(const ElemType &e) const; // @query
  Status GetElem(int i, ElemType &e) const; // @query
  Status SetElem(int i, const ElemType &e); // @edit
  Status DeleteElem(int i, ElemType &e); // @edit
  Status InsertElem(int i, const ElemType &e); // @edit
  Status InsertElem(const ElemType &e); // @edit
  DblLinkList(const DblLinkList<ElemType> &la); // @copy
  DblLinkList<ElemType> &operator=(const DblLinkList<ElemType> &la); // @copy
};
`,[linkValues],({a})=>linkClassDemo(a,true),'顺着表里的 next 绕一圈，再用 prior 倒着走一遍。空环也可以试。',{exercises:[fill('含 3 个数据项的带头双向环，共有几个结点指针域？只计各结点的 prior、next。','8','6','H 也有两个指针域。','(3+1) × 2 = 8。')]});

  const dblCtor=subDbl('dbllist-ctor-dtor','2. 构造、析构与清空：DblLinkList / ~DblLinkList / Clear','60–61、65–68',{
    diagram:'doubly-linked-arrows',
    caption:'空环时 H 的两根箭头都指 H。增删完一项后，两边仍各自成环。',
    problem: "依次接入 11、24、35 后，还缺哪两条连接才能封环？",
    points: ["尾指针停在 35。把它的 next 指回 H，再让 H 的 prior 指向 35，正反两个方向就都能绕回起点。",
      "空表时尾指针仍在 H，同样两步得到自环。清空后要恢复这个状态，析构才会连 H 一起释放。"],
    detailTitle: "从尾接到封环，再到清空",
    intuition:{paragraphs:['从 H 起依次排好座位，p 始终跟着队尾。排完才把末座和 H 接成环。散场时可以保留入口，也可以连入口一起撤走。'],
      mapping:[['当前末座','p'],['保留入口','Clear()'],['撤走入口','析构中的 delete head']],
      boundary:'数组要求 n ≥ 0 且至少有 n 项。n = 0 时循环跳过，p 仍指 H，封环两句恰好恢复空环。'},
    formal:{paragraphs:['无参构造先分配哨兵，再令 head->prior = head->next = head。第 66 页的数组构造在循环中只接相邻两项，末尾一次封环。'],
      formulas:[{expr:'建表 n 次尾接，清空 n 次首删，分别为 O(n)',purpose:'解释为何没有嵌套查找。',symbols:'n 为数据项数，p 初始指 H。',
        why:'每次借助 p 接到尾部，删第 1 项也无需扫描。Clear 复用 DeleteElem，tmpElem 需要能默认构造并接收被删值。',
        example:'建两项时 p 从 H 到 11 再到 24，最后 H.prior 指 24，24.next 指 H。'}]},
    walkthrough:['① 默认结点构造只置空指针，空表构造再让 H 双向自指。','② 数组版每轮让新项的 prior 指旧尾，旧尾的 next 指新项，p 前移。循环后登记长度并封环。','③ Clear 反复删首项，末项删除后只剩自指的 H。析构调用 Clear 后才释放 H。'],
    codeGuide:{vars:[['p','已接入部分的末结点'],['tmpElem','接收首删带出的数据']],
      decisions:'数组构造期间暂不遍历未封闭的链。Clear 留下哨兵，使下一次尾插仍可读取 head->prior。'},
    summary:{core:'先建链再封环，先清项再释头。',relation:'Clear 复用 DeleteElem 的双向改链。',whenToUse:'复用对象时调用 Clear。',whenNot:'对象仍要使用时不能释放哨兵。',pitfalls:'删除唯一项也要恢复 H.prior。',examFocus:'手推 n = 0 的两条封环语句。',realWorld:'下一轮任务开始前重用已经清空的队列。'}
  },`
template <class ElemType>
DblLinkList<ElemType>::DblLinkList() {
  head = new DblNode<ElemType>; // @head
  // 空表也必须能沿任一方向回到哨兵
  head->prior = head->next = head; // @close
  length = 0; // @zero
}

template <class ElemType>
DblLinkList<ElemType>::DblLinkList(ElemType v[], int n) {
  DblNode<ElemType> *p = head = new DblNode<ElemType>; // @tail
  for (int i = 0; i < n; i++) {
    // 新项回指旧尾，暂不封环
    p->next = new DblNode<ElemType>(v[i], p); // @append
    p = p->next; // @advance
  }
  length = n; // @length
  head->prior = p; // n 为 0 时 p 仍为 head // @seal
  p->next = head; // @sealNext
}

template <class ElemType>
DblLinkList<ElemType>::~DblLinkList() {
  Clear(); // @dtor
  delete head; // Clear 保留了头结点 // @freeHead
}

template <class ElemType>
void DblLinkList<ElemType>::Clear() {
  ElemType tmpElem{};
  while (length > 0) // @clear
    DeleteElem(1, tmpElem); // @remove
}
`,[pick('op','生命期操作','array',{
    empty:'空环构造',array:'数组尾插成环',clear:'Clear 逐删首项',destroy:'析构释头'
  }),linkValues],({a,op})=>{
    const t=trace(), build=op==='empty'||op==='array', nodes=linkHeap(build?[]:a,true);
    let length=build?'尚未登记':a.length, p=null, tmp='—';
    const show=(mark,note,focus=p)=>t(mark,note,linkMemory('堆结点与双向指针域',nodes,focus,true),
      facts('控制块与局部变量',['head',nodes.has('H')?'H':'对象已销毁'],['length',length],['p',addr(p)],['tmpElem',tmp]));
    if (build) {
      const head=nodes.get('H');
      head.prior=head.next=null;
      if (op==='empty') {
        show('head','默认结点构造把两个指针置空。','H');
        head.prior=head.next='H';
        show('close','H.next 和 H.prior 都指 H，空环成形。','H');
        length=0;
        show('zero','空环里没有数据项，length = 0。','H');
        return t.frames;
      }
      p='H';
      show('tail','p 和 head 同时指向新分配的 H。');
      a.forEach((data,i)=>{
        const q='p'+(i+1);
        nodes.set(q,{data,prior:p,next:null});
        nodes.get(p).next=q;
        show('append','旧尾 next 接到 '+q+'，新结点回指 '+p+'，next 暂为空。',q);
        p=q;
        show('advance','临时尾指针 p 移到 '+p+'。');
      });
      length=a.length;
      show('length','循环结束，登记 length = '+length+'。');
      head.prior=p;
      show('seal','H.prior 指向 '+p+'，还差最后一条正向链接。','H');
      nodes.get(p).next='H';
      show('sealNext',p+'.next 指向 H，双向封环完成。');
      t.pin('完成封环');
      return t.frames;
    }
    if (op==='destroy') show('dtor','析构先调用 Clear，暂留 H。','H');
    show('clear','测试 length > 0，成立就删当前第 1 项。','H');
    t.pin('反复删除首项');
    while (length>0) {
      const first=nodes.get('H').next, {data,next}=nodes.get(first);
      show('remove','DeleteElem(1, tmpElem) 找到首结点 '+first+'。',first);
      nodes.get('H').next=next;
      nodes.get(next).prior='H';
      nodes.delete(first);
      length--;
      tmp=data;
      show('remove','H 与后继 '+next+' 在两个方向重新接好，释放 '+first+'，tmpElem 收到 '+tmp+'。',next);
    }
    show('clear','length 为 0，H 的 prior 和 next 又都指向 H。','H');
    t.pin('恢复空环');
    if (op==='destroy') {
      nodes.delete('H');
      length='对象已销毁';
      show('freeHead','delete head 释放剩下的头结点 H。');
      t.pin('释放哨兵');
    }
    return t.frames;
  },'试只放一个数据项，观察删除它之后 H 如何在两个方向都回到自己。',{exercises:[choice('空数组构造，循环后的 p 指向哪里？','p 初值为 head，循环执行零次。','H','nullptr','刚申请的 H 存在，只是它的域尚待封环。')]});

  const dblCopy=subDbl('dbllist-copy-assign','3. 深拷贝构造与赋值运算符 operator=','64',{
    diagram:'seqlist-deep-copy',
    caption:'A.H 与 B.H 分别主持自己的环，复制后的指针不会跨到另一张表。',
    problem: "从 A 环复制到 B 环，源指针走到哪里应停止？",
    points: ["从 A.H 的后继开始，读 11、24、35，分别在 B 环尾部建立新结点。下一步回到 A.H，复制结束。",
      "停止条件必须和源环的头结点比较。若等 B.H 或 nullptr，沿源环走永远遇不到它们。"],
    detailTitle: "赋值时哪个头结点可以复用",
    intuition:{paragraphs:['照原座次另排一桌。只照抄名字，新桌上每个人都要记录新桌的邻座。'],
      mapping:[['原桌入口','la.head'],['新桌入口','this->head'],['照顺序排座','InsertElem(p->data)']],
      boundary:'拷贝构造新建哨兵，普通赋值保留目标原哨兵。自赋值时源环就是目标环，不能先清空。'},
    formal:{paragraphs:['第 64 页给出声明。下面按接口补全实现，目标表的 prior 和 next 都只能指向本环。浅拷贝共享结点，一边释放后另一边会悬空。'],
      formulas:[{expr:'拷贝构造 O(n)，普通赋值 O(m+n)',purpose:'区分新建和覆盖的代价。',symbols:'n 是源长度，m 是赋值前目标长度。',
        why:'每次用目标 head->prior 尾插为 O(1)，共分配 n 个数据结点。普通赋值还需清除 m 项。自赋值只比较地址。',
        example:'lb 原有 7、8，la 有 11、24、35。执行 lb = la 时删除 2 项再建 3 项。'}]},
    walkthrough:['① 先比较 &la 与 this，若相同，直接返回自身。','② 普通赋值清掉 B.H 后的旧项，让 p 从 A.H.next 起步。','③ 逐项在 B 环尾插，p 回 A.H 即停。源为空时目标留下空环。'],
    codeGuide:{vars:[['p','只遍历源表'],['*this','赋值完成的左侧对象']],
      decisions:'源环走不到 B.H，终止条件必须用 la.head。返回左侧引用支持连续赋值。'},
    summary:{core:'复制数据，独立建环。',relation:'复用空表构造、Clear 和常数时间追加。',whenToUse:'副本要独立修改。',whenNot:'只读参数可传常量引用。',pitfalls:'自赋值先清空会同时清掉源。',examFocus:'标出两个哨兵与各链尾的回边。',realWorld:'保存可独立编辑的播放列表副本。'}
  },`
template <class ElemType>
DblLinkList<ElemType>::DblLinkList(const DblLinkList<ElemType> &la) : DblLinkList() { // @copyHead
  for (DblNode<ElemType> *p = la.head->next; p != la.head; p = p->next) { // @copyScan
    InsertElem(p->data); // 仅复制值，由目标环建立链接 // @copyNode
  }
}

template <class ElemType>
DblLinkList<ElemType> &DblLinkList<ElemType>::operator=(const DblLinkList<ElemType> &la) {
  // 自赋值时清空目标也会清空源
  if (&la != this) { // @guard
    Clear(); // @copyClear
    for (DblNode<ElemType> *p = la.head->next; p != la.head; p = p->next) { // @copyScan
      InsertElem(p->data); // @assignNode
    }
  }
  return *this; // @returnThis
}
`,[pick('op','复制方式','copy',{copy:'深拷贝构造',assign:'普通赋值',self:'自赋值拦截'}),
    linkValues,list('b','赋值前 lb 的元素','7, 8')],args=>linkCopyDemo(args,true),
  '对照两张表的 prior 与 next。普通赋值完成后，B.H 还是左表原来的哨兵地址。',{exercises:[choice('lb = la 后，lb 的末项 next 应指向哪里？','目标环独立闭合，不能跨表。','lb.head','la.head','这样遍历会进入源环。')]});

  const dblQuery=subDbl('dbllist-query-traverse','4. 状态、遍历与定位：GetLength / IsEmpty / Traverse / LocateElem','63、69–70',{
    diagram:'doubly-linked-arrows',
    caption:'头结点就是环形跑道的起终点。到 H 时停止，始终跳过哨兵的 data。',
    problem: "同一圈 11 → 24 → 35，遍历和查找 24 各访问几次？",
    points: ["遍历处理三项，回到 H 停止。查找在第二次比较时就命中，返回位序 2，后面的 35 无须再读。",
      "两者都从 H 的后继起步。查询长度直接读 length，不必为了计数再走一整圈。"],
    detailTitle: "对照完整遍历与提前结束",
    intuition:{paragraphs:['人数可以直接读，找人则要依次核对。遍历让每个人都接受一次访问，定位在第一次命中时停止。'],
      mapping:[['人数','length'],['逐项处理','(*Visit)(p->data)'],['当前编号','count']],
      boundary:'H 不参加比较。空环起点已是 H，遍历不调用 Visit，定位立即返回 0。'},
    formal:{paragraphs:['GetLength 和 IsEmpty 都直接读取维护好的 length，耗时 O(1)。Traverse 顺行一圈，耗时 O(n) 加回调开销，游标占 O(1) 空间。'],
      formulas:[{expr:'定位成功返回 count ∈ [1,n]，失败返回 0',purpose:'把首个匹配位序与失败区分开。',symbols:'count 从 1 开始，与 p 同步前进。',
        why:'每跳过一项都已确认它不匹配。循环停在数据结点时它必为首个匹配；停在 H 时已查完 n 项，最坏 O(n)。',
        example:'11、24、24 中查 24 返回 2，查 35 时绕回 H，返回 0。'}]},
    walkthrough:['① 令 p 指首项 11，count = 1。','② 查 24 时第一项不匹配，count 增至 2，p 到 24，返回 2。','③ 若改为遍历，访问第二项后仍要继续，直到 p == head。'],
    codeGuide:{vars:[['Visit','由调用者提供的访问函数指针'],['count','当前数据项位序']],
      decisions:'把 p != head 放到 && 左侧，短路求值保证不会读取 H.data。'},
    summary:{core:'状态读长度，遍历走全环，定位遇首个匹配即停。',relation:'单链的空指针终点改成哨兵地址。',whenToUse:'顺序处理或定位首个目标。',whenNot:'要找全部重复项时不能命中即停。',pitfalls:'失配回到 H 后不能返回 count。',examFocus:'推空环回调次数与定位返回值。',realWorld:'遍历任务列表时传入不同的显示函数。'}
  },`
template <class ElemType>
int DblLinkList<ElemType>::GetLength() const { return length; } // @length

template <class ElemType>
bool DblLinkList<ElemType>::IsEmpty() const { return length == 0; } // @empty

template <class ElemType>
void DblLinkList<ElemType>::Traverse(void (*Visit)(const ElemType &)) const {
  for (DblNode<ElemType> *p = head->next; p != head; p = p->next) // @scan
    (*Visit)(p->data); // 把具体处理交给调用者 // @visit
}

void DblWrite(const int &e) { cout << e << ' '; } // @visit

template <class ElemType>
int DblLinkList<ElemType>::LocateElem(const ElemType &e) const {
  DblNode<ElemType> *p = head->next; // @locateStart
  int count = 1; // @locateStart
  // 先排除哨兵，才能读取数据域
  while (p != head && p->data != e) { // @compare
    count++; // @count
    p = p->next; // @locateNext
  }
  if (p != head) return count; // @found
  return 0; // @miss
}
`,[pick('op','成员操作','write',{
    length:'GetLength 求长度',empty:'IsEmpty 判空',write:'Traverse 遍历',locate:'LocateElem 定位'
  }),linkValues,linkValue],args=>linkQueryDemo(args,true),
  '定位可试首项、重复项和不存在的值。空环时核对 p 第一次在哪里停。',{exercises:[fill('11、24、24 中 LocateElem(24) 返回几？','2','3','第一个 24 已让循环停止。','跳过 11 后 count 从 1 变为 2。')]});

  const dblGetSet=subDbl('dbllist-get-set','5. 按位取值与修改：GetElem / SetElem','64、71–72',{
    diagram:'seqlist-status-guard',
    caption:'先守住合法位序，再从 head->next 走到数据项，避免绕回哨兵。',
    problem: "从首项 11 出发取第 2 项，要走一步还是两步？",
    points: ["起点已经是第 1 项，沿 next 走一次就到 24。GetElem 读出 24，SetElem 在相同位置改写 data。",
      "本段代码固定从首项向后走，即使有 prior 也不会自动从较近的一端出发。定位最坏仍为 O(n)。"],
    detailTitle: "追踪位序和指针偏移",
    intuition:{paragraphs:['沿座号找第 i 人，读出名字或换掉名牌。数过最后一人会回到主持席 H。'],
      mapping:[['座号','位序 i'],['当前座位','p'],['带走或写入的值','引用参数 e']],
      boundary:'只有 1 ≤ i ≤ length 可访问。空环没有合法位序，失败时不写输出也不改结点。'},
    formal:{paragraphs:['第 71–72 页都从首项顺行，虽然有 prior，也没有从尾部倒数。合法访问 O(i)，最坏 O(n)，额外空间 O(1)。'],
      formulas:[{expr:'沿 next 前进次数 = i−1',purpose:'确定循环界限。',symbols:'count 是 p 当前对应的位序，初值 1。',
        why:'p 初始已在第 1 项，count < i 才需要前进。若多走一步，取末项时就会读到 H。',
        example:'取第 3 项只走两次，11 → 24 → 35。'}],
      table:{headers:['接口','数据流','成功','越界'],rows:[['GetElem','e = p->data','ENTRY_FOUND','NOT_PRESENT'],['SetElem','p->data = e','SUCCESS','RANGE_ERROR']]}},
    walkthrough:['① 对 11、24、35 访问 i = 2，检查通过后前进一步。','② GetElem 将 24 写回 e。SetElem 若传 90，则第 2 项变成 90，地址和链接保持。','③ 换成 i = 4，两者都在遍历前返回各自的失败码。'],
    codeGuide:{vars:[['ElemType &e','取值输出参数'],['const ElemType &e','修改时只读的输入参数']],
      decisions:'先验范围再走链；取值后检查状态码才能判断 e 是否得到新值。'},
    summary:{core:'同样的定位过程，赋值方向相反。',relation:'链表按位访问要逐项走。',whenToUse:'读取或替换已有项。',whenNot:'增加新项应调用插入。',pitfalls:'越界返回码不同。',examFocus:'写出循环次数与两个引用的方向。',realWorld:'按显示序号修正一条记录的内容。'}
  },`
template <class ElemType>
Status DblLinkList<ElemType>::GetElem(int i, ElemType &e) const {
  DblNode<ElemType> *p = head->next; // @getNext
  if (i < 1 || i > length) return NOT_PRESENT; // @getGuard
  for (int count = 1; count < i; count++)
    p = p->next; // @getNext
  e = p->data; // 通过引用带回值，失败时不写 e // @getValue
  return ENTRY_FOUND; // @getDone
}

template <class ElemType>
Status DblLinkList<ElemType>::SetElem(int i, const ElemType &e) {
  DblNode<ElemType> *p = head->next; // @setNext
  if (i < 1 || i > length) return RANGE_ERROR; // @setGuard
  for (int count = 1; count < i; count++)
    p = p->next; // @setNext
  p->data = e; // 替换数据，保留双向链接 // @setValue
  return SUCCESS; // @setDone
}
`,[pick('op','按位操作','get',{get:'GetElem 取值',set:'SetElem 修改'}),linkValues,linkPos,linkValue],
  args=>linkGetSetDemo(args,true),'用相同的越界 i 分别取值和修改，对照返回码。',{exercises:[choice('长度为 3，GetElem(4,e) 的结果是什么？','第 4 个位置是 H，取值越界。','NOT_PRESENT，e 不变','RANGE_ERROR，e 不变','RANGE_ERROR 是此处 SetElem 的越界码。')]});

  const dblEdit=subDbl('dbllist-insert-delete','6. 插入、表尾 O(1) 追加与删除：InsertElem / DeleteElem','64、73–75',{
    diagram:'doubly-linked-arrows',
    caption:'插入共填写四个指针域，删除改邻居的两个域，最后都要恢复双向闭环。',
    problem: "为什么双向环能直接在 35 后面追加，却还要走到第 2 位才能按位操作？",
    points: ["尾项可以通过 H 的 prior 直接取得。在 H 前接入新结点即可追加。按位插入时则要先找到原第 2 项 24，在它前面接入。",
      "删除时让左右邻居互相指回，再取值并释放目标。已知位置时改链是 O(1)，按位寻找最坏为 O(n)。"],
    detailTitle: "对照按位插入、尾插和删除",
    intuition:{paragraphs:['按号加座要先找到右邻。若已知加在最后，右邻一定是 H，左邻就在 H.prior。撤座时从座位本身便能找到两侧。'],
      mapping:[['按位插入','p 为右邻，q 为新结点'],['尾插重载','p 为新尾'],['按位删除','p 就是待删结点']],
      boundary:'插入允许 1 到 n+1，删除只允许 1 到 n。删唯一项时 p 两邻都是 H。'},
    formal:{paragraphs:['第 73 页直接走到第 i 个结点 p。第 74 页新结点构造一次填入 prior、next，再写邻居的两个域。第 75 页直接从 head->prior 找旧尾。'],
      formulas:[{expr:'按位走 i−1 步，专用尾插走 0 步',purpose:'分离定位和改链的成本。',symbols:'步数指从首项沿 next 前进的次数，n 为原表长。',
        why:'按位版本从首项数到 i，最坏 O(n)。尾插重载直接给定两邻，四次指针设置与 n 无关，耗时 O(1)。',
        example:'n = 3 时按位插到第 4 位，从首项走 3 步到 H。直接追加取 H.prior 即可。'}],
      table:{headers:['操作','改链顺序'],rows:[['插入','新结点记两邻 → 左邻改 next → 右邻改 prior'],['删除','前驱改 next → 后继改 prior → 输出旧值 → 减长度 → 释放 p']]}},
    walkthrough:['① 在 24 前插 18，p 指 24，q 先记住 11 和 24。','② 用 p->prior 找到 11，改其 next 指向 q，再改 24 的 prior。若先改后者，下一句会写成 q->next = q。','③ 删除第 2 项时 p 直接指 18。让 11 与 24 互指，取出 18，减长度后释放。'],
    codeGuide:{vars:[['p->prior','删除时直接给出前驱'],['head->prior','空环中为 H，非空时为旧尾']],
      decisions:'无须像单链删除那样停在前驱。两根链接都修好后仍能读 p->data，要在 delete p 之前输出。'},
    summary:{core:'按位先定位，追加直接取尾。',relation:'结点构造封装插入的前两次指针赋值。',whenToUse:'连续追加或已知目标的删除。',whenNot:'频繁按随机位序操作仍有扫描开销。',pitfalls:'不能删除 H，释放后禁止读取 p。',examFocus:'比较两种尾插的扫描次数，手推删唯一项。',realWorld:'不断接收新记录时用尾插重载保持到达顺序。'}
  },`
template <class ElemType>
Status DblLinkList<ElemType>::DeleteElem(int i, ElemType &e) {
  DblNode<ElemType> *p = head->next; // @deleteFind
  if (i < 1 || i > length) return RANGE_ERROR; // @deleteGuard
  for (int count = 1; count < i; count++)
    p = p->next; // @deleteFind
  // p 已指待删项，直接从 p 找到左右邻居
  p->prior->next = p->next; // @deleteNext
  p->next->prior = p->prior; // @deletePrior
  e = p->data; // 趁 p 仍有效取出原值 // @output
  length--; // @decrement
  delete p; // @free
  return SUCCESS; // @deleteDone
}

template <class ElemType>
Status DblLinkList<ElemType>::InsertElem(int i, const ElemType &e) {
  DblNode<ElemType> *p = head->next; // @insertFind
  if (i < 1 || i > length + 1) return RANGE_ERROR; // @insertGuard
  for (int count = 1; count < i; count++)
    p = p->next; // @insertFind
  DblNode<ElemType> *q = new DblNode<ElemType>(e, p->prior, p); // @insertNew
  p->prior->next = q; // 先借旧 prior 找左邻 // @insertNext
  p->prior = q; // @insertPrior
  length++; // @insertLength
  return SUCCESS; // @insertDone
}

template <class ElemType>
Status DblLinkList<ElemType>::InsertElem(const ElemType &e) {
  DblNode<ElemType> *p = new DblNode<ElemType>(e, head->prior, head); // @tailNew
  head->prior->next = p; // 直接改旧尾，空环时改的是 H.next // @tailNext
  head->prior = p; // @tailPrior
  length++; // @tailLength
  return SUCCESS; // @tailDone
}
`,[pick('op','改链操作','at',{at:'任意位置插入',tail:'表尾 O(1) 追加',erase:'按位删除'}),
    linkValues,linkPos,linkValue],({a,i,x,op})=>{
    const t=trace(), nodes=linkHeap(a,true), tail=op==='tail', erase=op==='erase';
    let p=tail?null:nodes.get('H').next, q=null, length=a.length, steps=0, output='保持原值';
    const show=(mark,note,focus=p,status='—')=>t(mark,note,linkMemory('堆上的结点及 prior、next',nodes,focus,true),
      facts('改链游标',['i',tail?'尾插版无 i':i],['p',addr(p)],['q',addr(q)],['沿 next 前进次数',steps],
        ['length',length],['调用者 e',erase?output:x],['Status',status]));
    if (!tail) {
      const guard=erase?'deleteGuard':'insertGuard', find=erase?'deleteFind':'insertFind';
      const high=length+(erase?0:1);
      show(find,'p 先取 head->next，空环里此时 p 就是 H。');
      show(guard,'检查位序区间 1 到 '+high+'。');
      if (i<1||i>high) {
        show(guard,'位序越界，直接返回 RANGE_ERROR。',p,'RANGE_ERROR');
        t.pin('门卫拦截');
        return t.frames;
      }
      for (let count=1;count<i;count++) {
        p=nodes.get(p).next;
        steps++;
        show(find,'沿 next 走到 '+p+'。');
      }
    }
    if (erase) {
      const {prior:left,next:right,data}=nodes.get(p);
      nodes.get(left).next=right;
      show('deleteNext',left+'.next 改为 '+right+'，正向绕过待删结点。',left);
      t.pin('邻居一改 next');
      nodes.get(right).prior=left;
      show('deletePrior',right+'.prior 改为 '+left+'，反向也绕过待删结点。',right);
      t.pin('邻居二改 prior');
      output=data;
      show('output','把待删结点的数据抄给 e。');
      length--;
      show('decrement','length 减 1。');
      nodes.delete(p);
      show('free','释放 '+p+'，此刻 p 悬空。',right);
      t.pin('释放已摘结点');
      show('deleteDone','余下结点重新成环，返回 SUCCESS。',right,'SUCCESS');
      return t.frames;
    }
    const right=tail?'H':p, left=nodes.get(right).prior, fresh='Q';
    if (tail) p=fresh;
    else q=fresh;
    nodes.set(fresh,{data:x,prior:left,next:right});
    show(tail?'tailNew':'insertNew',tail?'用 head->prior 直达旧尾 '+left+'。新结点的 prior 指旧尾，next 指 H。':
      '新结点的 prior 指 '+left+'，next 指 '+right+'，先记下两位邻居。',fresh);
    t.pin(tail?'零步直达旧尾':'写新结点的两根指针');
    nodes.get(left).next=fresh;
    show(tail?'tailNext':'insertNext',left+'.next 改指 '+fresh+'。',left);
    t.pin('左邻改 next');
    nodes.get(right).prior=fresh;
    show(tail?'tailPrior':'insertPrior',right+'.prior 改指 '+fresh+'，两个方向都接好。',right);
    t.pin('右邻改 prior');
    length++;
    show(tail?'tailLength':'insertLength','length 加 1。',fresh);
    show(tail?'tailDone':'insertDone','返回 SUCCESS。',fresh,'SUCCESS');
    return t.frames;
  },'试空环追加、删唯一项，再用同一长表对照按位插尾与尾插重载的前进次数。',{exercises:[choice('DeleteElem(2,e) 的定位循环应停在哪里？','双向结点自带 prior，可从目标直接找到前驱。','第 2 项','第 1 项','停在第 1 项会把前驱误当目标。')]});

  const stat=L('static-list',linked,'静态链表与备用链','76–79',{
    diagram: "static-list-lockers",
    caption: "沿图中的柜号纸条各走一次，看看数据链和备用链分别串着哪些柜子。",
    problem: "五个可用槽已占三个，插入 24 时从哪里拿空槽？",
    points: ["备用链先给出槽 4，把 avail 推到下一空槽。槽 4 写 24，接住旧首项，再让槽 0 的 next 改为 4。",
      "数组下标代替地址。数据链多一格，备用链少一格；若 avail 为 −1 就已无槽可分。删除时还要把槽归还备用链。"],
    detailTitle: "核对两条链的槽号",
    intuition:{paragraphs:['每个柜子里放一张写有下一柜编号的纸条。取物按纸条走，空柜也用纸条串起来。'],
      mapping:[['柜号','数组下标'],['物品与纸条','(data, next)'],['两条路线的入口','数据链哨兵 head 和备用链首槽 avail']],
      boundary:'本例 0 号槽专作 head，−1 表示链尾。avail 直接指首个空槽，没有另设哨兵。'},
    formal:{paragraphs:['静态指数组容量固定。每次操作结束，数据链和可利用空间表互不相交，合起来覆盖所有数据槽。已知前驱时释放与头插都只改常数个域，耗时 O(1)。'],
      formulas:[{expr:'数据链长度 + 备用链长度 = cap',purpose:'检查是否丢槽或重复分配。',symbols:'cap 不含 0 号槽，数组共有 cap+1 格。',
        why:'分配把备用链首槽转入数据链，释放反向转移。中途暂由 i 或 j 单独保管一个槽，结束后还须核对两链无重号。',
        example:'5 槽已用 3 个，头插后 4+1=5，删首后恢复 3+2=5。'}],
      table:{headers:['操作','先摘下','再接入'],rows:[['分配','i = avail，再下移 avail','i.next 接原首，head.next 指 i'],['释放','前驱 p 跳过 j','j.next 接旧 avail，再令 avail = j']]}},
    walkthrough:['① 数据链 0 → 1 → 2 → 3，备用链 4 → 5。先记 i = 4，再让 avail 变为 5。','② 写入数据，4.next = 1，最后 0.next = 4。槽 1、2、3 都没搬。','③ 若随即释放 j = 4，前驱 p = 0。先写 0.next = 1，再写 4.next = 5，最后 avail = 4。'],
    codeGuide:{vars:[['i','借来的槽号'],['p、j','待删槽的前驱和待删槽，删首时 p = head']],
      decisions:'先保存原链接再覆盖。备用链空时不能访问 sll[-1]。空槽里的旧 data 不参与逻辑序列。'},
    summary:{core:'用下标代替地址，两条链共享一块数组。',relation:'分配和回收都用头插。',whenToUse:'容量有上限的对象池。',whenNot:'元素数无法预估且必须持续增长。',pitfalls:'只摘不归还会丢失可用空间。',examFocus:'逐句填 next 和 avail，区分头结点与链尾。',realWorld:'嵌入式设备循环使用固定数量的消息槽。'}
  },`
struct Slot { int data, next; };
const int head = 0;
bool pushFront(Slot sll[], int& avail, int x) {
  if (avail == -1) return false; // @start,full
  int i = avail; // ① 先记住借出哪一格 // @take
  avail = sll[avail].next; // ② 覆盖 next 前保留备用链 // @advance
  sll[i].data = x;
  sll[i].next = sll[head].next; // ③ 接住原首项 // @fill
  sll[head].next = i; // ④ 更新入口 // @attach
  return true;
}
bool popFront(Slot sll[], int& avail) {
  int p = head, j = sll[p].next; // @eraseStart
  if (j == -1) return false; // @empty
  sll[p].next = sll[j].next; // ① 数据链绕过 j // @unlink
  sll[j].next = avail; // ② 串起原备用链 // @recycle
  avail = j; // ③ 归还入口 // @free
  return true;
}
`,[int('cap','数据槽数',5,0,11),list('a','原序列','10, 20, 30'),value,pick('op','操作','insert',{insert:'头插',erase:'删首项'})],({cap,a,x,op})=>{
    check(a.length<=cap,'数据槽数不能小于已存元素数。');
    const t=trace(),slots=Array.from({length:cap+1},(_,i)=>({data:i===0?'头':a[i-1]??'空',next:i<cap?i+1:-1}));
    slots[a.length].next=-1;
    let avail=a.length<cap?a.length+1:-1;
    const path=start=>{
      const ids=[];
      for(let k=start;k!==-1;k=slots[k].next)ids.push(k);
      return [...ids,-1].join(' → ');
    };
    const show=(mark,note,i)=>t(mark,note,table('游标数组',['下标','data','next'],slots.map((o,j)=>[j,o.data,o.next]),i),
      facts('按下标追踪',['head',path(0)],['avail',path(avail)]));
    if(op==='insert'){
      show('start','检查备用链是否还有空槽。');
      if(avail<0)show('full','avail = −1，插入失败。');
      else{
        const i=avail;show('take','① i = '+i+'，尚未改链。',i);
        t.ask(choice('如果先让 i.next 接原首项，会丢掉什么信息？','此时 i 就是 avail，旧 next 记录下一空槽或 −1。','备用链原后继','数据链原首项','原首项仍由 0.next 保存。'));
        avail=slots[i].next;show('advance','② avail 下移到 '+avail+'，槽 '+i+' 暂由 i 保管。',i);
        slots[i]={data:x,next:slots[0].next};show('fill','③ 写入 '+x+'，令 i.next = '+slots[i].next+'。',i);
        slots[0].next=i;show('attach','④ 0.next = '+i+'，新首项就位。',0);
      }
    }else{
      const j=slots[0].next;
      show('eraseStart','删首项，p = 0，j = '+j+'。',0);
      if(j<0)show('empty','数据链为空，删除失败。');
      else{
        slots[0].next=slots[j].next;show('unlink','① 0.next 跳过槽 '+j+'。',0);
        slots[j].next=avail;show('recycle','② j.next 接旧 avail，残留数据已无效。',j);
        avail=j;show('free','③ avail = '+j+'，下次优先借这一格。',j);
      }
    }
    return t.frames;
  },'',{exercises:[fill('备用链 4 → 5 → −1，连续头插两次，再删首项。此时 avail 是几？','5','4','槽 4 仍在数据链上。','依次借出 4、5，最后归还新首项 5。')]});

  const intersect=L('sets-intersection',applications,'用顺序表求集合交','80–81',{
    diagram: "seq-shift",
    caption: "借图中的一排连座认出顺序表的格子，再想象 A、B 和结果各有一排。",
    problem: "A、C、E、G、I 中，哪些也出现在第二个集合里？",
    points: ["依次拿第一组的元素去第二组查。A、C 命中，E、G 不在，I 命中，交集为 {A,C,I}。",
      "查到一项就能停止这次内层查找。若没找到，必须检查完第二组，才能认定这一项不属于交集。"],
    detailTitle: "逐次统计内层比较",
    intuition:{paragraphs:['按甲名单逐人点名，去乙名单查名字。查到就把名字写到第三张表末尾。'],
      mapping:[['点名','la.GetElem(i,e)'],['确认在场','lb.LocateElem(e) > 0'],['登记','lc.InsertElem(e)']],
      boundary:'输入按集合约定没有重复项，lc 容量足够。任一集合为空，交集为空。'},
    formal:{paragraphs:['处理完前 i 项时，lc 恰好包含 A 前 i 项中属于 B 的元素。A 自身无重复，因此无需再遍历 lc 去重。样本虽有序，算法不依赖排序。'],
      formulas:[{expr:'最多比较 |A|·|B| 次',purpose:'找出主要耗时。',symbols:'|A| 和 |B| 分别是两张表的有效长度。',
        why:'每轮取值和有空间的尾插各 O(1)，定位最坏扫完 B。非空时最坏 O(|A|·|B|)，计入空 B 的外层开销为 O(|A|·(|B|+1))。',
        example:'A、C、E、G、I 分别比较 1、3、7、7、6 次，共 24 次，低于上限 35 次。'}]},
    walkthrough:['① A 在 B 的第 1 位，C 在第 3 位，依次追加到 lc。','② E、G 均查完 7 项，返回 0，跳过。','③ I 在第 6 位，追加后 lc 为 {A,C,I}。'],
    codeGuide:{vars:[['i','la 中从 1 起的位序'],['e','本轮取出的字符'],['lc','初始长度为 0 的结果表']],
      decisions:'只问定位结果是否非零。用单参数 InsertElem 追加，既保持次序又避免中间插入搬移。'},
    summary:{core:'逐项取 A，查 B，命中才追加。',relation:'通过线性表接口组合集合运算。',whenToUse:'小规模无序集合。',whenNot:'两表已有序且很大时可用双游标归并。',pitfalls:'若 A 含重复字符，原算法会重复输出。',examFocus:'区分位序 1 与未找到的 0，累计比较次数。',realWorld:'从两份唯一编号清单提取共同成员。'}
  },`
void Write(const char &e) { cout << e << ' '; }
int main() {
  char a[] = {'A','C','E','G','I'}, b[] = {'A','B','C','D','H','I','J'}, e;
  SeqList<char> la(a, 5, 50), lb(b, 7, 50), lc(50); // @start
  for (int i = 1; i <= la.GetLength(); i++) {
    la.GetElem(i, e); // 合法位序，取出候选字符 // @get
    if (lb.LocateElem(e)) // 返回 0 则跳过 // @scan
      lc.InsertElem(e); // A 已无重复，直接追加 // @add
  }
  la.Traverse(Write); cout << endl;
  lb.Traverse(Write); cout << endl;
  lc.Traverse(Write); // @done
  return 0;
}
`,[text('a','集合 A','A,C,E,G,I'),text('b','集合 B','A,B,C,D,H,I,J')],({a,b})=>{
    function chars(source){
      const items=D.words(source,50,1);
      check(items.every(c=>/^[!-~]$/.test(c))&&new Set(items).size===items.length,'请输入互不重复的单个可见 ASCII 字符。');
      return items;
    }
    const A=chars(a),B=chars(b),C=[],t=trace();
    let count=0;
    const seqRow=(title,items,i)=>row(title,items,i,items.map((_,k)=>String(k+1)));
    const show=(mark,note,i,j)=>t(mark,note,seqRow('la',A,i),seqRow('lb',B,j),seqRow('lc',C),facts('查找',['累计比较',count]));
    show('start','lc 初始为空。');
    A.forEach((e,i)=>{
      show('get','取 la 第 '+(i+1)+' 项 '+e+'。',i);
      const j=B.indexOf(e);
      count+=j<0?B.length:j+1;
      show('scan',j<0?'查完 lb，返回 0。':'找到 '+e+'，返回位序 '+(j+1)+'。',i,j);
      if(j>=0){C.push(e);show('add','在 lc 表尾追加 '+e+'。',i,j);}
    });
    show('done','交集为 {'+C.join(', ')+'}。');
    return t.frames;
  },'用逗号或空格分隔单个 ASCII 字符，每个集合内不重复。留空表示空集。',{exercises:[
    fill('A 有 5 项，B 有 7 项且两表无交集，共做几次字符比较？','35','12','每取 A 的一项都要从头查 B。','5 次未命中，每次比较 7 次。')]});

  const polynomial=L('polynomial-add',applications,'一元多项式的链式表示与相加','82–92',{
    diagram: "singly-head-node",
    caption: "借图认清头结点和第一项，再把两条链想成按指数从大到小排好的两列拉链齿。",
    problem: "两条多项式链中，为什么结果没有六次项？",
    points: ["按指数从大到小比。先写 5x¹⁰、3x⁸，再遇到 2x⁶ 和 −2x⁶，系数和为 0，两边都前进，不建新结点。",
      "指数不同只推进较大的一侧；相同才合并系数。二次项合成 7x²，余下 x 和常数 4 依次接入。"],
    detailTitle: "逐项跟踪两个游标",
    intuition:{paragraphs:['把每一项写在一张卡上，最高次放最前。两叠各露出一张，只需比较这两张，就知道结果下一项可能是哪一次。'],
      mapping:[['卡片内容','PolyItem 的 coef 与 expn'],['两张可见的卡','p、q 指向 la、lb 的首个未处理项'],['结果末端','lc 的尾指针 tail']],
      boundary:'每条链内部指数严格降序，系数非零。常数项指数为 0，零多项式用空链表示。'},
    formal:{paragraphs:['Polynomial 用 LinkList<PolyItem> 存放 (系数, 指数)。eₘ > … > e₁ ≥ 0。若 a 的指数大于 b，B 后面更不可能出现 a 的指数，所以能直接输出 a。反向同理。'],
      formulas:[{expr:'同次项 (u,e) + (v,e) → (u+v,e)，仅当 u+v ≠ 0 才保存',
        purpose:'维持结果指数唯一且无零项。',symbols:'u、v 是系数，e 是共同指数。',
        why:'两项都含相同因子 xᵉ。提取后系数为零时这一项消失，但两边的原项都已处理。',
        example:'2x⁶ − 2x⁶ = 0，不向 lc 写入 (0,6)。'},
        {expr:'时间 O(m+n)，辅助空间 O(1)（另计结果）',purpose:'按非零项数估算成本。',symbols:'m、n 是两条输入链的长度，与最高次数无关。',
        why:'每轮至少消耗一项，两游标总共前进 m+n 次。尾指针让每次追加只用 O(1)。第 92 页只计指数比较，若每次按位 GetElem 或追加都从头重扫，总时间可能退化为平方级。',
        example:'两边各 4 项，两次同次合并各消耗 2 项，其余 4 项各走一步，共 6 轮。'}],
      table:{headers:['比较','写入 lc','推进'],rows:[['a.expn > b.expn','a','仅 p'],['a.expn < b.expn','b','仅 q'],['指数相等','系数和非零才写','p、q 同时'],['一侧为空','依序追加另一侧剩余项','走完非空侧']]}},
    walkthrough:['① 5x¹⁰ 对 3x⁸，先取 5x¹⁰。现在 2x⁶ 对 3x⁸，取 3x⁸。','② 2x⁶ 与 −2x⁶ 抵消，结果仍只有两项，两个游标都前进。','③ 4x² 与 3x² 合为 7x²，再取 B 的 x。B 耗尽，扫尾补入 A 的常数 4。结果为 5x¹⁰ + 3x⁸ + 7x² + x + 4。'],
    codeGuide:{vars:[['p、q','从两个头结点的 next 出发'],['a、b','当前项的只读引用'],['tail','初始指向空结果链的头结点 lc']],
      decisions:'把第 89–91 页的取下一项展开为指针前进。结果单独建链，不改输入；同次分支把前进写在非零判断之外，避免抵消时原地循环。'},
    summary:{core:'先取高次，同次合并，抵消不存，最后扫尾。',relation:'有序归并以指数为键。',whenToUse:'最高次数很大且非零项稀少。',whenNot:'低次稠密多项式可直接用系数数组。',pitfalls:'只比较指数，别按系数大小选项。',examFocus:'标出每轮移动哪几个游标，并说明线性时间的条件。',realWorld:'稀疏向量按坐标合并也能跳过零值。'}
  },`
struct PolyItem { double coef; int expn; };
struct Node { PolyItem data; Node* next; };
void append(Node*& tail, PolyItem item) {
  tail->next = new Node{item, nullptr}; // 直接接到旧尾
  tail = tail->next;
}
// 三个参数均指向头结点，lc 初始为空，结果由调用方管理
void add(const Node* la, const Node* lb, Node* lc) {
  const Node *p = la->next, *q = lb->next; // @start
  Node* tail = lc;
  while (p && q) {
    const PolyItem &a = p->data, &b = q->data; // @compare
    if (a.expn > b.expn) {
      append(tail, a); p = p->next; // 保留 b 待比较 // @a
    } else if (a.expn < b.expn) {
      append(tail, b); q = q->next; // @b
    } else {
      double sum = a.coef + b.coef; // @sum
      if (sum != 0) append(tail, {sum, a.expn}); // @combine
      p = p->next; q = q->next; // 抵消也要同时推进 // @both
    }
  }
  // 剩余项已按降序排列
  while (p) { append(tail, p->data); p = p->next; } // @tailA
  while (q) { append(tail, q->data); q = q->next; } // @tailB
} // @done
`,[text('a','多项式 A','5:10 2:6 4:2 4:0'),text('b','多项式 B','3:8 -2:6 3:2 1:1')],({a,b})=>{
    function terms(s){
      const items=D.words(s,10,15).map(x=>{
        const [c,e,...extra]=x.split(':');
        check(/^-?\d{1,4}$/.test(c)&&+c!==0&&/^\d{1,4}$/.test(e??'')&&!extra.length,'项格式为 非零整数系数:非负整数指数，各最多四位。');
        return [+c,+e];
      });
      check(items.every((x,i)=>i===0||items[i-1][1]>x[1]),'每个多项式的指数必须严格降序。');
      return items;
    }
    const A=terms(a),B=terms(b),C=[],t=trace();
    let i=0,j=0,asked=false;
    const fmt=items=>items.map(([c,e])=>'('+c+', '+e+')');
    const show=(mark,note)=>t(mark,note,row('la · p',fmt(A),i,{[i]:'p'},true),row('lb · q',fmt(B),j,{[j]:'q'},true),
      row('lc · 结果',fmt(C),C.length-1,{[C.length-1]:'tail'},true));
    show('start','高亮首个未处理项。空链直接进入扫尾。');
    while(i<A.length&&j<B.length){
      const [u,e]=A[i],[v,f]=B[j];
      show('compare','比较指数 '+e+' 和 '+f+'。');
      if(e>f){C.push(A[i++]);show('a','A 的指数大，追加后只推进 p。');}
      else if(e<f){C.push(B[j++]);show('b','B 的指数大，追加后只推进 q。');}
      else{
        if(!asked&&u+v===0){
          t.ask(choice('这两个同次项系数互为相反数，下一步呢？','两项都已用完，零系数不占结点。','不追加，两边都前进','写入零项，只推进 p','这会留下零项，还会重复处理 B 的当前项。'));
          asked=true;
        }
        const sum=u+v;
        show('sum','同为 '+e+' 次，系数和 '+u+' + ('+v+') = '+sum+'。');
        if(sum)C.push([sum,e]);
        show('combine',sum?'把合并项追加到 lc。':'两项抵消，lc 不变。');
        i++;j++;show('both','p、q 同时前进。');
      }
    }
    while(i<A.length){C.push(A[i++]);show('tailA','B 已空，追加 A 的剩余项。');}
    while(j<B.length){C.push(B[j++]);show('tailB','A 已空，追加 B 的剩余项。');}
    show('done',C.length?'输入均已读完，结果有 '+C.length+' 项。':'lc 为空，结果为零多项式。');
    return t.frames;
  },'用 系数:指数 输入，演示限非零整数系数和非负整数指数，各最多四位。指数严格降序，留空表示零多项式。',{exercises:[
    fill('计算 (3x⁵ + 2x + 1) + (−3x⁵ + 4x² − 1)，lc 有几个数据结点？','2','4','五次项与常数项均抵消。','只剩 (4,2) 和 (2,1)。')]});
  D.chapters[3]=[adt,seq,move,seqClass,seqConstructors,seqDestructor,seqCopyCtor,seqCopyAssign,
    seqStatus,seqTraverse,seqLocate,seqGet,seqSet,seqInsertAt,seqInsertTail,seqDelete,
    basicLink,pointer,
    linkClass,linkCtor,linkCopy,linkStatus,linkLocate,linkGetSet,linkInsert,linkDelete,
    reverse,circular,double,
    dblClass,dblCtor,dblCopy,dblQuery,dblGetSet,dblEdit,
    stat,intersect,polynomial];
})(globalThis.DS);
