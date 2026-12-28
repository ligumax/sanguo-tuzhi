/* A continuous celestial sphere; selection changes emphasis and camera, never positions. */
window.SANGUO_STAR = (() => {
  const data = window.SANGUO_PEOPLE,
    P = data.people,
    M = window.SANGUO_STAR_MODEL,
    G = window.SANGUO_SPHERE;
  const U = () => window.SANGUO_PEOPLE_UI;
  const timeline = window.SANGUO_TIMELINE;
  const periods = [...timeline.periodGroups, ...timeline.periods];
  const periodKey = (p) => p?.id || p?.name || 'all';
  const periodLabel = (p) => p.label || `${p.name} ${p.start}–${p.end}`;
  const periodOption = (p) => `<option value="${esc(periodKey(p))}">${esc(periodLabel(p))}</option>`;
  const selectedPeriod = () =>
    state.period || timeline.periods.find((p) => p.start <= +state.year && +state.year <= p.end);
  const restricted = () => !!state.period || state.year !== 'all' || state.chapter !== 'all';
  const filtered = () => restricted() || state.layer !== 'both' || state.onlyLinked;
  const scopeLabel = () =>
    state.chapter !== 'all'
      ? `演义第 ${state.chapter} 回`
      : state.year !== 'all'
        ? `${state.year} 年 · ${selectedPeriod().name}`
        : state.period
          ? periodLabel(state.period)
          : state.layer === 'novel'
            ? '小说关系'
            : state.layer === 'official_history'
              ? '正史关系'
              : '全部关系';
  function years() {
    const [start, end] = state.period ? [state.period.start, state.period.end] : timeline.range;
    return Array.from({ length: end - start + 1 }, (_, i) => start + i);
  }
  let state,
    root,
    svg,
    plane,
    abort,
    input,
    resizeObserver,
    intersectionObserver,
    frame = 0,
    lastTime = 0;
  let camera,
    scene,
    nodes = [],
    links = [],
    labels = [],
    projectedNodes = [],
    projectedEdges = [],
    hover = null,
    pointer = null;
  let inside = false,
    keyboard = false,
    inView = true,
    drag = null,
    pointers = new Map(),
    transition = null,
    trail = [],
    noticeTimer;
  const esc = (s) => U().esc(s),
    byId = (id) => U().byId(id),
    name = (id) => U().label(byId(id));
  const pathOf = (ps) => ps.map((p, i) => `${i ? 'L' : 'M'}${p.x.toFixed(2)},${p.y.toFixed(2)}`).join('');
  function page() {
    return `<section class="star-atlas relationship-atlas atlas-sphere" aria-label="群英星图">
    <div class="atlas-toolbar"><label class="atlas-search"><span aria-hidden="true">⌕</span><input id="star-search" type="search" placeholder="寻找人物，例如华佗…" aria-label="搜索所有人物" autocomplete="off" spellcheck="false"><div id="star-search-results" class="atlas-search-results" hidden></div></label>
    <div class="atlas-filters">
      <label id="atlas-layer-label">依据<select id="star-layer"><option value="both">史实与演义</option><option value="official_history">正史关系</option><option value="novel">小说关系</option></select></label>
      <label id="atlas-period-label">时期<select id="star-period">
        <option value="all">全部时期</option>
        <optgroup label="两大时段">${timeline.periodGroups.map(periodOption).join('')}</optgroup>
        <optgroup label="十个时期">${timeline.periods.map(periodOption).join('')}</optgroup>
      </select></label>
      <label id="atlas-year-label">年份<select id="star-year"></select></label>
      <label id="atlas-chapter-label" hidden>回目<select id="star-chapter"><option value="all">全部回目</option>${Array.from({ length: 120 }, (_, i) => `<option value="${i + 1}">第 ${i + 1} 回</option>`).join('')}</select></label>
      <button type="button" id="star-clear" data-clear-filter>清除筛选</button>
    </div></div>
    <div class="atlas-work"><div class="star-stage"><div class="atlas-atmosphere" aria-hidden="true"></div>
    <header class="atlas-scene-heading"><div class="atlas-breadcrumb"><button id="atlas-back" aria-label="返回上一次视图" disabled>←</button><button id="star-reset">全景星球</button><span id="atlas-breadcrumb" aria-live="polite"></span></div><span id="star-stat" role="status"></span></header>
    <div id="atlas-scene-caption" class="atlas-scene-caption"></div>
    <svg id="star-svg" role="group" tabindex="0" aria-label="立体人物关系图。拖动旋转，方向键转动；停稳后读取关系，点击人物聚焦。触屏轻点关系可直接展开。"><g id="star-plane"></g></svg>
    <div id="star-tooltip" class="star-tooltip" role="tooltip" hidden></div>
    <div id="atlas-empty" class="atlas-empty" hidden></div>
    <div class="atlas-bottom"><div class="atlas-zoom"><button id="star-out" aria-label="缩小星图">−</button><output id="star-zoom">100%</output><button id="star-in" aria-label="放大星图">＋</button><button id="star-fit" aria-label="复位当前视角">↺</button></div><button id="star-pause" aria-pressed="false"><span aria-hidden="true">Ⅱ</span> 暂停旋转</button><span id="star-motion"></span></div>
    <p class="atlas-gesture">拖动旋转 · 停稳读线 · 点圆点或姓名展开</p><div id="star-announcement" class="sr-only" aria-live="polite"></div></div>
    <aside id="star-reading" class="star-reading" aria-label="人物与关系阅读"></aside></div>
    <footer class="atlas-footer"><div class="atlas-edge-key"><span><i></i>正史</span><span><i class="novel"></i>演义</span><span><i class="mixed"></i>多条依据</span></div><label class="atlas-unlinked"><input id="atlas-unlinked" type="checkbox">只看已有关系的人物 <span id="atlas-unlinked-count"></span></label><span class="atlas-layout-note">球面位置仅为阅读布局，不代表地理或阵营；未连线表示暂无收录的关系</span></footer>
    <p id="atlas-notice" class="atlas-notice" role="status" hidden></p>
    <details class="atlas-help"><summary>如何阅读这幅星图</summary><p>星点代表名录条目，包括人物、名号与群体，大星点表示已有档案或关系，小星点仍可点击。点击圆点或姓名后立即展开当前筛选下的直接关系，保留完整球体；同一对人物的多条记载合并为一束线，点击后分别阅读。未连线表示资料尚未整理，不能据此判断人物没有交往。</p><p>全景默认缓慢自转，球体内停驻，周围空白处继续旋转。点击圆点、姓名或侧栏人物后，球体会平滑转动，让目标来到正中央；再次点击当前人物也可归中。关系立即展开，星点不会重新排列。需要静止阅读时可暂停旋转。已选人物的关系持续显示，拖动时暂时收起；移动时清除悬停提示，停稳后高亮一束关系；触屏轻点即可展开。</p><p>小说按回目阅读。选定时期后，星图只展示与这段时间有交集的正史关系，还可缩小到其中一年。关系档案保留原来的起止年。年代未详的记载仅在不限时期与年份时显示。完整名录始终可搜索。</p></details></section>`;
  }
  function sync() {
    const q = new URLSearchParams({ view: 'atlas' });
    if (state.focus) q.set('person', state.person);
    if (state.layer !== 'both') q.set('layer', state.layer);
    if (state.period) q.set('period', periodKey(state.period));
    if (state.year !== 'all') q.set('year', state.year);
    if (state.chapter !== 'all') q.set('chapter', state.chapter);
    if (state.onlyLinked) q.set('linked', '1');
    history.replaceState(null, '', `#/people?${q}`);
    for (const tab of root.closest('.people-world').querySelectorAll('[data-people-view]')) {
      const view = tab.dataset.peopleView,
        query = new URLSearchParams({ view });
      if (selectedPeriod()) query.set('period', periodKey(selectedPeriod()));
      tab.href = view === 'atlas' ? location.hash : `#/people?${query}`;
    }
  }
  function notify(message) {
    const el = root.querySelector('#atlas-notice');
    el.textContent = message;
    el.hidden = false;
    clearTimeout(noticeTimer);
    noticeTimer = setTimeout(() => {
      if (root) el.hidden = true;
    }, 5500);
  }
  function remember() {
    trail.push({ ...state, pair: null });
    if (trail.length > 24) trail.shift();
  }
  function updateFilters() {
    const novel = state.layer === 'novel';
    root.querySelector('#star-layer').value = state.layer;
    root.querySelector('#star-period').value = periodKey(state.period);
    const year = root.querySelector('#star-year');
    if (year.dataset.period !== periodKey(state.period)) {
      year.dataset.period = periodKey(state.period);
      year.innerHTML =
        '<option value="all">全部年份</option>' +
        years()
          .map((y) => `<option value="${y}">${y} 年</option>`)
          .join('');
    }
    year.value = state.year;
    root.querySelector('#star-chapter').value = state.chapter;
    root.querySelector('#atlas-period-label').hidden = novel;
    root.querySelector('#atlas-year-label').hidden = novel;
    root.querySelector('#atlas-chapter-label').hidden = !novel;
    root.querySelector('#atlas-unlinked').checked = state.onlyLinked || restricted();
    root.querySelector('#atlas-unlinked').disabled = restricted();
    root.querySelector('#star-clear').disabled = !filtered();
    root.querySelector('#atlas-back').disabled = !trail.length;
  }
  function makeScene() {
    const edges = M.filterEdges(data.relationships, state),
      pairs = M.groupPairs(edges),
      limited = restricted();
    const layout = M.sphere(P, pairs, G, {
      person: state.focus ? state.person : null,
      onlyLinked: state.onlyLinked,
      restricted: limited,
    });
    if (state.focus && limited && !pairs.some((p) => p.from === state.person || p.to === state.person)) {
      layout.nodes = [];
      layout.groups = [];
    }
    const ids = new Set(layout.nodes.map((n) => n.id));
    return {
      ...layout,
      pairs: pairs.filter(
        (p) =>
          ids.has(p.from) &&
          ids.has(p.to) &&
          (state.focus ? p.from === state.person || p.to === state.person : true),
      ),
      allPairs: pairs,
      edgeCount: edges.length,
    };
  }
  function draw(animate = false) {
    input?.clear();
    setHover(null);
    scene = makeScene();
    const duration = matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 700;
    const selected = scene.nodes.find((n) => n.center),
      target = selected ? M.facing(selected.v) : { yaw: 0, pitch: 0 };
    const delta = Math.atan2(Math.sin(target.yaw - state.yaw), Math.cos(target.yaw - state.yaw));
    transition =
      animate && duration
        ? {
            start: performance.now(),
            duration,
            yaw: state.yaw,
            pitch: state.pitch,
            toYaw: state.yaw + delta,
            toPitch: target.pitch,
          }
        : null;
    if (animate && !duration) {
      state.yaw = target.yaw;
      state.pitch = target.pitch;
    }
    nodes = scene.nodes.map((n) => ({
      ...n,
      p: byId(n.id),
      dotRadius: n.center ? 7 : n.anchor ? 4.6 : n.neighbor ? 3.8 : n.unlinked ? 1.45 : 2.1,
      glimmer: M.hash(n.id) % 9 === 0,
      phase: M.hash(n.id) % 67,
    }));
    const glowClasses = (n) =>
      `${n.center ? 'is-center' : ''} ${n.anchor ? 'is-anchor' : ''} ${n.neighbor ? 'is-neighbor' : ''} ${n.glimmer ? 'has-glimmer' : ''}`;
    const lightStyle = (n) =>
      `--node-color:${n.color};--glimmer-duration:${3.4 + n.phase * 0.04}s;--glimmer-delay:${-n.phase * 0.13}s`;
    // Light is painted below every relationship and name; it never changes a hit target.
    plane.innerHTML = `<defs>
      <radialGradient id="atlas-orb-wash"><stop offset="0" stop-color="#47736a" stop-opacity=".025"/><stop offset=".82" stop-color="#638775" stop-opacity=".025"/><stop offset=".94" stop-color="#a5c0a4" stop-opacity=".1"/><stop offset=".982" stop-color="#e0d49e" stop-opacity=".28"/><stop offset="1" stop-color="#c9d3a7" stop-opacity=".03"/></radialGradient>
      <radialGradient id="atlas-star-glow"><stop offset="0" stop-color="#fff5d3" stop-opacity=".95"/><stop offset=".12" stop-color="#f5dfaa" stop-opacity=".72"/><stop offset=".3" stop-color="#e3cc8f" stop-opacity=".3"/><stop offset=".6" stop-color="#bfbd8d" stop-opacity=".07"/><stop offset="1" stop-color="#b6bc93" stop-opacity="0"/></radialGradient>
      <radialGradient id="atlas-orb-aura"><stop offset=".85" stop-color="#c6c796" stop-opacity="0"/><stop offset=".92" stop-color="#e3d7a1" stop-opacity=".1"/><stop offset=".953" stop-color="#eadca9" stop-opacity=".24"/><stop offset=".975" stop-color="#acc9ad" stop-opacity=".11"/><stop offset="1" stop-color="#8eaf9b" stop-opacity="0"/></radialGradient>
      <radialGradient id="atlas-orb-far"><stop offset=".76" stop-color="#83b4a4" stop-opacity="0"/><stop offset=".865" stop-color="#85b4a3" stop-opacity=".12"/><stop offset=".9" stop-color="#99c4af" stop-opacity=".13"/><stop offset=".95" stop-color="#689e94" stop-opacity=".045"/><stop offset="1" stop-color="#689e94" stop-opacity="0"/></radialGradient>
      <linearGradient id="atlas-rim-light" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#f6e3aa" stop-opacity=".85"/><stop offset=".45" stop-color="#b7d9bf" stop-opacity=".48"/><stop offset=".7" stop-color="#9db7a5" stop-opacity=".13"/><stop offset="1" stop-color="#dec990" stop-opacity=".4"/></linearGradient>
    </defs><g class="atlas-orb" aria-hidden="true"><circle data-radius="1.15" fill="url(#atlas-orb-far)"/><circle class="atlas-orb-aura" data-radius="1.05" fill="url(#atlas-orb-aura)"/><circle fill="url(#atlas-orb-wash)"/><circle class="atlas-orb-rim" fill="none"/></g>
    <g class="atlas-stellar-glows" aria-hidden="true">${nodes
      .filter((n) => n.center || n.anchor || n.neighbor || n.glimmer)
      .map(
        (n) =>
          `<g class="atlas-glow ${glowClasses(n)}" data-glow-person="${n.id}" style="${lightStyle(n)}"><circle class="atlas-node-halo" r="${n.center ? 44 : n.anchor ? 30 : n.neighbor ? 24 : 13}"/></g>`,
      )
      .join(
        '',
      )}</g><g class="atlas-links">${scene.pairs.map((p) => `<g data-pair="${p.id}" class="atlas-link ${p.edges.length > 1 ? 'mixed' : p.edges[0].layer === 'novel' ? 'novel' : 'history'}" role="button" tabindex="-1" aria-label="${esc(name(p.from) + '与' + name(p.to))}，${p.edges.length}条关系依据"><path/></g>`).join('')}</g><g class="atlas-cluster-labels" aria-hidden="true">${scene.labels.map((l) => `<text fill="${l.color}" text-anchor="middle">${esc(l.text)}</text>`).join('')}</g><path class="star-edge-highlight" aria-hidden="true"/><g class="atlas-nodes">${nodes.map((n) => `<g class="atlas-node ${n.center ? 'is-center' : ''} ${n.anchor ? 'is-anchor' : ''} ${n.unlinked ? 'is-unlinked' : ''} ${n.neighbor ? 'is-neighbor' : ''} ${n.glimmer ? 'has-glimmer' : ''}" data-person="${n.id}" style="${lightStyle(n)}" role="button" tabindex="${n.center || n.anchor ? '0' : '-1'}" aria-label="${esc(U().label(n.p))}，${U().status(n.p)}"><circle class="atlas-node-ring" r="${n.center ? 17 : n.anchor ? 10 : n.neighbor ? 7 : 0}"/><circle class="atlas-node-dot" r="${n.dotRadius}"/><text text-anchor="middle">${esc(U().label(n.p))}</text></g>`).join('')}</g>`;
    const glows = new Map(
      [...plane.querySelectorAll('[data-glow-person]')].map((el) => [el.dataset.glowPerson, el]),
    );
    nodes.forEach((n, i) => {
      n.el = plane.querySelector('.atlas-nodes').children[i];
      n.label = n.el.querySelector('text');
      n.glow = glows.get(n.id);
    });
    const positions = new Map(nodes.map((n) => [n.id, n]));
    links = scene.pairs.map((p, i) => ({
      ...p,
      a: positions.get(p.from),
      b: positions.get(p.to),
      arc: G.arc(positions.get(p.from).v, positions.get(p.to).v),
      el: plane.querySelector('.atlas-links').children[i],
    }));
    labels = scene.labels.map((l, i) => ({
      ...l,
      el: plane.querySelector('.atlas-cluster-labels').children[i],
    }));
    root.classList.toggle('atlas-focused', state.focus);
    root.querySelector('#atlas-breadcrumb').textContent = state.focus ? ' / ' + name(state.person) : '';
    root.querySelector('#star-stat').textContent = state.focus
      ? `${M.neighbors(state.person, scene.allPairs).length} 位关联人物 · ${scene.pairs.reduce((n, p) => n + p.edges.length, 0)} 条依据`
      : `${scene.nodes.length} / ${P.length} 个条目 · ${scene.edgeCount} 条关系`;
    root.querySelector('#atlas-unlinked-count').textContent = '(' + scene.linked + ')';
    root.querySelector('#atlas-scene-caption').innerHTML = state.focus
      ? `<span>一人所遇，见一段时代</span><strong>${esc(name(state.person))}<small>的关系</small></strong>`
      : '<span>一人一星 · 万千相遇</span><strong>群英天球</strong>';
    const empty = root.querySelector('#atlas-empty');
    empty.hidden = scene.nodes.length > 0;
    empty.innerHTML = empty.hidden
      ? ''
      : `<h3>${state.focus ? esc(name(state.person)) + '在此范围内' : ''}暂无已整理关系</h3>
      <p>${esc(scopeLabel())} · ${state.chapter !== 'all' ? '可改选其他回目。' : '可改选时期或年份。年代不详的关系未列入。'}</p>
      <button data-clear-filter>查看全部关系</button>`;
    updateFilters();
    measure();
    panel();
    sync();
    input?.resume(pointer);
    motion();
  }
  function position(n) {
    return n.v;
  }
  function measure() {
    if (!svg) return;
    const r = svg.getBoundingClientRect();
    if (!r.width || !r.height) return;
    svg.setAttribute('viewBox', `0 0 ${r.width} ${r.height}`);
    camera = {
      cx: r.width / 2,
      cy: r.height / 2 + (r.width < 500 ? -6 : 5),
      radius: Math.min(r.width * 0.415, (r.height - 125) * 0.49) * state.zoom,
      yaw: state.yaw,
      pitch: state.pitch,
    };
    root.querySelector('#star-zoom').textContent = Math.round(state.zoom * 100) + '%';
    render();
  }
  function render() {
    if (!plane || !camera) return;
    if (transition) {
      const t = Math.min(1, (performance.now() - transition.start) / transition.duration),
        ease = t * t * (3 - 2 * t);
      state.yaw = transition.yaw + (transition.toYaw - transition.yaw) * ease;
      state.pitch = transition.pitch + (transition.toPitch - transition.pitch) * ease;
      if (t === 1) transition = null;
    }
    camera.yaw = state.yaw;
    camera.pitch = state.pitch;
    const orbRadius = (camera.radius * 3.8) / Math.sqrt(3.8 * 3.8 - 1);
    plane.querySelectorAll('.atlas-orb circle').forEach((el) => {
      el.setAttribute('cx', camera.cx);
      el.setAttribute('cy', camera.cy);
      el.setAttribute('r', orbRadius * Number(el.dataset.radius || 1));
    });
    projectedNodes = nodes.map((n) => {
      const p = G.project(n.v, camera),
        scale = G.clamp(p.scale, 0.7, 1.26),
        front = (p.z + 1) / 2;
      n.el.setAttribute(
        'transform',
        `translate(${p.x.toFixed(2)} ${p.y.toFixed(2)}) scale(${scale.toFixed(3)})`,
      );
      const emphasis = n.center || n.neighbor,
        dim = state.focus && !emphasis ? 0.52 : 1;
      n.el.style.opacity = ((n.unlinked ? 0.2 + 0.54 * front : 0.26 + 0.74 * front) * dim).toFixed(3);
      n.label.style.display = 'none';
      if (n.glow) {
        n.glow.setAttribute('transform', n.el.getAttribute('transform'));
        n.glow.style.opacity = ((0.12 + 0.88 * front) * (state.focus && !emphasis ? 0.24 : 1)).toFixed(3);
      }
      return {
        ...p,
        id: n.id,
        p: n.p,
        center: n.center,
        neighbor: n.neighbor,
        anchor: n.anchor,
        unlinked: n.unlinked,
        el: n.el,
        label: n.label,
        scale,
        dotRadius: n.dotRadius * scale,
        radius: Math.max(6, (n.center ? 15 : n.anchor ? 10 : n.neighbor ? 8 : 5) * scale),
      };
    });
    layoutLabels();
    projectedEdges = links.map((e) => {
      const points = e.arc.map((v) => G.project(v, camera));
      e.path = pathOf(points);
      e.el.firstElementChild.setAttribute('d', e.path);
      const front = points.reduce((s, p) => s + p.z, 0) / points.length;
      e.el.style.opacity = (
        front < 0 ? (state.focus ? 0.22 : 0.09) : state.focus ? 0.7 : 0.17 + 0.28 * front
      ).toFixed(3);
      return { id: e.id, points, frontOnly: true };
    });
    const high = links.find((e) => e.id === hover?.id && hover.type === 'edge');
    const highlight = plane.querySelector('.star-edge-highlight');
    highlight.setAttribute('d', high?.path || '');
    highlight.classList.toggle(
      'is-novel',
      high?.edges.every((e) => e.layer === 'novel'),
    );
    labels.forEach((l) => {
      const p = G.project(l.v, camera);
      l.el.setAttribute('x', p.x);
      l.el.setAttribute('y', p.y + (state.focus ? 0 : 36));
      l.el.style.opacity = state.focus ? '.65' : p.z > -0.15 ? '.66' : '.12';
      l.el.style.display =
        !state.focus || nodes.length > 30 || p.x < 60 || p.x > camera.cx * 2 - 60 ? 'none' : '';
    });
    svg.dataset.rotation = `${state.yaw.toFixed(5)},${state.pitch.toFixed(5)}`;
  }
  function layoutLabels() {
    const boxes = [],
      small = camera.cx * 2 < 500,
      budget = Math.round((state.focus ? (small ? 12 : 18) : small ? 15 : 28) * Math.pow(state.zoom, 1.35));
    const candidates = projectedNodes
      .filter((n) => n.z > 0.03)
      .sort(
        (a, b) =>
          Number(!!b.center) - Number(!!a.center) ||
          Number(!!b.neighbor) - Number(!!a.neighbor) ||
          Number(!!b.anchor) - Number(!!a.anchor) ||
          Number(!b.unlinked) - Number(!a.unlinked) ||
          b.z - a.z ||
          a.id.localeCompare(b.id),
      );
    for (const n of candidates) {
      if (boxes.length >= budget && !n.center) continue;
      const font = n.center
          ? small
            ? 21
            : 28
          : n.neighbor
            ? small
              ? 15
              : 21
            : n.anchor
              ? small
                ? 16
                : state.focus
                  ? 17
                  : 23
              : small
                ? 11
                : state.focus
                  ? 12
                  : 14,
        w = U().label(n.p).length * (font + 0.3) * n.scale + 10,
        h = (font + 6) * n.scale;
      const offsets = n.center
        ? [[0, -28]]
        : [
            [0, -15],
            [0, 20],
            [w / 2 + 11, 3],
            [-w / 2 - 11, 3],
          ];
      for (const [dx, dy] of offsets) {
        const box = { x: n.x + dx - w / 2, y: n.y + dy * n.scale - h * 0.7, w, h };
        if (
          box.x < 12 ||
          box.x + box.w > camera.cx * 2 - 12 ||
          box.y < 82 ||
          box.y + box.h > camera.cy * 2 - 78 ||
          boxes.some(
            (b) => box.x < b.x + b.w && box.x + box.w > b.x && box.y < b.y + b.h && box.y + box.h > b.y,
          )
        )
          continue;
        n.label.setAttribute('x', dx / n.scale);
        n.label.setAttribute('y', dy);
        n.label.style.fontSize = font + 'px';
        n.label.style.display = '';
        n.labelBox = box;
        boxes.push(box);
        break;
      }
    }
    svg.dataset.labels = boxes.length;
  }
  function identify(p) {
    if (transition) return null;
    const n = G.pickNode(p, projectedNodes);
    if (n) return { type: 'person', id: n.id };
    const e = G.nearestEdge(p, projectedEdges, 5);
    return e ? { type: 'edge', id: e.id } : null;
  }
  function inSphere(p) {
    return camera && (G.inSphere(p, camera) || !!G.pickNode(p, projectedNodes));
  }
  function setHover(hit, p) {
    if (!root) return;
    hover = hit;
    root.querySelectorAll('.is-hovered').forEach((el) => el.classList.remove('is-hovered'));
    const tip = root.querySelector('#star-tooltip');
    tip.hidden = !hit;
    svg.classList.toggle('has-hit', !!hit);
    if (hit) {
      if (hit.type === 'person') {
        const n = byId(hit.id);
        nodes.find((n) => n.id === hit.id)?.el.classList.add('is-hovered');
        tip.innerHTML = `<strong>${esc(U().label(n))}</strong><small>${U().status(n)} · 点击展开关系</small>`;
      } else {
        const pair = links.find((e) => e.id === hit.id);
        if (!pair) return;
        pair.el.classList.add('is-hovered');
        tip.innerHTML = `<strong>${esc(name(pair.from))} <span>与</span> ${esc(name(pair.to))}</strong><small>${[...new Set(pair.edges.map((e) => e.type))].map(esc).join(' · ')}</small><em>${pair.edges.length} 条依据 · 点击分别阅读</em>`;
      }
      if (p) {
        tip.style.left = G.clamp(p.x + 18, 10, camera.cx * 2 - tip.offsetWidth - 10) + 'px';
        tip.style.top = G.clamp(p.y + 20, 68, camera.cy * 2 - tip.offsetHeight - 90) + 'px';
      }
    }
    const edge = links.find((e) => e.id === hit?.id && hit.type === 'edge'),
      highlight = plane?.querySelector('.star-edge-highlight');
    highlight?.setAttribute('d', edge?.path || '');
    highlight?.classList.toggle('is-novel', !!edge?.edges.every((e) => e.layer === 'novel'));
  }
  function revealMobile(selector) {
    if (matchMedia('(max-width:760px)').matches)
      root
        .querySelector(selector)
        .scrollIntoView({
          block: 'start',
          behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth',
        });
  }
  function snapshotSelection(id) {
    if (!state.focus || state.person !== id) {
      remember();
      state.cooccur = false;
    }
    state.person = id;
    state.focus = true;
    state.pair = null;
    draw(true);
    revealMobile('.star-stage');
    root.querySelector('#star-announcement').textContent = scene.nodes.length
      ? `已将${name(id)}移至中央，展开直接关系`
      : `${name(id)}在此范围没有已整理关系`;
  }
  function openPair(id) {
    state.pair = id;
    panel();
    revealMobile('#star-reading');
    root.querySelector('#star-announcement').textContent = '已展开关系依据，可在阅读栏查看';
  }
  function activate(hit) {
    if (hit?.type === 'person') snapshotSelection(hit.id);
    else if (hit?.type === 'edge') openPair(hit.id);
  }
  function cooccurrences(p, chapters) {
    const set = new Set(chapters);
    return P.filter((q) => q.id !== p.id && !q.needsDisambiguation)
      .map((q) => ({ p: q, chapters: q.chapters.filter((n) => set.has(n)) }))
      .filter((q) => q.chapters.length)
      .sort((a, b) => b.chapters.length - a.chapters.length)
      .slice(0, 40);
  }
  function panel(reset = true) {
    const el = root.querySelector('#star-reading');
    if (reset) el.scrollTop = 0;
    if (state.pair) {
      const pair = scene.allPairs.find((p) => p.id === state.pair);
      if (pair) {
        el.innerHTML = `<button class="atlas-reading-back" data-back-panel>← ${state.focus ? '返回人物' : '返回全景'}</button><span class="atlas-eyebrow">关系档案 / ${pair.edges.length} 条依据</span><h3 class="atlas-pair-title">${esc(name(pair.from))}<span>与</span>${esc(name(pair.to))}</h3><div class="atlas-pair-actions"><button data-pick="${pair.from}">聚焦${esc(name(pair.from))}</button><button data-pick="${pair.to}">聚焦${esc(name(pair.to))}</button></div>${pair.edges
          .map(
            (e, i) =>
              `<details class="atlas-evidence" ${i === 0 ? 'open' : ''}><summary><span class="atlas-source-tag ${e.layer}">${U().relationLabel(e)}</span><strong>${esc(e.type)}</strong><small>${U().period(e)}</small></summary><p>${esc(e.summary)}</p>${
                e.roles
                  ? `<p class="atlas-role-note">${Object.entries(e.roles)
                      .map(([k, v]) => esc((k === 'from' ? e.fromName : e.toName) + '：' + v))
                      .join(' · ')}</p>`
                  : ''
              }<div class="atlas-evidence-links">${U().evidenceLinks(e)}</div>${e.periodNote ? `<p class="atlas-note">${esc(e.periodNote)}</p>` : ''}<p class="atlas-note">${U().reviewLabel(e)}</p></details>`,
          )
          .join('')}`;
        return;
      }
      state.pair = null;
    }
    if (!state.focus) {
      el.innerHTML = `<span class="atlas-eyebrow">${filtered() ? esc(scopeLabel()) : '从一位人物开始'}</span><h3 class="atlas-reading-title">一星一条线索，<br>共映三国。</h3><p class="atlas-intro">每一束线，都是一段有出处的相遇。选一位人物，沿着他的关系走进三国。</p><div class="atlas-metrics"><span><strong>${scene.linked}</strong>人已整理关系</span><span><strong>${scene.edgeCount}</strong>条关系依据</span></div><div class="atlas-entry-list">${scene.groups
        .slice(0, 6)
        .map(
          (g) =>
            `<button data-pick="${g.id}"><span>${esc(name(g.id))}<small>${M.neighbors(g.id, scene.allPairs).length} 位直接关联人物</small></span><i>↗</i></button>`,
        )
        .join(
          '',
        )}</div><p class="atlas-note">${restricted() ? (state.layer === 'novel' ? '本回只显示有明确关系的条目，同回提及另列。' : '本图只显示与所选时间有交集的正史关系，未定年的记载暂不列入。') : `名录共 ${P.length} 项，包含人物、名号和群体。每个星点对应一个条目。关系尚未整理的人物也可搜索查看原著线索。`}</p>`;
      return;
    }
    const p = byId(state.person),
      near = M.neighbors(state.person, scene.allPairs),
      groups = M.categories
        .map((c) => ({ ...c, items: near.filter((n) => n.pair.category.id === c.id) }))
        .filter((g) => g.items.length);
    const chapters =
      state.layer === 'official_history'
        ? []
        : p.chapters.filter((n) => state.chapter === 'all' || n === +state.chapter);
    el.innerHTML = `<div class="atlas-person-top"><div class="atlas-portrait">${U().art(p)}</div><div><span class="atlas-eyebrow">${U().status(p)}</span><h3>${esc(U().label(p))}</h3><small>${esc(p.life || (p.zi ? '字 ' + p.zi : p.historyLinked ? '史书卷篇已定位' : ''))}</small></div></div><p class="atlas-intro">${esc(p.intro)}</p>${p.needsDisambiguation ? '<p class="atlas-caution">这一称谓所指未明，详情页列有待核原因。</p>' : ''}<a class="atlas-profile" href="#/person/${p.id}${selectedPeriod() ? '?period=' + encodeURIComponent(periodKey(selectedPeriod())) : ''}">阅读人物档案 <span>↗</span></a><div class="atlas-relation-title"><h4>直接关系</h4><span>${near.length} 人 · ${near.reduce((n, r) => n + r.pair.edges.length, 0)} 条依据</span></div>${groups.map((g) => `<section class="atlas-relation-group"><h5><i style="background:${g.color}"></i>${g.name}<span>${g.items.length}</span></h5>${g.items.map((n) => `<div class="atlas-neighbor"><button class="atlas-neighbor-name" data-pick="${n.id}">${esc(name(n.id))}<span aria-hidden="true">↗</span></button><button class="atlas-neighbor-evidence" data-read-pair="${n.pair.id}" aria-label="阅读${esc(name(n.id))}与${esc(U().label(p))}的关系依据"><small>${[...new Set(n.pair.edges.map((e) => e.type))].map(esc).join(' · ')}</small><span>${n.pair.edges.length} 条依据 →</span></button></div>`).join('')}</section>`).join('') || `<div class="atlas-no-relations"><p>${filtered() ? '当前筛选下没有已整理的直接关系。' : '目前没有收录这位人物的直接关系。'}</p>${filtered() ? '<button data-clear-filter>查看全时段全部来源</button>' : '<p>可以从原著线索继续寻找。</p>'}</div>`}<p class="atlas-note">以上为已整理关系，尚非此人的全部交往。</p>${
      chapters.length
        ? `<details class="atlas-chapter-clues" ${state.cooccur ? 'open' : ''}><summary>原著与同回线索 <span>${chapters.length} 回</span></summary><div class="atlas-chapter-links">${chapters.map((n) => `<a href="#/story/chapter-${n}">第${n}回</a>`).join('')}</div><label><input type="checkbox" id="star-cooccur" ${state.cooccur ? 'checked' : ''}>查看同回提及名单</label>${
            state.cooccur
              ? `<p class="atlas-note">仅为同回文字提及，不代表相识或同场；歧义身份不混入。显示前40条。</p><div class="atlas-co-list">${cooccurrences(
                  p,
                  chapters,
                )
                  .map(
                    (n) =>
                      `<button data-pick="${n.p.id}">${esc(U().label(n.p))}<small>${n.chapters.length} 回</small></button>`,
                  )
                  .join('')}</div>`
              : ''
          }</details>`
        : ''
    }`;
  }
  function motion() {
    cancelAnimationFrame(frame);
    frame = 0;
    lastTime = 0;
    if (!root) return;
    const rotating = !state.paused && !inside && !keyboard && !drag && !document.hidden && inView;
    root.classList.toggle('is-paused', state.paused);
    root.classList.toggle('effects-paused', document.hidden || !inView || !!drag);
    root.querySelector('#star-pause').innerHTML = state.paused
      ? '<span aria-hidden="true">▷</span> 自动旋转'
      : '<span aria-hidden="true">Ⅱ</span> 暂停旋转';
    root.querySelector('#star-pause').setAttribute('aria-pressed', String(state.paused));
    root.querySelector('#star-motion').textContent = drag
      ? '正在旋转'
      : state.paused
        ? '已暂停'
        : inside || keyboard
          ? '球内停驻'
          : '缓缓自转';
    if (inView && !document.hidden && (rotating || transition)) frame = requestAnimationFrame(tick);
  }
  function tick(time) {
    if (!root) return;
    const dt = lastTime ? time - lastTime : 33;
    if (dt >= 32) {
      lastTime = time;
      if (!state.paused && !inside && !keyboard && !drag && !transition)
        state.yaw += Math.min(dt, 70) * 0.000022;
      render();
    }
    if (transition || (!state.paused && !inside && !keyboard && !drag)) frame = requestAnimationFrame(tick);
    else {
      frame = 0;
      input?.resume(pointer);
    }
  }
  function mount() {
    stop();
    root = document.querySelector('.relationship-atlas');
    if (!root) return;
    svg = root.querySelector('#star-svg');
    plane = root.querySelector('#star-plane');
    abort = new AbortController();
    const on = (el, event, fn, options = {}) =>
      el.addEventListener(event, fn, { ...options, signal: abort.signal });
    const q = new URLSearchParams(location.hash.split('?')[1] || ''),
      person = byId(q.get('person'));
    state = {
      ...M.readFilters(q, timeline),
      person: person?.id || null,
      focus: !!person,
      zoom: 1,
      yaw: 0,
      pitch: 0,
      paused: matchMedia('(prefers-reduced-motion: reduce)').matches,
      pair: null,
      cooccur: false,
    };
    const conflictingFilters = state.layer === 'novel' && (q.has('year') || q.has('period'));
    inside = false;
    keyboard = false;
    inView = true;
    trail = [];
    pointer = null;
    input = window.SANGUO_STAR_INPUT.create({
      hit: identify,
      show: (hit, p, phase) => {
        root?.classList.toggle('is-exploring', phase === 'moving');
        setHover(hit, p);
      },
      inSphere,
      onRegion: (value) => {
        inside = value;
        motion();
      },
    });
    on(root, 'click', (e) => {
      if (svg.contains(e.target)) return;
      const b = e.target.closest('[data-pick],[data-read-pair],[data-back-panel],[data-clear-filter]');
      if (!b) return;
      if (b.dataset.pick) {
        snapshotSelection(b.dataset.pick);
        root.querySelector('#star-search-results').hidden = true;
      } else if (b.dataset.readPair) openPair(b.dataset.readPair);
      else if (b.hasAttribute('data-back-panel')) {
        state.pair = null;
        panel();
      } else {
        remember();
        Object.assign(state, {
          period: null,
          year: 'all',
          chapter: 'all',
          layer: 'both',
          onlyLinked: false,
          pair: null,
          cooccur: false,
        });
        draw(state.focus);
      }
    });
    on(root, 'change', (e) => {
      if (e.target.id === 'star-cooccur') {
        state.cooccur = e.target.checked;
        panel(false);
      }
    });
    const search = root.querySelector('#star-search'),
      results = root.querySelector('#star-search-results');
    on(root, 'pointerdown', (e) => {
      if (!e.target.closest('.atlas-search')) results.hidden = true;
    });
    on(search, 'input', () => {
      const value = search.value.trim(),
        matches = value ? P.filter((p) => U().text(p).includes(value)).slice(0, 15) : [];
      results.hidden = !value;
      results.innerHTML = matches.length
        ? matches
            .map(
              (p) =>
                `<button data-pick="${p.id}"><strong>${esc(U().label(p))}</strong><small>${esc(p.zi ? '字 ' + p.zi : U().status(p))}</small></button>`,
            )
            .join('')
        : '<p>暂无匹配姓名</p>';
    });
    on(search, 'keydown', (e) => {
      if (e.key === 'Escape') results.hidden = true;
      if (e.key === 'ArrowDown') {
        e.preventDefault();
        results.querySelector('button')?.focus();
      }
      if (e.key === 'Enter') {
        e.preventDefault();
        results.querySelector('button')?.click();
      }
    });
    on(root.querySelector('#star-layer'), 'change', (e) => {
      remember();
      state.layer = e.target.value;
      state.pair = null;
      state.cooccur = false;
      if (state.layer !== 'official_history') {
        state.period = null;
        state.year = 'all';
      }
      if (state.layer !== 'novel') state.chapter = 'all';
      draw(state.focus);
    });
    on(root.querySelector('#star-period'), 'change', (e) => {
      remember();
      state.period = periods.find((p) => periodKey(p) === e.target.value) || null;
      state.year = 'all';
      state.pair = null;
      state.cooccur = false;
      if (state.period) state.layer = 'official_history';
      draw(state.focus);
    });
    on(root.querySelector('#star-year'), 'change', (e) => {
      remember();
      state.year = e.target.value;
      state.pair = null;
      state.cooccur = false;
      if (state.year !== 'all') state.layer = 'official_history';
      draw(state.focus);
    });
    on(root.querySelector('#star-chapter'), 'change', (e) => {
      remember();
      state.chapter = e.target.value;
      state.pair = null;
      state.cooccur = false;
      draw(state.focus);
    });
    on(root.querySelector('#atlas-unlinked'), 'change', (e) => {
      remember();
      state.onlyLinked = e.target.checked;
      draw();
    });
    on(root.querySelector('#atlas-back'), 'click', () => {
      if (!trail.length) return;
      state = { ...trail.pop() };
      draw();
    });
    on(root.querySelector('#star-reset'), 'click', () => {
      if (!state.focus) return;
      remember();
      state.focus = false;
      state.person = null;
      state.pair = null;
      draw(true);
    });
    on(root.querySelector('#star-fit'), 'click', () => {
      state.zoom = 1;
      const selected = nodes.find((n) => n.center),
        f = selected ? M.facing(selected.v) : { yaw: 0, pitch: 0 };
      state.yaw = f.yaw;
      state.pitch = f.pitch;
      transition = null;
      measure();
      input.resume(pointer);
    });
    const zoom = (f) => {
      state.zoom = G.clamp(state.zoom * f, 0.65, 2.4);
      measure();
      input.resume(pointer);
    };
    on(root.querySelector('#star-in'), 'click', () => zoom(1.2));
    on(root.querySelector('#star-out'), 'click', () => zoom(1 / 1.2));
    on(root.querySelector('#star-pause'), 'click', () => {
      state.paused = !state.paused;
      motion();
    });
    const point = (e) => {
      const r = svg.getBoundingClientRect();
      return { x: e.clientX - r.left, y: e.clientY - r.top };
    };
    on(
      svg,
      'wheel',
      (e) => {
        const p = point(e);
        if (!inSphere(p)) return;
        e.preventDefault();
        pointer = p;
        input.wheel(p);
        zoom(e.deltaY < 0 ? 1.06 : 1 / 1.06);
      },
      { passive: false },
    );
    on(svg, 'pointerenter', (e) => {
      if (e.pointerType !== 'touch') {
        pointer = point(e);
        input.move(pointer);
      }
    });
    on(svg, 'pointerleave', () => {
      if (!drag) {
        pointer = null;
        input.leave();
      }
    });
    on(svg, 'pointerdown', (e) => {
      if (e.button !== 0) return;
      const p = point(e);
      pointer = p;
      keyboard = false;
      if (!inSphere(p) && !pointers.size) {
        input.move(p);
        return;
      }
      transition = null;
      svg.setPointerCapture(e.pointerId);
      pointers.set(e.pointerId, p);
      if (pointers.size === 1) {
        input.start(p, { touch: e.pointerType === 'touch' });
        drag = { x: p.x, y: p.y, yaw: state.yaw, pitch: state.pitch };
      } else {
        input.markDrag();
        const [a, b] = [...pointers.values()];
        drag.pinch = Math.hypot(a.x - b.x, a.y - b.y);
        drag.zoom = state.zoom;
      }
      root.classList.toggle('is-manipulating', input.dragging);
      motion();
    });
    on(svg, 'pointermove', (e) => {
      keyboard = false;
      const p = point(e);
      pointer = p;
      if (drag && pointers.has(e.pointerId)) {
        if (e.pointerType === 'mouse' && !(e.buttons & 1)) {
          cancelDrag();
          input.move(p);
          return;
        }
        pointers.set(e.pointerId, p);
        input.move(p);
        if (pointers.size > 1) {
          const [a, b] = [...pointers.values()];
          state.zoom = G.clamp(
            (drag.zoom * Math.hypot(a.x - b.x, a.y - b.y)) / Math.max(1, drag.pinch),
            0.65,
            2.4,
          );
          input.markDrag();
          measure();
        } else if (Math.hypot(p.x - drag.x, p.y - drag.y) > 4 || input.dragging) {
          input.markDrag();
          state.yaw = drag.yaw + (p.x - drag.x) * 0.006;
          state.pitch = G.clamp(drag.pitch + (p.y - drag.y) * 0.006, -1.4, 1.4);
          render();
        }
      } else if (e.pointerType !== 'touch') {
        if (e.buttons) input.wheel(p);
        else input.move(p);
      }
      root.classList.toggle('is-manipulating', !!drag && input.dragging);
      motion();
    });
    function cancelDrag() {
      pointers.clear();
      drag = null;
      input.cancel();
      root?.classList.remove('is-manipulating');
      motion();
    }
    function end(e) {
      if (!pointers.has(e.pointerId)) return;
      pointers.delete(e.pointerId);
      if (svg.hasPointerCapture(e.pointerId)) svg.releasePointerCapture(e.pointerId);
      if (pointers.size) {
        const p = [...pointers.values()][0];
        drag = { x: p.x, y: p.y, yaw: state.yaw, pitch: state.pitch };
        input.markDrag();
        return;
      }
      const hit = input.end(point(e));
      drag = null;
      root.classList.remove('is-manipulating');
      if (e.pointerType === 'touch') {
        pointer = null;
        input.leave();
      }
      motion();
      activate(hit);
    }
    on(window, 'pointerup', end);
    on(window, 'pointercancel', () => {
      cancelDrag();
      input.leave();
    });
    on(svg, 'lostpointercapture', (e) => {
      if (pointers.has(e.pointerId)) {
        cancelDrag();
        input.leave();
      }
    });
    on(window, 'blur', () => {
      pointer = null;
      cancelDrag();
      input.leave();
    });
    on(svg, 'keydown', (e) => {
      keyboard = true;
      pointer = null;
      input.leave();
      motion();
      const node = e.target.closest('[data-person],[data-pair]');
      if (e.key === 'Escape') {
        state.pair = null;
        panel();
        setHover(null);
        return;
      }
      if (node && ['Enter', ' '].includes(e.key)) {
        e.preventDefault();
        activate({
          type: node.dataset.person ? 'person' : 'edge',
          id: node.dataset.person || node.dataset.pair,
        });
        return;
      }
      if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.key)) {
        e.preventDefault();
        state.yaw += e.key === 'ArrowRight' ? 0.12 : e.key === 'ArrowLeft' ? -0.12 : 0;
        state.pitch = G.clamp(
          state.pitch + (e.key === 'ArrowDown' ? 0.12 : e.key === 'ArrowUp' ? -0.12 : 0),
          -1.4,
          1.4,
        );
        render();
      }
    });
    on(svg, 'focusin', () => {
      if (!pointer) {
        keyboard = true;
        motion();
      }
    });
    on(svg, 'focusout', (e) => {
      if (!svg.contains(e.relatedTarget)) {
        keyboard = false;
        motion();
      }
    });
    const media = matchMedia('(prefers-reduced-motion: reduce)');
    on(media, 'change', (e) => {
      if (e.matches) {
        state.paused = true;
        transition = null;
        render();
        motion();
      }
    });
    on(document, 'visibilitychange', () => {
      if (document.hidden) {
        cancelDrag();
        input.leave();
      }
      motion();
    });
    resizeObserver = new ResizeObserver(() => {
      measure();
      input.resume(pointer);
    });
    resizeObserver.observe(svg);
    intersectionObserver = new IntersectionObserver(
      (e) => {
        inView = e[0].isIntersecting;
        motion();
      },
      { threshold: 0.05 },
    );
    intersectionObserver.observe(svg);
    draw(state.focus);
    if (conflictingFilters) notify('小说按回目阅读，已忽略正史时期和年份。');
    const choices = U().variants(q.get('person'));
    if (choices.length) {
      search.value = choices[0].shortName;
      search.dispatchEvent(new Event('input'));
      notify(`请选择要查看的${search.value}。`);
    }
  }
  function stop() {
    input?.dispose();
    input = null;
    cancelAnimationFrame(frame);
    clearTimeout(noticeTimer);
    abort?.abort();
    resizeObserver?.disconnect();
    intersectionObserver?.disconnect();
    pointers.clear();
    drag = null;
    transition = null;
    nodes = [];
    links = [];
    labels = [];
    hover = null;
    pointer = null;
    root = null;
    svg = null;
    plane = null;
    frame = 0;
  }
  return { page, mount, stop };
})();
