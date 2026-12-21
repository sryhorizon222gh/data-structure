(function (D) {
  "use strict";
  const {lesson: L, ascii, text, list, int, pick, trace, row, table, facts, require: check} = D;
  const strings = '字符串';
  const arrays = '数组';
  const sparse = '稀疏矩阵';
  const generalized = '广义表';

  const kmpStory = [
    {
      heading: '前三个字符 ABA 已经对上了，为什么不用让主串回头？',
      prose: [
        "在 `ABACABAB` 中找 `ABAB`：前 3 格 `ABA` 全部匹配，到下标 `i=3` 时 `S[3]='C'` 与 `P[3]='B'` 失配。",
        '别急着把 `i` 退回 1——回头看刚匹配成功的 `ABA`：**它的尾巴 `A` 和模式开头 `A` 完全重合**。既然主串第 2 格已经确认是 `A`，直接把模式向右滑两格，让模式开头对准那个 `A`，接下来直接比较 `S[3]` 与 `P[1]` 就行。'
      ],
      panel: D.align('失配与滑尺复用对照（主串 i 始终停在 3）', [
        {label:'主串 S', cells:[
          {value:'A',tone:'ok'},{value:'B',tone:'ok'},{value:'A',tone:'reuse',sub:'可复用'},
          {value:'C',tone:'bad',sub:'i=3 停'},{value:'A'},{value:'B'},{value:'A'},{value:'B'}
        ]},
        {label:'失配前 P', cells:[
          {value:'A',tone:'reuse',sub:'前缀'},{value:'B',tone:'ok'},{value:'A',tone:'reuse',sub:'后缀'},
          {value:'B',tone:'bad',sub:'j=3 失配'}
        ]},
        {label:'滑动后 P', cells:[
          null,null,{value:'A',tone:'reuse',sub:'已确认'},{value:'B',tone:'next',sub:'下次比 j=1'},{value:'A'},{value:'B'}
        ]}
      ], {note:'绿色/青色标出可复用的 1 格重合 `A`；`j` 从 3 退到 `next[3] = 1`，主串指针 `i` 一步不退。'})
    },
    {
      heading: '这一格滑动长度提前算进 next 表',
      code: 'if (j < 0 || s[i] == p[j]) { ++i; ++j; }\nelse j = next[j]; // 只回退模式下标 j，主串 i 不动',
      prose: [
        '课件中的失效函数 `f` 就是这里的 `next`：**对 `j > 0`，`next[j]` 记录 `P[0..j-1]` 中最长真前后缀的长度**（不含 `P[j]` 本身，也不含整段）。',
        {kind:'table', headers:['下标 j',0,1,2,3], rows:[
          ['模式 P[j]','A','B','A','B'],
          ['j 之前的已匹配串','（无）','A','AB','ABA'],
          ['最长真前后缀长度 next[j]',-1,0,0,1]
        ]},
        '用同一组串对比朴素算法：BF 遇到 `C` 失配后会把 `i` 退回 1 重新比；KMP 构表 O(n)、搜索 O(m)，主串指针 `i` 永不回退，总时间 **O(m + n)**。'
      ]
    },
    {
      kind: 'branch',
      question: '为什么 next[0] 要设成 -1？会不会越界读取 P[-1]？',
      answer: [
        '`next[0] = -1` 是一个**首格失配哨兵**。当模式第 0 格就对不上当前 `S[i]` 时，不能再把 `P[0]` 留在 `S[i]` 原地死循环，必须让 `i` 前进一格、同时 `j` 回到 0。',
        '代码写成 `if (j < 0 || s[i] == p[j])` 利用了短路求值：只要 `j < 0` 成立就不会求值 `p[j]`，随后执行 `++i; ++j;` 恰好让 `i` 加一、`j` 归 0。'
      ]
    }
  ];

  const kmp = L('kmp', strings, 'KMP 与失效函数 next', '69–88、92–107、108–109', {
    diagram: 'bf-vs-kmp-ruler',
    problem: '在 ABACABAB 中找 ABAB，前三个字符 ABA 都对上了，遇到 C 要从头再比吗？',
    caption: '下标从 0 开始。模式向右移两格，主串的 C 留在原位。',
    points: [
      '主串 S 的 i=3 指向 C，模式 P 的 j=3 指向 B。两者不同，叫作失配。',
      '看已匹配的 ABA。开头 AB 和末尾 BA 不同，但开头和末尾都是 A。保留尾部这个 A，就能从模式第 1 号位置续比。',
      '`j = next[j]` 只让 j 从 3 退到 1，i 仍为 3。新起点 i−j = 3−1 = 2，免去重比 S[2]。',
      'C 对 B、对 A 都失败，j 从 1 退到 0，再退到 −1。本站用 `next[0] = -1` 标记首格失配，先判标记，不访问 P[-1]。两下标加一到 (4,0)，连续匹配四格，返回 8−4 = 4。',
      '课件的 f 就是本站的 next，记录 j 之前那段能保留的最长真前后缀长度（不含整段）。前缀长度表 π 算到 j 本身，所以 j > 0 时 next[j] = π[j−1]。',
      '空模式返回合法起点 start。剩余字符不够则匹配失败，返回 −1。主串长 m、模式长 n，构表和搜索共 O(m+n)，表占 O(n)。'
    ],
    extra: [{title:'怎样为 ABAB 构造 next 表？',points:[
      '从 j=0、k=−1 开始。k 是可复用的长度。k 为 −1 或 P[j] 与 P[k] 相同，就写 next[j+1] = k+1 并推进；否则只令 k = next[k]，继续试更短的重合。',
      '哨兵给出 next[1]=0。B 对不上 A，k 退到 −1，写 next[2]=0。A 对上 A，写 next[3]=1。',
      {kind:'table',headers:['位置',0,1,2,3],rows:[['模式','A','B','A','B'],['next',-1,0,0,1],['π',0,0,1,2]]},
      '对 j > 0，next[j] = max { k | 0 ≤ k < j，P[0..k) = P[j−k..j) }，区间右端不取。每次回退都消耗先前增长的长度，因此构表只需 O(n)。'
    ]},{title:'再看课件例 5-2：ABCABCAAA 的 next 表',points:[
      {kind:'table',headers:['j',0,1,2,3,4,5,6,7,8],rows:[['P[j]','A','B','C','A','B','C','A','A','A'],['next[j]',-1,0,0,0,1,2,3,4,1]]},
      '求 next[8] 时，P[7]=A，k=4、1 都遇到 B，退到 0 对上 A，写 1。'
    ]}],
    summary: {
      core: "失配时靠 next 表保留已匹配段的最长真前后缀，主串指针只停或前进，绝不回退。",
      relation: "构表时 k 的回退与搜索时 j 的回退遵守同一条重合规则。",
      whenToUse: "重复前缀多或同一模式反复检索。",
      whenNot: "含通配符时不能直接套用字符相等的证明。",
      pitfalls: "next[j] 不含 P[j]。空模式直接返回 start。",
      examFocus: "列出每次比较的 (i,j)，哨兵复位不算字符比较。",
      realWorld: "日志流中查固定标记，跨块保留 j。"
    }
  }, `
int kmp(const string& s, const string& p, int start) {
  int m = s.size(), n = p.size(); // @start
  if (n == 0) return start; // @empty
  vector<int> next(n);
  int j = 0, k = -1;
  // 首格失败用哨兵表示，先判断它才能安全读取模式。
  next[0] = -1; // @init
  while (j + 1 < n) {
    if (k < 0 || p[j] == p[k]) next[++j] = ++k; // @build
    // 固定待追加字符，只缩短候选前缀。
    else k = next[k]; // @retry
  }
  int i = start;
  j = 0; // @search
  while (i < m && j < n && n - j <= m - i) { // @compare
    if (j < 0 || s[i] == p[j]) { ++i; ++j; } // @equal,skip
    // 已匹配段的尾部可复用，主串不动。
    else j = next[j]; // @fallback
  }
  return j == n ? i - j : -1; // @done
}`, [ascii('s','主串','ABACABAB'), ascii('p','模式串','ABAB', 22), int('start','起始下标',0,0,36)],
  ({s,p,start}) => {
    check(start <= s.length, '起始下标不能大于主串长度。');
    const t = trace();
    let comparisons = 0;
    function contrast() {
      const bf = bfScan(s,p,start);
      return D.compare('同串同起点的搜索成本对照',
        {title:'朴素 BF',panels:[facts('', ['字符比较',bf.comparisons],['主串回退',bf.rewinds])]},
        {title:'KMP',panels:[facts('', ['字符比较',comparisons],['主串回退',0])]},
        '同一组主串与模式串：BF 会让 i 回退重比，KMP 主串回退始终为 0。');
    }
    const next = Array(p.length).fill(null);
    const pattern = [...p];
    const cell = (name, index, value) => name + '[' + index + ']=' + (value === ' ' ? '␠' : value);
    const nextRow = active => row('失效函数 next（课件 f）', next, active,
      Object.fromEntries(next.map((_, index) => [index, 'next[' + index + ']'])),
      false, active >= 0 ? {[active]: 'next'} : {});

    function buildFrame(mark, note, j, k) {
      const pCells = pattern.map((ch, idx) => ({
        value: ch,
        active: idx === j,
        tone: idx === k ? 'next' : (k > 0 && idx < k ? 'reuse' : ''),
        sub: idx === j && idx === k ? 'j=k' : idx === j ? 'j' : idx === k ? 'k' : ''
      }));
      const nCells = next.map((v, idx) => ({
        value: v === null ? '·' : String(v),
        tone: idx === j ? 'next' : (v !== null ? 'ok' : 'muted')
      }));
      t(mark, note,
        D.align('构表对齐：比较 P[j] 与 P[k]', [
          {label:'模式 P', cells: pCells},
          {label:'next', cells: nCells}
        ], {note: k >= 0 ? 'k = ' + k + ' 表示 P[0..' + (k - 1) + '] 与当前后缀重合。' : 'k = −1（哨兵），说明已无更短重合前缀。'}),
        facts('', ['j', j], ['k', k]));
    }

    function searchPanels(i, j, failedAt = -1, revealed = false) {
      const offset = j < 0 ? i + 1 : i - j;
      const reuse = failedAt < 0 ? 0 : Math.max(0, next[failedAt]);
      const comparing = j >= 0 && j < p.length && i < s.length && failedAt < 0;
      const totalCols = Math.max(s.length, offset + pattern.length);
      const sCells = Array.from({length: totalCols}, (_, idx) => {
        if (idx >= s.length) return null;
        let tone = '', sub = '', active = false;
        if (idx >= offset && idx < i) {
          const isReuse = reuse > 0 && idx >= i - reuse;
          tone = isReuse ? 'reuse' : 'ok';
          sub = isReuse ? '可复用' : '';
        }
        if (failedAt >= 0 && idx === i) { tone = 'bad'; sub = 'i=' + i + ' 停'; }
        else if (comparing && idx === i) { active = true; sub = 'i=' + i; }
        return {value: s[idx], tone, sub, active};
      });
      const pCells = Array.from({length: totalCols}, (_, idx) => {
        if (idx < offset || idx >= offset + pattern.length) return null;
        const pj = idx - offset;
        let tone = '', sub = 'j=' + pj, active = false;
        if (idx < i) {
          const isReuse = reuse > 0 && idx >= i - reuse;
          tone = isReuse ? 'reuse' : 'ok';
          sub = isReuse ? '复用' : '匹配';
        }
        if (failedAt >= 0 && !revealed && idx === i) { tone = 'bad'; sub = '失配'; }
        else if (failedAt >= 0 && revealed) {
          const target = j < 0 ? i + 1 : i;
          if (idx === target) { tone = 'next'; sub = '下次比 j=' + Math.max(j, 0); }
        } else if (comparing && idx === i) { active = true; sub = 'j=' + pj; }
        return {value: pattern[pj], tone, sub, active};
      });
      const details = [['i', i], ['j', j], ['当前对齐起点', offset], ['字符比较', comparisons]];
      if (revealed) details.push(['本次滑动', 'j = next[' + failedAt + '] = ' + j]);
      return [
        D.align('主串与模式串同步对齐', [
          {label:'主串 S', cells: sCells},
          {label:'模式 P', cells: pCells}
        ], {note: reuse > 0 ? '青绿色部分（长度 ' + reuse + '）已确认相等，滑动后无需重新比较。' : ''}),
        nextRow(failedAt),
        facts('', ...details)
      ];
    }

    t('start', '先看模式串的 ' + p.length + ' 格。记下主串和模式的长度，后面就能判断余下的格还够不够比。',
      row('主串 S', s), row('模式串 P', pattern), nextRow(-1));
    t.pin('从头构造 next 表');
    if (!p) {
      t('empty', '模式串一格也没有，主串从下标 ' + start + ' 起就满足，直接返回这个位置。',
        ...searchPanels(start, 0), contrast());
      t.pin('最终结果');
      return t.frames;
    }
    let j = 0, k = -1;
    next[0] = -1;
    buildFrame('init', '模式第 0 格左边没有字符，把 next[0] 填成 −1。将来首格失配时，就知道该换主串的下一格。', j, k);
    while (j + 1 < p.length) {
      if (k < 0 || p[j] === p[k]) {
        const reason = k < 0 ? '看模式第 ' + j + ' 格，能试的重合长度已用完，下一项记 0。' :
          cell('P', j, p[j]) + ' 和 ' + cell('P', k, p[k]) + ' 相同，原来重合的 ' + k + ' 格可以多接一格。';
        if (j + 1 === Math.min(3, p.length - 1)) {
          t.pin('构表关键步').ask({type:'input',
            prompt:'只看前 ' + (j+1) + ' 格 ' + JSON.stringify(p.slice(0,j+1)) + '，next[' + (j+1) + '] 应填多少？',
            answer:String(k+1), derive:reason, revealNote:reason});
        }
        next[++j] = ++k;
        buildFrame('build', reason + ' 把 next[' + j + '] 填成 ' + k + '，以后失配就知道能保留几格。', j, k);
      } else {
        const before = k;
        k = next[k];
        buildFrame('retry', cell('P', j, p[j]) + ' 和 ' + cell('P', before, p[before]) +
          ' 不同，重合的 ' + before + ' 格接不上。' + (k >= 0 ?
            '把 k 改成 next[' + before + '] = ' + k + '，用更短的重合长度再试同一格。' :
            'next[0] = −1，说明连从开头接这一格也没成功，下一项只能记 0。'), j, k);
      }
    }
    let i = start;
    let firstMismatch = true;
    j = 0;
    t('search', 'next 表填完了。把模式第 0 格对准主串下标 ' + i + '，开始向右对齐匹配。',
      ...searchPanels(i, j));
    t.pin('开始匹配');
    while (i < s.length && j < p.length && p.length - j <= s.length - i) {
      if (j >= 0) comparisons++;
      if (j < 0) {
        t('skip', '模式开头已经和 ' + cell('S', i, s[i]) + ' 比过了。让 i 从 ' + i + ' 走到 ' + (i + 1) +
          '，j 从 −1 回到 0，在下一格重新试模式开头。', ...searchPanels(i, j));
        i++; j++;
      } else if (s[i] === p[j]) {
        t('equal', cell('S', i, s[i]) + ' 和 ' + cell('P', j, p[j]) + ' 相等，i 和 j 各右移一格继续比较。', ...searchPanels(i, j));
        i++; j++;
      } else {
        const oldJ = j, follow = next[j];
        const here = cell('S', i, s[i]), there = cell('P', j, p[j]);
        const matched = JSON.stringify(p.slice(0, j));
        const reused = JSON.stringify(p.slice(0, Math.max(0, follow)));
        const canContinue = p.length - follow <= s.length - i;
        const rule = 'next[' + j + '] = ' + follow;
        const outcome = follow < 0 ?
          rule + '，模式开头已经比过。' + (canContinue ?
            '下一步让 i 走到 ' + (i + 1) + '、j 回到 0。' : '余下主串太短，匹配到此结束。') :
          rule + '，主串 i 停在 ' + here + '，j 从 ' + j + ' 滑到 ' + follow + '。' +
            (follow > 0 ? '尾部 ' + reused + ' 和模式开头重合，直接复用这 ' + follow + ' 格。' : '已对上的部分没有可复用的前后缀，模式从第 0 格重新对齐。') +
            (canContinue ? '接下来比较 ' + cell('P', follow, p[follow]) + '。' : '滑动后余下主串太短，这次对齐直接停下。');
        t('compare', here + ' 和 ' + there + ' 失配。' +
          (j ? '左边已匹配的 ' + matched + ' 中，可查 next[' + j + '] = ' + follow + ' 决定复用几格。' : '模式开头就失配，查 next[0] = −1 准备移动主串。'),
          ...searchPanels(i, j, oldJ));
        if (firstMismatch) {
          t.pin('首次失配与复用').ask({
            prompt: '主串停在 ' + here + '。' + (follow > 0 ? '已对上的 ' + matched + ' 尾部 ' + reused +
              ' 和模式开头重合。滑动后，哪格对准这里？' : follow === 0 ?
              '已对上的 ' + matched + ' 没有能接到模式开头的尾巴。接下来怎么对齐？' :
              '模式第 0 格就失配了。下一步该去哪一格？'),
            options: [
              {
                id: 'slide', correct: true,
                why: follow < 0 ? '模式首格失配，把 j 改为 −1，表示这格已经试完。' :
                  follow === 0 ? '没有可接着用的尾巴，所以模式首格对准当前主串字符。' :
                    '尾部 ' + reused + ' 能接到模式开头，跳过这 ' + follow + ' 格就轮到 P[' + follow + ']。',
                label: follow < 0 ? (canContinue ? 'j 改为 −1，下一步主串移到 i=' + (i + 1) + '、模式回到 j=0' :
                  'j 改为 −1，i 先留在原处，余下长度不足就结束') :
                  '模式 ' + cell('P', follow, p[follow]) + '（j 改 ' + follow + '，i 停在 ' + (s[i] === ' ' ? '␠' : s[i]) + '）'
              },
              follow !== 0 ? {
                id: 'restart-pattern', label: '模式 ' + cell('P', 0, p[0]) + '（j 归 0，i 留在原处）',
                why: follow > 0 ? '直接归零会丢掉已经确认重合的 ' + reused + '，少利用了 ' + follow + ' 格。' :
                  here + ' 已经和模式首格比过一次，留在原处会重复同一对比较。'
              } : {
                id: 'skip-text', label: '先跳到主串 i=' + (i + 1) + '，模式回到 j=0',
                why: here + ' 还没和模式首格比过，当前位置仍可能是匹配的起点。'
              },
              j > 1 ? {
                id: 'rewind-text', label: '主串 i 退回 ' + (i - j + 1) + '，模式回到 j=0',
                why: '这是朴素 BF 的走法，会让主串回头重比。KMP 保留当前主串位置，用 next 表换模式对齐。'
              } : {
                id: 'stop', label: '保持 i、j 原样，发现失配就返回 −1',
                why: '先查 next 表滑动模式，才能按新的对齐位置判断后面还有没有足够的格。'
              }
            ],
            revealNote: outcome,
            revealPanels: searchPanels(i, follow, oldJ, true)
          });
          firstMismatch = false;
        }
        j = follow;
        t('fallback', outcome, ...searchPanels(i, j, oldJ, true));
      }
    }
    t('done', j === p.length ? '模式的 ' + j + ' 格全对上了！用末尾后面一格 ' + i + ' 减去模式长度 ' + j +
      '，找到起始下标 ' + (i - j) + '。' :
      '余下主串只剩 ' + (s.length - i) + ' 格，不够放下剩余模式，返回 −1。',
      ...searchPanels(i, j), contrast());
    t.pin('最终结果与 BF 对比');
    return t.frames;
  }, '可试试课件例 5-2 的模式串 ABCABCAAA。ASCII 字符按单字节处理，下标从 0 开始。', {
    story: kmpStory,
    presets: [
      {label: '看首次失配与前后缀复用', values: {s: 'ABACABAB', p: 'ABAB', start: 0}, step: 10},
      {label: '从头看 next 表怎么填', values: {s: 'ABACABAB', p: 'ABAB', start: 0}, step: 0},
      {label: '课件例 5-2（ABCABCAAA）', values: {s: 'ABCAABCABCAAAB', p: 'ABCABCAAA', start: 0}, step: 0},
      {label: '高度重复串（AAAAAAB / AAAB）', values: {s: 'AAAAAAB', p: 'AAAB', start: 0}, step: 6}
    ],
    exercises: [
    {"type":"input","prompt":"再试一组：课件作业 uvwuvwvw 中，手推 next[6] 是多少？","answer":"3","derive":"只取 uvwuvw。长度 5、4 的尾段分别从 v、w 开始，长度 3 两端同为 uvw。"},
    {"type":"input","prompt":"再试一组：P=ABCABCAAA，i=15、j=7 失配。保持 i，下一次与 S[15] 比较的模式下标是多少？","answer":"4","derive":"ABCABCA 的最长重合为 ABCA，故 j=4，新起点为 11。若再次失败才退到 next[4]=1。"}
  ]});


  const strBasics=L('string-basics',strings,'字符串、空串与子串','3–4',{
    diagram: 'string-slice-storage',
    caption: '先看上方高亮的三格，它们从下标 8 开始紧挨着。',
    problem: "在 It is a car 中，从下标 8 连取三个字符能得到什么？",
    points: ["空格也占位置。下标 8、9、10 依次是 c、a、r，连起来正好等于 car。",
      "子串要求连续。长度为 0 的串叫空串，含一个空格的串长度为 1。起点恰好在串尾之后时，只能取空串。"],
    detailTitle: "对照下标、位序和空串",
    intuition: {mapping: [["一行文字","主串 s"],["连续划线的部分","子串"],["划线的第一格","起始下标 pos"]],
      boundary: "划线不能跳格。car 中的 cr 是子序列，却不是它的子串。"},
    formal: {
      paragraphs: "串是由 N ≥ 0 个字符组成的有限序列，是元素类型限定为字符、常以整段为操作对象的特殊线性表。s 是串名，双引号内是串值。与主串不相等的子串叫真子串。这里允许空子串。",
      formulas: [
        {expr: "0 ≤ pos ≤ N，0 ≤ n ≤ N − pos", purpose: "判断能否连续取足 n 格。", symbols: "N 为主串长，pos 是零起下标，n 是取长。",
          why: "跳过 pos 格后剩 N − pos 格，右端 pos+n 不取。", example: "N=11 时从 8 最多取 3 格，从 11 只能取空串。"},
        {expr: "非空子串出现次数 = N(N+1)/2", purpose: "按位置计数，不合并相同串值。", symbols: "N 是字符数。",
          why: "从各格出发分别有 N、N−1、…、1 种取长，首尾配对求和。", example: "aaa 有 3+2+1=6 段，去重后只有 a、aa、aaa。"}
      ],
      table: {"headers":["串值","长度","含义"],"rows":[["\"\"","0","空串"],["\" \"","1","一个空格"],["\"    \"","4","四个空格组成的空格串"]]}
    },
    walkthrough: [
      "It is a car 中 c 的下标为 8，按从 1 起的逻辑位序是第 9 个字符。",
      "连续取下标 8、9、10 得 car。它比主串短，是真子串。",
      "与 car 判等先查长度 3，再核对 c、a、r。换成 cat，最后一格才失配。"
    ],
    codeGuide: {vars: [["part / b","截得的子串与比较串"],["i","两串内部的相同下标"]],
      decisions: "长度不同立即返回。等长也须逐格核对，最坏比较 n 次。"},
    summary: {
      core: "连续性决定能否截取，等长且对应字符相同才相等。",
      relation: "模式匹配要找的是子串出现的位置。",
      whenToUse: "截取固定范围的字段。",
      whenNot: "允许跳过字符时应考虑子序列。",
      pitfalls: "空格也占一个位置。",
      examFocus: "先注明是否计空串、是否按值去重。",
      realWorld: "搜索框高亮匹配片段。"
    }
  },String.raw`
bool equal(const string& s,const string& t) {
  // 等长只是必要条件，还要逐格比较正文。
  if(s.size()!=t.size()) return false; // @len
  for(size_t i=0;i<s.size();++i)
    if(s[i]!=t[i]) return false; // @compare
  return true; // @equal
}
string take(const string& s,size_t pos,size_t n) { // @start
  // 先验起点再做减法，避免无符号数下溢。
  if(pos>s.size() || n>s.size()-pos) throw out_of_range("take");
  return s.substr(pos,n); // @take
}
`,[ascii('s','主串','It is a car'),ascii('b','比较串','car'),int('pos','起始下标',8,0,36),int('n','截取长度',3,0,36)],({s,b,pos,n})=>{
    check(pos<=s.length&&n<=s.length-pos,'截取区间不能越过串尾。');
    const t=trace(), part=s.slice(pos,pos+n);
    t('start','原串长度为 '+s.length+'。',row('主串',s));
    t('take','选中下标 '+pos+' 起连续 '+n+' 个字符。',row('主串',s,Array.from({length:n},(_,i)=>pos+i)),row('子串',part));
    t('len','先对照长度。',facts('', ['子串长度',part.length],['比较串长度',b.length]));
    if(part.length===b.length)for(let i=0;i<b.length;i++){t('compare','比较子串和比较串的下标 '+i+' 处。',row('子串',part,i),row('比较串',b,i));if(part[i]!==b[i])break;}
    t(part===b?'equal':part.length===b.length?'compare':'len',part===b?'两串相等。':'两串不相等。',facts('', ['子串',part||'空串']));
    return t.frames;
  },'',{exercises: [
    {"prompt":"在 \"a b\" 中，哪一个是真子串？","options":[{"id":"gap","label":"\"ab\"","why":"跳过了中间的空格。"},{"id":"space","label":"\" \"","correct":true,"why":"下标 1 的空格单独成串，长度 1 小于 3。"},{"id":"all","label":"\"a b\"","why":"整串与自身相等，不是真子串。"}]},
    {"type":"input","prompt":"长度为 4 的串按位置计有多少个非空子串？","answer":"10","derive":"四个起点分别可取 4、3、2、1 种长度，相加得 10。"}
  ]});

  const strStorage=L('string-storage',strings,'紧缩、非紧缩与块链串','5–16',{
    diagram: 'string-slice-storage',
    caption: '先看图下方，一边从连续字节读到 `\\0`，另一边沿箭头拼回 `[stri]` 和 `[ng·]`。',
    problem: "string 有六个字符，每块放四个，为什么要两块？",
    points: ["第一块写 s、t、r、i，第二块写 n、g，余下两格空着。读完 i 要沿 next 找到 n。",
      "块越小，通常需要的指针越多；块越大，末块可能留出更多空位。算密度时，指针和空槽的存储都要计入。"],
    detailTitle: "比较连续存储和块链串",
    intuition: {mapping: [["每盒可装的格数","单元宽度或块宽 w"],["盒上的转送地址","next 域"],["末盒空位","填充 ·，不计入串长"]],
      boundary: "紧缩单元按地址连续排列。块链串只保证块内连续，跨块须沿 next 走。"},
    formal: {
      paragraphs: "顺序串可显式记长，也可用零字节 \\0 标明结尾。定长数组写入前检查容量，动态数组扩容要重新分配并保留原内容。这里每个 ASCII 字符占 1 字节。",
      formulas: [
        {expr: "紧缩单元数 = ⌈(N+1)/w⌉", purpose: "连同显式长度一起装入宽单元。", symbols: "N 为正文长，本例长度占一个字符槽。",
          why: "先放长度，再每 w 格分组，余数也需要一个单元。", example: "This is a flag 长 14，⌈15/4⌉=4。非紧缩用 14 个单元，利用率 14/56=25%。"},
        {expr: "k = ⌈N/w⌉，密度 = N / [k(w+P)]", purpose: "比较不同块宽的有效载荷比例。", symbols: "k 为非空块数，P 为指针字节数，假设 P=4，忽略对齐和头指针。",
          why: "每块都付出 w 格和一个指针的空间，末块空位也占字节。空链不计算比值。", example: "string 长 6。w=1 用 6 块，6/30=20%。w=4 用 2 块，6/16=37.5%。"}
      ],
      table: {"headers":["格式","长度依据","代价"],"rows":[["紧缩","显式长度","取字符需定位单元内偏移"],["非紧缩","已占单元数","每单元只用一格，取字符直接"],["C 串","首个 NUL","求长需扫描"],["块链串","另记有效长度","逐块寻址并保存指针"]]}
    },
    walkthrough: [
      "把 STRING 写入连续字节，6 个字母后补一个零字节，共 7 字节。Data Structure 含空格共 14 字节，封尾后用 15 字节。",
      "把 string 每四格切开，末块 ng·· 有两个空位。先建末块，再把 stri 插到表头。",
      "顺着 head 读 stri，再沿 next 读 ng，最后遇到空指针。块越大，指针通常越少，但尾块可能更空。"
    ],
    codeGuide: {vars: [["out","已写入的单元或结点"],["head","当前首块地址"],["data / next","块内字符与后继地址"]],
      decisions: "从后向前头插能维持原顺序。图中 ␠ 是正文空格，· 仅表示未用槽；实际可用总长识别尾块有效部分。"},
    summary: {
      core: "密度只把正文计入分子。",
      relation: "块链串把单链表的数据域扩成数组。",
      whenToUse: "连续数组方便随机访问，已定位的块可局部拆接。",
      whenNot: "频繁按下标访问长串时逐块遍历较慢。",
      pitfalls: "空指针结束链，零字节结束 C 串。",
      examFocus: "分别计算指针、填充、有效字节。",
      realWorld: "分块文本缓冲区可减少整段搬移。"
    }
  },String.raw`
vector<string> words(const string& s,int w,bool compact) {
  vector<string> out; // @start
  if(compact) {
    // 演示长度只占一个字节，先装长度，再按单元切分。
    string bytes=char(s.size())+s;
    for(size_t i=0;i<bytes.size();i+=w)
      out.push_back(bytes.substr(i,w)); // @pack
  } else for(char c:s) out.push_back(string(w-1,' ')+c); // @wide
  return out;
}
struct Block { string data; Block* next; };
Block* chain(const string& s,int w) {
  // 用 string 模拟固定宽度数据域，密度按课件模型计算。
  Block* head=nullptr; // @start
  for(int k=(int(s.size())+w-1)/w;k>0;--k) {
    string data=s.substr((k-1)*w,w);
    data.resize(w,' '); // 总长区分填充和正文空格
    head=new Block{data,head}; // @link
  }
  return head; // 调用方用完后逐块释放
}
vector<char> terminated(string s) {
  s.push_back('\0'); // @nul
  return {s.begin(),s.end()};
}
`,[ascii('s','内容','string',24),int('w','单元或块宽度',4,1,8),
    pick('mode','表示','link',{pack:'紧缩',wide:'非紧缩',nul:'逐字节 + NUL',link:'块链串'})],({s,w,mode})=>{
    const t=trace(),out=[];
    const n=s.length, chars=[...s].map(c=>c===' '?'␠':c);
    const show=(mark,note)=>t(mark,note,row('字符序列',s),
      mode==='link'?D.nodes('块链串',out.map((data,i)=>({
        addr:'B'+(out.length-i), data, nextLabel:i+1<out.length?'B'+(out.length-i-1):'NULL', active:i===0
      }))):row('存储结果',out,out.length-1),
      facts('', ['字符数',n],[mode==='link'?'已建结点':'已用单元',out.length]));
    show('start','先数正文。␠ 表示空格，· 表示未使用的位置。');
    if(mode==='nul'){
      out.push(...s,'\\0');show('nul','字符各占 1 字节，额外写入结束符 NUL。');
    }else if(mode==='wide'){
      for(const c of chars){out.push('·'.repeat(w-1)+c);show('wide','一个宽 '+w+' 的单元只写一个字符。');}
    }else if(mode==='pack'){
      const slots=['['+n+']',...chars];
      for(let i=0;i<slots.length;i+=w){
        const chunk=slots.slice(i,i+w);
        out.push(chunk.join('')+'·'.repeat(w-chunk.length));
        show('pack','方括号内的长度占一格，每单元可放 '+w+' 格。');
      }
    }else if(n){
      const k=Math.ceil(n/w), bytes=k*(w+4);
      const density=(100*n/bytes).toFixed(1)+'%';
      t.ask({type:'input',prompt:'每块放 '+w+' 个字符，需要几个结点？',answer:String(k),
        derive:'用 '+n+' 除以 '+w+' 向上取整，得到 '+k+'。'});
      for(let i=k-1;i>=0;i--){
        out.unshift(chars.slice(i*w,i*w+w).join('').padEnd(w,'·'));
        show('link','在表头接入 B'+(k-i)+'，next 指向原表头。');
      }
      t.ask({prompt:'指针占 4 字节，忽略对齐。与每块 1 字符相比，现在的密度如何？',
        options:['更低','相同','更高'].map((label,i)=>({id:String(i),label,correct:i===1+Math.sign(5*n-bytes),
          why:'单字符结点共占 '+5*n+' 字节，当前占 '+bytes+' 字节，正文均为 '+n+' 字节。'}))});
      t('link','计入所有 next 和末块空位后比较。',t.frames.at(-1).panels[1],
        table('存储密度',['块宽','结点数','总字节','密度'],[[1,n,5*n,'20%'],[w,k,bytes,density]]));
    }else show('start','空串没有正文，所需单元或结点为 0。');
    if(mode==='wide'&&!n)show('start','空串不占正文单元。');
    return t.frames;
  },'',{exercises: [
    {"type":"input","prompt":"10 个字符按每块 4 格存放，尾块有几格空位？","answer":"2","derive":"需要 3 块，共 12 格，减去 10 格正文。"}
  ]});

  const stringSymbols=L('string-symbols',strings,'串变量的符号表和起止地址','17–20',{
    diagram: 'string-slice-storage',
    caption: '把图上 `car` 的起点和三格长度想成登记簿的一条记录。',
    problem: "Speak 从地址 500 开始，English 的首字符在哪里？",
    points: ["Speak 有五个字符，占 500 到 504。紧接着放 English，占 505 到 511。String 再从 512 开始。",
      "符号表把变量名和存放范围对应起来。末地址包含最后一个字符，因此比下一段的首地址少 1。"],
    detailTitle: "用首尾地址还原三个串",
    intuition: {mapping: [["索引中的名称","串名 a、b、c"],["起始页和篇幅","begin 和 len"],["正文所在位置","共享字符区"]],
      boundary: "每格一字节，串间没有 NUL 或空隙。若留有间隔，就要另查下一条记录。"},
    formal: {
      paragraphs: "符号表把名字映射到存储范围。课件的起尾地址法和起址加长度法任选其一，演示同时列四列供验算。链式存储可登记头指针。",
      formulas: [
        {expr: "end = begin + len − 1", purpose: "确定含在串内的最后一个地址。", symbols: "begin 是首址，len 是字符数。",
          why: "首格偏移为 0，第 len 格偏移 len−1。反推 len=end−begin+1。", example: "Speak 从 500 开始，尾址 500+5−1=504。"},
        {expr: "next = begin + len", purpose: "找到紧邻的下一段起址。", symbols: "next 是首个未占用地址。",
          why: "从 begin 越过 len 格；空串不推进，表中 end=begin−1 仅作标记。", example: "English 从 505 起，占 7 格，String 从 512 起。"}
      ]
    },
    walkthrough: [
      "a 占 500 到 504，b 占 505 到 511，c 占 512 到 517。",
      "查 b 得起址 505 和长度 7，只读取这七格，无须扫描 a。",
      "若 a 增长一格且仍紧排，搬移 b、c 并把它们的地址加 1。使用者仍按原名查表，分配器负责搬移和更新记录。"
    ],
    codeGuide: {vars: [["base","当前空闲区起点"],["symbol","按串名登记的范围表"]],
      decisions: "先登记再推进，避免把下一段的起址写进本行。"},
    summary: {
      core: "名字与物理位置由记录关联。",
      relation: "与顺序表一样可用首址加偏移访问。",
      whenToUse: "批量保存许多短串。",
      whenNot: "频繁增长中间段会牵连后段搬移。",
      pitfalls: "空串没有可读尾格。",
      examFocus: "区分含尾地址和右开边界。",
      realWorld: "编译器可用偏移和长度引用字符串池。"
    }
  },String.raw`
struct Entry { string name; int begin,end,len; };
vector<Entry> layout(const vector<string>& values,int base) {
  vector<Entry> symbol; // @start
  for(int i=0;i<int(values.size());++i) {
    int len=values[i].size();
    // 尾址含最后一格，推进后 base 指向下一段。
    symbol.push_back({string(1,char('a'+i)),base,base+len-1,len}); // @bind
    base+=len; // @advance
  }
  return symbol; // @done
}
`,[ascii('a','变量 a','Speak',16),ascii('b','变量 b','English',16),ascii('c','变量 c','String',16),int('base','基址',500,0,10000)],({a,b,c,base})=>{
    const t=trace(),entries=[],memory=[];
    const show=(mark,note)=>t(mark,note,table('符号表',['串名','起址','尾址','长度'],entries,entries.length-1),row('字符区',memory,[],Object.fromEntries(memory.map((_,i)=>[i,String(base+i)]))));
    let next=base;
    show('start','下一次写入从地址 '+base+' 开始。');
    [a,b,c].forEach((s,i)=>{
      entries.push(['abc'[i],next,next+s.length-1,s.length]);memory.push(...s);
      show('bind','登记变量 '+entries.at(-1)[0]+'，尾址 = '+next+' + '+s.length+' − 1 = '+(next+s.length-1)+(s.length?'。':'（空区间标记）。'));
      next+=s.length;show('advance','下一个可用地址为 '+next+'。');
    });
    show('done','按每条符号表记录可还原各变量的串值。');
    return t.frames;
  },'',{exercises: [
    {"type":"input","prompt":"b 从 505 开始存 English，含尾地址为多少？","answer":"511","derive":"7 个字母的偏移是 0 到 6。"},
    {"type":"input","prompt":"紧接 b 的 c 起址是多少？","answer":"512","derive":"跳过 7 格，505+7=512。"}
  ]});

  const stringOps=L('string-operations',strings,'连接、比较、定位与编辑','21–30',{
    diagram: 'string-slice-storage',
    caption: '盯住图上的高亮区，想象把那段剪走或在它前面插入一段新纸带。',
    problem: "怎样把 It is a car 改成 It is not a car？",
    points: ["下标 5 是 is 后面的空格。保留前五个字符，接上带前导空格的 ` not`，再接回从下标 5 开始的原串后半段。",
      "插入点是两段之间的间隙，旧字符都保留。若要还原，就从同一位置删去刚插入的四个字符。长度为 L 的串可在 0 ≤ pos ≤ L 处插入；取或删 n 个字符还要求 0 ≤ n ≤ L−pos。"],
    detailTitle: "再看连接、定位和比较",
    intuition: {mapping: [["光标左边","前段 [0,pos)"],["光标右边","后段从 pos 开始"],["词典中首个不同字母","决定次序的 ASCII 字节"]],
      boundary: "按可打印 ASCII 比较，大小写有别。若共同部分全相同，短串较小，等长才相等。"},
    formal: {
      paragraphs: "课件用 <cstring> 操作以零结尾的数组。<string> 的 std::string 自行管理容量。cin >> s 读一个词，getline(cin,s) 保留行内空格，cout << s 输出正文。",
      formulas: [
        {expr: "插入后长 L+m，删除后长 L−n", purpose: "由分段长度核对编辑结果。", symbols: "L 为原长，m 为插入长度，n 为删除长度。",
          why: "插入保留全部原字符；删除跳过 [pos,pos+n)。要求 0≤pos≤L，取删时 0≤n≤L−pos。", example: "原长 11，在 5 插入含前导空格的 \" not\" 得 15，再从 5 删 4 格回到 11。"}
      ],
      table: {"headers":["操作","<string>","<cstring>"],"rows":[["长度","s.size()","strlen(s)，不数 NUL"],["赋值","s=t","strcpy(dst,src)，含 NUL"],["连接","s+t","strcat(dst,src)，改写目标"],["比较","s.compare(t)","strcmp(a,b)，看正负或零"],["定位","find(ch) / find(t)","strchr 找字符，strstr 找子串，失败返回空指针"],["取、插、删","substr、insert、erase","自行检查容量并复制或移动区间"]]}
    },
    walkthrough: [
      "s1=\"It is a car\"，s2=\"jeep\"，s3=\"car\"。把 s3 赋给 s4 得 car，s2+s3 得 jeepcar。j 的编码 106 大于 c 的 99。",
      "s1.find(s3) 得 8，找 jeep 未命中。jeep 中首个 e 在 1。s1.substr(3,2) 得 is。",
      "在下标 5 原空格之前拼入 \" not\"，得 It is not a car。删除时保留从 9 开始的后段。"
    ],
    codeGuide: {vars: [["s / t","原串和参数串"],["pos / n","零起位置和字符数"]],
      decisions: "查找先判 npos 再显示 −1。本演示要求取删长度精确，标准 substr 和 erase 在合法起点会截短过大的计数。第 29 页应先 strcpy(s4,s2)，再 strcat(s4,s3)，用 s4[20] 容纳 8 字节。原 s2[5] 装不下，原 s1 尾部也放不下 jeep 加结束符。"},
    summary: {
      core: "找位置、取片段、再编辑。",
      relation: "模式定位是后续 BF 和 KMP 的问题。",
      whenToUse: "一般文本编辑优先用 std::string。",
      whenNot: "目标容量未知时不能直接 strcpy 或 strcat。",
      pitfalls: "strcmp 返回 int，只保证符号。",
      examFocus: "前缀与首差分开判断。",
      realWorld: "检索关键词后替换命中片段。"
    }
  },String.raw`
string operate(string s,const string& t,int pos,int n,int op) { // @start
  // 只给取、插、删检查位置，查找等操作不使用 pos。
  if(op>=5 && (pos<0 || pos>int(s.size()) ||
      (op!=6 && (n<0 || n>int(s.size())-pos)))) throw out_of_range("range");
  switch(op) {
    case 0: return to_string(s.size()); // @len
    case 1: s=t; return s; // @copy
    case 2: return s+t; // @join
    case 3: return s==t?"0":s<t?"-1":"1"; // @order
    case 4: {
      size_t p=s.find(t);
      return p==string::npos?"-1":to_string(p); // @find
    }
    case 5: return s.substr(pos,n); // @sub
    case 6: return s.insert(pos,t); // @insert
    default: return s.erase(pos,n); // @erase
  }
}
`,[ascii('s','原串','It is a car'),ascii('b','参数串',' not'),int('pos','位置',5,0,36),int('n','长度',4,0,36),
    pick('op','操作','insert',{len:'求长度',copy:'复制与赋值',join:'连接',order:'字典序比较',find:'找模式 / 字符',sub:'取子串',insert:'插入串',erase:'删除子串'})],
  ({s,b,pos,n,op})=>{
    if(['sub','insert','erase'].includes(op))check(pos<=s.length&&(op==='insert'||n<=s.length-pos),'操作的起点或长度超出原串边界。');
    const t=trace();
    t('start','初始化原串和参数串。',row('s',s),row('t',b));
    const actions={
      len:()=>s.length,copy:()=>b,join:()=>s+b,order:()=>s===b?0:s<b?-1:1,
      find:()=>s.indexOf(b),sub:()=>s.slice(pos,pos+n),insert:()=>s.slice(0,pos)+b+s.slice(pos),erase:()=>s.slice(0,pos)+s.slice(pos+n)
    };
    if(op==='order'){
      for(let i=0;i<=Math.min(s.length,b.length);i++){
        const x=s.charCodeAt(i)||0,y=b.charCodeAt(i)||0;
        t('order',x===y?(x?'本格相同，继续。':'两串同时结束。'):!x||!y?'共同前缀已比完，短串更小。':'首个不同字节决定大小。',
          row('s',s,i),row('t',b,i),facts('比较',['左',x||'串尾'],['右',y||'串尾']));
        if(x!==y)break;
      }
    }
    if(['sub','insert','erase'].includes(op))t(op,'先在下标 '+pos+' 处分段。',facts('',
      ['前段',JSON.stringify(s.slice(0,pos))],[op==='insert'?'插入':'选中',JSON.stringify(op==='insert'?b:s.slice(pos,pos+n))],
      ['后段',JSON.stringify(s.slice(op==='insert'?pos:pos+n))]));
    const result=actions[op]();
    const active=['sub','erase','insert'].includes(op)?Array.from({length:op==='insert'?1:n},(_,i)=>pos+i):op==='find'&&result>=0?result:[];
    t(op,op==='order'?'−1 表示 s 较小，0 表示相等，1 表示 s 较大。':op==='find'?'返回首个匹配的 0 起下标，未命中为 −1。':'按照所选操作组成结果。',row('原串位置',s,active),facts('', ['结果',result===''?'空串':result]));
    return t.frames;
  },'',{exercises: [
    {"type":"input","prompt":"按字典序比较 car 与 carpet，按课件规范返回 −1、0、1 中哪个？请用半角数字和符号。","answer":"-1","derive":"前三字节相同，car 先结束。"}
  ]});

  const name=L('reverse-name',strings,'姓名拆分与交换','31–33',{
    diagram: 'string-slice-storage',
    caption: '把图上每个空格也当成一格，再想象把唯一分隔姓名的那格当剪线。',
    problem: "Jeffer Offutt 中的空格在下标 6，姓从哪里开始？",
    points: ["取下标 0 到 5 得 Jeffer。跳过分隔空格，从下标 7 取到末尾得 Offutt。",
      "先写姓，再接逗号、空格和名，结果是 Offutt, Jeffer。交换的是两段的次序，每段内部保持不变。"],
    detailTitle: "核对两段长度和分隔符",
    intuition: {mapping: [["中间的空格","分隔下标 p"],["空格两侧","first 和 last"]],
      boundary: "只处理恰有一个空格且两侧非空的输入。复姓或中间名需要额外规则。"},
    formal: {
      paragraphs: "先用 getline 读取整行。第 32 页用 strchr 得到指针，临时把空格改成 \\0，复制姓并追加标点和名，再恢复空格。这里用 find 返回下标，切片不改原串。",
      formulas: [
        {expr: "名长 p，姓长 L−p−1", purpose: "排除分隔空格。", symbols: "L 为总长，p 从 0 开始。",
          why: "左边取 [0,p)，右边取 [p+1,L)，空格只占一格。", example: "13−6−1=6，两个单词各长 6。"}
      ]
    },
    walkthrough: [
      "找到 Jeffer 后的空格，p=6。",
      "substr(0,p) 取下标 0 至 5 得 Jeffer。",
      "substr(p+1) 从 7 取到末尾得 Offutt。",
      "拼接 last + \", \" + first。第 32 页只追加逗号，这里按第 33 页输出保留逗号后的空格。"
    ],
    codeGuide: {vars: [["full","完整一行"],["p","首个空格下标"]],
      decisions: "先排除 npos 再算 p+1，检查第二个空格以免把多段输入误当两段。"},
    summary: {
      core: "按分隔符切两段再交换，时间和结果空间均为 O(L)。",
      relation: "组合定位、取子串和连接。",
      whenToUse: "格式固定的双字段记录。",
      whenNot: "多个字段不能直接套用。",
      pitfalls: "从 p 开始会带入空格。",
      examFocus: "手算切点与输出长度。",
      realWorld: "通讯录显示名转换。"
    }
  },String.raw`
string reverseName(const string& full) {
  // 先查找并验证分隔符，避免对 npos 做加法。
  auto p=full.find(' '); // @start,find
  if(p==0||p==string::npos||p+1==full.size() || full.find(' ',p+1)!=string::npos)
    throw invalid_argument("first last");
  string first=full.substr(0,p); // @split
  string last=full.substr(p+1); // 跳过分隔空格 // @last
  return last+", "+first; // @done
}
`,[ascii('s','名与姓','Jeffer Offutt',45)],({s})=>{
    check(/^[!-~]+ [!-~]+$/.test(s),'输入格式为 名、一个空格、姓。');
    const t=trace(),p=s.indexOf(' '),first=s.slice(0,p),last=s.slice(p+1);
    t('start','读入含一个空格的姓名。',row('字符',s));
    t('find','空格第一次出现在 '+p+'。',row('字符',''+s,p));
    t('split','从 0 取 '+p+' 格得到名。',row('first',first));
    t('last','从 '+(p+1)+' 取到末尾得到姓。',row('last',last));
    t('done','按新顺序连接。',row('输出',[last+', '+first]));
    return t.frames;
  },'',{exercises: [
    {"type":"input","prompt":"Ada Lovelace 中姓的首字母下标是多少？","answer":"4","derive":"Ada 占下标 0 到 2，空格在 3，姓从 4 开始。"}
  ]});

  const stringClass=L('string-class',strings,'实现 String 的所有权与运算符','34–60',{
    diagram: 'string-slice-storage',
    caption: '把图下方的连续字符格看成一间字符房，想象复制对象时给副本也配一间。',
    problem: "复制 road 后把副本首字母改成 R，原串会跟着变吗？",
    points: ["原对象占五个字节，四个字符后还有一个结束标记。副本另开五个字节，连同标记一起复制。",
      "写副本的第 0 格后得到 Road，原串仍是 road。两个对象各自管理自己的缓冲区，析构时分别释放。"],
    detailTitle: "逐个检查复制、访问和析构",
    intuition: {mapping: [["两张内容相同的稿纸","两个独立的堆数组"],["每张纸的登记信息","sVal 与 length"]],
      boundary: "只抄指针会共享数组。修改会互相影响，两个析构函数还会重复释放同一地址。"},
    formal: {
      paragraphs: "课件用 char *sVal 指向正文，int length 记长。默认、C 串、链表、拷贝四种构造建立对象；赋值替换已有内容，析构释放数组。默认空对象没有数组，CStr 提供空字符串作为只读入口。查找子串时可以把 CStr 的结果交给 strstr。",
      formulas: [
        {expr: "有缓冲区时，字节数 = length + 1", purpose: "同时满足按长度访问和 C 串读取。", symbols: "length 只数正文，最后有效正文下标为 length−1。",
          why: "C 函数靠 \\0 停止，必须在正文之后另留下标 length。默认空对象用空指针，由 CStr 返回空字面量。", example: "road 的 4 字节正文后还有第 5 字节，副本也单独需要 5 字节。"}
      ]
    },
    walkthrough: [
      "从 C 串构造原对象，数组 A 中依次放 r、o、a、d 和终止符。",
      "拷贝构造读取 A，在新数组 B 写入相同内容。修改 B[0] 后 B 为 Road，A 仍为 road。",
      "若改用已有对象接收赋值，先检查是否自赋值，再备好新内容、释放旧数组并更新成员。"
    ],
    codeGuide: {vars: [["src / dst","原对象与独立副本"],["sVal / length","堆数组地址与正文长度"]],
      decisions: "总览列出接口调用，下面六节给出定义。Copy、Copyn、SubString 负责复制范围，Insert 和 Delete 先拼好新串再提交，+ 返回新值，关系运算按内容比较。"},
    summary: {
      core: "拥有动态数组的类要一起考虑析构、拷贝构造和赋值。",
      relation: "沿用第 3 章 SeqList 深拷贝，串还要封尾。",
      whenToUse: "学习值语义与资源管理。",
      whenNot: "一般业务可直接用 std::string。",
      pitfalls: "数组地址不同也可以内容相等。",
      examFocus: "追踪复制前后的指向和释放次数。",
      realWorld: "让文本快照独立于后续编辑。"
    }
  },String.raw`
// 接口节选，成员和相关函数的定义见后六节。
class String {
protected:
  char *sVal;
  int length;
public:
  String();
  String(const char*);
  String(const String&);
  virtual ~String();
  String& operator=(const String&);
  int GetLength() const;
  bool IsEmpty() const;
  const char* CStr() const;
  char& operator[](int);
};
void Copyn(String&,const String&,int);
String SubString(const String&,int,int);
enum Status : int;
Status Insert(String&,const String&,int);
Status Delete(String&,int,int);
bool operator==(const String&,const String&);
String operator+(const String&,const String&);

// 各分支独立演示，调用前检查参数和区间。
void demo(const char* s,const String& b,int pos,int n,string op) {
  String src(s); // @start
  if(op=="copy"){
    String dst(src); // 新数组由副本独占 // @copy
    if(!dst.IsEmpty()) dst[0]=b.CStr()[0]; // @edit
  }else if(op=="size") cout<<src.GetLength()<<' '<<boolalpha<<src.IsEmpty(); // @size
  else if(op=="prefix"){ String dst; Copyn(dst,src,n); } // @prefix
  else if(op=="sub"){ String dst=SubString(src,pos,n); } // @sub
  else if(op=="insert") Insert(src,b,pos); // @insert
  else if(op=="erase") Delete(src,pos,n); // @erase
  else if(op=="equal") cout<<boolalpha<<(src==b); // @equal
  else if(op=="join"){ String dst=src+b; } // @join
}
`,[ascii('s','原串','road'),ascii('b','参数串','R'),int('pos','下标',1,0,36),int('n','个数',2,0,36),
    pick('op','接口','copy',{copy:'复制并修改副本',size:'求长和判空',prefix:'复制前缀',sub:'子串',insert:'插入',erase:'删除',equal:'==',join:'+'})],
  ({s,b,pos,n,op})=>{
    if(['sub','insert','erase'].includes(op))check(pos<=s.length&&(op==='insert'||n<=s.length-pos),'请求区间超出原串范围。');
    const t=trace();
    const show=(mark,note,copy='—')=>t(mark,note,facts('', ['原始值',s||'空串'],['长度',s.length],['副本或结果',copy]),row('原始布局 A',[...s,'\\0']),
      ...(['copy','edit'].includes(mark)?[row('副本 B',[...(mark==='edit'&&s?b+s.slice(1):s),'\\0'],mark==='edit'&&s?0:[])]:[]));
    show('start','建立原对象，串的生命周期由对象管理。');
    if(op==='copy'){
      check(b.length===1,'修改副本示例需要单字符参数。');
      show('copy','执行值复制，新对象独立保存字符。',s||'空串');
      show('edit',s?'只在副本写下标 0。':'副本为空，不写入下标。',s?b+s.slice(1):'空串');
    }else{
      const r={size:()=>s.length+' / '+(!s.length),prefix:()=>s.slice(0,n),sub:()=>s.slice(pos,pos+n),
        insert:()=>s.slice(0,pos)+b+s.slice(pos),erase:()=>s.slice(0,pos)+s.slice(pos+n),equal:()=>String(s===b),join:()=>s+b}[op]();
      show(op,op==='insert'||op==='erase'?'计算右侧所示的新缓冲区，提交给对象。':'返回所选成员或运算符的结果。',r===''?'空串':r);
    }
    return t.frames;
  },'',{exercises: [
    {"type":"input","prompt":"拷贝构造后，两个 road 对象的字符数组共占多少字节？只计数组。","answer":"10","derive":"每份 4+1 字节，两份各自持有。"}
  ]});

  const strclassClassDef=Object.assign(L('strclass-class-def',strings,'1. String 类定义与内存布局（char* sVal 与 \\0）','35–36',{
    diagram: 'string-slice-storage',
    caption: '借图中的连续字符格看堆数组，再看演示里指向首格的指针。',
    problem: "data 明明只有四个字符，为什么要申请五个字节？",
    points: ["sVal 指向数组首格，下标 0 到 3 放 d、a、t、a。下标 4 写零字节，告诉按 C 串读取的函数在哪里停。",
      "GetLength 只数正文。把结束标记也算进长度，会把本应留给标记的位置当成可修改的字符。"],
    detailTitle: "区分指针、正文和终止符",
    intuition: {mapping: [["局部对象中的地址","char *sVal 指向首格"],["正文计数","int length"],["末尾停止信号","sVal[length] 中的零字节"]],
      boundary: "指针变量自身的大小与所指数组的长度无关。默认对象可没有堆数组，构造自 \"\" 的对象却有一格。"},
    formal: {
      paragraphs: "protected 成员保存表示，public 接口负责维持约定。四种构造和虚析构管理生命周期，GetLength、IsEmpty、CStr 提供查询，operator= 和 operator[] 支持更新。正文不含内嵌零字节。",
      formulas: [
        {expr: "分配量 = (length + 1) × sizeof(char)", purpose: "求字符数组所需字节，不含对象自身。", symbols: "sizeof(char)=1，length 是有效字符数。",
          why: "正文占 [0,length)，C 串函数还要在下一个下标读到 \\0。少一格会让封尾写越界。", example: "data 用下标 0 至 3，终止符在 4，共 5 字节。"}
      ]
    },
    walkthrough: [
      "令局部对象指向堆地址 A。把 A[0] 到 A[3] 依次填为 d、a、t、a。",
      "在 A[4] 写 \\0。GetLength 直接返回 4，strlen 从 A 开始逐格数到这里也得到 4。",
      "输入空串再观察，正文消失，A[0] 仍须保留零字节。"
    ],
    codeGuide: {vars: [["LinkList<char>","用 vector 模拟第 1 个元素起算的链表接口"],["const char*","调用者只能通过该指针读取"]],
      decisions: "第 36 页有两处排版勘误。链表构造的 &s 后补 );，类内声明去掉 operator[] 前的 String::。示例另将只读链表参数加 const，返回可写引用的下标成员去掉末尾 const。"},
    summary: {
      core: "数组存在时，终止符紧跟正文。",
      relation: "把顺序存储与 C 串结束标记结合起来。",
      whenToUse: "需要向 C 接口提供文本。",
      whenNot: "含内嵌零的二进制数据不能靠 strlen 计长。",
      pitfalls: "字符 0 的编码是 48，终止符编码是 0。",
      examFocus: "画出对象成员和所指数组，分开算空间。",
      realWorld: "给日志接口准备以零结尾的缓冲区。"
    }
  },String.raw`
enum Status { SUCCESS, FAIL, UNDER_FLOW, OVER_FLOW, RANGE_ERROR, NOT_PRESENT, ENTRY_FOUND };

template <class ElemType>
struct LinkList {
  std::vector<ElemType> values;
  int GetLength() const { return static_cast<int>(values.size()); }
  Status GetElem(int i, ElemType &e) const {
    if (i < 1 || i > GetLength()) return RANGE_ERROR;
    e = values[i - 1];
    return ENTRY_FOUND;
  }
};

class String {
protected:
  char *sVal; // 指向独占数组，默认空对象可为 nullptr // @layout
  int length; // 正文计数不含终止格 // @layout
public:
  String(); // @members
  String(const String &s); // @members
  String(const char *s); // @members
  String(const LinkList<char> &s); // @members
  virtual ~String(); // @members
  int GetLength() const; // @members
  bool IsEmpty() const; // @members
  String &operator=(const String &s); // @members
  const char *CStr() const; // @members
  char &operator[](int p); // @members
};
`,[ascii('s','C 串内容','data')],({s})=>{
    const t=trace();
    const cells=row('堆数组 · '+(s.length+1)+' 字节',[...s,'\\0'],s.length);
    const control=facts('栈上控制块',['sVal','→ A（示意）'],['length',s.length]);
    t('layout','这一帧按 C 串构造观察局部对象。高亮的终止符已经占座，但没算进长度。',control,cells);
    t('members','四个构造、一个析构，其余五个负责查询、赋值和访问。',control,cells,
      table('10 个公开成员速览',['成员','职责'],[
        ['String()','构造空串'],['String(const String &s)','深拷贝'],['String(const char *s)','复制 C 串'],
        ['String(const LinkList<char> &s)','按顺序取出字符'],['~String()','释放字符数组'],
        ['GetLength()','返回字符数'],['IsEmpty()','判断长度是否为零'],['operator=','替换对象内容'],
        ['CStr()','提供只读 C 串视图'],['operator[]','返回字符引用']
      ]));
    return t.frames;
  },'',{exercises: [
    {"type":"input","prompt":"从 \"English\" 构造 String，堆字符数组需要几字节？","answer":"8","derive":"7 个字母，另有一个终止字节。"}
  ]}),{ subgroup: 'String 串类定义与全套实现' });

  const strclassCtorsDtor=Object.assign(L('strclass-ctors-dtor',strings,'2. 四种构造函数与析构函数：默认 / 拷贝 / C串 / 链表转换','37–41',{
    diagram: 'seqlist-deep-copy',
    caption: '借顺序表的两块存储看串的深拷贝，目标数组还要多留一格封尾。',
    problem: "从 C 串 data 创建 String，源数组随后变了怎么办？",
    points: ["先算出正文长 4，申请五格，复制四个字符并在下标 4 写终止符。新对象握有自己的首地址。",
      "从链表构造时也要得到同样的连续数组，但读第 1 项要写到下标 0。析构只释放本对象拥有的数组。"],
    detailTitle: "对照四种构造入口",
    intuition: {mapping: [["原件和复件","独立数组 A 和 B"],["逐项抄写","GetElem(i+1,sVal[i])"],["归还各自的空间","析构时 delete[]"]],
      boundary: "拷贝构造创建新对象，没有旧数组需要释放。默认构造沿用第 37 页的空指针表示。"},
    formal: {
      paragraphs: "构造路径不同，最终都要让 CStr() 可读。默认对象通过下一节的空字面量提供 C 串，其他路径分配独立数组。传入的 C 指针须指向有效的零结尾串。",
      formulas: [
        {expr: "链表位序 = i + 1，0 ≤ i < length", purpose: "把链表元素按顺序写入数组。", symbols: "i 是目标下标，链表位序从 1 开始。",
          why: "两边相邻元素都前进一格，首项编号相差 1。循环结束后只剩封尾。", example: "data 的第 4 项写 B[3]，B[4] 留给 \\0。"}
      ],
      table: {"headers":["路径","长度来源","目标数组"],"rows":[["默认","0","nullptr"],["拷贝","源 CStr() 的 strlen","独立分配"],["C 串","strlen(s)","逐字节复制并封尾"],["链表","GetLength()","按位序取值并封尾"]]}
    },
    walkthrough: [
      "选择拷贝构造。通过源对象的 CStr() 找到 A，strlen 得 4。",
      "给 B 申请 5 字节，逐格复制 data，再写 B[4]。修改 B 不会写入 A。",
      "选择析构，观察 B 被释放。若只抄地址，先析构者会使另一对象的指针悬空，随后还可能重复释放。"
    ],
    codeGuide: {vars: [["s.CStr()","委托给 C 串构造的只读来源"],["length","复制上界及封尾下标"]],
      decisions: "拷贝构造复用 C 串构造，避免两套分配逻辑。示例的 vector 取项为常数时间，真正单链表若每次从头找第 i 项，整段转换可能需 O(n²)。"},
    summary: {
      core: "每个拥有数组的对象独立释放一次。",
      relation: "第 3 章 SeqList 同样需要深拷贝，串还多一个尾字节。",
      whenToUse: "从已有字符序列建立独立对象。",
      whenNot: "已有对象换内容应走赋值。",
      pitfalls: "delete[] nullptr 安全，strlen(nullptr) 无效。",
      examFocus: "区分四种初始化与析构顺序。",
      realWorld: "让读取结果脱离输入缓冲区独立存在。"
    }
  },String.raw`
String::String() : sVal(nullptr), length(0) {} // @empty

// 委托给 C 串构造，复制正文而不共享源指针。
String::String(const String &s) : String(s.CStr()) {} // @copy

String::String(const char *s)
    : sVal(nullptr), length(static_cast<int>(std::strlen(s))) { // @measure
  sVal = new char[length + 1]; // @allocate
  for (int i = 0; i < length; ++i) sVal[i] = s[i]; // @write
  sVal[length] = '\0'; // @seal
}

String::String(const LinkList<char> &s) : sVal(nullptr), length(s.GetLength()) { // @list
  sVal = new char[length + 1]; // @listAllocate
  // 链表位序比目标下标大一。
  for (int i = 0; i < length; ++i) s.GetElem(i + 1, sVal[i]); // @listWrite
  sVal[length] = '\0'; // @listSeal
}

String::~String() {
  delete []sVal; // 与 new[] 配对，空指针也可释放 // @release
}
`,[ascii('s','源字符','data'),pick('op','操作','cstr',{
    empty:'默认空串构造',cstr:'C 串构造',copy:'深拷贝构造',list:'链表转换构造',destroy:'~String 析构'
  })],({s,op})=>{
    const t=trace();
    if(op==='empty'){
      t('empty','默认构造只填两个成员。此时没有分配堆数组。',facts('新对象',['sVal','nullptr'],['length',0]));
      return t.frames;
    }
    const linked=op==='list';
    const source=row(linked?'源链表（位序从 1 开始）':op==='copy'?'源对象的堆数组 A':'源 C 串',
      linked?[...s]:[...s,'\\0'],[],linked?[...s].map((_,i)=>i+1):{},linked);
    const buffer=Array(s.length+1).fill(null);
    const show=(mark,note,active=[],allocated=true)=>t(mark,note,source,
      facts('目标对象',['sVal',allocated?'B（示意）':'nullptr'],['length',s.length]),
      ...(allocated?[row('目标堆数组 B',buffer,active)]:[]));
    if(op==='copy') t('copy','从源对象取 CStr()，委托 C 串构造函数分配目标数组。',source);
    show(linked?'list':'measure',linked?'读取链表长度。':'strlen 数到终止符前为止。',[],false);
    show(linked?'listAllocate':'allocate','分配 '+buffer.length+' 字节。点号表示尚未写入。');
    for(let i=0;i<s.length;i++){
      buffer[i]=s[i];
      show(linked?'listWrite':'write',linked?'链表第 '+(i+1)+' 个元素写入数组下标 '+i+'。':'复制下标 '+i+' 的字符。',i);
    }
    buffer[s.length]='\\0';
    show(linked?'listSeal':'seal','在下标 length 写入终止符。',s.length);
    if(op==='destroy') t('release','对象结束生命周期，delete[] 归还 B，源 C 串仍可使用。',source,
      facts('释放结果',['堆数组 B','已释放'],['目标对象','生命周期结束']));
    return t.frames;
  },'',{exercises: [
    {"prompt":"只复制 data 的四个字母，剩余一格未初始化，就调用 strlen，能保证什么？","options":[{"id":"four","label":"一定返回 4","why":"strlen 无法读取对象的 length 成员。"},{"id":"risk","label":"无法保证结果，可能越界读取","correct":true,"why":"若数组内没有终止符，扫描将越过数组边界，行为未定义。"}]}
  ]}),{ subgroup: 'String 串类定义与全套实现' });

  const strclassAssignAccess=Object.assign(L('strclass-assign-access',strings,'3. 赋值重载、长度、CStr 与下标 []：operator= / GetLength / IsEmpty / CStr / []','42–46',{
    diagram: 'seqlist-deep-copy',
    caption: '借图中分开的存储区看赋值，左边对象换用新缓冲区，右边仍持有原缓冲区。',
    problem: "原来保存 data 的对象改存 code，旧地址还能继续用吗？",
    points: ["先排除自赋值，再为 code 准备新数组，复制正文和终止符。替换旧缓冲区后，读下标 0 得到 c。",
      "CStr 返回的是借用的地址。原数组一旦释放，先前保存的地址就不能再读；要继续访问应重新取得地址。"],
    detailTitle: "追踪赋值前后的缓冲区",
    intuition: {mapping: [["收件人与发件人","this 与 &s"],["备好的副本","新数组 copy"],["借出的查看地址","CStr() 返回值"]],
      boundary: "两个内容相等的对象仍可有不同地址。自赋值判断看对象身份，不能用字符串比较替代地址判断。"},
    formal: {
      paragraphs: "GetLength 和 IsEmpty 直接读取 length。CStr 借出只读指针，默认空对象返回 \"\"。operator[] 返回字符引用，允许修改正文，不能写入内嵌零。",
      formulas: [
        {expr: "0 ≤ p < length", purpose: "判断下标能否读写。", symbols: "p 是下标，length 是字符数。",
          why: "正文从 0 开始，最后一格是 length−1。即使有终止格也不能当正文改写。", example: "data 可访问 0 到 3，空串连 0 都不可访问。"}
      ]
    },
    walkthrough: [
      "data 赋成 code 时先比较对象地址。不同则为 code 备好 C，复制 4 字节正文和一个零字节。",
      "释放左侧旧数组 A，提交 C 和长度 4。右侧仍持有 B，返回 *this 支持连续赋值。",
      "改选自赋值，两个地址相同，直接返回。若照第 44 页先删后读又漏掉判断，就会读已释放的空间。"
    ],
    codeGuide: {vars: [["&s / this","右侧与左侧对象地址"],["copy","提交前的独立缓冲区"],["p","正文下标"]],
      decisions: "本例先申请再释放，分配失败时旧值仍在。第 46 页直接索引，这里用异常拒绝越界。"},
    summary: {
      core: "赋值处理已有资源，下标访问只操作有效字符。",
      relation: "赋值比拷贝构造多出旧资源处置。",
      whenToUse: "让目标对象独立保存源值。",
      whenNot: "替换数组后不能沿用原来的借用指针或引用。",
      pitfalls: "返回 *this 保留左侧对象身份。",
      examFocus: "判断自赋值分支和最后一个合法下标。",
      realWorld: "更新缓存字符串时保留分配失败前的旧内容。"
    }
  },String.raw`
int String::GetLength() const {
  return length; // @length
}

bool String::IsEmpty() const {
  return length == 0; // @empty
}

String &String::operator=(const String &s) {
  // 自赋值保留原数组，普通赋值先备好副本。
  if (&s != this) { // @guard
    char *copy = new char[s.length + 1]; // @allocate
    std::memcpy(copy, s.CStr(), s.length + 1); // @copy
    delete []sVal; // @release
    sVal = copy; // @commit
    length = s.length; // @commit
  }
  return *this; // @result
}

const char *String::CStr() const {
  // 默认空串也必须能交给 strlen。
  return sVal ? sVal : ""; // @cstr
}

char &String::operator[](int p) {
  if (p < 0 || p >= length) throw std::out_of_range("String index"); // @bounds
  return sVal[p]; // @access
}
`,[ascii('s','当前串','data'),ascii('b','右侧串','code'),int('p','下标',0,0,35),pick('op','操作','assign',{
    assign:'普通赋值 s1 = s2',self:'自赋值 s = s',length:'GetLength 与 IsEmpty',cstr:'CStr',access:'下标 [] 读写'
  })],({s,b,p,op})=>{
    const t=trace();
    const show=(mark,note,value=s,address='A',active=value.length,...extra)=>t(mark,note,
      facts('当前对象',['sVal',address],['length',value.length]),
      row('字符与终止符',[...value,'\\0'],active),...extra);
    if(op==='assign'){
      const source=row('右侧堆数组 B',[...b,'\\0'],b.length);
      show('guard','两个对象地址不同。A、B、C 都是堆地址示意。',s,'A',s.length,source);
      show('allocate','先为副本分配堆数组 C。',s,'A',s.length,row('新堆数组 C',Array(b.length+1).fill(null)));
      show('copy','从 B 复制正文和终止符。',s,'A',s.length,row('新堆数组 C',[...b,'\\0'],b.length));
      t('release','释放旧数组 A，下一步将把新地址写入对象。',facts('堆块',['A','已释放']),row('新堆数组 C',[...b,'\\0']));
      show('commit','将 sVal 改为 C，更新 length，右侧对象仍指向 B。',b,'C',b.length,source);
      show('result','返回左侧对象的引用。',b,'C');
    }else if(op==='self'){
      show('guard','&s 等于 this，跳过分配、复制与释放。');
      show('result','返回自身引用，sVal 依旧指向 A。');
    }else if(op==='length'){
      show('length','length = '+s.length+'，高亮的终止符另外占一字节。');
      show('empty','IsEmpty() 返回 '+(s.length===0)+'。');
    }else if(op==='cstr'){
      show('cstr','对象已有缓冲区，CStr() 返回 sVal。');
      t('cstr','再看默认对象：sVal 为 nullptr，CStr() 改从空串字面量取地址。',
        facts('默认对象',['sVal','nullptr'],['length',0]),row('空串字面量',['\\0'],0));
    }else if(p>=s.length){
      show('bounds','下标 '+p+' 超出正文范围，抛出 out_of_range，阻止访问。');
    }else{
      show('access','读取下标 '+p+'，得到字符 '+JSON.stringify(s[p])+'。',s,'A',p);
      const replacement=s[p]==='X'?'Y':'X';
      show('access','对返回的引用写入 '+replacement+'，原数组的这一格随即改变。',s.slice(0,p)+replacement+s.slice(p+1),'A',p);
    }
    return t.frames;
  },'',{exercises: [
    {"prompt":"s=s 命中自赋值保护后，原来的堆数组怎样处理？","options":[{"id":"free","label":"先释放再复制","why":"右侧也是同一对象，释放会使复制来源失效。"},{"id":"keep","label":"保持原样并返回自身引用","correct":true,"why":"&s 与 this 相同，分配和释放都跳过。"}]}
  ]}),{ subgroup: 'String 串类定义与全套实现' });


  const strclassCopySub=Object.assign(L('strclass-copy-sub',strings,'4. 串输出、复制与取子串：Write / Copy / Copyn / SubString','47、50–52、57–58',{
    diagram: 'string-slice-storage',
    caption: '沿图中的连续格数正文，临时数组还要给终止符多留一格。',
    problem: "从 structure 的下标 4 取五个字符，最后一个下标是多少？",
    points: ["跳过 s、t、r、u，依次读下标 4 到 8 的 c、t、u、r、e，得到 cture。下标 9 是停止位置。",
      "长度为 n 时最后读取 p+n−1。临时数组还需给终止符留一格；结果有自己的副本，临时数组随后可以释放。"],
    detailTitle: "比较复制前缀和截取中段",
    intuition: {mapping: [["整份抄写","Copy"],["从头最多抄 n 格","Copyn"],["从 p 起精确抄 n 格","SubString"]],
      boundary: "Write 只输出内容并换行。Copy 与 Copyn 改目标，SubString 返回新对象。第 47 页的三参数 Copy 在第 52 页称为 Copyn。"},
    formal: {
      paragraphs: "整串复制复用深拷贝赋值。前缀允许缩短，截取要求精确长度。两种局部复制都将正文写入临时数组，再补零、构造独立结果、释放临时数组。",
      formulas: [
        {expr: "count = min(max(n,0),L)", purpose: "确定前缀实际要复制多少格。", symbols: "L 是源长，n 是请求数。",
          why: "负数按 0 处理，最多读完整个源串。", example: "structure 长 9，Copyn 请求 10 得 9 格。"},
        {expr: "0 ≤ p ≤ L，0 ≤ n ≤ L−p", purpose: "验证半开区间 [p,p+n)。", symbols: "p 是起点，n 是精确长度。",
          why: "最后读取的是 p+n−1，右端可等于 L。先检查 p，再做减法。", example: "L=9，p=4，n=5 合法，n=6 则返回空串。"}
      ]
    },
    walkthrough: [
      "structure 前四格为 stru，跳过后从 c 开始。",
      "依次把源下标 4 至 8 的 cture 写入临时数组 0 至 4，最后在 5 封尾。",
      "用临时串构造结果。释放临时数组后，结果对象仍拥有 cture。"
    ],
    codeGuide: {vars: [["cs1 / cs","前缀或子串临时数组"],["p+i","目标第 i 格对应的源下标"]],
      decisions: "第 52 页要按 count 复制，直接用更大的 n 调 strncpy 可能补零越界，还须释放临时数组。第 57 页改用 GetLength() 并允许取到串尾；这里也接受在末端取 0 格。"},
    summary: {
      core: "先定取长，再复制、封尾、构造和释放。",
      relation: "与基础截取共用半开区间。",
      whenToUse: "需要脱离原串保存片段。",
      whenNot: "若需区分越界和合法空结果，应额外返回状态。",
      pitfalls: "截取长度不包含终止符。",
      examFocus: "辨析前缀截短和子串越界。",
      realWorld: "按固定起点提取字段。"
    }
  },String.raw`
void Write(const String &str) {
  std::cout << str.CStr() << '\n'; // @write
}

void Copy(String &s1, const String &s2) {
  s1 = s2; // 复用赋值的深拷贝与自赋值保护 // @copyAll
}

void Copyn(String &s1, const String &s2, int n) {
  // 按实际可取长度分配和复制，避免额外补零越界。
  const int count = std::min(std::max(n, 0), s2.GetLength()); // @clamp
  char *cs1 = new char[count + 1]; // @prefixAlloc
  for (int i = 0; i < count; ++i) cs1[i] = s2.CStr()[i]; // @prefixCopy
  cs1[count] = '\0'; // @prefixSeal
  s1 = String(cs1); // @prefixCommit
  delete []cs1; // @prefixFree
}

String SubString(const String &s, int p, int n) {
  const int len = s.GetLength();
  if (!(0 <= p && n >= 0 && p <= len && n <= len - p)) return String(); // @sliceGuard
  char *cs = new char[n + 1]; // @sliceAlloc
  for (int i = 0; i < n; ++i) cs[i] = s.CStr()[p + i]; // @sliceCopy
  cs[n] = '\0'; // @sliceSeal
  String result(cs); // 先让结果拥有独立副本，再释放 cs // @sliceCommit
  delete []cs; // @sliceFree
  return result;
}
`,[ascii('s','原串','structure'),int('p','起点 p',4,-1000,1000),int('n','长度 n',5,-1000,1000),
    pick('op','操作','substring',{write:'Write',copy:'Copy',copyn:'Copyn',substring:'SubString'})],({s,p,n,op})=>{
    const t=trace();
    const source=active=>row('原串',[...s,'\\0'],active);
    const result=value=>row('结果串',[...value,'\\0'],value.length);
    if(op==='write'){
      t('write','从 CStr() 读到终止符，输出正文后换行。',source(s.length),facts('输出',['正文',JSON.stringify(s)],['换行','\\n']));
    }else if(op==='copy'){
      t('copyAll','进入深拷贝赋值，先分配目标缓冲区；旧数组仍由目标对象持有。',source(),
        row('目标缓冲区',Array(s.length+1).fill(null)));
      t('copyAll','memcpy 把正文和终止符一起复制到目标缓冲区。',source(),
        row('目标缓冲区',[...s,'\\0'],s.length));
      t('copyAll','赋值释放旧数组并提交新地址，新数组由目标对象接管。',result(s));
    }else{
      const prefix=op==='copyn';
      if(!prefix && (p<0 || n<0 || p>s.length || n>s.length-p)){
        t('sliceGuard','范围越界，直接返回空串。',source(),result(''));
        return t.frames;
      }
      const start=prefix?0:p;
      const count=prefix?Math.min(Math.max(n,0),s.length):n;
      const mark=prefix?'prefix':'slice';
      const buffer=Array(count+1).fill(null);
      t(prefix?'clamp':'sliceGuard','检查取串范围，实际取 '+count+' 个字符。',source(),
        facts('取串范围',['起点',start],['右端（不含）',start+count]));
      t(mark+'Alloc','分配 '+buffer.length+' 字节，尾部预留一格。',source(),row('临时缓冲区',buffer));
      for(let i=0;i<count;i++){
        buffer[i]=s[start+i];
        t(mark+'Copy','复制原串下标 '+(start+i)+' 的字符。',source(start+i),row('临时缓冲区',buffer,i));
      }
      buffer[count]='\\0';
      t(mark+'Seal','写入终止符。',row('临时缓冲区',buffer,count));
      const value=s.slice(start,start+count);
      t(mark+'Commit',prefix?'将临时 C 串提交给目标对象。':'用临时 C 串构造返回对象。',row('临时缓冲区',buffer),result(value));
      t(mark+'Free','delete[] 归还临时数组，结果对象保有自己的副本。',result(value));
    }
    return t.frames;
  },'',{exercises: [
    {"type":"input","prompt":"SubString(\"English\", 3, 4) 得到什么？","answer":"lish","derive":"下标 3 至 6 是 l、i、s、h，右端恰为 7。"}
  ]}),{ subgroup: 'String 串类定义与全套实现' });

  const strclassInsertDelete=Object.assign(L('strclass-insert-delete',strings,'5. 插入与删除子串：Insert / Delete','47、53–56',{
    diagram: 'seqlist-status-guard',
    caption: '借顺序表的状态检查图看出入口。合法位置继续复制，越界直接返回状态。',
    problem: "It is car 缺一个 a，怎样插入才不会把 car 连在一起？",
    points: ["先复制前六个字符，包含 is 后的空格。接着写 a 和一个空格，最后接回从下标 6 开始的 car，得到 It is a car。",
      "插入把后缀整体后移两格。删除则跳过指定区间，让前后两段直接相接。两种操作都要重新补上终止符。"],
    detailTitle: "按三个区间检查新数组",
    intuition: {mapping: [["切口前的正文","原串 [0,p)"],["填入或跳过的内容","s2 或原串 [p,p+n)"],["保留的末段","从 p 或 p+n 开始"]],
      boundary: "插入选择间隙，允许 p 等于串长。删除只能跳过实际存在的正文。越界返回 RANGE_ERROR，主串保持不变。"},
    formal: {
      paragraphs: "先检查范围，算新长度，申请临时数组，按顺序填入各段并封尾。提交时 operator= 先复制新内容再释放旧 sVal。临时数组和旧数组分别释放。",
      formulas: [
        {expr: "插入 L′=L+m，旧下标 i≥p 移到 i+m", purpose: "给中间的 m 格腾位置。", symbols: "L 是主串长度，m 是插入串长度。",
          why: "前段 p 格，中段 m 格，后段 L−p 格，相加得 L+m。", example: "L=9，p=6，m=2，c 从 6 移到 8，新数组需 12 字节。"},
        {expr: "删除 L′=L−n，旧下标 i≥p+n 移到 i−n", purpose: "让两侧正文紧接。", symbols: "n 是删除长度，须满足 0≤n≤L−p。",
          why: "前段 p 格加后段 L−p−n 格，跳过的字符不写入。", example: "从 It is a car 的 6 删 2 格，c 回到 6，新数组需 10 字节。"}
      ]
    },
    walkthrough: [
      "先抄 It is 和紧随其后的空格，共 6 格。原数组仍可读。",
      "写入 a 和空格，再把 car 放到下标 8 至 10，最后在 11 写零。",
      "赋值提交后才能归还临时数组。切换删除，若从原样本的 6 删 3 格，后段为空，仍须封尾。"
    ],
    codeGuide: {vars: [["cs","分段写入的临时缓冲区"],["len1 / len2","两串原长"],["p / n","编辑起点与删除长度"]],
      decisions: "第 53、55 页的严格小于会拒绝尾插和删到末尾，这里放宽到右端可等于串长。补上第 54 页提交后的 delete[]，避免临时数组泄漏。"},
    summary: {
      core: "新数组写完再替换，时间与新旧串处理的字符数成正比。",
      relation: "分段方法来自顺序表，提交复用深拷贝赋值。",
      whenToUse: "原数组仍是复制来源时可安全重建。",
      whenNot: "频繁局部编辑长文本会反复分配和复制。",
      pitfalls: "先释放旧 sVal 会失去后段来源。",
      examFocus: "核算新长度、后段起点与终止位置。",
      realWorld: "在文本指定位置插入字段。"
    }
  },String.raw`
Status Insert(String &s1, const String &s2, int p) {
  const int len1 = s1.GetLength(), len2 = s2.GetLength();
  if (p < 0 || p > len1) return RANGE_ERROR; // @insertGuard
  const int newLen = len1 + len2; // 插入保留全部原字符
  char *cs = new char[newLen + 1]; // @insertAlloc
  for (int i = 0; i < p; ++i) cs[i] = s1.CStr()[i]; // @insertFront
  for (int i = 0; i < len2; ++i) cs[p + i] = s2.CStr()[i]; // @insertMiddle
  for (int i = p; i < len1; ++i) cs[i + len2] = s1.CStr()[i]; // @insertBack
  cs[newLen] = '\0'; // @insertSeal
  s1 = String(cs); // 赋值内部复制成功后才释放旧 sVal // @insertCommit
  delete []cs; // @insertFree
  return SUCCESS;
}

Status Delete(String &s, int p, int n) {
  const int len = s.GetLength();
  if (!(0 <= p && n >= 0 && p <= len && n <= len - p)) return RANGE_ERROR; // @deleteGuard
  const int newLen = len - n; // 跳过中段，后段左移 n 格
  char *cs = new char[newLen + 1]; // @deleteAlloc
  for (int i = 0; i < p; ++i) cs[i] = s.CStr()[i]; // @deleteFront
  for (int i = p + n; i < len; ++i) cs[i - n] = s.CStr()[i]; // @deleteMiddle,deleteBack
  cs[newLen] = '\0'; // @deleteSeal
  s = String(cs); // @deleteCommit
  delete []cs; // @deleteFree
  return SUCCESS;
}
`,[ascii('s1','主串 s1','It is car'),ascii('s2','待插串 s2','a '),int('p','位置 p',6,-1000,1000),
    int('n','删长 n',3,-1000,1000),pick('op','操作','insert',{insert:'Insert',delete:'Delete'})],({s1,s2,p,n,op})=>{
    const t=trace();
    const insert=op==='insert';
    const source=row('原主串',[...s1,'\\0']);
    if(p<0 || p>s1.length || (!insert && (n<0 || n>s1.length-p))){
      t(op+'Guard','范围越界，原主串保留。',source,facts('返回状态',['状态','RANGE_ERROR']));
      return t.frames;
    }
    const front=s1.slice(0,p), middle=insert?s2:'', back=s1.slice(insert?p:p+n);
    const value=front+middle+back;
    const buffer=Array(value.length+1).fill(null);
    const show=(step,note,active=[],...panels)=>t(op+step,note,source,row('临时缓冲区',buffer,active),...panels);
    const move=(step,note,part,offset,...panels)=>{
      const active=[...part].map((char,i)=>{
        buffer[offset+i]=char;
        return offset+i;
      });
      show(step,note,active,...panels);
    };
    t(op+'Guard','位置合法。先算新串长度，再给终止符留空间。',source,
      facts('编辑参数',['原长',s1.length],[insert?'插入长度':'删除长度',insert?s2.length:n]));
    t.ask({type:'input',prompt:'临时数组连同终止符共需多少字节？',answer:String(buffer.length),
      derive:s1.length+(insert?' + '+s2.length:' − '+n)+' + 1 = '+buffer.length+'，最后一格专供终止符。'});
    show('Alloc','位置合法，分配 '+buffer.length+' 字节。');
    move('Front','复制前段，共 '+front.length+' 个字符。',front,0);
    if(insert){
      move('Middle','写入待插串，共 '+middle.length+' 个字符。',middle,p,row('待插串',[...s2,'\\0']));
    }else{
      show('Middle','后段从下标 '+(p+n)+' 开始，中间 '+n+' 个字符直接跳过。',[],
        row('跳过的字符',[...s1.slice(p,p+n)]));
    }
    move('Back','接上后段，共 '+back.length+' 个字符。',back,p+middle.length);
    buffer[value.length]='\\0';
    show('Seal','在新正文之后写入终止符。',value.length);
    const result=row('提交后的主串',[...value,'\\0']);
    t(op+'Commit','赋值先复制新内容，再释放旧 sVal 并更新主串。临时数组仍待释放。',row('临时缓冲区',buffer),result);
    t(op+'Free','delete[] 归还临时数组，返回 SUCCESS。',result,facts('返回状态',['状态','SUCCESS']));
    return t.frames;
  },'',{exercises: [
    {"prompt":"对 \"data\" 执行 Delete(s,2,2)，本实现返回什么？","options":[{"id":"bad","label":"RANGE_ERROR","why":"2+2 是不读取的右端，可以等于长度。"},{"id":"ok","label":"SUCCESS，留下 da","correct":true,"why":"跳过下标 2、3，后段为空，新串在下标 2 封尾。"}]}
  ]}),{ subgroup: 'String 串类定义与全套实现' });

  const strclassOps=Object.assign(L('strclass-ops',strings,'6. 连接与关系运算符重载：operator+ / == / < / > / <= / >= / !=','48–49、59–60',{
    diagram: 'string-slice-storage',
    caption: '借连续字符格看连接后的布局，也可以沿同一排下标逐格比较。',
    problem: "data 接上 date，为什么中间不能留下零字节？",
    points: ["第一段占下标 0 到 3。第二段从下标 4 开始，覆盖原结束标记，在下标 8 写新的标记，读出 datadate。",
      "若改为比较，两串前三个字符相同，第一处差异是 a 和 e。按本例字节次序，data 小于 date。"],
    detailTitle: "连接和比较各读到哪里",
    intuition: {mapping: [["相接的两段文字","operator+ 产生新串"],["词典首处差异","strcmp 返回值的符号"]],
      boundary: "关系运算比较内容。演示只含可打印 ASCII，按无符号字节次序比较，不涉及自然语言排序。"},
    formal: {
      paragraphs: "第 48–49 页声明加法及六种关系运算。第 59 页先 strcpy 再 strcat，第 60 页用 strcmp 判等。其余关系同样由比较结果与 0 的关系给出。",
      formulas: [
        {expr: "连接容量 = L₁ + L₂ + 1", purpose: "把两段正文放入一个 C 串。", symbols: "L₁、L₂ 都不包含各自的零字节。",
          why: "strcat 从左串原终止格开始覆盖，最终只保留一个结束标记。", example: "data 和 date 各长 4，临时数组需 9 字节。"},
        {expr: "sign = sign(x−y)", purpose: "确定字典序。", symbols: "x、y 是首对不同的无符号字节，同时结束时取 0、0。",
          why: "之前各格全相同。短串先遇到的零小于任何正文字符，同时遇零则相等。", example: "data 与 date 在下标 3 比 97 和 101，故左串小。"}
      ],
      table: {"headers":["strcmp 符号","为真的关系"],"rows":[["负","<、<=、!="],["零","==、<=、>="],["正",">、>=、!="]]}
    },
    walkthrough: [
      "先抄 data 和零字节，再从下标 4 接上 date，最后在下标 8 写零。",
      "构造 datadate 的独立副本再释放临时数组，两个操作数不变。",
      "切换比较，略过相同的 dat，首差决定小于成立。再比较 data 与 database，左边先结束。"
    ],
    codeGuide: {vars: [["cs","连接用的可写临时数组"],["s1.CStr() / s2.CStr()","只读的两个操作数"]],
      decisions: "连接返回对象值，避免返回已释放的 cs。关系运算分别调用 strcmp，只检查符号，无须假定具体差值。"},
    summary: {
      core: "加法产生新串，六种关系遵循同一字典序。",
      relation: "复用 C 串库与转换构造。",
      whenToUse: "按字节排序标识符。",
      whenNot: "不能直接用于汉字拼音排序。",
      pitfalls: "strcmp 的正值未必等于 1。",
      examFocus: "同时考首差、前缀和完全相等。",
      realWorld: "按标识符排序并识别重复项。"
    }
  },String.raw`
String operator+(const String &s1, const String &s2) {
  const int len1 = s1.GetLength(), len2 = s2.GetLength();
  char *cs = new char[len1 + len2 + 1]; // @alloc
  std::strcpy(cs, s1.CStr()); // @left
  // 覆盖左串的终止符，只在拼接结果末尾留一个零字节。
  std::strcat(cs, s2.CStr()); // @right
  String result(cs); // @commit
  delete []cs; // @release
  return result;
}

// 比较字节内容，只依赖返回值与零的关系。
bool operator==(const String &s1, const String &s2) {
  return std::strcmp(s1.CStr(), s2.CStr()) == 0; // @compare,relations
}

bool operator<(const String &s1, const String &s2) {
  return std::strcmp(s1.CStr(), s2.CStr()) < 0; // @relations
}

bool operator>(const String &s1, const String &s2) {
  return std::strcmp(s1.CStr(), s2.CStr()) > 0; // @relations
}

bool operator<=(const String &s1, const String &s2) {
  return std::strcmp(s1.CStr(), s2.CStr()) <= 0; // @relations
}

bool operator>=(const String &s1, const String &s2) {
  return std::strcmp(s1.CStr(), s2.CStr()) >= 0; // @relations
}

bool operator!=(const String &s1, const String &s2) {
  return std::strcmp(s1.CStr(), s2.CStr()) != 0; // @relations
}
`,[ascii('s1','左串 s1','data'),ascii('s2','右串 s2','date'),
    pick('op','操作','concat',{concat:'s1 + s2 连接',compare:'关系比较'})],({s1,s2,op})=>{
    const t=trace();
    const sources=i=>[row('左串 s1',[...s1,'\\0'],i),row('右串 s2',[...s2,'\\0'],i)];
    if(op==='concat'){
      const value=s1+s2;
      const buffer=Array(value.length+1).fill(null);
      t('alloc','分配 '+buffer.length+' 字节。',...sources(),row('临时缓冲区',buffer));
      buffer.splice(0,s1.length+1,...s1,'\\0');
      t('left','strcpy 连同左串终止符一起复制。',...sources(),row('临时缓冲区',buffer,s1.length));
      buffer.splice(s1.length,s2.length+1,...s2,'\\0');
      t('right','strcat 从左串终止符处接上右串，并写入新的终止符。',...sources(),row('临时缓冲区',buffer,value.length));
      const result=row('结果串',[...value,'\\0']);
      t('commit','构造结果对象，复制临时缓冲区中的 C 串。',row('临时缓冲区',buffer),result);
      t('release','归还临时数组，结果对象持有自己的堆数组。',result);
    }else{
      let sign=0;
      for(let i=0;i<=Math.min(s1.length,s2.length);i++){
        const a=i<s1.length?s1.charCodeAt(i):0;
        const b=i<s2.length?s2.charCodeAt(i):0;
        sign=Math.sign(a-b);
        t('compare',sign!==0?'第一对不同字节决定 strcmp 的符号。':a===0?'两边同时到达终止符。':'字节相同，继续比较下一格。',
          ...sources(i),facts('ASCII 码',['左字节',a],['右字节',b]));
        if(sign!==0) break;
      }
      t('relations','将同一个比较结果分别与 0 比较。',facts('strcmp',['符号',sign<0?'负':sign>0?'正':'零']),
        table('关系运算结果',['表达式','结果'],[
          ['s1 == s2',sign===0],['s1 < s2',sign<0],['s1 > s2',sign>0],
          ['s1 <= s2',sign<=0],['s1 >= s2',sign>=0],['s1 != s2',sign!==0]
        ]));
    }
    return t.frames;
  },'',{exercises: [
    {"prompt":"比较 \"car\" 和 \"carpet\"，哪个表达式为真？","options":[{"id":"eq","label":"car == carpet","why":"共同前缀相等，但长度不同。"},{"id":"lt","label":"car < carpet","correct":true,"why":"下标 3 比较零字节和 p，0 小于 112。"},{"id":"gt","label":"car > carpet","why":"较短的左串先遇到零。"}]}
  ]}),{ subgroup: 'String 串类定义与全套实现' });


  function bfScan(s,p,start,t) {
    let i=start,j=0,comparisons=0,rewinds=0;
    const show=(mark,note,mismatch=false)=>{
      if(!t) return;
      const offset=i-j;
      const cols=Math.max(s.length, offset+p.length);
      const sCells=Array.from({length:cols},(_,idx)=>{
        if(idx>=s.length) return null;
        if(idx>=offset && idx<i) return {value:s[idx],tone:'ok'};
        if(idx===i && mark!=='done') return {value:s[idx],active:!mismatch,tone:mismatch?'bad':'',sub:mismatch?'失配 i='+i:'i='+i};
        return {value:s[idx]};
      });
      const pCells=Array.from({length:cols},(_,idx)=>{
        if(idx<offset || idx>=offset+p.length) return null;
        const pj=idx-offset;
        if(idx<i) return {value:p[pj],tone:'ok',sub:'匹配'};
        if(idx===i && mark!=='done') return {value:p[pj],active:!mismatch,tone:mismatch?'bad':'',sub:mismatch?'失配 j='+pj:'j='+pj};
        return {value:p[pj],sub:'j='+pj};
      });
      t(mark,note,
        D.align('主串与模式串同步对齐（BF 逐起点尝试）',[
          {label:'主串 S',cells:sCells},
          {label:'模式 P',cells:pCells}
        ],{note:mismatch?'失配后模式只右移一格，主串 i 需要退回新起点重新比较。':''}),
        facts('', ['i',i],['j',j],['本趟起点',offset],['字符比较',comparisons],['主串回退',rewinds]));
    };
    show('start','只试剩余长度足够的起点。');
    while(i<s.length && j<p.length && p.length-j<=s.length-i){
      comparisons++;
      if(s[i]===p[j]){
        show('match','S['+i+'] 与 P['+j+'] 相等，两指针各进一格。');
        i++; j++;
      }else{
        show('compare','失配！下一起点为 '+i+' − '+j+' + 1 = '+(i-j+1)+'。',true);
        const old=i;
        i=i-j+1; j=0;
        if(i<old) rewinds++;
        show('reset','i 从 '+old+' 退到 '+i+'，j 归零。'+(i<old?'主串回退一次，刚比过的字符会被重复读取。':'主串没有后退。'));
      }
    }
    show('done',j===p.length?'首个匹配下标 '+(i-j)+'。':'余下长度不足，返回 −1。');
    return {comparisons,rewinds};
  }

  const bf=L('brute-force',strings,'朴素模式匹配 BF','61–68',{
    diagram: 'bf-vs-kmp-ruler',
    caption: '先追图中上半部的红箭头，看看 `i` 怎样从失配格退回到本趟起点的下一格。',
    problem: "在 AAAAAB 中找 AAAB，前三个 A 都对了，遇到第四个 A 怎么办？",
    points: ["此时 i=3、j=3，模式要 B 却读到 A。旧起点为 3−3=0，下一次从起点 1 重试，模式下标重置为 0。",
      "起点 1 仍失败，起点 2 才匹配 AAAB。每次只排除一个起点，所以朴素匹配会反复读取同一段字符。"],
    detailTitle: "追踪主串回退和剩余长度",
    intuition: {mapping: [["滑尺左端","本趟起点 i−j"],["读到的两格","S[i] 和 P[j]"],["已对齐格数","j"]],
      boundary: "失配只排除了一个起点。两个可能的匹配区间可以重叠。"},
    formal: {
      paragraphs: "从 start 起依次验证所有放得下模式的起点，首个成功就返回下标。空模式返回 start，无解返回 −1。",
      formulas: [
        {expr: "i = i − j + 1，随后 j = 0", purpose: "移动到下一个候选。", symbols: "i 是失配下标，j 是此前成功的格数。",
          why: "先减去走过的 j 格还原起点，再右移一格，最后清零模式下标。", example: "i=3、j=3 时新 i=1。j=1 时 i 不动，j=0 时 i 前进。"},
        {expr: "最多 (m−n+1)·n 次比较（start=0，m≥n）", purpose: "估计重复工作量。", symbols: "m 为主串长，n 为模式长。",
          why: "从 0 到 m−n 共 m−n+1 趟，每趟至多比 n 格。", example: "AAAAAB 找 AAAB，三趟都比四格，共 12 次。"}
      ]
    },
    walkthrough: [
      "课件 ZWWZWZ 找 ZWZ。对上 ZW 后 W 与 Z 不同，i 从 2 退到 1，最后起点为 3。",
      "换成 AAAAAB。起点 0 和 1 都在第四格失败，i 分别从 3 退到 1、从 4 退到 2。",
      "起点 2 命中。刚核对过的 AAA 里有两个 A 可沿用，下一节用 next 保存这个信息。"
    ],
    codeGuide: {vars: [["i / j","当前主串 / 模式下标"],["start","最早允许的起点"]],
      decisions: "用旧 j 换起点。只在新 i 严格变小时统计一次回退。最坏时间 O(m·n)，辅助空间 O(1)。"},
    summary: {
      core: "逐个起点从头核对。",
      relation: "KMP 利用已匹配段避免主串回退。",
      whenToUse: "短模式临时查找。",
      whenNot: "长串且前缀高度重复。",
      pitfalls: "先清零 j 会跳过候选。",
      examFocus: "区分失配次数与 i 真正减小的次数。",
      realWorld: "核验其他搜索算法返回的首个下标。"
    }
  },String.raw`
int bf(const string& s,const string& p,int start) {
  int i=start,j=0; // @start
  // 若当前起点已放不下，后面的也放不下。
  while(i<int(s.size()) && j<int(p.size()) &&
        int(p.size())-j<=int(s.size())-i) { // @compare
    if(s[i]==p[j]) { ++i; ++j; } // @match
    else { i=i-j+1; j=0; } // @reset
  }
  return j==int(p.size())?i-j:-1; // @done
}
`,[ascii('s','主串','ABACABAB'),ascii('p','模式','ABAB',22),int('start','起点',0,0,36)],({s,p,start})=>{
    check(start<=s.length,'起点不能大于主串长度。');
    const t=trace();
    bfScan(s,p,start,t);
    return t.frames;
  },'默认与下一节 KMP 使用同一组串 ABACABAB / ABAB，便于直接对照主串回退次数。', {
    presets: [
      {label: '与 KMP 同串对照（ABACABAB / ABAB）', values: {s: 'ABACABAB', p: 'ABAB', start: 0}, step: 4},
      {label: '最坏重复串（AAAAAB / AAAB）', values: {s: 'AAAAAB', p: 'AAAB', start: 0}, step: 4},
      {label: '课件例子（ZWWZWZ / ZWZ）', values: {s: 'ZWWZWZ', p: 'ZWZ', start: 0}, step: 3}
    ],
    exercises: [
    {"type":"input","prompt":"AAAAA 找 AAB，所有起点试完共比较几次？","answer":"9","derive":"起点 0、1、2 各比较三次，最后一格都失败。"}
  ]});

  const wildcard=L('wildcards',strings,'通配符 ? 与 * 的匹配','89–90',{
    diagram: 'wildcard-dp-grid',
    caption: '沿棋盘先看 `?` 的斜箭头，再看 `*` 的两种箭头怎样消耗字符。',
    problem: "在 xxA7CxyzDzz 里找 A?C*D，两个通配符各吃掉几个字符？",
    points: ["从下标 2 的 A 开始，问号匹配 7，C 直接对应。星号吸收 xyz 后，最后的 D 对上，返回起点 2。",
      "星号既能跳过不取字符，也能多取一个并继续留在星号处。表格要同时考虑两条路，保留可行的最早起点。"],
    detailTitle: "逐格比较星号的两种走法",
    intuition: {mapping: [["斜走","普通字符或 ? 吃一格"],["向右","星号取空"],["向下","星号多吃一格"]],
      boundary: "查找最早匹配子串，前后可有其他字符。? 恰好取一个，* 可取零个或更多。"},
    formal: {
      paragraphs: "固定起点手推时用 i、j 扫两串。遇 * 记 star=j、end=i，先令 j 前进。后续失配就令 i=++end、j=star+1，从最近星号后重试。无星号可扩展时再换起点。图和代码用状态表合并这些选择。",
      formulas: [
        {expr: "d[i][0]=i；星号格取 min可达(d[i][j−1], d[i−1][j])", purpose: "保留同一状态的最早起点。", symbols: "i、j 是已用字符数，−1 为不可达。",
          why: "左格跳过星号，上格多吃一字。后续选择只依赖两条边界，可舍弃较晚起点。", example: "主串为空时只有左格可用，连续星号都能取空。"}
      ]
    },
    walkthrough: [
      "xxA7CxyzDzz 从 2 开始，? 消耗 7，读完 C 后 i=5。",
      "先令 * 取空，D 对 x 失败。依次把 end 扩到 6、7、8，直到 D 对 D。",
      "读完 D 后到边界 9。最后一列最小可达起点为 2。"
    ],
    codeGuide: {vars: [["d[i][j]","主串前 i 格末尾匹配模式前 j 格的最早起点"],["best","末列最小可达值"]],
      decisions: "普通字符相等或遇 ? 时取左上格，先检查 i>0。时间与空间均为 O((m+1)(n+1))。"},
    summary: {
      core: "问号定长，星号变长。",
      relation: "回溯的两种选择对应两条入边。",
      whenToUse: "短模式检索。",
      whenNot: "长文本需控制表空间。",
      pitfalls: "−1 不参与普通取最小值。",
      examFocus: "先判空串，再判星号能否扩展。",
      realWorld: "按文件名片段筛选。"
    }
  },String.raw`
int wildcardFind(const string& s,const string& p) {
  const int m=s.size(),n=p.size();
  vector<vector<int>> d(m+1,vector<int>(n+1,-1)); // @start
  for(int i=0;i<=m;++i) {
    d[i][0]=i;
    for(int j=1;j<=n;++j) {
      char c=p[j-1];
      if(c=='*') {
        // 左边让星号取空，上方让它再吃一格，排除不可达项。
        int a=d[i][j-1],b=i?d[i-1][j]:-1;
        d[i][j]=a<0?b:b<0?a:min(a,b); // @star
      } else if(i&&(c=='?'||c==s[i-1])) d[i][j]=d[i-1][j-1]; // @char
    }
  }
  int best=-1;
  for(int i=0;i<=m;++i)
    if(d[i][n]>=0 && (best<0||d[i][n]<best))best=d[i][n];
  return best; // @done
}
`,[ascii('s','主串','xxA7CxyzDzz',19),ascii('p','通配模式','A?C*D',12)],({s,p})=>{
    const t=trace(),a=Array.from({length:s.length+1},()=>Array(p.length+1).fill(-1));
    function show(mark,note,i){
      t(mark,note,table('最早匹配起点（−1 表示不可达）',['i / j','空模式',...p.split('').map((c,j)=>c+'['+j+']')],a.map((r,k)=>[k?(''+k+' / '+s[k-1]):'0 / 空',...r]),i));
    }
    show('start','创建状态表。每个 i 都可开始匹配空前缀。');
    for(let i=0;i<=s.length;i++){
      a[i][0]=i;
      for(let j=1;j<=p.length;j++){
        const c=p[j-1];
        if(c==='*'){
          const left=a[i][j-1],up=i?a[i-1][j]:-1;
          a[i][j]=left<0?up:up<0?left:Math.min(left,up);
          show('star','位置 ('+i+', '+j+') 试空串 '+left+' 与扩展 '+up+'。',i);
        }else if(i&&(c==='?'||c===s[i-1])){
          a[i][j]=a[i-1][j-1];show('char','位置 ('+i+', '+j+') 消费一个字符，取对角状态。',i);
        }
      }
    }
    const ends=a.map(r=>r[p.length]).filter(x=>x>=0);
    show('done',ends.length?'最早匹配起点 '+Math.min(...ends)+'。':'没有匹配，返回 −1。');
    return t.frames;
  },'', {exercises: [
    {"type":"input","prompt":"A?*D 匹配 A7D，星号吃几个字符？","answer":"0","derive":"问号必须取 7，D 留给最后一个字母。"}
  ]});

  const address=L('array-address',arrays,'一维与二维数组的地址计算','110–116',{
    diagram: 'array-tape-flatten',
    caption: '看图中 `(1, 2)` 的格子拉直后怎样先跨过整行四格，再走两格。',
    problem: "3 行 4 列的数组里，a[1][2] 离首地址 1000 多远？",
    points: ["按行放，先跨过一整行 4 项，再跨过 2 项。每项 4 字节，共偏移 24 字节，地址是 1024。",
      "改按列放，先跨过两列共 6 项，再跨过 1 项，地址变成 1028。坐标相同，决定偏移的是存放顺序。"],
    detailTitle: "对照行优先与列优先",
    intuition: {mapping: [["纸带起点","首地址 base"],["跨过格数","线性下标 k"],["一格宽度","L 字节"]],
      boundary: "元素等宽、连续且无填充。以下从 0 编号，m 行 n 列。"},
    formal: {
      paragraphs: "先数元素再换算字节。课件 p 对应 base。若题目从 1 编号，base 指 A[1][1]，把 i、j 各减 1，行列总数不变。",
      formulas: [
        {expr: "LOC(i) = base + i·L", purpose: "定位一维元素。", symbols: "i 是下标。",
          why: "前面有 i 格，每格占 L 字节。", example: "课件每格 3 单元，a[4] 在 p+12。"},
        {expr: "LOC(i,j) = base + (i·n + j)·L", purpose: "按行连续存储。", symbols: "n 是每行列数。",
          why: "跨过 i 整行，再跨本行 j 格。", example: "3×4 的 (1,2) 跳 6 格，1000+6×4=1024。"},
        {expr: "LOC(i,j) = base + (j·m + i)·L", purpose: "按列连续存储。", symbols: "m 是每列行数。",
          why: "跨 j 整列，再向下走 i 格。", example: "同一坐标跳 7 格，1000+7×4=1028。"}
      ]
    },
    walkthrough: [
      "第 2 行第 3 列换算为 (1,2)。先验 0≤i<m、0≤j<n。",
      "行优先时 (1,1) 后是 (1,2)，列优先时是 (2,1)。",
      "本例两种布局的目标地址相差一格，即 4 字节。"
    ],
    codeGuide: {vars: [["rows / cols","m / n"],["size / offset","每项字节数 / 总字节偏移"]],
      decisions: "布局只改变 k。先用长整型计算格数，再乘字节数。"},
    summary: {
      core: "地址等于基址加字节偏移。",
      relation: "二维寻址归结为一维寻址。",
      whenToUse: "连续数组随机访问。",
      whenNot: "各行独立分配的数组。",
      pitfalls: "行优先乘列数，列优先乘行数。",
      examFocus: "明确下界和单位。",
      realWorld: "按存储顺序扫描图像。"
    }
  },String.raw`
long long address(long long base,int size,int rows,int cols,
                  int i,int j,bool rowMajor) { // @start
  // 先数整行或整列，再加行内或列内偏移。
  long long k=rowMajor ? 1LL*i*cols+j : 1LL*j*rows+i; // @linear
  long long offset=1LL*k*size; // @offset
  return base+offset; // @done
}
`,[int('base','基址',1000,0,100000),int('size','每项字节',4,1,64),int('r','行数',3,1,8),int('c','列数',4,1,8),
    int('i','行下标 i',1,0,7),int('j','列下标 j',2,0,7),pick('mode','布局','row',{row:'行主序',col:'列主序'})],({base,size,r,c,i,j,mode})=>{
    check(mode==='row'||mode==='col','请选择行主序或列主序。');
    check(i<r&&j<c,'行或列下标超出矩阵形状。');
    const t=trace(), k=mode==='row'?i*c+j:j*r+i,offset=k*size;
    const matrix=Array.from({length:r},(_,a)=>[a,...Array.from({length:c},(_,b)=>a===i&&b===j?'目标 ('+a+','+b+')':'('+a+','+b+')')]);
    const linearOrder=[];
    if(mode==='row'){for(let a=0;a<r;a++)for(let b=0;b<c;b++)linearOrder.push([a,b]);}
    else{for(let b=0;b<c;b++)for(let a=0;a<r;a++)linearOrder.push([a,b]);}
    const linearStrip=(stepMode)=>{
      const vals=linearOrder.map(([a,b])=>'('+a+','+b+')');
      const tags={}, tones={};
      linearOrder.forEach((_,idx)=>{
        const addrVal=base+idx*size;
        tags[idx]=stepMode==='offset'||stepMode==='done'?'+'+(idx*size)+'B ('+addrVal+')':'k='+idx;
        if(idx<k) tones[idx]='muted';
        else if(idx===k) tones[idx]=stepMode==='done'?'ok':'next';
      });
      return row('按'+(mode==='row'?'行优先':'列优先')+'展开的一维内存地址（灰色=目标前跳过的 '+k+' 格）',vals,k,tags,false,tones);
    };
    const show=(mark,note,...v)=>t(mark,note,
      table('二维逻辑坐标',['行 / 列',...Array.from({length:c},(_,b)=>String(b))],matrix,i,{activeCells:[[i,j+1]]}),
      linearStrip(mark),
      facts('地址计算',...v));
    show('start','确定首地址 base、元素宽度 size 与目标坐标 ('+i+', '+j+')。',['base',base],['size',size+' 字节'],['目标','('+i+', '+j+')']);
    show('linear','按'+(mode==='row'?'行':'列')+'展开，数出目标前面共有 '+k+' 个元素。',['线性下标 k',mode==='row'?i+' × '+c+' + '+j+' = '+k:j+' × '+r+' + '+i+' = '+k]);
    show('offset','每个元素占 '+size+' 字节，总地址偏移 = '+k+' × '+size+' = '+offset+' 字节。',['字节偏移',k+' × '+size+' = '+offset]);
    show('done','基址加上偏移即得目标首地址：'+base+' + '+offset+' = '+(base+offset)+'。',['目标地址',base+' + '+offset+' = '+(base+offset)]);
    const side=(title,index)=>({title,panels:[facts('', ['跳过格数 k',index],['地址',base+index*size])]});
    t.frames.at(-1).panels.push(D.compare('同一坐标 ('+i+','+j+')，两种内存展开对照',side('行优先',i*c+j),side('列优先',j*r+i)));
    return t.frames;
  },'可切换行优先/列优先观察同一坐标的地址偏移差异；将行数设为 1 即为一维数组。', {
    presets: [
      {label: '行优先（3×4 定位 (1,2)）', values: {r: 3, c: 4, i: 1, j: 2, mode: 'row'}, step: 3},
      {label: '列优先（同一坐标 (1,2)）', values: {r: 3, c: 4, i: 1, j: 2, mode: 'col'}, step: 3},
      {label: '退化为一维数组（1×5 定位 3）', values: {r: 1, c: 5, i: 0, j: 3, mode: 'row'}, step: 3}
    ],
    exercises: [
    {"type":"input","prompt":"4 行 5 列按列存储，从 1 编号，首地址 200，每项 2 字节。A[3][4] 的地址是多少？","answer":"228","derive":"换成 (2,3)，跳过 3×4+2=14 格，加 28 字节。"}
  ]});

  const tripleSet=a=>a.flatMap((r,i)=>r.flatMap((v,j)=>v===0?[]:[[i,j,v]]));
  const mxField=(value='0 11 0 4; 0 0 13 0; 2 0 0 6')=>ascii('data','矩阵（各行以 ; 分隔）',value,180);
  const grid=(title,a)=>table(title,['行 / 列',...a[0].map((_,j)=>String(j))],a.map((r,i)=>[i,...r]));
  const triples=(title,a,i)=>table(title,['槽位','row','col','value'],a.map((v,k)=>[k,...(v??['·','·','·'])]),i);
  const sparseTriples=L('sparse-triples',sparse,'三元组压缩与取值','117–123',{
    diagram: 'sparse-fast-transpose',
    caption: '先看左侧矩阵的三颗星，试着把每颗星的行、列和值读成一条记录。',
    problem: "第 1 行第 2 列的 13，在压缩数组里还是第 1 行第 2 列吗？",
    points: ["行列从 0 数。第 0 行的 11 和 4 先占两个槽，接下来把 (1,2,13) 存进槽 2。",
      "三元组依次记录行、列、值。取值要对照前两个字段，不能把压缩后的槽号当成原坐标。"],
    detailTitle: "检查零元素和存储开销",
    intuition: {mapping: [["亮点坐标","row、col"],["亮度","value"],["图幅","rows、cols"]],
      boundary: "合法位置缺项才表示 0，越界应报错。"},
    formal: {
      paragraphs: "按行从上到下，同一行按列递增，每个非零位置只写一个 (row,col,value)。课件 num 是非零元总数，maxSize 是容量。",
      formulas: [
        {expr: "稠密格数 = rows·cols，三元组字段数 = 3·num", purpose: "比较存储开销。", symbols: "假定三个字段等宽且按需分配。",
          why: "位置不再隐含于下标，每个非零值多花两个坐标字段。", example: "10000 格对 20 项，即 60 个字段，另计表头和预留容量。"}
      ]
    },
    walkthrough: [
      "默认第 0 行依次记 (0,1,11)、(0,3,4)。",
      "查询 (1,2) 命中第 2 号槽，得到 13。",
      "改查 (1,1)，没有记录，返回 0。全零矩阵也能按尺寸回答。"
    ],
    codeGuide: {vars: [["t","行主序非零项"],["r / c","已验界的坐标"]],
      decisions: "扫矩阵建表 O(rows·cols)，顺序查询最坏 O(num)。尺寸由调用方保留。"},
    summary: {
      core: "存坐标和值。",
      relation: "有序记录便于转置。",
      whenToUse: "非零元很少。",
      whenNot: "接近稠密时坐标开销大。",
      pitfalls: "槽号与行号无关。",
      examFocus: "写出尺寸、项数和有序记录。",
      realWorld: "存用户评分矩阵。"
    }
  },String.raw`
struct Triple { int row,col,value; };
vector<Triple> compress(const vector<vector<int>>& a) { // @start
  // 外行内列，保证输出天然按行主序排列。
  vector<Triple> t;
  for(int i=0;i<int(a.size());++i) for(int j=0;j<int(a[i].size());++j)
    if(a[i][j]!=0)t.push_back({i,j,a[i][j]}); // @save
  return t;
}
int get(const vector<Triple>& t,int r,int c) {
  for(auto x:t) if(x.row==r&&x.col==c) return x.value; // @hit
  return 0; // @zero
}
`,[mxField(),int('r','查询行',1,0,6),int('c','查询列',2,0,7)],({data,r,c})=>{
    const a=D.matrix(data),result=[],t=trace();
    check(r<a.length&&c<a[0].length,'查询坐标超出矩阵。');
    const show=(mark,note,i)=>t(mark,note,grid('原矩阵',a),triples('非零三元组',result,i),facts('', ['rows',a.length],['cols',a[0].length],['num',result.length]));
    show('start','先保留矩阵尺寸。');
    for(const z of tripleSet(a)){result.push(z);show('save','遇到非零元素 ('+z.join(', ')+')，登记。',result.length-1);}
    const index=result.findIndex(x=>x[0]===r&&x[1]===c);
    show(index<0?'zero':'hit',index<0?'没有对应三元组，此位置的值为 0。':'命中三元组槽 '+index+'，值 '+a[r][c]+'。',index);
    return t.frames;
  },'', {exercises: [
    {"type":"input","prompt":"矩阵 0 5; 0 0 有几个三元组？","answer":"1","derive":"只登记 (0,1,5)，尺寸仍为 2×2。"}
  ]});

  const simpleTranspose=L('simple-transpose',sparse,'按列扫描的简单转置','124–126',{
    diagram: 'sparse-fast-transpose',
    caption: '对照左边原列 0 的 `4` 和右边货架 0 的 `(0,1,4)`，先看清哪两个号码对调了。',
    problem: "原表第一项是 (0,1,11)，转置后为什么不先写它？",
    points: ["交换行列后它属于新行 1。要先输出新行 0，就得先找原列 0 的项，本例先写 (0,2,2)。",
      "每处理一个原列都重扫全部五项。原矩阵有四列，一共检查 4×5=20 次，换来按新行排列的结果。"],
    detailTitle: "按原列编号逐趟扫描",
    intuition: {mapping: [["按列挑卡片","固定原列 c"],["翻完一叠","扫描全部 terms 项"],["装入新行","按顺序追加"]],
      boundary: "原表按行主序，原列相同的项未必相邻。空列也得检查。"},
    formal: {
      paragraphs: "B[c,r]=A[r,c]。按原列递增扫描，同列中原行递增，变成新列递增，输出自动满足行主序。",
      formulas: [
        {expr: "检查次数 = cols · terms", purpose: "估计重复扫描代价。", symbols: "cols 为原列数，terms 为非零项数。",
          why: "每列从头读到尾，命中只影响追加次数。", example: "100 列、20 项检查 2000 次，只写 20 项。"}
      ]
    },
    walkthrough: [
      "默认首项 (0,1,11) 直接交换会先写新行 1。",
      "先找原列 0，挑出 (2,0,2) 写成 (0,2,2)，再从头找列 1。",
      "4 列共检查 4×5=20 次。若预知每行起点，下一节就能直接写入。"
    ],
    codeGuide: {vars: [["c","当前原列"],["x / b","读入记录 / 转置结果"]],
      decisions: "外层定新行，内层筛选。非空表时间 O(cols·terms)，空表仍循环 cols 次，除输出外 O(1) 空间。"},
    summary: {
      core: "逐列取出，交换后追加。",
      relation: "快速转置用列计数省去反复扫描。",
      whenToUse: "列数很少。",
      whenNot: "列多且空列多。",
      pitfalls: "新尺寸为 cols×rows。",
      examFocus: "分开数检查与写入。",
      realWorld: "小矩阵转置的校验实现。"
    }
  },String.raw`
struct Triple { int row,col,value; };
vector<Triple> transpose(const vector<Triple>& a,int cols) {
  vector<Triple> b; // @start
  for(int c=0;c<cols;++c) { // @column
    // 原列可能分散在整张表中，每次都要从头找。
    for(auto x:a) if(x.col==c)
      b.push_back({x.col,x.row,x.value}); // @place
  }
  return b; // @done
}
`,[mxField()],({data})=>{
    const a=D.matrix(data), src=tripleSet(a),out=[],t=trace();
    let scans=0;
    const show=(mark,note,i)=>t(mark,note,triples('A 的三元组',src,i),triples('B 的三元组',out),facts('', ['检查项数',scans],['写入项数',out.length],['B 的形状',a[0].length+' × '+a.length]));
    show('start','建立新矩阵，B 的行列数对调。');
    for(let c=0;c<a[0].length;c++){
      show('column','原列 '+c+' 从头检查 '+src.length+' 项，累计将检查 '+(scans+src.length)+' 项。');
      src.forEach(([r,col,v],i)=>{scans++;if(col===c){out.push([c,r,v]);show('place','列号命中，交换 row 与 col 后追加。',i);}});
    }
    show('done','转置完成，共检查 '+scans+' 次三元组。');
    return t.frames;
  },'', {exercises: [
    {"type":"input","prompt":"8 列、5 项，其中 4 列为空，检查几次？","answer":"40","derive":"每列都检查 5 项，共 8×5 次。"}
  ]});

  const fastTranspose=L('fast-transpose',sparse,'稀疏矩阵快速转置','127–130',{
    diagram: 'sparse-fast-transpose',
    caption: '沿箭头看 `(0,1,7)` 怎么换成 `(1,0,7)` 并写进 `B[2]`，再看原列 1 的写入位置怎么移动。',
    problem: "四个非零项中，最先读到的 7 为什么直接写进 B[2]？",
    points: ["按原列计数得到 num=[2,2,0]。新行 0 先占两格，所以各行首个可写位置 cpot=[0,2,4]。7 在原列 1，转置成 (1,0,7)，写到槽 2。",
      "写完只把 cpot[1] 加到 3。接下来 4、9、5 分别落在槽 0、3、1。计数先划分范围，递增写入位置才不会覆盖旧项。"],
    detailTitle: "逐次核对 num、cpot 和落位",
    intuition: {
      "mapping": [
        [
          "先数各列有几项",
          "num[c] 统计原列 c 的非零元数"
        ],
        [
          "给每列划连续槽位",
          "初始 cpot[c] 是新行 c 的区间起点"
        ],
        [
          "放入本组下一空槽",
          "写入后递增当前 cpot[c]"
        ]
      ],
      "boundary": "输入三元组按原行主序排列。空列占零格，后继列可与它有同一起点。"
    },
    formal: {
      "paragraphs": "课件的 cNum、cPos 对应这里的 num、cpot。统计和落位各读 terms 项，初始化与前缀和各处理 cols 列，时间 O(cols + terms)，输出之外用 O(cols) 空间。",
      "formulas": [
        {
          "expr": "cpot[0] = 0；cpot[c] = cpot[c-1] + num[c-1]（c ≥ 1）",
          "purpose": "给每个新行分配连续区间",
          "symbols": "c 为从 0 起的原列下标",
          "why": "当前组起点等于前一组起点加前一组大小",
          "example": "num = [2,2,0] 时，cpot = [0,2,4]"
        }
      ]
    },
    walkthrough: [
      "① 默认输入按行给出 (0,1,7)、(1,0,4)、(1,1,9)、(2,0,5)。逐项按原列计数，得到 num = [2,2,0]。",
      "② 第 0 列前面没有任何项，所以初始 cpot[0] = 0。",
      "③ 第 1 列跳过第 0 列的 2 项，得 0+2=2。第 2 列再跳过第 1 列的 2 项，得 2+2=4。初始 cpot = [0,2,4]。",
      "④ 按原序写入 B[2]、B[0]、B[3]、B[1]，每次移动对应列的游标。同一原列按原行递增读出，变成同一新行按新列递增。"
    ],
    codeGuide: {
      "vars": [
        [
          "num[c]",
          "第 c 列要占的槽数"
        ],
        [
          "cpot[c]",
          "初始为区间起点，落位阶段指向下一空槽"
        ],
        [
          "k",
          "保存本次槽号"
        ]
      ],
      "decisions": "先读游标并写入，再递增。输出尺寸独立交换为 cols × rows，全零矩阵仍保留尺寸。"
    },
    summary: {
      "core": "用前缀和将列计数变成输出地址。",
      "relation": "上一节逐列查找，本节按列直接定位。",
      "whenToUse": "按行主序保存的三元组需要批量转置时。",
      "whenNot": "只需临时交换查询坐标，无须生成输出表时。",
      "pitfalls": "最终游标已移到各区间末端。",
      "examFocus": "区分初始起点与写入后的游标。",
      "realWorld": "稀疏数据格式的批量行列转换。"
    }
  },String.raw`
struct Triple { int row,col,value; };
vector<Triple> fastTranspose(const vector<Triple>& a,int cols) {
  vector<int> num(cols,0),cpot(cols,0); // @start
  // 先统计各列容量，再用前缀和划出连续区间。
  for(auto x:a) ++num[x.col]; // @count
  for(int c=1;c<cols;++c) cpot[c]=cpot[c-1]+num[c-1]; // @prefix
  vector<Triple> b(a.size());
  for(auto x:a) {
    // 保存本次槽号，写入后才推进游标。
    int k=cpot[x.col]; // @slot
    b[k]={x.col,x.row,x.value}; // @place
    ++cpot[x.col]; // @advance
  }
  return b; // @done
}
`,[mxField('0 7 0; 4 9 0; 5 0 0')],({data})=>{
    const a=D.matrix(data),cols=a[0].length,src=tripleSet(a),out=Array(src.length).fill(null),count=Array(cols).fill(0),
      cpot=Array(cols).fill(null),initial=Array(cols).fill(null),t=trace();
    const tuple = values => '(' + values.join(',') + ')';
    function panels(c=-1,i=-1,k=-1,preview,advance=false){
      const curItem=i>=0&&src[i]?src[i]:null;
      const matOpts=curItem?{activeCells:[[curItem[0],curItem[1]+1]]}:c>=0?{highlightCols:[c+1]}:{};
      return [
        D.compare('原矩阵 A 与辅助数组联动',{
          title:'原矩阵 A（'+a.length+' × '+cols+'）',
          panels:[table('',['行 / 列',...a[0].map((_,j)=>String(j))],a.map((rowVals,ri)=>[ri,...rowVals]),curItem?curItem[0]:-1,matOpts)]
        },{
          title:'辅助数组 num（列数）与 cpot（落位游标）',
          panels:[table('',['原列','num','初始 cpot','当前 cpot'],
            count.map((v,j)=>[j,v,initial[j],preview && j===c ? k+1 : cpot[j]]),c,
            preview || advance ? {cellChanges:[{r:c,c:3,from:k,to:k+1}]} : {})]
        },'同一项的列号 c 决定它查哪一行 cpot，写入后该列 cpot 立刻加 1。'),
        D.compare('输入三元组 A → 输出三元组 B',{
          title:'输入三元组 A（行主序）',
          panels:[triples('',src,i)]
        },{
          title:'输出三元组 B（形状 '+cols+' × '+a.length+'）',
          panels:[triples('',preview ? out.map((v,j)=>j===k ? preview : v) : out,k)]
        })
      ];
    }
    const show=(mark,note,c,i,k)=>t(mark,note,...panels(c,i,k));
    cpot[0]=initial[0]=0;
    show('start','先看列件数表，每列都从 0 开始数。原列 0 前面没有别的列，起点和当前空槽都从 B[0] 开始。',0);
    src.forEach((item,i)=>{
      const c=item[1],before=count[c]++;
      show('count','看 A['+i+'] = '+tuple(item)+' 的列号 '+c+'，把 num['+c+'] 从 '+before+' 加到 '+count[c]+'。每件货按原列记一次，才知道这列要留几格。',c,i);
    });
    for(let c=1;c<cols;c++){
      cpot[c]=initial[c]=initial[c-1]+count[c-1];
      show('prefix','看原列 '+(c-1)+'，从 B['+initial[c-1]+'] 起占 '+count[c-1]+' 格。跳过这些格，原列 '+c+' 的起点从空白填成 '+initial[c]+'，当前空槽也先指到这里。',c);
    }
    if(cols===1) show('start','只有原列 0，数出 '+count[0]+' 件后确认起点仍是 0。所有输出都用从这里开始的连续槽。',0);
    t.pin('预留起点算完');
    src.forEach(([r,c,v],i)=>{
      const k=cpot[c],input=tuple(src[i]),item=[c,r,v],output=tuple(item);
      const placed='从原列 '+c+' 的当前 cpot 读出 '+k+'，把 '+input+' 换成 '+output+' 就能直达 B['+k+']。';
      const advanced='初始 cpot['+c+'] 仍是 '+initial[c]+'，当前 cpot['+c+'] 从 '+k+' 移到 '+(k+1)+'。';
      show('slot',i===0 ?
        '看第一件 '+input+' 的原列 '+c+'。换成 '+output+' 后要归进新行 '+c+'，到当前 cpot 这一列找它的槽号。' :
        placed,c,i,i===0 ? -1 : k);
      if(i===0){
        const options=[{id:'slot-'+k,label:'B['+k+']',correct:true,why:'初始起点已算好，第二趟查当前 cpot['+c+'] 就知道这件要放进哪格。'}];
        if(k!==0) options.push({
          id:'slot-0',label:'B[0]',
          why: count[0]>0 ? 'B[0] 已经预留给原列 0，即使它的货还没扫到，也要给它留着。' :
            'B[0] 已经预留给更靠前的第一个非空原列，那列的货还没扫到。'
        });
        if(c!==k) options.push({
          id:'slot-'+c,label:'B['+c+']',why:'原列号 '+c+' 决定的是归到哪一组，槽号要看这组从哪一格开始。'
        });
        if(options.length<3 && !options.some(o=>o.id==='slot-'+(k+1))) options.push({
          id:'slot-'+(k+1),label:'B['+(k+1)+']',why:'加 1 要等写完这一件再做，眼前的空槽还是 B['+k+']。'
        });
        if(options.length<3) options.push({
          id:'wait',label:'先暂存，等同列的货收齐再写',why:'第一趟已经给这列留好槽，当前 cpot 能直接告诉你这一件放哪。'
        });
        t.pin(input+' 写进 B['+k+']').ask({
          prompt: input+' 转置成 '+output+' 后，会写进 B 的哪个槽？',
          options,
          revealNote:placed+' '+advanced,
          revealPanels:panels(c,i,k,item)
        });
      }
      out[k]=item;
      show('place','看高亮的 B['+k+']，它从空槽变成 '+output+'。行列对调后，原列 '+c+' 的这一件就归到了新行 '+c+'。',c,i,k);
      cpot[c]++;
      t('advance','B['+k+'] 已经占好。'+advanced+(cpot[c]===initial[c]+count[c] ?
        ' 这列预留的槽已放满。' : ' 同列下一件会接着放，已经写好的这一件留在原位。'),...panels(c,i,k,undefined,true));
    });
    show('done',src.length ?
      '看输出 B，'+src.length+' 个槽都已填满。它们按新行分组，每组沿着原行的读取顺序排，所以同一新行的列号也从小到大。' :
      '输入表里没有非零项，输出 B 仍是空表。转置后的尺寸照样交换为 '+cols+' × '+a.length+'。');
    t.pin('转置完成');
    return t.frames;
  },'例如输入 0 0; 0 0 检查全零矩阵，或输入 0 4 0; 8 0 2 检查非方阵。', {exercises: [
    {"type":"input","prompt":"num = [2,0,3]，初始 cpot[2] 是多少？","answer":"2","derive":"cpot[1]=2，第 1 列为空，所以 cpot[2]=2+0。"},
    {"type":"input","prompt":"num = [1,3,2]，初始 cpot[2] 是 4。写入一个原列 2 的项后，当前 cpot[2] 是多少？","answer":"5","derive":"先用 B[4]，再把游标加 1。"}
  ]});

  const cross=L('cross-list',sparse,'十字链表：行链、列链与加法','131–140',{
    diagram: 'cross-list-skewers',
    caption: '选中图里的 `(0,2,4)`，试着分别从它的行首和列首走到同一颗珠子。',
    problem: "在 (1,1) 写入 7，为什么只建一个结点，却要接两条链？",
    points: ["第 1 行原有 4 和 6，新结点按列号插在中间。第 1 列原有 3 和 5，同一个结点还要按行号插在它们之间。",
      "横向和纵向都要能找到这一个 7。若相加后值变成 0，也必须从两条链同时摘下，再释放一次。"],
    detailTitle: "从直接写入到矩阵相加",
    intuition: {
      "mapping": [
        [
          "交点上的一颗珠子",
          "一份 (row,col,val,right,down) 结点"
        ],
        [
          "横向入口",
          "rhead[row]，沿 right 按列号递增"
        ],
        [
          "纵向入口",
          "chead[col]，沿 down 按行号递增"
        ]
      ],
      "boundary": "只有非零坐标有结点。插入和删除都要维护两条链，查找前驱仍需沿链走。"
    },
    formal: {
      "paragraphs": "课件把前三个字段装进 triElem，行列头数组名是 rowHead 和 colHead。矩阵相加先校验尺寸，再逐行归并。列号较小的一项先输出，同列相加后同时推进两边。"
    },
    walkthrough: [
      "按行扫描默认 A 时，(1,0,4) 和 (1,2,6) 先后接入第 1 行，(1,2,6) 同时接入第 2 列。",
      "相加时默认第 0 行的 (0,1,3) 与 (0,1,-3) 抵消，结果跳过该坐标。随后接入 B 独有的 (0,2,4)。",
      "要观察原地删结点，选择设置元素，令 r=0、c=1、v=0，依次观察行链与列链绕过同一结点。"
    ],
    codeGuide: {
      "vars": [
        [
          "x / y",
          "指向待修改链接的地址，既可指向头数组槽，也可指向前驱的链接字段"
        ],
        [
          "p / q",
          "加法中两条有序行链的当前结点"
        ]
      ],
      "decisions": "新建结果时零和直接略过。原地置零时先重接 right 和 down，再释放原结点。"
    },
    summary: {
      "core": "同一个非零结点同时属于一条行链和一条列链。",
      "relation": "逐行相加沿用有序链表归并。",
      "whenToUse": "稀疏矩阵经常增删并需双向索引时。",
      "whenNot": "主要做静态遍历且重视连续存储时。",
      "pitfalls": "删除一边后还须摘除另一边再释放。",
      "examFocus": "写出行列排序与同列相加的推进规则。",
      "realWorld": "动态稀疏矩阵的坐标更新。"
    }
  },String.raw`
struct Node { int r,c,v; Node *right,*down; };
void setElem(vector<Node*>& row,vector<Node*>& col,int r,int c,int v) {
  // 头数组槽和前驱的链接字段都能用同一种方式改写。
  Node** x=&row[r]; Node** y=&col[c]; // @start
  while(*x&&(*x)->c<c)x=&(*x)->right; // @row
  while(*y&&(*y)->r<r)y=&(*y)->down; // @col
  if(*x&&(*x)->c==c) {
    Node* p=*x;
    if(v) p->v=v; // @replace
    else {
      // 行链和列链都绕过目标后，才释放结点。
      *x=p->right; // @deleteRow
      *y=p->down; // @deleteCol
      delete p;
    }
  } else if(v) {
    Node* p=new Node{r,c,v,*x,*y};
    *x=p; // @insertRow
    *y=p; // @insertCol
  }
}
int get(Node* row,int c) { // @readStart
  while(row&&row->c<c)row=row->right; // @readRow
  return row&&row->c==c?row->v:0; // @read
}
void addRow(Node* p,Node* q,vector<Node*>& row,vector<Node*>& col) { // @addStart
  while(p||q) {
    if(!q||(p&&p->c<q->c)) { setElem(row,col,p->r,p->c,p->v);p=p->right; }
    else if(!p||q->c<p->c) { setElem(row,col,q->r,q->c,q->v);q=q->right; }
    else {
      int sum=p->v+q->v; // @add
      // 新建的结果只写非零项。
      if(sum) setElem(row,col,p->r,p->c,sum);
      p=p->right;
      q=q->right;
    }
  }
} // @done
`,[mxField('0 3 0; 4 0 6; 0 5 0'),int('r','行',1,0,6),int('c','列',1,0,7),int('v','新值',7,-999,999),
    pick('op','操作','set',{set:'设置元素',read:'读取元素',add:'按行合并另一矩阵'}),ascii('b','用于相加的矩阵','0 -3 4; 2 1 0; 0 0 0',180)],
  ({data,r,c,v,op,b})=>{
    const a=D.matrix(data),t=trace();
    if(op!=='add')check(r<a.length&&c<a[0].length,'行列坐标超出矩阵。');
    function makeLinks(matrix,onInsert){
      const rows=matrix.map(()=>({right:null})),cols=matrix[0].map(()=>({down:null}));
      const tails=cols.slice();
      matrix.forEach((values,i)=>{
        let tail=rows[i];
        values.forEach((v,j)=>{
          if(v!==0){
            const node={i,j,v,right:null,down:null};
            tail.right=tails[j].down=node;
            tail=node;tails[j]=node;
            onInsert?.({rows,cols},i,j);
          }
        });
      });
      return {rows,cols};
    }
    function chain(head,key){
      const points=[];
      for(let x=head[key];x;x=x[key])points.push('('+x.i+', '+x.j+')='+x.v);
      return points;
    }
    function show(mark,note,links,rr,cc){
      const visible=a.map((values,i)=>{
        const row=values.map(()=>0);
        for(let x=links.rows[i].right;x;x=x.right)row[x.j]=x.v;
        return row;
      });
      t(mark,note,grid('当前行链读出的矩阵',visible),row('rhead['+rr+'] 沿 right',chain(links.rows[rr],'right'),[],{},true),
        row('chead['+cc+'] 沿 down',chain(links.cols[cc],'down'),[],{},true));
    }
    if(op==='add'){
      const other=D.matrix(b);
      check(a.length===other.length&&a[0].length===other[0].length,'相加的矩阵必须同形。');
      const left=makeLinks(a),right=makeLinks(other),out=makeLinks(a.map(values=>values.map(()=>0)));
      const rowTails=out.rows.slice(),colTails=out.cols.slice();
      t('addStart','准备 A、B 的有序行链，新建空结果。',grid('A',a),grid('B',other));
      for(let i=0;i<a.length;i++){
        let p=left.rows[i].right,q=right.rows[i].right;
        while(p||q){
          const k=Math.min(p?.j??Infinity,q?.j??Infinity);
          const av=p?.j===k?p.v:0,bv=q?.j===k?q.v:0,s=av+bv;
          if(p?.j===k)p=p.right;
          if(q?.j===k)q=q.right;
          if(s){
            const node={i,j:k,v:s,right:null,down:null};
            rowTails[i].right=colTails[k].down=node;
            rowTails[i]=colTails[k]=node;
          }
          show('add','('+i+','+k+')：'+av+' + '+bv+' = '+s+(s?'，接入结果的行链和列链。':'，结果跳过此坐标。'),out,i,k);
        }
      }
      show('done','逐行合并完成。',out,0,0);
    }else{
      const links=makeLinks(a,(built,i,j)=>show('insertCol',
        '构造输入：同一结点 ('+i+','+j+') 接入行尾和列尾。',built,i,j));
      const snap=(mark,note)=>show(mark,note,links,r,c);
      snap(op==='read'?'readStart':'start','行首和列首分别指向共享结点。');
      let rp=links.rows[r],cp=links.cols[c];
      while(rp.right&&rp.right.j<c){
        rp=rp.right;snap(op==='read'?'readRow':'row','沿 right 越过第 '+rp.j+' 列。');
      }
      const target=rp.right?.j===c?rp.right:null;
      if(op==='read')snap('read',target?'经行链读到 '+target.v+'。':'该位置没有非零结点，返回 0。');
      else{
        while(cp.down&&cp.down.i<r){
          cp=cp.down;snap('col','沿 down 越过第 '+cp.i+' 行。');
        }
        if(target&&v){target.v=v;snap('replace','共享结点的值更新，两条链读到同一新值。');}
        else if(target){
          rp.right=target.right;snap('deleteRow','修改行前驱的 right，跨过目标。');
          cp.down=target.down;snap('deleteCol','修改列前驱的 down，然后释放目标。');
        }else if(v){
          const node={i:r,j:c,v,right:rp.right,down:cp.down};
          rp.right=node;snap('insertRow','新结点的 right 和 down 已设定，先接入行链。');
          cp.down=node;snap('insertCol','再接入列链，两组表共享新结点。');
        }else snap('done','该位置已经为零。');
      }
    }
    return t.frames;
  },'', {exercises: [
    {"type":"input","prompt":"原地把一个已有非零元置为零，需要从几条链摘掉结点？","answer":"2","derive":"先让行链和列链都绕过该结点，再释放。"}
  ]});

  function parseList(s){
    const a=s.replaceAll('（','(').replaceAll('）',')').replaceAll('，',',').match(/[(),]|[^\s(),]+/gu)||[];
    let i=0;
    check(a.length>0&&a.length<=38,'请输入合法的括号表，最多 38 个记号。');
    function parse(depth){
      const token=a[i++];
      check(token!==undefined&&token!==')'&&token!==','&&depth<=7,'括号或逗号位置有误，或嵌套超过 7 层。');
      if(token!=='('){check(token.length<=10,'每个原子最多 10 个字符。');return token;}
      const items=[];
      if(a[i]!==')'){
        items.push(parse(depth+1));
        while(a[i]===','){i++;items.push(parse(depth+1));}
      }
      check(a[i++]===')','子表内的元素需要逗号分隔，并以右括号结束。');
      return items;
    }
    const out=parse(0);
    check(i===a.length,'根表结束后不能再出现其他记号。');
    return out;
  }
  const stringify=(v)=>Array.isArray(v)?'('+v.map(stringify).join(', ')+')':v;
  const genInput=(key='s',label='广义表',value='(a, (b, c, d), ())')=>text(key,label,value,75);

  const glist=L('generalized-list',generalized,'广义表、表头和表尾','141–146',{
    diagram: 'glist-nested-boxes',
    caption: '先数图中外箱的三个直接成员，再看移走 `a` 后右下角怎样重新打包。',
    problem: "(a,(b,c,d),()) 去掉表头 a 后，还剩几个顶层元素？",
    points: ["剩下子表 (b,c,d) 和空表 ()，共两项。把它们放在同一对外括号里，表尾就是 ((b,c,d),())。",
      "只在最外层拆第一项。表头可以是原子或子表，表尾始终是表；哪怕只剩一个子表，也要保留外层括号。"],
    detailTitle: "比较表头、表尾和空表",
    intuition: {
      "mapping": [
        [
          "箱内的一个物件",
          "原子"
        ],
        [
          "箱内的一整个小箱",
          "子表，计为一项"
        ],
        [
          "拎首项 / 包装剩余项",
          "GetHead / GetTail"
        ]
      ],
      "boundary": "空表没有表头和表尾。原子也不能执行这两个操作。"
    },
    formal: {
      "paragraphs": "广义表是有限个直接表元素的有序序列，每项可以是原子或子表。长度只数最外层。课件 E=(a,E) 使用名字引用形成循环，本节输入使用显式的有限括号表示。"
    },
    walkthrough: [
      "对课件 C=(a,(b,c,d))，GetHead(C)=a。",
      "移去首项后只剩一项 (b,c,d)，GetTail(C)=((b,c,d))，外层括号表示装着一个子表。",
      "GetHead(((b,c)))=(b,c)，GetTail((a))=()，后者仍是广义表，长度为 0。"
    ],
    codeGuide: {
      "vars": [
        [
          "items.front()",
          "取首元素本身并保持类型"
        ],
        [
          "items[1..]",
          "把剩余项组成新表"
        ]
      ],
      "decisions": "GetHead 和 GetTail 都先检查输入是不是非空表。"
    },
    summary: {
      "core": "GetHead 返回一项，GetTail 返回剩余项组成的表。",
      "relation": "顶层元素仍有线性顺序，子表允许递归嵌套。",
      "whenToUse": "表达括号结构或有层级的有序数据时。",
      "whenNot": "仅需一层序列时。",
      "pitfalls": "单元素表的尾是 ()。",
      "examFocus": "组合操作从最内层函数开始算。",
      "realWorld": "LISP 用嵌套表表示程序结构。"
    }
  },String.raw`
struct Value { optional<string> atom; vector<Value> items; };
Value GetHead(const Value& v) { // @headStart
  if(v.atom||v.items.empty()) throw invalid_argument("empty or atom");
  // 保留首元素本身的原子或子表类型。
  return v.items.front(); // @head
}
Value GetTail(const Value& v) { // @tailStart
  if(v.atom||v.items.empty()) throw invalid_argument("empty or atom");
  // 用剩余元素构造一张表，空区间也得到空表。
  return {nullopt,{v.items.begin()+1,v.items.end()}}; // @tail
}
int length(const Value& v) { // @sizeStart
  if(v.atom) throw invalid_argument("atom");
  return v.items.size(); // @size
}
`,[genInput(),pick('op','操作','tail',{head:'取 head',tail:'取 tail',size:'顶层长度'})],({s,op})=>{
    const v=parseList(s), t=trace();
    check(Array.isArray(v),'head、tail 与表长操作需要最外层为括号表。');
    if(op!=='size')check(v.length>0,'空表没有表头或表尾。');
    const toNest=(node,isRoot=false,mode='')=>{
      if(!Array.isArray(node)) return {atom:node};
      return {
        name:isRoot?'L':'',
        items:node.map((child,idx)=>{
          if(isRoot&&mode==='head'&&idx===0) return Array.isArray(child)?{name:'表头',items:child.map(c=>toNest(c))}:{atom:child,role:'head'};
          if(isRoot&&mode==='tail'&&idx>0) return Array.isArray(child)?{name:'留入表尾',items:child.map(c=>toNest(c))}:{atom:child,role:'tail'};
          return toNest(child);
        })
      };
    };
    const nestBefore=D.nest('广义表嵌套层次图（外框 = 最外层，内框 = 子表）',toNest(v,true,op),{
      note:op==='head'?'蓝框标出表头（第一项）；原样取出，不增删括号。':op==='tail'?'橙虚线标出除第一项外的剩余元素，统一装进一对新外括号组成表尾。':'最外层共有 '+v.length+' 个直接成员（每个子表整体只算 1 项）。'
    });
    t(op+'Start','先用嵌套图看清最外层的 '+v.length+' 个直接成员，空子表 () 也占一项。',nestBefore,row('顶层元素',v.map(stringify),op==='head'?0:[]));
    const out=op==='size'?v.length:stringify(op==='head'?v[0]:v.slice(1));
    if(op==='tail'){
      t.ask({prompt:'取当前表的 GetTail，结果还需要一层外括号吗？',
        options:[
          {id:'wrap',label:'需要，得到 '+out,correct:true,why:'剩余元素共同组成一张表。'},
          {id:'bare',label:'省略外层括号',why:'即使剩一个元素或没有元素，也要构造一张表。'}
        ],
        revealNote:'把剩余项放入新的外层括号，表尾为 '+out+'。',
        revealPanels:[facts('', ['GetTail',out])]
      });
    }
    const resultNest=op==='size'?null:D.nest(op==='head'?'取出的表头 GetHead':'打包后的表尾 GetTail',
      op==='head'?toNest(v[0]):toNest(v.slice(1)));
    t(op,op==='head'?'取首项，项的类型保持不变（原子仍为原子，子表仍为子表）。':op==='tail'?'把剩余项重新装入一层外括号，构成新表 '+out+'。':'最外层直接元素个数为 '+v.length+'。',
      ...(resultNest?[resultNest]:[nestBefore]),facts('', ['结果',out],['顶层长度',v.length]));
    return t.frames;
  },'使用圆括号和逗号，例如 ((a,b),(c,d))。中文全角括号和逗号也可使用。', {
    presets: [
      {label: '取表尾 GetTail（看外层括号）', values: {s: '(a,(b,c,d),())', op: 'tail'}, step: 1},
      {label: '取表头 GetHead', values: {s: '(a,(b,c,d),())', op: 'head'}, step: 1},
      {label: '深层嵌套：((a,b),(c,(d)))', values: {s: '((a,b),(c,(d)))', op: 'tail'}, step: 1}
    ],
    exercises: [
    {"type":"input","prompt":"GetHead(GetTail(((a,b),(c,d)))) 等于什么？","answer":"(c,d)","derive":"先得到 ((c,d))，再取首元素 (c,d)。"},
    {"type":"input","prompt":"GetTail(GetHead(((a,b),(c,d)))) 等于什么？","answer":"(b)","derive":"先取 (a,b)，再将剩余元素 b 装入一层括号。"}
  ]});

  const generalNodes=L('generalized-links',generalized,'表头引用计数与 hlink / tlink','147–156',{
    diagram: 'glist-nested-boxes',
    caption: '把图里的 `(b,c)` 想成共享的小箱，再想象有两张指路标签都指向它。',
    problem: "A=(a) 被 B 引用两次，删去 B 的一个引用能释放 A 吗？",
    points: ["A 原有一个外部持有者，B 的两个 hlink 又各指向 A，计数 1 → 2 → 3。删去一个引用只减到 2。",
      "hlink 找子表，tlink 找同层下一项。移除第二个引用还剩外部持有者，最后一次从 1 降到 0 才能释放 A。"],
    detailTitle: "比较共享子表和自引用",
    intuition: {
      "mapping": [
        [
          "专用表头上的计数",
          "HEAD 的 ref 记录外部持有与 LIST 引用"
        ],
        [
          "进入子表",
          "LIST 的 hlink 指向子表 HEAD"
        ],
        [
          "顺着同层枚举",
          "HEAD 的 tlink 指首项，元素的 tlink 指后继"
        ]
      ],
      "boundary": "引用计数能处理无环共享。E=(a,E) 的自引用在外部引用移除后仍占一个计数。"
    },
    formal: {
      "paragraphs": "用第 2 章的结构体配合联合：tag 指明 ref、data、hlink 哪个字段有效，tlink 为三类结点共有。",
      "table": {
        "headers": [
          "tag",
          "联合成员",
          "tlink"
        ],
        "rows": [
          [
            "HEAD (0)",
            "ref",
            "首元素或 nullptr"
          ],
          [
            "ATOM (1)",
            "data",
            "同层后继"
          ],
          [
            "LIST (2)",
            "hlink",
            "同层后继"
          ]
        ]
      }
    },
    walkthrough: [
      "新建 A=(a) 时，外部持有使 A.ref=1。",
      "B 的两个 LIST 结点各持有一次 A，形成两个 hlink 指向同一个 HEAD，A.ref 逐次到 3。",
      "依次摘除 B 的引用后，A.ref 回到 1。最后外部持有者释放时减到 0，才清理 A。"
    ],
    codeGuide: {
      "vars": [
        [
          "tag / union",
          "根据 HEAD、ATOM 或 LIST 访问有效载荷"
        ],
        [
          "tlink / hlink",
          "同层顺序与子表入口"
        ],
        [
          "ref",
          "只在 HEAD 上有效"
        ]
      ],
      "decisions": "释放一次持有就减 1。归零后沿 tlink 清理元素，并对每个 LIST 的 hlink 递归释放一次。"
    },
    summary: {
      "core": "共享的是子表头，持有关系各算一次。",
      "relation": "tag 决定联合成员，引用计数决定生命周期。",
      "whenToUse": "子表共享且无引用环时。",
      "whenNot": "有环且需要自动回收时。",
      "pitfalls": "表头结点与 GetHead 取到的第一个元素含义不同。",
      "examFocus": "按 tag 读字段，并逐步追踪 ref。",
      "realWorld": "共享树形数据的生命周期管理。"
    }
  },String.raw`
enum Tag { HEAD, ATOM, LIST };
struct Node {
  Tag tag;
  Node* tlink;
  union { int ref; char data; Node* hlink; };
};
Node* create(char atom) {
  // 专用表头先由一个外部引用持有，tlink 指向首元素。
  Node* first=new Node{ATOM,nullptr,{}};
  first->data=atom;
  return new Node{HEAD,first,{1}}; // @start
}
void pushFront(Node* h,Node* sub) {
  Node* item=new Node{LIST,h->tlink,{}};
  item->hlink=sub;
  ++sub->ref; // @ref
  h->tlink=item; // @link
}
void release(Node* h) {
  // 只有最后一个持有者离开，才销毁表头与元素链。
  if(--h->ref!=0) return; // @hold
  while(h->tlink) {
    Node* p=h->tlink;
    h->tlink=p->tlink;
    if(p->tag==LIST) release(p->hlink);
    delete p;
  }
  delete h; // @free
}
`,[ascii('atom','子表原子','a',9),int('count','外部 LIST 项数量',2,1,4),pick('mode','关系','share',{share:'多个项共享 A',self:'E 指向自身'})],({atom,count,mode})=>{
    check(atom.length>0,'原子不能为空。');
    const t=trace(),name=mode==='share'?'A':'E',items=[];
    let ref=1;
    const show=(mark,note,from=ref)=>{
      const rows=ref?[[name,'HEAD','ref='+ref,name+'.1'],
        [name+'.1','ATOM',atom,mode==='self'&&items.length?'E.2':'nullptr']]:[];
      if(mode==='share')rows.push(['B','HEAD','ref=1',items[0]??'nullptr']);
      items.forEach((id,i)=>rows.push([id,'LIST','hlink → '+name,items[i+1]??'nullptr']));
      t(mark,note,table('结点字段',['结点','tag','ref / data / hlink','tlink'],rows,ref?0:-1,
        {cellChanges:ref&&from!==ref?[{r:0,c:2,from:'ref='+from,to:'ref='+ref}]:[]}),
        facts('', ['子表引用数',ref]));
    };
    show('start','构造 '+name+' 的表头和原子结点。');
    if(mode==='self'){
      items.push('E.2');
      ref++;
      show('link','E 的子表项指回 E，新增一次持有。',ref-1);
      ref--;
      show('hold','外部引用离开后 ref 仍是 1，环仍存在。',ref+1);
    }else{
      for(let i=1;i<=count;i++){
        items.unshift('B.'+i);
        ref++;
        show('ref','B 新增一个 LIST 项，共享同一个表头 A。',ref-1);
      }
      while(items.length){
        items.shift();
        ref--;
        show('hold','B 摘除一个 LIST 项，释放它对 A 的持有。',ref+1);
      }
      ref--;
      show('free','最后一个外部引用离开，A.ref 从 1 到 0，释放 A 的表头和元素。');
    }
    return t.frames;
  },'', {exercises: [
    {"type":"input","prompt":"A 有一个外部持有者和两个指向它的 LIST 项。移除一个 LIST 项后，A.ref 是多少？","answer":"2","derive":"外部持有与剩余 LIST 各贡献 1。"}
  ]});

  const generalRec=L('generalized-recursion',generalized,'广义表的深度、复制与相等','157–166',{
    diagram: 'glist-nested-boxes',
    caption: '沿图中外箱走到任一小箱，数数摸到里面物件前经过了几层括号。',
    problem: "(a,(b,c,d),()) 有三个顶层元素，深度也是 3 吗？",
    points: ["原子 a 的深度是 0。子表 (b,c,d) 和空表 () 的深度都是 1。取最大值 1，再加最外层，结果为 2。",
      "长度数同层元素，深度沿最深分支计层。复制和判等也要先分清原子与子表，再决定直接处理还是递归。"],
    detailTitle: "沿递归返回值核对深度和判等",
    intuition: {
      "mapping": [
        [
          "括号的最大嵌套层数",
          "表的深度"
        ],
        [
          "进入一对子项或一个子项",
          "压入递归调用栈"
        ],
        [
          "子项完成",
          "返回值回填父帧，子帧销毁"
        ]
      ],
      "boundary": "本节处理有限无环的展开结构。复制按每个出现位置新建子表，判等按顺序比较结构与原子值。"
    },
    formal: {
      "paragraphs": "深度、深复制、判等最坏都访问 O(n) 个展开结点，栈空间 O(h+1)，深复制另用 O(n) 存放结果。课件例 5-3 中 (x,y,z) 深度 1，故 C、B、G 的深度依次为 2、3、4。",
      "formulas": [
        {
          "expr": "depth(原子) = 0；depth(()) = 1；depth(LS) = 1 + maxᵢ depth(aᵢ)（非空表）",
          "purpose": "以直接子项的深度求当前表深度",
          "symbols": "aᵢ 为 LS 的直接元素",
          "why": "每条路径都新增当前一层括号",
          "example": "depth((a,())) = 1 + max(0,1) = 2"
        }
      ]
    },
    walkthrough: [
      "① 原子没有括号，深度为 0。",
      "② 空表 () 有一层括号，深度为 1。",
      "③ 非空表的最深路径必经过某个直接元素，先递归求每个元素的深度，再取最大值。",
      "④ 加上当前表的一层括号。对 (a,(b,()))，从 () 回填 1，再依次算出 2、3。"
    ],
    codeGuide: {
      "vars": [
        [
          "subMax",
          "已处理子项深度的最大值"
        ],
        [
          "out",
          "已复制的子项"
        ],
        [
          "ok",
          "到当前子项为止是否相等"
        ]
      ],
      "decisions": "子帧返回后再更新父帧。类型、长度或值不同便结束该次比较，并把 false 逐层传回。"
    },
    summary: {
      "core": "深度沿最深路径计算，复制和判等按顺序处理子项。",
      "relation": "hlink 表示子表入口，递归返回后继续同层。",
      "whenToUse": "处理显式、有限的嵌套结构时。",
      "whenNot": "有环且未做环检测时。",
      "pitfalls": "空表深度为 1，原子为 0。",
      "examFocus": "手算返回次序与每层最大值。",
      "realWorld": "嵌套配置的比较、复制与深度检查。"
    }
  },String.raw`
struct Value { optional<string> atom; vector<Value> items; };
int depth(const Value& x) { // @depthStart
  if(x.atom) return 0; // @atom
  int result=0; // 空表没有子项，保留 0，最后加外层括号的 1。
  for(const auto& y:x.items) result=max(result,depth(y)); // @descend
  return result+1; // @depth
}
Value copyValue(const Value& x) { // @copyStart
  Value y{x.atom,{}}; // @copy
  // 子项复制完毕后，把新值接入当前副本。
  for(const auto& item:x.items) y.items.push_back(copyValue(item)); // @copyChild
  return y; // @copyReturn
}
bool equal(const Value& a,const Value& b) { // @equalStart
  if(a.atom!=b.atom||a.items.size()!=b.items.size()) return false; // @type
  // 同层按位置比较，子调用一旦失败即可返回。
  for(size_t i=0;i<a.items.size();++i)
    if(!equal(a.items[i],b.items[i])) return false; // @compare
  return true; // @same
}
`,[genInput(),genInput('b','用于比较的表','(a, (b, c, d), ())'),pick('op','操作','depth',{depth:'计算深度',copy:'深复制',equal:'结构相等'})],({s,b,op})=>{
    const t=trace(),v=parseList(s),stack=[];
    const panel=popped=>D.callstack('调用栈（栈顶在上）',stack.map(frame=>({...frame})),
      {depthLabel:true,popped});
    const show=(mark,note)=>t(mark,note,panel());
    function enter(fn,args,mark){
      if(stack.length)stack.at(-1).state='waiting';
      const frame={fn,args,state:'active'};
      stack.push(frame);
      show(mark,'压入 '+fn+' 的栈帧。');
      return frame;
    }
    function leave(mark,value,display=value){
      const frame=stack.at(-1);
      frame.state='returning';
      frame.ret=display;
      show(mark,'子问题已算完，返回 '+display+'。');
      stack.pop();
      if(stack.length)stack.at(-1).state='active';
      t(mark,'销毁返回帧，控制权回到调用处。',panel({...frame,note:'返回值已交给调用者。'}));
      return value;
    }
    function depth(x){
      const frame=enter('depth',stringify(x),'depthStart');
      if(!Array.isArray(x))return leave('atom',0);
      let subMax=0;
      frame.locals='subMax = 0';
      for(const y of x){
        show('descend','进入子项 '+stringify(y)+'，保留父帧的最大值。');
        const d=depth(y);
        subMax=Math.max(subMax,d);
        frame.locals='子项返回 '+d+'，subMax = '+subMax;
        show('descend','将子项的返回值与当前最大值比较。');
      }
      if(stack.length===1){
        show('depth','根表的子项已经算完，当前最大子深度是 '+subMax+'。');
        t.ask({prompt:'当前这张表的深度是多少？',
          options:[
            {id:'outer',label:String(subMax+1),correct:true,why:'加上本表的一层括号。'},
            {id:'child',label:String(subMax),why:'这个值只计入最深的子项。'}
          ],
          revealNote:'本表深度 = '+subMax+' + 1 = '+(subMax+1)+'。'
        });
      }
      return leave('depth',subMax+1);
    }
    function copy(x){
      const frame=enter('copyValue',stringify(x),'copyStart');
      if(!Array.isArray(x))return leave('copyReturn',x);
      const out=[];
      show('copy','新建当前表的副本，准备逐项填入。');
      for(const item of x){
        show('copyChild','递归复制子项 '+stringify(item)+'。');
        out.push(copy(item));
        frame.locals='已填入 '+stringify(out);
        show('copyChild','把返回的子项接到当前副本末尾。');
      }
      return leave('copyReturn',out,stringify(out));
    }
    function equal(a,b){
      const frame=enter('equal',[stringify(a),stringify(b)],'equalStart');
      const isList=Array.isArray(a);
      if(isList!==Array.isArray(b)||(isList?a.length!==b.length:a!==b))return leave('type',false);
      if(isList){
        for(let i=0;i<a.length;i++){
          frame.locals='比较同层下标 '+i;
          show('compare','将对应子项成对送入递归。');
          const ok=equal(a[i],b[i]);
          frame.locals='下标 '+i+' 返回 '+ok;
          show('compare',ok?'当前子项相等，继续比较后续项。':'当前子项不等，结束本层比较。');
          if(!ok)return leave('compare',false);
        }
      }
      return leave('same',true);
    }
    const answer=op==='depth'?depth(v):op==='copy'?stringify(copy(v)):equal(v,parseList(b));
    const mark=op==='depth'?'depth':op==='copy'?'copyReturn':t.frames.at(-1).mark;
    t(mark,'根调用已返回。',panel(),facts('', ['结果',answer]));
    return t.frames;
  },'', {exercises: [
    {"type":"input","prompt":"depth(((),(a,()))) 是多少？","answer":"3","derive":"左项 () 深度为 1，右项 (a,()) 为 2，最外层再加 1。"}
  ]});

  const multi=L('multivariate-polynomial',generalized,'多元多项式的嵌套表示','167–175',{
    diagram: 'glist-nested-boxes',
    caption: '把图的外箱想成按 `z` 次数分组的箱子，往里拆两层才看到具体的数值系数。',
    problem: "六个单项式按 z 分组后，为什么最外层只剩两项？",
    points: ["三项含 z²，三项含 z。先写成 Az²+Bz，再把 A、B 按 y 的指数分组，最里层才是 x 的多项式。",
      "代入时顺序相反。x=1 时内层系数分别为 3、3、7；y=2 得 A=36、B=116；z=1 得 36+116=152。"],
    detailTitle: "逐层展开系数再代入",
    intuition: {
      "mapping": [
        [
          "按主元指数提取公因式",
          "同指数项共享一个系数子多项式"
        ],
        [
          "一元项的系数槽",
          "NUM 存常数，PTR 经 hlink 指向系数子表"
        ],
        [
          "同层项与层名",
          "tlink 连同层下一项，VAR 记变元"
        ]
      ],
      "boundary": "主元顺序固定后再分组。演示接收 x:y:z 三个指数，并按 z → y → x 构造，缺失变量用指数 0 输入。"
    },
    formal: {
      "paragraphs": "每一层都是对一个主元的一元多项式。P=Az²+Bz，A=Cy³+Dy²，B=Ey⁴+2y，其中 C=x¹⁰+2x⁸，D=3x⁸，E=x⁴+6x³。",
      "formulas": [
        {
          "expr": "P(v) = Σ coef(e) · v^e",
          "purpose": "按层分组和求值",
          "symbols": "v 为本层变元，e 为指数，coef(e) 可为低元数多项式",
          "why": "同指数项具有共同因子 v^e",
          "example": "最外层以 z 为变元，P=Az²+Bz"
        }
      ]
    },
    walkthrough: [
      "先把课件六项按 z 的指数分成 z² 和 z 两组。",
      "在 z² 组提取 y³ 和 y²，得到 C=x¹⁰+2x⁸、D=3x⁸；在 z 组得到 E=x⁴+6x³ 和常数 2。",
      "默认代入 x=1、y=2、z=1，A=36，B=116，合计 152。"
    ],
    codeGuide: {
      "vars": [
        [
          "VAR / PTR / NUM",
          "变元表头、子多项式系数、数值系数"
        ],
        [
          "exp / tlink",
          "本层指数、同层后继"
        ]
      ],
      "decisions": "代码用按指数降序的映射表达同层项序列。分组下钻对应 hlink。常数系数可以直接存，本演示按固定三层保留指数为 0 的路径，便于对照输入。"
    },
    summary: {
      "core": "每层固定一个变元，系数递归表示。",
      "relation": "推广第 3 章一元多项式的系数—指数对。",
      "whenToUse": "许多项共享主元指数时。",
      "whenNot": "只有少量固定维度的项且常直接按指数向量处理时。",
      "pitfalls": "提取 z² 后，A 中的项已没有 z。",
      "examFocus": "指出某个指数对应的系数是数值还是子表。",
      "realWorld": "符号计算中按变元组织多项式。"
    }
  },String.raw`
struct Term { double coefficient; array<int,3> exponent; };
struct Poly {
  double number=0;
  map<int,Poly,greater<int>> terms;
};
void insert(Poly& p,const Term& t,int k) { // @start
  // 本层按主元指数分组，最后一层累加数值系数。
  if(k<0) p.number+=t.coefficient; // @num
  else insert(p.terms[t.exponent[k]],t,k-1); // @ptr
}
double evaluate(const Poly& p,int k,const array<int,3>& value) {
  if(k<0)return p.number;
  double result=0; // @eval
  // 先求系数子表的值，再乘本层变元的幂。
  for(const auto& [e,sub]:p.terms)
    result+=pow(value[k],e)*evaluate(sub,k-1,value);
  return result; // @done
}
`,[ascii('terms','各项（系数:x次:y次:z次）','1:10:3:2 2:8:3:2 3:8:2:2 1:4:4:1 6:3:4:1 2:0:1:1',130),
    int('x','x',1,-3,3),int('y','y',2,-3,3),int('z','z',1,-3,3)],({terms,x,y,z})=>{
    const a=D.words(terms,10,20).map(s=>{
      check(/^-?\d{1,3}(?:\.\d{1,2})?(?::\d{1,2}){3}$/.test(s),'每项格式为 系数:x次:y次:z次。');
      const [v,i,j,k]=s.split(':').map(Number);
      check([i,j,k].every(e=>e<=10),'每个变量的指数应在 0 与 10 之间。');
      return [v,[i,j,k]];
    });
    check(a.length>0,'请至少输入一项。');
    const t=trace(), p=new Map(), refs=[];
    const show=(mark,note)=>t(mark,note,table('嵌套结点',['外层 z','中层 y','内层 x','系数 / 去向'],refs),
      facts('', ['外层变元','z'],['x',x],['y',y],['z',z]));
    t('start','建立 var=z 的外层表。',facts('', ['待分组项',a.length]));
    for(const [v,[i,j,k]] of a){
      if(!p.has(k)){
        p.set(k,new Map());refs.push([k,'var=y','—','hlink → y 子表']);show('ptr','z 指数 '+k+' 新建 y 子表。');
      }
      const Y=p.get(k);
      if(!Y.has(j)){
        Y.set(j,new Map());refs.push([k,j,'var=x','hlink → x 子表']);show('ptr','y 指数 '+j+' 新建 x 子表。');
      }
      const X=Y.get(j);
      X.set(i,(X.get(i)??0)+v);
      const found=refs.find(r=>r[0]===k&&r[1]===j&&r[2]===i);
      if(found)found[3]=X.get(i);else refs.push([k,j,i,X.get(i)]);
      show('num','同指数三元组的系数合并到 num 结点。');
    }
    let result=0;
    for(const [k,Y] of [...p].sort((a,b)=>b[0]-a[0])){
      let yResult=0;
      for(const [j,X] of [...Y].sort((a,b)=>b[0]-a[0])){
        let xResult=0;
        for(const [i,c] of [...X].sort((a,b)=>b[0]-a[0]))xResult+=c*x**i;
        yResult+=xResult*y**j;
      }
      result+=yResult*z**k;
      t('eval','求出 z^'+k+' 的系数 '+yResult+' 后累加。',facts('', ['当前和',result]));
    }
    t('done','逐层代入完毕。',facts('', ['P(x,y,z)',result]));
    return t.frames;
  },'例如二元项 3x²y² 写成 3:2:2:0。不同项之间用空格分隔。', {exercises: [
    {"type":"input","prompt":"对课件 P，z² 的系数 A(x,y) 中，y² 的系数含 x 的几次幂？","answer":"8","derive":"A=(x¹⁰+2x⁸)y³+3x⁸y²，y² 的系数为 3x⁸。"}
  ]});

  D.chapters[5] = [strBasics,strStorage,stringSymbols,stringOps,name,stringClass,strclassClassDef,strclassCtorsDtor,strclassAssignAccess,strclassCopySub,strclassInsertDelete,strclassOps,bf,kmp,wildcard,address,sparseTriples,
    simpleTranspose,fastTranspose,cross,glist,generalNodes,generalRec,multi];
})(globalThis.DS);

