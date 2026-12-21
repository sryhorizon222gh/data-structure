(function (D) {
  "use strict";
  const {list,text,pick,trace,row,table,facts,graph,require:check}=D;
  const treeField=(v='A B C D E # F')=>text('s','层序槽（# 表示空位）',v,120);
  const getName=(a,i)=>a[i]?.v??'空';
  const alive=i=>i!==-1;
  function quad(a,i){return a[i]===undefined||a[i]===null ? -1 : i;}
  function binary(s){
    const values=D.words(s,31,7).map(v=>v==='#'?null:v);
    check(values.every((v,i)=>v===null||i===0||values[Math.floor((i-1)/2)]!==null),
      '非空结点的父槽必须非空。使用完整下标：左孩子 2i+1，右孩子 2i+2。');
    return values.map((v,i)=>v===null?null:{v,l:quad(values,2*i+1),r:quad(values,2*i+2),p:i?Math.floor((i-1)/2):-1});
  }
  const kids=(a,i)=>[a[i].l,a[i].r].filter(alive);
  const rootOf=a=>a[0]?0:-1;
  const order=(a,start,pattern)=>{
    const out=[];
    function visit(i){
      if(i<0)return;
      for(const action of pattern){
        if(action==='D')out.push(i);
        else visit(a[i][action.toLowerCase()]);
      }
    }
    visit(start);return out;
  };
  function diagram(title,labels,children,roots,active=[]){
    const coords={},edges=[],ids=[];let column=0,maxDepth=0;
    function position(i,depth){
      ids.push(String(i));maxDepth=Math.max(maxDepth,depth);
      const branch=children[i];
      for(const j of branch){edges.push([String(i),String(j)]);position(j,depth+1);}
      coords[i]=[branch.length?(coords[branch[0]][0]+coords[branch.at(-1)][0])/2:column++,depth];
    }
    for(const i of roots)position(i,0);
    const positions=Object.fromEntries(Object.entries(coords).map(([key,[x,y]])=>[key,[
      column<=1?.5:.1+.8*x/(column-1),maxDepth===0?.5:.12+.76*y/maxDepth
    ]]));
    return graph(title,ids,edges,{positions,labels:Object.fromEntries(ids.map(i=>[i,labels[i]])),active:active.map(String)});
  }
  function treePanel(a,focus=-1,title='结点与孩子',root=rootOf(a),extra={}){
    const ranks=order(a,root,'LDR'), coordinates={}, edges=[];
    let height=0;
    function locate(i,depth){
      if(i<0)return;
      coordinates[i]=depth;height=Math.max(height,depth);
      for(const j of kids(a,i)){edges.push([String(i),String(j)]);locate(j,depth+1);}
    }
    locate(root,0);
    const positions=Object.fromEntries(ranks.map((i,j)=>[i,[
      ranks.length===1?.5:.1+.8*j/(ranks.length-1),height===0?.5:.12+.76*coordinates[i]/height
    ]]));
    return graph(title,ranks.map(String),edges,{positions,
      labels:Object.fromEntries(ranks.map(i=>[i,a[i].v])),
      active:focus<0?[]:[String(focus)],
      done:(extra.done||[]).map(String),
      changed:(extra.changed||[]).map(String)});
  }
  function nodeTable(a,focus=-1){
    const indices=a.flatMap((n,i)=>n?[i]:[]);
    return table('链表域',['槽位','data','left','right','parent'],
      indices.map(i=>[i,getName(a,i),getName(a,a[i].l),getName(a,a[i].r),getName(a,a[i].p)]),indices.indexOf(focus));
  }
  const forestFields=[text('ids','结点名','A B C D E F G H'),list('parents','双亲编号（根填 -1）','-1 0 0 1 1 2 2 3',16)];
  function parseForest(ids,parents,onlyTree=false){
    ids=D.words(ids,16,6);
    check(new Set(ids).size===ids.length&&parents.length===ids.length,'结点名必须唯一，每个结点须对应一个双亲编号。');
    check(parents.every((p,i)=>p===-1||(p>=0&&p<i)),'双亲须是更早的 0 起下标，根结点填 -1。');
    const children=ids.map(()=>[]),roots=[];
    parents.forEach((p,i)=>p<0?roots.push(i):children[p].push(i));
    check(!onlyTree||roots.length<=1,'一棵树只能有一个根。');
    return {ids,parents,children,roots};
  }

  function threadFields(a){
    return a.map(n=>n&&({...n,lp:n.l,rp:n.r,lt:false,rt:false}));
  }
  function thread(a,x,change){
    let prev=-1;
    for(const i of order(a,rootOf(a),'LDR')){
      if(x[i].l<0){x[i].lp=prev;x[i].lt=true;change?.('left',i,prev);}
      if(prev>=0&&x[prev].r<0){x[prev].rp=i;x[prev].rt=true;change?.('right',prev,i);}
      prev=i;change?.('visit',i);
    }
    if(prev>=0){x[prev].rp=-1;x[prev].rt=true;change?.('last',prev);}
  }
  function threadTable(a,x,focus){
    const items=x.flatMap((n,i)=>n?[i]:[]);
    return table('线索链表',['结点','left 指向','ltag','right 指向','rtag'],
      items.map(i=>[x[i].v,getName(a,x[i].lp),Number(x[i].lt),getName(a,x[i].rp),Number(x[i].rt)]),items.indexOf(focus));
  }
  const heapValues=list('a','待调整数组','61, 28, 88, 43, 36, 47, 83, 2',15);
  const heapMode=pick('mode','堆类型','min',{min:'最小堆',max:'最大堆'});
  const heapSource=String.raw`
bool better(int x,int y,bool minHeap) { return minHeap ? x<y : x>y; }
// 两棵孩子子树已成堆，只有当前父槽可能违例。
void SiftDown(vector<int>& a,int i,bool minHeap) {
  int n=a.size();
  while(2*i+1<n) {
    int j=2*i+1;
    if(j+1<n&&better(a[j+1],a[j],minHeap))++j; // @choose
    if(!better(a[j],a[i],minHeap))break; // @stop
    swap(a[i],a[j]);i=j; // @down
  }
}
void build(vector<int>& a,bool minHeap) { // @start
  // 叶子无需处理，倒序保证孩子先于双亲完成。
  for(int i=int(a.size())/2-1;i>=0;--i) SiftDown(a,i,minHeap); // @build
} // @done
`;
  function heapTrace(input,min){
    const t=trace(),a=input.slice(),better=(x,y)=>min?x<y:x>y;
    const show=(mark,note,i=-1,j=-1)=>{
      const tags={}, tones={};
      if(i>=0){ tags[i]='i='+i+(j>=0?'(父)':''); tones[i]='blue'; }
      if(j>=0){ tags[j]='j='+j+'(子)'; tones[j]=mark==='down'||mark==='up'?'next':'next'; }
      const tree=diagram('完全二叉树视图（2i+1 左 / 2i+2 右）',a,a.map((_,k)=>[2*k+1,2*k+2].filter(c=>c<a.length)),a.length?[0]:[],[i]);
      if(j>=0) tree.changed=[String(j)];
      t(mark,note,
        D.compare('树形结构与一维物理数组同步',{
          title:'完全二叉树',panels:[tree]
        },{
          title:'物理数组 a[0..n-1]',panels:[
            row('按下标 0 开始连续存放',a,[i],tags,false,tones),
            facts('', ['当前大小 n',a.length],['堆顶 a[0]',a[0]??'空'],['父子关系','父=(j-1)/2，左=2i+1'])
          ]
        },'每次交换同时改写树中父子结点与数组中下标 i、j 两格。'));
    };
    function down(i){
      while(2*i+1<a.length){
        let j=2*i+1;
        if(j+1<a.length&&better(a[j+1],a[j]))j++;
        show('choose','孩子槽 '+(2*i+1)+(2*i+2<a.length?'、'+(2*i+2)+' 中选较'+(min?'小':'大'):' 是唯一选择')+'，比较 a['+j+']='+a[j]+' 与 a['+i+']='+a[i]+'。',i,j);
        if(!better(a[j],a[i])){show('stop','已符合堆序，无需交换。',i);break;}
        [a[i],a[j]]=[a[j],a[i]];show('down','交换槽 '+i+' 和 '+j+'，继续检查下移到 '+j+' 的 '+a[j]+'。',i,j);i=j;
      }
    }
    function build(){
      show('start','按输入顺序填完全二叉树。');
      for(let i=Math.floor(a.length/2)-1;i>=0;i--){show('build','从最后一个非叶起，向前处理下标 '+i+'。',i);down(i);}
    }
    return {t,a,show,better,down,build};
  }

  const huffSource=String.raw`
struct Node { int weight,l=-1,r=-1; char symbol=0; };
int makeTree(vector<Node>& nodes) {
  // 队列只收未被合并的根，同权时先取创建较早者。
  using Pair=pair<int,int>;
  priority_queue<Pair,vector<Pair>,greater<Pair>> q; // @start
  for(int i=0;i<int(nodes.size());++i)q.emplace(nodes[i].weight,i);
  while(q.size()>1) {
    auto [a,u]=q.top();q.pop();
    auto [b,v]=q.top();q.pop(); // @pop
    int i=nodes.size();
    // 两组叶子都加深一层，新增代价为 a+b。
    nodes.push_back({a+b,u,v,0});
    q.emplace(a+b,i); // @merge
  }
  return q.empty()?-1:q.top().second; // @done
}
`;
  function huffTrace(labels,weights,steps){
    const a=weights.map((w,i)=>({w,l:-1,r:-1,s:labels[i]})),pool=a.map((_,i)=>i),t=steps;
    let total=0;
    const sort=()=>pool.sort((i,j)=>a[i].w-a[j].w||i-j);
    function show(mark,note,active=[]){
      const names=a.map(n=>n.s?n.s+':'+n.w:String(n.w));
      const tree=diagram('哈夫曼树逐步合并（左枝 0 / 右枝 1）',names,a.map((_,i)=>kids(a,i)),pool,active);
      tree.edges=tree.edges.map(([u,v])=>[u,v,a[Number(u)].l===Number(v)?'0':'1']);
      t(mark,note,tree,
        row('候选森林树根（按权值升序）',pool.map(i=>names[i]),pool.length>1&&mark==='pop'?[0,1]:[]),
        facts('', ['累计合并权值之和（当前 WPL）',total],['剩余候选树数',pool.length]));
    }
    sort();show('start','每个符号开始时是一棵单结点树。');
    while(pool.length>1){
      const u=pool[0],v=pool[1];
      show('pop','选择权值最小的两棵树 '+a[u].w+' 和 '+a[v].w+'。',[u,v]);
      pool.splice(0,2);
      const w=a[u].w+a[v].w,i=a.length;total+=w;
      a.push({w,l:u,r:v,s:null});pool.push(i);sort();
      show('merge','以权值和 '+w+' 为新根，重新加入候选。',[i]);
    }
    return {a,root:pool[0]??-1,total,show};
  }

  const forestInput=[text('ids','结点名','A B C D E F G H I'),list('parents','双亲数组','-1 0 0 0 -1 4 -1 6 6',16)];
  function encodeForest(f){
    const n=f.ids.length,a=f.ids.map(v=>({v,l:-1,r:-1,p:-1}));
    for(let i=0;i<n;i++)a[i].l=f.children[i][0]??-1;
    for(const siblings of [...f.children,f.roots])
      for(let j=0;j+1<siblings.length;j++)a[siblings[j]].r=siblings[j+1];
    for(let i=0;i<n;i++)for(const j of kids(a,i))a[j].p=i;
    return a;
  }

  D.ch06Util = {
    treeField, getName, alive, quad, binary, kids, rootOf, order, diagram, treePanel, nodeTable, forestFields, parseForest, threadFields,
    thread, threadTable, heapValues, heapMode, heapSource, heapTrace, huffSource, huffTrace, forestInput, encodeForest
  };
})(globalThis.DS);
