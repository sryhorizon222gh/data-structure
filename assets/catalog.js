"use strict";
globalThis.COURSE = [
  {
    "number": 1,
    "title": "绪论",
    "description": "从算法、逻辑关系与存储方式入手，用实际操作次数衡量程序。",
    "icon": "layers",
    "tone": "green",
    "ppt": "第1章 绪论.pptx",
    "pages": 40,
    "lessons": [
      {
        "id": "algorithm-program",
        "title": "算法 + 数据结构 = 程序",
        "group": "算法与数据结构",
        "pages": "3",
        "path": [
          "数据结构基础",
          "概念与逻辑结构"
        ],
        "mode": "concept"
      },
      {
        "id": "data-elements",
        "title": "数据、元素、数据项与对象",
        "group": "基本概念",
        "pages": "4–7",
        "path": [
          "数据结构基础",
          "概念与逻辑结构"
        ],
        "mode": "concept"
      },
      {
        "id": "logical-structures",
        "title": "四类逻辑结构",
        "group": "基本概念",
        "pages": "8–14",
        "path": [
          "数据结构基础",
          "概念与逻辑结构"
        ],
        "mode": "concept"
      },
      {
        "id": "storage-layout",
        "title": "顺序与链接存储",
        "group": "存储方式",
        "pages": "15–17",
        "path": [
          "数据结构基础",
          "物理存储方式"
        ],
        "mode": "pointer"
      },
      {
        "id": "index-hash",
        "title": "索引与散列存储",
        "group": "存储方式",
        "pages": "18–20",
        "path": [
          "数据结构基础",
          "物理存储方式"
        ],
        "mode": "algorithm"
      },
      {
        "id": "frequency",
        "title": "算法特性与语句频度",
        "group": "性能与复杂度",
        "pages": "21–23",
        "path": [
          "算法效率与复杂度",
          "语句频度与增长量级"
        ],
        "mode": "formula"
      },
      {
        "id": "growth-order",
        "title": "渐近上界与增长量级",
        "group": "性能与复杂度",
        "pages": "24–31",
        "path": [
          "算法效率与复杂度",
          "语句频度与增长量级"
        ],
        "mode": "formula"
      },
      {
        "id": "best-worst-average",
        "title": "最好、最坏与平均时间",
        "group": "性能与复杂度",
        "pages": "32–34",
        "path": [
          "算法效率与复杂度",
          "情况分析与空间复杂度"
        ],
        "mode": "algorithm"
      },
      {
        "id": "count-loops",
        "title": "单层、嵌套与倍增循环",
        "group": "性能与复杂度",
        "pages": "35–37",
        "path": [
          "算法效率与复杂度",
          "情况分析与空间复杂度"
        ],
        "mode": "formula"
      },
      {
        "id": "space-complexity",
        "title": "辅助空间复杂度",
        "group": "性能与复杂度",
        "pages": "38",
        "path": [
          "算法效率与复杂度",
          "情况分析与空间复杂度"
        ],
        "mode": "concept"
      }
    ]
  },
  {
    "number": 2,
    "title": "C++ 程序设计语言简介",
    "description": "从变量、引用和函数走到类、对象、继承与动态多态。",
    "icon": "code",
    "tone": "blue",
    "ppt": "第2章 C++程序设计语言简介.pptx",
    "pages": 59,
    "lessons": [
      {
        "id": "cpp-files",
        "title": "头文件、源文件与 main",
        "group": "C++ 基础",
        "pages": "3–5",
        "path": [
          "C++ 语言基础",
          "程序结构、类型与流"
        ],
        "mode": "concept"
      },
      {
        "id": "types-and-scope",
        "title": "类型、变量、常量、枚举和作用域",
        "group": "C++ 基础",
        "pages": "6–10",
        "path": [
          "C++ 语言基础",
          "程序结构、类型与流"
        ],
        "mode": "concept"
      },
      {
        "id": "cpp-streams",
        "title": "控制台、字符与文件流",
        "group": "C++ 基础",
        "pages": "11–14",
        "path": [
          "C++ 语言基础",
          "程序结构、类型与流"
        ],
        "mode": "concept"
      },
      {
        "id": "function-parameters",
        "title": "函数、参数传递和重载",
        "group": "C++ 基础",
        "pages": "15–22",
        "path": [
          "C++ 语言基础",
          "函数传参、动态内存与复合类型"
        ],
        "mode": "pointer"
      },
      {
        "id": "dynamic-memory",
        "title": "动态内存与对象生命周期",
        "group": "C++ 基础",
        "pages": "23",
        "path": [
          "C++ 语言基础",
          "函数传参、动态内存与复合类型"
        ],
        "mode": "pointer"
      },
      {
        "id": "struct-union",
        "title": "结构体、联合与标记字段",
        "group": "C++ 基础",
        "pages": "24–28",
        "path": [
          "C++ 语言基础",
          "函数传参、动态内存与复合类型"
        ],
        "mode": "concept"
      },
      {
        "id": "class-interface",
        "title": "类、对象、消息与封装",
        "group": "类与对象",
        "pages": "29–36",
        "path": [
          "面向对象基础",
          "类、封装与构造析构"
        ],
        "mode": "concept"
      },
      {
        "id": "construct-destruct",
        "title": "构造、默认实参与析构",
        "group": "类与对象",
        "pages": "37–40",
        "path": [
          "面向对象基础",
          "类、封装与构造析构"
        ],
        "mode": "algorithm"
      },
      {
        "id": "helpers-and-friends",
        "title": "私有工具函数、访问器和友元",
        "group": "类与对象",
        "pages": "41–43",
        "path": [
          "面向对象基础",
          "友元与 this 指针"
        ],
        "mode": "concept"
      },
      {
        "id": "this-pointer",
        "title": "隐含参数 this",
        "group": "类与对象",
        "pages": "47–49",
        "path": [
          "面向对象基础",
          "友元与 this 指针"
        ],
        "mode": "pointer"
      },
      {
        "id": "inheritance",
        "title": "继承、基类指针与派生对象",
        "group": "继承与多态",
        "pages": "44–46",
        "path": [
          "继承、多态与泛型",
          "派生、虚函数与类模板"
        ],
        "mode": "concept"
      },
      {
        "id": "dynamic-dispatch",
        "title": "虚函数、动态联编与工资计算",
        "group": "继承与多态",
        "pages": "50–53",
        "path": [
          "继承、多态与泛型",
          "派生、虚函数与类模板"
        ],
        "mode": "algorithm"
      },
      {
        "id": "class-templates",
        "title": "类模板与实例化",
        "group": "继承与多态",
        "pages": "54–57",
        "path": [
          "继承、多态与泛型",
          "派生、虚函数与类模板"
        ],
        "mode": "concept"
      }
    ]
  },
  {
    "number": 3,
    "title": "线性表",
    "description": "在顺序表和单链、循环链、双向链中观察移位、改链和多项式合并。",
    "icon": "list",
    "tone": "sand",
    "ppt": "第3章 线性表.pptx",
    "pages": 95,
    "lessons": [
      {
        "id": "linear-list",
        "title": "线性表及其操作接口",
        "group": "线性表的定义",
        "pages": "3–5",
        "path": [
          "线性表与顺序存储",
          "顺序表原理与移位代价"
        ],
        "mode": "concept"
      },
      {
        "id": "seq-list",
        "title": "顺序表的容量、访问和遍历",
        "group": "顺序表",
        "pages": "6–17、21",
        "path": [
          "线性表与顺序存储",
          "顺序表原理与移位代价"
        ],
        "mode": "concept"
      },
      {
        "id": "seq-edit",
        "title": "顺序表插入、删除与移动次数",
        "group": "顺序表",
        "pages": "18–20、22–25",
        "path": [
          "线性表与顺序存储",
          "顺序表原理与移位代价"
        ],
        "mode": "algorithm"
      },
      {
        "id": "seqlist-class-def",
        "title": "1. SeqList 类模板定义与内存布局",
        "group": "顺序表",
        "subgroup": "SeqList 类定义与全套实现",
        "pages": "7–9",
        "path": [
          "线性表与顺序存储",
          "SeqList 类模板实现",
          "结构与内存管理"
        ],
        "mode": "class"
      },
      {
        "id": "seqlist-constructors",
        "title": "2. 构造函数：空表与数组初始化",
        "group": "顺序表",
        "subgroup": "SeqList 类定义与全套实现",
        "pages": "8、10–11",
        "path": [
          "线性表与顺序存储",
          "SeqList 类模板实现",
          "结构与内存管理"
        ],
        "mode": "class"
      },
      {
        "id": "seqlist-destructor",
        "title": "3. 析构函数 ~SeqList() 与内存释放",
        "group": "顺序表",
        "subgroup": "SeqList 类定义与全套实现",
        "pages": "8、12",
        "path": [
          "线性表与顺序存储",
          "SeqList 类模板实现",
          "结构与内存管理"
        ],
        "mode": "class"
      },
      {
        "id": "seqlist-copy-ctor",
        "title": "4. 拷贝构造函数（浅拷贝 vs 深拷贝）",
        "group": "顺序表",
        "subgroup": "SeqList 类定义与全套实现",
        "pages": "9",
        "path": [
          "线性表与顺序存储",
          "SeqList 类模板实现",
          "结构与内存管理"
        ],
        "mode": "class"
      },
      {
        "id": "seqlist-copy-assign",
        "title": "5. 赋值运算符 operator= 与自赋值防线",
        "group": "顺序表",
        "subgroup": "SeqList 类定义与全套实现",
        "pages": "9",
        "path": [
          "线性表与顺序存储",
          "SeqList 类模板实现",
          "结构与内存管理"
        ],
        "mode": "class"
      },
      {
        "id": "seqlist-status-clear",
        "title": "6. 状态查询与清空：GetLength / IsEmpty / Clear",
        "group": "顺序表",
        "subgroup": "SeqList 类定义与全套实现",
        "pages": "8、13、21",
        "path": [
          "线性表与顺序存储",
          "SeqList 类模板实现",
          "查询、遍历与修改"
        ],
        "mode": "class"
      },
      {
        "id": "seqlist-traverse",
        "title": "7. 函数指针遍历 Traverse",
        "group": "顺序表",
        "subgroup": "SeqList 类定义与全套实现",
        "pages": "8、14",
        "path": [
          "线性表与顺序存储",
          "SeqList 类模板实现",
          "查询、遍历与修改"
        ],
        "mode": "class"
      },
      {
        "id": "seqlist-locate",
        "title": "8. 按值定位 LocateElem",
        "group": "顺序表",
        "subgroup": "SeqList 类定义与全套实现",
        "pages": "8、15",
        "path": [
          "线性表与顺序存储",
          "SeqList 类模板实现",
          "查询、遍历与修改"
        ],
        "mode": "class"
      },
      {
        "id": "seqlist-get",
        "title": "9. 按位取值 GetElem 与 Status 返回码",
        "group": "顺序表",
        "subgroup": "SeqList 类定义与全套实现",
        "pages": "9、16",
        "path": [
          "线性表与顺序存储",
          "SeqList 类模板实现",
          "查询、遍历与修改"
        ],
        "mode": "class"
      },
      {
        "id": "seqlist-set",
        "title": "10. 按位修改 SetElem",
        "group": "顺序表",
        "subgroup": "SeqList 类定义与全套实现",
        "pages": "9、17",
        "path": [
          "线性表与顺序存储",
          "SeqList 类模板实现",
          "查询、遍历与修改"
        ],
        "mode": "class"
      },
      {
        "id": "seqlist-insert-at",
        "title": "11. 任意位置插入 InsertElem(i, e)",
        "group": "顺序表",
        "subgroup": "SeqList 类定义与全套实现",
        "pages": "9、19",
        "path": [
          "线性表与顺序存储",
          "SeqList 类模板实现",
          "插入与删除操作"
        ],
        "mode": "class"
      },
      {
        "id": "seqlist-insert-tail",
        "title": "12. 表尾追加重载 InsertElem(e)",
        "group": "顺序表",
        "subgroup": "SeqList 类定义与全套实现",
        "pages": "9、20",
        "path": [
          "线性表与顺序存储",
          "SeqList 类模板实现",
          "插入与删除操作"
        ],
        "mode": "class"
      },
      {
        "id": "seqlist-delete",
        "title": "13. 按位删除 DeleteElem(i, e)",
        "group": "顺序表",
        "subgroup": "SeqList 类定义与全套实现",
        "pages": "9、18",
        "path": [
          "线性表与顺序存储",
          "SeqList 类模板实现",
          "插入与删除操作"
        ],
        "mode": "class"
      },
      {
        "id": "singly-list",
        "title": "单链表结点、头结点和定位",
        "group": "链式表示",
        "pages": "26–30、35–48",
        "path": [
          "链式存储结构",
          "单链表原理与改链"
        ],
        "mode": "pointer"
      },
      {
        "id": "linked-edit",
        "title": "单链表插入与删除的改链顺序",
        "group": "链式表示",
        "pages": "31–34、49–51",
        "path": [
          "链式存储结构",
          "单链表原理与改链"
        ],
        "mode": "pointer"
      },
      {
        "id": "linklist-class-def",
        "title": "1. Node 结点与 LinkList 类模板定义",
        "group": "链式表示",
        "subgroup": "LinkList 单链表类定义与全套实现",
        "pages": "35–40",
        "path": [
          "链式存储结构",
          "LinkList 类模板实现",
          "结构与生命周期"
        ],
        "mode": "class"
      },
      {
        "id": "linklist-ctor-dtor",
        "title": "2. 构造、析构与清空：LinkList / ~LinkList / Clear",
        "group": "链式表示",
        "subgroup": "LinkList 单链表类定义与全套实现",
        "pages": "36–37、41–44",
        "path": [
          "链式存储结构",
          "LinkList 类模板实现",
          "结构与生命周期"
        ],
        "mode": "class"
      },
      {
        "id": "linklist-copy-assign",
        "title": "3. 深拷贝构造与赋值运算符 operator=",
        "group": "链式表示",
        "subgroup": "LinkList 单链表类定义与全套实现",
        "pages": "40",
        "path": [
          "链式存储结构",
          "LinkList 类模板实现",
          "结构与生命周期"
        ],
        "mode": "class"
      },
      {
        "id": "linklist-status-traverse",
        "title": "4. 长度、判空与函数指针遍历：GetLength / IsEmpty / Traverse",
        "group": "链式表示",
        "subgroup": "LinkList 单链表类定义与全套实现",
        "pages": "39、45",
        "path": [
          "链式存储结构",
          "LinkList 类模板实现",
          "遍历与查找读写"
        ],
        "mode": "class"
      },
      {
        "id": "linklist-locate",
        "title": "5. 按值定位 LocateElem",
        "group": "链式表示",
        "subgroup": "LinkList 单链表类定义与全套实现",
        "pages": "39、46",
        "path": [
          "链式存储结构",
          "LinkList 类模板实现",
          "遍历与查找读写"
        ],
        "mode": "class"
      },
      {
        "id": "linklist-get-set",
        "title": "6. 按位取值与修改：GetElem / SetElem",
        "group": "链式表示",
        "subgroup": "LinkList 单链表类定义与全套实现",
        "pages": "40、47–48",
        "path": [
          "链式存储结构",
          "LinkList 类模板实现",
          "遍历与查找读写"
        ],
        "mode": "class"
      },
      {
        "id": "linklist-insert",
        "title": "7. 任意位置插入与表尾追加：InsertElem(i, e) / InsertElem(e)",
        "group": "链式表示",
        "subgroup": "LinkList 单链表类定义与全套实现",
        "pages": "40、50–51",
        "path": [
          "链式存储结构",
          "LinkList 类模板实现",
          "插入与删除实现"
        ],
        "mode": "class"
      },
      {
        "id": "linklist-delete",
        "title": "8. 按位删除 DeleteElem(i, e)",
        "group": "链式表示",
        "subgroup": "LinkList 单链表类定义与全套实现",
        "pages": "40、49",
        "path": [
          "链式存储结构",
          "LinkList 类模板实现",
          "插入与删除实现"
        ],
        "mode": "class"
      },
      {
        "id": "reverse-list",
        "title": "原地逆置单链与存储密度",
        "group": "链式表示",
        "pages": "52–55",
        "path": [
          "链式存储结构",
          "逆置、循环与双向链表"
        ],
        "mode": "pointer"
      },
      {
        "id": "circular-list",
        "title": "单循环链与带头结点的遍历",
        "group": "链式表示",
        "pages": "56–57",
        "path": [
          "链式存储结构",
          "逆置、循环与双向链表"
        ],
        "mode": "pointer"
      },
      {
        "id": "doubly-linked",
        "title": "双向循环链的改链",
        "group": "链式表示",
        "pages": "58–75",
        "path": [
          "链式存储结构",
          "逆置、循环与双向链表"
        ],
        "mode": "pointer"
      },
      {
        "id": "dbllist-class-def",
        "title": "1. DblNode 结点与 DblLinkList 类模板定义",
        "group": "链式表示",
        "subgroup": "DblLinkList 双向循环链表类定义与全套实现",
        "pages": "59–64",
        "path": [
          "链式存储结构",
          "DblLinkList 类模板实现",
          "结构与生命周期"
        ],
        "mode": "class"
      },
      {
        "id": "dbllist-ctor-dtor",
        "title": "2. 构造、析构与清空：DblLinkList / ~DblLinkList / Clear",
        "group": "链式表示",
        "subgroup": "DblLinkList 双向循环链表类定义与全套实现",
        "pages": "60–61、65–68",
        "path": [
          "链式存储结构",
          "DblLinkList 类模板实现",
          "结构与生命周期"
        ],
        "mode": "class"
      },
      {
        "id": "dbllist-copy-assign",
        "title": "3. 深拷贝构造与赋值运算符 operator=",
        "group": "链式表示",
        "subgroup": "DblLinkList 双向循环链表类定义与全套实现",
        "pages": "64",
        "path": [
          "链式存储结构",
          "DblLinkList 类模板实现",
          "结构与生命周期"
        ],
        "mode": "class"
      },
      {
        "id": "dbllist-query-traverse",
        "title": "4. 状态、遍历与定位：GetLength / IsEmpty / Traverse / LocateElem",
        "group": "链式表示",
        "subgroup": "DblLinkList 双向循环链表类定义与全套实现",
        "pages": "63、69–70",
        "path": [
          "链式存储结构",
          "DblLinkList 类模板实现",
          "遍历、读写与插删"
        ],
        "mode": "class"
      },
      {
        "id": "dbllist-get-set",
        "title": "5. 按位取值与修改：GetElem / SetElem",
        "group": "链式表示",
        "subgroup": "DblLinkList 双向循环链表类定义与全套实现",
        "pages": "64、71–72",
        "path": [
          "链式存储结构",
          "DblLinkList 类模板实现",
          "遍历、读写与插删"
        ],
        "mode": "class"
      },
      {
        "id": "dbllist-insert-delete",
        "title": "6. 插入、表尾 O(1) 追加与删除：InsertElem / DeleteElem",
        "group": "链式表示",
        "subgroup": "DblLinkList 双向循环链表类定义与全套实现",
        "pages": "64、73–75",
        "path": [
          "链式存储结构",
          "DblLinkList 类模板实现",
          "遍历、读写与插删"
        ],
        "mode": "class"
      },
      {
        "id": "static-list",
        "title": "静态链表与备用链",
        "group": "链式表示",
        "pages": "76–79",
        "path": [
          "链式存储结构",
          "数组模拟链表（静态链表）"
        ],
        "mode": "pointer"
      },
      {
        "id": "sets-intersection",
        "title": "用顺序表求集合交",
        "group": "线性表的应用",
        "pages": "80–81",
        "path": [
          "线性表的典型应用",
          "集合交与一元多项式"
        ],
        "mode": "algorithm"
      },
      {
        "id": "polynomial-add",
        "title": "一元多项式的链式表示与相加",
        "group": "线性表的应用",
        "pages": "82–92",
        "path": [
          "线性表的典型应用",
          "集合交与一元多项式"
        ],
        "mode": "algorithm"
      }
    ]
  },
  {
    "number": 4,
    "title": "栈、队列和递归",
    "description": "用入栈、出队和递归栈理解表达式计算、循环队列与汉诺塔。",
    "icon": "stack",
    "tone": "green",
    "ppt": "第4章 栈、队列和递归.pptx",
    "pages": 128,
    "lessons": [
      {
        "id": "array-stack",
        "title": "栈的基本操作与顺序栈",
        "group": "栈",
        "pages": "4–22、53",
        "path": [
          "栈（后进先出）",
          "顺序栈与 SeqStack",
          "顺序栈原理"
        ],
        "mode": "algorithm"
      },
      {
        "id": "seqstack-class-def",
        "title": "1. SeqStack 类模板定义与构造/析构",
        "group": "栈",
        "subgroup": "SeqStack 顺序栈类定义与全套实现",
        "pages": "11、13–15",
        "path": [
          "栈（后进先出）",
          "顺序栈与 SeqStack",
          "SeqStack 类模板实现"
        ],
        "mode": "class"
      },
      {
        "id": "seqstack-status-traverse",
        "title": "2. 状态、清空与从顶到底遍历：GetLength / IsEmpty / Clear / Traverse",
        "group": "栈",
        "subgroup": "SeqStack 顺序栈类定义与全套实现",
        "pages": "16–18、22",
        "path": [
          "栈（后进先出）",
          "顺序栈与 SeqStack",
          "SeqStack 类模板实现"
        ],
        "mode": "class"
      },
      {
        "id": "seqstack-push-top-pop",
        "title": "3. 入栈、取顶与出栈：Push / Top / Pop",
        "group": "栈",
        "subgroup": "SeqStack 顺序栈类定义与全套实现",
        "pages": "19–21",
        "path": [
          "栈（后进先出）",
          "顺序栈与 SeqStack",
          "SeqStack 类模板实现"
        ],
        "mode": "class"
      },
      {
        "id": "seqstack-copy-assign",
        "title": "4. 深拷贝构造与赋值运算符 operator=",
        "group": "栈",
        "subgroup": "SeqStack 顺序栈类定义与全套实现",
        "pages": "13",
        "path": [
          "栈（后进先出）",
          "顺序栈与 SeqStack",
          "SeqStack 类模板实现"
        ],
        "mode": "class"
      },
      {
        "id": "shared-stacks",
        "title": "两个栈共享一个数组",
        "group": "栈",
        "pages": "23–25",
        "path": [
          "栈（后进先出）",
          "共享栈与链栈",
          "双栈与链栈原理"
        ],
        "mode": "algorithm"
      },
      {
        "id": "linked-stack",
        "title": "链栈的栈顶与结点释放",
        "group": "栈",
        "pages": "26–38",
        "path": [
          "栈（后进先出）",
          "共享栈与链栈",
          "双栈与链栈原理"
        ],
        "mode": "pointer"
      },
      {
        "id": "linkstack-class-def",
        "title": "1. LinkStack 类模板定义、构造、析构与清空",
        "group": "栈",
        "subgroup": "LinkStack 链栈类定义与全套实现",
        "pages": "28–31、34",
        "path": [
          "栈（后进先出）",
          "共享栈与链栈",
          "LinkStack 类模板实现"
        ],
        "mode": "class"
      },
      {
        "id": "linkstack-status-traverse",
        "title": "2. 计数、判空与遍历：GetLength / IsEmpty / Traverse",
        "group": "栈",
        "subgroup": "LinkStack 链栈类定义与全套实现",
        "pages": "32–33、38",
        "path": [
          "栈（后进先出）",
          "共享栈与链栈",
          "LinkStack 类模板实现"
        ],
        "mode": "class"
      },
      {
        "id": "linkstack-push-top-pop",
        "title": "3. 头插式入栈、取顶与出栈：Push / Top / Pop",
        "group": "栈",
        "subgroup": "LinkStack 链栈类定义与全套实现",
        "pages": "35–37",
        "path": [
          "栈（后进先出）",
          "共享栈与链栈",
          "LinkStack 类模板实现"
        ],
        "mode": "class"
      },
      {
        "id": "postfix",
        "title": "用栈计算后缀表达式",
        "group": "表达式的应用",
        "pages": "39–43",
        "path": [
          "栈（后进先出）",
          "表达式求值与转换"
        ],
        "mode": "algorithm"
      },
      {
        "id": "infix-postfix",
        "title": "中缀式转换为后缀式",
        "group": "表达式的应用",
        "pages": "44–52",
        "path": [
          "栈（后进先出）",
          "表达式求值与转换"
        ],
        "mode": "algorithm"
      },
      {
        "id": "linear-queue",
        "title": "先进先出与顺序队列的假溢出",
        "group": "队列",
        "pages": "54–61",
        "path": [
          "队列（先进先出）",
          "顺序队列与循环队列",
          "队列原理与循环判定"
        ],
        "mode": "algorithm"
      },
      {
        "id": "circular-queue",
        "title": "循环队列：留空一格与记录长度",
        "group": "队列",
        "pages": "62–78",
        "path": [
          "队列（先进先出）",
          "顺序队列与循环队列",
          "队列原理与循环判定"
        ],
        "mode": "algorithm"
      },
      {
        "id": "seqqueue-class-def",
        "title": "1. SeqQueue 类模板定义与构造/析构（附计数法定义）",
        "group": "队列",
        "subgroup": "SeqQueue 循环队列类定义与全套实现",
        "pages": "67–70、78",
        "path": [
          "队列（先进先出）",
          "顺序队列与循环队列",
          "SeqQueue 类模板实现"
        ],
        "mode": "class"
      },
      {
        "id": "seqqueue-status-traverse",
        "title": "2. 长度公式、判空、清空与环上遍历：GetLength / IsEmpty / Clear / Traverse",
        "group": "队列",
        "subgroup": "SeqQueue 循环队列类定义与全套实现",
        "pages": "71–73、77",
        "path": [
          "队列（先进先出）",
          "顺序队列与循环队列",
          "SeqQueue 类模板实现"
        ],
        "mode": "class"
      },
      {
        "id": "seqqueue-ops",
        "title": "3. 入队、取头与出队：EnQueue / GetHead / DelQueue",
        "group": "队列",
        "subgroup": "SeqQueue 循环队列类定义与全套实现",
        "pages": "74–76",
        "path": [
          "队列（先进先出）",
          "顺序队列与循环队列",
          "SeqQueue 类模板实现"
        ],
        "mode": "class"
      },
      {
        "id": "seqqueue-copy-assign",
        "title": "4. 深拷贝构造与赋值运算符 operator=",
        "group": "队列",
        "subgroup": "SeqQueue 循环队列类定义与全套实现",
        "pages": "68",
        "path": [
          "队列（先进先出）",
          "顺序队列与循环队列",
          "SeqQueue 类模板实现"
        ],
        "mode": "class"
      },
      {
        "id": "linked-queue",
        "title": "链式队列与最后一次出队",
        "group": "队列",
        "pages": "79–90",
        "path": [
          "队列（先进先出）",
          "链式队列与调度应用",
          "链式队列原理"
        ],
        "mode": "pointer"
      },
      {
        "id": "linkqueue-class-def",
        "title": "1. LinkQueue 类模板定义、构造、析构与清空",
        "group": "队列",
        "subgroup": "LinkQueue 链式队列类定义与全套实现",
        "pages": "80–83、86",
        "path": [
          "队列（先进先出）",
          "链式队列与调度应用",
          "LinkQueue 类模板实现"
        ],
        "mode": "class"
      },
      {
        "id": "linkqueue-status-traverse",
        "title": "2. 长度、判空与遍历：GetLength / IsEmpty / Traverse",
        "group": "队列",
        "subgroup": "LinkQueue 链式队列类定义与全套实现",
        "pages": "84–85、90",
        "path": [
          "队列（先进先出）",
          "链式队列与调度应用",
          "LinkQueue 类模板实现"
        ],
        "mode": "class"
      },
      {
        "id": "linkqueue-ops",
        "title": "3. 入队、取头与出队：EnQueue / GetHead / DelQueue",
        "group": "队列",
        "subgroup": "LinkQueue 链式队列类定义与全套实现",
        "pages": "87–89",
        "path": [
          "队列（先进先出）",
          "链式队列与调度应用",
          "LinkQueue 类模板实现"
        ],
        "mode": "class"
      },
      {
        "id": "linked-queue-variants",
        "title": "无头链队列与单尾指针的循环链队列",
        "group": "队列",
        "pages": "91–92",
        "path": [
          "队列（先进先出）",
          "链式队列与调度应用",
          "变体与车厢调度"
        ],
        "mode": "pointer"
      },
      {
        "id": "train-siding",
        "title": "用 FIFO 辅轨调度车厢",
        "group": "队列",
        "pages": "93–99",
        "path": [
          "队列（先进先出）",
          "链式队列与调度应用",
          "变体与车厢调度"
        ],
        "mode": "algorithm"
      },
      {
        "id": "recursion-stack",
        "title": "递归条件、返回地址和工作栈",
        "group": "递归",
        "pages": "101–103、111–115",
        "path": [
          "递归与消除递归",
          "递归工作栈与分解"
        ],
        "mode": "recursion"
      },
      {
        "id": "hanoi",
        "title": "汉诺塔的递归分解",
        "group": "递归",
        "pages": "104–110",
        "path": [
          "递归与消除递归",
          "递归工作栈与分解"
        ],
        "mode": "recursion"
      },
      {
        "id": "tail-recursion",
        "title": "尾递归改循环",
        "group": "递归",
        "pages": "116–118",
        "path": [
          "递归与消除递归",
          "优化与显式栈模拟"
        ],
        "mode": "recursion"
      },
      {
        "id": "fibonacci",
        "title": "斐波那契与消除重复计算",
        "group": "递归",
        "pages": "119–121",
        "path": [
          "递归与消除递归",
          "优化与显式栈模拟"
        ],
        "mode": "recursion"
      },
      {
        "id": "explicit-stack",
        "title": "用显式栈模拟汉诺塔",
        "group": "递归",
        "pages": "122–125",
        "path": [
          "递归与消除递归",
          "优化与显式栈模拟"
        ],
        "mode": "recursion"
      }
    ]
  },
  {
    "number": 5,
    "title": "串、数组和广义表",
    "description": "动手推导 KMP 失效表、数组地址、稀疏矩阵转置与嵌套表。",
    "icon": "grid",
    "tone": "blue",
    "ppt": "第5章 串、数组和广义表.pptx",
    "pages": 178,
    "lessons": [
      {
        "id": "string-basics",
        "title": "字符串、空串与子串",
        "group": "字符串",
        "pages": "3–4",
        "path": [
          "字符串与模式匹配",
          "串的概念、存储与操作"
        ],
        "mode": "concept"
      },
      {
        "id": "string-storage",
        "title": "紧缩、非紧缩与块链串",
        "group": "字符串",
        "pages": "5–16",
        "path": [
          "字符串与模式匹配",
          "串的概念、存储与操作"
        ],
        "mode": "concept"
      },
      {
        "id": "string-symbols",
        "title": "串变量的符号表和起止地址",
        "group": "字符串",
        "pages": "17–20",
        "path": [
          "字符串与模式匹配",
          "串的概念、存储与操作"
        ],
        "mode": "concept"
      },
      {
        "id": "string-operations",
        "title": "连接、比较、定位与编辑",
        "group": "字符串",
        "pages": "21–30",
        "path": [
          "字符串与模式匹配",
          "串的概念、存储与操作"
        ],
        "mode": "algorithm"
      },
      {
        "id": "reverse-name",
        "title": "姓名拆分与交换",
        "group": "字符串",
        "pages": "31–33",
        "path": [
          "字符串与模式匹配",
          "串的概念、存储与操作"
        ],
        "mode": "algorithm"
      },
      {
        "id": "string-class",
        "title": "实现 String 的所有权与运算符",
        "group": "字符串",
        "pages": "34–60",
        "path": [
          "字符串与模式匹配",
          "String 类实现",
          "内存布局、构造与赋值"
        ],
        "mode": "class"
      },
      {
        "id": "strclass-class-def",
        "title": "1. String 类定义与内存布局（char* sVal 与 \\0）",
        "group": "字符串",
        "subgroup": "String 串类定义与全套实现",
        "pages": "35–36",
        "path": [
          "字符串与模式匹配",
          "String 类实现",
          "内存布局、构造与赋值"
        ],
        "mode": "class"
      },
      {
        "id": "strclass-ctors-dtor",
        "title": "2. 四种构造函数与析构函数：默认 / 拷贝 / C串 / 链表转换",
        "group": "字符串",
        "subgroup": "String 串类定义与全套实现",
        "pages": "37–41",
        "path": [
          "字符串与模式匹配",
          "String 类实现",
          "内存布局、构造与赋值"
        ],
        "mode": "class"
      },
      {
        "id": "strclass-assign-access",
        "title": "3. 赋值重载、长度、CStr 与下标 []：operator= / GetLength / IsEmpty / CStr / []",
        "group": "字符串",
        "subgroup": "String 串类定义与全套实现",
        "pages": "42–46",
        "path": [
          "字符串与模式匹配",
          "String 类实现",
          "内存布局、构造与赋值"
        ],
        "mode": "class"
      },
      {
        "id": "strclass-copy-sub",
        "title": "4. 串输出、复制与取子串：Write / Copy / Copyn / SubString",
        "group": "字符串",
        "subgroup": "String 串类定义与全套实现",
        "pages": "47、50–52、57–58",
        "path": [
          "字符串与模式匹配",
          "String 类实现",
          "子串、编辑与运算符"
        ],
        "mode": "class"
      },
      {
        "id": "strclass-insert-delete",
        "title": "5. 插入与删除子串：Insert / Delete",
        "group": "字符串",
        "subgroup": "String 串类定义与全套实现",
        "pages": "47、53–56",
        "path": [
          "字符串与模式匹配",
          "String 类实现",
          "子串、编辑与运算符"
        ],
        "mode": "class"
      },
      {
        "id": "strclass-ops",
        "title": "6. 连接与关系运算符重载：operator+ / == / < / > / <= / >= / !=",
        "group": "字符串",
        "subgroup": "String 串类定义与全套实现",
        "pages": "48–49、59–60",
        "path": [
          "字符串与模式匹配",
          "String 类实现",
          "子串、编辑与运算符"
        ],
        "mode": "class"
      },
      {
        "id": "brute-force",
        "title": "朴素模式匹配 BF",
        "group": "字符串",
        "pages": "61–68",
        "path": [
          "字符串与模式匹配",
          "模式匹配算法"
        ],
        "mode": "algorithm"
      },
      {
        "id": "kmp",
        "title": "KMP 与失效函数 next",
        "group": "字符串",
        "pages": "69–88、92–107、108–109",
        "path": [
          "字符串与模式匹配",
          "模式匹配算法"
        ],
        "mode": "algorithm"
      },
      {
        "id": "wildcards",
        "title": "通配符 ? 与 * 的匹配",
        "group": "字符串",
        "pages": "89–90",
        "path": [
          "字符串与模式匹配",
          "模式匹配算法"
        ],
        "mode": "algorithm"
      },
      {
        "id": "array-address",
        "title": "一维与二维数组的地址计算",
        "group": "数组",
        "pages": "110–116",
        "path": [
          "数组与稀疏矩阵",
          "数组寻址与三元组"
        ],
        "mode": "formula"
      },
      {
        "id": "sparse-triples",
        "title": "三元组压缩与取值",
        "group": "稀疏矩阵",
        "pages": "117–123",
        "path": [
          "数组与稀疏矩阵",
          "数组寻址与三元组"
        ],
        "mode": "concept"
      },
      {
        "id": "simple-transpose",
        "title": "按列扫描的简单转置",
        "group": "稀疏矩阵",
        "pages": "124–126",
        "path": [
          "数组与稀疏矩阵",
          "矩阵转置与十字链表"
        ],
        "mode": "algorithm"
      },
      {
        "id": "fast-transpose",
        "title": "稀疏矩阵快速转置",
        "group": "稀疏矩阵",
        "pages": "127–130",
        "path": [
          "数组与稀疏矩阵",
          "矩阵转置与十字链表"
        ],
        "mode": "algorithm"
      },
      {
        "id": "cross-list",
        "title": "十字链表：行链、列链与加法",
        "group": "稀疏矩阵",
        "pages": "131–140",
        "path": [
          "数组与稀疏矩阵",
          "矩阵转置与十字链表"
        ],
        "mode": "pointer"
      },
      {
        "id": "generalized-list",
        "title": "广义表、表头和表尾",
        "group": "广义表",
        "pages": "141–146",
        "path": [
          "广义表",
          "表头表尾与链式存储"
        ],
        "mode": "concept"
      },
      {
        "id": "generalized-links",
        "title": "表头引用计数与 hlink / tlink",
        "group": "广义表",
        "pages": "147–156",
        "path": [
          "广义表",
          "表头表尾与链式存储"
        ],
        "mode": "pointer"
      },
      {
        "id": "generalized-recursion",
        "title": "广义表的深度、复制与相等",
        "group": "广义表",
        "pages": "157–166",
        "path": [
          "广义表",
          "递归操作与多元多项式"
        ],
        "mode": "recursion"
      },
      {
        "id": "multivariate-polynomial",
        "title": "多元多项式的嵌套表示",
        "group": "广义表",
        "pages": "167–175",
        "path": [
          "广义表",
          "递归操作与多元多项式"
        ],
        "mode": "concept"
      }
    ]
  },
  {
    "number": 6,
    "title": "树和森林",
    "description": "从遍历和线索化开始，继续学习堆、哈夫曼编码、森林与并查集。",
    "icon": "logo",
    "tone": "sand",
    "ppt": "第6章 树和森林.pptx",
    "pages": 189,
    "lessons": [
      {
        "id": "ch06-tree",
        "title": "6.1 树",
        "pages": "3–10",
        "path": []
      },
      {
        "id": "ch06-bt-what",
        "title": "什么是二叉树",
        "pages": "11–13",
        "path": [
          "6.2 二叉树",
          "二叉树的基础"
        ]
      },
      {
        "id": "ch06-bt-full",
        "title": "满二叉树",
        "pages": "17",
        "path": [
          "6.2 二叉树",
          "二叉树的基础"
        ]
      },
      {
        "id": "ch06-bt-complete",
        "title": "完全二叉树",
        "pages": "17",
        "path": [
          "6.2 二叉树",
          "二叉树的基础"
        ]
      },
      {
        "id": "ch06-bt-prop1",
        "title": "性质1：结点数与分支数的关系",
        "pages": "14",
        "path": [
          "6.2 二叉树",
          "二叉树的六大性质"
        ]
      },
      {
        "id": "ch06-bt-prop2",
        "title": "性质2：已知树高，求结点数范围",
        "pages": "15",
        "path": [
          "6.2 二叉树",
          "二叉树的六大性质"
        ]
      },
      {
        "id": "ch06-bt-prop3",
        "title": "性质3：已知结点数，求树高范围",
        "pages": "16",
        "path": [
          "6.2 二叉树",
          "二叉树的六大性质"
        ]
      },
      {
        "id": "ch06-bt-prop4",
        "title": "性质4：完全二叉树的高度",
        "pages": "18",
        "path": [
          "6.2 二叉树",
          "二叉树的六大性质"
        ]
      },
      {
        "id": "ch06-bt-prop5",
        "title": "性质5：完全二叉树的结点编号",
        "pages": "19–22",
        "path": [
          "6.2 二叉树",
          "二叉树的六大性质"
        ]
      },
      {
        "id": "ch06-bt-prop6",
        "title": "性质6：叶结点与度为2的结点",
        "pages": "23–24",
        "path": [
          "6.2 二叉树",
          "二叉树的六大性质"
        ]
      },
      {
        "id": "ch06-bt-seq",
        "title": "顺序存储",
        "pages": "26–28",
        "path": [
          "6.2 二叉树",
          "二叉树的存储结构"
        ]
      },
      {
        "id": "ch06-bt-bilink",
        "title": "二叉链表",
        "pages": "29–30",
        "path": [
          "6.2 二叉树",
          "二叉树的存储结构"
        ]
      },
      {
        "id": "ch06-bt-trilink",
        "title": "三叉链表",
        "pages": "31",
        "path": [
          "6.2 二叉树",
          "二叉树的存储结构"
        ]
      },
      {
        "id": "ch06-bt-storage-compare",
        "title": "三种存储结构的对比",
        "pages": "26–31",
        "path": [
          "6.2 二叉树",
          "二叉树的存储结构"
        ]
      },
      {
        "id": "ch06-bt-node-def",
        "title": "二叉树的结点定义",
        "pages": "32–34",
        "path": [
          "6.2 二叉树",
          "二叉树的基本操作"
        ]
      },
      {
        "id": "ch06-bt-class",
        "title": "BinaryTree 类模板",
        "pages": "25、35–38",
        "path": [
          "6.2 二叉树",
          "二叉树的基本操作"
        ]
      },
      {
        "id": "ch06-bt-create",
        "title": "二叉树的创建",
        "pages": "35–38、66–69",
        "path": [
          "6.2 二叉树",
          "二叉树的基本操作"
        ]
      },
      {
        "id": "ch06-bt-parent-child",
        "title": "获取双亲与左右孩子",
        "pages": "38、40–41",
        "path": [
          "6.2 二叉树",
          "二叉树的基本操作"
        ]
      },
      {
        "id": "ch06-bt-insert-sub",
        "title": "插入子树",
        "pages": "42",
        "path": [
          "6.2 二叉树",
          "二叉树的基本操作"
        ]
      },
      {
        "id": "ch06-bt-delete-sub",
        "title": "删除子树",
        "pages": "39",
        "path": [
          "6.2 二叉树",
          "二叉树的基本操作"
        ]
      },
      {
        "id": "ch06-bt-trav-what",
        "title": "什么是遍历",
        "pages": "43–44",
        "path": [
          "6.2 二叉树",
          "二叉树的遍历"
        ]
      },
      {
        "id": "ch06-bt-preorder",
        "title": "先序遍历（DLR）",
        "pages": "52–54",
        "path": [
          "6.2 二叉树",
          "二叉树的遍历"
        ]
      },
      {
        "id": "ch06-bt-inorder",
        "title": "中序遍历（LDR）",
        "pages": "45–51",
        "path": [
          "6.2 二叉树",
          "二叉树的遍历"
        ]
      },
      {
        "id": "ch06-bt-postorder",
        "title": "后序遍历（LRD）",
        "pages": "55–57",
        "path": [
          "6.2 二叉树",
          "二叉树的遍历"
        ]
      },
      {
        "id": "ch06-bt-levelorder",
        "title": "层序遍历",
        "pages": "58–60",
        "path": [
          "6.2 二叉树",
          "二叉树的遍历"
        ]
      },
      {
        "id": "ch06-bt-recursion",
        "title": "递归调用与返回过程",
        "pages": "61–63",
        "path": [
          "6.2 二叉树",
          "二叉树的遍历"
        ]
      },
      {
        "id": "ch06-bt-trav-compare",
        "title": "四种遍历方式的对比",
        "pages": "43–63",
        "path": [
          "6.2 二叉树",
          "二叉树的遍历"
        ]
      },
      {
        "id": "ch06-bt-node-count",
        "title": "求二叉树的结点总数",
        "pages": "64",
        "path": [
          "6.2 二叉树",
          "二叉树遍历的应用"
        ]
      },
      {
        "id": "ch06-bt-height",
        "title": "求二叉树的高度",
        "pages": "65",
        "path": [
          "6.2 二叉树",
          "二叉树遍历的应用"
        ]
      },
      {
        "id": "ch06-bt-rebuild",
        "title": "根据遍历序列重建二叉树",
        "pages": "66–69",
        "path": [
          "6.2 二叉树",
          "二叉树遍历的应用"
        ]
      },
      {
        "id": "ch06-bt-expr",
        "title": "表达式二叉树",
        "pages": "70",
        "path": [
          "6.2 二叉树",
          "二叉树遍历的应用"
        ]
      },
      {
        "id": "ch06-th-why",
        "title": "为什么需要线索二叉树",
        "pages": "71–72",
        "path": [
          "6.2 二叉树",
          "线索二叉树"
        ]
      },
      {
        "id": "ch06-th-pred-succ",
        "title": "什么是前驱与后继",
        "pages": "71–74",
        "path": [
          "6.2 二叉树",
          "线索二叉树"
        ]
      },
      {
        "id": "ch06-th-tags",
        "title": "线索与标志位",
        "pages": "72–77",
        "path": [
          "6.2 二叉树",
          "线索二叉树"
        ]
      },
      {
        "id": "ch06-th-build",
        "title": "中序线索化",
        "pages": "78–81",
        "path": [
          "6.2 二叉树",
          "线索二叉树"
        ]
      },
      {
        "id": "ch06-th-first",
        "title": "寻找中序首结点",
        "pages": "82",
        "path": [
          "6.2 二叉树",
          "线索二叉树"
        ]
      },
      {
        "id": "ch06-th-next",
        "title": "寻找中序后继",
        "pages": "83–84",
        "path": [
          "6.2 二叉树",
          "线索二叉树"
        ]
      },
      {
        "id": "ch06-th-inorder",
        "title": "中序遍历线索二叉树",
        "pages": "85",
        "path": [
          "6.2 二叉树",
          "线索二叉树"
        ]
      },
      {
        "id": "ch06-th-insert-right",
        "title": "插入右孩子",
        "pages": "86–90",
        "path": [
          "6.2 二叉树",
          "线索二叉树"
        ]
      },
      {
        "id": "ch06-th-delete-left",
        "title": "删除左子树",
        "pages": "91–92",
        "path": [
          "6.2 二叉树",
          "线索二叉树"
        ]
      },
      {
        "id": "ch06-heap-what",
        "title": "什么是堆",
        "pages": "93–96",
        "path": [
          "6.3 堆"
        ]
      },
      {
        "id": "ch06-heap-minmax",
        "title": "最大堆与最小堆",
        "pages": "95–96",
        "path": [
          "6.3 堆"
        ]
      },
      {
        "id": "ch06-heap-array",
        "title": "堆的数组表示",
        "pages": "97–99",
        "path": [
          "6.3 堆"
        ]
      },
      {
        "id": "ch06-heap-filterdown",
        "title": "向下调整（FilterDown）",
        "pages": "103、105",
        "path": [
          "6.3 堆"
        ]
      },
      {
        "id": "ch06-heap-filterup",
        "title": "向上调整（FilterUp）",
        "pages": "108–109",
        "path": [
          "6.3 堆"
        ]
      },
      {
        "id": "ch06-heap-build",
        "title": "建立一个堆",
        "pages": "100–102、104、106",
        "path": [
          "6.3 堆"
        ]
      },
      {
        "id": "ch06-heap-insert",
        "title": "插入元素",
        "pages": "107、110",
        "path": [
          "6.3 堆"
        ]
      },
      {
        "id": "ch06-heap-pop",
        "title": "删除堆顶元素",
        "pages": "111–113",
        "path": [
          "6.3 堆"
        ]
      },
      {
        "id": "ch06-huff-path",
        "title": "路径与路径长度",
        "pages": "114–115",
        "path": [
          "6.4 哈夫曼树与编码",
          "哈夫曼树的基础"
        ]
      },
      {
        "id": "ch06-huff-weight",
        "title": "权值与带权路径长度",
        "pages": "115–116",
        "path": [
          "6.4 哈夫曼树与编码",
          "哈夫曼树的基础"
        ]
      },
      {
        "id": "ch06-huff-wpl",
        "title": "树的带权路径长度（WPL）",
        "pages": "116–118",
        "path": [
          "6.4 哈夫曼树与编码",
          "哈夫曼树的基础"
        ]
      },
      {
        "id": "ch06-huff-what",
        "title": "什么是哈夫曼树",
        "pages": "118–119",
        "path": [
          "6.4 哈夫曼树与编码",
          "哈夫曼树的基础"
        ]
      },
      {
        "id": "ch06-huff-build",
        "title": "哈夫曼树的构造过程",
        "pages": "120–122",
        "path": [
          "6.4 哈夫曼树与编码",
          "哈夫曼树的构造"
        ]
      },
      {
        "id": "ch06-huff-code-impl",
        "title": "哈夫曼树的代码实现",
        "pages": "132–137",
        "path": [
          "6.4 哈夫曼树与编码",
          "哈夫曼树的构造"
        ]
      },
      {
        "id": "ch06-huff-why-code",
        "title": "为什么需要哈夫曼编码",
        "pages": "123–125",
        "path": [
          "6.4 哈夫曼树与编码",
          "哈夫曼编码"
        ]
      },
      {
        "id": "ch06-huff-prefix",
        "title": "什么是前缀编码",
        "pages": "124–125",
        "path": [
          "6.4 哈夫曼树与编码",
          "哈夫曼编码"
        ]
      },
      {
        "id": "ch06-huff-code-tree",
        "title": "编码与二叉树的关系",
        "pages": "126–128",
        "path": [
          "6.4 哈夫曼树与编码",
          "哈夫曼编码"
        ]
      },
      {
        "id": "ch06-huff-encode",
        "title": "哈夫曼编码的生成",
        "pages": "129–131、138–139",
        "path": [
          "6.4 哈夫曼树与编码",
          "哈夫曼编码"
        ]
      },
      {
        "id": "ch06-huff-decode",
        "title": "哈夫曼编码的译码",
        "pages": "140",
        "path": [
          "6.4 哈夫曼树与编码",
          "哈夫曼编码"
        ]
      },
      {
        "id": "ch06-tree-parent-rep",
        "title": "双亲表示法",
        "pages": "141–142",
        "path": [
          "6.5 树与森林",
          "树的存储结构"
        ]
      },
      {
        "id": "ch06-tree-child-rep",
        "title": "孩子表示法",
        "pages": "143",
        "path": [
          "6.5 树与森林",
          "树的存储结构"
        ]
      },
      {
        "id": "ch06-tree-parent-child-rep",
        "title": "双亲孩子表示法",
        "pages": "144",
        "path": [
          "6.5 树与森林",
          "树的存储结构"
        ]
      },
      {
        "id": "ch06-tree-cs-rep",
        "title": "孩子兄弟表示法",
        "pages": "145",
        "path": [
          "6.5 树与森林",
          "树的存储结构"
        ]
      },
      {
        "id": "ch06-tree-to-bt",
        "title": "树转换为二叉树",
        "pages": "146–150",
        "path": [
          "6.5 树与森林",
          "树、森林与二叉树的转换"
        ]
      },
      {
        "id": "ch06-forest-to-bt",
        "title": "森林转换为二叉树",
        "pages": "151–153",
        "path": [
          "6.5 树与森林",
          "树、森林与二叉树的转换"
        ]
      },
      {
        "id": "ch06-bt-to-tree",
        "title": "二叉树还原为树",
        "pages": "154–156",
        "path": [
          "6.5 树与森林",
          "树、森林与二叉树的转换"
        ]
      },
      {
        "id": "ch06-bt-to-forest",
        "title": "二叉树还原为森林",
        "pages": "154–156",
        "path": [
          "6.5 树与森林",
          "树、森林与二叉树的转换"
        ]
      },
      {
        "id": "ch06-tree-preorder",
        "title": "先根遍历",
        "pages": "157、161",
        "path": [
          "6.5 树与森林",
          "树的遍历"
        ]
      },
      {
        "id": "ch06-tree-postorder",
        "title": "后根遍历",
        "pages": "158、161",
        "path": [
          "6.5 树与森林",
          "树的遍历"
        ]
      },
      {
        "id": "ch06-tree-levelorder",
        "title": "层序遍历",
        "pages": "159–160",
        "path": [
          "6.5 树与森林",
          "树的遍历"
        ]
      },
      {
        "id": "ch06-forest-preorder",
        "title": "先根遍历",
        "pages": "162",
        "path": [
          "6.5 树与森林",
          "森林的遍历"
        ]
      },
      {
        "id": "ch06-forest-inorder",
        "title": "中根遍历",
        "pages": "163",
        "path": [
          "6.5 树与森林",
          "森林的遍历"
        ]
      },
      {
        "id": "ch06-forest-postorder",
        "title": "后根遍历",
        "pages": "164",
        "path": [
          "6.5 树与森林",
          "森林的遍历"
        ]
      },
      {
        "id": "ch06-forest-traversal-map",
        "title": "与二叉树遍历的对应关系",
        "pages": "161、165",
        "path": [
          "6.5 树与森林",
          "森林的遍历"
        ]
      },
      {
        "id": "ch06-eq-relation",
        "title": "什么是等价关系",
        "pages": "166–167",
        "path": [
          "6.6 等价类与并查集",
          "等价类"
        ]
      },
      {
        "id": "ch06-eq-class",
        "title": "什么是等价类",
        "pages": "167–168",
        "path": [
          "6.6 等价类与并查集",
          "等价类"
        ]
      },
      {
        "id": "ch06-uf-why",
        "title": "为什么需要并查集",
        "pages": "169",
        "path": [
          "6.6 等价类与并查集",
          "并查集"
        ]
      },
      {
        "id": "ch06-uf-storage",
        "title": "并查集的存储结构",
        "pages": "170、174–177",
        "path": [
          "6.6 等价类与并查集",
          "并查集"
        ]
      },
      {
        "id": "ch06-uf-find",
        "title": "查找操作（Find）",
        "pages": "178",
        "path": [
          "6.6 等价类与并查集",
          "并查集"
        ]
      },
      {
        "id": "ch06-uf-union",
        "title": "合并操作（Union）",
        "pages": "171–173、179–180",
        "path": [
          "6.6 等价类与并查集",
          "并查集"
        ]
      },
      {
        "id": "ch06-uf-weighted",
        "title": "加权合并（WeightedUnion）",
        "pages": "181–183、185",
        "path": [
          "6.6 等价类与并查集",
          "并查集"
        ]
      },
      {
        "id": "ch06-uf-compress",
        "title": "路径压缩（CollapsingFind）",
        "pages": "184、186",
        "path": [
          "6.6 等价类与并查集",
          "并查集"
        ]
      }
    ],
    "topicPages": true,
    "topicSlugs": {
      "6.2 二叉树": "binary-tree",
      "6.2 二叉树/二叉树的基础": "binary-basics",
      "6.2 二叉树/二叉树的六大性质": "binary-properties",
      "6.2 二叉树/二叉树的存储结构": "binary-storage",
      "6.2 二叉树/二叉树的基本操作": "binary-operations",
      "6.2 二叉树/二叉树的遍历": "binary-traversal",
      "6.2 二叉树/二叉树遍历的应用": "binary-applications",
      "6.2 二叉树/线索二叉树": "threaded-tree",
      "6.3 堆": "heap",
      "6.4 哈夫曼树与编码": "huffman",
      "6.4 哈夫曼树与编码/哈夫曼树的基础": "huffman-basics",
      "6.4 哈夫曼树与编码/哈夫曼树的构造": "huffman-construction",
      "6.4 哈夫曼树与编码/哈夫曼编码": "huffman-coding",
      "6.5 树与森林": "forest",
      "6.5 树与森林/树的存储结构": "tree-storage",
      "6.5 树与森林/树、森林与二叉树的转换": "forest-conversion",
      "6.5 树与森林/树的遍历": "tree-traversal",
      "6.5 树与森林/森林的遍历": "forest-traversal",
      "6.6 等价类与并查集": "union-find",
      "6.6 等价类与并查集/等价类": "equivalence",
      "6.6 等价类与并查集/并查集": "union-find-operations"
    },
    "legacyRedirects": {
      "tree-terms": "ch06-tree",
      "binary-properties": "ch06-bt-what",
      "binary-storage": "ch06-bt-seq",
      "binary-operations": "ch06-bt-parent-child",
      "binary-dfs": "ch06-bt-inorder",
      "binary-level-order": "ch06-bt-levelorder",
      "binary-measure": "ch06-bt-node-count",
      "tree-reconstruction": "ch06-bt-rebuild",
      "expression-tree": "ch06-bt-expr",
      "thread-build": "ch06-th-build",
      "thread-changes": "ch06-th-insert-right",
      "heap-build": "ch06-heap-build",
      "heap-edit": "ch06-heap-insert",
      "huffman-wpl": "ch06-huff-build",
      "huffman-code": "ch06-huff-encode",
      "general-tree-storage": "ch06-tree-parent-rep",
      "forest-binary": "ch06-tree-to-bt",
      "forest-traversal": "ch06-forest-traversal-map",
      "union-find": "ch06-uf-compress"
    }
  },
  {
    "number": 7,
    "title": "图",
    "description": "用图验证遍历、最小生成树、最短路径、拓扑排序与关键路径。",
    "icon": "network",
    "tone": "green",
    "ppt": "第7章 图 .pptx",
    "pages": 174,
    "lessons": [
      {
        "id": "seven-bridges",
        "title": "七桥问题与图建模",
        "group": "图的基本概念",
        "pages": "2–4",
        "path": [
          "图的概念与存储",
          "七桥建模与图术语"
        ],
        "mode": "concept"
      },
      {
        "id": "graph-terms",
        "title": "顶点、边、度、路径与子图",
        "group": "图的基本概念",
        "pages": "6–12",
        "path": [
          "图的概念与存储",
          "七桥建模与图术语"
        ],
        "mode": "concept"
      },
      {
        "id": "adjacency-matrix",
        "title": "邻接矩阵：建表及顶点和边的修改",
        "group": "图的存储结构",
        "pages": "14–28",
        "path": [
          "图的概念与存储",
          "邻接矩阵与邻接表"
        ],
        "mode": "algorithm"
      },
      {
        "id": "adjacency-list",
        "title": "邻接表、逆邻接表和带权弧结点",
        "group": "图的存储结构",
        "pages": "29–44",
        "path": [
          "图的概念与存储",
          "邻接矩阵与邻接表"
        ],
        "mode": "pointer"
      },
      {
        "id": "adjacency-edit",
        "title": "有向邻接表的增删与索引更新",
        "group": "图的存储结构",
        "pages": "45–56",
        "path": [
          "图的概念与存储",
          "邻接矩阵与邻接表"
        ],
        "mode": "pointer"
      },
      {
        "id": "adjacency-multilist",
        "title": "一条无向边共用一个结点",
        "group": "图的存储结构",
        "pages": "57–59",
        "path": [
          "图的概念与存储",
          "邻接多重表与十字链表"
        ],
        "mode": "pointer"
      },
      {
        "id": "orthogonal-graph",
        "title": "有向图的十字链表",
        "group": "图的存储结构",
        "pages": "60–61",
        "path": [
          "图的概念与存储",
          "邻接多重表与十字链表"
        ],
        "mode": "pointer"
      },
      {
        "id": "graph-dfs",
        "title": "深度优先搜索与栈",
        "group": "遍历与连通性",
        "pages": "64–70",
        "path": [
          "图的遍历与连通性",
          "DFS、BFS 与连通分量"
        ],
        "mode": "algorithm"
      },
      {
        "id": "graph-bfs",
        "title": "广度优先搜索与队列",
        "group": "遍历与连通性",
        "pages": "71–76",
        "path": [
          "图的遍历与连通性",
          "DFS、BFS 与连通分量"
        ],
        "mode": "algorithm"
      },
      {
        "id": "graph-components",
        "title": "连通分量、生成森林与强连通",
        "group": "遍历与连通性",
        "pages": "77–78",
        "path": [
          "图的遍历与连通性",
          "DFS、BFS 与连通分量"
        ],
        "mode": "algorithm"
      },
      {
        "id": "mst-cut",
        "title": "生成树与最小生成树的割性质",
        "group": "最小生成树",
        "pages": "79、81–82",
        "path": [
          "经典图算法",
          "最小生成树（MST）"
        ],
        "mode": "concept"
      },
      {
        "id": "kruskal",
        "title": "Kruskal：最小堆与并查集",
        "group": "最小生成树",
        "pages": "83–102",
        "path": [
          "经典图算法",
          "最小生成树（MST）"
        ],
        "mode": "algorithm"
      },
      {
        "id": "prim",
        "title": "Prim：closearc 与最轻外连边",
        "group": "最小生成树",
        "pages": "103–112",
        "path": [
          "经典图算法",
          "最小生成树（MST）"
        ],
        "mode": "algorithm"
      },
      {
        "id": "dijkstra",
        "title": "Dijkstra：确定最短距离与松弛",
        "group": "最短路径",
        "pages": "113、115–127",
        "path": [
          "经典图算法",
          "最短路径算法"
        ],
        "mode": "algorithm"
      },
      {
        "id": "bellman-ford",
        "title": "Bellman–Ford：按边数推进与负环",
        "group": "最短路径",
        "pages": "128–134",
        "path": [
          "经典图算法",
          "最短路径算法"
        ],
        "mode": "algorithm"
      },
      {
        "id": "floyd",
        "title": "Floyd：任意两点之间的最短路径",
        "group": "最短路径",
        "pages": "135–139",
        "path": [
          "经典图算法",
          "最短路径算法"
        ],
        "mode": "algorithm"
      },
      {
        "id": "topological-sort",
        "title": "AOV 网络与拓扑排序",
        "group": "活动网络",
        "pages": "141–153",
        "path": [
          "经典图算法",
          "活动网络（AOV / AOE）"
        ],
        "mode": "algorithm"
      },
      {
        "id": "critical-path",
        "title": "AOE 网络、关键活动与关键路径",
        "group": "活动网络",
        "pages": "154–171",
        "path": [
          "经典图算法",
          "活动网络（AOV / AOE）"
        ],
        "mode": "algorithm"
      }
    ]
  }
];
