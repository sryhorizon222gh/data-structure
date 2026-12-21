(function(D) {
  "use strict";
  const {lesson:L, int, ascii, pick, trace, row, table, facts, require:check} = D;
  const basics='C++ 基础';
  const objects='类与对象';
  const inheritance='继承与多态';

  function choice(prompt,derive,...answers){
    const options=answers.map(([label,why],i)=>({id:String(i),label,why,correct:!why}));
    options.splice(prompt.length%options.length,0,options.shift());
    return {prompt,derive,options};
  }
  const fill=(prompt,answer,why,derive)=>({type:'input',prompt,answer,derive,commonMistakes:[{match:/.*/,why}]});

  const hello = L('cpp-files',basics,'头文件、源文件与 main','3–5',{
    diagram: 'cpp-build-flow',
    caption: '顺着 `hello.h` 的两条支线看两个源文件怎么接上同一个 `greet`，再在底部合成程序。',
    problem: "输入 shanghai，main.cpp 里没写拼接过程，问候语从哪里来？",
    points: ["main.cpp 读到 hello.h 的声明，知道怎样调用函数。hello.cpp 提供定义。链接器把调用和定义接起来，运行后输出 Hello, shanghai.",
      "头文件保护宏避免同一编译单元重复展开。只编译主文件时即使看到了声明，链接时缺少定义仍会失败。"],
    detailTitle: "追踪两份源文件的编译与链接",
    intuition:{paragraphs:['主程序点菜时只需要菜单。图中的 greet 对应课件的 hello，换了做法仍可按同一张菜单点菜。'],
      mapping:[['菜单','hello.h','声明参数和返回类型'],['厨房','hello.cpp','定义函数体'],['顾客','main.cpp','按声明发起调用']]},
    formal:{paragraphs:['预处理器把 #include 指定的内容展开。每个源文件连同展开的头文件构成一个翻译单元。#ifndef 检查宏是否尚未定义，第一次进入就用 #define 做记号，同一单元再次包含便跳到 #endif。另一个源文件独立预处理，仍能看到声明。','编译器依据声明核对调用，链接器再把各目标文件中的调用与定义接起来。保持接口不变时，通常只需重新编译改动的实现并重新链接。'],
      table:{headers:['课件','C++17 示例','原因'],rows:[['<iostream.h>','<iostream>、std::cout','标准库名称在 std 中'],['char *hello(char *)','std::string hello(const std::string&)','只读借用输入，结果自动管理字符空间'],['main()','int main()','明确入口返回类型']]}},
    walkthrough:['① main.cpp 两次包含 hello.h，第二次宏已存在。② hello.cpp 也包含它，编译器能检查定义。③ 链接两份目标文件，运行时将 shanghai 拼成 Hello, shanghai.'],
    codeGuide:{vars:[['FILENAME_H','课件的防重复宏，实际项目宜加入项目名前缀'],['world','调用者提供的名字']],decisions:['按注释拆成三个文件。只在 .cpp 写普通非内联函数体，避免多个翻译单元各自定义它。']},
    summary:{core:'声明让调用可检查，定义提供行为。',relation:'沿用 C 的分文件编译，加入标准库字符串。',whenToUse:'多个源文件共用稳定接口。',whenNot:'类模板通常还要让实例化处看见定义。',pitfalls:'宏保护只在当前翻译单元内有效。',examFocus:'区分缺声明的编译错误与缺定义的链接错误。',realWorld:'替换线性表的内部算法时保持调用方式稳定。'}
  },String.raw`
// hello.h
#ifndef FILENAME_H // @guard
#define FILENAME_H
#include <string>
std::string hello(const std::string& world); // @declare
#endif
// hello.cpp
#include "hello.h"  // 与调用方共用声明
std::string hello(const std::string& world) { // @link
  return "Hello, " + world + "."; // @join
}
// main.cpp
#include <iostream>
#include "hello.h"
#include "hello.h"  // 故意重复，验证宏保护 // @skip
int main() {
  std::cout << hello("shanghai"); // @done
}
`,[ascii('name','调用时传入的名字','shanghai')],({name})=>{
    const t=trace();
    t('guard','首次展开 hello.h，宏尚未定义。',facts('main.cpp',['FILENAME_H','未定义']));
    t('declare','定义宏并读入原型。',row('返回类型、函数、参数',['std::string','hello','const std::string&']));
    t('skip','第二次包含跳过受保护的内容。',facts('main.cpp',['包含次数',2],['原型展开次数',1]));
    t('link','hello.cpp 独立编译，链接时提供定义。',row('构建',['main.o','hello.o','可执行程序'],2));
    t('join','进入函数，拼接前缀和句点。',facts('调用',['world',name]));
    t('done','返回字符串并输出。',row('标准输出',['Hello, '+name+'.']));
    return t.frames;
  },'名字替换 main 中的字符串内容。',{exercises:[choice('只编译并链接 main.cpp，头文件可见，但漏掉 hello.cpp，问题出在哪一步？','预处理展开原型，编译能核对实参。链接时找不到 hello 的函数体。',['链接'],['预处理','头文件存在，宏保护允许首次展开。'],['运行时','调用目标还未解析，无法生成完整程序。'])]});

  const types = L('types-and-scope',basics,'类型、变量、常量、枚举和作用域','6–10',{
    diagram: 'var-ref-box',
    caption: '右图 `a` 和 `r` 指向同一个盒子，就像代码里的 `day` 和 `alias` 共用一份值。',
    problem: "x 从 9 改成 13，为什么 y 变了，z 仍是 9？",
    points: ["初始化时 y 是 x 的引用，两个名字共用一格；z 只复制了一次值。改写 x 后，读 y 得 13，读 z 得 9。",
      "循环从 i=0 到 5 共执行六次，每次通过 y 加 1。最后 x 和 y 都是 19，循环内声明的 i 已离开作用域。"],
    detailTitle: "引用、常量和局部变量的有效范围",
    intuition:{paragraphs:['把图注的 day、alias 换成 x、y。一只抽屉贴两张名签，从任一名字打开都看到同一份内容。'],
      mapping:[['抽屉','int x','存放一个整数'],['第二张名签','int &y = x','绑定到已有对象'],['抄在纸上','int z = x','独立副本']],boundary:'引用初始化时确定对象。之后 y = z 把值写入 x，不能让 y 改绑到 z。'},
    formal:{paragraphs:['字面量 9 是直接写出的值。变量可赋新值，const 对象初始化后不能再赋值。课件 const int pi=3.1415926 会截成 3，保留小数应选 const double。','enum month 后直接跟花括号，Jan=1 后依次递增，省略首值时默认从 0 起。作用域指名字可见的范围。C++17 中 for 初始化声明的 i 在条件、更新和循环体可用，循环结束便不可见。现代 C 也支持循环内声明。'],
      table:{headers:['类型或修饰词','如何选择'],rows:[['char、int','字符、整数'],['float、double','有限精度浮点数，double 通常更精确'],['short、long','调整整数宽度规格，字节数依平台而定'],['signed、unsigned','有符号或无符号整数，后者不能表示负数']]}},
    walkthrough:['① x 为 9 时绑定 y，另存 z。② x 改成 13，读 y 也得 13，z 仍为 9。③ i 从 0 到 5 共执行六轮，每次通过 y 加 1，最终 x 和 y 都是 19。'],
    codeGuide:{vars:[['Mar','枚举值 3'],['last','循环允许的最大下标']],decisions:['先复现课件输出，再反向通过 y 写入，用 z 作对照。']},
    summary:{core:'引用给原对象增加名字。',relation:'GetElem 用返回值报告成功与否，用 e 交付元素。',whenToUse:'需要写回已有变量。',whenNot:'需要保留旧值时应另存副本。',pitfalls:'引用不能比所引用对象活得更久后还继续使用。',examFocus:'追踪赋值对象与 i 的可见范围。',realWorld:'查表成功后把结果写入调用者的缓冲变量。'}
  },String.raw`
#include <iostream>
enum month { Jan=1, Feb, Mar, Apr, May, Jun, July, Aug, Sep, Oct, Nov, Dec };
int main() {
  const int last = 5;
  int x=9, z=x;  // 保存旧值供对照
  int &y = x; // @bind
  x=13; // @write
  std::cout << x << ' ' << y << '\n';
  for (int i=0; i<=last; ++i)
    ++y;  // 通过别名改原值 // @loop
  std::cout << Mar << ' ' << x << ' ' << y << ' ' << z; // @done
}
`,[int('x','初值',9,-99,99),int('next','赋给 x',13,-99,99),int('last','末下标',5,0,9)],({x,next,last})=>{
    const t=trace(),z=x;
    const view=()=>row('两份存储',[x,z],0,{0:'x / y',1:'z'});
    t('bind','y 绑定 x，z 复制 x。',view());
    x=next;t('write','第一行输出 '+x+' '+x+'。',view());
    for(let i=0;i<=last;i++){++x;t('loop','i = '+i+'，通过 y 加一。',view());}
    t('done','循环结束，i 离开作用域。',row('第二行',[3,x,x,z],[],['Mar','x','y','z']));
    return t.frames;
  },'',{exercises:[fill('int x=9; int &y=x; int z=4; y=z; ++z; 此时 x 是多少？','4','别把赋值看作改绑，也不要把 y 当成副本。','y=z 时把 4 写入 x。随后只增加独立的 z，x 仍为 4。')]});

  const io = L('cpp-streams',basics,'控制台、字符与文件流','11–14',{
    diagram: 'cpp-stream-pipe',
    caption: '从左边的键盘或文件顺着 `>>` 到变量盒，再沿 `<<` 走到右边的输出口。',
    problem: "17 和 28 中间有三个空格，第二次读整数会读到空格吗？",
    points: ["第一次提取整数得到 17。下一次 `>>` 默认跳过空白，再读出 28。输出时每个 endl 都换行并刷新缓冲区。",
      "需要保留空格时改用逐字符读取。读写文件还要先检查流状态，打开失败就报告错误；本站只模拟文件操作。"],
    detailTitle: "逐字符读取与文件打开失败",
    intuition:{paragraphs:['把流想成按顺序经过读写口的数据。每次提取都从上一次停下的位置继续。'],mapping:[['进料口','cin >> x','提取到变量'],['成品出口','cout 或 outFile','写正常结果'],['报警口','cerr','单独报告错误']],boundary:'演示模拟流状态，不会在磁盘创建 my.out。'},
    formal:{paragraphs:['课件 <iostream.h>、<fstream.h> 在 C++17 写成 <iostream>、<fstream>。cin、cout、cerr 是流对象。默认格式化提取整数时先跳过空格、制表符和换行，读完数字停在首个不匹配字符。逗号不会自动跳过。','ifstream 读文件，ofstream 写文件，fstream 可读写。构造后立即检查 !outFile，失败就返回。endl 换行并刷新输出缓冲区，单独写换行符不要求立即刷新。']},
    walkthrough:['① 输入 17   28，先取得 17，再跳过空白取得 28。② 控制台分两行输出。③ 切换到文件例题，尝试打开 my.out，成功才写 n 和 f，失败只走 cerr。'],
    codeGuide:{vars:[['file','选择课件的两段独立示例'],['outFile','默认以输出方式打开文件']],decisions:['先检查提取或打开结果，避免拿失败的流继续处理。文件分支使用课件固定数据。']},
    summary:{core:'流携带当前位置和成功状态。',relation:'链式操作每步返回原流的引用。',whenToUse:'按类型顺序读写元素。',whenNot:'含空格的整行姓名可用 getline。',pitfalls:'打开成功也不能保证后续每次写入成功。',examFocus:'判断空白、逗号和 !outFile 的分支。',realWorld:'将表内容与诊断信息送往不同出口。'}
  },String.raw`
#include <iostream>
#include <fstream>
int main() {
  bool file=false; // @mode
  if (!file) {
    int x,y;
    if (!(std::cin >> x >> y)) { // @read
      std::cerr << "bad input"; return 1; // @bad
    }
    std::cout << "x=" << x << std::endl << "y=" << y << std::endl; // @print
  } else {
    std::ofstream outFile("my.out"); // @open
    if (!outFile) {  // 打开失败就停止，避免丢失错误信息
      std::cerr << "cannot open my.out" << std::endl; return 1; // @fail
    }
    int n=70; float f=30.2f;
    outFile << "n:" << n << std::endl << "f:" << f << std::endl; // @save
  }
}
`,[ascii('data','控制台输入','17   28',60),pick('dest','示例','console',{console:'控制台',file:'文件打开成功',fail:'文件打开失败'})],({data,dest})=>{
    const t=trace();
    t('mode','选择输入输出路径。',facts('分支',['file',dest!=='console']));
    if(dest==='console'){
      const values=[];
      for(const key of ['x','y']){
        const m=data.match(/^\s*([+-]?\d+)/);
        const ok=m && +m[1]>=-2147483648 && +m[1]<=2147483647;
        if(ok){values.push(+m[1]);data=data.slice(m[0].length);}
        t('read','尝试提取 '+key+'。',facts('32 位 int',[key,ok?+m[1]:'失败'],['本次成功后余串',ok?JSON.stringify(data):'停止']));
        if(!ok){t('bad','提取失败，提前返回。',row('cerr',['bad input']));return t.frames;}
      }
      t('print','每次 endl 都换行并刷新。',row('cout 两行',['x='+values[0],'y='+values[1]]));
    }else{
      t('open','构造输出流并检查状态。',facts('my.out',['!outFile',dest==='fail']));
      if(dest==='fail')t('fail','直接返回 1。',row('cerr',['cannot open my.out']));
      else t('save','写入两行。',row('my.out',['n:70','f:30.2']));
    }
    return t.frames;
  },'控制台按十进制 32 位 int 模拟，文件分支忽略输入框。',{exercises:[choice('输入 17,28 时，第二次整数提取会怎样？','第一次停在逗号前。第二次跳过零个空白，首字符无法开始整数，流进入失败状态。',['失败'],['得到 28','逗号不属于空白。'],['得到 17','流的位置不会倒回开头。'])]});

  const paramStory = [
    {
      heading: '同一组原变量 p=2, q=3, r=4，三种传参怎么影响内存？',
      prose: [
        '分清传值、传指针和传引用，最省力的办法是**把变量名、值和内存地址并排画出来**。假设 `main()` 中的 `p` 存在地址 `0x1000`，初值为 `2`，我们在函数里执行「乘以 3」：'
      ],
      panel: D.compare('同一操作（*= 3）在内存里的三种结果', {
        title: '① 按值传递 int a（操作副本）',
        badge: '原件不变',
        panels: [D.mem('各自拥有独立地址', [
          {name:'main::p', addr:'0x1000', value:'2', tone:'ok', note:'原件保持 2 不变'},
          {name:'形参 a', addr:'0x2000', value:'6', tone:'next', note:'独立副本，2 → 6'}
        ])]
      }, {
        title: '② 传指针 int *pa 与 ③ 传引用 int &a（改回原件）',
        badge: '原件变成 6',
        panels: [D.mem('指向或直接绑定 0x1000', [
          {name:'main::p / 引用 a', addr:'0x1000', value:'6', tone:'blue', alias:true, note:'a 是 p 的别名，共享 0x1000'},
          {name:'指针 pa', addr:'0x2004', value:'0x1000', tone:'next', note:'存着 p 的地址，*pa *= 3 写回 0x1000'}
        ])]
      }, '传值会开辟新地址复制原值；传指针复制的是地址并通过 `*pa` 间接写回；传引用直接给原地址起别名，不额外复制数据。')
    },
    {
      heading: '如果只想避免复制，又不想函数误改原变量呢？',
      code: 'int ExampleByConsRefer(const int &a, const int &b, const int &c) {\n  return (a + b + c) / 3; // 只能读取原件，任何写入都会编译报错\n}',
      prose: [
        '加上 `const` 就得到**常引用** `const T &`：既和普通引用一样共享原地址（零复制），又由编译器禁止通过形参写入。后面各章的 `InsertElem(const ElemType &e)` 都采用这个约定。'
      ]
    }
  ];

  const param = L('function-parameters',basics,'函数、参数传递和重载','15–22',{
    diagram: 'var-ref-box',
    caption: '左图改的是另一只盒子，右图 `r` 和 `a` 两个名字都能找到同一只盒子。',
    problem: "把 2、3、4 传进函数，内部都乘 3，调用后原数变了吗？",
    points: ["按值传递先复制三份。函数里的值变成 6、9、12，返回后调用者的 p、q、r 仍为 2、3、4。",
      "引用形参直接指代原变量，写入会保留。判断调用哪个重载，先看实参的类型和个数，再看该版本怎样传参。"],
    detailTitle: "追踪副本、引用与重载选择",
    intuition:{paragraphs:['把同一份成绩交给两位老师，一位拿复印件，一位直接改原件。两人都先记下旧分再算平均，所以返回值相同也不能说明原件没变。'],
      mapping:[['复印件','int a','局部副本可写'],['原件','int &a','写入实参'],['只读借阅','const int &a','通过此名只能读']],boundary:'const int a 仍然按值复制，只限制函数内部改副本。const 引用也不阻止别人从其他途径修改原件。'},
    formal:{paragraphs:['调用表达式中的 p、q、r 叫实参，函数定义中的 a、b、c 叫形参。return 结束本次调用并交出值。整数除法向零截断。','重载让同名函数用不同的参数表区分。sum(2,3) 选两个 int，sum(1.1f,2.2f,3.3f) 选三个 float。只换返回类型不能重载。'],
      table:{headers:['课件函数','形参地址与原变量','三倍操作写到哪里','返回依据'],rows:[['ExampleByValue','各自独立地址','只改局部副本','保存的旧值'],['ExampleByRefer','与实参共享同一地址','直接改写实参','保存的旧值'],['ExampleByConsRefer','共享地址但只读','禁止经形参写入','当前实参值']]}},
    walkthrough:['① p,q,r 从 2,3,4 开始。按值调用后副本变 6,9,12，实参仍为 2,3,4，s=3。','② 引用调用先保存旧值，再把原件改成 6,9,12，s 仍为 3。③ 常引用接到已经更新的原件，算得 27/3=9。'],
    codeGuide:{vars:[['x,y,z','在乘三之前保存原数'],['s','接收返回值，与写回实参是两条路径']],decisions:['插入常用 const ElemType &e 借读较大的元素，减少传参复制。把元素存入表中仍可能复制。取元素则用 ElemType &e 写回。']},
    summary:{core:'看形参到底绑定了新地址（副本）还是原地址（指针目标 / 引用别名），就能立刻判断实参会不会变。',relation:'后续各章的 GetElem / DeleteElem 用引用写回结果，InsertElem 用 const 引用只读传入。',whenToUse:'大对象只读用常引用，需要改原件用可写引用或指针。',whenNot:'小整数只作输入时传值通常更直接。',pitfalls:'先乘三再求平均会改变题意。',examFocus:'连续调用要沿用上次留下的实参。',realWorld:'用接口表达插入和读取的数据方向。'}
  },String.raw`
#include <iostream>
int ExampleByValue(int a,int b,int c) {
  int x=a,y=b,z=c;  // 先留底，返回原平均值 // @copy
  a*=3; b*=3; c*=3; // @local
  return (x+y+z)/3; // @vret
}
int ExampleByRefer(int &a,int &b,int &c) {
  int x=a,y=b,z=c; // @ref
  a*=3; b*=3; c*=3; // @write
  return (x+y+z)/3; // @rret
}
int ExampleByConsRefer(const int &a,const int &b,const int &c) {
  return (a+b+c)/3; // @read
}
int sum(int a,int b){ return a+b; } // @two
float sum(float a,float b,float c){ return a+b+c; } // @three
int main(){
  int p=2,q=3,r=4; // @start
  int s=ExampleByValue(p,q,r);
  std::cout << p << ' ' << q << ' ' << r << ' ' << s << '\n';
  s=ExampleByRefer(p,q,r);
  std::cout << p << ' ' << q << ' ' << r << ' ' << s << '\n';
  s=ExampleByConsRefer(p,q,r);  // 读取上一步留下的状态
  std::cout << p << ' ' << q << ' ' << r << ' ' << s << '\n';
  std::cout << sum(2,3) << ' ' << sum(1.1f,2.2f,3.3f);
}
`,[int('a','p',2,-99,99),int('b','q',3,-99,99),int('c','r',4,-99,99)],({a,b,c})=>{
    const t=trace(),old=[a,b,c],next=old.map(x=>3*x),s=Math.trunc((a+b+c)/3);
    const mainBoxes=(v,tone='',aliasNames=null)=>D.mem('main() 中的原变量',[
      {name:aliasNames?'p / '+aliasNames[0]:'p',addr:'0x1000',value:String(v[0]),tone,alias:Boolean(aliasNames)},
      {name:aliasNames?'q / '+aliasNames[1]:'q',addr:'0x1004',value:String(v[1]),tone,alias:Boolean(aliasNames)},
      {name:aliasNames?'r / '+aliasNames[2]:'r',addr:'0x1008',value:String(v[2]),tone,alias:Boolean(aliasNames)}
    ]);
    const copyBoxes=(v,tone='')=>D.mem('函数栈帧中的独立副本',[
      {name:'a',addr:'0x2000',value:String(v[0]),tone},
      {name:'b',addr:'0x2004',value:String(v[1]),tone},
      {name:'c',addr:'0x2008',value:String(v[2]),tone}
    ]);
    t('start','在 main() 栈帧为 p, q, r 分配三块连续地址。',mainBoxes(old,'blue'));
    t('copy','① 按值调用：在函数栈帧另开 0x2000–0x2008 存放副本 a, b, c。',mainBoxes(old),copyBoxes(old,'blue'));
    t.pin('按值调用（独立副本）');
    t.ask(choice('按值调用中执行三次 *=3，返回后 p,q,r 取哪一组？','形参各有独立空间，乘法只改副本。return 只把平均值交给 s。',['保持调用前的值'],['必定变成不同的值','传值没有写回路径。']));
    t('local','a, b, c 乘以 3 变为 '+next.join(', ')+'，但 main() 的 0x1000–0x1008 毫发无损。',mainBoxes(old,'ok'),copyBoxes(next,'next'));
    t('vret','按值调用返回旧平均值 s = '+s+'，副本销毁；原变量 p, q, r 仍为 '+old.join(', ')+'。',mainBoxes(old,'ok'),facts('第一行输出',['p q r s',[...old,s].join(' ')]));
    t('ref','② 引用调用：形参 a, b, c 直接绑定到原地址 0x1000–0x1008（同一块内存挂两个名字）。',mainBoxes(old,'blue',['&a','&b','&c']));
    t.pin('引用调用（共享地址）');
    t.ask(choice('引用调用后，实参满足哪条规则？','a 与 p 是同一个对象，另两对同理。乘三直接写回，零乘三仍为零。',['每项为原数的三倍'],['三项都被赋成平均值','平均值只赋给 s。']));
    t('write','对照相同初值执行 *= 3：左侧按值只改新地址，右侧传引用直接改写原地址。',D.compare('执行 *= 3 后的内存对照',
      {title:'按值传递（不同地址）',panels:[copyBoxes(next,'next'),mainBoxes(old,'ok')]},
      {title:'按引用传递（共享原地址）',panels:[mainBoxes(next,'next',['&a','&b','&c'])]},
      '若改用指针 int* pa=&p，则通过 *pa *= 3 同样写回 0x1000。'));
    t('rret','引用调用返回保存的旧平均值 s = '+s+'，但此时原变量已永久变为 '+next.join(', ')+'。',mainBoxes(next,'next'),facts('第二行输出',['p q r s',[...next,s].join(' ')]));
    t('read','③ 常引用读取已被改写的新原件，算得平均值 '+(a+b+c)+'，无法修改原件。',mainBoxes(next,'ok',['const &a','const &b','const &c']),facts('第三行输出',['p q r s',[...next,a+b+c].join(' ')]));
    t.pin('常引用只读');
    t('two','重载匹配：两个 int 实参匹配第一版 sum(int, int)。',facts('函数重载',['调用','sum(2, 3)'],['返回值',5]));
    t('three','重载匹配：三个 float 实参匹配第二版 sum(float, float, float)。',facts('函数重载',['调用','sum(1.1f, 2.2f, 3.3f)'],['返回值','6.6']));
    return t.frames;
  },'可修改 p, q, r 的初值，观察每次调用后内存地址与原变量的变化。',{
    story: paramStory,
    presets: [
      {label: '看按值 vs 引用的内存对照', values: {a: 2, b: 3, c: 4}, step: 5},
      {label: '看按值调用（原变量不变）', values: {a: 2, b: 3, c: 4}, step: 2},
      {label: '看常引用读取更新后的值', values: {a: 2, b: 3, c: 4}, step: 7}
    ],
    exercises:[choice('Insert(const ElemType &e) 内写 e = other，普通可赋值元素为何仍报错？','先看 & 确认别名，再看 const 限制写入。需要加工输入时先复制一份再改。',['不能经只读引用赋值'],['引用不能参与赋值','普通可写引用赋值会改原对象。'],['必须改成指针才能复制','直接用 ElemType tmp=e 即可复制。']),
      fill('p,q,r 为 1,2,2，先调用 ExampleByRefer，再调用 ExampleByConsRefer。第二次返回多少？','5','不要把第一次截断后的平均值乘三。','引用把实参改成 3,6,6，第二次重新计算 (3+6+6)/3=5。')]});

  const allocation = L('dynamic-memory',basics,'动态内存与对象生命周期','23',{
    diagram: 'stack-heap-mem',
    problem: 'p 和 q 都指向整数 8，把 p 清空，q 还能读到 8 吗？',
    points: [
      '`int *p = new int(8);` 创建一个整数。执行 `int *q = p;` 只复制地址，两个指针共用一个对象。',
      '如果只执行 `p = nullptr;`，对象仍在，能通过 q 读到 8。此时可用 `delete q;` 释放它。若丢掉唯一地址却没释放，就会泄漏内存。',
      '回到图中，若先执行 `delete p;`，对象生命结束，p 和 q 都悬空（保存的地址已失效）。再清空 p 也不会修复 q，不能读 *q 或重复释放。',
      '单个对象用 new 和 delete 配对。下面再试一组，`new int[n]{}` 创建 n 个初值为 0 的整数，逐格写入 8，最后用 `delete[] p` 一次释放。本站 n=0 时直接返回。'
    ],
    extra: [{title:'和 C 的 malloc、free 有什么区别？',points:'malloc 和 free 管理原始存储，不自动调用构造或析构函数。new 创建对象，delete 销毁对象并释放存储，不能混用两套操作。'}],
    summary:{core:'地址变量和动态对象有各自的生命周期。',relation:'链表按结点释放，顺序表常整块释放。',whenToUse:'大小或存活时间由运行过程决定。',whenNot:'一般应用可用 vector 或智能指针管理所有权。',pitfalls:'不能混用 free 和 delete，也不能重复释放。',examFocus:'区分泄漏、悬空和空指针。',realWorld:'链表清空时逐个归还结点。'}
  },String.raw`
void demo(int n,int x){
  int *p=nullptr; // @init
  if(n==0) return; // @empty
  p=new int[n]{};  // 先把每个元素初始化为零 // @alloc
  for(int i=0;i<n;++i) p[i]=x; // @fill
  delete[] p;  // 与数组形式的 new 配对 // @free
  p=nullptr;  // 避免此变量继续保存旧地址 // @clear
}
`,[int('n','申请长度',4,0,12),int('x','填充值',8,-999,999)],({n,x})=>{
    const t=trace(),a=Array(n).fill(0);
    const state=(mark,note,p,heap,i=-1)=>t(mark,note,
      D.mem('栈区指针变量',[
        {name:'int *p',addr:'0x7ff0',value:p,tone:p==='悬空 (0x3000)'?'bad':p==='0x3000'?'blue':'muted',
          note:p==='悬空 (0x3000)'?'堆内存已归还，切勿再解引用':p==='0x3000'?'指向堆数组首地址':'不指向任何对象'}
      ]),
      heap?row('堆区数组（起始地址 0x3000）',heap,i,Object.fromEntries(heap.map((_,k)=>[k,'0x'+(0x3000+k*4).toString(16)])),false,i>=0?{[i]:'next'}:{})
        :D.mem('堆区状态',[{name:'0x3000 块',value:mark==='init'||mark==='empty'?'未申请':'已归还系统',tone:mark==='free'?'bad':'muted'}]));
    state('init','先建立栈区指针变量 p，初值为 nullptr。','nullptr');
    if(!n){state('empty','n = 0 按示例约定提前返回，未向堆区申请内存。','nullptr');return t.frames;}
    state('alloc','new int[n]{} 在堆区 0x3000 申请并清零，首地址交给 p。','0x3000',a);
    a.forEach((_,i)=>{a[i]=x;state('fill','写入 p['+i+']（地址 0x'+(0x3000+i*4).toString(16)+'）= '+x+'。','0x3000',a,i);});
    t.ask(choice('刚执行 delete[] p，还没执行下一行，哪项成立？','释放的是数组，局部变量仍在作用域内。下一行才显式置空。',['数组已释放，p 悬空'],['p 自动变成 nullptr','delete[] 不给指针变量赋空值。'],['只释放第一格','数组形式释放整块分配。']));
    state('free','delete[] p 释放堆数组，但 p 仍留着旧地址 0x3000（悬空指针）。','悬空 (0x3000)');
    state('clear','显式 p = nullptr，彻底清除旧地址。','nullptr');
    return t.frames;
  },'',{exercises:[choice('int *p=new int(8); int *q=p; delete p; p=nullptr; 接下来能读 *q 吗？','复制地址没有复制整数。delete p 结束唯一整数的生命，置空只改变 p。',['不能，q 已悬空'],['可以，q 还保存 8','q 保存的是地址，目标已释放。'],['不能，因为 q 自动为空','两个指针变量独立，q 没有被置空。']),
    choice('唯一指针 q 指向 new Node 创建的结点，直接 q=nullptr 会怎样？','没有执行 delete，又丢掉唯一地址，结点无法再被回收。',['内存泄漏'],['自动析构','给裸指针赋值不会销毁目标对象。'])]});

  const records = L('struct-union',basics,'结构体、联合与标记字段','24–28',{
    diagram: 'struct-vs-union',
    caption: '左边的三个字段各占一格，右边先看 `tag` 标签，再看同一格当前装的是哪种数。',
    problem: "先存整数 75，再写入 30.25，原来的 75 还能读吗？",
    points: ["联合里的成员共用存储。写入 fval 后，当前有效成员换成浮点数，外部标记也应从 INT 改成 FLOAT。",
      "本例只按标记读取有效成员。若姓名、工号、工资要同时保留，应用结构体分别存放，复制时整条记录一起复制。"],
    detailTitle: "标记与实际成员不一致会怎样",
    intuition:{paragraphs:['职工卡有三个独立栏目。可擦写白板只有一块，改写后要同步更换旁边的类型牌。'],mapping:[['职工卡','struct person','三个字段同时有效'],['白板','union utag','各成员从同一地址开始'],['类型牌','utype','记录当前有效成员']],boundary:'联合不会自动更新外部标记。只换标记也不能把整数转换为浮点数。'},
    formal:{paragraphs:['当前存有活对象的成员叫活动成员。这里给 fval 赋值会复用 ival 的存储并结束旧成员的生命。C++17 中不能再按旧成员读取。课件的 char* 若指向字符串字面量，应改用 const char*。'],
      table:{headers:['比较','struct person','union utag'],rows:[['成员位置','各有空间','重叠共用'],['所需大小','容纳全部字段及可能的填充','至少容纳最大成员，还要满足对齐'],['读法','按需访问任一字段','先看 utype 再选成员']]}},
    walkthrough:['① 把 pr1 赋给 pr2，姓名、工号和工资一起复制。② 写入整数并标为 INT。③ 改写为 30.25 后同步设为 FLOAT，读者只走 fval 分支。'],
    codeGuide:{vars:[['uval','复用存储的联合对象'],['utype','存放在联合之外，避免被覆盖']],decisions:['沿用课件的标记判断，用流按真实类型输出，避免把浮点和字符串交给 %d。']},
    summary:{core:'同时需要的字段分开存，互斥字段可共享。',relation:'广义表先查 tag，再访问原子或子表指针。',whenToUse:'分支互斥且能维护标记。',whenNot:'要同时保留原值和新值时用结构体。',pitfalls:'写新成员后忘改标记会读错分支。',examFocus:'比较大小时考虑对齐，不能简单相加。',realWorld:'符号表按类型保存整数、浮点数或文本地址。'}
  },String.raw`
#include <iostream>
struct person { char name[20]; unsigned long id; int salary; };
union utag { int ival; float fval; const char *pval; };
enum Type { INT, FLOAT, STRING };
void demo(int x, Type target){
  person pr1={"Frank Voltaire",12345678,2456}, pr2;
  pr2=pr1; // @copy
  utag uval;
  uval.ival=x; Type utype=INT; // @int
  // 每次改写都同步标记，读者才知道哪个成员有效
  if(target==FLOAT){ uval.fval=30.25f; utype=FLOAT; } // @real
  if(target==STRING){ uval.pval="Frank"; utype=STRING; } // @str
  if(utype==INT) std::cout << uval.ival; // @ival
  else if(utype==FLOAT) std::cout << uval.fval; // @fval
  else std::cout << uval.pval; // @pval
}
`,[int('x','初始整数',75,-9999,9999),pick('tag','最终类型','real',{integer:'INT',real:'FLOAT',str:'STRING'})],({x,tag})=>{
    const t=trace(),person=row('pr2 独立字段',['Frank Voltaire',12345678,2456],[],['name','id','salary']);
    t('copy','逐成员复制，同一记录中三项并存。',person);
    const view=(type,key,v)=>table('同一块存储',['外部标记','活动成员','内容'],[[type,key,v]],0);
    t('int','先写整数。',person,view('INT','ival',x));
    const [type,key,v]={integer:['INT','ival',x],real:['FLOAT','fval',30.25],str:['STRING','pval','Frank']}[tag];
    if(tag!=='integer')t(tag,'覆盖原存储，ival 不再有效。',person,view(type,key,v));
    t(key,'根据 '+type+' 读取 '+key+'。',row('输出',[v]));
    return t.frames;
  },'',{exercises:[choice('写入 uval.fval 后忘了把 INT 改成 FLOAT，按标记读取会怎样？','写入已切换活动成员，旧标记却让程序访问失效的 ival，本例行为未定义。',['访问了非活动成员'],['自动取整','共享存储没有执行数值转换。'],['仍得到旧整数','联合没有另存一份整数。'])]});

  const timeFields=[int('h','时',14,-99,99),int('m','分',25,-99,99),int('s','秒',9,-99,99)];
  const validTime=({h,m,s})=>[h>=0&&h<24?h:0,m>=0&&m<60?m:0,s>=0&&s<60?s:0];
  const clockText=([h,m,s])=>(h%12||12)+':'+String(m).padStart(2,'0')+':'+String(s).padStart(2,'0')+(h<12?' AM':' PM');

  const classes = L('class-interface',objects,'类、对象、消息与封装','29–36',{
    diagram: 'class-object-this',
    caption: '从 `class Time` 模具往下看 `t1` 和 `t2`，两块饼干各有自己的状态。',
    problem: "传给 Time 的是 14、25、9，为什么显示成下午 2 点？",
    points: ["对象先保存 14:25:09。显示时用 14−12 得 2，输出 2:25:09 PM，内部小时仍为 14。",
      "调用者通过公开函数设时，类自己检查范围。再试 14、70、9，只有无效的分钟归零，结果为 14:00:09。"],
    detailTitle: "设时校验与两种显示方式",
    intuition:{paragraphs:['课件中“人”是类，张三和李四是两个实例，各有身高和体重。同样，两个 Time 对象共用规则，却各自保存时间。'],mapping:[['人类','class Time','规定属性和操作'],['张三、李四','t1、t2','每个对象有自己的状态'],['请人校时','t.setTime(...)','向对象发出请求，即消息']]},
    formal:{paragraphs:['算法分解先列读入、检查、打印等步骤。面向对象分解先确定谁拥有数据和维护规则，再把步骤放进对应操作。','public 是外部可调用的接口，private 限制外部直接访问。对象对外始终应满足的条件叫不变式。这里小时为 0–23，分秒各为 0–59。私有化之后仍需每个写入口都检查。']},
    walkthrough:['① 构造为 0,0,0，显示 12:00:00 AM。② 设置 14,25,9，显示 2:25:09 PM。③ 尝试 70,70,70，三项分别归零，不保留旧时间。试试 14,70,9，只有分归零。'],
    codeGuide:{vars:[['Time::','指明类外定义的函数属于 Time'],['printStandardTime() const','只读显示，不改变内部 24 小时制']],decisions:['沿用 TIME1.H 与 TIME1.cpp 分工，统一课件中大小写不一致的成员名。用类内初值保证首次打印有效。']},
    summary:{core:'让维护数据的对象控制写入。',relation:'顺序表的长度必须在零与容量之间。',whenToUse:'多个调用方依赖同一组合法性规则。',whenNot:'无需约束的简单记录可公开字段。',pitfalls:'本例逐项归零，既不截到最大值也不整组拒绝。',examFocus:'区分内部小时与 AM/PM 显示。',realWorld:'把时间格式变化封装在输出函数中。'}
  },String.raw`
// TIME1.H
#ifndef TIME1_H
#define TIME1_H
class Time {
public:
  Time()=default;
  void setTime(int,int,int);
  void printStandardTime() const;
private:
  int hour=0,minute=0,second=0; // @init
};
#endif
// TIME1.cpp
#include "TIME1.H"
#include <iostream>
void Time::setTime(int h,int m,int s){
  // 分别校验，保留其余合法字段
  hour=h>=0 && h<24?h:0; // @hour
  minute=m>=0 && m<60?m:0; // @minute
  second=s>=0 && s<60?s:0; // @second
}
void Time::printStandardTime() const{
  std::cout << (hour%12?hour%12:12) << ':' // @print
            << (minute<10?"0":"") << minute << ':'
            << (second<10?"0":"") << second << (hour<12?" AM\n":" PM\n");
}
int main(){
  Time t; t.printStandardTime();
  t.setTime(14,25,9); t.printStandardTime();
  t.setTime(70,70,70); t.printStandardTime();
}
`,timeFields,values=>{
    const t=trace(),v=[0,0,0],keys=['hour','minute','second'];
    const view=i=>row('私有状态',v,i,keys);
    const print=()=>t('print','根据内部值转换显示。',view(-1),row('输出',[clockText(v)]));
    t('init','创建对象，三项初值为零。',view(-1));print();
    for(const input of [values,{h:70,m:70,s:70}]){
      const raw=[input.h,input.m,input.s];
      validTime(input).forEach((n,i)=>{
        v[i]=n;t(keys[i],keys[i]+' 输入 '+raw[i]+(raw[i]===n?'，合法。':'，越界归零。'),view(i));
      });print();
    }
    return t.frames;
  },'输入框控制第一次设时，第二次固定使用课件反例。',{exercises:[choice('t.setTime(12,60,5) 后显示什么？','12 点是中午，分钟 60 越界归零，秒 5 补前导零。',['12:00:05 PM'],['12:00:00 AM','误把一个非法字段当作整组清零。'],['12:59:05 PM','规则是归零，没有取上界。'])]});

  const life = L('construct-destruct',objects,'构造、默认实参与析构','37–40',{
    diagram: 'class-object-this',
    caption: '把图中的两块独立饼干想成先后创建的 `first` 和 `second`，出门时沿创建顺序倒着收。',
    problem: "t2 只传一个 2，另外两项从哪里来？",
    points: ["构造时按顺序填入小时、分、秒。t2(2) 补两个 0，t3(15,30) 补一个 0。t5(28,70,99) 传齐了，但三项越界，校验后都为 0。",
      "默认实参只补缺少的值。离开同一作用域时，已构造的自动对象按相反顺序析构，最后创建的 t5 最先结束。"],
    detailTitle: "从 t1 到 t5 逐个核对生命周期",
    intuition:{paragraphs:['将图注的 first、second 扩展为依次入场的 t1 到 t5。入场时补齐资料，离开同一作用域时后进先出。'],mapping:[['入场登记','构造函数','建立可用初态'],['缺项补零','默认实参','补齐右侧省略项'],['离场结清','析构函数','归还拥有的资源']],boundary:'逆序针对同一作用域内已构造的自动对象。局部裸指针离场不会替堆对象执行 delete。'},
    formal:{paragraphs:['构造函数与类同名，没有返回类型。TIME2.H 的 Time(int=0, int=0, int=0) 可零参数调用，因此也是默认构造函数。默认值在声明处写一次。C++17 允许类内成员初值，也可用初始化列表直接初始化。','析构函数 ~Time() 无参数。Time 只有整数，用默认析构即可。拥有裸数组的顺序表应初始化长度、容量和指针，析构时 delete[]。拥有结点的链表先建立空链，析构时保存后继再逐个 delete。']},
    walkthrough:['① t1 全补零，t2(2) 补分秒，t3(15,30) 只补秒。② t4(12,20,40) 不补，t5(28,70,99) 三项经校验归零。③ 离开 main 时，从 t5 到 t1 依次结束生命。'],
    codeGuide:{vars:[['hr,min,sec','调用前已补齐的参数'],['hour,minute,second','校验后的实际状态']],decisions:['仅保留 TIME2 的构造与析构部分。面板显示内部值，画出编译器自动安排的析构顺序。']},
    summary:{core:'构造建立不变式，析构完成资源清理。',relation:'资源获取即初始化（RAII）把资源交给对象管理。',whenToUse:'表对象负责一段动态存储的生命周期。',whenNot:'借来的指针不能擅自释放。',pitfalls:'拥有裸指针时还要处理复制，避免浅拷贝后重复释放。',examFocus:'区分省略参数和传入非法参数。',realWorld:'局部容器提前返回时仍能清理资源。'}
  },String.raw`
// TIME2.H
class Time {
public:
  Time(int=0, int=0, int=0);
  ~Time()=default;  // 只有整数，无需手工释放 // @destroy
private:
  int hour,minute,second;
};
// TIME2.cpp（合并展示）
Time::Time(int hr,int min,int sec)
  : hour(hr>=0 && hr<24?hr:0), // @check
    minute(min>=0 && min<60?min:0),
    second(sec>=0 && sec<60?sec:0) {}
int main(){
  Time t1; // @t1
  Time t2(2); // @t2
  Time t3(15,30); // @t3
  Time t4(12,20,40); // @t4
  Time t5(28,70,99); // @t5
} // 同一作用域结束，按构造的逆序析构
`,[int('h','t5 时',28,-99,99),int('m','t5 分',70,-99,99),int('s','t5 秒',99,-99,99)],({h,m,s})=>{
    const t=trace(),live=[];
    const view=()=>table('仍存活的对象',['对象','时、分、秒','标准时间'],live);
    [[],[2],[15,30],[12,20,40],[h,m,s]].forEach((args,i)=>{
      const id='t'+(i+1),[h=0,m=0,s=0]=args;
      t(id,id+' 提供 '+args.length+' 项，补齐后再校验。',row('完整实参',[h,m,s]));
      const v=validTime({h,m,s});live.push([id,v.join(', '),clockText(v)]);
      t('check','完成 '+id+' 的初始化。',view());
    });
    while(live.length){const [id]=live.pop();t('destroy',id+' 析构完成。',live.length?view():facts('作用域',['存活对象',0]));}
    return t.frames;
  },'修改 t5 可比较越界校验和默认补值。',{exercises:[fill('按示例声明五个对象，第二个析构的是谁？填写对象名。','t4','按创建顺序数会得到 t2，注意先创建的后销毁。','同一块内逆序析构，顺序为 t5、t4、t3、t2、t1。')]});

  const helper = L('helpers-and-friends',objects,'私有工具函数、访问器和友元','41–43',{
    diagram: 'class-object-this',
    caption: '先认图上 `public` 的按钮和 `private` 的护壳，再想谁获准越过护壳读坐标。',
    problem: "输出点 [-4, 9] 后，为什么还能接着写一个感叹号？",
    points: ["先算 `cout << p`。友元运算符收到点 p，调用私有的 write 输出坐标，再把原输出流按引用返回。",
      "下一次 `<<` 接到的仍是 cout，最终得到 [-4, 9]!。友元能访问私有成员，但它不是成员函数，必须明确传入 p。"],
    detailTitle: "沿两次输出追踪流引用",
    intuition:{paragraphs:['柜台回答“还有空位吗”，内部人员负责核对账本。特别授权的打印员可以拿到排版所需的资料。'],mapping:[['查询窗口','getX()、getY()','返回坐标'],['是非问答','IsEmpty()、IsFull()','返回布尔值'],['授权打印员','friend operator<<','可调用私有工具']]},
    formal:{paragraphs:['私有工具函数只为内部操作服务。访问函数提供读取，判断函数回答条件是否成立。定长栈取顶前查 IsEmpty，压入前查 IsFull。','课件 Point 用 protected 坐标以便派生类访问。本例改用 private 并抽出 write。C++17 用 std::ostream& 接收输出流，const Point& 只读借用点。返回同一流的引用才能接着输出。']},
    walkthrough:['① cout << p << "!" 按左结合先计算 cout << p。② 非成员 operator<< 调用 p.write(output) 写出 [-4, 9]。③ 返回 output，下一次 << 继续在原流末尾写 !。'],
    codeGuide:{vars:[['output','调用者指定的流，可能是文件'],['write','集中维护括号和分隔符']],decisions:['左操作数是流，所以把运算符写成非成员。若只用公开 getX 和 getY 就能完成输出，也可以不授予友元权限。']},
    summary:{core:'公开查询，隐藏细节，按需授权。',relation:'与 cin 连续提取一样，链式输出依赖返回流引用。',whenToUse:'输出确实要访问非公开成员。',whenNot:'普通查询已有公开接口时避免扩大访问权限。',pitfalls:'写死 cout 会让文件输出跑到屏幕上。',examFocus:'说明返回 void 为什么无法继续 <<。',realWorld:'用同一个运算符把结点写到屏幕或日志。'}
  },String.raw`
#include <iostream>
class Point {
  float x,y;
  void write(std::ostream& out) const {
    out << '[' << x << ", " << y << ']'; // @write
  }
public:
  Point(float a=0,float b=0):x(a),y(b){}
  float getX() const { return x; }
  float getY() const { return y; }
  friend std::ostream& operator<<(std::ostream&,const Point&);
};
std::ostream& operator<<(std::ostream& output,const Point& p){
  p.write(output); // @friend
  return output;  // 交还原流，让下一个 << 接着写 // @ret
}
int main(){
  Point p(-4,9); // @start
  std::cout << p << "!"; // @chain
}
`,[int('x','x',-4,-999,999),int('y','y',9,-999,999)],({x,y})=>{
    const t=trace(),str='['+x+', '+y+']';
    t('start','创建点。',facts('公开查询',['getX()',x],['getY()',y]));
    t('friend','左操作数绑定流，右操作数绑定点。',row('operator<<',['cout','p']));
    t('write','私有工具完成排版。',row('已写入',[str]));
    t('ret','返回同一个流。',facts('返回引用',['output','std::cout']));
    t('chain','继续输出感叹号。',row('最终输出',[str+'!']));
    return t.frames;
  },'',{exercises:[choice('把 Point 输出运算符返回类型改为 void 并删去 return，cout << p << 1 会怎样？','左结合得到 (cout << p) << 1，第一步结果为 void，无法充当第二个运算符的流。',['第二步编译失败'],['只打印点','编译阶段已无法匹配第二个运算符。'],['仍然连写','第一步的输出副作用无法代替返回值。'])]});

  const self = L('this-pointer',objects,'隐含参数 this','47–49',{
    diagram: 'class-object-this',
    caption: '看 `t1`、`t2` 各自的 `this` 箭头，换到代码里的 `u`、`v` 也一样各指各的。',
    problem: "u 存 88，v 存 99，同一个 print 怎样知道读谁？",
    points: ["调用 u.print() 时，this 指向 u。写 y、`this->y`、`(*this).y` 都读到 88。",
      "改成 v.print()，函数体没变，接收调用的对象换成 v，三次都读到 99。静态成员函数没有当前对象，也没有 this。"],
    detailTitle: "把省略的 this 补回去",
    intuition:{paragraphs:['同一套查档步骤，先要确定当前档案。图中两个 Time 换成 UsingThis 的 u 和 v，调用点左侧的对象决定打开哪一份。'],mapping:[['档案编号','this','当前对象的地址'],['打开档案','*this','当前对象本身'],['档案字段','this->y','该对象的成员']],boundary:'this 是非静态成员函数的隐含参数。静态成员函数没有当前实例，也没有 this。'},
    formal:{paragraphs:['在 print() const 中，this 指向只读的 UsingThis。没有同名局部变量遮蔽时，y 等价于 this->y。指针先解引用再取成员就写成 (*this).y，括号保证先执行 *。','第 3 章 operator= 若用 const SeqList &sa 接收源表，if (&sa != this) 比较两对象地址。若先释放自己的数组再从同一个对象复制，源数据也已丢失。']},
    walkthrough:['① u(88) 与默认构造的 v 各有一份 y。② u.print() 中 this 指向 u，三次输出 88。③ 改选 v，函数体相同，三次都读到默认值 99。'],
    codeGuide:{vars:[['u、v','不同地址上的对象'],['y','每个对象各自拥有的整数']],decisions:['用 const 限制打印操作只读。若形参也叫 y，可用 this->y 明确选择成员。']},
    summary:{core:'调用对象决定 this 的值。',relation:'引用参数取地址后可与 this 比较身份。',whenToUse:'消除同名歧义或识别自赋值。',whenNot:'普通非成员函数需要显式对象参数。',pitfalls:'内容相等不代表地址相同。',examFocus:'将三种写法还原到同一对象。',realWorld:'手写表的深拷贝赋值时保护源数据。'}
  },String.raw`
#include <iostream>
class UsingThis {
  int y;
public:
  UsingThis(int a=99):y(a){}
  void print() const {
    std::cout << "y=" << y << '\n'; // @short
    std::cout << "this->y=" << this->y << '\n'; // @arrow
    std::cout << "(*this).y=" << (*this).y << '\n'; // @dot
  }
};
int main(){
  UsingThis u(88),v; // @init
  u.print();  // 换成 v.print() 即切换接收对象 // @call
}
`,[int('x','u 的初值',88,-999,999),pick('who','接收对象','u',{u:'u',v:'v'})],({x,who})=>{
    const t=trace(),i=who==='u'?0:1,v=[x,99];
    const view=()=>row('对象各自的成员',v,i,['u.y','v.y']);
    t('init','分别初始化两份成员。',view());
    t('call',who+'.print() 隐含传入地址。',view(),facts('调用',['this','&'+who]));
    const out=[];
    ['y','this->y','(*this).y'].forEach((key,k)=>{
      out.push(key+'='+v[i]);t(['short','arrow','dot'][k],key+' 读取 '+who+'.y。',view(),row('累计输出',out));
    });
    return t.frames;
  },'',{exercises:[choice('两个独立顺序表 a、b 内容相同，a=b 时 &sa != this 为何值？','sa 绑定 b，this 是 &a。两个对象地址不同，条件成立。',['true'],['false','把逐元素相等与对象身份相同混淆了。'])]});

  const inherit = L('inheritance',inheritance,'继承、基类指针与派生对象','44–46',{
    diagram: 'inherit-poly-tpl',
    caption: '看左上方 `Point(x,y)` 往下多了半径 `r`，就成了 `Circle(x,y,r)`。',
    problem: "指向圆的 Point 指针，能直接读半径 2.7 吗？",
    points: ["圆 c 含圆心 (1.2, 8.9) 和半径 2.7。把 &c 交给基类指针后，可通过它访问 Point 的公开接口，半径仍属于 Circle。",
      "本例用多态基类和 dynamic_cast 检查实际对象。若只指向普通点，向下转换返回 nullptr，必须跳过半径访问。"],
    detailTitle: "对照指向圆和指向普通点",
    intuition:{paragraphs:['一张扩展表单保留基础栏，再添半径栏。拿着基础栏的阅读权限，可以查看坐标。'],mapping:[['基础栏','Point 基类子对象','保存 x、y'],['扩展表单','Circle 派生对象','增加 radius'],['基础视角','Point*','只能直接使用基类接口']],boundary:'圆和圆心还可以用组合表示，即让 Circle 内部保存一个 Point 对象。'},
    formal:{paragraphs:['class Circle: public Point 允许从 Circle* 隐式向上转换到 Point*。初始化列表 : Point(a, b) 先构造基类部分，再初始化 radius。','课件 (Circle*)pointPtr 没有运行时检查。若实际是纯 Point，错误向下转换会导致未定义行为，读 radius 可能越界，没有可预测的数值。C++17 示例为 Point 增加虚析构，使它成为多态类型，便可用 dynamic_cast 检查。']},
    walkthrough:['① 课件 c(2.7,1.2,8.9) 首项是半径，后两项给 Point。② pointPtr=&c 时检查能找回完整的圆。③ 改为 &p，检查得到 nullptr，跳过取半径。'],
    codeGuide:{vars:[['pointPtr','两次均是 Point*'],['circlePtr','检查成功才指向圆']],decisions:['用同一个检查函数处理两种来源。保留危险语句作注释，不执行无效读取。']},
    summary:{core:'指针转换不能改变对象实际拥有的成员。',relation:'基类接口与实际对象的区别是动态联编的基础。',whenToUse:'派生类能满足基类接口约定时公有继承。',whenNot:'仅为复用几个字段可优先组合。',pitfalls:'纯 Point 没有 radius，不能假定读出 0。',examFocus:'辨认构造顺序、向上转换和受检向下转换。',realWorld:'通过公共接口访问对象，必要时检查扩展能力。'}
  },String.raw`
#include <iostream>
class Point {
protected:
  float x,y;
public:
  Point(float a,float b):x(a),y(b){}
  virtual ~Point()=default;  // 使运行时检查可用
};
class Circle: public Point {
  float radius;
public:
  Circle(float r,float a,float b)
    : Point(a, b), radius(r) {} // @base
  float getRadius() const {return radius;}
  double area() const {return 3.14159*radius*radius;}
};
void inspect(Point* pointPtr){
  // 禁用课件反例 (Circle*)pointPtr，纯 Point 没有半径
  Circle* circlePtr=dynamic_cast<Circle*>(pointPtr); // @cast
  if(circlePtr) std::cout << circlePtr->getRadius() << '\n'; // @radius
  else std::cout << "no circle\n"; // @stop
}
int main(){
  Point p(3.5f,5.3f);
  Circle c(2.7f,1.2f,8.9f);
  Point* pointPtr=&c; // @up
  inspect(pointPtr);
  pointPtr=&p; // @plain
  inspect(pointPtr);
}
`,[ascii('x','圆心 x','1.2',8),ascii('y','圆心 y','8.9',8),ascii('r','半径','2.7',8)],({x,y,r})=>{
    check([x,y,r].every(v=>/^[+-]?\d{1,3}(\.\d{1,3})?$/.test(v))&&+r>=0,'坐标和半径限整数部分 1–3 位、小数最多 3 位，半径非负。');
    const t=trace();
    t('base','先初始化 Point，再初始化半径。',row('Circle c',[+x,+y,+r],[],['x','y','radius']));
    t('up','向上转换，完整对象仍在。',facts('pointPtr',['类型','Point*'],['实际对象','Circle c']));
    t('cast','检查成功。',facts('circlePtr',['结果','&c']));
    t('radius','允许读取圆的半径。',row('输出',[+r]));
    t('plain','改指向独立的点 p。',row('Point p',[3.5,5.3],[],['x','y']));
    t.ask(choice('此时 dynamic_cast<Circle*>(pointPtr) 得到什么？','检查当前对象才发现它只有 Point 部分，因此指针形式的转换失败并返回空指针。',['nullptr'],['仍是 &c','指针已改指 p。'],['半径为 0 的圆','转换不会新建对象或补字段。']));
    t('cast','纯 Point 无法转成 Circle。',facts('circlePtr',['结果','nullptr']));
    t('stop','跳过解引用，避免越界。',table('两次检查',['实际对象','结果','输出'],[['Circle','&c',+r],['Point','nullptr','no circle']],1));
    return t.frames;
  },'',{exercises:[choice('对纯 Point 使用 (Circle*)&p 再调用 getRadius()，能预测输出吗？','p 没有 Circle 子对象，强转没有合法目标，继续读半径没有定义良好的结果。',['不能，行为未定义'],['输出 0','没有执行 Circle 构造函数。'],['必定编译失败','强制转换可能通过编译，仍缺乏运行时保障。'])]});

  const virtuals = L('dynamic-dispatch',inheritance,'虚函数、动态联编与工资计算','50–53',{
    diagram: 'inherit-poly-tpl',
    caption: '顺着左下角 `earnings()` 的两条箭头看，同一个按钮会走到两张不同的算薪表。',
    problem: "同一个员工指针，为什么两次工资计算分别得到 0 和 650？",
    points: ["指针指向提成员工 Sue。非虚对照按基类接口取示例值 0；虚调用找到实际对象的提成算法，算出 650。",
      "虚函数允许在运行时选择覆盖版本。换成计件员工，同一句调用得到 500。"],
    detailTitle: "比较静态联编与动态联编",
    intuition:{paragraphs:['工资窗口收到同一个请求。按窗口统一规则只能给出统一结果，按员工实际合同才知道用底薪、提成、件数还是工时。'],mapping:[['窗口标牌','静态类型 Employee*','编译时可见的接口'],['实际合同','动态类型','指针当前指向的对象类型'],['按合同结算','虚函数调用','运行时选择最终覆盖版本']],boundary:'同名函数不会自动产生动态派发。左侧为对照实验，约定基类给 0，课件没有规定这个基类工资。'},
    formal:{paragraphs:['联编指把调用与函数实现对应起来。普通非虚成员按表达式的静态类型选择。基类声明 virtual 后，通过基类指针或引用调用，执行实际对象的最终覆盖函数。派生类写 override 能让编译器检查签名。','课件 ptr->print() 与 ptr->earnings() 可用同一机制。本例只追踪算薪。直接写 b.earnings() 时已知 b 是 Boss，不应据此推断基类函数没有 virtual。'],
      table:{headers:['实际对象','本例计薪规则','课件数据结果'],rows:[['Boss','固定周薪','800'],['CommissionWorker','200 + 3 × 150','650'],['PieceWorker','2.5 × 200','500'],['HourlyWorker','13.75 × 40','550']]}},
    walkthrough:['① Employee* ptr 指向 Sue 的 CommissionWorker。② 非虚对照中，即使派生类有同名函数，仍选 Employee 的实现，得 0。③ 虚调用进入提成公式，得 650。④ 改指计件员工，调用语句不变，结果变为 500。'],
    codeGuide:{vars:[['ptr','指向栈上员工对象，不负责释放'],['plain','非虚对照，故意与 earnings 使用不同名字以便并排运行']],decisions:['两列用同一指针、同一对象。派生类的 plain 隐藏同名基类函数，earnings 则覆盖虚函数。计时按普通工时计算，示例未引入加班规则。']},
    summary:{core:'先看静态类型和函数是否为虚，再看实际对象。',relation:'若经 SeqList 指针 delete 派生对象，基类应提供可访问的虚析构，如 virtual ~SeqList()，先清理派生部分再清理基类。',whenToUse:'运行期需要处理不同实现，或允许通过基类指针销毁派生对象。',whenNot:'单纯使用类模板不要求虚析构。',pitfalls:'C++17 经非虚析构的基类指针删除派生对象是未定义行为。',examFocus:'区分同名隐藏、虚函数覆盖与参数重载。',realWorld:'增加新的员工类型时，工资汇总循环仍可调用同一个接口。'}
  },String.raw`
#include <iostream>
struct Employee {
  double plain() const {return 0;}  // 非虚对照 // @static
  virtual double earnings() const=0;  // 由具体工种提供算法
  virtual ~Employee()=default;
};
struct Boss: Employee {
  double plain() const {return earnings();}
  double earnings() const override {return 800;} // @fixed
};
struct CommissionWorker: Employee {
  double plain() const {return earnings();}
  double earnings() const override {return 200+3*150;} // @commission
};
struct PieceWorker: Employee {
  double plain() const {return earnings();}
  double earnings() const override {return 2.5*200;} // @pieces
};
struct HourlyWorker: Employee {
  double plain() const {return earnings();}
  double earnings() const override {return 13.75*40;} // @hourly
};
int main(){
  Boss b; CommissionWorker c; PieceWorker p; HourlyWorker h;
  Employee* ptr=&c;  // 可换为 &b、&p 或 &h // @ptr
  std::cout << ptr->plain() << ' '; // @call
  std::cout << ptr->earnings(); // @virtual
}
`,[pick('role','实际对象','commission',{fixed:'Boss',commission:'CommissionWorker',pieces:'PieceWorker',hourly:'HourlyWorker'})],({role})=>{
    const t=trace();
    const [type,who,formula,value]={
      fixed:['Boss','John Smith','固定周薪',800],commission:['CommissionWorker','Sue Jones','200 + 3 × 150',650],
      pieces:['PieceWorker','Bob Lewis','2.5 × 200',500],hourly:['HourlyWorker','Karen Price','13.75 × 40',550]
    }[role];
    const identity=facts('同一个 ptr',['静态类型','Employee*'],['动态类型',type],['姓名',who]);
    t('ptr','选定实际员工。',identity);
    t('call','先调用非虚成员 plain。',identity);
    t('static','编译期按 Employee* 选定基类函数。',facts('Employee::plain',['返回值',0]));
    t.ask(choice('同一个 ptr 接着调用 earnings()，执行谁的实现？','基类声明 virtual，'+type+' 覆盖了该函数。按当前对象计算 '+formula+'，得到 '+value+'。',[type+'::earnings'],['Employee::plain','混淆了非虚对照与虚调用。'],['由指针变量名决定','变量名不参与运行时派发。']));
    t('virtual','沿虚函数接口找到 '+type+' 的覆盖版本。',identity);
    t(role,'两次调用共用同一个对象。',D.compare('工资计算',
      {title:'静态联编 · 无 virtual',panels:[facts('ptr->plain()',['依据','Employee*'],['实现','Employee::plain'],['工资',0])]},
      {title:'动态联编 · 有 virtual',panels:[facts('ptr->earnings()',['依据',type],['算法',formula],['工资',value])]},'切换工种，观察哪一列跟随实际对象变化。'));
    return t.frames;
  },'切换工种对应修改 ptr 的指向，金额沿用课件样本。',{exercises:[choice('Base* p = new Derived; delete p; 若 Base 的析构非虚，C++17 中会怎样？','实际对象是 Derived，经 Base* 删除时需要虚析构保证完整销毁。缺少这一条件就没有定义良好的行为。',['行为未定义'],['保证只执行基类析构','不能把某次观察到的现象当成语言保证。'],['有其他虚函数就足够','普通虚函数不会让析构自动成为虚函数。']),
    fill('ptr 指向 PieceWorker，ptr->earnings() 的返回值是多少？','500','别套用统一的 0 或提成员工的底薪。','虚调用选中计件算法，每件 2.5，共 200 件，相乘得到 500。')]});

  const samples={int:['99','77'],double:['23.45','9.9'],char:['w','m']};
  const templates = L('class-templates',inheritance,'类模板与实例化','54–57',{
    diagram: 'inherit-poly-tpl',
    caption: '看右边 `Pair<T>` 分出 `Pair<int>` 和 `Pair<char>`，只换材料类型，保留同一套步骤。',
    problem: "交换 99 和 77 的类，能直接拿来交换两个字符吗？",
    points: ["用 int 实例演示，temp 保存 99 → 第一格写 77 → 第二格写回 99。若省去暂存，第一步覆盖后就找不回 99。",
      "把类型参数换成 char，编译器按需要生成对应版本，仍按同样顺序交换 w 和 m。"],
    detailTitle: "再用浮点数和字符实例化",
    intuition:{paragraphs:['一张交换流程单留出材料类型空格。图中的 Pair<T> 在课件中拼作 pair<elemttype>，填入类型后临时格也随之改变。'],mapping:[['空格','elemttype','类型参数'],['填好规格','pair<double>','具体类型的实例化'],['中转格','temp','暂存第一个值']],boundary:'实例化由编译器按需完成。这里每个实例要求两个参数同型，且元素能复制构造和赋值。'},
    formal:{paragraphs:['template <class elemttype> 中 class 表示类型参数，写 typename 也可以，int 同样能代入。实例化就是用具体类型形成相应的类及所需成员。自定义 pair 与标准库 std::pair 是不同类型。','课件把声明和实现分放在 pair.h、pair.cpp。隐式实例化通常需要看到定义，因此此处把成员定义放进类体，实际可一并放在头文件。']},
    walkthrough:['① int 实例先打印 99 77，暂存 99，再写入 77，最后恢复到第二格，得到 77 99。② double 实例把 23.45 和 9.9 交换。③ char 实例把 w m 变成 m w，三次都遵循相同写入顺序。'],
    codeGuide:{vars:[['firstelem、secondelem','swap 接收原变量的地址'],['temp','复制原首值，防止覆盖丢失'],['printpair','按值读取用于展示']],decisions:['沿用课件指针版 swap，对照第 4 节的引用传参。用初始化直接保存首值，少要求元素支持默认构造。']},
    summary:{core:'把变化的类型抽成参数，复用稳定的操作。',relation:'SeqList<int> 与 SeqList<char> 同用顺序存储算法，LinkList 也可把结点数据类型参数化。',whenToUse:'多种类型需要相同操作步骤。',whenNot:'运行中按实际对象选择不同行为时考虑虚函数。',pitfalls:'两个地址都必须指向有效对象。',examFocus:'代入类型后逐步追踪 temp 和两个实参。',realWorld:'表模板可存整数或自定义记录，具体操作要求元素支持相应运算。'}
  },String.raw`
#include <iostream>
template <class elemttype> class pair {
public:
  void swap(elemttype *firstelem,elemttype *secondelem){
    elemttype temp=*firstelem;  // 在覆盖之前保留旧值 // @save
    *firstelem=*secondelem; // @one
    *secondelem=temp; // @two
  }
  void printpair(elemttype a,elemttype b){
    std::cout << a << ' ' << b << '\n'; // @print
  }
};
template<class T> void demo(T a,T b){
  ::pair<T> p; // 显式指向全局模板，避免与 std::pair 重名 // @start
  p.printpair(a,b);
  p.swap(&a,&b);  // 传入当前这两个变量的地址
  p.printpair(a,b);
}
int main(){
  demo(99,77);
  demo(23.45,9.9);
  demo('w','m');
}
`,[ascii('a','第一个值','99',12),ascii('b','第二个值','77',12),Object.assign(pick('kind','元素类型','int',{int:'int',double:'double',char:'char'}),{
    sync(els,val){
      if(Object.values(samples).some(([a,b])=>els.a.value===a&&els.b.value===b))
        [els.a.value,els.b.value]=samples[val];
    }
  })],({a,b,kind})=>{
    if(kind==='char') check(a.length===1&&b.length===1,'char 需要两个单字符。');
    else{
      const pattern=kind==='int'?/^[+-]?\d{1,7}$/:/^[+-]?\d{1,3}(\.\d{1,3})?$/;
      check(pattern.test(a)&&pattern.test(b),kind==='int'?'请输入两个最多 7 位的整数。':'请输入两个整数部分 1–3 位、小数最多 3 位的十进制数。');
      a=+a;b=+b;
    }
    const t=trace(),view=temp=>row('交换状态',[a,b,temp],[],['a','b','temp']);
    t('start','实例化 pair<'+kind+'>。',view());
    t('print','交换前输出。',row('第一行',[a,b]));
    const temp=a;t('save','保存原来的 a。',view(temp));
    a=b;t('one','把 b 写入 a，原值仍在 temp。',view(temp));
    b=temp;t('two','用暂存值更新 b。',view(temp));
    t('print','swap 返回，局部 temp 生命周期结束。',row('第二行',[a,b]));
    return t.frames;
  },'每次追踪 main 中的一组调用。切换课件样本时自动填入对应数值。',{exercises:[choice('把最后一步改成 *secondelem=*firstelem，输入 99、77，输出什么？','第一步暂存 99，第二步首格已改成 77。错误的第三步再读首格，导致两格都为 77。',['77 77'],['77 99','虽然保存了 temp，错误代码没有使用它。'],['99 99','第二步写入的是第二格的 77。']),
    fill('pair<double> 实例中 temp 的具体类型是什么？','double','elemttype 是占位名，填入实例化后的类型。','把类声明中的 elemttype 全部替换为 double，临时变量也变为 double。')]});
  D.chapters[2]=[hello,types,io,param,allocation,records,classes,life,helper,self,inherit,virtuals,templates];
})(globalThis.DS);
