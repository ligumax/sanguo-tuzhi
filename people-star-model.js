/* Source-aware graph queries and deterministic layouts. */
(function (scope) {
  const categories = [
    { id: 'family', name: '亲族与结义', color: '#c7a37d', test: /父|母|兄|弟|夫妻|婚|结义/ },
    { id: 'healing', name: '医者与求医', color: '#8bb9a6', test: /医|诊|刮骨|迎医|赠书|照护|延请/ },
    { id: 'mentoring', name: '师友与举荐', color: '#a9b5ca', test: /师徒|举荐|引荐|推荐|征辟|旧识|友人/ },
    { id: 'service', name: '君臣与同僚', color: '#c7be91', test: /君臣|主从|同僚|追随|归附|辅政/ },
    {
      id: 'conflict',
      name: '对阵与分合',
      color: '#c98d7d',
      test: /交战|对阵|对峙|冲突|政变|废立|争|受降|投降|反抗|擒释/,
    },
    { id: 'exchange', name: '往来与谋议', color: '#91b5bd', test: /.*/ },
  ];
  const category = (e) => categories.find((c) => c.test.test(e.type));
  const hash = (s) => [...s].reduce((n, c) => (Math.imul(n, 31) + c.codePointAt(0)) >>> 0, 17);
  function readFilters(query, { periods, periodGroups = [], range }) {
    function number(key, min, max) {
      const input = query.get(key),
        n = Number(input);
      return /^\d+$/.test(input) && Number.isInteger(n) && n >= min && n <= max ? String(n) : 'all';
    }
    let layer = query.get('layer');
    let period =
      periods.find((p) => p.name === query.get('period')) ||
      periodGroups.find((g) => g.id === query.get('period')) ||
      null;
    let year = number('year', ...range),
      chapter = number('chapter', 1, 120);
    // A specific year takes precedence over a conflicting period.
    if (period && year !== 'all' && (+year < period.start || +year > period.end)) period = null;
    if (
      layer === 'novel' ||
      (layer !== 'official_history' && chapter !== 'all' && !period && year === 'all')
    ) {
      layer = 'novel';
      year = 'all';
      period = null;
    } else {
      layer = period || year !== 'all' || layer === 'official_history' ? 'official_history' : 'both';
      chapter = 'all';
    }
    return { layer, period, year, chapter, onlyLinked: query.get('linked') === '1' };
  }
  function filterEdges(edges, { layer = 'both', year = 'all', chapter = 'all', period = null }) {
    // Filter before combining a pair. Evidence from different dates or source
    // layers cannot be combined to satisfy the same query.
    const from = Math.max(period?.start ?? -Infinity, year === 'all' ? -Infinity : +year);
    const to = Math.min(period?.end ?? Infinity, year === 'all' ? Infinity : +year);
    const dated = !!period || year !== 'all';
    return edges.filter((e) => {
      if (layer !== 'both' && layer !== e.layer) return false;
      if (chapter !== 'all') return !dated && e.layer === 'novel' && e.chapters.includes(+chapter);
      if (!dated) return true;
      return (
        from <= to &&
        e.layer === 'official_history' &&
        e.timePrecision !== 'unknown' &&
        Number.isInteger(e.startYear) &&
        Number.isInteger(e.endYear) &&
        e.startYear <= to &&
        e.endYear >= from
      );
    });
  }
  function groupPairs(edges) {
    const map = new Map();
    for (const e of edges) {
      const [from, to] = [e.from, e.to].sort(),
        id = from + '|' + to;
      if (!map.has(id)) map.set(id, { id, from, to, edges: [] });
      map.get(id).edges.push(e);
    }
    return [...map.values()].map((p) => ({
      ...p,
      category: category(p.edges[0]),
      mixed: new Set(p.edges.map((e) => e.layer)).size > 1,
    }));
  }
  function neighbors(id, pairs) {
    return pairs
      .filter((p) => p.from === id || p.to === id)
      .map((p) => ({ id: p.from === id ? p.to : p.from, pair: p }));
  }
  // Editorial opening positions keep familiar names legible, not factions or geography.
  const opening = {
    'cao-cao': [-0.55, -0.33],
    'liu-bei': [-0.1, 0.1],
    'zhuge-liang': [0.23, -0.22],
    'sun-quan': [0.62, 0.15],
    'guan-yu': [-0.4, 0.35],
    'zhao-yun': [0.26, 0.49],
    'zhang-fei': [-0.08, 0.67],
    'sima-yi': [-0.57, 0.58],
    'cao-pi': [-0.79, 0.04],
    'zhou-yu': [0.5, -0.56],
    'lu-su': [0.79, -0.22],
  };
  function sphere(people, pairs, G, { person = null, onlyLinked = false, restricted = false } = {}) {
    const linked = new Set(pairs.flatMap((p) => [p.from, p.to])),
      near = new Set(neighbors(person, pairs).map((n) => n.id));
    const ordered = [...people].sort((a, b) => hash(a.id) - hash(b.id) || a.id.localeCompare(b.id));
    const nodes = ordered
      .map((p, i) => {
        const xy = opening[p.id],
          v = xy ? [...xy, Math.sqrt(1 - xy[0] ** 2 - xy[1] ** 2)] : G.fibonacci(i, ordered.length);
        const center = p.id === person,
          neighbor = near.has(p.id),
          unlinked = !linked.has(p.id);
        return {
          id: p.id,
          v,
          center,
          neighbor,
          anchor: !!p.core,
          unlinked,
          color: center
            ? '#eddbac'
            : neighbor
              ? '#b7d4c2'
              : p.core
                ? '#bacdca'
                : unlinked
                  ? '#bcae84'
                  : '#cdbc8e',
        };
      })
      .filter((n) => (restricted ? linked.has(n.id) : !onlyLinked || !n.unlinked || n.center));
    const groups = [...linked]
      .map((id) => ({ id, degree: neighbors(id, pairs).length }))
      .sort((a, b) => b.degree - a.degree || a.id.localeCompare(b.id))
      .slice(0, 6);
    return {
      nodes,
      labels: [],
      groups,
      linked: linked.size,
      unlinked: people.length - linked.size,
      neighbors: near.size,
    };
  }
  function facing(v) {
    return { yaw: -Math.atan2(v[0], v[2]), pitch: Math.atan2(v[1], Math.hypot(v[0], v[2])) };
  }
  const model = {
    categories,
    category,
    hash,
    readFilters,
    filterEdges,
    groupPairs,
    neighbors,
    sphere,
    facing,
  };
  scope.SANGUO_STAR_MODEL = model;
})(typeof window === 'object' ? window : globalThis);
