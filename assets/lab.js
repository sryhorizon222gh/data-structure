(function () {
  "use strict";

  class InputError extends Error {}
  function requireInput(ok, message) {
    if (!ok) throw new InputError(message);
  }

  const split = value => value.trim() ? value.trim().split(/[\s,，]+/u) : [];
  const text = (key, label, value, max = 110) => ({key, label, value, max});
  const ascii = (key, label, value, max = 36) => ({key, label, value, max, ascii: true});
  const list = (key, label, value, max = 12) => ({key, label, value, maxItems: max, max: 200});
  const int = (key, label, value, min = 0, max = 1000) => ({key, label, value, min, high: max});
  const pick = (key, label, value, options) => ({key, label, value, options});
  const words = (source, max = 16, width = 12) => {
    const values = split(source);
    requireInput(values.length <= max && values.every(x => x.length <= width),
      '最多 ' + max + ' 项，每项最多 ' + width + ' 个字符。');
    return values;
  };

  function read(field, value) {
    if (field.options) return value;
    if (field.min !== undefined) {
      const n = Number(value);
      requireInput(value.trim() && Number.isInteger(n) && n >= field.min && n <= field.high,
        field.label + '请输入 ' + field.min + ' 到 ' + field.high + ' 之间的整数。');
      return n;
    }
    requireInput(value.length <= field.max, field.label + '最多 ' + field.max + ' 个字符。');
    if (field.ascii) requireInput(/^[\x20-\x7e]*$/.test(value), field.label + '仅接受可打印 ASCII 字符。');
    if (field.maxItems === undefined) return value;
    const values = split(value);
    requireInput(values.length <= field.maxItems && values.every(v => /^[-+]?\d+$/.test(v) && Math.abs(+v) <= 99999),
      field.label + '请用逗号或空格分隔整数，最多 ' + field.maxItems + ' 项，每项绝对值不超过 99999。');
    return values.map(Number);
  }

  function compileCode(code) {
    const marks = {};
    const lines = code.trim().split('\n').map((line, index) => line.replace(/\s*\/\/ @([\w,]+)$/, (_, keys) => {
      keys.split(',').forEach(key => { (marks[key] ??= []).push(index + 1); });
      return '';
    }));
    return {lines, marks};
  }

  function v3Lesson(config) {
    const {code, fields = [], ...content} = config;
    return {...content, v3: true, fields, ...(code == null ? {lines: [], marks: {}} : compileCode(code))};
  }

  function lesson(id, group, title, pages, principle, code, fields, run, hint = '', extra = null) {
    const {lines, marks} = compileCode(code);
    const result = {id, group, title, pages, principle, lines, marks, fields, run, hint};
    if (extra) {
      if (extra.exercises !== undefined) result.exercises = extra.exercises;
      if (extra.presets !== undefined) result.presets = extra.presets;
      if (extra.story !== undefined) result.story = extra.story;
      if (extra.keyLines !== undefined) result.keyLines = extra.keyLines;
      if (extra.mode !== undefined) result.mode = extra.mode;
      if (extra.slider !== undefined) result.slider = extra.slider;
      if (extra.codeBoundary !== undefined) result.codeBoundary = extra.codeBoundary;
      if (extra.followUps !== undefined) result.followUps = extra.followUps;
    }
    return result;
  }

  function trace() {
    const frames = [];
    const add = (mark, note, ...panels) => frames.push({mark, note, panels});
    add.frames = frames;
    add.pin = label => {
      frames[frames.length - 1].pin = label;
      return add;
    };
    add.startAt = () => {
      frames.initial = frames.length - 1;
      return add;
    };
    // Preserved in data for compatibility; V2.1 never blocks or prompts quizzes.
    add.ask = quiz => {
      frames[frames.length - 1].quiz = quiz;
      return add;
    };
    add.pickAction = config => {
      frames[frames.length - 1].pickAction = config;
      return add;
    };
    return add;
  }

  const show = value => value === null || value === undefined ? '·' : value === ' ' ? '␠' : String(value);

  function row(title, values, active = [], tags = {}, linked = false, tones = {}) {
    const selected = Array.isArray(active) ? active : [active];
    return {kind: 'row', title, linked, items: Array.from(values, (value, i) =>
      ({value: show(value), tag: tags[i] ?? String(i), active: selected.includes(i), tone: tones[i] || ''}))};
  }

  function ring(title, slots, options = {}) {
    return {kind: 'ring', title, slots: Array.from(slots, show),
      front: options.front ?? -1, rear: options.rear ?? -1,
      active: Array.isArray(options.active) ? options.active : (options.active === undefined ? [] : [options.active]),
      tones: options.tones || {}, note: options.note || '', arrow: options.arrow || null};
  }

  function table(title, headers, values, active = -1, options = {}) {
    return {kind: 'table', title, headers, values: Array.from(values, r => Array.from(r, show)), active, options};
  }

  const nodes = (title, items, options = {}) => ({kind: 'nodes', title, items, options});
  const callstack = (title, frames, options = {}) => ({kind: 'callstack', title, frames, options});
  const compare = (title, left, right, summary = '') => ({kind: 'compare', title, left, right, summary});
  const align = (title, tracks, options = {}) => ({kind: 'align', title, tracks, options});
  const mem = (title, boxes, options = {}) => ({kind: 'mem', title, boxes, options});
  const curve = (title, spec) => ({kind: 'curve', title, spec});
  const nest = (title, tree, options = {}) => ({kind: 'nest', title, tree, options});
  const treeSvg = (title, spec) => ({kind: 'treeSvg', title, spec});

  function facts(title, ...entries) {
    return {kind: 'facts', title, entries: entries.map(([key, value]) => [key, show(value)])};
  }

  function graph(title, ids, edges, options = {}) {
    return {kind: 'graph', title, ids: [...ids], edges: edges.map(e => [...e]),
      active: [...(options.active || [])], chosen: [...(options.chosen || [])],
      done: [...(options.done || [])], changed: [...(options.changed || [])],
      bad: [...(options.bad || [])], dashedEdges: [...(options.dashedEdges || [])],
      edgeTones: options.edgeTones || {},
      directed: Boolean(options.directed), positions: options.positions || null,
      labels: options.labels || null, note: options.note || ''};
  }

  function graphData(labels, edgeText, directed, weighted = true) {
    const ids = words(labels, 10, 8);
    requireInput(new Set(ids).size === ids.length && ids.every(id => !id.includes(':')),
      '顶点名必须唯一，且不可包含冒号。');
    const tokens = split(edgeText);
    requireInput(tokens.length <= 24, '最多输入 24 条边。');
    const used = new Set();
    const edges = tokens.map(token => {
      const [u, v, w, extra] = token.split(':');
      requireInput(ids.includes(u) && ids.includes(v) && u !== v && extra === undefined,
        '边格式为 起点:终点:权值，顶点必须存在，且起点与终点不同。');
      requireInput(w === undefined || (weighted && /^-?\d+$/.test(w) && Math.abs(+w) <= 9999),
        weighted ? '权值必须是 −9999 至 9999 之间的整数。' : '此处输入无权边，格式为 起点:终点。');
      const key = (directed ? [u, v] : [u, v].sort()).join(':');
      requireInput(!used.has(key), '同一条边只能输入一次。');
      used.add(key);
      return [u, v, w === undefined ? 1 : +w];
    });
    const neighbors = ids.map(() => []);
    edges.forEach(([u, v, w], k) => {
      neighbors[ids.indexOf(u)].push([ids.indexOf(v), w, k]);
      if (!directed) neighbors[ids.indexOf(v)].push([ids.indexOf(u), w, k]);
    });
    return {ids, edges, neighbors};
  }

  function matrix(source) {
    requireInput(source.trim(), '请输入矩阵，每行用分号分隔。');
    const values = source.split(/[;；]/).map(split);
    const width = values[0].length;
    requireInput(values.length <= 7 && width >= 1 && width <= 8 &&
      values.every(r => r.length === width && r.every(v => /^[-+]?\d+$/.test(v) && Math.abs(+v) <= 999)),
      '矩阵须有 1–7 行、1–8 列。每行列数相同，元素须为 −999 到 999 的整数。');
    return values.map(r => r.map(Number));
  }

  const cppHeaders = [
    'algorithm', 'array', 'cassert', 'cctype', 'cmath', 'cstring', 'fstream', 'functional', 'iostream', 'limits',
    'list', 'map', 'optional', 'queue', 'stdexcept', 'string', 'unordered_map', 'utility', 'vector'
  ];
  globalThis.DS = {
    InputError, require: requireInput, split, words, text, ascii, list, int, pick, read,
    lesson, v3Lesson, ch06: {}, widgets: {}, trace, row, ring, table, nodes, callstack, compare, align, mem, curve, nest, treeSvg,
    facts, graph, graphData, matrix, cppHeaders, chapters: {}
  };
  globalThis.DS.ch06Add = obj => { globalThis.DS.ch06[obj.id] = obj; return obj; };
})();
