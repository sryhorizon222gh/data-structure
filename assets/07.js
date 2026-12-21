(function(D) {
  "use strict";
  const {lesson:L,int,text,ascii,pick,trace,row,table,facts,graph,require:check}=D;
  const basics='图的基本概念', storage='图的存储结构', traversal='遍历与连通性',
    spanning='最小生成树', shortest='最短路径', activity='活动网络';
  const type=pick('kind','图类型','undir',{undir:'无向图',dir:'有向图'});
  const vertices=(value='A B C D E F')=>ascii('ids','顶点名',value,75);
  const edges=(value='A:B A:C B:D C:D B:E E:F')=>ascii('edges','边（起点:终点[:权]）',value,230);
  const source=(value='A')=>ascii('source','起点',value,8);
  const graphHint='顶点名以空格分隔，边写成 A:B 或 A:B:3；用空格分隔多条边。省略权时默认为 1。';
  const parse=({ids,edges},directed=false,weight=true)=>D.graphData(ids,edges,directed,weight);
  const labels=(a,indices)=>indices.map(i=>a[i]);
  const weight=w=>Number.isFinite(w)||typeof w==='string'?w:'∞';
  const node=(g,name)=>{
    const i=g.ids.indexOf(name);
    check(i>=0||!g.ids.length&&!name,'起点名称必须在顶点表中。空图请留空。');
    return i;
  };
  function view(g,directed=false,active=[],chosen=[],showWeights=true){
    return graph('图结构',g.ids,showWeights?g.edges:g.edges.map(e=>e.slice(0,2)),
      {directed,active:labels(g.ids,active),chosen});
  }
  const graphTable=(title,g,a,current=-1)=>table(title,['顶点',...g.ids],a.map((r,i)=>[g.ids[i],...r.map(weight)]),current);

  const bridges=L('seven-bridges',basics,'七桥问题与图建模','2–4',{
    diagram: 'seven-bridges-map',
    caption: '先数图上每块陆地接着几座桥，看看标红的 3、3、5、3 有几个是奇数。',
    problem: "七座桥每座恰好走一次，换个起点就能走完吗？",
    points: ["把陆地当顶点，每座桥画成一条边。四块陆地分别接着 3、3、5、3 座桥，四个顶点的度都是奇数。",
      "经过中间点时，进来和出去的边要成对。只有起点、终点允许各剩一条，所以四个奇度点无法走完。还要检查有边的部分是否连通。"],
    detailTitle: "去掉一座桥后重新数度",
    intuition: {
      "paragraphs": "地图上只需保留桥连接了哪两块陆地。",
      "mapping": [
        [
          "一块陆地",
          "顶点"
        ],
        [
          "一座桥",
          "无向边"
        ]
      ],
      "boundary": "可以省略地图形状与距离。同一对陆地之间的桥必须逐座保留。"
    },
    formal: {
      "paragraphs": [
        "写成 `G = (V, E)`，`V` 是陆地集合，`E` 是桥集合。顶点的度是它接着的桥数。",
        "中途每到一块陆地，必须从另一座尚未使用的桥离开。每组进、出恰好消耗两条边，因此中途顶点必须是偶度。若起终点不同，起点多一次出、终点多一次进，恰好留下两个奇度点；若回到原处，起终点的进出也配成对，奇度点为零。",
        "对所有有边顶点连通的无向图，零个奇度点允许闭合走法，两个奇度点允许从一个走到另一个；还可用“遇到未用边就走成一段回路，再把回路接入已有路线”理解充分性。两个奇点可先临时连成偶度图，构造回路后抽掉临时边。"
      ]
    },
    walkthrough: [
      "演示先从有桥的陆地出发检查连通性，再逐点数桥。",
      "原型 N、S、I、E 的度分别为 3、3、5、3，四个奇点，放宽到无需返回也无法每桥走一次。切换到去掉 S—E 后，只剩 N 和 I 为奇点。"
    ],
    codeGuide: {
      "vars": [
        [
          "adj",
          "每块陆地关联的桥，平行桥各占一个位置"
        ],
        [
          "seen / q",
          "用队列发现所有互通的陆地"
        ],
        [
          "odd",
          "累计奇度点数"
        ]
      ],
      "decisions": "从首个有桥的顶点开始，最后只要求有桥的顶点都已发现。邻接表扫描 O(V+E)，辅助空间 O(V)。"
    },
    summary: {
      "core": "先查连通，再用进出配对判奇偶。",
      "relation": "这里按边计数，后面的 DFS/BFS 按顶点计访问。",
      "whenToUse": "判断每座桥恰走一次的路线是否存在。",
      "whenNot": "若要求每个地点恰到一次，需要另一套判定。",
      "pitfalls": "孤立点无桥可走，平行桥要分别计数。",
      "examFocus": "回到起点要求零个奇度点，开放走法的两端是奇度点。",
      "realWorld": "巡检每一段可双向通行的线路。"
    },
  },String.raw`
pair<bool,int> euler(const vector<vector<int>>& adj,int s) {
  // 先定位有桥的连通部分；无桥顶点不参与路线检查。
  vector<bool> seen(adj.size());
  queue<int> q;
  if(s>=0){seen[s]=true;q.push(s);} // @start
  while(!q.empty()) {
    int u=q.front();q.pop();
    for(int v:adj[u])if(!seen[v]){seen[v]=true;q.push(v);} // @visit
  }
  bool connected=true;int odd=0;
  for(int i=0;i<int(adj.size());++i) {
    if(!adj[i].empty()&&!seen[i])connected=false;
    odd+=adj[i].size()%2; // @degree
  }
  return {connected,odd}; // @done
}
`,[pick('case','桥网','seven',{seven:'七桥原型',trail:'去掉一座桥',cycle:'四点环'}),
    ascii('e','附加桥（可留空）','',55)],({case:example,e})=>{
    const ids=['N','S','I','E'],t=trace();
    const base=example==='cycle'?['N:I','I:S','S:E','E:N']:['N:I','N:I','S:I','S:I','I:E','N:E','S:E'].slice(0,example==='trail'?6:7);
    const all=[...base,...D.words(e,7,4)].map((token,i)=>{
      const [a,b,...extra]=token.split(':');
      check(ids.includes(a)&&ids.includes(b)&&a!==b&&!extra.length,'桥可写成 N:I、S:I 等，端点必须是不同顶点。');
      return [a,b,i];
    });
    const adj=ids.map(()=>[]);
    all.forEach(([a,b])=>{adj[ids.indexOf(a)].push(ids.indexOf(b));adj[ids.indexOf(b)].push(ids.indexOf(a));});
    const seen=new Set(),q=[];
    const start=adj.findIndex(x=>x.length);
    if(start>=0){q.push(start);seen.add(start);}
    const show=(mark,note,i)=>t(mark,note,table('桥与两岸',['桥号','一端','另一端'],all.map(([a,b,j])=>[j+1,a,b])),
      table('顶点度数（N / S 河岸，I / E 岛）',['顶点','桥数','度数奇偶'],ids.map((id,j)=>[id,adj[j].length,adj[j].length%2?'奇':'偶']),i),
      row('已连通顶点',[...seen].map(j=>ids[j])));
    show('start','从一座有桥相连的地点开始检查连通性。');
    while(q.length){
      const i=q.shift();
      for(const j of adj[i])if(!seen.has(j)){seen.add(j);q.push(j);}
      show('visit','从 '+ids[i]+' 沿可用桥访问相邻顶点。',i);
    }
    let odd=0;
    adj.forEach((a,i)=>{odd+=a.length%2;show('degree',ids[i]+' 接 '+a.length+' 座桥，累计奇度点 '+odd+'。',i);});
    const connected=adj.every((a,i)=>!a.length||seen.has(i));
    show('done',!connected?'有桥的地点分属多个分量，无法一次走完。':odd===0?'存在每桥一次并回到起点的回路。':
      odd===2?'存在每桥一次的走法，起点和终点是两个奇度点。':'共有 '+odd+' 个奇度点，无法每桥恰走一次。');
    return t.frames;
  },'', {exercises: [
    {
      "type": "input",
      "prompt": "选“去掉一座桥”，此时能每桥走一次但不能返回。另一端为 I 时，从哪里出发？",
      "answer": "N",
      "derive": "去掉 S—E 后 S 和 E 变为偶度，只有 N、I 为奇度。"
    }
  ]});

  const graphTerms=L('graph-terms',basics,'顶点、边、度、路径与子图','6–12',{
    diagram: 'seven-bridges-map',
    caption: '顺着图上的桥找两端的陆地，再把其中一座桥想成只允许一个方向通行。',
    problem: "A 到 D 走 A → B → C → D，长度是 3 还是 9？",
    points: ["沿途走了三条边，权分别是 3、4、2。按边数计为 3，按权求和是 9。四个顶点都没重复，所以这是简单路径。",
      "若改走 A → C → D，只走两条边，权却是 9+2=11。比较路线前先明确要减少的是边数还是总权。"],
    detailTitle: "从路径回到顶点的度和子图",
    intuition: {
      "paragraphs": "把车站画成点，双向道画成线，单行道画出箭头。",
      "mapping": [
        [
          "车站",
          "顶点"
        ],
        [
          "道路",
          "边或弧"
        ],
        [
          "耗时",
          "边权"
        ]
      ],
      "boundary": "这节演示只接受简单图。"
    },
    formal: {
      "paragraphs": [
        "**顶点与边。** `G=(V,E)` 中，顶点是对象，边记录关联。无向边 A—B 的端点无序；有向边也叫弧，A→B 从弧尾 A 指向弧头 B。直接有边连接的点称为邻接点。权是边附带的数值。",
        "**度。** 无向顶点的度是关联边数；有向顶点的入度数指进来的弧，出度数从它发出的弧。",
        "**简单图与完全图。** 简单图禁自环和重边，有向图允许 A→B、B→A 各一条。完全图补齐所有允许的边或弧。",
        "**路径与回路。** 相继连接的一串顶点构成走法；有向时每一步必须顺箭头。无权长度数边，带权时可累计权。简单路径的顶点不重复；简单回路首尾相同，其余顶点及所走的边不重复。",
        "**子图、连通与生成树。** 取部分顶点和边得到子图，所取边的两端必须保留。无向图任意两点互达就叫连通，极大的连通子图叫连通分量。有向图的强连通要求任意两点沿方向双向可达。无向连通图中，覆盖全部顶点且连通无环的子图叫生成树。"
      ],
      "formulas": [
        {
          "expr": "n(n−1)/2",
          "purpose": "数无向完全图的边",
          "symbols": "n 为顶点数",
          "why": "每点可选 n−1 个邻点，先计 n(n−1) 次；一条边被两端各计一次，除以 2。",
          "example": "n=4 时有 4×3÷2=6 条。"
        },
        {
          "expr": "n(n−1)",
          "purpose": "数有向完全图的弧",
          "symbols": "n 为顶点数",
          "why": "先选弧尾，有 n 种；再选不同的弧头，有 n−1 种；方向确定后每条弧恰出现一次。",
          "example": "n=4 时有 12 条弧。"
        },
        {
          "expr": "Σ deg(v) = 2|E|",
          "purpose": "从度数求无向边数",
          "symbols": "deg(v) 是 v 的度，|E| 是边数",
          "why": "逐点累加度数，每条边恰为两端各贡献 1。",
          "example": "度数 2、2、3、1 的和是 8，故有 4 条边。"
        },
        {
          "expr": "n − 1",
          "purpose": "数生成树的边",
          "symbols": "n 是被覆盖的顶点总数",
          "why": "任选树根。每个非根点沿通往根的唯一路径恰有一条父边，每条树边都对应一个非根点。",
          "example": "覆盖 4 点的生成树有 3 条边。"
        }
      ]
    },
    walkthrough: [
      "默认图逐边给两端加度。路径 A→B→C→D 各段权为 3、4、2，总权 9。",
      "切换有向后试 D C，虽然 C→D 存在，第一步 D→C 仍失败。"
    ],
    codeGuide: {
      "vars": [
        [
          "d[v]",
          "一对计数，分别存入度和出度；无向时两列均为度"
        ],
        [
          "a[u][v] / cost",
          "边权格及整条有效路线的累计权"
        ]
      ],
      "decisions": "用 optional 区分缺边和权为 0 的边。"
    },
    summary: {
      "core": "先确定方向，再数边、度或核对路径。",
      "relation": "握手定理解释七桥的度数总和。",
      "whenToUse": "描述任意连接与路线。",
      "whenNot": "树的父子关系已足够表达时，可直接用树。",
      "pitfalls": "顶点数少一条边仍须验证连通，才能据此判树。",
      "examFocus": "完全有向图按有序端点对计数。",
      "realWorld": "检查单行道路的换乘路线。"
    },
  },String.raw`
struct Edge { int u,v,w; };
vector<pair<int,int>> degree(int n,const vector<Edge>& e,bool dir) {
  vector<pair<int,int>> d(n); // @start
  for(auto [u,v,w]:e) {
    // 每条弧给弧尾贡献出度，给弧头贡献入度。
    ++d[u].second;++d[v].first;
    if(!dir){++d[u].first;++d[v].second;} // @degree
  }
  return d;
}
optional<int> pathCost(const vector<vector<optional<int>>>& a,const vector<int>& path) {
  int cost=0;
  for(int i=1;i<int(path.size());++i) {
    auto w=a[path[i-1]][path[i]];
    // optional 区分缺边与零权边。
    if(!w)return nullopt; // @missing
    cost+=*w; // @walk
  }
  return cost; // @done
}
`,[vertices('A B C D'),edges('A:B:3 B:C:4 A:C:9 C:D:2'),type,ascii('p','路径上的顶点','A B C D',75)],
  ({ids,edges,kind,p})=>{
    const dir=kind==='dir',g=parse({ids,edges},dir),t=trace(),path=D.words(p,12,8),d=g.ids.map(()=>[0,0]);
    check(path.every(x=>g.ids.includes(x)),'路径顶点必须在图中。');
    const chosen=[];
    let cost=0;
    const show=(mark,note,active=[])=>t(mark,note,view(g,dir,active,chosen),
      table('度数',['顶点',dir?'入度':'度',dir?'出度':'关联边数'],d.map((x,i)=>[g.ids[i],...x])),
      facts('', ['完全图边数上界',g.ids.length*(g.ids.length-1)/(dir?1:2)],['当前路径权和',cost]));
    show('start','边的首、尾下标从顶点表取得。');
    for(const [a,b] of g.edges){
      const u=g.ids.indexOf(a),v=g.ids.indexOf(b);
      d[u][1]++;d[v][0]++;
      if(!dir){d[u][0]++;d[v][1]++;}
      show('degree','计入 '+a+(dir?' → ':' — ')+b+' 的度数。',[u,v]);
    }
    for(let i=1;i<path.length;i++){
      const u=g.ids.indexOf(path[i-1]),v=g.ids.indexOf(path[i]),edge=g.neighbors[u].find(e=>e[0]===v);
      if(!edge){show('missing',path[i-1]+' 到 '+path[i]+' 没有这条边。',[u,v]);return t.frames;}
      cost+=edge[1];chosen.push(edge[2]);show('walk','经过 '+path[i-1]+' → '+path[i]+'，加权 '+edge[1]+'。',[u,v]);
    }
    const cycle=path.length>2&&path[0]===path.at(-1)&&new Set(path.slice(0,-1)).size===path.length-1&&new Set(chosen).size===chosen.length;
    show('done',path.length===0?'空路径。':cycle?'这是简单回路。':new Set(path).size===path.length?'这是简单路径。':'路径含重复顶点。');
    return t.frames;
  },graphHint, {exercises: [
    {
      "type": "input",
      "prompt": "5 个顶点的无向完全图有多少条边？",
      "answer": "10",
      "derive": "5 个顶点各有 4 个邻点，5×4÷2=10。"
    },
    {
      "type": "input",
      "prompt": "有向图只有 A→B、B→C。它是否强连通？输入“是”或“否”。",
      "answer": "否",
      "derive": "A 可到 C，C 无法反向到 A，故不满足双向可达。"
    }
  ]});

  function vertexAction(action){
    return Object.assign(action,{sync(els,val){
      if(val==='new'&&els.v.value==='D')els.v.value='E';
      else if(val!=='new'&&els.v.value==='E')els.v.value='D';
    }});
  }

  const matrix=L('adjacency-matrix',storage,'邻接矩阵：建表及顶点和边的修改','14–28',{
    diagram: 'graph-storage-compare',
    caption: '先找左侧矩阵里 A 行 B 列的格子，它对应上方从 A 发往 B 的箭头。',
    problem: "A 到 D 的权是 0，读矩阵时能把这一格跳过吗？",
    points: ["看 A 行。A 到自身的对角格为 0，A 到 B 为 2，A 到 C 为 ∞，A 到 D 为 0。实际邻接点是 B 和 D。",
      "本站用 ∞ 表示无边，零权边也要保留。演示默认查看 B 行，会读出 A 和 C。无向图改一条边时要同时改对称的两个格。"],
    detailTitle: "删除顶点为什么要同时换行和列",
    intuition: {
      "paragraphs": "把顶点同时排在表的左边和上方，像查直达票价。",
      "mapping": [
        [
          "出发点",
          "行"
        ],
        [
          "到达点",
          "列"
        ],
        [
          "两点间的权",
          "交叉格"
        ]
      ],
      "boundary": "矩阵每对顶点只留一个格，演示使用无自环、无重边的图。"
    },
    formal: {
      "paragraphs": [
        "顶点表把名字映射到下标，方阵 `a[u][v]` 保存从 u 到 v 的边权。无向边同时写对称的两个格。",
        "`∞` 表示缺边，代码用 `nullopt`。对角线的 `0` 是约定；其他位置的 `0` 是实际存在的零权边。"
      ]
    },
    walkthrough: [
      "把目标设为 A，逐格扫 A 行：A→A 的 0 跳过，A→B 有权 2，A→C 是 ∞，A→D 也是 0 但必须读出 D。",
      "删 B 时先清 B 的行和列，D 的行和列分别换到 B 的位置，再删末行末列。行交换和列交换之间只展示中间矩阵。"
    ],
    codeGuide: {
      "vars": [
        [
          "name",
          "行列共同使用的顶点顺序"
        ],
        [
          "a",
          "存边的二维表"
        ],
        [
          "u / j",
          "查询行号和当前检测的列号"
        ]
      ],
      "decisions": "删除时行与列必须使用同一顶点排列；删除原末点不必交换。"
    },
    summary: {
      "core": "一格查边，整行查出邻居，整列查入邻居。",
      "relation": "无权版可用 0/1，带权版需独立表示缺边。",
      "whenToUse": "常常查询两点是否相邻，且可负担 O(V²) 存储。",
      "whenNot": "图很大且边少时，优先考虑邻接表。",
      "pitfalls": "零权边应通过“有权值”判断，不能用权是否大于零。",
      "examFocus": "查改边 O(1)，扫邻居和删点搬动 O(V)。",
      "realWorld": "查询站点间的直达票价。"
    },
  },String.raw`
using Cell=optional<int>;
struct Matrix { // @start
  vector<string> name;
  vector<vector<Cell>> a;
  bool directed;
  void addVertex(const string& label) { // @new
    for(auto& r:a)r.push_back(nullopt);
    name.push_back(label);
    a.emplace_back(name.size(),nullopt);
    a.back().back()=0;
  }
  void set(int u,int v,Cell w) {
    a[u][v]=w; if(!directed)a[v][u]=w; // @arc
  }
  vector<int> adjacent(int u) const {
    vector<int> out;
    // 跳过对角线，按有无权值判断边是否存在。
    for(int j=0;j<int(a.size());++j)
      if(j!=u&&a[u][j])out.push_back(j); // @read
    return out; // @done
  }
  void eraseVertex(int u) {
    int last=int(name.size())-1;
    for(int v=0;v<=last;++v)if(v!=u)a[u][v]=a[v][u]=nullopt; // @clear
    // 补洞必须同时重排行和列，使它们仍使用同一套下标。
    if(u!=last) {
      name[u]=name[last];
      swap(a[u],a[last]); // @row
      for(auto& r:a)swap(r[u],r[last]); // @col
    }
    name.pop_back();a.pop_back();
    for(auto& r:a)r.pop_back(); // @shrink
  }
};
`,[vertices('A B C D'),edges('A:B:2 A:D:0 B:C:4 C:D:7'),type,ascii('u','目标 / 起点','B',8),ascii('v','终点 / 新顶点','D',8),
    int('w','新边权',5,-99,99),vertexAction(pick('op','操作','read',{read:'读邻接点',new:'添加顶点',arc:'设置边',edgeDel:'删除边',vertexDel:'删除顶点'}))],
  ({ids,edges,kind,u,v,w,op})=>{
    const dir=kind==='dir',g=parse({ids,edges},dir), t=trace(), a=g.ids.map((_,i)=>g.ids.map((_,j)=>i===j?0:Infinity));
    const number=()=>g.ids.length;
    function current(){
      const e=[];
      for(let i=0;i<number();i++)for(let j=dir?0:i+1;j<number();j++)
        if(i!==j&&Number.isFinite(a[i][j]))e.push([g.ids[i],g.ids[j],a[i][j]]);
      return {ids:g.ids,edges:e};
    }
    const p=g.ids.indexOf(u),q=g.ids.indexOf(v);
    if(op==='new')check(v&&!g.ids.includes(v)&&!/[\s:]/.test(v)&&number()<10,'新顶点名必须唯一且不能含空白或冒号，且总顶点数最多 10。');
    else if(number()||op!=='read')check(p>=0,'目标顶点必须存在。');
    if(op==='arc'||op==='edgeDel')check(q>=0&&p!==q,'边的两端必须是不同的已有顶点。');
    const found=[];
    const matrixPanel=(title,options)=>table(title,['顶点',...g.ids],a.map((r,i)=>[g.ids[i],...r.map(weight)]),-1,options);
    const show=(mark,note,i,options)=>t(mark,note,view(current(),dir,i>=0&&i<number()?[i]:[]),
      matrixPanel('当前矩阵',options),row('从选定行读取的邻居',found));
    const axes=(...indices)=>({highlightRows:indices,highlightCols:indices.map(i=>i+1),activeCells:indices.map(i=>[i,i+1])});
    show('start','以顶点表建立方阵，对角线为 0。');
    for(const [from,to,x] of g.edges){
      const i=g.ids.indexOf(from),j=g.ids.indexOf(to);
      a[i][j]=x;if(!dir)a[j][i]=x;
      show('arc','写入边 '+from+(dir?' → ':' — ')+to+' 的权。',i);
    }
    if(op==='new'){
      a.forEach(r=>r.push(Infinity));g.ids.push(v);
      a.push(g.ids.map((_,j)=>j===number()-1?0:Infinity));
      show('new','增加新顶点和对应的行、列。',number()-1);
    }else if(op==='arc'||op==='edgeDel'){
      a[p][q]=op==='arc'?w:Infinity;if(!dir)a[q][p]=a[p][q];
      show('arc',op==='arc'?'设置边权 '+w+'。':'将该边改为无边。',p);
    }else if(op==='read'){
      if(p>=0){
        show('read','先定位 '+u+' 的整行，再逐列检查。',p,{highlightRows:[p]});
        t.ask({prompt:'扫描邻接行时，遇到非对角的零权格要怎么处理？',options:[
          {id:'edge',label:'把对应顶点记作邻居',correct:true,why:'有限的 0 是实际边权。'},
          {id:'empty',label:'跳过，零代表无边',why:'本演示用 ∞ 表示无边。'}
        ]});
        for(let j=0;j<number();j++){
          const exists=j!==p&&Number.isFinite(a[p][j]);
          if(exists)found.push(g.ids[j]);
          show('read',j===p?'跳过对角线。':exists?'发现邻接顶点 '+g.ids[j]+'，边权 '+a[p][j]+'。':
            '这一格是 ∞，没有通往 '+g.ids[j]+' 的边。',p,{highlightRows:[p],activeCells:[[p,j+1]]});
        }
      }
      show('done','共有 '+found.length+' 个邻接点。',p);
    }else{
      const last=number()-1;
      for(let j=0;j<=last;j++)if(j!==p)a[p][j]=a[j][p]=Infinity;
      show('clear','清掉 '+u+' 行和列中的关联边；对角线的 0 保留。',p,axes(p));
      if(p!==last){
        [a[p],a[last]]=[a[last],a[p]];
        t('row','把末顶点的行移到空位。列还未交换，暂时不按顶点名解读这些格。',
          matrixPanel('行交换后的中间矩阵',{highlightRows:[p,last]}));
        for(const r of a)[r[p],r[last]]=[r[last],r[p]];
        [g.ids[p],g.ids[last]]=[g.ids[last],g.ids[p]];
        show('col','同步交换列和顶点名，末行末列现在是要删除的位置。',p,axes(p,last));
      }
      a.pop();a.forEach(r=>r.pop());g.ids.pop();
      show('shrink','删去最后一行、一列和旧顶点。',p);
    }
    return t.frames;
  },graphHint, {exercises: [
    {
      "type": "input",
      "prompt": "非对角的 A→D 格为 0，D 是否是 A 的出邻居？输入“是”或“否”。",
      "answer": "是",
      "derive": "非对角的有限数值是边权，0 是有效权。"
    }
  ]});

  const adjList=L('adjacency-list',storage,'邻接表、逆邻接表和带权弧结点','29–44',{
    diagram: 'graph-storage-compare',
    caption: '对照左边的矩阵和中间的邻接表，看看 A → B 如何从占一个格子变成记在 A 名下。',
    problem: "A → D 的权是 9，为什么在两张表中挂在不同顶点下面？",
    points: ["查从 A 出发的边，在 A 的出边表中找到 D 和权 9。查谁能到 D，在 D 的逆邻接表中找到 A 和同一个权。",
      "普通邻接表按起点分组，逆邻接表按终点分组。默认图中 A、B 都能到 D，所以 D 的入度为 2。"],
    detailTitle: "比较出边表、逆表和矩阵",
    intuition: {
      "paragraphs": "沿用第 3 章的数组和单链表。顶点表按下标访问，每个顶点用单链表串起自己的邻接项。",
      "mapping": [
        [
          "顶点",
          "数组的一项"
        ],
        [
          "链入口",
          "firstarc"
        ],
        [
          "带权邻接项",
          "adjVex、weight、nextarc"
        ]
      ],
      "boundary": "结点数和矩阵格数是数量对照，单个结点还带权和链接，字节数取决于具体表示。"
    },
    formal: {
      "paragraphs": [
        "有向出邻接表按弧尾挂结点，链长就是出度。逆邻接表按弧头挂结点，结点里的邻点是弧尾，链长就是入度。无向边在两端各记一份。",
        "100 点 150 弧只需 100 个顶点表项和 150 个弧结点；150 条无向边则需 300 个边结点。矩阵对应有 9850 或 9700 个格不存真边，其中 100 格是对角线。"
      ]
    },
    walkthrough: [
      "A→D 的权为 9：出表挂到 A 下，逆表挂到 D 下。看右侧对照中弧结点逐步增长，矩阵格数始终为 16。"
    ],
    codeGuide: {
      "vars": [
        [
          "out[u]",
          "示例用 vector 保存一条邻接序列，PPT 用单链表"
        ],
        [
          "Arc",
          "邻点下标与权；链表版另有 nextarc"
        ]
      ],
      "decisions": "把弧的两个端点对调后即可复用建表步骤构造逆表。"
    },
    summary: {
      "core": "只枚举实际存下的邻接项。",
      "relation": "用第 3 章链表串邻点，用数组定位链头。",
      "whenToUse": "边少或需要反复扫描邻居时。",
      "whenNot": "频繁直接查任意一对端点且图较密时，可选矩阵。",
      "pitfalls": "看到无向链里两份记录，计算物理边数时要除以 2。",
      "examFocus": "有向单张表 E 个结点，无向 2E；建表和存储 O(V+E)。",
      "realWorld": "按站点列出少量直达线路。"
    },
  },String.raw`
struct Edge { int u,v,w; };
using Arc=pair<int,int>; // 目标顶点下标与权值
vector<vector<Arc>> adjacency(int n,const vector<Edge>& es,bool dir,bool reverse) {
  vector<vector<Arc>> out(n); // @start
  for(auto [u,v,w]:es) {
    // 逆表用原弧头定位链，记录的邻点变成原弧尾。
    if(reverse)swap(u,v);
    out[u].push_back({v,w}); // @add
    if(!dir)out[v].push_back({u,w}); // @mirror
  }
  return out; // @done
}
`,[vertices('A B C D'),edges('A:D:9 B:A:7 B:D:10 C:B:8 D:C:5'),
    pick('kind','邻接表示','out',{out:'有向出邻接表',in:'有向逆邻接表',undir:'无向邻接表'})],({ids,edges,kind})=>{
    const dir=kind!=='undir',g=parse({ids,edges},dir),t=trace(),a=g.ids.map(()=>[]);
    const mat=g.ids.map((_,i)=>g.ids.map((_,j)=>i===j?0:'∞'));
    const show=(mark,note,i=-1,edgeIdx=-1,matCells=[])=>{
      const gPanel=view(g,dir,i>=0?[i]:[],edgeIdx>=0?[edgeIdx]:[]);
      if(edgeIdx>=0) gPanel.edgeTones={[edgeIdx]:'next'};
      t(mark,note,
        gPanel,
        D.compare('同一条边在邻接矩阵与邻接表中同步标出',{
          title:'邻接矩阵（V×V = '+g.ids.length**2+' 格）',
          panels:[table('',['顶点',...g.ids],mat.map((rowVals,r)=>[g.ids[r],...rowVals]),-1,{
            activeCells:matCells,
            cellTones:Object.fromEntries(matCells.map(([r,c])=>[r+','+c,'next']))
          })]
        },{
          title:(kind==='in'?'逆邻接表（入弧链）':dir?'出邻接表（出弧链）':'无向邻接表（每边存 2 项）'),
          panels:[table('',['顶点','firstarc → 邻点(权)','链长'],
            a.map((v,j)=>[g.ids[j],v.map(([x,w])=>x+'('+w+')').join(' → ')||'∅',v.length]),i)]
        },'同一条边：矩阵直接写进对应行列格（O(1) 定位但占 V²），邻接表只在起点的链表挂一个弧结点（总计 O(V+E)）。'));
    };
    show('start','每个顶点从空邻接链、全 ∞ 邻接矩阵开始。');
    g.edges.forEach(([u,v,w],idx)=>{
      const ui=g.ids.indexOf(u), vi=g.ids.indexOf(v);
      const from=kind==='in'?vi:ui, to=kind==='in'?u:v;
      mat[ui][vi]=w;
      a[from].push([to,w]);
      show('add','加入边 '+u+(dir?' → ':' — ')+v+'（权 '+w+'）：同步写入矩阵 ['+u+']['+v+']，并在 '+g.ids[from]+' 的链表尾部追加弧结点。',from,idx,[[ui,vi+1]]);
      if(!dir){
        mat[vi][ui]=w;
        a[vi].push([u,w]);
        show('mirror','无向边对称：同步写入矩阵 ['+v+']['+u+']，并在 '+v+' 的链表追加镜像边结点。',vi,idx,[[ui,vi+1],[vi,ui+1]]);
      }
    });
    show('done',kind==='in'?'每条逆邻接链的长度即该顶点的入度。':dir?'每条出邻接链的长度即该顶点的出度。':'每条邻接链的长度即该顶点的度。');
    return t.frames;
  },graphHint+' 无向模式须去掉输入中的反向重复边。', {
    presets: [
      {label: '有向出邻接表（三视图联动）', values: {kind: 'out', edges: 'A:D:9 B:A:7 B:D:10 C:B:8 D:C:5'}, step: 1},
      {label: '有向逆邻接表（按入弧建链）', values: {kind: 'in', edges: 'A:D:9 B:A:7 B:D:10 C:B:8 D:C:5'}, step: 1},
      {label: '无向图（对称矩阵与镜像边结点）', values: {kind: 'undir', edges: 'A:B:7 A:D:9 B:C:8 C:D:5'}, step: 2}
    ],
    exercises: [
    {
      "type": "input",
      "prompt": "100 点、150 条无向边，需要多少个邻接表边结点？",
      "answer": "300",
      "derive": "每条无向边在两个端点各贡献一个结点。"
    },
    {
      "type": "input",
      "prompt": "只需频繁枚举哪些人关注了某账号，选出邻接表还是逆邻接表？",
      "answer": "逆邻接表",
      "derive": "关注方向从关注者指向账号，要沿该账号的入弧链。"
    }
  ]});

  const editAdj=L('adjacency-edit',storage,'有向邻接表的增删与索引更新','45–56',{
    diagram: 'graph-storage-compare',
    caption: '看中间的出邻接表，删 B 时既要擦掉 B 那一行的 B → C，也要从 A 那一行擦掉 A → B。',
    problem: "删掉下标 1 的 B，为什么 A → D 也得改？",
    points: ["先移除 B → D、A → B、C → B。用末顶点 D 补空位，D 的下标从 3 变为 1，D 原来的出边随它一起移动。",
      "A 到 D 这条弧仍在，但弧结点记录的是下标。把目标 3 改成 1 才能找到 D，最后再缩短顶点表。"],
    detailTitle: "逐条检查删点后的编号",
    intuition: {
      "paragraphs": "把出弧表当作关注名单。删掉账号自己的名单只能删掉它发出的关注。",
      "mapping": [
        [
          "账号位置",
          "顶点下标"
        ],
        [
          "关注名单",
          "a[u]"
        ],
        [
          "被关注者位置",
          "arc.first"
        ]
      ],
      "boundary": "弧存的是下标，移动顶点会让指向旧下标的记录失效。"
    },
    formal: {
      "paragraphs": [
        "新增和更新 u→v 先扫 u 的链。若有 v 就更新权，无则加入。删弧时跳过对应记录；链表实现删首结点改链头，删中间则接好前驱和后继。",
        "删 u 后，每条剩余弧的两端仍须存在。先清 a[u]，再扫其余链删除目标为 u 的项；末顶点补洞后，把所有目标为 last 的项改为 u，再缩表。"
      ]
    },
    walkthrough: [
      "默认删 B（下标 1）。先清 B→D，再从 A、C 的链删除指向 B 的项。",
      "D 从 3 搬到 1，D→C 随它的链移动，A→D 的目标编号从 3 改为 1。原位删的是末点时直接缩表。"
    ],
    codeGuide: {
      "vars": [
        [
          "a[u]",
          "弧尾 u 的整条出弧链"
        ],
        [
          "last",
          "搬动前末顶点的下标"
        ],
        [
          "arc.first",
          "需要重定位的弧头下标"
        ]
      ],
      "decisions": "先删除目标为 u 的旧入弧，再用同一编号指代搬来的顶点。删点需扫链，O(V+E)。"
    },
    summary: {
      "core": "删点同时清入弧和出弧，补洞后修下标。",
      "relation": "与矩阵两轴补洞对应，邻接表的弧头靠显式下标定位。",
      "whenToUse": "维护以连续下标组织的有向图。",
      "whenNot": "若外部必须长期引用顶点，可用稳定标识再做映射。",
      "pitfalls": "漏删入弧会把旧边误接到补洞者，漏重定位会留下越界下标。",
      "examFocus": "先移除旧 u 的引用，再把 last 重定位为 u。",
      "realWorld": "删除账号及其所有关注关系。"
    },
  },String.raw`
using Arc=pair<int,int>;
using Adj=vector<vector<Arc>>;
void setArc(Adj& a,int u,int v,optional<int> weight) {
  auto& r=a[u]; // @start
  auto it=find_if(r.begin(),r.end(),[&](Arc x){return x.first==v;});
  if(weight) {
    if(it==r.end())r.push_back({v,*weight}); // @insert
    else it->second=*weight; // @weight
  } else if(it!=r.end())r.erase(it); // @erase
}
void addVertex(Adj& a) { // @new
  a.emplace_back(); // @newDone
}
void deleteVertex(Adj& a,int u) { // @delStart
  // u 的出弧在本链，入弧分散在其他顶点的链里。
  a[u].clear(); // @out
  for(int i=0;i<int(a.size());++i)setArc(a,i,u,nullopt); // @in
  int last=int(a.size())-1;
  if(u!=last) {
    // 搬动弧尾的链后，重写所有把 last 当作弧头的记录。
    a[u]=move(a[last]); // @move
    for(auto& list:a)for(auto& arc:list)
      if(arc.first==last)arc.first=u; // @redirect
  }
  a.pop_back(); // @end
}
`,[vertices('A B C D'),edges('A:B:1 A:D:9 B:D:4 C:B:7 D:C:2'),
    ascii('u','目标 / 弧尾','B',8),ascii('v','弧头','D',8),int('w','权值',6,-99,99),
    vertexAction(pick('op','操作','vertex',{vertex:'删除顶点',insert:'添加或更新弧',erase:'删除弧',new:'添加空顶点'}))],({ids,edges,u,v,w,op})=>{
    const g=parse({ids,edges},true),t=trace(),a=g.neighbors.map(r=>r.map(([j,w])=>[j,w]));
    const p=g.ids.indexOf(u),q=g.ids.indexOf(v);
    if(op==='new')check(v&&!g.ids.includes(v)&&!/[\s:]/.test(v)&&g.ids.length<10,'新顶点名必须唯一且不能含空白或冒号，且最多 10 个顶点。');
    else check(p>=0&&(op==='vertex'||q>=0&&q!==p),'请指定实际存在且不同的弧端点，或指定已有顶点。');
    const show=(mark,note,i,...panels)=>{
      const e=a.flatMap((r,j)=>r.map(([k,w])=>[g.ids[j],g.ids[k],w]));
      t(mark,note,view({ids:g.ids,edges:e},true,i>=0?[i]:[]),
        table('firstarc 链',['下标','顶点','出弧（目标编号:权）'],a.map((r,j)=>[j,g.ids[j],r.map(([k,v])=>k+':'+v).join(' → ')||'∅']),i),...panels);
    };
    show(op==='vertex'?'delStart':op==='new'?'new':'start','每条有向弧只存在于弧尾的出弧表。');
    if(op==='new'){a.push([]);g.ids.push(v);show('newDone','加入一个出弧链为空的顶点。',a.length-1);}
    else if(op==='insert'){
      const arc=a[p].find(([j])=>j===q);
      if(arc)arc[1]=w;else a[p].push([q,w]);
      show(arc?'weight':'insert','得到 '+u+' → '+v+'，权 '+w+'。',p);
    }else if(op==='erase'){
      const count=a[p].length;
      a[p]=a[p].filter(([j])=>j!==q);
      show('erase',count===a[p].length?'这条弧原本不存在。':'在弧尾链移除目标弧。',p);
    }else{
      a[p]=[];show('out','清空目标顶点的出弧。',p);
      a.forEach((r,i)=>{a[i]=r.filter(([j])=>j!==p);});show('in','在其余出弧链去掉指向该点的弧。',p);
      const last=a.length-1;
      if(p!==last){
        show('move','把末顶点 '+g.ids[last]+' 的行移到下标 '+p+'。',p,facts('', ['旧下标',last],['新下标',p]));
        a[p]=a[last];a[last]=[];
        g.ids[p]=g.ids[last];g.ids[last]='（移空）';
        a.forEach(r=>r.forEach(arc=>{if(arc[0]===last)arc[0]=p;}));
        show('redirect','所有指向旧末下标的目标都改到新下标。',p);
      }
      a.pop();g.ids.pop();show('end','缩短顶点表，顶点下标连续。',p);
    }
    return t.frames;
  },graphHint, {exercises: [
    {
      "type": "input",
      "prompt": "A→D 曾存目标 3，D 搬到编号 1 后访问 A 的链就越界。应把 3 改成几？",
      "answer": "1",
      "derive": "D 的新编号为 1；先确保原来指 B 的弧已删除。"
    }
  ]});

  const multiList=L('adjacency-multilist',storage,'一条无向边共用一个结点','57–59',{
    diagram: 'graph-storage-compare',
    caption: '借右侧“两条链共用一个结点”的画法，想象无向边 A—C 同时挂在 A、C 的边链上。',
    problem: "无向边 A—C 只存一份，从 C 出发还能找到它吗？",
    points: ["可以。A 和 C 的边链都接到这个结点。默认插入 B—C 后，C 的链头指向边 2，沿 jLink 又能找到边 0，也就是 A—C。",
      "每次先看 C 是当前边的哪个端点，再选对应的链接。沿错误的链接走，会跑到另一个顶点的边链里。"],
    detailTitle: "沿 C 的关联边核对两个链接",
    intuition: {
      "paragraphs": "给每条边建立一张共享记录，两端的边链都指向它。",
      "mapping": [
        [
          "无向边的两端",
          "iVex、jVex"
        ],
        [
          "两个端点各自链上的下一条边",
          "iLink、jLink"
        ],
        [
          "顶点的第一条边",
          "firstedge"
        ]
      ],
      "boundary": "标记可直接写在共享结点上。删除仍需从两端链上摘除结点。"
    },
    formal: {
      "paragraphs": [
        "边结点包含 `iVex, jVex, iLink, jLink`，也可附带权或标记。`iLink` 指 i 端下一条关联边，`jLink` 指 j 端下一条。读取时固定查询顶点，每到一个结点重新判断它是哪一端。"
      ]
    },
    walkthrough: [
      "默认边按 A—C、A—D、B—C、B—D 编号为 0、1、2、3。边 2 插入时 C 的旧链头是 0，因此边 2 的 jLink 为 0。",
      "查询 C 从边 2 到边 0，再到 −1；边 2 也在 B 的链里，B 走的是它的 iLink。"
    ],
    codeGuide: {
      "vars": [
        [
          "head",
          "每顶点的 firstedge，用边号表示链接"
        ],
        [
          "Edge.i / Edge.j",
          "iVex / jVex 的代码简写"
        ],
        [
          "k",
          "当前共享记录的编号"
        ]
      ],
      "decisions": "把旧链头保存在两个 link 后，再更新两个顶点的链头。"
    },
    summary: {
      "core": "每条物理边一个结点，分别沿两端串入。",
      "relation": "普通无向邻接表每边占两个边结点。",
      "whenToUse": "频繁在无向边上存共享属性或标记。",
      "whenNot": "只需轻量枚举邻点时，普通邻接表更直接。",
      "pitfalls": "固定查询顶点，每一步都重新辨别端点。",
      "examFocus": "空间 O(V+E)，扫某点为 O(deg(v))。",
      "realWorld": "记录双向路线共同的检修状态。"
    },
  },String.raw`
struct Edge { int i,j,iLink,jLink,w; };
void add(vector<int>& head,vector<Edge>& e,int i,int j,int w) {
  int k=e.size(); // @start
  // 一条边只建一个结点，两端用各自的旧链头续接。
  e.push_back({i,j,head[i],head[j],w}); // @edge
  head[i]=head[j]=k; // @heads
}
vector<int> incident(const vector<int>& h,const vector<Edge>& e,int v) {
  vector<int> out;
  for(int k=h[v];k>=0;) {
    out.push_back(k); // @read
    // 固定查询顶点 v，每次看它在当前边的哪一端。
    k=e[k].i==v?e[k].iLink:e[k].jLink;
  }
  return out; // @done
}
`,[vertices('A B C D'),edges('A:C:2 A:D:3 B:C:4 B:D:5'),source('C')],({ids,edges,source})=>{
    const g=parse({ids,edges}),s=node(g,source),t=trace(),h=g.ids.map(()=>-1),a=[],out=[];
    const show=(mark,note,i)=>t(mark,note,view(g,false,s<0?[]:[s],out),
      table('共享边结点',['边号','iVex','jVex','iLink','jLink','权'],a.map(([u,v,il,jl,w],k)=>[k,g.ids[u],g.ids[v],il,jl,w]),i),
      row('顶点 firstedge',h,[],Object.fromEntries(g.ids.map((x,j)=>[j,x]))),row('扫描到的物理边号',out));
    show('start','每个顶点的 firstedge 初始为 −1。');
    for(const [u,v,w] of g.edges){
      const i=g.ids.indexOf(u),j=g.ids.indexOf(v),k=a.length;
      a.push([i,j,h[i],h[j],w]);show('edge','同一物理边结点保存两套后继。',k);
      h[i]=h[j]=k;show('heads','两个端点的 firstedge 指向这个结点。',k);
    }
    for(let k=s<0?-1:h[s];k>=0;){
      out.push(k);const [u,,il,jl]=a[k];show('read','顶点 '+source+' 是此边的 '+(u===s?'i':'j')+' 端，沿对应 link 走。',k);
      k=u===s?il:jl;
    }
    show('done','本顶点关联 '+out.length+' 条边。');
    return t.frames;
  },graphHint, {exercises: [
    {
      "type": "input",
      "prompt": "查询 C 时，边结点的 iVex=A、jVex=C。下一条关联边沿哪个字段找？",
      "answer": "jLink",
      "derive": "C 是该结点的 j 端，沿 jLink 留在 C 的边链。"
    }
  ]});

  const ortho=L('orthogonal-graph',storage,'有向图的十字链表','60–61',{
    diagram: 'graph-storage-compare',
    caption: '看右侧 A → B 那张卡，上方是 A 的出弧链入口，下方是 B 的入弧链入口。',
    problem: "查进入 C 的弧，怎样避开从 C 出发的 C → D？",
    points: ["从 C 的 firstIn 开始，先到 B → C，沿 headLink 再到 A → C。两条弧都以 C 为终点。",
      "出弧要从 firstOut 沿 tailLink 走。每条弧只有一个结点，却能同时出现在起点的出链和终点的入链中。"],
    detailTitle: "按弧头和弧尾切换遍历方向",
    intuition: {
      "paragraphs": "把一张有方向的卡同时挂在发送者的出链和接收者的入链。",
      "mapping": [
        [
          "发送端的首弧",
          "firstOut"
        ],
        [
          "接收端的首弧",
          "firstIn"
        ],
        [
          "同一发送端／接收端的下一张卡",
          "tailLink / headLink"
        ]
      ],
      "boundary": "同一条弧有两个固定角色，沿入链时弧头始终是所查顶点，沿出链时弧尾始终是所查顶点。"
    },
    formal: {
      "paragraphs": [
        "每个顶点保存两种链头，每条弧结点只建一次，保存 tail、head、weight，并通过 tailLink 挂在弧尾的出链上，通过 headLink 挂在弧头的入链上。"
      ]
    },
    walkthrough: [
      "先插 A→C，再插 B→C。C 的 firstIn 指向 B→C，它的 headLink 指向之前的 A→C。",
      "查询 C 的入弧时依次读出 B→C、A→C；C 的出弧 C→D 可从 firstOut 另行找到。"
    ],
    codeGuide: {
      "vars": [
        [
          "a[v].firstOut / firstIn",
          "顶点 v 的两个入口"
        ],
        [
          "arcs[i].tailLink / headLink",
          "沿固定弧尾／固定弧头的后继"
        ]
      ],
      "decisions": "新弧先接上两条旧链，再把两个入口都指向它。"
    },
    summary: {
      "core": "一条弧同时加入一条出链和一条入链。",
      "relation": "出邻接表和逆邻接表共享弧记录。",
      "whenToUse": "需要反复查询有向图中的前驱和后继。",
      "whenNot": "只关心一种方向时，单方向表的结构更简单。",
      "pitfalls": "查入弧始终沿 headLink。",
      "examFocus": "查询时间分别与出度、入度成正比，空间 O(V+E)。",
      "realWorld": "在任务依赖图里同时找前置任务和后继任务。"
    },
  },String.raw`
struct Arc {int tail,head,w,tailLink,headLink;};
struct Vertex {int firstOut=-1,firstIn=-1;};
void insert(vector<Vertex>& a,vector<Arc>& arcs,int u,int v,int w) { // @start
  int i=arcs.size();
  // 先保存弧尾的旧出链头和弧头的旧入链头。
  arcs.push_back({u,v,w,a[u].firstOut,a[v].firstIn}); // @arc
  a[u].firstOut=i; a[v].firstIn=i; // @link
}
vector<int> incoming(const vector<Vertex>& a,const vector<Arc>& arcs,int v) {
  vector<int> out;
  // 弧头一直是 v，因此只沿 headLink 扫描。
  for(int i=a[v].firstIn;i>=0;i=arcs[i].headLink)out.push_back(i); // @read
  return out; // @done
}
`,[vertices('A B C D'),edges('A:C:5 B:C:2 C:D:8 D:A:7'),source('C')],({ids,edges,source})=>{
    const g=parse({ids,edges},true),s=node(g,source),t=trace(),a=g.ids.map(()=>({o:-1,i:-1})),arcs=[],seen=[];
    const show=(mark,note,k)=>t(mark,note,view(g,true,s<0?[]:[s],seen),
      table('顶点头域',['顶点','firstOut','firstIn'],a.map((v,i)=>[g.ids[i],v.o,v.i]),s),
      table('弧结点',['编号','tail','head','weight','tailLink','headLink'],arcs.map(([u,v,w,o,i],j)=>[j,g.ids[u],g.ids[v],w,o,i]),k),row('所选顶点的入弧号',seen));
    show('start','建立两组空链头。');
    for(const [u,v,w] of g.edges){
      const i=g.ids.indexOf(u),j=g.ids.indexOf(v),k=arcs.length;
      arcs.push([i,j,w,a[i].o,a[j].i]);show('arc','弧 '+u+' → '+v+' 记录旧的出入链头。',k);
      a[i].o=a[j].i=k;show('link','让两个链头指向新结点。',k);
    }
    for(let i=s<0?-1:a[s].i;i>=0;i=arcs[i][4]){seen.push(i);show('read','沿 headLink 读取入弧 '+i+'。',i);}
    show('done','已找到 '+seen.length+' 条入弧。');
    return t.frames;
  },graphHint, {exercises: [
    {
      "type": "input",
      "prompt": "在 C 的入链里读到 B→C，沿哪个字段找下一条仍指向 C 的弧？",
      "answer": "headLink",
      "derive": "固定的是弧头 C，下一条入弧沿 headLink 找。"
    }
  ]});

  const graphDfs=L('graph-dfs',traversal,'深度优先搜索与栈','64–70',{
    diagram: 'dfs-vs-bfs-maze',
    caption: '盯住左侧迷宫的实线和红虚线，顺着实线走到尽头，再沿虚线退回还有路可试的岔口。',
    problem: "从 A 到 B 再到 D，D 又连着 B，会不会绕回去？",
    points: ["进入顶点时立即标记。D 看到 B 已访问，就继续找下一个邻接点 C。C 的邻居都已访问，返回 D，再回到 B。",
      "回到 B 后接着扫描余下的邻接点，发现 E、F。按默认边的输入顺序，首次访问为 A B D C E F，返回时不重复输出。"],
    detailTitle: "对照递归调用与显式栈",
    intuition: {
      "paragraphs": "像沿迷宫的一条支路探到底。每到一个岔路口，记下下一个该试的出口，进新路口后立即留下已访问标记。",
      "mapping": [
        [
          "路口",
          "顶点"
        ],
        [
          "墙上的记号",
          "visited[v]"
        ],
        [
          "岔口的探索进度",
          "栈帧 (u, next)"
        ]
      ],
      "boundary": "回溯只恢复上一层的扫描进度，访问标记一直留着。发现次序取决于邻接项的扫描顺序。"
    },
    formal: {
      "paragraphs": [
        "DFS 先标记并访问 u，再依次扫描 u 的邻接点。未访问的 v 立即进入，已访问的 v 跳过。u 扫完后返回调用者，继续它尚未检查的邻点。",
        "只从一个起点搜索时，能到达的点构成搜索树；遍历全图时，依次从仍未标记的点重新开始，得到森林。"
      ]
    },
    walkthrough: [
      "默认从 A 进入 B，再到 D。D 检查 B 时发现 visited[B]=1，继续到 C；C 的 A、D 都已访问，弹出 C 回到 D。",
      "D 扫完后退回 B 并走向 E、F。观察栈里每层保留的 next，最后访问次序为 A B D C E F。"
    ],
    codeGuide: {
      "vars": [
        [
          "visited（C++ 的 seen）",
          "进入顶点时置 1，拦住回边与交叉到已发现的点"
        ],
        [
          "u / next（显式栈的 j）",
          "当前点和下一个待查邻点的零基下标"
        ],
        [
          "stack",
          "从根到当前点的探索路径，栈顶正在执行"
        ]
      ],
      "decisions": [
        "递归由系统保存当前点与循环进度。显式栈必须同时保存 u 和 j，扫描一个邻点后先推进 j，再尝试扩展。",
        "先标记再深入，保证每点至多进入一次。栈空后，只有全图模式会另选未访问点。"
      ]
    },
    summary: {
      "core": "先标记，沿未访问邻点深入，邻点扫描完再回退。",
      "relation": "对应第 6 章先序和第 4 章调用栈。",
      "whenToUse": "检查可达性、构造 DFS 树或寻找连通分量。",
      "whenNot": "按最少边数找无权最短路径时用 BFS。",
      "pitfalls": "弹栈时别清 visited，否则环上的点可能反复进入。",
      "examFocus": "邻接表全遍历 O(V+E)，矩阵 O(V²)，辅助空间 O(V)。",
      "realWorld": "沿目录链接搜集可达页面，同时规避循环引用。"
    },
  },String.raw`
using Adj=vector<vector<int>>;
void dfs(const Adj& a,int u,vector<bool>& seen) { // @recStart
  // 先标记再递归，避免沿无向边或环重入已访问点。
  seen[u]=true;cout<<u<<' '; // @discover
  for(int v:a[u])if(!seen[v])dfs(a,v,seen); // @next
} // @back,recDone
void stackDFS(const Adj& a,int root,vector<bool>& seen) { // @start
  vector<pair<int,size_t>> stack{{root,0}};
  seen[root]=true;cout<<root<<' ';
  while(!stack.empty()){
    auto& [u,j]=stack.back();
    if(j==a[u].size()){stack.pop_back();continue;} // @pop
    // 先推进本层下标，回溯后从尚未检查的位置继续。
    int v=a[u][j++]; // @scan
    if(!seen[v]){seen[v]=true;cout<<v<<' ';stack.emplace_back(v,0);} // @push
  }
} // @done
`,[vertices(),edges(),source(),pick('mode','执行方式','recursive',{recursive:'递归 DFS',stack:'显式栈 DFS'}),
    pick('range','范围','all',{all:'依次遍历所有分量',one:'只从指定点搜索'})],({ids,edges,source,mode,range})=>{
    const g=parse({ids,edges},false,false),s=node(g,source),t=trace(),stack=[],out=[],chosen=[],seen=new Set();
    const recursive=mode==='recursive';
    const frame=(f,state)=>({fn:recursive?'dfs('+g.ids[f.u]+')':'显式栈 · '+g.ids[f.u],
      args:{u:g.ids[f.u]},locals:{'下一待查邻点':f.next+'/'+g.neighbors[f.u].length},state,
      resume:state==='waiting'?'返回后继续检查 '+g.ids[f.u]+' 的第 '+f.next+' 号邻点':undefined});
    const show=(mark,note,i,unwinding=false,popped)=>{
      const gPanel=view(g,false,i>=0?[i]:[],chosen,false);
      gPanel.done=[...seen].filter(v=>v!==i).map(v=>g.ids[v]);
      t(mark,note,gPanel,
        table('visited[] 状态',['顶点','visited'],g.ids.map((v,j)=>[v,seen.has(j)?'已访问(1)':'未访问(0)']),i),
        D.callstack(recursive?'递归调用栈（LIFO：后进先深入）':'显式 DFS 栈（LIFO）',stack.map((f,j)=>frame(f,
          j===stack.length-1?(unwinding?'returning':'active'):'waiting')),{depthLabel:true,popped}),
        row('DFS 访问次序',labels(g.ids,out),[],{},true,Object.fromEntries(out.map((_,k)=>[k,'ok']))));
    };
    let askedSeen=false,askedReturn=false;
    show(mode==='recursive'?'recStart':'start','visited 清零。相邻点按边的输入次序扫描。');
    function enter(u,edge){
      seen.add(u);out.push(u);stack.push({u,next:0});if(edge!==undefined)chosen.push(edge);
      show(mode==='recursive'?'discover':'push','首次发现 '+g.ids[u]+'，标记并进入。',u);
    }
    function compare(f){
      const [v,,k]=g.neighbors[f.u][f.next++];
      const visited=seen.has(v);
      show(recursive?'next':'scan','检查邻点 '+g.ids[v]+(visited?'，已访问，跳过。':'，尚未访问，将进入。'),f.u);
      if(visited&&!askedSeen){
        askedSeen=true;
        t.ask({prompt:g.ids[v]+' 的 visited 已为 1。继续递归进入它，还是跳过？',options:[
          {id:'skip',label:'跳过，继续检查本层的下一个邻点',correct:true,why:'已标记点已进入过，沿环反复进入会破坏终止性。'},
          {id:'enter',label:'再进一次，回溯后清除标记',why:'回溯保留访问标记。'}
        ]});
      }
      return [v,k];
    }
    function leave(f){
      const parent=stack.at(-2), mark=recursive?'back':'pop';
      const resume=parent?'退回 '+g.ids[parent.u]+'，从邻点下标 '+parent.next+' 继续。':'起点的搜索结束，栈已清空。';
      show(mark,g.ids[f.u]+' 的邻点已全部检查，即将回溯。',f.u,true);
      if(parent&&!askedReturn){
        askedReturn=true;
        t.ask({prompt:'弹出 '+g.ids[f.u]+' 后，哪一个顶点继续扫描？',
          answer:g.ids[parent.u],type:'input',derive:'栈顶下面一帧保存了调用者和它的扫描进度。'});
      }
      stack.pop();
      show(mark,resume,parent?.u??-1,false,{...frame(f,'popped'),note:resume});
    }
    function walk(u,edge){
      enter(u,edge);
      const f=stack.at(-1);
      while(f.next<g.neighbors[u].length){const [v,k]=compare(f);if(!seen.has(v))walk(v,k);}
      leave(f);
    }
    function iterative(u){
      enter(u);
      while(stack.length){
        const f=stack.at(-1);
        if(f.next===g.neighbors[f.u].length)leave(f);
        else {const [v,k]=compare(f);if(!seen.has(v))enter(v,k);}
      }
    }
    const starts=s<0?[]:range==='all'?[s,...g.ids.map((_,j)=>j)]:[s];
    for(const j of starts)if(!seen.has(j))(mode==='recursive'?walk:iterative)(j);
    const bfsOrder=(()=>{
      if(s<0) return [];
      const vis=new Set([s]), q=[s], seq=[];
      while(q.length){const u=q.shift();seq.push(g.ids[u]);for(const [v] of g.neighbors[u])if(!vis.has(v)){vis.add(v);q.push(v);}}
      return seq;
    })();
    show(mode==='recursive'?'recDone':'done','已访问 '+out.length+' 个顶点。观察同一张图上 DFS（栈）与 BFS（队列）访问顺序的差异。');
    t.frames.at(-1).panels.push(D.compare('同一张图、同一起点：栈 vs 队列怎样改变顺序',
      {title:'DFS（后进先出栈：一路向深处走）',panels:[row('',labels(g.ids,out),[],{},true)]},
      {title:'BFS（先进先出队列：逐圈向外扩）',panels:[row('',bfsOrder,[],{},true)]},
      '从 A 出发发现 B、C 后：DFS 立刻顺着 B 的新邻点 D 深挖；BFS 先处理同层的 C，再处理 D、E。'));
    return t.frames;
  },'无权边格式为 A:B。边的输入顺序决定邻接点的扫描顺序。', {
    presets: [
      {label: '递归 DFS（默认图）', values: {mode: 'recursive', range: 'all'}, step: 0},
      {label: '显式栈 DFS（看栈如何模拟递归）', values: {mode: 'stack', range: 'all'}, step: 0},
      {label: '直达终点：对照 DFS vs BFS 顺序', values: {mode: 'recursive', range: 'all'}, step: 99}
    ],
    exercises: [
    {
      "type": "input",
      "prompt": "按默认边的输入顺序，DFS 从 A 开始的首次访问序列是什么？用空格分隔。",
      "answer": "A B D C E F",
      "derive": "A 先到 B，B 先到 D，D 到 C；回 B 后才探索 E、F。"
    },
    {
      "type": "input",
      "prompt": "从 C 回到 D 时，应把 visited[C] 改回 0 吗？输入“是”或“否”。",
      "answer": "否",
      "derive": "栈维护正在处理的路径，visited 记录已经发现的全部顶点。回溯只移除栈帧。"
    }
  ]});

  const graphBfs=L('graph-bfs',traversal,'广度优先搜索与队列','71–76',{
    diagram: 'dfs-vs-bfs-maze',
    caption: '从右侧波纹中心往外数，第一圈隔一条边，第二圈隔两条边。',
    problem: "B 和 C 都能到 D，为什么队列里只出现一次 D？",
    points: ["从 A 出发，B、C 入队。处理 B 时先发现 D、E，队列变成 [C,D,E]。轮到 C 时，D 已经标记，直接跳过。",
      "在入队时就标记。从 A 到 D 的最少边数是 1+1=2，F 经 E 到达，距离是 3。不可达点保留 −1。"],
    detailTitle: "逐层检查队列和距离",
    intuition: {
      "paragraphs": "把起点想成水波中心，沿每条边扩散一步。先扩完整个近圈，才轮到更远的一圈。",
      "mapping": [
        [
          "波源",
          "起点 s"
        ],
        [
          "第 k 圈",
          "与起点最少隔 k 条边的点"
        ],
        [
          "发现后等待扩散的点",
          "先进先出队列"
        ]
      ],
      "boundary": "圈数按边数衡量，跟图上画出的几何距离无关；边代价各异时也不能用圈数代替最小总权。"
    },
    formal: {
      "paragraphs": [
        "起点距离置 0。队头出队后扫描其邻点，首次发现就同时记录距离、前驱，并从队尾入队。",
        "处理第 k 层时，新发现的点都排在现有队员后面，距离设为 k+1。若新点还存在更短路线，它本应在更早的一层已被发现，因此首次记录的距离就是无权最短边数。"
      ],
      "formulas": [
        {
          "expr": "dist[v] = dist[u] + 1",
          "purpose": "给首次发现的邻点定层",
          "symbols": "u 为出队点，v 为首次发现的邻点",
          "why": "已知到 u 的最少边数，跨 u—v 再走一条；更短的路线若存在，会从更近的一层先发现 v。",
          "example": "B 的 dist 为 1，B 首次发现 D 时写 dist[D]=2、pred[D]=B。"
        }
      ]
    },
    walkthrough: [
      "A 出队后，B、C 依次入队，都是第 1 层。B 出队时发现 D、E，排到 C 后面。",
      "C 扫到 D 时 D 仍在队里，但 visited[D] 已是 1，所以跳过。随后 D、E 出队，E 找到第 3 层的 F。",
      "最终次序 A B C D E F；沿 F 的前驱倒查 F←E←B←A，反向得到一条最短路径。"
    ],
    codeGuide: {
      "vars": [
        [
          "visited[] / dist[v]",
          "dist 初始为 −1；一旦发现就写非负距离，所以 visited[v] 与 dist[v] >= 0 等价"
        ],
        [
          "queue[]（C++ 的 q）",
          "已发现但尚待扫描邻点的顶点；队头先出，队尾才接收新点"
        ],
        [
          "pred[v]",
          "首次发现 v 的顶点，用来倒推路径"
        ]
      ],
      "decisions": [
        "处理队头时，同层已发现的点都排在新一层的点之前，因而先发现的近圈先处理。",
        "必须在入队时标记。如果等到出队才标，B 已把 D 排到 C 后，C 仍会误以为 D 未发现并再次入队；若反复扩展已发现点，环还可能让队列始终不空。"
      ]
    },
    summary: {
      "core": "按层扩展，发现即标记、记录前驱并入队。",
      "relation": "与二叉树层序同用队列，图还要去重。",
      "whenToUse": "求可达性或无权最短路径。",
      "whenNot": "边的代价不同且目标是总权最小，须按权选算法。",
      "pitfalls": "首次发现后的前驱不被同层的另一个候选覆盖。",
      "examFocus": "邻接表 O(V+E)，辅助空间 O(V)；队空后不可达点仍为 −1。",
      "realWorld": "计算好友网络的最少关系跳数。"
    },
  },String.raw`
pair<vector<int>,vector<int>> bfs(const vector<vector<int>>& a,int s) {
  vector<int> dist(a.size(),-1);
  vector<int> pred(a.size(),-1);
  queue<int> q; // @start
  if(s<0)return {dist,pred}; // 空图没有起点。
  dist[s]=0;q.push(s); // @root
  while(!q.empty()) {
    int u=q.front();q.pop(); // @pop
    for(int v:a[u]) {
      if(dist[v]>=0)continue; // @seen
      // 入队前立即落实发现标记，防止另一条路径重复排队。
      dist[v]=dist[u]+1;pred[v]=u;q.push(v); // @push
    }
  }
  return {dist,pred}; // @done
}
`,[vertices(),edges(),source()],({ids,edges,source})=>{
    const g=parse({ids,edges},false,false),s=node(g,source),d=g.ids.map(()=>-1),pred=g.ids.map(()=>-1),q=[],out=[],chosen=[],t=trace();
    const show=(mark,note,i,...panels)=>{
      const gPanel=view(g,false,i>=0?[i]:[],chosen,false);
      gPanel.done=out.filter(v=>v!==i).map(v=>g.ids[v]);
      gPanel.changed=q.filter(v=>v!==i).map(v=>g.ids[v]);
      t(mark,note,gPanel,
        row('待处理队列（队头出队 → 队尾入队）',labels(g.ids,q),0,
          q.length===1?{0:'队头 / 队尾'}:{0:'队头',[q.length-1]:'队尾'},true),
        table('遍历辅助表',['顶点','visited','距源边数 dist','前驱 pred'],
          d.map((x,j)=>[g.ids[j],x<0?'未访问(0)':'已访问(1)',x<0?'−1（未发现）':x,g.ids[pred[j]]??'∅']),i),
        row('BFS 出队访问次序',labels(g.ids,out),[],{},true,Object.fromEntries(out.map((_,k)=>[k,'ok']))),...panels);
    };
    let asked=false;
    show('start','准备空队列和未发现状态。');
    if(s>=0){d[s]=0;q.push(s);show('root','起点距离为 0，标记后入队。',s);}
    while(q.length){
      const u=q.shift();out.push(u);show('pop','从队首取出 '+g.ids[u]+'。',u);
      for(const [v,,k] of g.neighbors[u]){
        if(d[v]>=0){
          show('seen',g.ids[u]+' 查到 '+g.ids[v]+' 已发现，保留原来的距离和前驱。',v);
          if(!asked&&q.includes(v)){
            asked=true;
            t.ask({prompt:g.ids[pred[v]]+' 已将 '+g.ids[v]+' 标记并入队。现在 '+g.ids[u]+' 也扫到它，该怎么做？',options:[
              {id:'skip',label:'跳过，保留原前驱',correct:true,why:'入队时已写 dist，因此此刻 visited 已是 1。'},
              {id:'push',label:'再入队一次，等出队时才标记',why:'该点还在队列里，等出队才标记会让两条路径各入队一次。'}
            ]});
          }
          continue;
        }
        d[v]=d[u]+1;pred[v]=u;q.push(v);chosen.push(k);
        show('push','首次发现 '+g.ids[v]+'，距离写为 '+d[v]+'。',v);
      }
    }
    const dfsOrder=[], dfsSeen=new Set();
    function collectDfs(u){
      dfsSeen.add(u);dfsOrder.push(u);
      for(const [v] of g.neighbors[u])if(!dfsSeen.has(v))collectDfs(v);
    }
    if(s>=0)collectDfs(s);
    show('done','起点可达 '+out.length+' 个顶点，其余距离仍为 −1。',-1,
      D.compare('同图、同起点、同邻接扫描顺序',
        {title:'DFS',badge:'递归 / 栈',panels:[row('首次访问次序',labels(g.ids,dfsOrder),[],{},true)]},
        {title:'BFS',badge:'先进先出队列',panels:[row('出队访问次序',labels(g.ids,out),[],{},true)]},
        'DFS 沿一条路深入再回溯；BFS 按层推进，首次到达时确定无权最短边数。'));
    return t.frames;
  },'只搜索起点所在分量。将某顶点的所有边移除，可看到该点不可达。', {
    presets: [
      {label: '从头看队列按层扩散', values: {source: 'A'}, step: 0},
      {label: '看 C 扫到已在队中的 D 时为何跳过', values: {source: 'A'}, step: 9},
      {label: '直达终点：对照 BFS vs DFS', values: {source: 'A'}, step: 99}
    ],
    exercises: [
    {
      "type": "input",
      "prompt": "默认图中 C 扫到仍在队列里的 D 时，应再次入队吗？输入“是”或“否”。",
      "answer": "否",
      "derive": "B 发现 D 时已经写 dist[D]=2，visited[D] 为 1。"
    },
    {
      "type": "input",
      "prompt": "默认图中 F 到 A 的最少边数是多少？",
      "answer": "3",
      "derive": "从 F 沿前驱倒查到 A 经过 F—E、E—B、B—A 三条边。"
    }
  ]});

  const components=L('graph-components',traversal,'连通分量、生成森林与强连通','77–78',{
    diagram: 'dfs-vs-bfs-maze',
    caption: '把图里的波纹想成岛上的灯光，它只会顺着能走通的路扩散，越不过没有路的海面。',
    problem: "从 A 已访问到 F，为什么还要再启动一次搜索？",
    points: ["沿无向边可以把 A 到 F 六个点连在一起，G 却没有邻居。从 G 单独启动一次，得到第二个连通分量。",
      "每次只保留首次发现新点的边，第一棵树有五条边，第二棵只有 G。换成有向图，强连通要求两点互相可达。"],
    detailTitle: "用正向与反向可达集合找强连通分量",
    intuition: {
      "paragraphs": [
        "把路能连通的一片岛看作一组。每开一次搜索，只会点亮与本次起点相通的岛。"
      ],
      "mapping": [
        [
          "group",
          "−1 表示尚未归类"
        ],
        [
          "f / b",
          "正图 / 反图的可达名单"
        ],
        [
          "首次发现边",
          "森林中的父子边"
        ]
      ],
      "boundary": "有向图里，去程与回程都要沿箭头；单程可达不足以归为一组。"
    },
    formal: {
      "paragraphs": [
        "无向分量是两两可达的极大顶点集。从一个未归类顶点出发，沿任意路径可达的点都会被搜索覆盖。每个非根顶点只保留首次发现边，因此这一组得到一棵生成树；各组树合起来是生成森林。"
      ],
      "formulas": [
        {
          "expr": "SCC(u) = F(u) ∩ B(u)",
          "purpose": "从正反两次搜索求强连通分量",
          "symbols": "F 是从 u 可达的点，B 是在反图中从 u 可达的点",
          "why": "反图的 u → v 对应原图的 v → u；交集恰好同时满足两个方向",
          "example": "A 与 B 双向可达、B 单向到 C 时，C 只在 F 中"
        }
      ]
    },
    walkthrough: [
      "默认无向图从 A 能走到 F，首次发现边保留 5 条；外层再扫描到 G，把孤点作为第 2 棵树。",
      "切换有向后，A 的正图能到 D、E、F，反图只到 A、B、C；两份名单的交集是第一组。再从 D 和 G 分别搜索。"
    ],
    codeGuide: {
      "vars": [
        [
          "group",
          "−1 表示尚未归类"
        ],
        [
          "f / b",
          "正图 / 反图的可达名单"
        ],
        [
          "首次发现边",
          "森林中的父子边"
        ]
      ],
      "decisions": [
        "外层跳过已经归类的顶点。正反搜索法最坏 O(V(V+E))，空间 O(V+E)；无向图用全局访问标记可做到 O(V+E)。"
      ]
    },
    summary: {
      "core": "无向按可达分组，有向按往返可达分组。",
      "relation": "每个无向分量各自生成一棵树。",
      "whenToUse": "查找岛群或互相依赖的模块。",
      "whenNot": "有向图若要忽略箭头分组，应求弱连通分量。",
      "pitfalls": [
        "一条从 A 到 C 的路径只能证明单程可达。"
      ],
      "examFocus": "会从首次发现边画出森林，并把孤立点单独成组。",
      "realWorld": "识别互相引用的软件模块。"
    }
  },String.raw`
void dfs(const vector<vector<int>>& a,int u,vector<bool>& seen) {
  seen[u]=true; // @visit
  for(int v:a[u])if(!seen[v])dfs(a,v,seen);
}
vector<int> components(const vector<vector<int>>& g,const vector<vector<int>>& rev,bool directed) {
  int n=g.size(),c=0;
  vector<int> group(n,-1); // @start
  // 每次从一个尚未归类的点开始，直到全图都有编号。
  for(int i=0;i<n;++i)if(group[i]<0) {
    vector<bool> f(n),b(n);
    dfs(g,i,f);
    if(directed)dfs(rev,i,b); // @reverse
    for(int j=0;j<n;++j)if(f[j]&&(!directed||b[j]))group[j]=c; // @mark
    ++c;
  }
  return group; // @done
}
`,[vertices('A B C D E F G'),edges('A:B B:C C:A C:D D:E E:F F:D'),type],({ids,edges,kind})=>{
    const dir=kind==='dir',g=parse({ids,edges},dir,false),t=trace(),n=g.ids.length,rev=g.ids.map(()=>[]),group=Array(n).fill(-1),chosen=[];
    g.edges.forEach(([u,v],k)=>rev[g.ids.indexOf(v)].push([g.ids.indexOf(u),1,k]));
    const show=(mark,note,i,active=[])=>t(mark,note,view(g,dir,active,chosen,false),
      table('分量编号',['顶点','分量'],group.map((c,j)=>[g.ids[j],c<0?'待归类':c]),i));
    show('start','所有顶点尚未归类。');
    let c=0;
    function reach(adj,u,seen,back=false){
      seen.add(u);show(back?'reverse':'visit',(back?'在反图可达 ':'在原图可达 ')+g.ids[u]+'。',u,[...seen]);
      for(const [v,,k] of adj[u])if(!seen.has(v)){
        if(!dir)chosen.push(k);
        reach(adj,v,seen,back);
      }
    }
    for(let i=0;i<n;i++)if(group[i]<0){
      const f=new Set(),b=new Set();
      reach(g.neighbors,i,f);
      if(dir)reach(rev,i,b,true);
      const set=[...f].filter(j=>!dir||b.has(j));
      set.forEach(j=>{group[j]=c;});
      show('mark','标记第 '+c+' 个'+(dir?'强连通':'连通')+'分量。',i,set);c++;
    }
    show('done','共 '+c+' 个'+(dir?'强连通':'连通')+'分量。');
    return t.frames;
  },'有向模式对照两次可达集合，无向模式观察高亮的生成树边。', {exercises: [
    {
      "type": "input",
      "prompt": "默认无向图有几棵生成树？",
      "answer": "2",
      "derive": "A 到 F 共一组，孤点 G 自成一组。"
    }
  ]});

  const prediction=(prompt,answer,derive)=>({type:'input',prompt,answer,derive});
  const network=[vertices(),edges('A:B:34 A:C:46 A:F:19 B:E:12 C:D:17 C:F:25 D:E:38 D:F:25 E:F:26')];
  const cuts=L('mst-cut',spanning,'生成树与最小生成树的割性质','79、81–82',{
    diagram: 'mst-kruskal-vs-prim',
    caption: '看右图把 A 圈成一侧，先只比较一头在圈内、一头在圈外的光缆。',
    problem: "把 A、F 放在一侧，A—F 只有 19，为什么不能拿它跨过去？",
    points: ["A 和 F 已在同一侧。只有两端分属两侧的边才跨过这道割。F—C 和 F—D 都跨割，权同为 25，是最轻的两条。",
      "任选其中一条，都存在包含它的最小生成树。并列说明选择可能不同，不能据此断言每棵最优树都含这两条边。"],
    detailTitle: "用加边成环、删边换树说明原因",
    intuition: {
      "paragraphs": [
        "把城市分成两边，圈内圈外都有人。至少要架一条跨界线路，先比较这类线路的报价。"
      ],
      "mapping": [
        [
          "in",
          "标记顶点所属侧"
        ],
        [
          "choices",
          "当前并列最轻的跨割边"
        ]
      ],
      "boundary": "割必须把顶点分成两个非空集合；最小生成树要求原图连通。"
    },
    formal: {
      "paragraphs": [
        "包含全部 n 个顶点、连通且无环的子图恰有 n−1 条边。最小生成树在所有这样的子图中取总权最小者。跨割最轻边至少属于一棵最小生成树。"
      ]
    },
    walkthrough: [
      "假设每棵最优树都漏了这条最轻跨割边 e。取一棵最优树 T，加 e 后，e 与原树两端之间的唯一路径形成一环。",
      "沿原树路径从割的一边走到另一边，必再遇到一条跨割边 f。删 f 仍连通且无环，并且 e 的权不大于 f。",
      "新树含 e、总权至多与 T 相同，因 T 已最优，新树也最优，推翻假设。相等时允许多套同价方案。"
    ],
    codeGuide: {
      "vars": [
        [
          "in",
          "标记顶点所属侧"
        ],
        [
          "choices",
          "当前并列最轻的跨割边"
        ]
      ],
      "decisions": [
        "只扫描两端所属侧不同的边，发现更低报价就清空旧候选，扫描耗时 O(E)。"
      ]
    },
    summary: {
      "core": "跨割轻边可安全纳入某棵最优树。",
      "relation": "MST 优化全网选边总权；最短路径优化从源点到各终点的单程距离。例：A—B=2、B—C=2、A—C=3，MST 总权 4，但 A 到 C 最短是直达的 3。",
      "whenToUse": "求无向网络的总建设代价。",
      "whenNot": "求从某地出发的最短路程。",
      "pitfalls": [
        "并列轻边各自可属于某棵 MST，不能保证全部同时入选。"
      ],
      "examFocus": "换掉的边也要跨同一个割，才能比较权值。",
      "realWorld": "铺设城市骨干光缆。"
    }
  },String.raw`
struct Edge{int u,v,w;};
vector<int> lightest(const vector<Edge>& e,const vector<bool>& in) {
  vector<int> choices; // @start
  for(int i=0;i<int(e.size());++i) {
    auto [u,v,w]=e[i];
    // 只有跨割边参与报价比较。
    if(in[u]==in[v])continue; // @skip
    if(!choices.empty()&&w<e[choices[0]].w)choices.clear(); // @low
    if(choices.empty()||w==e[choices[0]].w)choices.push_back(i); // @take
  }
  return choices; // @done
}
`,[...network,ascii('u','割的 U 侧顶点','A F',55)],({ids,edges,u})=>{
    const g=parse({ids,edges}),t=trace(),U=new Set(D.words(u,10,8)),best=[];
    check(U.size>0&&U.size<g.ids.length&&[...U].every(x=>g.ids.includes(x)),'U 须为顶点集合的非空真子集。');
    const active=[...U].map(x=>g.ids.indexOf(x));
    const show=(mark,note)=>t(mark,note,view(g,false,active,best),row('U 侧',[...U]),row('V−U 侧',g.ids.filter(x=>!U.has(x))),
      row('目前最轻的跨割边',best.map(k=>g.edges[k].join(':'))));
    show('start','按指定 U 划开顶点集合。');
    g.edges.forEach(([u,v,w],k)=>{
      if(U.has(u)===U.has(v)){show('skip',u+' — '+v+' 在割的同一侧，跳过。');return;}
      if(best.length&&w<g.edges[best[0]][2]){best.length=0;show('low','发现更小的跨割权值 '+w+'，清空旧候选。');}
      if(!best.length||w===g.edges[best[0]][2]){best.push(k);show('take','记入最轻候选 '+u+' — '+v+'。');}
      else show('low','跨割边 '+u+' — '+v+' 的权 '+w+' 高于当前最轻值。');
    });
    show('done',best.length?'最轻跨割权为 '+g.edges[best[0]][2]+'，连通图中每条最轻候选都可属于某棵 MST。':'两侧没有跨割边，图不连通。');
    t.frames.at(-1).panels.push(D.compare('同一张三点网络',
      {title:'最小生成树',panels:[facts('连通全网',['选边','A—B(2)、B—C(2)'],['总权',4])]},
      {title:'最短路径',panels:[facts('从 A 到 C',['路径','A—C'],['距离',3])]},
      '两种问题比较的目标分别是已选边总权和单程路径权。'));
    return t.frames;
  },graphHint, {exercises: [
    {
      "type": "input",
      "prompt": "A—B=2、B—C=2、A—C=3，MST 的总权是多少？",
      "answer": "4",
      "derive": "取两条权为 2 的边；A 到 C 的单程最短距离仍为 3。"
    }
  ]});

  const kruskal=L('kruskal',spanning,'Kruskal：最小堆与并查集','83–102',{
    diagram: 'mst-kruskal-vs-prim',
    caption: '看左图，按全图报价从小到大挑线，每挑一次就看看两端是否早已通网。',
    problem: "C—F 和 D—F 都重 25，为什么一条收下，另一条跳过？",
    points: ["先选 B—E(12)、C—D(17)、A—F(19)。按输入顺序再选 C—F，D 和 F 已能沿 D—C—F 相通，再接 D—F 就成环。",
      "并查集用根是否相同判断连通。再选 E—F(26)，六点用五条边连通，总权 99。课件先取 D—F，同权换边不改变总权。"],
    detailTitle: "逐次检查堆顶和集合合并",
    intuition: {
      "paragraphs": [
        "沿用第 6 章的最小堆取最低报价，用并查集记录已接通的村群。"
      ],
      "mapping": [
        [
          "heap / q",
          "全图剩余边的最小堆"
        ],
        [
          "p",
          "根上存负大小，非根存父下标"
        ],
        [
          "out / chosen",
          "已经选入森林的边"
        ]
      ],
      "boundary": "堆顶保证最轻，堆数组内部只满足父子堆序；报价相等时演示按输入顺序出堆。"
    },
    formal: {
      "paragraphs": [
        "同根时已有连接两端的树路径，新边会闭环。异根时，以其中一个分量为割的一侧，此边是仍可合并的最轻跨割边；此前跳过的同根边两端仍在同一分量，不会成为现在的跨割边。因此割性质让本次合并可延续到最优解。"
      ]
    },
    walkthrough: [
      "先选 B—E(12)、C—D(17)、A—F(19)，得到 {B, E}、{C, D}、{A, F}。",
      "课件同权先取 D—F 再跳过 C—F。演示按输入次序先取 C—F(25)，然后跳过 D—F，留意树中哪条路径与它闭合。",
      "E—F(26) 合并最后两组，选满 5 条，总权 99。"
    ],
    codeGuide: {
      "vars": [
        [
          "heap / q",
          "全图剩余边的最小堆"
        ],
        [
          "p",
          "根上存负大小，非根存父下标"
        ],
        [
          "out / chosen",
          "已经选入森林的边"
        ]
      ],
      "decisions": [
        "根查找时压缩路径，合并时让小树挂到大树；连通图选够 n−1 条就停止。"
      ]
    },
    summary: {
      "core": "最轻异根边合并分量。",
      "relation": "Prim 维护一棵向外长的树，Kruskal 同时合并多棵树。",
      "whenToUse": "稀疏无向图，堆操作 O(E log E)，空间 O(V+E)。",
      "whenNot": "有向图的单源路由。",
      "pitfalls": [
        "判断成环要看两端的根，已有路径可能绕经多个顶点。"
      ],
      "examFocus": "手推每条出堆边、集合状态和累计权重；断开时输出最小生成森林。",
      "realWorld": "选择总铺设成本最低的骨干线路。"
    }
  },String.raw`
struct Edge { int u,v,w; };
int root(vector<int>& p,int x) {
  return p[x]<0?x:p[x]=root(p,p[x]);
}
vector<int> kruskal(int n,const vector<Edge>& e) {
  using Item=pair<int,int>;
  priority_queue<Item,vector<Item>,greater<Item>> q;
  for(int i=0;i<int(e.size());++i)q.emplace(e[i].w,i); // @start
  vector<int> p(n,-1),out;
  while(!q.empty()&&int(out.size())+1<n) {
    auto [w,k]=q.top();q.pop(); // @pop
    int i=root(p,e[k].u),j=root(p,e[k].v); // @find
    // 同根意味着森林中已有连接两端的路径。
    if(i==j)continue; // @skip
    if(p[i]>p[j])swap(i,j);
    p[i]+=p[j];p[j]=i;
    out.push_back(k); // @take
  }
  return out; // @done
}
`,network,({ids,edges})=>{
    const g=parse({ids,edges}),t=trace(),heap=[],chosen=[],p=g.ids.map(()=>-1);
    let cost=0;
    const less=(a,b)=>g.edges[a][2]<g.edges[b][2]||g.edges[a][2]===g.edges[b][2]&&a<b;
    const root=i=>p[i]<0?i:(p[i]=root(p[i]));
    const groups=()=>{
      const sets=new Map();
      g.ids.forEach((id,j)=>{
        while(p[j]>=0)j=p[j];
        if(!sets.has(j))sets.set(j,[]);
        sets.get(j).push(id);
      });
      return sets;
    };
    let current=-1,asked=false;
    function pop(){
      const top=heap[0],last=heap.pop();
      if(heap.length){
        heap[0]=last;
        for(let i=0;2*i+1<heap.length;){
          let j=2*i+1;if(j+1<heap.length&&less(heap[j+1],heap[j]))j++;
          if(!less(heap[j],heap[i]))break;
          [heap[i],heap[j]]=[heap[j],heap[i]];i=j;
        }
      }
      return top;
    }
    const show=(mark,note,active=[])=>t(mark,note,view(g,false,active,chosen),
      table('当前考察与堆中待选边',['状态','边','权'],
        [...(current<0?[]:[[mark==='skip'?'跳过':mark==='take'?'采纳':'当前考察',...g.edges[current]]]),
          ...heap.map((k,i)=>[i===0?'堆顶':'待选',...g.edges[k]])].map(([state,a,b,w])=>[state,a+' — '+b,w]),
        current>=0||heap.length?0:-1),
      facts('当前连通分量',['成员集合',[...groups().values()].map(set=>'{'+set.join(', ')+'}').join('  ')||'∅']),
      table('并查集',['顶点','parent / 负大小'],p.map((x,j)=>[g.ids[j],x])),
      row('已纳入的边',chosen.map(k=>g.edges[k].join(':'))),facts('', ['总权',cost],['边数',chosen.length]));
    g.edges.forEach((e,k)=>{
      heap.push(k);
      for(let i=heap.length-1;i>0;){
        const j=(i-1)>>1;if(!less(heap[i],heap[j]))break;
        [heap[i],heap[j]]=[heap[j],heap[i]];i=j;
      }
    });
    show('start','将边逐条压入最小堆，每个顶点先自成一组。');
    while(heap.length&&chosen.length+1<g.ids.length){
      const k=pop(),[u,v,w]=g.edges[k],a=g.ids.indexOf(u),b=g.ids.indexOf(v);
      current=k;
      show('pop','抽取当前最轻边 '+u+' — '+v+'，权 '+w+'。',[a,b]);
      let i=root(a),j=root(b);
      show('find','两端的代表元是 '+g.ids[i]+' 与 '+g.ids[j]+'。',[i,j]);
      if(i===j){
        if(!asked){
          t.ask(prediction('两端同根，这条边应“采纳”还是“跳过”？','跳过','同一分量内已有唯一树路径，闭合该路径就会成环。'));
          asked=true;
        }
        const path=[];
        function findPath(x,prev){
          path.push(g.ids[x]);
          if(x===b)return true;
          for(const [v,,edge] of g.neighbors[x])if(v!==prev&&chosen.includes(edge)&&findPath(v,x))return true;
          path.pop();return false;
        }
        findPath(a,-1);
        show('skip',u+' — '+v+' 同属 {'+groups().get(i).join(', ')+'}，加入会闭合 '+[...path,u].join(' — ')+'。',[a,b]);
        continue;
      }
      if(p[i]>p[j])[i,j]=[j,i];
      p[i]+=p[j];p[j]=i;chosen.push(k);cost+=w;
      show('take','合并分量并保留该边。',[a,b]);
    }
    current=-1;
    const complete=chosen.length===g.ids.length-1;
    show('done',!g.ids.length?'空图无生成树。':complete?'已生成最小生成树，总权 '+cost+'。':'原图不连通，得到最小生成森林，总权 '+cost+'。');
    return t.frames;
  },graphHint, {exercises: [
    {
      "type": "input",
      "prompt": "默认推演选完 B—E、C—D、A—F 后有几个连通分量？",
      "answer": "3",
      "derive": "三条边各把两个孤点并成一组。"
    },
    {
      "type": "input",
      "prompt": "默认推演中 D—F 出堆后是“采纳”还是“跳过”？",
      "answer": "跳过",
      "derive": "C—D 和 C—F 已构成 D 到 F 的路径。"
    }
  ]});

  const prim=L('prim',spanning,'Prim：closearc 与最轻外连边','103–112',{
    diagram: 'mst-kruskal-vs-prim',
    caption: '看右图从 U={A} 起步，先挑跨出圈子的边 1，再把它另一头的村拉进圈里。',
    problem: "从 A 开始接入 F 后，D 的候选边为什么又从 25 降到 17？",
    points: ["先接 A—F(19)。C、D 都能用 25 接到 F，按顶点顺序先选 C。现在能从 C 经权 17 的边接 D，就把 D 的连接点换成 C。",
      "只比较把新点接到树上的单条边。接着选 D、E、B，五条边总权 19+25+17+26+12=99。若还有外部点却无边可接，原图不连通。"],
    detailTitle: "逐项更新 closearc 中的连接点",
    intuition: {
      "paragraphs": [
        "每个圈外城市保存一张最低直连报价卡。新城市加入后，只需把它报出的价格和以前的最低价比较。"
      ],
      "mapping": [
        [
          "inc / in",
          "当前 U"
        ],
        [
          "low / near",
          "分别对应 lowweight / nearvertex"
        ],
        [
          "link",
          "把报价来源对应到图上的边"
        ]
      ],
      "boundary": "报价只算一根跨割光缆；用独立的入圈标记，允许零权边。"
    },
    formal: {
      "paragraphs": [
        "U 内的已选边始终组成一棵树。圈外每个点各保留一条最轻外连边，取所有报价的最小值便得到整个割的最轻边。它安全，且只引入一个新点。"
      ],
      "formulas": [
        {
          "expr": "lowweight[v] = min_{u∈U, u—v∈E} w(u,v)",
          "purpose": "维护每个圈外点的最便宜接线",
          "symbols": "nearvertex[v] 保存提供该权值的圈内点",
          "why": "加入新点只新增这一点发出的候选边，旧最优报价可以保留",
          "example": "F 入圈后，C 从 A 的报价 46 改为 F 的 25。"
        }
      ]
    },
    walkthrough: [
      "从 A 开始，先选 A—F(19)；用 F 刷新 C、D、E 的报价。",
      "C 与 D 都报 25，默认按照顶点顺序先选 C，再用 C—D(17) 降低 D 的报价。",
      "随后接 E 和 B，最小总权 99；若仍有圈外点却没有有限报价，说明原图不连通。"
    ],
    codeGuide: {
      "vars": [
        [
          "inc / in",
          "当前 U"
        ],
        [
          "low / near",
          "分别对应 lowweight / nearvertex"
        ],
        [
          "link",
          "把报价来源对应到图上的边"
        ]
      ],
      "decisions": [
        "用线性扫描选报价最小的圈外点，从其邻接表刷新报价。"
      ]
    },
    summary: {
      "core": "加点前比各条单边的成本。",
      "relation": "与 Kruskal 同样依赖割性质；Dijkstra 的候选值则要加起点到当前点的累计路径长。",
      "whenToUse": "稠密无向图；简单图中线性扫描版 O(V²)，辅助空间 O(V)。",
      "whenNot": "非连通图不能从一个起点扩出全图的生成树。",
      "pitfalls": [
        "比较 C—D 的 17 时不要加 A 到 C 的路径长。"
      ],
      "examFocus": "会写 closearc 两列，并解释每次刷新的来源。",
      "realWorld": "从现有网络向外增设接入线路。"
    }
  },String.raw`
using Adj=vector<vector<pair<int,int>>>;
vector<pair<int,int>> prim(const Adj& g,int s) {
  int n=g.size(),u=s;
  vector<long long> low(n,numeric_limits<long long>::max());
  vector<int> near(n,-1);
  vector<bool> in(n);
  vector<pair<int,int>> picked; // @start
  // low 只保存跨割的单边报价，in 单独标记是否入圈。
  for(int t=0;t<n;++t) {
    in[u]=true; // @choose
    if(near[u]>=0)picked.emplace_back(near[u],u); // @take
    for(auto [v,w]:g[u])if(!in[v]&&w<low[v]){
      low[v]=w;near[v]=u; // @update
    }
    u=-1;
    for(int j=0;j<n;++j)
      if(!in[j]&&low[j]<numeric_limits<long long>::max()&&(u<0||low[j]<low[u]))u=j; // @scan
    if(u<0)break; // @stop
  }
  return picked; // @done
}
`,[...network,source()],({ids,edges,source})=>{
    const g=parse({ids,edges}),s=node(g,source),t=trace(),inc=new Set(),low=g.ids.map(()=>Infinity),near=g.ids.map(()=>-1),link=g.ids.map(()=>-1),chosen=[];
    let cost=0,u=s,asked=false;
    const show=(mark,note,i,options={})=>t(mark,note,view(g,false,[...inc],chosen),
      facts('割的两侧',['U',labels(g.ids,[...inc]).join(', ')||'∅'],['V − U',g.ids.filter((_,j)=>!inc.has(j)).join(', ')||'∅']),
      table('closearc',['顶点','状态','lowweight','nearvertex'],low.map((w,j)=>[g.ids[j],inc.has(j)?'已加入':'候选',weight(w),g.ids[near[j]]??'∅']),i,options),
      facts('', ['已选总权',cost]));
    show('start','选起点，closearc 为空，权为 ∞。');
    while(u>=0){
      inc.add(u);show('choose','把 '+g.ids[u]+' 加到 U。',u);
      if(link[u]>=0){chosen.push(link[u]);cost+=low[u];show('take','选中它的最轻跨割边。',u);}
      for(const [v,w,k] of g.neighbors[u])if(!inc.has(v)&&w<low[v]){
        const old=low[v];
        low[v]=w;near[v]=u;link[v]=k;
        show('update',g.ids[u]+' — '+g.ids[v]+' 的单边报价 '+w+' 低于 '+weight(old)+'，刷新报价。',v,
          {cellChanges:[{r:v,c:2,from:weight(old),to:w,tone:'ok'}]});
      }
      u=-1;
      for(let j=0;j<g.ids.length;j++)if(!inc.has(j)&&Number.isFinite(low[j])&&(u<0||low[j]<low[u]))u=j;
      if(u>=0){
        if(!asked){
          t.ask(prediction('下一条接入边的 lowweight 是多少？',String(low[u]),'从所有圈外点的有限报价中取最小值。'));
          asked=true;
        }
        show('scan','从 U 外候选中挑出 '+g.ids[u]+'，其单边报价 '+low[u]+' 最轻。',u,{highlightRows:[u]});
      }
    }
    show(inc.size<g.ids.length?'stop':'done',inc.size<g.ids.length?'剩余顶点无可用跨割边，原图不连通。':
      !inc.size?'空图无生成树。':'得到最小生成树，总权 '+cost+'。');
    if(inc.size&&inc.size===g.ids.length){
      const other=kruskal.run({ids,edges}).at(-1).panels.find(panel=>panel.kind==='facts'&&panel.entries.some(([key])=>key==='总权'));
      t.frames.at(-1).panels.push(D.compare('同图的两种最小生成树算法',
        {title:'Kruskal 加边',badge:'O(E log E) · 稀疏图',panels:[facts('排序或最小堆 + 并查集',['最小总权',other.entries[0][1]])]},
        {title:'Prim 加点',badge:'O(V²) · 稠密图',panels:[facts('维护 closearc',['最小总权',cost])]},
        '同图两种方法得到相同的最小总权；并列轻边可能得到不同的树。'));
    }
    return t.frames;
  },graphHint, {exercises: [
    {
      "type": "input",
      "prompt": "默认图中 C 入圈后 D 的 lowweight 是多少？",
      "answer": "17",
      "derive": "C—D 权 17，优于 F—D 的 25。"
    },
    {
      "type": "input",
      "prompt": "刷新 closearc 时是否加上 A 到 C 的累计路径长？",
      "answer": "否",
      "derive": "只比较一条跨割边的权。"
    }
  ]});

  const pathText=(g,p,s,i)=>{
    const a=[];
    for(let v=i;v>=0&&a.length<=g.ids.length;v=p[v]){
      a.push(g.ids[v]);
      if(v===s)return a.reverse().join(' → ');
    }
    return '∅';
  };
  const dijkstra=L('dijkstra',shortest,'Dijkstra：确定最短距离与松弛','113、115–127',{
    diagram: 'distance-via-d',
    problem: 'A 直达 C 要 50，先花 10 到 D，再花 15 到 C，走哪条路？',
    points: [
      '从 A 出发，距离 d[A]=0，其余先记为 ∞。检查 A 的出边后，C 暂记 50，前驱 pred[C]=A。前驱就是这条路上到达 C 前的那个点。',
      '从未确定的点中选距离最小的 D，确定 d[D]=10。试走 D → C，10+15 = 25，比 50 小，于是 d[C] 改为 25，pred[C] 改为 D。',
      '这样尝试缩短候选距离叫松弛。C 此时仍未确定，只有当它被选为最小的有限候选时，才能确定最短距离。没有有限候选时，余下的点不可达。',
      '本站按顶点输入顺序打破最小距离并列。新路线等长时保留原前驱。',
      '所有边权必须非负，这样再绕道也无法降低当前最小值。反例中 A → B 为 2，A → C 为 5，C → B 为 −4。若先确定 B，就错过了 5−4 = 1。'
    ],
    extra: [{title:'再试一组 · 课件五城图（第 123–124 页）',points:[
      '把边换成 `A:B:10 A:D:30 A:E:100 B:C:50 D:C:20 D:E:60 C:E:10`。经 B 到 C 要 60，经 D 只需 30+20 = 50。'
    ]}],
    summary: {
      "core": "在非负权图中按距离从小到大锁定顶点。",
      "relation": "Prim 比较一条跨割边的代价；Dijkstra 比较从源点出发的累计路径长。",
      "whenToUse": "非负边权单源最短路径；线性选点用时 O(V²+E)，辅助空间 O(V)。",
      "whenNot": "含负边时改用 Bellman–Ford；无权图可用 BFS。",
      "pitfalls": [
        "距离相等时当前实现保留原前驱。"
      ],
      "examFocus": "手推锁定次序，松弛时一起写距离与前驱。",
      "realWorld": "按非负路段耗时规划出行。"
    }
  },String.raw`
using Arc=pair<int,int>;
constexpr long long INF=1000000000000LL;
pair<vector<long long>,vector<int>> dijkstra(const vector<vector<Arc>>& a,int s) {
  int n=a.size();
  vector<long long> d(n,INF);
  vector<int> pred(n,-1);
  vector<bool> fixed(n); // @start
  if(s>=0)d[s]=0;
  for(int k=0;k<n;++k){
    int u=-1;
    for(int i=0;i<n;++i)
      if(!fixed[i]&&d[i]<INF&&(u<0||d[i]<d[u]))u=i;
    if(u<0)break; // @stop
    // 非负弧权保证最小有限报价现在可以锁定。
    fixed[u]=true; // @choose
    for(auto [v,w]:a[u])if(!fixed[v]) {
      long long candidate=d[u]+w; // @try
      if(candidate<d[v]){d[v]=candidate;pred[v]=u;} // @relax
    }
  }
  return {d,pred}; // @done
}
`,[vertices('A B C D E'),edges('A:C:50 A:D:10 D:C:15 D:B:10 B:E:20 C:E:10'),source()],({ids,edges,source})=>{
    const g=parse({ids,edges},true),s=node(g,source),t=trace(),n=g.ids.length,d=Array(n).fill(Infinity),
      p=Array(n).fill(-1),link=Array(n).fill(-1),fixed=new Set();
    check(g.edges.every(e=>e[2]>=0),'Dijkstra 要求所有边权非负。');
    if(s>=0)d[s]=0;
    let asked=false;
    const show=(mark,note,i,comparison=[],changes=[])=>t(mark,note,view(g,true,[...fixed],link.filter(j=>j>=0)),
      table('dist、pred 与 S',['顶点','状态','dist','pred','当前路径'],d.map((x,j)=>[
        g.ids[j],fixed.has(j)?'已确定':'未确定',weight(x),g.ids[p[j]]??'∅',pathText(g,p,s,j)
      ]),i,{activeCells:comparison.length?[[i,2],[i,3]]:[],cellChanges:changes}),
      ...(comparison.length?[facts('本次松弛',...comparison)]:[]));
    show('start','起点 dist 为 0，其余为 ∞，前驱为空。',s);
    for(let k=0;k<n;k++){
      let u=-1;
      for(let j=0;j<n;j++)if(!fixed.has(j)&&Number.isFinite(d[j])&&(u<0||d[j]<d[u]))u=j;
      if(u<0){show('stop','剩余顶点没有有限候选值，提前结束。');break;}
      fixed.add(u);show('choose','确定 '+g.ids[u]+' 的最短距离 '+d[u]+'。',u);
      for(const [v,w,e] of g.neighbors[u])if(!fixed.has(v)){
        const old=d[v],prev=g.ids[p[v]]??'∅',c=d[u]+w,better=c<old;
        const edge=g.ids[u]+' → '+g.ids[v],sum=d[u]+' + '+w+' = '+c;
        const note='锁定 '+g.ids[u]+' 后试 '+edge+'（权 '+w+'）：'+sum+'，原值 '+weight(old)+'。';
        const comparison=[['当前选定 u',g.ids[u]],['候选边',edge+'（权 '+w+'）'],['原 dist[v]',weight(old)],
          ['新距离 dist[u] + w',sum],['是否更优',better?'是':'否']];
        if(!asked&&Number.isFinite(old)){
          show('try',note,v,comparison.slice(0,-1));
          t.ask(prediction('这次要同时改写距离与前驱吗？填“是”或“否”。',better?'是':'否',
            '候选值 '+c+' 与原值 '+old+' 比较，严格更小才更新。'));
          asked=true;
        }
        if(better){
          d[v]=c;p[v]=u;link[v]=e;
          show('relax',note+' 更短，前驱改为 '+g.ids[u]+'，'+g.ids[v]+' 仍未确定。',v,comparison,[
            {r:v,c:2,from:weight(old),to:c,tone:'ok'},{r:v,c:3,from:prev,to:g.ids[u],tone:'ok'}]);
        }else{
          show('try',note+' 距离未缩短，保留原记录。',v,comparison);
        }
      }
    }
    show('done','所有可达顶点的最短距离已确定。');
    return t.frames;
  },graphHint+' 可保留一个没有入边的顶点，观察 ∞。', {exercises: [
    {
      "type": "input",
      "prompt": "再试一组：课件五城图中 A→B=10、B→C=50、A→D=30、D→C=20。锁定 D 并松弛 D → C 后，dist[C] 是多少？",
      "answer": "50",
      "derive": "原值 60，候选 30+20=50，前驱改为 D。"
    },
    {
      "type": "input",
      "prompt": "没有环，但有负边，一定能用 Dijkstra 吗？",
      "answer": "否",
      "derive": "A 到 B 的已锁距离 2 仍可能被经 C 的 5−4=1 推翻。"
    }
  ]});

  const bellman=L('bellman-ford',shortest,'Bellman–Ford：按边数推进与负环','128–134',{
    diagram: 'shortest-path-trio',
    caption: '从右图读出直达 B 只走一条边，经过 C 要走两条边，比较放宽一步后从 2 降到 1 的过程。',
    problem: "A 直达 C 要 12，为什么第二轮能改成 5？",
    points: ["第一轮只允许一条边，记下 A 到 B 为 23、到 C 为 12。第二轮从上一轮的 B 出发，接 B → C 的 −18，得到 23−18=5。",
      "本轮只读上一轮的距离，避免一次接上多条新边。n 个顶点做完 n−1 轮后若还能缩短，就存在从源点可达的负环。"],
    detailTitle: "逐轮核对边数上限与负环检测",
    intuition: {
      "paragraphs": [
        "每轮放宽一段路。读上一轮的票价，接上一段再与本轮记录比较。"
      ],
      "mapping": [
        [
          "d",
          "本轮只读的上一轮距离"
        ],
        [
          "next",
          "本轮暂存的最小值"
        ],
        [
          "bad",
          "可达负环影响的顶点"
        ]
      ],
      "boundary": "只从上一轮可达的顶点延长。若源点能到负环，再从负环可达的点没有有限最短值。"
    },
    formal: {
      "paragraphs": [
        "初态只允许零条边。没有相关负环时，去掉重复顶点之间的非负回路不增加代价，最短简单路径至多用 V−1 条边。再扫一轮仍能缩短说明存在源点可达的负环；沿出弧传播，标出所有受影响的点。"
      ],
      "formulas": [
        {
          "expr": "distₖ[v] = min(distₖ₋₁[v], min_{u→v}(distₖ₋₁[u] + w(u,v)))",
          "purpose": "从最多 k−1 条边推进到最多 k 条",
          "symbols": "u → v 是最后一条弧；两个下标分别表示本轮与上一轮",
          "why": "保留旧路线，或把上一轮到 u 的路线接到 v，两类覆盖所有合法路线",
          "example": "课件第 2 轮到 B：保留 60 或经 C 用 50−20=30，取 30。"
        }
      ]
    },
    walkthrough: [
      "① 复制上一轮到 next，保留最多 k−1 条边的报价。",
      "② 扫每条边，从旧表读取可达弧尾的距离，再加该弧权。",
      "③ 与 next 中本轮最低价比较，只在更短时写入。默认演示第 1 轮到 C 是 12，第 2 轮经 B 改为 23−18=5。",
      "④ 提交 next；若整轮无变化即可停。最多做 V−1 轮，再检查是否还能缩短。"
    ],
    codeGuide: {
      "vars": [
        [
          "d",
          "本轮只读的上一轮距离"
        ],
        [
          "next",
          "本轮暂存的最小值"
        ],
        [
          "bad",
          "可达负环影响的顶点"
        ]
      ],
      "decisions": [
        "同步更新确保每轮只增加一条边；边表扫描和复制共 O(VE+V²)，工作距离表 O(V)。"
      ]
    },
    summary: {
      "core": "按允许边数递推，额外一轮检验可达负环。",
      "relation": "与 Floyd 都做动态规划，这里按边数推进，Floyd 按允许的中转集合推进。",
      "whenToUse": "含负边的单源距离与负环检测。",
      "whenNot": "对能经负环继续到达的点，无法给出有限最短距离。",
      "pitfalls": [
        "不要用本轮刚更新的 next 作为弧尾的出发值。"
      ],
      "examFocus": "解释 V−1 和 V 的含义，分辨源点能否到达负环。",
      "realWorld": "有收益或补贴的费用网络。"
    }
  },String.raw`
struct Edge { int u,v,w; };
constexpr long long INF=1000000000000LL;
pair<vector<long long>,vector<bool>> bellman(int n,const vector<Edge>& e,int s) {
  vector<long long> d(n,INF);
  if(s>=0)d[s]=0; // @start
  for(int k=1;k<n;++k) {
    // 只读上一轮 d，避免一次扫描把多段路串在一起。
    auto next=d; // @round
    for(auto [u,v,w]:e)
      if(d[u]<INF&&d[u]+w<next[v])next[v]=d[u]+w; // @relax
    if(next==d)break; // @steady
    d=move(next); // @commit
  }
  vector<vector<int>> adj(n);
  vector<bool> bad(n);queue<int> q;
  for(auto [u,v,w]:e) {
    adj[u].push_back(v);
    if(d[u]<INF&&d[u]+w<d[v]&&!bad[v]){bad[v]=true;q.push(v);} // @negative
  }
  while(!q.empty()){
    int u=q.front();q.pop();
    for(int v:adj[u])if(!bad[v]){bad[v]=true;q.push(v);} // @spread
  }
  return {d,bad}; // @done
}
`,[vertices('A B C D E F'),edges('A:B:23 A:C:12 B:C:-18 C:D:7 A:E:28 D:E:-2'),source()],({ids,edges,source})=>{
    const g=parse({ids,edges},true),s=node(g,source),n=g.ids.length,t=trace(),bad=new Set();
    const e=g.edges.map(([u,v,w])=>[g.ids.indexOf(u),g.ids.indexOf(v),w]);
    let d=Array(n).fill(Infinity), next=d.slice(), round=0,asked=false;
    if(s>=0)d[s]=next[s]=0;
    const show=(mark,note,i,changes=[])=>t(mark,note,view(g,true,i>=0?[i]:[]),
      table('相邻两轮距离表',['顶点','上一轮 dist','本轮暂存','状态'],d.map((x,j)=>[
        g.ids[j],weight(x),weight(next[j]),bad.has(j)?'受可达负环影响':Number.isFinite(next[j])?'可达':'暂不可达'
      ]),i,{cellChanges:changes}),facts('', ['轮次 / 最多边数',round]));
    show('start',n?'第 0 轮只有源点可达，距离为 0。':'空图没有源点。',s);
    for(round=1;round<n;round++){
      let changed=false;
      next=d.slice();show('round','复制上一轮作为本轮上界。');
      for(const [u,v,w] of e)if(Number.isFinite(d[u])&&d[u]+w<next[v]){
        const old=next[v],candidate=d[u]+w;
        if(!asked&&round>=2){
          show('round','准备比较 '+g.ids[u]+' → '+g.ids[v]+'（权 '+w+'）。',v);
          t.ask(prediction('本轮沿这条弧延长路线时，读取上一轮的距离是多少？',String(d[u]),
            '读取 d['+g.ids[u]+']，把更新结果写入 next。'));
          asked=true;
        }
        next[v]=candidate;changed=true;
        show('relax',g.ids[u]+' → '+g.ids[v]+'：上一轮 '+d[u]+' + ('+w+') = '+candidate+'，优于 '+weight(old)+'。',v,
          [{r:v,c:2,from:weight(old),to:candidate,tone:'ok'}]);
      }
      if(!changed){show('steady','没有改善，距离已稳定。');break;}
      show('commit','提交暂存表，作为下一轮的只读来源。');d=next;
    }
    const completedRounds=Math.max(0,Math.min(round,n-1));
    round=n;
    const q=[];
    for(const [u,v,w] of e)if(Number.isFinite(d[u])&&d[u]+w<d[v]&&!bad.has(v)){
      bad.add(v);q.push(v);show('negative','V−1 轮后 '+g.ids[v]+' 仍可缩短，标记可达负环的影响。',v);
    }
    while(q.length){
      const u=q.shift();
      for(const [v] of g.neighbors[u])if(!bad.has(v)){bad.add(v);q.push(v);show('spread','负环影响沿出弧传播到 '+g.ids[v]+'。',v);}
    }
    round=completedRounds;
    show('done',bad.size?'位置被标记时没有有限的最短距离；其余位置保留各自结果。':'不存在从源点可达的负环。');
    return t.frames;
  },graphHint+' 可加 C:B:1 制造从 A 可达的负环。', {exercises: [
    {
      "type": "input",
      "prompt": "第 2 轮 C 刚改为 5，同一轮计算 C → D 时可用这个 5 吗？",
      "answer": "否",
      "derive": "这一轮仍读上一轮的 C=12；5 要等下一轮。"
    }
  ]});

  const floyd=L('floyd',shortest,'Floyd：任意两点之间的最短路径','135–139',{
    diagram: 'shortest-path-trio',
    caption: '看右图 A 去 B 的两种走法，想象 C 刚开放作中转站，把直达价 2 与拆成两段的 5−4 比一比。',
    problem: "D 直达 C 要 42，允许经过 B 后能省多少？",
    points: ["D 到 B 为 6，B 到 C 为 18，拼起来只要 24，比直达省 18。用 24 更新 D 行 C 列，并记录第一跳 B。",
      "固定中间点 k，逐对比较原距离和经 k 的两段之和。更新完整张表才换下一个 k，这样每一轮允许经过的点都一致。"],
    detailTitle: "从距离矩阵还原第一跳",
    intuition: {
      "paragraphs": [
        "每轮开放中转站 k。把 i 到 k、k 到 j 的两段价格相加，再与 i 到 j 的旧价比较。"
      ],
      "mapping": [
        [
          "d[i][j]",
          "已开放中转点约束下的当前距离"
        ],
        [
          "next[i][j]",
          "从 i 到 j 的第一跳；课件的 path 记录末段前驱"
        ],
        [
          "k",
          "本轮开放的中转点"
        ]
      ],
      "boundary": "两段都要可达。负边允许存在；若 i 能到某负环且负环能到 j，该点对没有有限最短距离。"
    },
    formal: {
      "paragraphs": [
        "初始表只允许直达边，对角线为 0，无边记 ∞。每轮结束时，全表都允许同一批已开放的中转点。",
        "没有负环时，途经 k 的最优路线可拆成两段，内部只用前一轮允许的点；本轮 k 的行和列也不会因 d[k][k]=0 而下降，故可就地更新。k 必须在最外层，下一轮依赖的是上一轮已经更新完的整张表。"
      ],
      "formulas": [
        {
          "expr": "d[i][j] = min(d[i][j], d[i][k] + d[k][j])",
          "purpose": "判断开放 k 能否降低 i 到 j 的距离",
          "symbols": "k 是本轮中转点，i、j 是起终点",
          "why": "最优路线可以不走 k，也可以在 k 处分成两段",
          "example": "开放 B 时，D → C 从 42 降为 6+18=24。"
        }
      ]
    },
    walkthrough: [
      "① 初始化只允许直达的矩阵 A(−1)。",
      "② 固定 k，对照高亮的 k 列读取 d[i][k]，从 k 行读取 d[k][j]。",
      "③ 两段都可达时相加，并和当前单元格的旧距离比较；更短就同时更新距离和第一跳。",
      "④ 完成所有 (i,j) 才开放下一个 k。默认图开放 A 时 C → B 从 ∞ 变为 15+54=69。"
    ],
    codeGuide: {
      "vars": [
        [
          "d[i][j]",
          "已开放中转点约束下的当前距离"
        ],
        [
          "next[i][j]",
          "从 i 到 j 的第一跳；课件的 path 记录末段前驱"
        ],
        [
          "k",
          "本轮开放的中转点"
        ]
      ],
      "decisions": [
        "改短后继承 next[i][k]；若最终 d[k][k]<0，用它和两段可达性识别受负环影响的点对。"
      ]
    },
    summary: {
      "core": "逐轮开放中转点，逐格比较绕行距离。",
      "relation": "Dijkstra 和 Bellman–Ford 一次解一个源点，Floyd 一次求全表。",
      "whenToUse": "需要频繁查询不同起终点；时间 O(V³)，空间 O(V²)。",
      "whenNot": "只查一个源点的大规模稀疏图通常适合单源算法。",
      "pitfalls": [
        "把 k 放进内层会让依赖的子路径还没更新完就被使用。"
      ],
      "examFocus": "能写 A(−1) 和任一 k 轮更新，并说明两个读数各来自哪一行、哪一列。",
      "realWorld": "建立小型交通网络的任意两站查询表。"
    }
  },String.raw`
constexpr long long INF=1000000000000LL;
void floyd(vector<vector<long long>>& d,vector<vector<int>>& next) { // @start
  int n=d.size();
  // 本轮只新增中转点 k，下一轮需要本轮已经处理完的整个矩阵。
  for(int k=0;k<n;++k) { // @via
    for(int i=0;i<n;++i)for(int j=0;j<n;++j) {
      if(d[i][k]==INF||d[k][j]==INF)continue; // @unreachable
      long long alt=d[i][k]+d[k][j]; // @try
      if(alt<d[i][j]){d[i][j]=alt;next[i][j]=next[i][k];} // @relax
    }
  }
} // @done
bool affected(const vector<vector<long long>>& d,int i,int j) {
  for(int k=0;k<int(d.size());++k)
    if(d[k][k]<0 && d[i][k]!=INF && d[k][j]!=INF)return true; // @negative
  return false;
}
`,[vertices('A B C D'),edges('A:B:54 A:C:19 A:D:12 B:C:18 C:A:15 C:D:27 D:A:23 D:B:6 D:C:42'),
    ascii('u','查询起点','D',8),ascii('v','查询终点','C',8)],({ids,edges,u,v})=>{
    const g=parse({ids,edges},true),t=trace(),n=g.ids.length,from=node(g,u),to=node(g,v);
    const d=g.ids.map((_,i)=>g.ids.map((_,j)=>i===j?0:Infinity)),next=g.ids.map((_,i)=>g.ids.map((_,j)=>i===j?i:-1));
    for(const [a,b,w] of g.edges){const i=g.ids.indexOf(a),j=g.ids.indexOf(b);d[i][j]=w;next[i][j]=j;}
    let asked=false;
    const show=(mark,note,k=-1,i=-1,j=-1,calc='—',cellChanges=[])=>t(mark,note,view(g,true,k>=0?[k]:[]),
      table('当前距离矩阵',['顶点',...g.ids],d.map((r,x)=>[g.ids[x],...r.map(weight)]),-1,{
        highlightRows:k>=0?[k]:[],highlightCols:k>=0?[k+1]:[],activeCells:i>=0?[[i,j+1]]:[],cellChanges
      }),facts('本轮中转',['开放的 k',g.ids[k]??'—'],['当前点对 (i, j)',i>=0?g.ids[i]+' → '+g.ids[j]:'—'],
        ['d[i][k] + d[k][j] 与原值',calc],['查询',n?u+' → '+v:'—'],['查询距离',weight(d[from]?.[to])]));
    show('start','初始化直达边与对角线。');
    for(let k=0;k<n;k++){
      show('via','允许经过 '+g.ids[k]+' 作为中间点。',k);
      for(let i=0;i<n;i++)for(let j=0;j<n;j++){
        const a=d[i][k],b=d[k][j],old=d[i][j],alt=a+b;
        const point=g.ids[i]+' → '+g.ids[j],calc=weight(a)+' + '+weight(b)+' = '+weight(alt)+'；原值 '+weight(old);
        if(!Number.isFinite(alt)){
          show('unreachable','经 '+g.ids[k]+' 的路线至少缺一段，保留 '+point+' 的原值。',k,i,j,calc);
        }else if(alt<old){
          if(!asked&&Number.isFinite(old)){
            show('try','比较 '+point+' 经 '+g.ids[k]+' 的两段和与原值。',k,i,j,calc);
            t.ask(prediction('更新后这个单元格的距离是多少？',String(alt),calc+'，候选更短。'));
            asked=true;
          }
          d[i][j]=alt;next[i][j]=next[i][k];
          show('relax',point+' 经 '+g.ids[k]+' 更短，更新距离与第一跳。',k,i,j,calc,
            [{r:i,c:j+1,from:weight(old),to:weight(alt),tone:'ok'}]);
        }else{
          show('try',point+' 经 '+g.ids[k]+' 未缩短，保留原值。',k,i,j,calc);
        }
      }
    }
    function bad(i,j){return d.some((r,k)=>r[k]<0&&Number.isFinite(d[i][k])&&Number.isFinite(d[k][j]));}
    const neg=d.map((r,i)=>r[i]<0?g.ids[i]:null).filter(Boolean);
    const results=d.map((r,i)=>r.map((w,j)=>bad(i,j)?'−∞（负环）':weight(w)));
    const points=[],chosen=[],cost=from<0?'—':results[from][to];
    if(from>=0&&Number.isFinite(d[from][to])&&!bad(from,to)){
      points.push(from);
      for(let i=from;i!==to&&points.length<=n;){
        const j=next[i][to];
        chosen.push(g.edges.findIndex(([a,b])=>a===g.ids[i]&&b===g.ids[j]));
        points.push(j);i=j;
      }
      if(points.at(-1)!==to)points.length=chosen.length=0;
    }
    const path=labels(g.ids,points).join(' → ')||'∅';
    t(neg.length?'negative':'done',neg.length?'发现负对角线：'+neg.join('、')+'。标出轨迹可经过负环的点对。':'所有中间点已允许，最短路径表就绪。',
      view(g,true,points,chosen),graphTable('最终距离矩阵',g,results),facts('', ['距离',cost],['路径',path]));
    return t.frames;
  },graphHint, {exercises: [
    {
      "type": "input",
      "prompt": "开放 B 时，默认图的 D → B → C 共多长？",
      "answer": "24",
      "derive": "d[D][B]=6，d[B][C]=18，合计 24，小于 42。"
    }
  ]});

  const aov=L('topological-sort',activity,'AOV 网络与拓扑排序','141–153',{
    diagram: 'aov-skill-tree',
    caption: '跟着穿袜子和穿裤子的两根箭头看穿鞋，等两项前置做完，它的入度才降为 0。',
    problem: "一开始 B 和 E 都能做，先选 E 会解锁谁？",
    points: ["B、E 的入度都是 0，默认栈先弹出 E。移除 E 发出的约束后，C 的入度降到 0，D 和 F 还有其他前置活动。",
      "入度表示尚未完成的前置约束数。每次只能选入度为 0 的点；若还有点没输出却已无可选点，就存在环。"],
    detailTitle: "改选 B 后核对剩余入度",
    intuition: {
      "paragraphs": [
        "每项任务维护一张未完成前置清单，清空的任务同时进入 ready。执行其中任一项，都不会漏掉它的前置任务。"
      ],
      "mapping": [
        [
          "indegree / d",
          "当前剩余直接前置数"
        ],
        [
          "ready",
          "所有当前合法候选；默认从尾部取"
        ],
        [
          "result / prefer",
          "已输出序列和读者的选择前缀"
        ]
      ],
      "boundary": "AOV 的顶点表示活动，有向边表示先后约束；若依赖图有环，就排不出覆盖全部活动的顺序。"
    },
    formal: {
      "paragraphs": [
        "剩余入度只计尚未输出顶点的入弧。每次取零入度点，删除它和所有出弧，沿途把各后继入度减 1。若还有剩余点却无零入度点，沿任何剩余点的前驱不断往回找，有限图中必遇到重复顶点而闭环。环的下游任务也可能被卡住。"
      ]
    },
    walkthrough: [
      "在课件六点图中，最初 B 和 E 都是合法选择；默认栈先出 E，随后 C 解锁。",
      "点击 B 则先执行 B，观察 A、D 的入度各减 1，但仍有前置；之后可执行 E。",
      "继续在每轮的零入度集合中选点，比较最终序列并逐条核对每条边的方向。"
    ],
    codeGuide: {
      "vars": [
        [
          "indegree / d",
          "当前剩余直接前置数"
        ],
        [
          "ready",
          "所有当前合法候选；默认从尾部取"
        ],
        [
          "result / prefer",
          "已输出序列和读者的选择前缀"
        ]
      ],
      "decisions": [
        "只有 prefer 对应位置的点在 ready 中才采用它；否则按栈尾取。课件用入度数组复用栈链接，演示保留独立候选表便于选择。"
      ]
    },
    summary: {
      "core": "反复取零入度点，输出数不足说明有环。",
      "relation": "AOE 正推也使用拓扑序，因为到达事件前必须先处理所有前驱。",
      "whenToUse": "排课、安排任务与检测循环依赖；默认栈版 O(V+E)，演示自选时需扫描 ready。",
      "whenNot": "希望仅靠依赖边计算工程耗时。",
      "pitfalls": [
        "合法拓扑序可能有多种，逐边检查才知道一个给定序列是否合法。"
      ],
      "examFocus": "判断是否唯一时，观察每轮是否出现多个零入度候选。",
      "realWorld": "安排课程或软件构建次序。"
    }
  },String.raw`
vector<int> topological(const vector<vector<int>>& out,const vector<int>& prefer={}) {
  int n=out.size();
  vector<int> indegree(n,0),ready,result; // @start
  for(const auto& list:out)for(int v:list)++indegree[v]; // @count
  for(int v=0;v<n;++v)if(indegree[v]==0)ready.push_back(v); // @available
  while(!ready.empty()){
    // 未指定合法候选时沿用课件的栈顶策略。
    auto at=prev(ready.end()); // @choose
    if(result.size()<prefer.size()) {
      auto it=find(ready.begin(),ready.end(),prefer[result.size()]);
      if(it!=ready.end())at=it;
    }
    int u=*at;ready.erase(at);
    result.push_back(u); // @pop
    for(int v:out[u]){
      --indegree[v]; // @drop
      if(indegree[v]==0)ready.push_back(v); // @available
    }
  }
  if(int(result.size())!=n)throw invalid_argument("cycle"); // @cycle
  return result; // @done
}
`,[vertices('A B C D E F'),edges('B:A B:D C:A C:D D:A D:F E:C E:D E:F'),
    ascii('prefer','自选优先顺序（点下方按钮可自由选择）','',60)],({ids,edges,prefer=''})=>{
    const g=parse({ids,edges},true,false),d=g.ids.map(()=>0),ready=[],result=[],t=trace();
    // 顶点名过长时用带冒号的下标序列保存前缀，避免超过输入长度。
    const preferred=prefer.startsWith(':')?D.split(prefer.slice(1)).map(x=>g.ids[Number(x)]):D.split(prefer);
    const encode=seq=>{
      const names=labels(g.ids,seq).join(' ');
      return names.length<=60?names:':'+seq.join(' ');
    };
    const show=(mark,note,i)=>t(mark,note,view(g,true,i>=0?[i]:[],[],false),table('当前入度',['顶点','剩余入度','状态'],
      d.map((x,j)=>[g.ids[j],x,result.includes(j)?'已输出':ready.includes(j)?'可执行':x===0?'待入栈':'仍等待']),i),
      row('当前可执行任务',labels(g.ids,ready),ready.length-1),row('拓扑序',labels(g.ids,result),[],{},true));
    show('start','初始化入度表和候选表。');
    g.edges.forEach(([,v])=>d[g.ids.indexOf(v)]++);
    show('count','逐条弧数弧头的入度。');
    for(let i=0;i<g.ids.length;i++)if(d[i]===0)ready.push(i);
    show('available','收集所有初始零入度任务。');
    while(ready.length){
      const index=ready.indexOf(g.ids.indexOf(preferred[result.length]));
      show('choose','可从零入度集合选任意一个任务；直接下一步会使用当前优先顺序，未指定时取栈顶。');
      if(ready.length>1)t.pickAction({
        prompt:'接下来先执行哪项零入度任务？',field:'prefer',
        choices:ready.map(v=>({label:g.ids[v],value:encode([...result,v]),jumpStep:t.frames.length})),
        clearLabel:'恢复默认顺序',clearValue:'',targetStep:0
      });
      const [u]=ready.splice(index<0?ready.length-1:index,1);
      result.push(u);show('pop','执行 '+g.ids[u]+' 并输出。',u);
      for(const [v] of g.neighbors[u]){
        d[v]--;show('drop','删除 '+g.ids[u]+' → '+g.ids[v]+'，后继入度减 1 至 '+d[v]+'。',v);
        if(d[v]===0){ready.push(v);show('available',g.ids[v]+' 的前置已完成，成为可执行任务。',v);}
      }
    }
    const waiting=g.ids.filter((_,j)=>!result.includes(j));
    show(waiting.length?'cycle':'done',waiting.length?
      '可执行集合已空。剩余 '+waiting.join('、')+'，其中存在依赖环，环的下游也可能在等待。':
      '所有顶点都输出，得到合法拓扑序。');
    return t.frames;
  },'无权边格式为 A:B。可输入 A:B B:C C:A 检查有环情形。', {exercises: [
    {
      "type": "input",
      "prompt": "默认图一开始有几个可执行任务？",
      "answer": "2",
      "derive": "B 和 E 都没有入边，两者都可先做。"
    },
    {
      "type": "input",
      "prompt": "A → B → C → A 有合法拓扑序吗？",
      "answer": "否",
      "derive": "三点各自仍有一项前置，零入度集合为空。"
    }
  ]});

  const critical=L('critical-path',activity,'AOE 网络、关键活动与关键路径','154–171',{
    diagram: 'aoe-cooking-timeline',
    caption: '对着时间轴看上排烧水的终点和下排洗切结束的位置，两排必须都完成才能开饭。',
    problem: "A 到 G 有两条路线都要 10 天，只缩短 A → D 能提前完工吗？",
    points: ["A → D → E → G 用 6+1+3=10 天。A → B → E → G 也用 3+4+3=10 天。只缩短第一条，E 仍要等 B 那条路。",
      "正推到汇合点取最晚到达时间，反推到分支点取最早的截止限制。活动最迟与最早开工时间相同，余量就是 0，两条关键路径共用 E → G。"],
    detailTitle: "按事件时间计算五条零余量活动",
    intuition: {
      "paragraphs": [
        "烧水 10 分钟与洗切 5 分钟并行，开饭需要两路都完成。到达汇合点的最早时刻由最慢的一项前置决定。"
      ],
      "mapping": [
        [
          "earliest / ve",
          "事件最早发生时刻"
        ],
        [
          "latest / vl",
          "事件最晚发生时刻"
        ],
        [
          "activities",
          "活动 e、l 及总时差"
        ]
      ],
      "boundary": "演示要求单源、单汇、无环，耗时非负。并行的多条最长路线可以同时关键。"
    },
    formal: {
      "paragraphs": [
        "AOE 中顶点是事件，有向边是活动，边权是耗时。ve 是从源到该事件的最长路径长；vl 是固定最短总工期后，该事件所允许的最晚时刻。"
      ],
      "formulas": [
        {
          "expr": "ve[v] = max_{u→v}(ve[u] + dur)",
          "purpose": "正推事件最早发生时刻",
          "symbols": "dur 是 u → v 的持续时间，源点 ve=0",
          "why": "所有前置都完成才能发生 v",
          "example": "B 在 3 到达，B → E 耗时 4；D 在 6 到达，D → E 耗时 1；E 最早是 7。"
        },
        {
          "expr": "vl[u] = min_{u→v}(vl[v] − dur)",
          "purpose": "反推事件最晚时刻",
          "symbols": "汇点 vl=ve，其他事件读各后继的 vl",
          "why": "每个后继给出一个截止上限，取最紧的那个",
          "example": "E 最晚为 7，D → E 耗时 1，所以 D 至迟在 6 发生。"
        },
        {
          "expr": "e = ve[u]；l = vl[v] − dur",
          "purpose": "把事件的时间换算成活动的开工区间",
          "symbols": "e 是活动最早开工，l 是最晚开工",
          "why": "弧尾发生即能开工；弧头的最后期限减去自身工时即最晚开工",
          "example": "A → C 耗时 2，vl[C]=3，所以 e=0，l=1。"
        },
        {
          "expr": "l − e = 0",
          "purpose": "判断活动是否关键",
          "symbols": "l − e 是总时差",
          "why": "推迟开工就会越过可完成的截止上限",
          "example": "E → G 耗时 3，e=7，l=10−3=7，余量为 0。"
        }
      ]
    },
    walkthrough: [
      "① 按拓扑序正推 ve，汇合取 max，得到工期 ve[G]=10。",
      "② 从汇点按逆拓扑序反推 vl，分支处取后继限制的 min。",
      "③ 对每条弧算 e 和 l。",
      "④ 标出零余量活动：A → B、B → E、A → D、D → E、E → G。前两路并列为关键路径。"
    ],
    codeGuide: {
      "vars": [
        [
          "earliest / ve",
          "事件最早发生时刻"
        ],
        [
          "latest / vl",
          "事件最晚发生时刻"
        ],
        [
          "activities",
          "活动 e、l 及总时差"
        ]
      ],
      "decisions": [
        "正扫时每个前驱都先于后继出队；反扫时所需的后继上限已经确定。邻接表用时 O(V+E)。"
      ]
    },
    summary: {
      "core": "正推取最大值，反推取最小值，再用活动余量判断是否关键。",
      "relation": "AOV 顶点为活动，AOE 顶点为事件。",
      "whenToUse": "分析依赖关系和工期。",
      "whenNot": "有依赖环时无法用拓扑序完成正推。",
      "pitfalls": [
        "多条关键路径并列时，只缩短其中一路未必能缩短总工期。"
      ],
      "examFocus": "区分事件时间 ve/vl 与活动开工时间 e/l。",
      "realWorld": "定位工程计划延期会影响完工的活动。"
    }
  },String.raw`
using Arc=pair<int,int>;
struct Times { vector<int> ve,vl; vector<array<int,4>> critical; };
Times critical(const vector<vector<Arc>>& a,int start,int sink) {
  int n=a.size();
  if(n==0)return {}; // @start
  vector<int> d(n),ve(n,0),order;
  for(const auto& row:a)for(auto [v,w]:row)++d[v];
  queue<int> q;q.push(start); // @start
  while(!q.empty()){
    int u=q.front();q.pop();order.push_back(u); // @pop
    for(auto [v,w]:a[u]) {
      // 汇合事件需要等待最后完成的前置活动。
      ve[v]=max(ve[v],ve[u]+w); // @early
      if(--d[v]==0)q.push(v);
    }
  }
  if(int(order.size())!=n)throw invalid_argument("cycle"); // @cycle
  vector<int> vl(n,ve[sink]); // @initLatest
  for(auto i=order.rbegin();i!=order.rend();++i) {
    int u=*i;
    // 后继给出的每个上限都要满足。
    for(auto [v,w]:a[u])vl[u]=min(vl[u],vl[v]-w); // @late
  }
  vector<array<int,4>> out;
  for(int u=0;u<n;++u)for(auto [v,w]:a[u]) {
    int e=ve[u],l=vl[v]-w; // @slack
    if(e==l)out.push_back({u,v,e,l});
  }
  return {ve,vl,out}; // @done
}
`,[vertices('A B C D E F G'),edges('A:B:3 A:D:6 A:C:2 B:E:4 B:D:2 C:D:1 C:F:3 D:E:1 E:G:3 F:G:4')],
  ({ids,edges})=>{
    const g=parse({ids,edges},true),n=g.ids.length,deg=Array(n).fill(0),t=trace(),earliest=Array(n).fill(0),latest=Array(n).fill(null),
      order=[],q=[],activities=[],selected=[];
    check(g.edges.every(e=>e[2]>=0),'活动持续时间不能为负。');
    for(const [,v] of g.edges)deg[g.ids.indexOf(v)]++;
    const sources=g.ids.flatMap((_,i)=>deg[i]===0?[i]:[]),sinks=g.ids.flatMap((_,i)=>g.neighbors[i].length===0?[i]:[]);

    const sink=sinks[0],example=[];
    let asked=false;
    const show=(mark,note,i,changes=[])=>t(mark,note,view(g,true,i>=0?[i]:[],selected),
      table('事件时刻与剩余入度',['事件','ve','vl','入度'],g.ids.map((x,j)=>[x,earliest[j],latest[j],deg[j]]),i,{cellChanges:changes}),
      row('拓扑扫描队列',labels(g.ids,q),0),row('拓扑序',labels(g.ids,order)),
      table('活动时刻',['弧','持续时间','e','l','余量','关键'],activities,activities.length-1,{highlightRows:activities.flatMap((a,j)=>a[4]===0?[j]:[]),
        cellTones:Object.fromEntries(activities.flatMap((a,j)=>a[4]===0?[[j+',4','ok'],[j+',5','ok']]:[]))}),
      ...(example.length?[row('一条关键路径',labels(g.ids,example),[],{},true)]:[]));
    q.push(...sources);show('start',n?'从零入度事件开始拓扑扫描，ve 初值为 0。':'空网络没有事件。',sources[0]);
    while(q.length){
      const u=q.shift();order.push(u);show('pop','从队列取事件 '+g.ids[u]+'。',u);
      for(const [v,w] of g.neighbors[u]){
        const cand=earliest[u]+w,old=earliest[v];
        if(!asked&&old>0){
          show('pop','事件 '+g.ids[v]+' 还要等待另一项前置活动完成。',v);
          t.ask(prediction('合并不同前置活动的完成时刻时取 max 还是 min？','max','要等待最后一项完成才可以发生。'));
          asked=true;
        }
        earliest[v]=Math.max(old,cand);
        if(--deg[v]===0)q.push(v);
        show('early','比较 ve['+g.ids[v]+'] 与 ve['+g.ids[u]+']+'+w+' = '+cand+'，取较大值。',v,
          old===earliest[v]?[]:[{r:v,c:1,from:old,to:earliest[v],tone:'ok'}]);
      }
    }
    if(order.length<n){show('cycle','有未输出事件，网络存在环，无法计算关键路径。');return t.frames;}
    if(n)check(sources.length===1&&sinks.length===1,'请输入恰有一个起点和一个终点的 AOE 网络。');
    const length=n?earliest[sink]:0;
    latest.fill(length);show('initLatest','把所有 vl 初置为工程工期 '+length+'。',sink);
    for(const u of [...order].reverse())for(const [v,w] of g.neighbors[u]){
      const cand=latest[v]-w,old=latest[u];
      latest[u]=Math.min(old,cand);
      show('late',g.ids[u]+' → '+g.ids[v]+' 给出上限 '+latest[v]+' − '+w+' = '+cand+'，与 '+old+' 取较小值。',u,
        old===latest[u]?[]:[{r:u,c:2,from:old,to:latest[u],tone:'ok'}]);
    }
    g.edges.forEach(([a,b,w],k)=>{
      const u=g.ids.indexOf(a),v=g.ids.indexOf(b),e=earliest[u],l=latest[v]-w;
      activities.push([a+' → '+b,w,e,l,l-e,l===e?'关键':'—']);
      if(l===e)selected.push(k);
      show('slack','计算 '+a+' → '+b+' 的余量 '+(l-e)+'。',u);
    });
    if(n){
      let u=sources[0];
      example.push(u);
      while(u!==sink){
        const next=g.neighbors[u].find(([,w,k])=>selected.includes(k));
        if(!next)break;
        u=next[0];example.push(u);
      }
    }
    show('done',n?'工程工期 '+length+'，零余量活动 '+selected.length+' 条。':'空网络没有活动。');
    return t.frames;
  },graphHint+' 这节的权值代表活动持续时间。', {exercises: [
    {
      "type": "input",
      "prompt": "默认图中 A → C 的总余量是多少？",
      "answer": "1",
      "derive": "e=ve[A]=0，l=vl[C]−2=3−2=1。"
    },
    {
      "type": "input",
      "prompt": "默认图的最短总工期是多少？",
      "answer": "10",
      "derive": "A → B → E → G 与 A → D → E → G 均需 10。"
    }
  ]});

  D.chapters[7]=[bridges,graphTerms,matrix,adjList,editAdj,multiList,ortho,graphDfs,graphBfs,components,cuts,kruskal,prim,dijkstra,bellman,floyd,aov,critical];
})(globalThis.DS);

