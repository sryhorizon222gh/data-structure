(function (D) {
  "use strict";
  const {lesson:L,int,list,text,pick,trace,row,table,facts,graph,require:check} = D;
  const algorithm = '算法与数据结构';
  const concepts = '基本概念';
  const storage = '存储方式';
  const complexity = '性能与复杂度';

  function choice(prompt, options, derive) {
    return {prompt,options:options.map(([label,why,correct=false],i)=>({id:String(i),label,why,correct})),derive};
  }
  function blank(prompt, answer, derive, mistakes) {
    return {type:'input',prompt,answer:String(answer),derive,
      commonMistakes:mistakes.map(([match,why])=>({match,why}))};
  }

  const program = L('algorithm-program',algorithm,'算法 + 数据结构 = 程序','3',{
    diagram: 'algo-program',
    problem: '三张成绩卡写着 72、65、83。读完第二张时，总分是多少？',
    points: [
      '从 0 开始，加 72 得 72，再加 65 得 137。此时 83 还没计入，读完最后一张才得到 220。',
      '数组 a 按顺序存成绩，这种组织数据的方式叫数据结构。逐项累加是一种算法，也就是解决问题的有限、明确、可执行的步骤。把两者写成代码，就得到程序。',
      '范围循环 `for (int score : a)` 依次取出每个成绩放进 score，再用 `sum += score` 更新总分。数组为空时循环一次也不执行，返回 0。',
      '若求最高分，非空数组先取首项，再遇到更大的成绩才更新。数组没换，更新规则变了，结果是 83。'
    ],
    summary:{core:'先说明数据的组织，再说明处理步骤。',relation:'下一节把单个分数扩展为包含多个字段的记录。',whenToUse:'只求总分时读一次即可。',whenNot:'求最高分时要改用比较，累加会丢掉单项大小信息。',pitfalls:'把初值设为首项又从头累加会重复计分。',examFocus:'区分容器、操作规则和具体实现。',realWorld:'教务系统按选课名单汇总平时成绩。'}
  },`
long long total(const vector<int>& a) {
  // 空数组也应返回加法的起点，避免首项被重复计算。
  long long sum = 0; // @start
  for (int score : a) sum += score; // @add
  return sum; // @done
}`,[list('a','成绩','72, 65, 83')],({a}) => {
    const t=trace();
    let sum=0;
    const show=(line,note,i=-1)=>t(line,note,row('从下标 0 开始的成绩数组',a,i),facts('', ['总分',sum]));
    show('start','累加器初值为 0。');
    a.forEach((score,i)=>{sum+=score; show('add','读 a['+i+'] = '+score+'，加到总分。',i);});
    show('done','数组读完，返回总分 '+sum+'。');
    return t.frames;
  },'',{exercises:[choice('沿用原成绩数组，把求和改成求最大值，哪一部分一定改变？',[
    ['数组的组织方式','原数组仍能逐项提供成绩。'],['处理步骤','要把累加换成比较和更新。',true]
  ],'同一组 72、65、83 可以逐项相加得到 220，也可以逐项比较得到 83。读取方式相同，算法改变，程序中的操作也随之改变。')]});

  const data = L('data-elements',concepts,'数据、元素、数据项与对象','4–7',{
    diagram: 'data-hierarchy',
    caption: '从整张人事表缩小到甲这一行，再看圈出的工资格。',
    problem: "工资达到 5000 元的有谁？只留下金额还能回答吗？",
    points: ["甲 6500 → 保留甲这一行；乙 4200 → 跳过；丙 8000 → 保留丙。结果有两个人。",
      "工资是判断用的数据项，员工记录才是要保留的数据元素。条件写成 `e.salary >= floor`，恰好 5000 元也算。"],
    detailTitle: "从工资格找到整条记录",
    intuition:{paragraphs:['把人事登记表从整张纸缩小到一行，再缩小到一个格子。判断时只读一格，录取时要带走整行。'],
      mapping:[['数字和文字','数据','计算机能识别和处理的符号'],['全体员工记录','数据对象','从数据中选出的同类元素集合'],['一名员工的整行','数据元素','这次处理的基本单位'],['该行的基本工资','数据项','本任务中不再拆分的最小单位']],
      boundary:'出生日期在本表作一项。按月份统计生日时，可以再把它拆成年、月、日。'},
    formal:{paragraphs:['沿着数据 → 数据对象 → 数据元素 → 数据项来看，前一步按共同特性归类，后两步分别是从集合取成员、从记录取字段。字段就是一行中有固定含义的一栏。'],
      table:{caption:'人事登记表（示例值）',headers:['编号','姓名','性别','出生日期','婚否','基本工资'],rows:[['001','甲','女','1995-04-12','否','6500'],['002','乙','男','1992-02-03','是','4200']]}},
    walkthrough:['在 001 行读到 6500，达到下限，连同编号等信息保留甲的整行。002 行的 4200 未达标，跳过乙。','演示只输入姓名和工资。丙的 8000 也达标，结果中有甲、丙两条简化记录。把下限改成 6500，甲仍在其中。'],
    codeGuide:{vars:[['Employee','把同一人的字段捆成一条记录'],['records / e','全体记录和当前一行'],['floor / result','工资下限和筛出的记录集合']],decisions:['用 e.salary 作判断，用 push_back(e) 复制整条记录。面板同时显示姓名和金额，便于核对。']},
    summary:{core:'同类记录组成对象，一条记录由若干项组成。',relation:'记录之间若再规定先后，就有了下一节的线性关系。',whenToUse:'按一栏筛人、按整行交付结果。',whenNot:'只统计达标人数时可以直接计数，省去结果表。',pitfalls:'整列工资来自多人，不能当作一名员工的数据项。',examFocus:'先确定题目把什么作为处理单位。',realWorld:'薪资系统按基本工资筛选后凭员工编号核对同名人员。'}
  },`
struct Employee { string name; int salary; };
vector<Employee> filter(const vector<Employee>& records, int floor) {
  // 按工资判断，整行复制，保留金额与人员的对应关系。
  vector<Employee> result; // @start
  for (const auto& e : records) // @read
    if (e.salary >= floor) result.push_back(e); // @keep
  return result; // @done
}`,[text('s','人员记录','甲:6500 乙:4200 丙:8000'),int('floor','工资下限',5000,0,99999)],({s,floor})=>{
    const a=D.words(s,10,22).map(token=>{
      const [name,value,extra]=token.split(':');
      check(name && /^\d{1,5}$/.test(value || '') && extra===undefined,'每条记录格式为 姓名:工资。');
      return [name,+value];
    });
    const t=trace(), result=[];
    const show=(line,note,i)=>t(line,note,table('数据对象',['姓名（数据项）','工资（数据项）'],a,i),table('保留的整行',['姓名','工资'],result));
    show('start','读入 '+a.length+' 条人员记录。');
    a.forEach(([name,value],i)=>{
      show('read','读取 '+name+' 的整条记录。',i);
      if(value>=floor) result.push([name,value]);
      show('keep',name+'的工资 '+value+(value>=floor?' 达到':' 未达到')+'下限 '+floor+'。',i);
    });
    show('done','保留 '+result.length+' 条记录。');
    return t.frames;
  },'每条记录用 姓名:工资 表示，记录之间用空格分隔。',{exercises:[
    choice('按员工筛选时，001 号员工的出生日期属于哪一层？',[
      ['数据项','它只占该行的一栏。',true],['数据元素','元素应能代表一名员工，日期无法代表整行。'],['数据对象','对象包含一批同类员工记录。']
    ],'全体记录组成对象，取出 001 行得到一个元素，再从该行取出生日期得到一项。')
  ]});

  const relations = L('logical-structures',concepts,'四类逻辑结构','8–14',{
    diagram: 'logical-four',
    caption: '四宫格里先看有没有线，再看一条线能不能分出多条路。',
    problem: "春、夏、秋、冬都在，去掉三条箭头会少什么？",
    points: ["春 → 夏 → 秋 → 冬。沿箭头能找到夏的下一季是秋。去掉箭头，仍知道秋在集合里，却读不出先后。",
      "集合只问成员，线性结构排成一列，树允许分支，图还能表示交叉连接。改变的是元素之间的关系 R。"],
    detailTitle: "对照四种连法",
    intuition:{paragraphs:['先问是否只管归属。若还要连线，再问每个位置能否分叉、分叉后能否汇合。把元素画成点，把直接关系画成边。'],
      mapping:[['同袋玻璃球','集合','只问属于哪一袋'],['一年内的季节','线性结构','按先后接续'],['简化家系','树','从一个起点向下分支'],['直飞城市','图','可经多条路径到达']],
      boundary:'例 1.3 只取一年内的相邻关系。加入冬到次年春的边，就改变了题设。'},
    formal:{paragraphs:['逻辑结构描述问题中元素之间的关系。物理结构描述这些元素和关系在计算机里怎样存放。树的起点叫根，直接上级叫父结点。'],
      formulas:[{expr:'B = (D, R)',purpose:'把有哪些元素和它们怎样关联同时写清。',symbols:'B 表示整个结构，D 是元素集合，R 记录关系。〈甲,乙〉表示从甲指向乙。',why:'单看集合无法区分排列顺序，补上每对直接相邻元素就能还原这条线。',example:'例 1.3 取 D={春,夏,秋,冬}，R={〈春,夏〉,〈夏,秋〉,〈秋,冬〉}。4 个元素用 3 条边连成一条线。'}],
      table:{headers:['类型','关系','判断依据','示例'],rows:[['集合','同属','无需连边','名单去重'],['线性','一对一接续','前后各至多一个，连成一列','四季'],['树','一对多','根以外各有唯一父结点，沿父链可到根','家系'],['图','允许多对多','可有多条路径或回路','航线']]}},
    walkthrough:['例 1.3 从春沿三条边到冬。若只问“秋是否在内”，去掉所有边仍能回答。','例 1.5 从祖父分出叔叔和父亲，父亲再分出儿子、女儿，儿子下接孙子。6 人有 5 条亲子边，每个非根成员只有一个直接上级。','例 1.6 北京直达上海、香港、广州、重庆、武汉。上海和武汉也都连香港，从北京到香港就有多种走法。课件四组航线合起来有 14 条无向边，即两端地位相同的连线。'],
    codeGuide:{vars:[['kind','选择只列点、接成线、分支或联网'],['i','从 0 开始的元素编号'],['e','每一项存一条边的两个端点']],decisions:['演示用同一批名称比较四种连法。树按编号每两名孩子分给同一父结点，图在线上加首尾边和跨接边。这两种是通用示意，课件的具体关系见上面的例题。']},
    summary:{core:'元素相同，换一组关系就能换一种结构。',relation:'同一条逻辑线可以用连续空间或分散结点保存。',whenToUse:'有唯一上级的目录适合树，允许交叉连接的路线适合图。',whenNot:'只查成员资格时无需人为指定先后。',pitfalls:'完整亲属网可能有多个家长，例 1.5 只画选定的亲子关系。',examFocus:'先写 D，再按题意写直接关系，避免把间接可达也当直连。',realWorld:'订票系统根据直飞边组合出中转路线。'}
  },`
vector<pair<int,int>> relations(int n, int kind) { // @start
  vector<pair<int,int>> e;
  // 集合只需保留元素，不额外制造先后关系。
  if (kind == 0) return e; // @set
  for (int i = 1; i < n; ++i)
    e.emplace_back(kind == 2 ? (i - 1) / 2 : i - 1, i); // @edge
  if (kind == 3 && n >= 3) e.emplace_back(n - 1, 0); // @circle
  if (kind == 3 && n >= 4) e.emplace_back(0, 2); // @chord
  return e; // @done
}`,[text('a','元素名','春 夏 秋 冬'),pick('kind','逻辑结构','1',{'0':'集合','1':'线性','2':'树','3':'图'})],({a,kind})=>{
    const ids=D.words(a,9,5), k=+kind,t=trace(),e=[];
    check(new Set(ids).size===ids.length,'元素名必须唯一。');
    const show=(mark,note)=>t(mark,note,graph('关系图',ids,e,{directed:k===1||k===2}),row('D 中的元素',ids),
      row('R 中的有序关系',e.map(([u,v])=>u+(k===3?' — ':' → ')+v)));
    show('start','先准备 '+ids.length+' 个元素。');
    if(k===0) show('set','集合只关心元素归属，R 为空。');
    else {
      for(let i=1;i<ids.length;i++){
        e.push([ids[k===2?Math.floor((i-1)/2):i-1],ids[i]]);
        show('edge','加入 '+e.at(-1).join(' 与 ')+' 的关系。');
      }
      if(k===3&&ids.length>=3){e.push([ids.at(-1),ids[0]]);show('circle','末点和首点相邻，形成环。');}
      if(k===3&&ids.length>=4){e.push([ids[0],ids[2]]);show('chord','添加跨越中间点的边，顶点可以有多位邻居。');}
      show('done','R 包含 '+e.length+' 条关系。');
    }
    return t.frames;
  },'用同一组元素（默认：春 夏 秋 冬）切换不同逻辑关系，直接对比关系集合 R 的变化。',{
    presets: [
      {label: '集合（无边）', values: {kind: '0'}, step: 1},
      {label: '线性（一对一）', values: {kind: '1'}, step: 4},
      {label: '树（一对多）', values: {kind: '2'}, step: 4},
      {label: '图（多对多）', values: {kind: '3'}, step: 6}
    ],
    exercises:[choice('北京与上海、武汉均直飞，两地又都直飞香港。保存全部直飞关系选哪类结构？',[
    ['线性结构','北京有多个邻居，单一先后顺序会漏边。'],['树','从北京分支后又在香港汇合，出现两条路径。'],['图','图允许分支后重新汇合。',true]
  ],'画出北京经上海到香港和经武汉到香港的两条路。合起来出现回路，树中两点之间只有一条简单路径，因此选图。')]});

  const memory = L('storage-layout',storage,'顺序与链接存储','15–17',{
    diagram: 'storage-seq-link',
    caption: '上排用座号算到 108，下排按 `next` 从 100 经 320 才到 208。',
    problem: "春从地址 1000 开始，每项占 2 个地址单位，秋在哪里？",
    points: ["春、夏、秋的下标依次是 0、1、2。跳过两项，地址是 1000 + 2 × 2 = 1004。",
      "连续且等宽才能直接算地址。换成链接存储，要从春沿后继找到夏，再从夏找到秋，地址未必相邻。"],
    detailTitle: "改用链接后怎样找秋",
    intuition:{paragraphs:['连续的座位可以按间距计算。分散的座位要靠每人手上的纸条指路。内存中标识位置的号码叫地址。'],
      mapping:[['排头座位','基址 base','第一格的起始地址'],['座位间距','宽度 width','每格占的地址单位数'],['纸条','指针 next','记录后继的地址'],['入口','head','保存首结点地址']],
      boundary:'图中基址为 100，这里和下方演示采用另一组地址，从 1000 起算。'},
    formal:{paragraphs:['顺序存储让逻辑相邻的元素占据连续等宽单元。链接存储把每个元素装进一个结点，数据域 data 存值，指针域 next 存后继地址，NULL 表示没有后继。'],
      formulas:[{expr:'address = base + i × width',purpose:'直接求下标 i 所在格的起始地址。',symbols:'address 是目标地址，base 是首地址，i 从 0 开始，width 与地址使用同一计量单位。',why:'目标前面恰有 i 个完整单元，每个跨 width 个单位，跨过它们再加起点即可。',example:'秋的下标是 2，所以 1000+2×2=1004。冬再向后跨 2 到 1006。'}]},
    walkthrough:['顺序表从 1000 开始，春、夏、秋、冬依次在 1000、1002、1004、1006。取秋只算一次地址。','链表从 head 读出 1020，在春的 next 读到 1000，跳到夏。再读夏的 next 得 2006，才到秋。秋指向 3002 的冬，冬指向 NULL。地址变小也能向后走。'],
    codeGuide:{vars:[['w / width','只决定顺序表的间距'],['next','按当前地址查后继地址的对照表'],['i','顺序表的下标，也是链表要跳的次数']],decisions:['先检查下标有效，避免越过链尾。用整数模拟地址，链表的地址独立于顺序表参数。']},
    summary:{core:'连续等宽可计算位置，链接靠读取后继定位。',relation:'两者都实现例 1.3 的同一组先后关系。',whenToUse:'频繁按下标读用顺序表，已知前驱而常插删可用链表。',whenNot:'只有头指针时，访问末项需要走完整条链。',pitfalls:'标签是本结点地址，next 是下一结点地址。',examFocus:'第三项的下标为 2，从首结点跳两次。',realWorld:'播放列表可修改当前歌曲的后继来插入下一首。'}
  },`
int seqAddress(int base, int width, int i) { // @start
  // 跳过目标前的完整单元。
  return base + i * width; // @seq
}
int linkAddress(int i,int head,const unordered_map<int,int>& next) {
  int address=head; // @linkStart
  // 当前结点的后继地址决定下一跳。
  for (int j=0;j<i;++j) address=next.at(address); // @walk
  return address; // @link
}`,[text('a','元素','春 夏 秋 冬'),int('base','基址',1000),int('w','单元宽度',2,1,100),
    int('i','目标下标',2,0,8),pick('mode','存储方式','seq',{seq:'顺序存储',link:'链接存储'})],({a,base,w,i,mode})=>{
    const items=D.words(a,9,6),t=trace();
    check(i<items.length,'目标下标必须对应一个已有元素。');
    const seq=items.map((_,j)=>base+j*w);
    const addr=[1020,1000,2006,3002,4010,5030,6020,7010,8000].slice(0,items.length);
    const chain=j=>D.nodes('head → '+addr[0],items.map((data,k)=>({
      data,addr:String(addr[k]),nextLabel:String(addr[k+1]??'NULL'),active:k===j
    })),{tailLabel:'NULL'});
    const layout=j=>table('顺序表',['下标','数据','地址'],items.map((v,k)=>[k,v,seq[k]]),j);
    const both=D.compare('定位下标 '+i,
      {title:'连续存放',panels:[layout(i)]},{title:'按 next 跳转',panels:[chain(i)]},
      '顺序表计算一次地址，链表从首结点沿 next 走 '+i+' 次。');
    if(mode==='seq') t('start','从下标 0 开始，先数目标前有几格。',layout(-1));
    else t('linkStart','读 head 得到首地址 '+addr[0]+'。',chain(0));
    t.ask(blank('从首结点到下标 '+i+'，要沿 next 走几次？',i,
      '首结点已在下标 0，每跳一次下标增加 1，所以跳 '+i+' 次。',[[i+1,'把读取 head 也算成了一次 next 跳转。']]));
    if(mode==='seq') t('seq',base+' + '+i+' × '+w+' = '+seq[i]+'，读到 '+items[i]+'。',both);
    else {
      for(let j=1;j<=i;j++) t('walk','读取 '+addr[j-1]+' 的 next，跳到 '+addr[j]+'。',chain(j));
      t('link','在 '+addr[i]+' 读到 '+items[i]+'。',both);
    }
    return t.frames;
  },'用同一组元素（春 夏 秋 冬）对比顺序算址与链接跳转。基址和宽度只用于顺序表。',{
    presets: [
      {label: '顺序存储：算号 O(1) 直达', values: {mode: 'seq', i: 2}, step: 1},
      {label: '链接存储：沿 next 跳转', values: {mode: 'link', i: 2}, step: 3},
      {label: '找最后一项（下标 3）', values: {mode: 'link', i: 3}, step: 4}
    ],
    exercises:[
    blank('首地址 1000，每格宽 2，第 4 项的首地址是多少？',1006,'第 4 项下标为 3，前面有 3 格，占 6 个单位。1000+6=1006。',[[1008,'第 4 项前只有 3 格。'],[6,'6 是偏移量，还要加基址。']])
  ]});

  const index = L('index-hash',storage,'索引与散列存储','18–20',{
    diagram: 'storage-index-hash',
    caption: '左边顺目录找页块，右边跟着 12 和 22 走进同一只 2 号柜。',
    problem: "12 和 22 除以 5 都余 2，查 22 时会拿错吗？",
    points: ["先算 22 % 5 = 2，进入 2 号桶。遇到 12 继续比，遇到 22 才算命中。",
      "不同键落在同一桶叫冲突。散列先算候选位置，再核对原键；索引则先查目录，再去指定范围找。"],
    detailTitle: "对照按姓查目录与按余数分桶",
    intuition:{paragraphs:['用来查询的值叫关键字，也简称键。图 1.2 把姓氏当键，把可能出现该姓的页号范围当地址。'],
      mapping:[['王','索引键','查目录的入口'],['104–115 页','索引地址','缩小查找范围'],['同号柜','散列桶','容纳算到同一位置的记录']],
      boundary:'目录把王姓读者引到一段页码，仍要核对全名。桶号同样只能指出候选位置。'},
    formal:{paragraphs:['索引是附加的查找表，一对键和地址叫索引项。以个人记录为单位，稠密索引每条记录有一项，稀疏索引只给有序的记录块建入口。图 1.2 按姓分组，对个人记录起到块索引作用。','散列存储用确定的函数把键映到桶下标。不同键算到同一桶叫碰撞。链地址法把同桶记录串在一起，查找时逐个核对。'],
      table:{caption:'图 1.2 私人住宅电话索引表节选',headers:['姓氏','页号范围'],rows:[['丁','100–101'],['马','102–104'],['王','104–115'],['韦','115–116']]},
      formulas:[{expr:'h(k) = (k % m + m) % m',purpose:'把正负整数键都转换成合法数组下标。',symbols:'k 是键，m 是正的桶数，% 表示取余，h(k) 是桶号。',why:'C++ 的负数余数可能为负。加 m 保留同余关系，再取余使结果落在 0 到 m−1。',example:'m=5 时，12 和 22 的余数都是 2。−3 的余数为 −3，加 5 得 2，再对 5 取余也得 2。'}]},
    walkthrough:['在王姓范围内，104 页有王易、王尔，105 页有王散，109 页才找到王锋。若给每人单建一项，可直接指向具体记录，但目录会更长。','散列演示把 12、22、7、27 放入 2 号桶，9 放入 4 号桶。查 22 先排除 12，再命中 22。查 32 则要走完同桶所有记录才能判定失败。'],
    codeGuide:{vars:[['keys','稠密索引的键列，以排序后下标表示索引位置'],['lo / hi','待查区间包含左端，不含右端'],['buckets','每个桶用一个可增长数组模拟同桶链']],decisions:['索引模式先排序，再反复看中间键。小于目标就排除左半边，否则保留左侧寻找首次出现处。散列模式建表和查找共用同一个 h。']},
    summary:{core:'索引存位置线索，散列按键计算位置。',relation:'桶内还可以用上一节的链接方式组织冲突记录。',whenToUse:'有序索引便于按范围查，散列适合按完整键查。',whenNot:'所有键挤进同一桶时，逐项查找的优势消失。',pitfalls:'命中页段或桶都要再核对记录。',examFocus:'指出索引针对的记录单位，写出碰撞后的比较顺序。',realWorld:'通讯录用姓氏目录浏览，用员工编号精确查询。'}
  },`
int byIndex(vector<int> keys, int key) {
  // 排序使较小的键集中在左侧，便于每次排除半段。
  sort(keys.begin(), keys.end()); // @sort
  int lo=0, hi=keys.size();
  while (lo<hi) {
    int mid=lo+(hi-lo)/2; // @compare
    if (keys[mid]<key) lo=mid+1;
    else hi=mid;
  }
  return lo<int(keys.size()) && keys[lo]==key ? lo : -1; // @index
}
int byHash(const vector<int>& keys, int m, int key) {
  // 同桶的键未必相等，定位桶后仍需核对原键。
  auto h=[m](int k){ return (k % m + m) % m; };
  vector<vector<int>> buckets(m); // @start
  for(int k:keys) buckets[h(k)].push_back(k); // @hash
  for(int k:buckets[h(key)]) if(k==key) return h(key); // @probe
  return -1; // @miss
}`,[list('a','键值','12, 22, 7, 9, 27'),int('key','查询键',22,-99999,99999),int('m','桶数',5,1,10),
    pick('mode','查找方式','hash',{hash:'散列桶',index:'稠密索引'})],({a,key,m,mode})=>{
    const t=trace();
    if(mode==='hash'){
      const bins=Array.from({length:m},()=>[]),h=k=>(k%m+m)%m;
      const show=(line,note,k)=>t(line,note,table('散列表',['桶号','链地址'],bins.map((bucket,i)=>[i,bucket.join(' → ')||'空']),k));
      show('start','建立 '+m+' 个空桶。');
      a.forEach(x=>{bins[h(x)].push(x);show('hash','把 '+x+' 放入桶 '+h(x)+'。',h(x));});
      t.ask(choice('若目标桶非空，下一步能直接报告命中吗？',[
        ['能，桶号唯一','一个键只有一个桶号，但多个键可以共享它。'],['还要逐个比较键','只有键相等才命中。',true]
      ],'以 5 个桶为例，12 和 22 都进桶 2。若只存了 12，查 22 也会来到这里，必须比较才能排除误报。'));
      let found=false;
      for(const x of bins[h(key)]){
        show('probe','比较键 '+key+' 与桶内记录 '+x+'。',h(key));
        if(x===key){found=true;break;}
      }
      show(found?'probe':'miss',found?'命中桶 '+h(key)+'。':'目标桶中无此键，返回 −1。',h(key));
    }else{
      const sorted=a.slice().sort((x,y)=>x-y);
      let lo=0,hi=sorted.length;
      const show=(line,note,i)=>t(line,note,row('按键排序的索引项',sorted,i),facts('', ['lo',lo],['hi（开区间）',hi]));
      show('sort','为每条记录建立按键排序的索引。');
      while(lo<hi){const mid=(lo+hi)>>1;show('compare','比较索引 '+mid+' 的键 '+sorted[mid]+'。',mid);if(sorted[mid]<key)lo=mid+1;else hi=mid;}
      show('index',sorted[lo]===key?'找到第一个相等索引，下标 '+lo+'。':'键不存在，返回 −1。',lo);
    }
    return t.frames;
  },'',{exercises:[
    blank('有 5 个桶，按本节公式，键 −8 落入几号桶？',2,'−8 对 5 取余得 −3，加 5 得 2，再取余仍为 2。',[[-3,'负余数还需要归一化。'],[3,'直接取绝对值会改变余数所属的桶。']])
  ]});

  const frequency = L('frequency',complexity,'算法特性与语句频度','21–23',{
    diagram: 'complexity-growth',
    caption: '先把图中横轴当作 `n`，再看逐项累加的次数怎样沿直线往上走。',
    problem: "从 1 加到 6，为什么循环体执行 6 次，条件却检查 7 次？",
    points: ["s 从 0 开始，依次变成 1、3、6、10、15、21。i 增到 7 时，条件为假，循环才停。",
      "按课件约定，语句频度等于执行次数乘以单次耗时。本例把每次耗时算作 1。合并计数得 14，若再计入最后一次失败判断就是 15。"],
    detailTitle: "逐行核对两种计数口径",
    intuition:{paragraphs:['想象逐笔登记账单。每次落笔前先问还有没有下一笔，最后得到一次“没有”才合上账本。'],
      mapping:[['账单笔数','规模 n','决定要处理多少项'],['问还有没有','循环条件','失败也算问过'],['记一笔','循环体','只有条件成立才执行']],
      boundary:'数次数时先约定一项操作的范围。把循环头拆成初始化、判断和自增，会得到另一套计数。'},
    formal:{paragraphs:['把各句的耗时相加得到 T(n)。两种口径都只差一个常数，增长阶都是 O(n)。'],
      table:{headers:['特性','含义','sum(n) 如何满足'],rows:[['输入性','允许零个或多个输入','给一个非负整数 n'],['输出性','至少产生一个结果','交出总和'],['确定性','每步含义明确','当 i 不超过 n 才加'],['有穷性','有限步内结束','i 每轮加一，最终超过 n'],['有效性','每步都能在有限时间内实际完成','演示范围内可直接比较、加法和赋值']]},
      formulas:[{expr:'课件合并式 T(n)=1+n+n+1=2n+2',purpose:'对照第 23 页印出的总数。',symbols:'n 是加数个数，首尾的 1 分别代表清零和输出，中间两项为循环头和累加。',why:'按印出的式子，两项 n 合为 2n，两项常数合为 2。这里循环头只计了成功的 n 次，与旁注相差一次。',example:'n=3 时为 1+3+3+1=8。'},
      {expr:'按四行逐项相加 T(n)=1+(n+1)+n+1=2n+3',purpose:'把课件旁注中的失败判断也计进去。',symbols:'括号内是条件检查次数，循环头的初始化和自增不另列。',why:'每次进入循环前检查一次，最后退出再查一次。两种总数恒差 1，增长都与 n 成正比，称为线性阶 O(n)。',example:'n=3 时为 1+4+3+1=9。n=0 时清零、失败检查、输出仍有 3 项。'}]},
    walkthrough:['例 1.13 先让 s 为 0。i 取 1、2、3 时判断都成功，s 依次成为 1、3、6。','第三次加完后 i 增到 4，第四次检查失败，s 保持 6。最后输出一次。这里 6 是和，9 才是四行频度之和。'],
    codeGuide:{vars:[['i / s','当前加数和已累加的和'],['test / add','演示面板分别记录检查与累加次数']],decisions:['用返回值代替打印，两者都计一次输出。把检查和加法分帧，便于观察只检查却没有加法的最后一步。']},
    summary:{core:'频度取决于执行路径和计数单位。',relation:'下一节用增长阶解释常数差为何不改变趋势。',whenToUse:'题目问逐行次数时先列清零、循环头、循环体和输出。',whenNot:'机器上不同指令耗时不同时，简单次数不能直接当秒数。',pitfalls:'失败的判断也执行了，不能跟着循环体一起删掉。',examFocus:'注明是否计末次判断，避免混用两种总数。',realWorld:'统计逐行读取文件的成本时，还要考虑发现文件结束的那一次读取。'}
  },`
int sum(int n) {
  int i, s=0; // @start
  // 退出时还会判断一次，循环体不会随之执行。
  for(i=1;i<=n;++i) // @test
    s+=i; // @add
  return s; // @done
}`,[int('n','n',6,0,18)],({n})=>{
    const t=trace();
    let s=0,test=0,add=0;
    const show=(mark,note,i)=>t(mark,note,facts('', ['i',i],['s',s]),
      table('四行计数',['清零','条件','累加','输出','合计'],[[1,test,add,+(mark==='done'),1+test+add+(mark==='done'?1:0)]]));
    show('start','清零，尚未检查条件。','—');
    for(let i=1;i<=n+1;i++){
      test++;
      show('test',i+' ≤ '+n+(i<=n?' 成立，准备累加。':' 不成立，退出。'),i);
      if(i>n) break;
      s+=i;add++;
      show('add','累加 '+i+'，下一次判断前 i 自增。',i);
    }
    show('done','返回 '+s+'。课件合并式为 '+(2*n+2)+'，含退出检查为 '+(2*n+3)+'。',n+1);
    return t.frames;
  },'',{exercises:[
    blank('sum(5) 按四行计数，含末次判断的总频度是多少？',13,'清零 1 次，检查 6 次，累加 5 次，输出 1 次，共 1+6+5+1=13。',[[12,'套用了课件合并式，少算退出判断。'],[15,'15 是累加结果。']])
  ]});

  const bigO = L('growth-order',complexity,'渐近上界与增长量级','24–31',{
    diagram: 'complexity-growth',
    caption: '从左往右看规模变大，平方曲线比逐项扫描的直线爬得更急。',
    problem: "方阵从 2 阶变成 4 阶，普通矩阵乘法的乘加次数变成几倍？",
    points: ["2 阶有 4 格，每格做 2 次，共 8 次。4 阶有 16 格，每格做 4 次，共 64 次，工作量变为 8 倍。",
      "行数、列数和每格的乘加次数都翻倍。演示里把 n 设为 16，平方项是 256，立方项是 4096，只有前者在 1000 次预算内。"],
    detailTitle: "从三重循环推到规模上限",
    intuition:{paragraphs:['例 1.15 的方阵乘法用左表的一行对上右表的一列，对应位置相乘再相加，得到一个结果格。'],
      mapping:[['行与列的交点','C[i][j]','每格先清零'],['行列中配对的位置','k','每对贡献一个乘积'],['固定时间能做的工作','预算','成本不超过预算就能完成']],
      boundary:'表中的成本是简化模型。增长阶描述大规模趋势，不能单凭它算出实测秒数。'},
    formal:{paragraphs:['渐近上界指规模足够大以后，成本始终被某个固定倍数的参照函数压住。通常选尽量贴近实际增长的上界。对数 log₂n 表示 2 需取多少次方才能得到 n。'],
      formulas:[{expr:'T(n)=O(F(n))',purpose:'忽略机器速度等固定倍数，比较大规模时的增长。',symbols:'T 是成本，F 是非负参照函数。存在常数 c>0 和起点 n₀，使所有 n≥n₀ 都满足 0≤T(n)≤c·F(n)。',why:'从 n=1 开始，常数、一次和二次项都可用相同系数的三次项压住。因此下面逐项和至多为 8n³。',example:'取 F(n)=n³，c=8，n₀=1。n=2 时逐项成本 33，低于 8×8=64。'},
      {expr:'(n+1)+n(n+1)+n²+n²(n+1)+n³ = 2n³+3n²+2n+1',purpose:'按第 27 页五项复核方阵乘法的工作量。',symbols:'依次是行判断、列判断、结果清零、配对位置判断、乘加。n 是阶数。',why:'列判断展开贡献一个平方项，清零再贡献一个，内层判断还贡献一个。课件合并写成 2n³+2n²+2n+1，少了一个 n²。两式最高次项都是 2n³，均为 O(n³)。',example:'n=2 时五项为 3+6+4+12+8=33，课件合并式为 29，相差 4。'},
      {expr:'规模倍率 = a 的 p 次方根',purpose:'估计固定时间内机器提速后的容量。',symbols:'a 为速度倍率，p 为幂次，假设成本正比于 n 的 p 次方。',why:'规模变成原来的 b 倍，成本变为 b 的 p 次方倍。令该倍数等于 a，反求 b。',example:'平方成本提速 10 倍，规模约增至 3.16 倍。立方成本提速 10000 倍，规模约增至 21.54 倍。'}],
      table:{caption:'表 1.5 给定时间内的最大输入量（课件近似值）',headers:['成本','1 秒','1 分','1 小时'],rows:[['n','1000','60000','3600000'],['n log₂n','140','4893','约 200000'],['n²','31','244','1897'],['n³','10','39','153'],['2ⁿ','9','15','21']]}},
    walkthrough:['先取 2 阶矩阵。每个结果格要两次乘加，四格就有八次。阶数翻倍到 4，结果格翻四倍，每格乘加翻倍，共 64 次。','再看表 1.5 的一秒预算 1000。10 的立方正好用完，11 的立方超过预算。指数成本每多一个输入就翻倍，512 能做完，1024 已超限。','表 1.6 固定时间、改变速度。指数成本只能多容纳若干项，翻倍约 3.32 次得到 10，约 13.32 次得到 10000。实际最大整数规模要回代确认。'],
    codeGuide:{vars:[['lg','以 2 为底的对数'],['c','七种模型在同一规模的估算成本'],['budget','允许的操作总量']],decisions:['演示比较单位系数模型，立方列只计乘加。用未舍入的成本判断预算，显示时才保留小数。']},
    summary:{core:'先统计各项，再看最高次项如何随规模增长。',relation:'语句频度给出成本函数，大 O 给出上界。',whenToUse:'预测数据量扩大后哪种算法更容易超预算。',whenNot:'小规模下常数成本也可能决定快慢。',pitfalls:'指数成本提速后增加的是输入项数，别误读为倍数。',examFocus:'按增长从慢到快排列常量、对数、线性、线性对数、平方、立方、指数。',realWorld:'图像矩阵边长翻倍时，朴素方阵乘法要预留八倍乘加预算。',
      table:{caption:'表 1.6 提速估算（S 为各行原规模，忽略取整）',headers:['成本','提速 10 倍','提速 10000 倍'],rows:[['n','10S','10000S'],['n log₂n','小于 10S，随 S 变化','小于 10000S，需回代'],['n²','约 3.16S','100S'],['n³','约 2.15S','约 21.54S'],['2ⁿ','约 S+3.32','约 S+13.32']]}}
  },`
vector<double> costs(int n) {
  // 固定同一个 n，单独比较增长函数。
  double lg=log2(n); // @log
  return {1,lg,double(n),n*lg,1.0*n*n,1.0*n*n*n,pow(2,n)}; // @cost
}
int within(double budget, int n) { // @start
  auto c=costs(n);
  return count_if(c.begin(),c.end(),[=](double x){return x<=budget;}); // @budget
}`,[int('n','输入规模 n',12,1,24),int('budget','操作预算',1000,1,10000000)],({n,budget})=>{
    const t=trace(), lg=Math.log2(n);
    const names=['1','log₂n','n','n log₂n','n²','n³','2ⁿ'], costs=[1,lg,n,n*lg,n**2,n**3,2**n];
    const t3=2*n**3, t2=3*n**2, t1=2*n, t0=1, poly=t3+t2+t1+t0;
    const plotMax = Math.max(8, n);
    const growthPanel=D.curve('拖动 n 观察增长曲线与主导项占比（方阵乘法 T(n) = 2n³ + 3n² + 2n + 1）',{
      n, maxN:plotMax, yCap:Math.max(60, plotMax**3*1.08),
      aria:'不同增长阶随输入规模 n 的变化曲线',
      series:[
        {label:'n³',color:'#dc2626',primary:true,fn:x=>x**3},
        {label:'n²',color:'#d97706',fn:x=>x**2},
        {label:'n log₂n',color:'#2563eb',fn:x=>x*Math.log2(Math.max(1,x))},
        {label:'n',color:'#15803d',fn:x=>x}
      ],
      breakdown:[
        {label:'2n³ = '+t3, pct:t3/poly*100, color:'#dc2626'},
        {label:'3n² = '+t2, pct:t2/poly*100, color:'#d97706'},
        {label:'2n + 1 = '+(t1+t0), pct:(t1+t0)/poly*100, color:'#94a3b8'}
      ],
      note:'当 n = '+n+' 时，总频度 = '+poly+'，其中最高阶项 2n³ 已占 '+(t3/poly*100).toFixed(1)+'%。继续增大 n，低阶项占比趋近于 0，因此大 O 只保留最高阶 n³。'
    });
    t('start','按同一预算比较各增长阶，同时观察方阵乘法求和式在 n = '+n+' 时的主导项占比。',
      growthPanel, facts('', ['输入规模 n',n],['方阵乘法总频度 2n³+3n²+2n+1',poly],['最高阶 2n³ 占比',(t3/poly*100).toFixed(1)+'%'],['操作预算',budget]));
    t('log','先算 log₂('+n+') = '+lg.toFixed(3)+'，用于对数阶和线性对数阶。',growthPanel,facts('', ['log₂n',lg.toFixed(3)]));
    t('cost','把 n = '+n+' 逐一代入 7 种常见增长函数。',growthPanel,table('各增长阶估算操作数',['增长阶','估算操作数'],names.map((v,i)=>[v,+costs[i].toFixed(2)])));
    t('budget','在预算 '+budget+' 内，共有 '+costs.filter(x=>x<=budget).length+' 种增长模型能按时完成。',
      growthPanel,
      table('预算核对（n = '+n+'）',['增长阶','估算操作数','是否在预算内'],
        names.map((v,i)=>[v,+costs[i].toFixed(2),costs[i]<=budget?'预算内':'超出预算']),
        -1, {cellTones: Object.fromEntries(costs.map((c,i)=>[i+',2', c<=budget?'ok':'bad']))}));
    return t.frames;
  },'直接拖动上方滑块改变 n，即可实时看到求和式、主导项占比与曲线同步变化。',{
    slider: {field:'n', label:'拖动规模 n（观察 2n³ 如何吞没低阶项）', min:1, max:24, value:12, step:3},
    presets: [
      {label: '小规模 n = 2（低阶项还明显）', values: {n: 2, budget: 1000}, step: 3},
      {label: '中规模 n = 12（高阶项占优）', values: {n: 12, budget: 1000}, step: 3},
      {label: '大规模 n = 24（低阶项不到 7%）', values: {n: 24, budget: 1000}, step: 3}
    ],
    exercises:[
    choice('当 n 足够大，哪种成本增长最慢？',[
      ['n²','平方比 n log₂n 多一个增长更快的因子 n。'],['n log₂n','对数因子比 n 增长慢。',true],['2ⁿ','每加一项就翻倍，最终超过固定次幂。']
    ],'先把 n² 和 n log₂n 同除以 n，比较 n 与 log₂n。后者增长较慢，而指数最终超过平方，所以选线性对数。'),
    blank('原来立方成本能处理规模 10，速度提高 10000 倍，最大整数规模是多少？',215,'预算变成 1000×10000=10000000。215³=9938375，216³=10077696 已超预算，取 215。',[[216,'最大可行规模必须向下取整。'],[1000,'开平方适用于平方成本，这里要开立方。']])
  ]});

  const cases = L('best-worst-average',complexity,'最好、最坏与平均时间','32–34',{
    diagram: 'complexity-growth',
    caption: '用图里的直线和平方曲线对照冒泡排序的两种输入，再想查找何时能一眼命中。',
    problem: "给 [2,6,4,4,1] 做冒泡排序，为什么比排好序的五项多比 6 次？",
    points: ["从右向左比较，第一趟把 1 移到最左边，得到 [1,2,6,4,4]。再用两趟把 6 移到末尾，最后一趟没有交换。共比 4+3+2+1=10 次。",
      "若本来就有序，首趟比 4 次便停。再试带哨兵查找，从原数组末尾找 4，先比第 5 项的 1，再比第 4 项的 4，第二次就命中。"],
    detailTitle: "提前停止与等概率假设",
    intuition:{paragraphs:['从队尾开始检查相邻两人，较小的向前移动。若整趟都不用交换，所有相邻位置都已有序。查人时也从队尾出发，在入口放一张写着目标的卡片保证停下。'],
      mapping:[['整趟没有换位','noswap 为真','可以提前结束'],['入口卡片','监视哨 r[0]','保证一定遇到相等值'],['真实队员','r[1] 到 r[n]','只有这些位置算查找成功']],
      boundary:'查 9 时五项都不等，第六次在预留的 r[0] 遇到事先写入的 9。这里是监视哨，命中它表示查找失败，返回 −1。'},
    formal:{paragraphs:['固定规模后，最好和最坏分别取所有允许输入中的最小、最大成本。平均成本要按各输入的概率加权。下面只统计键值比较。'],
      formulas:[{expr:'逆序冒泡比较次数 = n(n−1)/2',purpose:'计算例 1.16 中互异元素逆序时的工作量。',symbols:'n 是元素数，每趟把剩余部分的最小值送到前端。',why:'各趟比较数从 n−1 递减到 1，首尾配对求和得到平方阶 O(n²)。已有序时只比第一趟，为线性阶 O(n)。',example:'5 个元素逆序要 4+3+2+1=10 次，升序只要 4 次。'},
      {expr:'成功查找平均比较次数 = (n+1)/2',purpose:'估计例 1.17 等概率成功查找的平均代价。',symbols:'n 为正的记录数，假定键互异且每个位置被查到的概率相同。',why:'从尾向前，末项最好只比 1 次，首项最坏比 n 次。把 1 到 n 的和除以 n，得到首尾的平均值。',example:'5 项时 (1+2+3+4+5)/5=3。失败还要比较一次哨兵，共 6 次，不在上述平均内。'}]},
    walkthrough:['冒泡时从右往左比较。对 [3,2,1] 先换 2 和 1 得 [3,1,2]，再换 3 和 1 得 [1,3,2]。首位已定，下一趟只需比较末两项。','查找时在 r[0] 放 4。对 [2,6,4,4,1] 先比 r[5] 的 1，再比 r[4] 的 4，返回 4。若改查 9，五项全不等，第六次在 r[0] 停下，返回 −1。','普通扫描每轮要先检查下标仍大于 0，再读值。监视哨保证到 0 一定相等，所以循环只比值，退出后才判一次位置。'],
    codeGuide:{vars:[['r','下标从 1 起存真实记录，0 留给监视哨'],['i / j','排序时分别标出本趟目标位置和正在比较的右端'],['noswap','每趟重置为真，一旦交换便置假']],decisions:['令 j 严格大于 i，防止把已排好的前缀或哨兵卷入排序。查找直接使用预留空间，比较计数不含输入准备。']},
    summary:{core:'同一规模的输入可能走不同路径。',relation:'提前停止改变实际频度，最坏上界仍覆盖所有输入。',whenToUse:'常遇到已有序数据时，无交换检查可以省去余下各趟。',whenNot:'不能写入第 0 格时，应保留下标检查。',pitfalls:'失败时有 n 次真实记录比较和一次监视哨比较。',examFocus:'说明是否保证成功、各位置是否等概率。',realWorld:'查最近一次登记记录时从末尾找，重复键会先命中最后一条。'}
  },`
int sentinel(vector<int>& r, int x) {
  int i=int(r.size())-1;
  // 调用者预留第 0 格，让相等条件保证循环停止。
  r[0]=x; // @start
  while(r[i]!=x) --i; // @scan
  return i==0 ? -1 : i; // @found
}
void bubble(vector<int>& r) {
  int n=int(r.size())-1; // @bubbleStart
  for(int i=1;i<n;++i) {
    bool noswap=true; // @pass
    // 从右往左送出最小值，保护第 0 格。
    for(int j=n;j>i;--j) {
      if(r[j]<r[j-1]) { // @compare
        swap(r[j],r[j-1]); noswap=false; // @swap
      }
    }
    if(noswap) break; // @stop
  }
} // @done`,[list('a','序列','2, 6, 4, 4, 1'),int('key','目标键',4,-99999,99999),pick('mode','算法','bubble',{bubble:'带提前结束的冒泡',find:'带哨兵的顺序查找'})],({a,key,mode})=>{
    const t=trace(),n=a.length,r=[mode==='find'?key:'—',...a];
    let count=0;
    if(mode==='find'){
      let i=n,sentinel=0;
      const show=(mark,note)=>t(mark,note,row('r[0] 是监视哨',r,i),
        facts('只检查 r[i] 是否等于目标',['i',i],['真实记录',count],['监视哨',sentinel],['总比较',count+sentinel],['循环内下标检查',0]));
      show('start','写入监视哨 '+key+'，从下标 '+i+' 开始。');
      t.ask(blank('若目标不存在，连监视哨共比较几次？',n+1,'真实记录有 '+n+' 条，再比一次 r[0] 才能停止，共 '+(n+1)+' 次。',[[n,'还漏了使循环停止的相等比较。']]));
      for(;;i--){
        if(i) count++; else sentinel++;
        const hit=r[i]===key;
        show('scan','r['+i+'] 为 '+r[i]+(hit?'，相等，停止。':'，不等，下一步下标减一。'));
        if(hit) break;
      }
      show('found',i?'命中真实记录，返回 '+i+'。':'仅命中监视哨，返回 −1。');
    }else{
      let noswap;
      const show=(mark,note,j)=>t(mark,note,row('r[1] 起为真实记录',r,j),
        facts('键值比较',['noswap',noswap===undefined?'—':String(noswap)],['当前次数',count],['同长度升序',Math.max(0,n-1)],['互异逆序',n*(n-1)/2]));
      show('bubbleStart','从右向左扫描，每趟确定一个最小值。');
      t.ask(choice('完整一趟没有交换，还需要继续吗？',[
        ['可以停','剩余部分相邻项都已按序排列。',true],['必须完成所有趟','忽略了本趟已经检查过全部剩余相邻对。']
      ],'前面已固定的是最小的一段。余下每对左值都不大于右值，由大小关系的传递性，整个数组已有序。'));
      for(let i=1;i<n;i++){
        noswap=true;
        show('pass','第 '+i+' 趟，重置无交换标志。');
        for(let j=n;j>i;j--){
          count++;
          show('compare','比较 '+r[j-1]+' 和 '+r[j]+(r[j]<r[j-1]?'，需要交换。':'，保持原位。'),[j-1,j]);
          if(r[j]<r[j-1]){
            [r[j],r[j-1]]=[r[j-1],r[j]];noswap=false;
            show('swap','较小值左移，本趟已有交换。',[j-1,j]);
          }
        }
        show('stop',noswap?'整趟无交换，提前结束。':'本趟发生交换，下标 '+i+' 已确定。');
        if(noswap) break;
      }
      show('done','排序完成，共比较 '+count+' 次。');
    }
    return t.frames;
  },'',{exercises:[
    blank('7 个互异键，各位置等概率命中，平均比较几次？',4,'从末位到首位分别需 1 到 7 次，合计 28，除以 7 得 4。',[[7,'7 是首位命中的最坏成功次数。'],[8,'8 对应失败并比较监视哨。']])
  ]});

  const loops = L('count-loops',complexity,'单层、嵌套与倍增循环','35–37',{
    diagram: 'complexity-growth',
    caption: '把逐格翻、两两配对和每次翻倍跳格分别对到图中的直线、平方线和对数线。',
    problem: "i 从 1 开始每轮翻倍，条件是 i ≤ 8，能进循环几次？",
    points: ["1 → 2 → 4 → 8 都进循环。下一次 i=16 才失败，共 4 次。",
      "每轮乘 2，执行 k 次后 i=2ᵏ。把上限从 8 翻到 16 只多一轮，而每轮加 1 的循环会多走 8 次。"],
    detailTitle: "比较单层、嵌套和倍增",
    intuition:{paragraphs:['先圈出要数的那一步，再列出哪些下标能让它执行。嵌套循环就是在某一轮内部再完整运行另一段循环。'],
      mapping:[['逐格走','i 加一','经过所有位置'],['每行扫所有列','嵌套 i、j','每个行列组合一次'],['步幅随位置增长','i 翻倍','只经过 2 的整数次幂']],
      boundary:'只有内层次数固定时才能直接相乘。若内层次数随外层变化，要逐轮相加。'},
    formal:{paragraphs:['第 35–37 页只数指定基本操作，即选来衡量工作量的一步。矩阵中清零按格数算，乘加还要算每格内配对的次数。'],
      table:{headers:['操作','次数来源','n=4','阶'],rows:[['单条自增','独立执行','1','O(1)'],['单层','每项一次','4','O(n)'],['双层清零','每行有 n 列','16','O(n²)'],['三重乘加','每格做 n 次','64','O(n³)'],['倍增','访问 1、2、4','3','O(log₂n)']]},
      formulas:[{expr:'次数 = ⌊log₂n⌋ + 1，增长阶为 O(log₂n)',purpose:'求从 1 开始、每轮翻倍且允许等于 n 的循环体次数。',symbols:'n≥1，log₂n 是以 2 为底的对数，⌊ ⌋ 表示向下取整，k 表示已经翻倍的次数。',why:'翻倍 k 次后 i 为 2 的 k 次方。要进入循环，k 最大为 log₂n 向下取整。从 k=0 开始计数还要加 1，常数不改变增长阶。',example:'n=10 时 8≤10<16，最大 k 是 3。k 依次为 0、1、2、3，共 4 次。'}]},
    walkthrough:['n=8 时，i 依次为 1、2、4、8，计数依次变成 1、2、3、4。8 仍满足条件，翻到 16 才退出。','把 n 改成 7，最后能进入的是 4，只执行 3 次。n=0 时首次判断就失败，直接得 0，不对 0 取对数。'],
    codeGuide:{vars:[['kind','选单句、单层、双层、三层或倍增'],['count','代替原操作记录执行次数'],['i、j、k','矩阵的行、列和配对位置']],decisions:['矩阵模式按外层每一行合并展示，避免同一行出现大量重复帧。倍增模式保留每次更新前后的 i。']},
    summary:{core:'循环次数由起点、条件和更新方式一起决定。',relation:'三层计数对应方阵乘法中的乘加项。',whenToUse:'规模每轮乘固定倍数时，可用对数反推轮数。',whenNot:'每轮加固定常数时应按距离和步长计数。',pitfalls:'漏掉起点 1 或把小于等于看成小于都会少算。',examFocus:'拿 2 的幂及其前一个数检验边界。',realWorld:'动态数组容量从 1 开始翻倍，扩到 8 需扩容三次，共经历四种容量。'}
  },`
int countOps(int n,int kind) { // @start
  // 每次自增代表一次选定的基本操作。
  int count=0;
  if(kind==0) ++count; // @once
  if(kind==1) for(int i=0;i<n;++i) ++count; // @linear
  if(kind==2) for(int i=0;i<n;++i) for(int j=0;j<n;++j) ++count; // @square
  if(kind==3)
    for(int i=0;i<n;++i) for(int j=0;j<n;++j)
      for(int k=0;k<n;++k) ++count; // @cube
  if(kind==4) for(int i=1;i<=n;i=2*i) ++count; // @double
  return count; // @done
}`,[int('n','输入规模 n',8,0,40),pick('kind','循环类型','4',{'0':'单条语句','1':'单层','2':'两层','3':'三层乘加','4':'i 每次加倍'})],({n,kind})=>{
    const t=trace(); let count=0;
    const show=(mark,note,k)=>t(mark,note,facts('', ['n',n],['当前 i',k??'—'],['总操作数',count]));
    show('start','计数器清零。');
    if(kind==='0'){count++;show('once','独立语句执行一次。');}
    if(+kind>=1&&+kind<=3){for(let i=0;i<n;i++){const inc=n**(+kind-1);count+=inc;show(['','linear','square','cube'][+kind],'固定外层 i=' + i + '，内部合计执行 '+inc+' 次。',i);}}
    if(kind==='4'){
      let i=1;
      const exit=n===0?1:2**(Math.floor(Math.log2(n))+1);
      t.ask(blank('第一次超过 '+n+' 的 i 是多少？',exit,
        '从 1 开始，满足条件就翻倍，直到严格大于 '+n+'，此时 i 为 '+exit+'。',[[n,'等于 n 仍要进入循环。']]));
      while(i<=n){
        count++;
        show('double','i='+i+' 满足条件，计数增至 '+count+'，随后翻倍为 '+2*i+'。',i);
        i*=2;
      }
      show('done',i+' 已超过 '+n+'，共执行 '+count+' 次。',i);
    }else show('done','共执行 '+count+' 次基本操作。');
    return t.frames;
  },'拖动 n 或点击上方预设，对照单层、嵌套与倍增循环的累计次数。',{
    slider: {field:'n', label:'拖动规模 n', min:1, max:32, value:8},
    presets: [
      {label: '单层循环 O(n)', values: {kind: '1', n: 8}, step: 9},
      {label: '两层嵌套 O(n²)', values: {kind: '2', n: 8}, step: 9},
      {label: '三层乘加 O(n³)', values: {kind: '3', n: 6}, step: 7},
      {label: '每次翻倍 O(log₂n)', values: {kind: '4', n: 16}, step: 6}
    ],
    exercises:[
    blank('i 从 1 起，每次翻倍，条件 i≤32，循环体执行几次？',6,'进入时 i 为 1、2、4、8、16、32。下一次 64 超界，故共 6 次。',[[5,'从 1 到 32 翻倍五次，起点也执行一次。'],[7,'64 只检查条件，不执行循环体。']])
  ]});

  const space = L('space-complexity',complexity,'辅助空间复杂度','38',{
    diagram: 'complexity-growth',
    caption: '借图中常量线和直线想像额外整数槽的增长，这一节把纵轴换成占用的格数。',
    problem: "原地倒置 [3,1,4,2]，交换两对数要两格临时空间吗？",
    points: ["先把 3 放进临时格，首尾交换得到 [2,1,4,3]。这格现在可以再存 1，交换中间两项后得到 [2,4,1,3]。",
      "辅助空间看同时占用的峰值。同一格用了两次，峰值仍是 1；若另开一份长度为 n 的数组，峰值才随 n 增长。"],
    detailTitle: "比较复用一格和另开数组",
    intuition:{paragraphs:['把一排卡片原地翻转，每次借一个空位暂存左端那张。若另铺一排卡槽抄写，两排就会同时占地方。'],
      mapping:[['已有卡片','输入数组 a','进入函数前已存在'],['反复借用的空位','临时变量 temp','每次交换都复用'],['第二排卡槽','辅助数组 b','额外容纳全部元素']],
      boundary:'这里分析辅助空间，即算法运行期间同时占用的额外空间峰值。输入本身单独列出，两种方法都把结果写回原数组。'},
    formal:{paragraphs:['原地操作指直接改写原数据，本例只需固定数量的临时变量。计算增长阶时忽略固定的下标、长度和容器管理开销。'],
      formulas:[{expr:'S(n)=O(f(n))',purpose:'描述输入变大时额外存储需求怎样增长。',symbols:'n 是元素个数，S 是峰值辅助空间，f 是参照函数。',why:'当规模足够大时，若 S 始终不超过 f 的某个固定正倍数，就得到这个上界。复用同一格只需常量空间，另开 n 格则为线性空间。',example:'按额外数据槽计，n=5 时原地版用 1 格，复制版用 5 格。n=10 时分别是 1、10，对应 O(1) 和 O(n)。两版输入均另占 n 格。'}]},
    walkthrough:['取 [3,1,4,2]。先把 3 暂存，末尾的 2 写到首位，再把 3 写到末尾，得到 [2,1,4,3]。复用同一格交换中间两项，得到 [2,4,1,3]。','复制版依次把 2、4、1、3 写入新数组。写回前原数组仍在，两个数组共有 8 个数据槽，其中新增 4 个。','第 4 章会遇到递归，即函数调用自身。调用栈会为每个尚未返回的调用保留现场。若同时有 n 层且每层占固定空间，即使没写新数组也要线性辅助空间。'],
    codeGuide:{vars:[['n / i','数组长度和从左起的位置'],['j','与 i 对称的右侧位置'],['temp / b','原地版暂存一个值，复制版暂存整个逆序结果']],decisions:['原地版只处理前半段，避免交换两遍。奇数长度的中心元素不用动。复制版逐项写回，便于观察两个数组同时存在的时刻。']},
    summary:{core:'数同一时刻额外占用的最大空间。',relation:'执行次数衡量时间，同时保留的状态决定空间。',whenToUse:'允许覆盖原数组且内存紧张时用原地交换。',whenNot:'必须保留原始顺序时，应另存结果并约定是否计算输出空间。',pitfalls:'循环中反复使用同一变量不会累积出 n 个变量。',examFocus:'明确输入、辅助数组和未返回调用各占多少。',realWorld:'内存有限的设备可以原地逆置一段采样数据，避免再分配整段缓冲区。'}
  },`
void reverseData(vector<int>& a, bool keep) {
  int n=int(a.size()); // @start
  if(keep) {
    // 倒序读取时保留原数组，全部读完才写回。
    vector<int> b(n); // @alloc
    for(int i=0;i<n;++i) b[i]=a[n-1-i]; // @save
    for(int i=0;i<n;++i) a[i]=b[i]; // @copy
  } else {
    int temp=0; // @slot
    // 每对只交换一次，复用同一个临时位置。
    for(int i=0;i<n/2;++i) {
      int j=n-1-i;
      temp=a[i]; // @hold
      a[i]=a[j]; // @left
      a[j]=temp; // @right
    }
  }
} // @done`,[list('a','输入','3, 1, 4, 2'),pick('mode','逆置方法','one',{one:'原地交换',keep:'辅助数组'})],({a,mode})=>{
    const t=trace(),s=a.slice(),n=s.length,b=[];
    let peak=0;
    const show=(mark,note,i,j)=>t(mark,note,row('原数组',s,i),row(mode==='keep'?'辅助数组 b':'临时变量 temp',b,j),
      facts('数据槽数（不计下标）',['输入',n],['当前额外',b.length],['额外峰值',peak]));
    show('start','两种方法都把结果写回输入数组。');
    if(mode==='keep'){
      peak=n;b.push(...Array(n).fill(0));
      show('alloc','一次分配 '+n+' 个整数槽。');
      for(let i=0;i<n;i++){
        b[i]=s[n-1-i];
        show('save','从右向左读，写入 b['+i+']。',n-1-i,i);
      }
      for(let i=0;i<n;i++){
        s[i]=b[i];
        show('copy','写回 a['+i+']，辅助数组仍在。',i,i);
      }
    }else{
      peak=1;b.push(0);
      show('slot','预留一个可复用的整数槽。');
      for(let i=0;i<Math.floor(n/2);i++){
        const j=n-1-i;
        b[0]=s[i];show('hold','暂存左端的 '+b[0]+'，防止覆盖后丢失。',i,0);
        s[i]=s[j];show('left','用右端值覆盖左端。',[i,j]);
        s[j]=b[0];show('right','把暂存值写回右端，完成一对交换。',j,0);
      }
    }
    b.length=0;
    show('done','离开分支，临时空间已释放，峰值仍为 '+peak+' 格。');
    return t.frames;
  },'',{exercises:[
    choice('判断题：原地逆置有 n 个输入元素，所以额外数据槽也必须随 n 增长。',[
      ['对','把已有的输入空间也计入了辅助空间。'],['错','交换时只需复用一个临时槽。',true]
    ],'输入原有 n 格。每对交换结束后 temp 可再次使用，同时最多借一格，辅助空间为 O(1)。'),
    blank('逆置 12 个整数，使用等长辅助数组，写回前两个数组合计多少个数据槽？',24,'原数组 12 格仍在，辅助数组也有 12 格，合计 24 格，其中新增 12 格。',[[12,'只算了一份数组，题目问两份合计。']])
  ]});
  D.chapters[1]=[program,data,relations,memory,index,frequency,bigO,cases,loops,space];
})(globalThis.DS);
