/* People directory and source-aware biographies. No external runtime dependencies. */
window.SANGUO_PEOPLE_UI = (() => {
  const data = window.SANGUO_PEOPLE,
    people = data.people;
  const esc = (s) =>
    String(s ?? '').replace(
      /[&<>"']/g,
      (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c],
    );
  const byId = (id) => people.find((p) => p.id === id);
  const label = (p) => p.displayName || p.name;
  const text = (p) => [p.name, p.rosterName, p.zi, ...p.aliases, p.intro].join(' ');
  const sourceLabel = (id) => {
    const s = window.SANGUO_HISTORY_SOURCES[id];
    return s ? `《${s.work}·${s.section}》` : '来源待补';
  };
  const sourceURL = (id) => window.SANGUO_HISTORY_SOURCES[id]?.url || '';
  const sources = (ids) =>
    [...new Set(ids || [])]
      .map((id) => {
        const url = sourceURL(id);
        return url
          ? `<a href="${url}" target="_blank" rel="noopener">${sourceLabel(id)} ↗</a>`
          : `<span>${sourceLabel(id)}</span>`;
      })
      .join(' · ');
  function status(p) {
    if (p.core) return '人物档案';
    if (p.needsDisambiguation) return '称谓待辨';
    if (p.tradition) return '后世传说 · 记载有异';
    if (p.designation) return '史料所见名号';
    if (inHistory.has(p.id)) return p.chapters.length ? '小说与史料' : '史料线索';
    return p.chapters.length ? '正文线索' : p.editionEvidence?.length ? '对读本线索' : '名录待定位';
  }
  const portraitOf = (p) => p.portrait || window.SANGUO_VISUALS.portraits[p.id];
  const art = (p) => {
    const src = portraitOf(p);
    return src
      ? `<img src="${src}" alt="${esc(label(p))}艺术形象" loading="lazy">`
      : `<span class="person-monogram" aria-hidden="true">${esc(label(p).split('（')[0].slice(0, 3))}</span>`;
  };
  const link = (id, period = '全部') =>
    `#/person/${id}` + (period === '全部' ? '' : '?period=' + encodeURIComponent(period));
  const relationLabel = (r) => {
    if (r.layer === 'novel') return '小说描写';
    const types = (r.sourceIds || []).map((id) => window.SANGUO_HISTORY_SOURCES[id]?.type);
    if (types.includes('annotation'))
      return types.includes('official_history') ? '史书正文与裴注' : '裴注所引材料';
    return '正史关系';
  };
  const timeline = window.SANGUO_TIMELINE;
  const periodAt = (year) => timeline.periods.find((p) => p.start <= year && year <= p.end)?.name;
  function period(r) {
    if (r.layer === 'novel') return `第${r.chapters.join('、')}回`;
    if (!Number.isInteger(r.startYear) || !Number.isInteger(r.endYear)) return '年代未详';
    const from = periodAt(r.startYear),
      to = periodAt(r.endYear);
    const span = r.startYear === r.endYear ? r.startYear : `${r.startYear}—${r.endYear}`;
    return `${span}年` + (from && to ? ` · ${from}${to === from ? '' : '至' + to}` : '');
  }
  const relationsFor = (id) => data.relationships.filter((r) => r.from === id || r.to === id);
  const passageLink = (e) =>
    `<a href="#/story/chapter-${e.chapter}?section=${e.section}&amp;highlight=${encodeURIComponent(e.locator)}">第${e.chapter}回 · 第${e.section}节「${esc(e.locator)}」→</a>`;
  function evidenceLinks(r) {
    const links = [];
    for (const e of r.sourceEvidence || []) {
      links.push(
        `<a href="${esc(e.url)}" target="_blank" rel="noopener">${esc(sourceLabel(e.sourceId))} · ${esc(e.locator)} ↗</a>`,
      );
    }
    const cited = new Set((r.sourceEvidence || []).map((e) => e.sourceId));
    const other = sources(r.sourceIds.filter((id) => !cited.has(id)));
    if (other) links.push(other);
    for (const e of r.evidence || []) {
      links.push(passageLink(e));
    }
    for (const n of r.chapters.filter((n) => !r.evidence?.some((e) => e.chapter === n))) {
      links.push(
        `<a href="#/story/chapter-${n}">${r.layer === 'novel' ? '相关回目' : '小说对读'} · 第${n}回 →</a>`,
      );
    }
    return links.join(' · ');
  }
  const reviewLabel = (r) =>
    r.reviewStatus === 'passage-checked' ? '已核到所引段落' : '已关联出处，具体段落待核';
  const relationshipHTML = (r, id) => {
    const p = byId(r.from === id ? r.to : r.from);
    return `<article class="relation-reading"><div><span class="eyebrow">${relationLabel(r)} · ${period(r)}</span><h3><a href="${link(p.id)}">${esc(label(p))}</a><small>${esc(r.type)}</small></h3><p>${esc(r.summary)}</p></div><details><summary>依据与时期</summary><p>${evidenceLinks(r)}</p>${r.periodNote ? `<p>${esc(r.periodNote)}</p>` : ''}<p class="muted">${reviewLabel(r)}</p></details></article>`;
  };
  const periodAliases = {
    黄巾起事: '黄巾之乱',
    诸侯并起: '群雄并起',
    官渡前后: '官渡争雄',
    赤壁之后: '赤壁与鼎立',
    南北相持: '三国相持',
    魏末与蜀亡: '魏末风云',
  };
  const periods = {
    全部: ['全部时期'],
    ...Object.fromEntries(
      [...timeline.periodGroups, ...timeline.periods].map(({ id, name, start, end, label }) => [
        id || name,
        [label || `${name} ${start}–${end}`, start, end],
      ]),
    ),
  };
  function periodOptions(selected) {
    const option = (value) =>
      `<option value="${value}" ${value === selected ? 'selected' : ''}>${periods[value][0]}</option>`;
    return `${option('全部')}
      <optgroup label="两大时段">${timeline.periodGroups.map((p) => option(p.id)).join('')}</optgroup>
      <optgroup label="十个时期">${timeline.periods.map((p) => option(p.name)).join('')}</optgroup>`;
  }
  const filterOptions = {
    force: ['全部', ...data.directory.forces],
    role: ['全部', ...data.directory.roles],
    period: Object.keys(periods),
  };
  const scopeOptions = {
    all: '全部资料',
    located: '小说文字线索',
    history: '有史料线索',
    both: '小说与史料兼有',
    novelOnly: '仅有小说线索',
    historyOnly: '仅有史料线索',
    tradition: '仅见后世传说',
    comparison: '附小说版本引文',
    profile: '核心人物档案',
    trail: '有地图足迹',
    related: '有已整理关系',
    noRole: '身份尚未归类',
    noForce: '阵营尚未归类',
    noPeriod: '年代尚未标注',
    designation: '史料所见名号',
    unlocated: '名录待查证',
    ambiguous: '姓名或称谓待辨',
  };
  const nameOrder = new Intl.Collator('zh-CN-u-co-pinyin');
  // Index the initial character only. Also accept common alternate readings in searches.
  const initials = 'ABCDEFGHJKLMNOPQRSTWXYZ';
  const boundaries = Array.from('阿八擦搭婀发噶哈击喀垃妈拿哦趴七然撒塌挖昔压匝');
  const extraInitials = {
    单: 'S',
    区: 'O',
    仇: 'Q',
    乐: 'Y',
    曾: 'Z',
    翟: 'Z',
    句: 'G',
    种: 'C',
    祢: 'M',
    逢: 'P',
  };
  function nameInitials(p) {
    const first = p.name[0];
    const next = boundaries.findIndex((c) => nameOrder.compare(first, c) < 0);
    return initials[next < 0 ? initials.length - 1 : Math.max(0, next - 1)] + (extraInitials[first] || '');
  }
  function choices(key, title) {
    return `<fieldset><legend>${title}</legend><div class="people-options options-${key}">
      ${filterOptions[key].map((v) => `<label><input type="radio" name="${key}" value="${v}" ${state[key] === v ? 'checked' : ''}><span>${v}<small aria-hidden="true"></small></span></label>`).join('')}
    </div></fieldset>`;
  }
  function selectFilter(key, title, items) {
    return `<label class="directory-select"><span>${title}</span><select id="people-${key}" name="${key}" aria-label="${title}">
      ${Object.entries(items)
        .map(([v, t]) => `<option value="${v}" ${state[key] === v ? 'selected' : ''}>${t}</option>`)
        .join('')}
    </select></label>`;
  }
  function filterPanel() {
    return `<aside id="people-filters" aria-label="筛选人物">
      <h2>寻找人物</h2>
      <p class="directory-count-hint">数字为全馆匹配条数</p>
      ${choices('force', '人物阵营')}
      <label class="directory-select"><span>历史时期</span><select id="people-period" name="period">${periodOptions(state.period)}</select></label>
      ${choices('role', '人物身份')}
      ${selectFilter('filter', '资料范围', scopeOptions)}
      <details class="directory-help"><summary>怎样读这些分类？</summary>
        <p>魏、蜀、吴包括建国前曹操、刘备与江东孙氏的势力。群雄、黄巾、南中各含多支队伍。阵营与身份可随时期改变。</p>
        <p>“君主”含称王者。十个时期从 168 年灵帝即位算起。首页从 184 年黄巾之乱列大事。阵营、时期与身份须在同一段经历中匹配。小说只标回次，不推算年份。</p>
        <p>资料按条目统计，以本站收录为限。小说文字含追述，史料包括史书及注引材料。选“有史料线索”时，只用史料核对阵营与身份。</p>
        <p>选项数字按全馆计算。核心人物中没有匹配时，选择筛选项会带你查看全馆结果。</p>
      </details>
      <button id="people-apply" type="button"></button>
      <img class="directory-landscape" src="${window.SANGUO_VISUALS.scenes.journey.src}" loading="lazy" alt="">
    </aside>`;
  }
  function nameIndex() {
    return `<div class="directory-initials" ${state.view === 'core' ? 'hidden' : ''} role="group" aria-label="按姓名首字母筛选">
      ${['', ...initials].map((c) => `<button type="button" data-initial="${c}" aria-pressed="${state.initial === c}">${c || '全部'}</button>`).join('')}
    </div>`;
  }
  // Keep dates attached to individual records. Neither a whole-life label nor
  // the mere mention of a name in a chapter establishes allegiance in a year.
  const directoryFacts = new Map(people.map((p) => [p.id, [...(p.directory || [])]]));
  const onMap = new Set(),
    linked = new Set(),
    inHistory = new Set();
  for (const event of window.SANGUO_TIMELINE.events) {
    for (const name of event.people) {
      const matches = people.filter(
        (p) => p.name === name || p.shortName === name || p.aliases.includes(name),
      );
      if (matches.length !== 1) continue;
      const p = matches[0],
        tag = event.directory?.[name];
      directoryFacts
        .get(p.id)
        .push({
          start: event.year,
          end: event.year,
          title: event.title,
          sourceIds: event.sources,
          force: tag?.force,
          service: tag?.service,
          roles: tag?.role ? [tag.role] : [],
        });
    }
  }
  for (const trail of window.SANGUO_TRAILS.people) {
    onMap.add(trail.id);
    for (const stop of trail.stops) {
      if (stop.layer !== 'novel' && stop.status !== 'inferred')
        directoryFacts.get(trail.id)?.push({
          start: stop.year,
          end: stop.year,
          title: stop.place || stop.site,
          sourceIds: stop.sources,
        });
    }
  }
  for (const edge of data.relationships) {
    for (const id of [edge.from, edge.to]) {
      linked.add(id);
      // A relationship can begin at birth, long before a person's public activity.
      if (edge.layer === 'official_history') inHistory.add(id);
    }
  }
  // Prefer dated entries when a single card must stand for several matches.
  const priority = (f) => (f.chapter ? 3 : !f.start ? 2 : f.sourceIds ? 1 : 0);
  for (const p of people) {
    const facts = directoryFacts.get(p.id);
    facts.sort(
      (a, b) => priority(a) - priority(b) || (a.start ?? a.chapter ?? 0) - (b.start ?? b.chapter ?? 0),
    );
    if (p.historyLinked || p.identityHistory?.length || p.sourceIds?.length || facts.some((f) => !f.chapter))
      inHistory.add(p.id);
  }
  function matchingFact(p, conditions) {
    const { force, role, period, filter } = conditions;
    if (force === '全部' && role === '全部' && period === '全部') return null;
    const [, from, to] = periods[period];
    return directoryFacts
      .get(p.id)
      .find(
        (f) =>
          (filter !== 'history' || !f.chapter) &&
          (force === '全部' || f.force === force) &&
          (role === '全部' || f.roles?.includes(role)) &&
          (period === '全部' || (f.start <= to && f.end >= from)),
      );
  }
  function factLabel(f, period = '全部') {
    const [, from = 0, to = Infinity] = periods[period];
    const start = Math.max(from, f.start),
      end = Math.min(to, f.end);
    const time = f.chapter
      ? `演义第${f.chapter}回`
      : f.start
        ? `${f.approximate ? '约' : ''}${start}${start === end ? '' : '—' + end} 年`
        : '史料';
    const early = { 曹魏: '曹操集团', 蜀汉: '刘备集团', 孙吴: '江东孙氏' };
    return [time, f.service || (end < 220 && early[f.force]) || f.force || f.title]
      .filter(Boolean)
      .join(' · ');
  }
  function directoryEvidence(p) {
    const rows = directoryFacts
      .get(p.id)
      .filter(
        (f) =>
          !f.sourceIds ||
          (f.roles &&
            !p.directory?.some(
              (row) =>
                (!f.force || row.force === f.force) &&
                row.start <= f.start &&
                row.end >= f.end &&
                f.roles.every((role) => row.roles?.includes(role)),
            )),
      );
    if (!rows.length) return '';
    rows.sort((a, b) => (a.start ?? Infinity) - (b.start ?? Infinity));
    return `<details class="directory-evidence"><summary>阵营与身份依据 · ${rows.length} 条</summary>
      <p>年份标明所据的经历或阶段，任职起止可能另有出入。小说线索单列回次。</p>
      <ul>${rows
        .map((f) => {
          const ref = f.chapter
            ? `<a href="#/story/chapter-${f.chapter}">《三国演义》第${f.chapter}回 →</a>`
            : f.volume
              ? `<a href="#/history/${f.volume}?s=${f.section}">《三国志》卷${f.volume} · ${esc(f.heading)} →</a>`
              : sources(f.sourceIds || [f.sourceId]);
          return `<li><strong>${esc(factLabel(f))}</strong>${f.roles?.length ? ' · ' + esc(f.roles.join('、')) : ''}<div>${ref}</div></li>`;
        })
        .join('')}</ul></details>`;
  }
  let state;
  function tabs(view) {
    const links = [
      ['core', '核心人物'],
      ['all', '全部人物'],
      ['atlas', '群英星图'],
    ];
    return `<nav class="people-tabs" aria-label="人物浏览方式">${links.map(([v, t]) => `<a data-people-view="${v}" href="#/people?view=${v}" ${view === v ? 'aria-current="page"' : ''}>${t}${v === 'atlas' ? '<span class="tab-star" aria-hidden="true">✧</span>' : ''}</a>`).join('')}</nav>`;
  }
  function edition(view) {
    const count = people.length.toLocaleString('zh-CN');
    if (view === 'atlas')
      return `<div class="people-edition"><strong>${count}</strong><span>人物、名号与群体条目</span></div>`;
    return `<a class="atlas-preview" href="#/people?view=atlas">
      <span class="preview-sphere" aria-hidden="true"><canvas width="384" height="384"></canvas></span>
      <span class="preview-copy"><strong>群英星图</strong><span><b>${count}</b> 条 · 人物、名号与群体</span></span>
      <span class="preview-action">探索关系 <b aria-hidden="true">↗</b></span>
    </a>`;
  }

  let previewController;
  function stop() {
    previewController?.abort();
    previewController = null;
  }
  function animatePreview(link, draw) {
    const { signal } = previewController;
    const reduced = matchMedia('(prefers-reduced-motion: reduce)');
    const turnMs = 80000;
    let frame = 0,
      visible = false,
      previous = 0,
      yaw = 0;
    function tick(now) {
      const elapsed = now - previous;
      if (elapsed >= 32) {
        previous = now;
        yaw = (yaw + (Math.PI * 2 * elapsed) / turnMs) % (Math.PI * 2);
        draw(yaw);
      }
      frame = requestAnimationFrame(tick);
    }
    function update() {
      const paused =
        signal.aborted ||
        !visible ||
        document.hidden ||
        reduced.matches ||
        link.matches(':hover, :focus-visible');
      if (paused) {
        cancelAnimationFrame(frame);
        frame = 0;
      } else if (!frame) {
        // Resume at the displayed angle, excluding time spent paused.
        previous = performance.now();
        frame = requestAnimationFrame(tick);
      }
    }
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      update();
    });
    signal.addEventListener('abort', () => {
      observer.disconnect();
      cancelAnimationFrame(frame);
    });
    for (const event of ['mouseenter', 'mouseleave', 'focus', 'blur'])
      link.addEventListener(event, update, { signal });
    document.addEventListener('visibilitychange', update, { signal });
    reduced.addEventListener('change', update, { signal });
    draw(yaw);
    observer.observe(link);
  }
  function previewNames(sphere, nodes, pairs) {
    // A stable order keeps the same names in place as nearby stars trade depth.
    const candidates = nodes
      .filter((n) => !n.unlinked)
      .map((node) => ({
        node,
        name: label(byId(node.id)),
        degree: window.SANGUO_STAR_MODEL.neighbors(node.id, pairs).length,
      }))
      .filter((item) => item.name.length <= 3)
      .sort((a, b) => Number(b.node.anchor) - Number(a.node.anchor) || b.degree - a.degree);
    const slots = Array.from({ length: 5 }, () => {
      const el = document.createElement('span');
      el.className = 'preview-name';
      el.hidden = true;
      sphere.append(el);
      return el;
    });
    let size = 0,
      font = 0;
    function place() {
      if (!size) return;
      const limit = size < 120 ? 1 : size < 190 ? 3 : slots.length;
      const boxes = [];
      for (const { node, name } of candidates) {
        if (boxes.length === limit) break;
        if (node.pos.z < 0.45) continue;
        const x = (node.pos.x * size) / 192,
          y = (node.pos.y * size) / 192;
        const half = (name.length * font) / 2 + 4,
          top = y - font * 1.2 - 7;
        if (top < 2 || x < half || x + half > size) continue;
        if (limit === 1 && Math.hypot(x - size / 2, top + font * 0.6 - size / 2) > size * 0.3) continue;
        // Reserve room for the dot below the name as well as the lettering.
        if (boxes.some((b) => Math.abs(x - b.x) < half + b.half + 4 && Math.abs(y - b.y) < font * 1.2 + 15))
          continue;
        const el = slots[boxes.length];
        if (el.textContent !== name) el.textContent = name;
        el.style.transform = `translate(${x}px,${y}px) translate(-50%,calc(-100% - 7px))`;
        el.hidden = false;
        boxes.push({ x, y, half });
      }
      for (let i = boxes.length; i < slots.length; i++) slots[i].hidden = true;
    }
    const observer = new ResizeObserver(([entry]) => {
      size = entry.contentRect.width;
      font = parseFloat(getComputedStyle(sphere).fontSize);
      place();
    });
    observer.observe(sphere);
    previewController.signal.addEventListener('abort', () => observer.disconnect());
    return place;
  }
  function mountPreview() {
    const link = document.querySelector('.atlas-preview'),
      ctx = link.querySelector('canvas').getContext('2d');
    if (!ctx) return;
    previewController = new AbortController();
    const model = window.SANGUO_STAR_MODEL,
      geometry = window.SANGUO_SPHERE;
    const pairs = model.groupPairs(data.relationships);
    const { nodes } = model.sphere(people, pairs, geometry);
    const points = new Map(nodes.map((n) => [n.id, n]));
    const lines = pairs.map((pair) => {
      const a = points.get(pair.from),
        b = points.get(pair.to);
      return { a, b, main: a.anchor && b.anchor };
    });
    // Render the main stars last so their outlines stay clear as the sphere turns.
    nodes.sort((a, b) => Number(a.anchor) - Number(b.anchor));
    lines.sort((a, b) => Number(a.main) - Number(b.main));
    const placeNames = previewNames(link.querySelector('.preview-sphere'), nodes, pairs);
    const camera = { cx: 96, cy: 96, radius: 86, pitch: 0, yaw: 0 };
    ctx.scale(2, 2);
    const glow = ctx.createRadialGradient(0, 0, 0, 0, 0, 13);
    glow.addColorStop(0, '#fff5c6');
    glow.addColorStop(0.22, '#f5d58ca6');
    glow.addColorStop(0.55, '#ead59a3b');
    glow.addColorStop(1, '#ead59a00');
    function draw(yaw) {
      camera.yaw = yaw;
      ctx.clearRect(0, 0, 192, 192);
      for (const n of nodes) n.pos = geometry.project(n.v, camera);
      for (const { a, b, main } of lines) {
        ctx.lineWidth = main ? 0.9 : 0.65;
        ctx.strokeStyle = main ? '#ffe3a3' : '#c4d9c4';
        ctx.globalAlpha = main ? 0.52 + 0.12 * (a.pos.z + b.pos.z) : 0.15 + 0.05 * (a.pos.z + b.pos.z);
        ctx.beginPath();
        ctx.moveTo(a.pos.x, a.pos.y);
        ctx.lineTo(b.pos.x, b.pos.y);
        ctx.stroke();
      }
      for (const {
        pos: { x, y, z },
        anchor,
        unlinked,
      } of nodes) {
        ctx.globalAlpha = anchor ? 0.85 + 0.15 * z : 0.61 + 0.35 * z;
        if (anchor) {
          ctx.save();
          ctx.translate(x, y);
          ctx.fillStyle = glow;
          ctx.fillRect(-13, -13, 26, 26);
          ctx.restore();
        }
        ctx.fillStyle = anchor ? '#fff6ce' : unlinked ? '#e0c58a' : '#d8e8ce';
        ctx.beginPath();
        ctx.arc(x, y, anchor ? 2.85 : unlinked ? 0.94 : 1.42, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
      placeNames();
    }
    animatePreview(link, draw);
  }
  function page() {
    const q = new URLSearchParams(location.hash.split('?')[1] || ''),
      view = ['core', 'all', 'atlas'].includes(q.get('view')) ? q.get('view') : 'core';
    if (Object.hasOwn(periodAliases, q.get('period'))) q.set('period', periodAliases[q.get('period')]);
    const scope = q.get('filter'),
      initial = q.get('initial');
    state = {
      view,
      q: q.get('q') || '',
      filter: Object.hasOwn(scopeOptions, scope) ? scope : 'all',
      initial: view === 'all' && initial?.length === 1 && initials.includes(initial) ? initial : '',
      order: q.get('order') === 'name' ? 'name' : 'default',
      page: Math.max(1, parseInt(q.get('p'), 10) || 1),
    };
    for (const [key, values] of Object.entries(filterOptions))
      state[key] = values.includes(q.get(key)) ? q.get(key) : '全部';
    const heading = `<section class="people-heading ${view === 'atlas' ? 'container has-atlas' : 'people-directory-heading'}">
      ${view === 'atlas' ? '' : `<img class="directory-painting" src="${window.SANGUO_VISUALS.scenes.people.src}" alt="${esc(window.SANGUO_VISUALS.scenes.people.alt)}" width="1983" height="793" fetchpriority="high">`}
      <div><span class="eyebrow">人物 · 相遇 · 时代</span><h1>三国<span>人物馆</span></h1><p>循着一个名字，<span>看见一整个时代。</span></p></div>${edition(view)}</section>`;
    if (view === 'atlas')
      return `${heading}<div class="container people-world">${tabs(view)}${window.SANGUO_STAR.page()}</div>`;
    return `${heading}<div class="container people-world people-catalogue">
      <div class="people-directory-tools">
        <label class="people-search"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><circle cx="10.5" cy="10.5" r="6.5"/><path d="m16 16 5 5"/></svg><input id="people-search" type="search" value="${esc(state.q)}" placeholder="搜索姓名、字或别称" aria-label="搜索人物"></label>
        <button type="button" class="people-filter-toggle" id="people-filter-toggle" aria-expanded="false" aria-controls="people-filters"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><path d="M4 7h16M4 17h16"/><circle cx="9" cy="7" r="2" fill="var(--paper)"/><circle cx="15" cy="17" r="2" fill="var(--paper)"/></svg>筛选<span id="people-filter-count" hidden></span></button>
      </div>
      ${filterPanel()}
      <div class="people-directory-main">
        <div class="directory-browse">
          ${tabs(view)}
          <div class="people-result-status">
            <span id="people-count" role="status" aria-live="polite"></span>
            <button type="button" id="people-clear" hidden>清除筛选</button>
            <select id="people-order" aria-label="人物排序"><option value="default">默认排序</option><option value="name" ${state.order === 'name' ? 'selected' : ''}>按姓名</option></select>
          </div>
        </div>
        ${nameIndex()}
        <div id="people-applied" hidden></div>
      <div id="people-results"></div><div id="people-pagination" class="people-pagination"></div>
      <details class="people-coverage"><summary>这份人物名录如何整理？</summary><p>收录公开编者名录的 ${data.coverage.rosterRows} 条记录，合并明确异名，并补入本站导读线索。现有 ${data.coverage.people} 个人物条目、${data.coverage.designations} 个名号和 ${data.coverage.groups} 个群体条目。其中 ${data.coverage.located} 项能在小说中定位，${data.coverage.historyOnly} 项仅有史料线索，${data.coverage.traditionOnly} 项仅见于后世传说。<a href="#/people?view=all&amp;filter=unlocated">另有 ${data.coverage.indexOnly} 项待查证</a>，其中 <a href="#/people?view=all&amp;filter=ambiguous">${data.coverage.ambiguous} 项姓名或称谓待辨</a>。</p><p>姓名命中不等于身份已经确认。同名、称谓、回顾性提及须结合上下文阅读；名录和导读也可能遗漏人物。本站不把“已收录”写成“已逐条校核”。</p><a href="${data.source.url}" target="_blank" rel="noopener">查看编者名录来源 ↗</a><p class="source-note">维基文库贡献者编纂，按 CC BY-SA 4.0 许可重新编排；该页面为现代名录，并非小说原著附录。<a href="#/about">署名、修改与许可说明 →</a></p></details>
      </div>
    </div>`;
  }
  function identityCard(p, destination) {
    const badge = p.core ? p.role || '人物档案' : p.rosterReviewed ? status(p) : '';
    const summary = p.core
      ? p.life
      : p.chapters.length
        ? `初见文字 · 第${p.chapters[0]}回 · 共${p.chapters.length}回线索`
        : p.pending
          ? '查看待核原因'
          : p.tradition
            ? '对读两种记载'
            : p.historyLinked
              ? '史料卷篇已定位'
              : p.editionEvidence?.length
                ? '维基文库本已有出处'
                : '等待原文定位';
    return `<a class="people-entry ${p.core ? 'has-profile' : ''}" href="#/${destination}/${p.id}"><div class="people-entry-art">${art(p)}</div><div class="people-entry-body">${badge && !p.core ? `<span class="eyebrow">${esc(badge)}</span>` : ''}<h2>${esc(label(p))}<small>${esc(p.core && p.zi ? '字 ' + p.zi : '')}</small></h2>${p.name !== label(p) ? `<span class="person-disambiguation">${esc(p.name.slice(p.shortName.length))}</span>` : ''}${p.core || p.historyLinked || p.displayName ? `<p>${esc(p.intro)}</p>` : ''}<div class="people-entry-foot"><span>${p.core ? `<span class="people-role">${esc(badge)}</span>` : ''}${esc(summary)}</span><span class="people-entry-open" aria-hidden="true">读人物 <i>↗</i></span></div></div></a>`;
  }
  function directoryCard(p) {
    const portrait = portraitOf(p);
    const splitName = p.identityNote?.startsWith('同名分读');
    const example =
      !p.core && !splitName && state.filter === 'all'
        ? directoryFacts.get(p.id).find((f) => f.roles?.length)
        : null;
    const fact = matchingFact(p, state) || example;
    const summary =
      state.filter !== 'all'
        ? scopeOptions[state.filter]
        : splitName
          ? '同名分读 · 按回目辨认'
          : status(p) === '正文线索'
            ? `《演义》涉及 ${p.chapters.length} 回`
            : status(p);
    const subtitle = fact
      ? esc(factLabel(fact, state.period))
      : p.core
        ? `${esc(p.role)}<span>·</span>${esc(p.life)}`
        : esc(summary);
    const source = p.chapters.length
      ? `第 ${p.chapters[0]} 回`
      : p.historyLinked
        ? '史料'
        : p.tradition
          ? '传说'
          : '';
    const force = fact ? fact.force : p.core ? p.force : null;
    const tagLabel = fact?.roles?.length ? (state.role !== '全部' ? state.role : fact.roles[0]) : force;
    const tag = tagLabel
      ? `<span class="entry-force" data-force="${esc(force)}">${esc(tagLabel)}</span>`
      : `<span>${source}</span>`;
    const name = label(p);
    const split = name.indexOf('（');
    const primary = split < 0 ? name : name.slice(0, split);
    const secondary = split >= 0 ? name.slice(split) : p.zi ? '字 ' + p.zi : '';
    return `<a class="people-entry ${portrait ? 'with-portrait' : 'with-monogram'}" href="${link(p.id, state.period)}">
      <div class="people-entry-art">${art(p)}</div>
      <div class="people-entry-body">
        <h2>${esc(primary)}${secondary ? `<small>${esc(secondary)}</small>` : ''}</h2>
        <p>${subtitle}</p>
        <div class="people-entry-foot">${tag}<span class="people-entry-open" aria-hidden="true">查看人物 <i>→</i></span></div>
      </div>
    </a>`;
  }
  function matchesScope(p, filter) {
    switch (filter) {
      case 'located':
        return p.chapters.length > 0;
      case 'history':
        return inHistory.has(p.id);
      case 'both':
        return p.chapters.length && inHistory.has(p.id);
      case 'novelOnly':
        return p.chapters.length && !inHistory.has(p.id);
      case 'historyOnly':
        return !p.chapters.length && inHistory.has(p.id);
      case 'profile':
        return p.core;
      case 'trail':
        return onMap.has(p.id);
      case 'related':
        return linked.has(p.id);
      case 'noRole':
        return !directoryFacts.get(p.id).some((f) => f.roles?.length);
      case 'noForce':
        return !directoryFacts.get(p.id).some((f) => f.force);
      case 'noPeriod':
        return !directoryFacts.get(p.id).some((f) => f.start);
      case 'designation':
        return p.designation;
      case 'tradition':
        return p.tradition;
      case 'comparison':
        return p.editionEvidence?.length || p.externalEvidence?.some((e) => e.type === 'novel-edition');
      case 'unlocated':
        return p.pending;
      case 'ambiguous':
        return p.needsDisambiguation;
      default:
        return true;
    }
  }
  function matchesFilters(p, conditions) {
    return matchesScope(p, conditions.filter) && matchingFact(p, conditions) !== undefined;
  }
  function updateCounts(candidates) {
    const count = (key, value) => {
      const conditions = { ...state, [key]: value };
      return candidates.reduce((n, p) => n + Number(!!matchesFilters(p, conditions)), 0);
    };
    for (const input of document.querySelectorAll('#people-filters input')) {
      const n = count(input.name, input.value);
      input.setAttribute('aria-label', `${input.value}，全馆 ${n} 条`);
      input.nextElementSibling.querySelector('small').textContent = n;
      input.closest('label').classList.toggle('no-match', n === 0);
    }
    for (const option of document.querySelectorAll('#people-filters option')) {
      const key = option.closest('select').name;
      const label = key === 'filter' ? scopeOptions[option.value] : periods[option.value][0];
      option.textContent = label + ' · ' + count(key, option.value);
    }
  }
  function results(fromFilter = false) {
    const activeKeys = Object.keys(filterOptions).filter((k) => state[k] !== '全部');
    const candidates = people.filter(
      (p) =>
        (!state.q || text(p).includes(state.q)) &&
        (!state.initial || nameInitials(p).includes(state.initial)),
    );
    const all = candidates.filter((p) => matchesFilters(p, state));
    let filtered = state.view === 'core' ? all.filter((p) => p.core) : all;
    // Choosing an out-of-core identity should immediately reveal its matches.
    if (fromFilter && state.view === 'core' && !filtered.length && all.length) {
      state.view = 'all';
      filtered = all;
      document.querySelector('[data-people-view="core"]').removeAttribute('aria-current');
      document.querySelector('[data-people-view="all"]').setAttribute('aria-current', 'page');
      document.querySelector('.directory-initials').hidden = false;
    }
    updateCounts(candidates);
    if (state.order === 'name') filtered.sort((a, b) => nameOrder.compare(a.name, b.name));
    const size = 24,
      total = Math.max(1, Math.ceil(filtered.length / size));
    state.page = Math.min(state.page, total);
    const query = new URLSearchParams(location.hash.split('?')[1] || '');
    if (state.view === 'all') query.set('view', 'all');
    for (const [key, value] of Object.entries({
      q: state.q,
      initial: state.initial,
      order: state.order === 'name' ? 'name' : '',
      filter: state.filter === 'all' ? '' : state.filter,
      p: state.page > 1 ? state.page : '',
    })) {
      if (value) query.set(key, value);
      else query.delete(key);
    }
    for (const key of Object.keys(filterOptions)) {
      if (state[key] === '全部') query.delete(key);
      else query.set(key, state[key]);
    }
    history.replaceState(null, '', '#/people' + (query.size ? '?' + query : ''));
    const activeFilters = Number(state.filter !== 'all') + activeKeys.length;
    const badge = document.querySelector('#people-filter-count');
    badge.hidden = !activeFilters;
    badge.textContent = activeFilters;
    document.querySelector('#people-clear').hidden = !state.q && !activeFilters && !state.initial;
    document
      .querySelectorAll('[data-initial]')
      .forEach((button) =>
        button.setAttribute('aria-pressed', String(button.dataset.initial === state.initial)),
      );
    const otherView = state.view === 'core' ? 'all' : 'core';
    document.querySelector(`[data-people-view="${state.view}"]`).href = location.hash;
    const other = document.querySelector(`[data-people-view="${otherView}"]`);
    query.delete('p');
    query.delete('initial');
    query.set('view', otherView);
    other.href = '#/people?' + query;
    const atlasURL =
      '#/people?view=atlas' + (state.period === '全部' ? '' : '&period=' + encodeURIComponent(state.period));
    document
      .querySelectorAll('[data-people-view="atlas"], .atlas-preview')
      .forEach((a) => (a.href = atlasURL));
    const chips = document.querySelector('#people-applied');
    chips.hidden = !activeFilters;
    const labels = {
      force: state.force,
      period: periods[state.period][0],
      role: state.role,
      filter: scopeOptions[state.filter],
    };
    chips.innerHTML =
      [...activeKeys, ...(state.filter !== 'all' ? ['filter'] : [])]
        .map(
          (k) =>
            `<button type="button" data-remove-filter="${k}" aria-label="移除${labels[k]}">${labels[k]} <span aria-hidden="true">×</span></button>`,
        )
        .join('') +
      (activeFilters && state.view === 'core' && all.length > filtered.length
        ? `<a href="${esc(other.hash)}">全馆 ${all.length} 条 →</a>`
        : '');
    document.querySelector('#people-apply').textContent =
      `查看${state.view === 'core' ? '核心人物' : '全部人物'} · ${filtered.length} 条`;
    document.querySelector('#people-count').textContent = `共 ${filtered.length.toLocaleString('zh-CN')} 条`;
    document.querySelector('#people-results').innerHTML = filtered.length
      ? `<div class="people-cards ${state.view === 'core' ? 'core-cards' : ''}">${filtered
          .slice((state.page - 1) * size, state.page * size)
          .map(directoryCard)
          .join('')}</div>`
      : `<div class="empty-state"><h2>没有符合条件的条目</h2>
        <p>试试去掉一个条件。${state.period !== '全部' ? '年代不详和仅有小说回次的经历不参与历史时期筛选。' : ''}</p>
        ${state.view === 'core' && all.length ? `<a class="btn btn-primary" href="${esc(other.hash)}">在全部人物中查找</a>` : ''}
        <button class="btn" id="reset-people">清除筛选</button></div>`;
    document.querySelector('#people-pagination').innerHTML =
      total > 1
        ? `<button class="btn" id="people-prev" ${state.page === 1 ? 'disabled' : ''}>← 上一页</button><label>第 <input id="people-page" type="number" min="1" max="${total}" value="${state.page}" aria-label="跳至人物页码"> / ${total} 页</label><button class="btn" id="people-next" ${state.page === total ? 'disabled' : ''}>下一页 →</button>`
        : '';
    const setPage = (n) => {
      state.page = Math.min(total, Math.max(1, n));
      results();
      document.querySelector('.people-directory-tools').scrollIntoView({ block: 'start', behavior: 'auto' });
    };
    document.querySelector('#people-prev')?.addEventListener('click', () => setPage(state.page - 1));
    document.querySelector('#people-next')?.addEventListener('click', () => setPage(state.page + 1));
    document
      .querySelector('#people-page')
      ?.addEventListener('change', (e) => setPage(parseInt(e.target.value) || 1));
    document.querySelector('#reset-people')?.addEventListener('click', clearFilters);
  }
  function clearFilters() {
    state.q = '';
    state.filter = 'all';
    state.initial = '';
    state.page = 1;
    for (const key of Object.keys(filterOptions)) state[key] = '全部';
    document.querySelectorAll('#people-filters input').forEach((r) => {
      r.checked = r.value === '全部';
    });
    document.querySelector('#people-period').value = '全部';
    document.querySelector('#people-search').value = '';
    document.querySelector('#people-filter').value = 'all';
    results();
  }
  function mount() {
    if (state.view === 'atlas') {
      window.SANGUO_STAR.mount();
      return;
    }
    mountPreview();
    const input = document.querySelector('#people-search');
    if (!matchMedia('(max-width: 930px)').matches) input.placeholder += '，如诸葛亮、孔明';
    input.addEventListener('input', () => {
      state.q = input.value.trim();
      state.page = 1;
      results();
    });
    const filters = document.querySelector('#people-filters');
    filters.addEventListener('change', (e) => {
      state[e.target.name] = e.target.value;
      state.page = 1;
      results(true);
    });
    document.querySelector('#people-applied').addEventListener('click', (e) => {
      const key = e.target.closest('button')?.dataset.removeFilter;
      if (!key) return;
      state[key] = key === 'filter' ? 'all' : '全部';
      state.page = 1;
      if (key === 'role' || key === 'force')
        filters.querySelector(`input[name="${key}"][value="全部"]`).checked = true;
      else filters.querySelector(`#people-${key}`).value = state[key];
      results();
      (document.querySelector('#people-applied button') || input).focus({ preventScroll: true });
    });
    document.querySelector('#people-apply').addEventListener('click', () => {
      const button = document.querySelector('#people-filter-toggle');
      filters.classList.remove('is-open');
      button.setAttribute('aria-expanded', 'false');
      button.focus({ preventScroll: true });
      document.querySelector('.people-directory-tools').scrollIntoView({ block: 'start' });
    });
    document.querySelector('#people-order').addEventListener('change', (e) => {
      state.order = e.target.value;
      state.page = 1;
      results();
    });
    document.querySelectorAll('[data-initial]').forEach((button) =>
      button.addEventListener('click', () => {
        state.initial = button.dataset.initial;
        state.page = 1;
        results();
      }),
    );
    document.querySelector('#people-filter-toggle').addEventListener('click', (e) => {
      const expanded = filters.classList.toggle('is-open');
      e.currentTarget.setAttribute('aria-expanded', String(expanded));
    });
    document.querySelector('#people-clear').addEventListener('click', clearFilters);
    results();
  }
  function variants(id) {
    return Object.hasOwn(data.disambiguationLinks, id) ? data.disambiguationLinks[id].map(byId) : [];
  }
  function chooseIdentity(id, destination = 'person') {
    const choices = variants(id);
    if (!choices.length) return '';
    const name = choices[0].shortName;
    return `<section class="container section"><span class="eyebrow">同名人物辨认</span><h1>选择要阅读的${esc(name)}</h1><p>下面的记载使用相同的名字或称谓，请按身份选择。</p><div class="people-cards">${choices.map((p) => identityCard(p, destination)).join('')}</div><a class="text-link" href="#/people?view=all&q=${encodeURIComponent(name)}">返回人物检索 →</a></section>`;
  }
  function historyLink(e) {
    const query = new URLSearchParams({ s: e.section, p: e.page || 1, find: e.locator });
    const label = e.type === 'annotation' ? '裴注' : '正文';
    return `<a href="#/history/${e.volume}?${esc(query)}">卷${e.volume} · ${label}「${esc(e.locator)}」→</a>`;
  }
  function historyEvidence(p) {
    if (!p.identityHistory?.length) return '';
    const links = p.identityHistory.map(historyLink);
    return `<p class="source-note">《三国志》对照 · ${links.join(' · ')}</p>`;
  }
  const referenceTypes = {
    history: '史书',
    geography: '地理文献',
    reference: '工具书',
    transcription: '馆藏释文',
    'novel-edition': '小说版本',
    tradition: '后世传说',
    portents: '符瑞故事',
  };
  function referenceList(refs) {
    return `<ul class="roster-references">${refs
      .map((e) => {
        if (e.chapter) return `<li><span>《三国演义》</span>${passageLink(e)}</li>`;
        if (e.volume) return `<li><span>《三国志》</span>${historyLink(e)}</li>`;
        return `<li><span>${esc(referenceTypes[e.type])}</span><a href="${esc(e.url)}" target="_blank" rel="noopener noreferrer">${esc(e.name)}「${esc(e.locator)}」↗</a></li>`;
      })
      .join('')}</ul>`;
  }
  function reviewedDetail(p) {
    const refs = [...p.identityEvidence, ...p.identityHistory, ...p.externalEvidence];
    const siblings = Object.values(data.disambiguationLinks).find((ids) => ids.includes(p.id)) || [];
    const other = siblings.filter((id) => id !== p.id).map(byId);
    const name = p.name.slice(p.shortName.length);
    return `<div class="container person-reading roster-reading">
      <aside class="person-reading-aside">
        <a class="text-link" href="#/people?view=all">← 人物馆</a>
        <div class="person-reading-art">${art(p)}</div>
        <span class="eyebrow">${status(p)}</span><h1>${esc(p.shortName)}${name ? `<small>${esc(name)}</small>` : ''}</h1>
        ${p.zi ? `<p class="person-reading-zi">字 ${esc(p.zi)}</p>` : ''}
        ${p.origin ? `<p>籍贯 · ${esc(p.origin)}</p>` : ''}
        ${p.aliases.length ? `<p>其他写法或称谓 · ${esc(p.aliases.join('、'))}</p>` : ''}
        <a class="text-link" href="#/people?view=atlas&person=${p.id}">在群英星图中查看 ↗</a>
      </aside>
      <article class="person-reading-main">
        <header><span class="eyebrow">人物馆 / 名录校核</span><h2>${p.pending ? '尚待查证' : p.tradition ? '两种说法' : p.designation ? '史料中的名号' : '文献记载'}</h2></header>
        <section id="person-bio-section">
          <p>${esc(p.intro)}</p>
          ${p.identityNote ? `<p class="roster-note">${esc(p.identityNote)}</p>` : ''}
          ${directoryEvidence(p)}
          ${other.map((q) => `<a class="text-link" href="${link(q.id)}">另见同名条目 · ${esc(q.name)} →</a>`).join('')}
          ${refs.length ? `<h3>核对原文</h3>${referenceList(refs)}` : ''}
        </section>
        ${p.comparisonEvidence.length ? `<section class="roster-comparison"><h3>仅供辨别</h3><p>以下材料用于说明容易混淆的地方，不计入本条的出场记录。</p>${referenceList(p.comparisonEvidence)}</section>` : ''}
        ${p.excerpts.length ? `<section id="person-chapters-section"><h3>小说片段</h3>${p.excerpts.map(excerpt).join('')}</section>` : ''}
        <details class="people-coverage"><summary>名录与校核说明</summary>
          <p>编者名录原写作“${esc(p.rosterName)}”。名录用于检索，具体判断以上方列出的材料为准。无据可查的经历不作补写。</p>
          <a href="${esc(data.source.url)}" target="_blank" rel="noopener noreferrer">维基文库贡献者整理的名录 ↗</a>
          <a href="#/about">署名与许可说明 →</a>
        </details>
      </article></div>`;
  }
  function relationSection(rels, id) {
    const dated = rels.some(
      (r) => r.layer === 'official_history' && Number.isInteger(r.startYear) && Number.isInteger(r.endYear),
    );
    return `<section id="person-relations-section">
      <h3>人物关系 <small aria-live="polite">${rels.length}</small></h3>
      ${
        dated
          ? `<label class="directory-select relation-period">历史时期
        <select id="person-relation-period" data-person="${id}">${periodOptions('全部')}</select></label>
        <p class="source-note">选定时期只看有纪年的史料关系。小说关系和年代未详的记录可在“全部时期”查看。</p>`
          : ''
      }
      <div class="person-relations">${rels.length ? rels.map((r) => relationshipHTML(r, id)).join('') : '<p>尚无逐条整理的关系。可以在星图中查看同回文字线索。同回提及不代表相识或同场。</p>'}</div>
      <a class="text-link" href="#/people?view=atlas&person=${id}">在群英星图中展开 →</a>
    </section>`;
  }
  function syncProfileLinks(value) {
    const targets =
      '.person-reading-aside a[href^="#/people?"], #person-relations-section a[href^="#/person/"]';
    for (const a of document.querySelectorAll(targets)) {
      const [path, search] = a.hash.split('?'),
        q = new URLSearchParams(search);
      if (value === '全部') q.delete('period');
      else q.set('period', value);
      a.href = path + (q.size ? '?' + q : '');
    }
  }
  function filterRelations(select) {
    const id = select.dataset.person,
      section = select.closest('section');
    const q = new URLSearchParams({ view: 'atlas', person: id });
    if (select.value !== '全部') q.set('period', select.value);
    const model = window.SANGUO_STAR_MODEL;
    const rels = model.filterEdges(relationsFor(id), model.readFilters(q, timeline));
    section.querySelector(':scope > h3 small').textContent = rels.length;
    section.querySelector('.person-relations').innerHTML =
      rels.map((r) => relationshipHTML(r, id)).join('') || '<p>本期暂无可确定年代的关系记录。</p>';
    section.querySelector(':scope > a').href = '#/people?' + q;
    syncProfileLinks(select.value);
  }
  function detail(id) {
    const choices = chooseIdentity(id);
    if (choices) return choices;
    const p = byId(id);
    if (!p)
      return `<section class="container section"><h1>暂未收录这个人物</h1><a href="#/people?view=all">返回人物馆</a></section>`;
    if (p.rosterReviewed) return reviewedDetail(p);
    const rels = relationsFor(id),
      trail = window.SANGUO_TRAILS?.people.find((t) => t.id === id);
    return `<div class="container person-reading"><aside class="person-reading-aside"><a class="text-link" href="#/people?view=${p.core ? 'core' : 'all'}">← 人物馆</a><div class="person-reading-art">${art(p)}</div><span class="eyebrow">${status(p)}</span><h1>${esc(label(p))}</h1>${p.zi ? `<p class="person-reading-zi">${p.core ? '字' : '名录载字'} ${esc(p.zi)}</p>` : ''}<p class="person-life">${esc(p.life || trail?.life || '生卒年不详')}</p><p>${esc(p.intro)}</p><a class="btn btn-primary" href="#/people?view=atlas&person=${p.id}">在星图中看关系 ↗</a>${trail ? `<a class="btn" href="#/map?trail=${p.id}">在地图上看足迹 →</a>` : ''}</aside><article class="person-reading-main"><header><span class="eyebrow">人物档案 / ${p.core ? '从生平走入时代' : '沿原文寻找线索'}</span><h2>${p.core ? '在时代中，理解一个人' : '从名字出发，回到原著'}</h2><nav class="person-reading-nav">${[
      ['bio', '人物概览'],
      ['life', '关键经历'],
      ['relations', '人物关系'],
      ['chapters', '原著线索'],
    ]
      .map(([k, t]) => `<button data-reading-section="${k}">${t}</button>`)
      .join(
        '',
      )}</nav></header><section id="person-bio-section"><h3>人物概览</h3>${p.biography ? p.biography.map((t) => `<p>${esc(t)}</p>`).join('') : `<p>${esc(p.intro)}</p>${p.directory?.length ? '' : '<p>本条保留现有文献线索，生平与势力经历待补。</p>'}`}${p.identityNote ? `<p class="source-note">${esc(p.identityNote)}</p>` : ''}${p.editionEvidence?.length ? `<div class="source-note">小说底本 · ${p.editionEvidence.map((e) => `<a href="${esc(e.url)}" target="_blank" rel="noopener noreferrer">维基文库第${e.chapter}回「${esc(e.locator)}」↗</a>`).join(' · ')}</div>` : ''}${p.identityEvidence?.length ? `<p class="source-note">辨认依据 · ${p.identityEvidence.map(passageLink).join(' · ')}</p>` : ''}${historyEvidence(p)}${directoryEvidence(p)}${p.needsDisambiguation ? `<div class="identity-note"><strong>先辨认同名与称谓</strong><p>“${esc(p.name)}”存在同名或称谓歧义，下方命中按姓名检索汇集，尚不能全部归于同一个人。</p></div>` : ''}<dl class="person-facts"><div><dt>${p.core || p.historyLinked ? '籍贯' : '名录籍贯'}</dt><dd>${esc(p.origin || '籍贯不详')}</dd></div><div><dt>其他写法 / 称谓</dt><dd>${esc(p.aliases.join('、') || '暂无已整理异名')}</dd></div><div><dt>材料范围</dt><dd>${p.chapters.length} 回文字线索 · ${rels.length} 条已整理关系</dd></div></dl>${p.sourceIds?.length ? `<p class="source-note">${sources(p.sourceIds)}${p.sourcePassage ? ' · 段落索引「' + esc(p.sourcePassage) + '」' : ''}<br>以上为编辑概述，来源已关联，未完成逐条版本校核；生年不明者不填推测年份。</p>` : ''}</section><section id="person-life-section"><h3>${trail ? '关键经历' : '首次文字线索'}</h3>${
      trail
        ? `<ol class="person-life-list">${trail.stops
            .filter((s) => s.layer !== 'novel')
            .map(
              (s, i) =>
                `<li><time>${s.yearNote || s.year + '年'}</time><div><h4>${esc(s.place || s.site)}</h4><p>${esc(s.what)}</p><p class="source-note"><a href="${window.SANGUO_MAP.trailLink(trail, s, '')}">第 ${i + 1} 站 · 查看足迹 →</a>　${window.SANGUO_MAP.cite(s.sources, s.reading)}${s.sourceNote ? ` · ${esc(s.sourceNote)}` : ''}${s.status === 'inferred' ? ' · 编年/位置含推定' : ''}</p></div></li>`,
            )
            .join('')}</ol>`
        : p.excerpts.length
          ? excerpt(p.excerpts[0])
          : p.editionEvidence?.length
            ? '<p>本站底本尚无可确认的位置，可从上方对读本查看所引原文。</p>'
            : '<p>暂未在小说中确认这个人名，可能与异体字、称谓或版本差异有关。</p>'
    }</section>${p.comparison ? `<section><h3>演义与史实，分开读</h3><div class="person-comparisons">${p.comparison.map((c) => `<article><h4>${esc(c.title)}</h4><p>${esc(c.text)}</p><p class="source-note">${sources(c.sourceIds)}${c.sourceNote ? ' · ' + esc(c.sourceNote) : ''}</p><div class="chips">${c.chapters.map((n) => `<a class="chip" href="#/story/chapter-${n}">第${n}回 →</a>`).join('')}</div></article>`).join('')}</div></section>` : ''}${relationSection(rels, id)}<section id="person-chapters-section"><h3>原著线索</h3><p class="source-note">按姓名或已整理异名定位；包含人物被回顾、评论等情况，不等同于登场次数。正文尚未逐字校订。</p><div class="person-chapter-links">${p.chapters.map((n) => `<a href="#/story/chapter-${n}" title="${esc(window.SANGUO_DATA.chapters[n - 1].title)}">第${n}回</a>`).join('') || '<p>暂无正文定位。</p>'}</div>${p.excerpts
      .slice(trail ? 0 : 1)
      .map(excerpt)
      .join(
        '',
      )}</section>${window.SANGUO_TOPICS_UI?.relatedTo('people', id) || ''}<details class="people-coverage"><summary>名录与校核说明</summary><p>维基文库贡献者整理的姓名线索，本站按原著重新定位、合并与编排；名录整理层沿用 CC BY-SA 4.0。<a href="#/about">署名与许可说明 →</a></p><a href="${data.source.url}" target="_blank" rel="noopener">名录出处 ↗</a><p>${p.core ? '本条已补充人物概述与正史足迹。' : '本条尚未完成生平与史实校核。'}</p></details></article></div>`;
  }
  function excerpt(e) {
    return `<blockquote class="person-excerpt"><p>“${esc(e.text)}”</p><footer><a href="#/story/chapter-${e.chapter}?section=${e.section}&amp;highlight=${encodeURIComponent(e.matched)}">《三国演义》第${e.chapter}回 · 阅读第${e.section}节 →</a></footer></blockquote>`;
  }
  function mountDetail() {
    const select = document.querySelector('#person-relation-period');
    const [path, search] = location.hash.split('?'),
      q = new URLSearchParams(search);
    const value = q.get('period');
    if (Object.hasOwn(periods, value)) {
      if (select) {
        select.value = value;
        filterRelations(select);
      } else syncProfileLinks(value);
    }
    select?.addEventListener('change', () => {
      filterRelations(select);
      if (select.value === '全部') q.delete('period');
      else q.set('period', select.value);
      history.replaceState(null, '', path + (q.size ? '?' + q : ''));
    });
    document.querySelectorAll('[data-reading-section]').forEach((b) =>
      b.addEventListener('click', () => {
        const el = document.getElementById(`person-${b.dataset.readingSection}-section`);
        el?.scrollIntoView({
          behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth',
          block: 'start',
        });
      }),
    );
  }
  return {
    page,
    mount,
    stop,
    detail,
    mountDetail,
    byId,
    label,
    text,
    art,
    esc,
    sourceLabel,
    sources,
    relationLabel,
    period,
    relationsFor,
    status,
    relationshipHTML,
    variants,
    chooseIdentity,
    evidenceLinks,
    reviewLabel,
  };
})();
