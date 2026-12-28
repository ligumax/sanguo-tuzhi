window.SANGUO_MAP = (() => {
  const esc = (v) =>
    String(v).replace(
      /[&<>"']/g,
      (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c],
    );
  const $ = (s) => document.querySelector(s);
  const data = () => window.SANGUO_MAP_DATA.places;
  const H = () => window.SANGUO_MAP_HISTORY;
  let state;
  let observers = [];
  function stop() {
    observers.forEach((o) => o.disconnect());
    observers = [];
  }
  const snapshot = (year = state.year) => H().snapshots.find((s) => s.year === year);
  // Year-end control of a place in a snapshot; colours mark who held the place, never borders.
  const control = (p, year = state.year) => {
    const s = snapshot(year);
    return (
      s &&
      (s.all ||
        H().places[p.name]?.control?.[year] || {
          faction: 'unknown',
          status: 'unattested',
          note: '此处尚无对应年份的已整理归属记录。',
        })
    );
  };
  const faction = (c) => H().factions[c.faction];
  function cite(ids, reading) {
    return ids
      .map((id) => {
        const source = window.SANGUO_HISTORY_SOURCES[id];
        if (!source) return '';
        const title = esc(`《${source.work}·${source.section}》`);
        if (source.work === '三国志' && source.volume) {
          const q = new URLSearchParams();
          if (reading?.sourceId === id) {
            q.set('s', reading.section);
            q.set('p', reading.page);
            if (reading.quote) q.set('find', reading.quote);
          } else if (source.readerSection) {
            q.set('s', source.readerSection);
            q.set('p', 1);
          }
          return `<a href="#/history/${source.volume}${q.size ? '?' + q : ''}">${title} →</a>`;
        }
        return `<a href="${esc(source.url)}" target="_blank" rel="noopener">${title} ↗</a>`;
      })
      .join(' · ');
  }
  const T = () => window.SANGUO_TIMELINE;
  const events = () => T().events;
  const yearEvents = (year) => events().filter((e) => e.year === year);
  const milestone = (year) => yearEvents(year).find((e) => T().milestones.includes(e.id));
  const periodAt = (year) => T().periods.find((p) => p.start <= year && year <= p.end);
  const currentEvent = () => events().find((e) => e.id === state.event);
  const R = () => window.SANGUO_TRAILS;
  const trail = () => R().people.find((p) => p.id === state.trail);
  // The person compared with the chosen one: drawn in teal, badges on the other side of the dot.
  const trailB = () => state.trail && R().people.find((p) => p.id === state.compare);
  // Stops of a person; novel-only stops join only when the overlay is on.
  const stopsOf = (t) => t?.stops.filter((s) => s.layer !== 'novel' || state.novel) || [];
  // Keep the selected record itself: an optional novel scene shifts every later index.
  const sides = () =>
    [trail(), trailB()]
      .map((t, index) => {
        if (!t) return null;
        const list = stopsOf(t);
        const picked = list.indexOf(t.id === state.who ? state.picked : state.otherPicked);
        const cur =
          picked >= 0 ? picked : !state.year ? null : list.findLastIndex((s) => s.year <= state.year);
        return { t, list, cur, who: index ? 'b' : '' };
      })
      .filter(Boolean);
  const activeSide = () => sides().find((x) => x.t.id === state.who) || sides()[0];
  function followTrail(record = null, who = state.trail) {
    state.panel = 'trail';
    if (who !== state.who) state.otherPicked = state.picked;
    if (state.otherPicked?.year !== (record?.year ?? state.year)) state.otherPicked = null;
    state.who = who;
    state.picked = record;
    const x = activeSide();
    if (record) state.year = record.year;
    const latest = x.list[x.cur ?? 0];
    // A regional record has no pin. Never substitute the preceding city or the year's battle.
    state.place = latest?.place || '';
    state.event = firstEvent(state.year)?.id || '';
    state.shown = 6;
  }
  function leaveTrail() {
    state.trail = state.compare = state.who = '';
    state.picked = state.otherPicked = null;
    state.novel = false;
    state.panel = 'place';
    state.place ||= currentEvent()?.places[0] || '赤壁';
    $('.map-trail-tools').open = false;
    draw();
    center();
  }
  const stopKey = (s) => s.place || s.site;
  const stopName = (s) => s.place || s.site.split('（')[0];
  const chapterLink = (ch) => ch.map((c) => `<a href="#/story/chapter-${c}">第${c}回</a>`).join('、');
  const firstEvent = (year) => {
    const list = yearEvents(year);
    return list.find((e) => e.places.includes(state.place)) || list[0];
  };
  const pct = (year) => ((year - T().range[0]) / (T().range[1] - T().range[0])) * 100;
  const cnNum = (n) =>
    n === 1
      ? '元'
      : n <= 10
        ? '一二三四五六七八九十'[n - 1]
        : n < 20
          ? '十' + '一二三四五六七八九'[n - 11]
          : '一二三四五六七八九'[Math.floor(n / 10) - 1] +
            '十' +
            (n % 10 ? '一二三四五六七八九'[(n % 10) - 1] : '');
  // Year-end era name on the Han→Wei→Jin axis; events may override it with the era in force at the time.
  const eraName = (year) => {
    const [start, name] = T()
      .eraNames.filter(([y]) => y <= year)
      .pop();
    return `${name}${cnNum(year - start + 1)}年`;
  };
  const position = (p) => {
    const art = window.SANGUO_MAP_ART.points[p.name];
    return state.skin === 'art' && art ? { x: art[0], y: art[1] } : p;
  };
  function applySkin() {
    const canvas = $('.map-canvas');
    canvas.dataset.skin = state.skin;
    canvas.classList.toggle('motion-off', !state.motion);
    $('#map-motion').setAttribute('aria-pressed', String(state.motion));
    $('#map-motion').textContent = state.motion ? '云雾 · 开' : '云雾 · 关';
    $('#map-motion').hidden = state.skin === 'geo';
    $('#map-skin-note').textContent =
      state.skin === 'art'
        ? window.SANGUO_MAP_ART.description + ' 切换“地理参考”查看坐标位置。'
        : '地点按来源经纬度定位；底图海岸与水系为现代参照。';
    $('.map-watermark').textContent =
      state.skin === 'art' ? '山水绘卷 · 艺术示意' : '经纬度参照 · 非历史疆界';
    document.querySelectorAll('[data-map-skin]').forEach((b) => {
      const active = b.dataset.mapSkin === state.skin;
      b.classList.toggle('active', active);
      b.setAttribute('aria-pressed', String(active));
    });
  }
  function bindPan() {
    const viewport = $('.map-viewport');
    let drag;
    viewport.addEventListener('pointerdown', (e) => {
      if (e.pointerType !== 'mouse' || e.button !== 0 || e.target.closest('button')) return;
      drag = { x: e.clientX, y: e.clientY, left: viewport.scrollLeft, top: viewport.scrollTop };
      viewport.setPointerCapture(e.pointerId);
      viewport.classList.add('is-dragging');
      e.preventDefault();
    });
    viewport.addEventListener('pointermove', (e) => {
      if (drag) {
        viewport.scrollLeft = drag.left + drag.x - e.clientX;
        viewport.scrollTop = drag.top + drag.y - e.clientY;
      }
    });
    const end = () => {
      drag = null;
      viewport.classList.remove('is-dragging');
    };
    viewport.addEventListener('pointerup', end);
    viewport.addEventListener('pointercancel', end);
    viewport.addEventListener('lostpointercapture', end);
  }
  function geographyCard(p) {
    const years = p.recordYears?.map((y) => (y < 0 ? '前' + Math.abs(y) : String(y))).join('—');
    const modern = H().places[p.name]?.modern;
    return `<section class="geo-card" aria-label="地理位置与依据"><div><span class="geo-status ${p.positionType === 'disputed-reference' ? 'disputed' : ''}">${p.status}</span><span>${p.kind}</span></div>${modern ? `<p class="geo-modern"><span>今址</span>${esc(modern)}</p>` : ''}<p class="geo-coordinates">约 ${p.coordinates[0].toFixed(2)}°E · ${p.coordinates[1].toFixed(2)}°N</p><p>${esc(p.note)}</p><details><summary>坐标与来源</summary><p>${esc(p.recordName)}${p.referenceYear ? ` · ${p.referenceYear}年检索记录` : ''}</p>${years ? `<p>数据库条目覆盖：${years}年（非势力归属时段）。</p>` : ''}<p>原始经纬度：${p.coordinates.join(', ')}<br>${esc(p.coordinateSystem)}。小数位数不代表历史定位精度。</p>${p.sources.map((s) => `<a href="${esc(s.url)}" target="_blank" rel="noopener">${esc(s.title)} ↗</a>`).join('')}</details></section>`;
  }
  function controlHistory(p) {
    return `<section class="control-history" aria-label="各时期归属"><h3 class="rule-title">各时期归属 · 史籍依据</h3><ol>${H()
      .snapshots.map((s) => {
        const c = control(p, s.year),
          f = faction(c),
          on = s.year === state.year;
        return `<li class="${on ? 'active' : ''}"><button data-map-year="${s.year}" aria-pressed="${on}"><span class="control-year">${s.year}</span><i class="faction-dot faction-${f.tone}" aria-hidden="true"></i><strong>${f.name}</strong><span class="control-status status-${c.status}">${H().statuses[c.status]}</span></button>${c.nameThen || c.note ? `<p>${c.nameThen ? `时称${esc(c.nameThen)}。` : ''}${esc(c.note || '')}</p>` : ''}${c.sources?.length ? `<small>依据：${cite(c.sources)}</small>` : ''}</li>`;
      })
      .join(
        '',
      )}</ol><details class="map-source"><summary>归属怎么读？</summary><p>${H().convention}</p><p>史书明载：该年该地的归属有直接记载。据史推定：由所属州郡或前后记载推出。当年争夺：多方在此对峙。证据不足时保留疑问，不以邻近地点推定。</p><p>${H().reviewStatus}。</p></details></section>`;
  }
  function placeTrails(p) {
    const people = R()
      .people.map((t) => ({ t, stops: t.stops.filter((s) => s.layer !== 'novel' && s.place === p.name) }))
      .filter((x) => x.stops.length);
    if (!people.length) return '';
    return `<section class="map-place-trails"><h3 class="rule-title">史料中的人物足迹</h3><p>从此处出发，沿时间查看人物经历。</p>${people.map(({ t, stops }) => `<a href="${trailLink(t, stops.find((s) => s.year === state.year) || stops[0])}"><strong>${esc(t.name)}</strong><span>${[...new Set(stops.map((s) => s.year))].join('、')}年 →</span></a>`).join('')}</section>`;
  }
  function placeEvents(p) {
    const list = events().filter((e) => e.places.includes(p.name));
    return list.length
      ? `<section class="place-events" aria-label="这里发生的大事"><h3 class="rule-title">这里的大事</h3><ol>${list.map((e) => `<li><button data-event="${e.id}" class="${e.id === state.event ? 'active' : ''}" aria-pressed="${e.id === state.event}"><span class="control-year">${e.year}</span>${esc(e.title)}</button></li>`).join('')}</ol></section>`
      : '';
  }
  const personLink = (name) => {
    const people = window.SANGUO_PEOPLE.people,
      exact = people.filter((p) => p.name === name || p.shortName === name),
      aliases = people.filter((p) => p.aliases?.includes(name));
    const p = exact.length === 1 ? exact[0] : !exact.length && aliases.length === 1 && aliases[0];
    return p ? `<a href="#/person/${p.id}">${name}</a>` : name;
  };
  const hasFilters = () => state.chapter || state.person || state.q || state.group !== 'all';
  function placeStoryEvent(place) {
    if (state.panel === 'place' && hasFilters()) return;
    const selected = currentEvent();
    if (selected?.places.includes(place.name)) return selected;
    if (state.year) return events().find((e) => e.year === state.year && e.places.includes(place.name));
    return events().find((e) => e.places.includes(place.name));
  }
  function openTrails() {
    const tools = $('.map-trail-tools');
    state.layer = 'stories';
    tools.open = true;
    draw();
    tools.scrollIntoView({ block: 'start', behavior: 'instant' });
    tools.querySelector('button')?.focus({ preventScroll: true });
  }
  function relatedPeople(place, rows, event) {
    const people = window.SANGUO_PEOPLE.people;
    const names = new Map(),
      related = new Map();
    for (const person of people) {
      for (const name of new Set([person.name, ...person.aliases].filter((name) => name.length > 1))) {
        if (!names.has(name)) names.set(name, []);
        names.get(name).push(person);
      }
    }
    const add = (person, evidence, priority) => {
      if (!person || person.needsDisambiguation || person.entityType === 'group') return;
      const previous = related.get(person.id);
      if (!previous || priority < previous.priority) related.set(person.id, { person, evidence, priority });
    };
    const mapLink = (params) => {
      const query = new URLSearchParams({ place: place.name, ...params });
      if (state.back) query.set('back', state.back);
      return `#/map?${query}`;
    };
    // The place catalogue spans years. Every connection retains its own date and source.
    for (const record of events().filter((record) => record.places.includes(place.name))) {
      for (const name of record.people) {
        const matches = names.get(name) || [];
        if (matches.length === 1)
          add(
            matches[0],
            {
              type: '大事关联',
              period: `${record.year}年`,
              text: record.title,
              href: mapLink({ year: record.year, event: record.id }),
              sources: record.sources || [],
              note: record.dateNote,
            },
            record.id === event?.id ? 0 : 2,
          );
      }
    }
    for (const trail of R().people) {
      const stops = trail.stops.filter((stop) => stop.place === place.name && stop.layer !== 'novel');
      const stop = stops.find((stop) => stop.year === state.year) || stops[0];
      if (stop)
        add(
          people.find((person) => person.id === trail.id),
          {
            type: stop.status === 'inferred' ? '足迹推定' : '史料足迹',
            period: stop.yearNote || `${stop.year}年`,
            text: stop.what,
            href: trailLink(trail, stop),
            sources: stop.sources || [],
            note: stop.sourceNote,
          },
          1,
        );
    }
    // A name must be in both the chapter guide and this place's quoted passage.
    for (const row of rows) {
      for (const name of window.SANGUO_DATA.chapters[row.chapter - 1].people) {
        const matches = names.get(name) || [];
        if (matches.length !== 1) continue;
        const person = matches[0];
        const matched = [person.name, ...person.aliases].find(
          (alias) => names.get(alias)?.length === 1 && row.excerpt.includes(alias),
        );
        if (matched)
          add(
            person,
            {
              type: '小说摘句',
              period: `第${row.chapter}回`,
              text: row.excerpt,
              href: `#/story/chapter-${row.chapter}?section=${row.section}&highlight=${encodeURIComponent(matched)}`,
              sources: [],
            },
            3,
          );
      }
    }
    const painted = ({ person }) => !!(person.portrait || window.SANGUO_VISUALS.portraits[person.id]);
    return [...related.values()].sort((a, b) => a.priority - b.priority || painted(b) - painted(a));
  }
  function relatedPeopleHTML(people) {
    if (!people.length)
      return '<section class="atlas-people"><h3>相关人物</h3><p class="atlas-people-note">当前资料与回目筛选下，暂未找到可关联的人物线索。</p></section>';
    const ui = window.SANGUO_PEOPLE_UI;
    return `<section class="atlas-people"><div class="atlas-section-heading"><h3>相关人物</h3><span>${people.length}人</span></div>
      <p class="atlas-people-note">此地历年线索，年代与回目见各条依据。</p>
      <div class="atlas-portraits">${people
        .slice(0, 3)
        .map(
          ({ person, evidence }) =>
            `<a href="#/person/${person.id}">${ui.art(person)}<strong>${esc(ui.label(person))}</strong><small>${evidence.type} · ${esc(evidence.period)}</small></a>`,
        )
        .join('')}</div>
      <details class="atlas-people-evidence"><summary>关联依据${people.length > 3 ? '与更多人物' : ''}</summary>
      <p>大事人物按事件关联，小说摘句请结合上下文阅读。</p>
      <ol>${people.map(({ person, evidence }) => `<li><div><a href="#/person/${person.id}">${esc(ui.label(person))}</a><small>${evidence.type} · ${esc(evidence.period)}</small></div><p>${esc(evidence.text)}</p>${evidence.note ? `<p class="atlas-people-note">${esc(evidence.note)}</p>` : ''}<a class="text-link" href="${esc(evidence.href)}">查看${evidence.type === '小说摘句' ? '原文' : '记录'} →</a>${evidence.sources.length ? `<p class="atlas-people-sources">${cite(evidence.sources)}</p>` : ''}</li>`).join('')}</ol></details></section>`;
  }
  function trailLink(t, s, back = state?.back) {
    const q = new URLSearchParams({
      trail: t.id,
      who: t.id,
      year: s.year,
      stop: t.stops.filter((s) => s.layer !== 'novel').indexOf(s),
    });
    if (s.place) q.set('place', s.place);
    if (back) q.set('back', back);
    return '#/map?' + q;
  }
  function yearRecords(year) {
    const links = R().people.flatMap((t) =>
      t.stops
        .filter((s) => s.year === year && s.layer !== 'novel')
        .map((s) => `<a href="${trailLink(t, s)}"><strong>${t.name}</strong> ${esc(stopName(s))} →</a>`),
    );
    return links.length
      ? `<section class="atlas-year-records"><h4>这一年的足迹</h4>${links.join('')}</section>`
      : '';
  }
  function drawResults(list) {
    const box = $('#map-results');
    box.hidden = state.panel !== 'place' || !hasFilters();
    if (box.hidden) {
      box.innerHTML = '';
      return;
    }
    const n = state.chapter,
      matched = list.filter((x) => x.rows.length);
    const references = n ? events().filter((e) => e.novel?.chapters.includes(n)) : [];
    const trails = n
      ? R().people.flatMap((t) =>
          t.stops
            .filter((s) => s.layer !== 'novel' && s.novel?.chapters.includes(n))
            .map((s) => `<a href="${trailLink(t, s)}">${t.name} · ${esc(stopName(s))}足迹 →</a>`),
        )
      : [];
    const links = references.map(
      (e) =>
        `<a href="#/map?${new URLSearchParams({ year: e.year, event: e.id, ...(state.back ? { back: state.back } : {}) })}">${e.year} 年 · ${esc(e.title)} →</a>`,
    );
    box.innerHTML = `<div><strong>${n ? '第 ' + n + ' 回' : '回目筛选'} · ${matched.length} 处地名</strong><button class="text-link" id="map-all-results">清除筛选</button></div>
      ${
        matched.length
          ? `<div class="atlas-matches">${matched.map(({ p }) => `<button aria-pressed="${state.place === p.name}" data-match="${p.name}">${p.name}</button>`).join('')}</div>`
          : `<p>${n ? '当前地点索引没有匹配本回的地名。' : '没有符合全部条件的地名，请更换关键词或清除筛选。'}</p>`
      }
      ${links.length || trails.length ? `<details ${matched.length ? '' : 'open'}><summary>史料对读</summary>${links.join('')}${trails.join('')}</details>` : ''}
      ${n ? `<a href="#/story/chapter-${n}">返回第 ${n} 回原文 →</a>` : ''}`;
    $('#map-all-results').addEventListener('click', reset);
    box
      .querySelectorAll('[data-match]')
      .forEach((b) => b.addEventListener('click', () => select(b.dataset.match)));
  }
  function drawYearCard() {
    $('.map-reading-rail').scrollTop = 0;
    const event = currentEvent();
    $('.map-reading-rail').scrollTop = 0;
    $('#map-story-card').innerHTML =
      `<div class="atlas-story-copy"><p class="atlas-story-date">${state.year} 年 · ${esc(event?.site || periodAt(state.year)?.name || '')}</p>
      <h2>${esc(event?.title || eraName(state.year))}</h2><p class="atlas-story-intro">${esc(event?.summary || '这一年尚无独立大事条目，可沿年表查看前后记载。')}</p>
      ${event ? '<small>仅有地区记录，不标单一地点。</small>' : ''}</div>`;
  }
  function drawTrailCard() {
    const x = activeSide(),
      { t, list, cur } = x;
    const i = cur ?? 0,
      s = list[i];
    const person = window.SANGUO_PEOPLE.people.find((p) => p.id === t.id);
    const other = sides().find((side) => side.t !== t);
    const title = s ? esc(stopName(s)) : '尚无记录';
    const kind = !s
      ? '首站在 ' + list[0].year + ' 年'
      : s.layer === 'novel'
        ? '演义情节'
        : s.status === 'inferred'
          ? '据史推定'
          : '史料记载';
    const note =
      cur === null
        ? '全程概览 · 从第一站开始'
        : cur < 0
          ? '所选年份早于首条收录记录。'
          : state.year > s.year
            ? trailStatus(x) + '。最近记录不代表当年所在。'
            : '';
    const nav = (d, text) => `<button data-stride="${d}" ${list[i + d] ? '' : 'disabled'}>${text}</button>`;
    const visits = s?.place
      ? sides()
          .flatMap((side) =>
            side.list.map((r, j) =>
              r !== s && r.place === s.place
                ? `<button data-visit="${j}" data-person="${side.who}">${other ? side.t.name + ' ' : ''}${r.year} 年 · 第 ${j + 1} 站${r.layer === 'novel' ? '（演义）' : ''}</button>`
                : '',
            ),
          )
          .join('')
      : '';
    $('.map-reading-rail').scrollTop = 0;
    $('#map-story-card').innerHTML = `<div class="atlas-route">
      <a class="atlas-route-person" href="#/person/${t.id}">${window.SANGUO_PEOPLE_UI.art(person)}
        <div><h2 class="atlas-route-title" tabindex="-1">${t.name}</h2><small>${t.life}</small></div><span>人物档案 →</span>
      </a>
      <div class="atlas-route-step">
        ${nav(-1, '‹ 上一站')}<span>${s ? '第 ' + (i + 1) + ' / ' + list.length + ' 站' : '共 ' + list.length + ' 站'}</span>${nav(1, s ? '下一站 ›' : '去首站 ›')}
      </div>
      <div class="atlas-route-info" aria-live="polite">
        <div class="atlas-route-meta">${s ? s.year + ' 年 · ' : ''}${kind}${s && !s.place ? ' · 地区记录' : ''}</div>
        <h3>${title}</h3>
        ${s ? `<p>${esc(s.what)}</p>${!s.place ? `<small>${esc(s.site)} · 未作单点定位，路线在此中断。</small>` : ''}${stopSources(s)}` : ''}
        ${note ? `<small class="atlas-route-note">${esc(note)}</small>` : ''}
      </div>
      ${visits ? `<div class="atlas-visits"><small>同地记录</small>${visits}</div>` : ''}
      ${other ? `<button class="atlas-route-other" data-side="${other.t.id}">对照 · ${esc(trailStatus(other))} ⇄</button>` : ''}
      <button class="atlas-route-all">全部足迹与对比 <span>↓</span></button>
    </div>`;
    document.querySelectorAll('.atlas-visits [data-visit]').forEach((btn) =>
      btn.addEventListener('click', () => {
        selectStop(Number(btn.dataset.visit), btn.dataset.person);
        $('.atlas-route-title').focus({ preventScroll: true });
      }),
    );
    document.querySelectorAll('[data-stride]').forEach((btn) =>
      btn.addEventListener('click', () => {
        const d = Number(btn.dataset.stride);
        selectStop(i + d, x.who);
        const next = $(`[data-stride="${d}"]:enabled`) || $('.atlas-route-title');
        next.focus({ preventScroll: true });
      }),
    );
    $('.atlas-route-other')?.addEventListener('click', () => {
      const previous = other.list.includes(state.otherPicked) ? state.otherPicked : null;
      followTrail(previous, other.t.id);
      draw();
      center();
    });
    $('.atlas-route-all').addEventListener('click', () => {
      $('.map-trail-tools').open = true;
      $('#map-trail-panel').scrollIntoView({ block: 'start', behavior: 'instant' });
      $('#map-trail-compare').focus({ preventScroll: true });
    });
  }
  function drawStory(place, rows) {
    const event = placeStoryEvent(place);
    const story = window.SANGUO_DATA.independentStories.find((s) => s.id === event?.id);
    const chapter = event ? event.novel?.chapters[0] : rows[0]?.chapter;
    const mention = rows.find((r) => r.chapter === chapter);
    const modern = H().places[place.name].modern;
    const visual = story
      ? window.SANGUO_VISUALS.scenes[story.scene]
      : chapter
        ? window.SANGUO_VISUALS.chapter(chapter)
        : window.SANGUO_VISUALS.scenes.landscape;
    const people = relatedPeople(place, rows, event);
    const target = story
      ? `#/story/${story.id}`
      : chapter
        ? `#/story/chapter-${chapter}${mention ? '?section=' + mention.section + '&highlight=' + encodeURIComponent(mention.matchedTerm) : ''}`
        : '';
    const summary = story?.summary || event?.summary || `${modern}。当前筛选有 ${rows.length} 回原文提及。`;
    const rail = $('.map-reading-rail');
    if (!rail.querySelector('.atlas-story-image') || rail.dataset.storyPlace !== place.name) {
      rail.scrollTop = 0;
      rail.dataset.storyPlace = place.name;
    }
    $('#map-story-card').innerHTML =
      `<figure class="atlas-story-image"><img src="${visual.preview || visual.src}" alt="${esc(visual.alt)}"><figcaption>${story ? '情境插画' : chapter ? '第 ' + chapter + ' 回插画' : '山水意绘'}</figcaption></figure>
      <div class="atlas-story-copy"><h2>${esc(story?.title || event?.title || place.name)}</h2>
      <p class="atlas-story-date">${event ? `${event.year}年 · ${esc(story?.region || event.era || eraName(event.year))}` : esc(place.kind)}</p>
      <p class="atlas-story-intro">${esc(summary)}</p>
      ${target ? `<a class="btn btn-primary atlas-story-link" href="${target}">${story ? '阅读故事' : '阅读第 ' + chapter + ' 回'} →</a>` : ''}</div>
      ${relatedPeopleHTML(people)}
      <section class="atlas-continue"><h3>继续探索</h3><button id="atlas-open-trails"><img src="assets/icons/person.svg" alt="">查看人物的足迹 <span>›</span></button><button id="atlas-open-sources"><img src="assets/icons/book.svg" alt="">此地的原文与史料 <span>›</span></button></section>`;
    $('#atlas-open-trails').addEventListener('click', openTrails);
    $('#atlas-open-sources').addEventListener('click', () => {
      $('.atlas-evidence').open = true;
      state.panel = 'place';
      draw();
      $('#map-detail').scrollIntoView({ block: 'nearest', behavior: 'smooth' });
    });
  }
  function eventCard(e) {
    const ch = e.novel?.chapters || [];
    return `<p>${esc(e.summary)}</p><div class="map-event-meta"><span class="event-label">地点</span>${e.places.map((name) => `<button data-place="${name}">${name}</button>`).join('')}${e.site ? `<span class="event-site">${esc(e.site)}</span>` : ''}<span class="event-label">人物</span><span>${e.people.map(personLink).join('、')}</span></div>${ch.length ? `<p class="map-event-novel"><span class="chip red">演义</span><span>${chapterLink(ch)}</span>${e.novel.note ? `<span>${esc(e.novel.note)}</span>` : ''}</p>` : ''}<details class="map-source"><summary>史籍出处</summary><p>${cite(e.sources, e.reading)}</p>${e.dateNote ? `<p>${esc(e.dateNote)}。</p>` : ''}<p>${T().convention}</p><p>${T().reviewStatus}。</p></details>`;
  }
  function factionLine() {
    const s = snapshot();
    if (!state.year || !state.factions) return '';
    if (!s)
      return `<span class="event-label">地点着色</span>只在 ${H()
        .snapshots.map((x) => x.year)
        .join('、')} 年显示（取年末归属）`;
    const used = new Set(data().map((p) => control(p).faction));
    return `<span class="event-label">${s.year} 年末归属</span><ul class="faction-keys">${Object.entries(
      H().factions,
    )
      .filter(([id]) => used.has(id))
      .map(
        ([, f]) =>
          `<li><i class="faction-dot faction-${f.tone}" aria-hidden="true"></i>${f.name}${f.hint ? `<small>${f.hint}</small>` : ''}</li>`,
      )
      .join('')}</ul><small>颜色仅指地点归属</small>`;
  }
  function drawTimeline() {
    const y = state.year,
      e = currentEvent(),
      all = events(),
      i = all.indexOf(e),
      same = yearEvents(y);
    const prev = e ? all[i - 1] : [...all].reverse().find((x) => x.year < y),
      next = e ? all[i + 1] : all.find((x) => x.year > y);
    const step = (dir, ev) =>
      `<button class="map-event-step" data-step="${dir}" ${ev ? `data-event="${ev.id}" aria-label="${dir === 'prev' ? '上' : '下'}一件大事：${ev.year}年 ${ev.title}"` : `disabled aria-label="没有${dir === 'prev' ? '更早' : '更晚'}的大事"`}>${dir === 'prev' ? '‹' : '›'}</button>`;
    const range = $('#map-year'),
      period = periodAt(y),
      band = $('#map-period-band');
    $('#map-period').value = period?.start || '';
    band.hidden = !period;
    if (period) {
      band.style.left = pct(Math.max(T().range[0], period.start - 0.5)) + '%';
      band.style.right = 100 - pct(Math.min(T().range[1], period.end + 0.5)) + '%';
    }
    const yearLabel = $('#map-year-label');
    yearLabel.hidden = !y;
    yearLabel.value = y ? `${y}年` : '';
    yearLabel.style.left = `clamp(24px,${pct(y || T().range[0])}%,calc(100% - 24px))`;
    range.value = y || T().range[0];
    range.classList.toggle('is-idle', !y);
    range.setAttribute('aria-valuetext', y ? `${period.name} · ${y}年 · ${eraName(y)}` : '未选择年份');
    document.querySelectorAll('.map-snapshots [data-map-year]').forEach((b) => {
      const on = Number(b.dataset.mapYear) === y;
      b.classList.toggle('active', on);
      b.setAttribute('aria-pressed', String(on));
    });
    $('#map-era-off').hidden = !y;
    $('#map-time-caption').textContent = y
      ? `${y}年 · ${e?.title || eraName(y)} →`
      : `${T().range.join('—')}年 · 依据正史纪年`;
    $('#map-event').innerHTML = !y
      ? `<div class="map-event-head"><div><span class="eyebrow">已收录 ${all.length} 件大事</span><h3>拖动时间轴，看每一年发生了什么</h3></div>${step('next', all[0])}</div><p class="muted">地图会标出相关地点；选到 ${H()
          .snapshots.map((x) => x.year)
          .join('、')} 年时，地点还会按当年年末归属着色。</p>`
      : `<div class="map-event-head">${step('prev', prev)}<div><span class="eyebrow">${y}年 · ${e?.era || eraName(y)}${e?.when ? ` · ${e.when}` : ''}${e?.localEra ? ` · ${e.localEra}` : ''}${same.length > 1 ? ` · 本年 ${same.indexOf(e) + 1}/${same.length}` : ''}</span><h3>${e ? esc(e.title) : '这一年暂无收录大事'}</h3></div>${step('next', next)}</div>${e ? eventCard(e) : '<p class="muted">可点 ‹ › 跳到相邻年份的大事。</p>'}`;
    if (period) {
      $('#map-event').insertAdjacentHTML('beforeend', yearRecords(y));
      const key = encodeURIComponent(period.name);
      $('#map-event').insertAdjacentHTML(
        'beforeend',
        `<nav class="map-period-links" aria-label="${period.name}相关资料">
        <a href="#/people?view=all&amp;period=${key}">${period.name}的人物 →</a>
        <a href="#/people?view=atlas&amp;period=${key}&amp;year=${y}">${y} 年的人物关系 →</a>
      </nav>`,
      );
    }
    $('#map-faction-legend').innerHTML = factionLine();
  }
  function setYear(year, eventId = '', track = state.panel === 'trail') {
    state.year = year;
    state.picked = state.otherPicked = null;
    if (track && trail()) {
      followTrail(null, state.who);
    } else {
      state.panel = year ? 'event' : 'place';
      if (year) $('.atlas-evidence').open = true;
      const event = yearEvents(year).find((e) => e.id === eventId) || firstEvent(year);
      state.event = event?.id || '';
      if (year && !event) state.place = '';
      if (event && !event.places.includes(state.place)) state.place = event.places[0] || '';
      if (!year && !state.place) state.place = '赤壁';
    }
    draw();
  }
  function centerEvent() {
    center();
  }
  function selectEvent(id, focus) {
    const e = events().find((x) => x.id === id);
    if (!e) return;
    setYear(e.year, e.id, false);
    centerEvent();
    $(focus)?.focus({ preventScroll: true });
  }
  const stopClass = (s, i, cur) =>
    `trail-stop ${s.layer === 'novel' ? 'is-novel' : ''} ${cur !== null && i > cur ? 'is-future' : ''} ${i === cur ? 'is-current' : ''}`;
  function stopSources(s) {
    const source = s.sources?.length
      ? `<small class="trail-source">${cite(s.sources, s.reading)}${s.sourceNote ? ' · ' + esc(s.sourceNote) : ''}${s.status === 'inferred' ? ' · 据史推定' : ''}${s.yearNote ? ` · ${esc(s.yearNote)}` : ''}</small>`
      : '';
    const novel = s.novel
      ? `<small class="trail-novel">演义 ${chapterLink(s.novel.chapters)}${s.novel.note ? ' ' + esc(s.novel.note) : ''}</small>`
      : '';
    return source + novel;
  }
  function stopBody(s, i, cur, who, withYear) {
    return `<button data-trail-stop="${i}" data-who="${who}" aria-pressed="${i === cur}" title="查看这条足迹">
      <b>${i + 1}</b>${withYear ? `<span class="trail-year">${s.year}年</span>` : ''}<strong>${esc(s.place || s.site)}</strong>
      ${s.place ? '' : '<small>未作单点定位</small>'}</button>
      <p>${s.layer === 'novel' ? '<span class="chip red">演义</span> ' : ''}${esc(s.what)}</p>${stopSources(s)}`;
  }
  // Places both people reached among the shown stops. A same-year visit is not evidence that they met.
  function sharedPlaces(A, B) {
    return [...new Set(A.map(stopKey))]
      .filter((k) => B.some((s) => stopKey(s) === k))
      .map((k) => {
        const a = A.filter((s) => stopKey(s) === k),
          b = B.filter((s) => stopKey(s) === k);
        return {
          a,
          b,
          place: a[0].place,
          same: [...new Set(a.map((s) => s.year))].filter((y) => b.some((s) => s.year === y)),
        };
      });
  }
  function compareView(a, b) {
    const visits = (side, records) =>
      records
        .map(
          (s) =>
            `<button class="trail-same" data-visit="${side.list.indexOf(s)}" data-person="${side.who}">${side.t.name} ${s.year}${s.layer === 'novel' ? '（演义）' : ''}</button>`,
        )
        .join('');
    const shared = sharedPlaces(a.list, b.list);
    const sharedHtml = shared.length
      ? `<div class="map-trail-shared"><h4>共同地点 · ${shared.length} 处</h4>
      <ul>${shared
        .map(
          (
            x,
          ) => `<li>${x.place ? `<button class="text-link" data-trail-place="${x.place}">${x.place}</button>` : `<strong>${esc(stopName(x.a[0]))}</strong>`}
        ${visits(a, x.a)}${visits(b, x.b)}${x.same.length ? `<span>${x.same.join('、')} 年同年记录</span>` : ''}</li>`,
        )
        .join('')}</ul>
      <p>点年份可分别查看两人的记录。同年同地也不能据此断定见过面。</p></div>`
      : '<p class="map-trail-shared">当前收录的两组足迹没有共同地点。</p>';
    const cell = (x, y) =>
      x.list
        .map((s, i) => ({ s, i }))
        .filter((o) => o.s.year === y)
        .map(
          ({ s, i }) =>
            `<div class="${stopClass(s, i, x.cur)} ${x.who ? 'is-b' : ''}">${stopBody(s, i, x.cur, x.who, false)}</div>`,
        )
        .join('');
    const head = (x) =>
      `<th scope="col"><i class="trail-key ${x.who ? 'is-b' : ''}" aria-hidden="true"></i>${x.t.name}${window.SANGUO_PEOPLE.people.some((p) => p.id === x.t.id) ? ` <a class="text-link" href="#/person/${x.t.id}">档案</a>` : ''}</th>`;
    const rows = [...new Set([...a.list, ...b.list].map((s) => s.year))].sort((m, n) => m - n);
    return `${sharedHtml}<div class="map-trail-compare"><table><thead><tr><th scope="col">年份</th>${head(a)}${head(b)}</tr></thead><tbody>${rows.map((y) => `<tr><th scope="row">${y}</th><td>${cell(a, y)}</td><td>${cell(b, y)}</td></tr>`).join('')}</tbody></table></div>`;
  }
  function drawTrailPanel() {
    const all = sides(),
      [a, b] = all,
      panel = $('#map-trail-panel');
    document.querySelectorAll('[data-trail]').forEach((btn) => {
      const on = btn.dataset.trail === state.trail,
        cmp = btn.dataset.trail === b?.t.id;
      btn.classList.toggle('active', on);
      btn.classList.toggle('is-compare', cmp);
      btn.setAttribute('aria-pressed', String(on || cmp));
    });
    panel.hidden = !a;
    if (!a) {
      panel.innerHTML = '';
      return;
    }
    const novelCount = all.reduce((n, x) => n + x.t.stops.filter((s) => s.layer === 'novel').length, 0);
    const picker = `<label class="map-trail-pick">对比<select id="map-trail-compare"><option value="">不对比</option>${[
      ['wei', '魏'],
      ['shu', '蜀'],
      ['wu', '吴'],
      ['other', '汉末群雄'],
    ]
      .map(
        ([g, n]) =>
          `<optgroup label="${n}">${R()
            .people.filter((t) => t.group === g && t.id !== a.t.id)
            .map((t) => `<option value="${t.id}" ${t.id === b?.t.id ? 'selected' : ''}>${t.name}</option>`)
            .join('')}</optgroup>`,
      )
      .join('')}</select></label>`;
    const now = !state.year ? '' : `${state.year} 年 · ${all.map((x) => trailStatus(x)).join('　')}`;
    const title = b
      ? `<h3><i class="trail-key" aria-hidden="true"></i>${a.t.name}<span class="trail-vs">对比</span><i class="trail-key is-b" aria-hidden="true"></i>${b.t.name}</h3><span>${a.t.name} ${a.t.life} · ${b.t.name} ${b.t.life}</span>`
      : `<h3>${a.t.name}的足迹</h3><span>${a.t.life} · 据史籍整理 ${a.t.stops.length - a.t.stops.filter((s) => s.layer === 'novel').length} 站</span>${window.SANGUO_PEOPLE.people.some((x) => x.id === a.t.id) ? `<a class="text-link" href="#/person/${a.t.id}">人物档案 →</a>` : ''}`;
    panel.innerHTML = `<div class="map-trail-head">${title}${picker}${novelCount ? `<label class="map-trail-novel"><input type="checkbox" id="map-trail-novel" ${state.novel ? 'checked' : ''}> 叠加演义情节（${novelCount} 处）</label>` : ''}<button class="text-link" id="map-trail-view">在地图上查看 ↑</button><button class="text-link" id="map-trail-off">关闭足迹</button></div><div class="trail-guide"><p class="map-trail-note">${now || '全部记录 · 选择一站查看地图与依据'}</p><details><summary>如何读足迹</summary><p>${esc(R().convention)}</p></details></div>${b ? compareView(a, b) : `<ol class="map-trail-list">${a.list.map((s, i) => `<li class="${stopClass(s, i, a.cur)}">${stopBody(s, i, a.cur, '', true)}</li>`).join('')}</ol>`}`;
    $('#map-trail-novel')?.addEventListener('change', (e) => {
      state.novel = e.target.checked;
      if (!state.novel && state.picked?.layer === 'novel') state.picked = null;
      if (!state.novel && state.otherPicked?.layer === 'novel') state.otherPicked = null;
      if (state.panel === 'trail') followTrail(state.picked, state.who);
      draw();
      center();
      $('#map-trail-novel')?.focus({ preventScroll: true });
    });
    $('#map-trail-compare').addEventListener('change', (e) => {
      state.compare = e.target.value;
      state.otherPicked = null;
      if (state.who !== state.trail && state.who !== state.compare) followTrail();
      draw();
      center();
      $('#map-trail-compare')?.focus({ preventScroll: true });
    });
    $('#map-trail-view').addEventListener('click', () => {
      state.layer = 'stories';
      followTrail(state.picked, state.who);
      draw();
      center();
      showOnMap();
    });
    $('#map-trail-off').addEventListener('click', () => {
      leaveTrail();
      $('.map-trail-tools summary').focus();
    });
    panel
      .querySelectorAll('[data-trail-stop]')
      .forEach((btn) =>
        btn.addEventListener('click', () => selectStop(Number(btn.dataset.trailStop), btn.dataset.who, true)),
      );
    panel.querySelectorAll('[data-trail-place]').forEach((btn) =>
      btn.addEventListener('click', () => {
        select(btn.dataset.trailPlace);
        showOnMap();
      }),
    );
    panel
      .querySelectorAll('[data-visit]')
      .forEach((btn) =>
        btn.addEventListener('click', () => selectStop(Number(btn.dataset.visit), btn.dataset.person, true)),
      );
  }
  function trailStatus(x) {
    if (x.cur == null) return x.t.name + ' · 全部记录';
    if (x.cur < 0) return x.t.name + ' · 尚无记录';
    const s = x.list[x.cur],
      death = Number(x.t.life.match(/(\d{3})[^0-9]*$/)?.[1]);
    const status = death && state.year > death ? `已于${death}年去世` : s.year < state.year ? '最近记录' : '';
    return `${x.t.name} · ${status ? status + ' · ' : ''}${s.year}年${stopName(s)}${s.layer === 'novel' ? '（演义）' : ''}`;
  }
  function showOnMap() {
    $('.map-canvas').scrollIntoView({ block: 'start', behavior: 'instant' });
    ($('.atlas-route-title') || $('.map-viewport')).focus({ preventScroll: true });
  }
  function selectStop(i, who = '', show = false) {
    const side = sides().find((x) => x.who === who);
    const s = side?.list[i];
    if (!s) return;
    state.layer = 'stories';
    followTrail(s, side.t.id);
    $('.atlas-evidence').open = false;
    draw();
    center();
    if (show) showOnMap();
  }
  function chooseTrail(id) {
    if (id === state.trail) {
      leaveTrail();
      return;
    }
    state.otherPicked = state.picked = null;
    if (id === state.compare) state.compare = '';
    else state.trail = id;
    state.layer = 'stories';
    if (!sides().some((x) => x.t.stops.some((s) => s.layer === 'novel'))) state.novel = false;
    followTrail();
    $('.atlas-evidence').open = false;
    draw();
    center();
    showOnMap();
  }
  // Schematic links between consecutive mapped stops; each bends to its left so a return trip does not overlap.
  function drawTrailLines(w, h) {
    const svg = $('#map-trail-lines');
    if (!svg) return;
    const at = (name) => {
        const p = data().find((x) => x.name === name),
          q = position(p);
        return { x: (q.x * w) / 100, y: (q.y * h) / 100 };
      },
      paths = [];
    // The compared person's links bend further, so two people on the same road stay apart.
    sides().forEach(({ list, cur, who }) => {
      const mapped = list.map((s, i) => ({ s, i })).filter((x) => x.s.place && state.layer !== 'base');
      for (let k = 1; k < mapped.length; k++) {
        const a = mapped[k - 1],
          b = mapped[k],
          p = at(a.s.place),
          q = at(b.s.place),
          dx = q.x - p.x,
          dy = q.y - p.y,
          len = Math.hypot(dx, dy);
        if (b.i !== a.i + 1) continue; // Preserve gaps where the record only identifies a region.
        if (len < 1) continue;
        const ux = dx / len,
          uy = dy / len,
          r = Math.min(12, len / 3),
          bend = Math.min(40, len * 0.18) + (who ? Math.min(16, len * 0.12) : 0);
        const x1 = p.x + ux * r,
          y1 = p.y + uy * r,
          x2 = q.x - ux * r,
          y2 = q.y - uy * r,
          cx = (x1 + x2) / 2 + uy * bend,
          cy = (y1 + y2) / 2 - ux * bend;
        const novel = a.s.layer === 'novel' || b.s.layer === 'novel';
        const d = `M${x1.toFixed(1)},${y1.toFixed(1)} Q${cx.toFixed(1)},${cy.toFixed(1)} ${x2.toFixed(1)},${y2.toFixed(1)}`,
          fade = cur !== null && b.i > cur ? 'is-future' : '';
        paths.push(
          `<path class="trail-halo ${fade}" d="${d}"/><path class="${who ? 'is-b' : ''} ${novel ? 'is-novel' : ''} ${fade}" d="${d}" marker-end="url(#trail-arrow${novel ? '-novel' : who ? '-b' : ''})"/>`,
        );
      }
    });
    svg.setAttribute('viewBox', `0 0 ${w} ${h}`);
    svg.innerHTML = `<defs><marker id="trail-arrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0,0L10,5L0,10z" fill="#3a2e22"/></marker><marker id="trail-arrow-novel" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0,0L10,5L0,10z" fill="#a93425"/></marker><marker id="trail-arrow-b" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0,0L10,5L0,10z" fill="#2f6f7e"/></marker></defs>${paths.join('')}`;
  }
  // At the southern limit the map cannot pan far enough to centre every pin.
  function positionTools(view) {
    const pin = $('.map-marker.selected')?.getBoundingClientRect();
    const bar = $('.map-bottom-bar'),
      tools = bar.getBoundingClientRect();
    bar.classList.toggle(
      'above-pin',
      !!pin && pin.left < tools.right + 8 && pin.bottom > view.bottom - tools.height - 24,
    );
  }
  // Keep the point at its projected coordinate; only move labels, with leader lines.
  function layoutLabels() {
    const scene = $('#map-scene'),
      leaders = $('#map-leaders');
    if (!scene || !leaders) return;
    const w = scene.clientWidth,
      h = scene.clientHeight,
      boxes = [],
      lines = [];
    const bounds = scene.getBoundingClientRect(),
      view = scene.parentElement.getBoundingClientRect();
    positionTools(view);
    const left = view.left - bounds.left,
      top = view.top - bounds.top,
      right = left + view.width,
      bottom = top + view.height;
    // Keep labels clear of the tools, even with the map panned to its southern edge.
    for (const tool of document.querySelectorAll('.map-canvas .map-bottom-bar,.map-canvas .map-watermark')) {
      const rect = tool.getBoundingClientRect();
      if (rect.width)
        boxes.push({ x: rect.left - bounds.left, y: rect.top - bounds.top, w: rect.width, h: rect.height });
    }
    const priority = (b) =>
      Number(b.classList.contains('selected')) * 8 +
      Number(b.classList.contains('is-focus')) * 4 +
      Number(b.classList.contains('in-event')) * 2;
    // Keep every location interactive. Spend the available label space first on the
    // selected story and journeys, then on cities with frequent chapter references.
    const nodes = [...scene.querySelectorAll('.map-marker')].sort(
      (a, b) => priority(b) - priority(a) || Number(b.dataset.mentions) - Number(a.dataset.mentions),
    );
    const labelLimit = state.dense
      ? nodes.length
      : Math.max(8, Math.min(Math.round((w * h) / 55000), Math.round(16 * state.zoom ** 2)));
    nodes.forEach((b) => b.classList.remove('label-collapsed'));
    const points = nodes.map((b) => ({
      x: (parseFloat(b.style.left) * w) / 100,
      y: (parseFloat(b.style.top) * h) / 100,
    }));
    nodes.forEach((b, i) =>
      b
        .querySelectorAll('.trail-badge')
        .forEach((badge) =>
          boxes.push({
            x: badge.classList.contains('is-b') ? points[i].x + 5 : points[i].x - 5 - badge.offsetWidth,
            y: points[i].y - 5 - badge.offsetHeight,
            w: badge.offsetWidth,
            h: badge.offsetHeight,
          }),
        ),
    );
    nodes.forEach((b, i) => {
      const label = b.querySelector('span'),
        { x, y } = points[i];
      const lw = label.offsetWidth,
        lh = label.offsetHeight;
      if (!lw) return;
      const visible = x >= left && x <= right && y >= top && y <= bottom;
      let best,
        penalty = Infinity;
      for (const dy of [-lh - 14, -lh / 2, 14, 40, -lh - 40, 65, -lh - 65])
        for (const dx of [-lw / 2, 14, -lw - 14]) {
          const box = { x: x + dx, y: y + dy, w: lw, h: lh };
          const overlaps = boxes.filter(
            (r) =>
              box.x < r.x + r.w + 4 && box.x + lw + 4 > r.x && box.y < r.y + r.h + 4 && box.y + lh + 4 > r.y,
          ).length;
          const dotHits = points.filter(
            (p) => p.x > box.x - 7 && p.x < box.x + lw + 7 && p.y > box.y - 7 && p.y < box.y + lh + 7,
          ).length;
          const outside = box.x < 4 || box.y < 4 || box.x + lw > w - 4 || box.y + lh > h - 4;
          const clipped =
            visible &&
            (box.x < left + 4 || box.x + lw > right - 4 || box.y < top + 4 || box.y + lh > bottom - 4);
          const score =
            overlaps * 10000 +
            dotHits * 3000 +
            Number(outside || clipped) * 100000 +
            Math.abs(dx + lw / 2) +
            Math.abs(dy + (state.skin === 'art' ? lh + 14 : lh / 2)) * 1.5;
          if (score < penalty) {
            best = box;
            penalty = score;
          }
        }
      label.style.left = `${best.x - x + 11}px`;
      label.style.top = `${best.y - y + 11}px`;
      // Dense modern reference points can share a county. Keep their coordinates;
      // reveal crowded secondary labels on focus, selection or a closer view.
      if (!b.classList.contains('selected') && (penalty >= 10000 || (!priority(b) && i >= labelLimit))) {
        b.classList.add('label-collapsed');
        return;
      }
      boxes.push(best);
      const lx = Math.max(best.x, Math.min(x, best.x + lw)),
        ly = Math.max(best.y, Math.min(y, best.y + lh));
      lines.push(`<line x1="${x}" y1="${y}" x2="${lx}" y2="${ly}"/>`);
    });
    leaders.setAttribute('viewBox', `0 0 ${w} ${h}`);
    leaders.innerHTML = lines.join('');
    drawTrailLines(w, h);
  }
  function page() {
    const p = new URLSearchParams(location.hash.split('?')[1] || '');
    const key = p.get('period'),
      requested = T().periods.find((r) => r.name === key) || T().periodGroups.find((r) => r.id === key);
    const input = Number(p.get('year'));
    const year =
      Number.isInteger(input) && input >= T().range[0] && input <= T().range[1]
        ? input
        : requested?.start || (!p.size ? 208 : 0);
    const timed = !!year && !!p.size;
    state = {
      back: p.get('back') || '',
      place: data().some((x) => x.name === p.get('place')) ? p.get('place') : '赤壁',
      group: /^(?:[0-9]|1[01])$/.test(p.get('group')) ? p.get('group') : 'all',
      person: p.get('person') || '',
      q: p.get('q') || '',
      chapter: /^(?:[1-9]|[1-9]\d|1[01]\d|120)$/.test(p.get('chapter')) ? Number(p.get('chapter')) : 0,
      skin: p.get('skin') === 'geo' ? 'geo' : 'art',
      motion: true,
      layer: p.get('layer') === 'base' ? 'base' : 'stories',
      factions: timed && p.get('factions') !== 'off',
      zoom: 1,
      shown: 6,
      panel: p.get('panel') === 'place' ? 'place' : timed ? 'event' : 'place',
      year: 0,
      event: '',
      trail: R().people.some((x) => x.id === p.get('trail')) ? p.get('trail') : '',
      compare: '',
      novel: p.get('novel') === '1',
      picked: null,
      who: '',
    };
    if (state.panel === 'place' && !state.trail)
      state.fromEvent = events().find((e) => e.id === p.get('fromEvent'))?.id;
    if (state.trail && p.get('compare') !== state.trail && R().people.some((x) => x.id === p.get('compare')))
      state.compare = p.get('compare');
    state.year = year;
    const named = yearEvents(year).find((e) => e.id === p.get('event'));
    const featured = !p.has('place') && !state.trail && milestone(year);
    const event = named || featured || firstEvent(year);
    state.event = event?.id || '';
    if (!p.has('place') && year) state.place = event?.places[0] || '';
    if (state.trail) {
      const x = sides().find((x) => x.t.id === p.get('who')) || sides()[0];
      const row = p.has('stop') ? x.list[Number(p.get('stop'))] : null;
      state.who = x.t.id;
      if (!p.has('panel') || p.get('panel') === 'trail') {
        const match =
          row && row.year === year && (!p.has('place') || p.get('place') === row.place)
            ? row
            : x.list.findLast((s) => s.place === p.get('place') && s.year === year);
        followTrail(match || null, state.who);
      } else if (row && row.year === year) state.picked = row;
    }
    state.dense = p.get('labels') === 'all';
    return `<div class="map-atlas"><header class="atlas-heading">
      <div><h1><em>三国</em>地图</h1><p>循着时间，<span>寻找人物与故事</span></p></div>
      <a class="ys-entry" href="#/map-v2">一卷三国<small>进入立体地图 <span aria-hidden="true">↗</span></small></a>
    </header>

      <div class="container map-workspace explorer-workspace"><section class="map-canvas">
        <div class="map-topbar"><div class="map-filters atlas-modes" aria-label="地图探索方式"><button data-map-mode="stories" aria-pressed="true"><img src="assets/icons/map.svg" alt="">故事地点</button><button data-map-mode="trails" aria-pressed="false"><img src="assets/icons/person.svg" alt="">人物足迹</button></div>
<details class="explorer-toolbar atlas-search"><summary aria-label="查找地点"><img src="assets/icons/search.svg" alt="">查找地点</summary><div class="atlas-search-panel"><label class="map-quick-place">前往<select id="map-place-picker"><option value="" disabled>选择地点</option>${data()
      .map((p) => `<option value="${esc(p.name)}">${esc(p.name)} · ${p.kind}</option>`)
      .join('')}</select></label>
        <details class="map-filter-drawer" id="map-filter-drawer"><summary><span id="map-filter-caption">筛选回目</span><span aria-hidden="true">⌄</span></summary><section class="explorer-controls" aria-label="筛选地图回目"><label>原著范围<select id="map-range"><option value="all">全书 120 回</option>${window.SANGUO_DATA.readingGroups.map((g, i) => `<option value="${i}">第${i * 10 + 1}–${i * 10 + 10}回 · ${g}</option>`).join('')}</select></label><label>人物相关回目<select id="map-person"><option value="">全部人物</option>${[
          ...new Set(window.SANGUO_DATA.chapters.flatMap((c) => c.people)),
        ]
          .sort((a, b) => a.localeCompare(b, 'zh'))
          .map((n) => `<option>${esc(n)}</option>`)
          .join(
            '',
          )}</select></label><label class="explorer-search">回目 / 地点关键词<input id="map-search" type="search" placeholder="如江陵、入蜀、曹操" value="${esc(state.q)}"></label><button class="btn" id="map-clear">重置筛选</button></section></details>

      </div></details>
          <details class="map-display-options"><summary aria-label="地图图层"><img src="assets/icons/map-layers.svg" alt="">地图图层</summary><div class="map-display-panel"><div class="map-filters map-skins" aria-label="地图风格"><button data-map-skin="art">山水绘卷</button><button data-map-skin="geo">地理参考</button></div><label class="atlas-all-places"><input id="map-dense" type="checkbox" ${state.dense ? 'checked' : ''}> 尽量显示所有地名</label><label class="atlas-all-places"><input id="map-factions" type="checkbox" ${state.factions ? 'checked' : ''}> 势力归属 · 当年年末</label><div class="map-filters" aria-label="地图显示方式"><button data-map-layer="stories">显示地名</button><button data-map-layer="base">隐藏地名</button></div><button id="map-motion" class="map-quiet-control" aria-pressed="true">云雾 · 开</button><button id="map-sound" class="map-quiet-control" aria-pressed="false">听山风</button><div class="atlas-map-key"><span><i class="legend-dot"></i>故事地点</span><span>虚线题签 · 地望有争议</span></div></div></details>
        </div>
        <div class="map-viewport" tabindex="0" aria-label="地图画布，触屏滑动或键盘方向键平移"><div class="map-scene" id="map-scene"><div class="map-atmosphere" aria-hidden="true"><i class="map-mist mist-near"></i><i class="map-mist mist-far"></i><i class="map-water-light"></i></div><svg id="map-trail-lines" aria-hidden="true"></svg><svg id="map-leaders" aria-hidden="true"></svg><div id="map-markers"></div></div></div>
        <span class="map-watermark">山水绘卷 · 艺术示意</span>
        <div class="map-bottom-bar">
          <div class="map-zoom">
            <button data-map-zoom="in" aria-label="放大地图" title="放大地图">＋</button>
            <span id="map-scale">100%</span>
            <button data-map-zoom="out" aria-label="缩小地图" title="缩小地图">−</button>
            <button data-map-zoom="fit" title="显示整幅地图">整图</button>
            <button data-map-zoom="reset" title="恢复默认比例">复位</button>
          </div>
          <button class="text-link" id="map-center" title="定位所选" aria-label="定位所选"><img src="assets/icons/map-locate.svg" alt=""></button>
          <p id="map-status" class="explorer-status" role="status"></p>
        </div>
      </section>
        <aside class="map-reading-rail"><section id="map-results" class="atlas-query" aria-label="回目地名" hidden></section><section id="map-story-card" aria-label="故事与人物"></section><details class="atlas-evidence"><summary>地点与史料 <span aria-hidden="true">＋</span></summary><nav class="map-reading-tabs" aria-label="地图阅读面板"><button data-reading-tab="event" aria-pressed="false">当年大事</button><button data-reading-tab="place" aria-pressed="true">地点与原文</button></nav><section class="map-event" id="map-event" aria-live="polite" aria-label="当年大事详情"></section><section class="map-detail" id="map-detail" aria-label="所选地点与相关回目"></section></details></aside>
        <section class="map-eras map-chronology" aria-label="三国大事时间轴"><div class="map-eras-head"><h2>大事年表</h2><button class="text-link" id="map-time-caption" aria-label="阅读当前年代的大事">${T().range.join('—')}年 · 依据正史纪年</button><button class="text-link" id="map-era-off" hidden>清除年份</button>
          <select id="map-period" aria-label="历史时期" title="选择时期，前往该时期的第一年">
            <option value="">选择历史时期</option>
            ${T()
              .periodGroups.map(
                (g) =>
                  `<optgroup label="${g.name}">${T()
                    .periods.filter((p) => p.start >= g.start && p.end <= g.end)
                    .map((p) => `<option value="${p.start}">${p.label}</option>`)
                    .join('')}</optgroup>`,
              )
              .join('')}
          </select>
        </div><div class="map-axis"><output id="map-year-label" for="map-year" hidden></output><div class="map-axis-track" aria-hidden="true"><i id="map-period-band" hidden></i>${[...new Set(events().map((e) => e.year))].map((y) => `<i class="axis-tick" style="left:${pct(y)}%"></i>`).join('')}${H()
          .snapshots.map((s) => `<i class="axis-snap" style="left:${pct(s.year)}%"></i>`)
          .join(
            '',
          )}${[T().range[0], 184, 200, 220, 240, 260, T().range[1]].map((y) => `<span class="axis-label" style="left:${pct(y)}%">${y}</span>`).join('')}</div><input type="range" id="map-year" min="${T().range[0]}" max="${T().range[1]}" step="1" value="${state.year || T().range[0]}" aria-label="选择年份"></div><div class="map-snapshots" role="group" aria-label="势力断面"><span>势力断面</span>${H()
          .snapshots.map(
            (s) => `<button data-map-year="${s.year}" aria-pressed="false">${s.year} ${s.title}</button>`,
          )
          .join('')}</div><div class="map-faction-legend" id="map-faction-legend"></div></section>
        <section class="map-explore-more" aria-label="继续探索地图">
          <details class="map-trail-tools">
            <summary><h2>人物足迹<span>${R().people.length} 人 · 选择人物查看足迹</span></h2></summary>
            <div class="map-snapshots trail-roster" role="group" aria-label="人物足迹">${[
              'wei',
              'shu',
              'wu',
              'other',
            ]
              .map((g) =>
                R()
                  .people.filter((t) => t.group === g)
                  .map((t) => {
                    const person = window.SANGUO_PEOPLE.people.find((p) => p.id === t.id);
                    const count = t.stops.filter((s) => s.layer !== 'novel').length;
                    return `<button data-trail="${t.id}" aria-pressed="false" aria-label="${t.name}，史料足迹 ${count} 站">
                ${window.SANGUO_PEOPLE_UI.art(person)}<span>${t.name}<small>${count} 站</small></span></button>`;
                  })
                  .join(''),
              )
              .join('')}</div>
          </details>
          <section class="map-trail-panel" id="map-trail-panel" aria-label="人物足迹" hidden></section>
          <div class="atlas-index-head">
            <h2>地点索引</h2><span>共 ${data().length} 处</span>
            <p>数字表示《三国演义》中有多少回提到此地</p>
          </div>
          <div class="map-place-list" role="group" aria-label="地点快捷选择"></div>
          <div class="atlas-map-notes">
            <p class="map-legend"><span><i class="legend-dot"></i>有匹配回目</span><span><i class="legend-dot muted-dot"></i>当前无匹配</span><span>虚线题签表示地望有争议</span></p>
            <p id="map-skin-note"></p>
            <p class="map-scope-note">年份控制大事与势力，回目列表按原著条件筛选。地名可能出现在叙述、籍贯或回顾中，不一定是事件发生地。人物筛选依据每回导读中的人物，不代表行军足迹。</p>
          </div>
        </section>
      </div>
    </div>`;
  }
  function matches(p) {
    return p.mentions.filter((m) => {
      const c = window.SANGUO_DATA.chapters[m.chapter - 1];
      return (
        (!state.chapter || state.chapter === m.chapter) &&
        (state.group === 'all' || Math.floor((m.chapter - 1) / 10) === Number(state.group)) &&
        (!state.person || c.people.includes(state.person)) &&
        (!state.q ||
          `${p.name}${p.aliases.join('')}${c.title}${c.desc}${c.people.join('')}${m.excerpt}`.includes(
            state.q,
          ))
      );
    });
  }
  function sync() {
    const q = new URLSearchParams();
    if (state.place) q.set('place', state.place);
    if (state.trail) {
      q.set('panel', state.panel);
      const x = activeSide();
      q.set('who', x.t.id);
      if (x.list[x.cur] === state.picked) q.set('stop', x.cur);
    }
    if (state.back) q.set('back', state.back);
    if (state.skin === 'geo') q.set('skin', 'geo');
    if (state.dense) q.set('labels', 'all');
    if (!state.factions) q.set('factions', 'off');
    if (state.year) q.set('year', state.year);
    if (state.panel === 'place') q.set('panel', 'place');
    if (state.panel !== 'place' || state.trail) state.fromEvent = null;
    if (state.fromEvent) q.set('fromEvent', state.fromEvent);
    if (state.event) q.set('event', state.event);
    if (state.trail) q.set('trail', state.trail);
    if (state.trail && state.compare) q.set('compare', state.compare);
    if (state.trail && state.novel) q.set('novel', '1');
    if (state.group !== 'all') q.set('group', state.group);
    if (state.person) q.set('person', state.person);
    if (state.q) q.set('q', state.q);
    if (state.chapter) q.set('chapter', state.chapter);
    if (state.layer === 'base') q.set('layer', 'base');
    const next = new URLSearchParams();
    for (const key of [
      'year',
      'event',
      'place',
      'trail',
      'compare',
      'novel',
      'panel',
      'fromEvent',
      'back',
      'who',
      'stop',
      'skin',
      'labels',
      'factions',
      'group',
      'person',
      'q',
      'chapter',
      'layer',
    ])
      if (q.has(key)) next.set(key, q.get(key));
    if (state.event === 'chibi' && state.place === '赤壁' && !state.trail && !state.fromEvent)
      next.delete('panel');
    if (state.panel === 'trail' && !state.year) {
      next.set('year', activeSide().list[0].year);
      next.set('stop', '0');
    }
    $('.ys-entry').href = '#/map-v2?' + next;
    history.replaceState(null, '', `#/map?${q}`);
  }
  function select(name, source) {
    // A numbered dot opens the matching record. Multiple visits remain selectable.
    if (state.trail && source?.matches('.map-marker.is-focus')) {
      for (const x of [activeSide(), ...sides().filter((x) => x.t !== activeSide().t)]) {
        const at = x.list.findIndex((s, i) => s.place === name && i === x.cur);
        const prior = x.list.findLastIndex((s) => s.place === name && s.year <= state.year);
        const i = at >= 0 ? at : prior >= 0 ? prior : x.list.findIndex((s) => s.place === name);
        if (i >= 0) {
          selectStop(i, x.who, true);
          return;
        }
      }
    }
    const shortcut = source?.closest('.map-place-list');
    const showDetail = source && matchMedia('(max-width:760px)').matches;
    state.panel = 'place';
    state.place = name;
    state.shown = 6;
    draw();
    center();
    if (showDetail) {
      $('.atlas-evidence').open = true;
      $('#map-detail').scrollIntoView({ block: 'start', behavior: 'instant' });
      $('[data-reading-tab="place"]').focus({ preventScroll: true });
    } else {
      if (shortcut) {
        $('.map-reading-rail').scrollTop = 0;
        $('.map-atlas').scrollIntoView({ block: 'start', behavior: 'instant' });
      }
      ($('.map-marker.selected') || $('.map-viewport')).focus({ preventScroll: true });
    }
  }
  function draw() {
    sync();
    applySkin();
    const list = data().map((p) => ({ p, rows: matches(p), c: state.factions && state.year && control(p) })),
      active = list.find((x) => x.p.name === state.place);
    const eventPlaces = new Set(state.panel === 'event' ? currentEvent()?.places || [] : []);
    const drawn = sides(),
      stopsAt = (x, name) => x.list.map((s, i) => ({ s, i })).filter((o) => o.s.place === name);
    const badge = (x, name) => {
      const at = stopsAt(x, name);
      return at.length
        ? `<b class="trail-badge ${x.who ? 'is-b' : ''} ${at.every((o) => o.s.layer === 'novel') ? 'is-novel' : ''} ${x.cur !== null && at.every((o) => o.i > x.cur) ? 'is-future' : ''} ${at.some((o) => o.i === x.cur) ? 'is-current' : ''}" aria-hidden="true">${at.map((o) => o.i + 1).join('·')}</b>`
        : '';
    };
    const focus = new Set([
      ...eventPlaces,
      ...drawn.flatMap((x) => x.list.filter((s) => s.place).map((s) => s.place)),
    ]);
    const total = new Set(list.flatMap((x) => x.rows.map((r) => r.chapter))).size;
    $('#map-status').textContent =
      `${state.chapter ? '第' + state.chapter + '回 · ' : ''}${list.filter((x) => x.rows.length).length} 处地名 · ${total} 回匹配${state.factions && snapshot() ? ` · 按${state.year}年归属着色` : ''}${state.layer === 'base' ? ' · 底图模式已隐藏标记' : ''}`;
    const filters =
      Number(state.group !== 'all') + Number(!!state.person) + Number(!!state.q) + Number(!!state.chapter);
    $('#map-filter-caption').textContent = filters ? `筛选回目 · ${filters}项` : '筛选回目';
    $('#map-filter-drawer').classList.toggle('has-filters', !!filters);
    drawTimeline();
    const readingTab = state.panel === 'trail' ? 'place' : state.panel;
    $('#map-event').hidden = readingTab !== 'event';
    $('#map-detail').hidden = readingTab !== 'place';
    $('.atlas-evidence').hidden = !active && readingTab === 'place';
    $('#map-center').disabled = !active;
    document.querySelectorAll('[data-reading-tab]').forEach((b) => {
      b.setAttribute('aria-pressed', String(b.dataset.readingTab === readingTab));
      b.disabled = b.dataset.readingTab === 'place' && !active;
    });
    $('#map-scene').classList.toggle('has-focus', focus.size > 0);
    document
      .querySelectorAll('[data-map-mode]')
      .forEach((b) =>
        b.setAttribute(
          'aria-pressed',
          String(
            b.dataset.mapMode === (state.layer === 'base' ? 'base' : state.trail ? 'trails' : 'stories'),
          ),
        ),
      );
    drawTrailPanel();
    document.querySelectorAll('[data-map-layer]').forEach((b) => {
      b.classList.toggle('active', b.dataset.mapLayer === state.layer);
      b.setAttribute('aria-pressed', String(b.dataset.mapLayer === state.layer));
    });
    $('#map-markers').innerHTML =
      state.layer === 'base'
        ? ''
        : list
            .map(
              ({ p, rows, c }) =>
                `<button class="map-marker ${p.name === state.place ? 'selected' : ''} ${rows.length ? '' : 'map-marker-empty'} ${p.positionType === 'disputed-reference' ? 'map-marker-disputed' : ''} ${c ? `has-faction faction-${faction(c).tone}` : ''} ${eventPlaces.has(p.name) ? 'in-event' : ''} ${focus.has(p.name) ? 'is-focus' : ''}" style="left:${position(p).x}%;top:${position(p).y}%" data-place="${p.name}" data-mentions="${rows.length}" aria-pressed="${p.name === state.place}" aria-label="${p.name}，${rows.length}回提及${drawn
                  .map((x) =>
                    stopsAt(x, p.name).length
                      ? `，${x.t.name}足迹第${stopsAt(x, p.name)
                          .map((o) => o.i + 1)
                          .join('、')}站`
                      : '',
                  )
                  .join(
                    '',
                  )}${c ? `，${state.year}年属${faction(c).name}（${H().statuses[c.status]}）` : ''}"><span><strong>${p.name}</strong><small>${rows.length} 回</small></span>${drawn.map((x) => badge(x, p.name)).join('')}</button>`,
            )
            .join('');
    $('.map-place-list').innerHTML = list
      .map(
        ({ p, rows, c }) =>
          `<button data-place="${p.name}" class="${p.name === state.place ? 'active' : ''} ${eventPlaces.has(p.name) ? 'in-event' : ''}" aria-pressed="${p.name === state.place}">${c ? `<i class="faction-dot faction-${faction(c).tone}" title="${state.year}年属${faction(c).name}"></i>` : ''}${p.name}<span>${rows.length} 回</span></button>`,
      )
      .join('');
    document
      .querySelectorAll('button[data-place]')
      .forEach((b) => b.addEventListener('click', () => select(b.dataset.place, b)));
    const { p, rows } = active || {};
    drawResults(list);
    if (state.panel === 'trail') drawTrailCard();
    else if (!p && (!state.year || state.panel === 'place')) $('#map-story-card').innerHTML = '';
    else if (!p) drawYearCard();
    else drawStory(p, rows);
    if (trail() && state.panel !== 'trail') {
      $('#map-story-card').insertAdjacentHTML(
        'afterbegin',
        `<button class="atlas-route-back">← 回到${activeSide().t.name}的足迹</button>`,
      );
      $('.atlas-route-back').addEventListener('click', () => {
        followTrail(state.picked, state.who);
        draw();
        center();
      });
    }
    const selectedLabel = $('.map-marker.selected>span');
    if (selectedLabel && state.skin === 'art') {
      const event = state.panel === 'trail' ? null : placeStoryEvent(p);
      selectedLabel.innerHTML = `<strong>${esc(event?.title || p.name)}${event ? ` · ${event.year}年` : ''}</strong>`;
    }
    $('#map-detail').innerHTML = !p
      ? ''
      : `<div class="map-detail-kicker"><span class="chip red">小说地点索引</span><span class="eyebrow">${String(data().indexOf(p) + 1).padStart(2, '0')} / ${String(data().length).padStart(2, '0')}</span></div><h2>${p.name}</h2>${geographyCard(p)}${controlHistory(p)}${placeEvents(p)}${placeTrails(p)}${window.SANGUO_TOPICS_UI?.relatedTo('places', p.name) || ''}<p class="muted">${p.aliases.length > 1 ? '检索词：' + p.aliases.join('、') + ' · ' : ''}当前筛选有 ${rows.length} 回提及</p>${p.name === '赤壁' ? '<a class="map-featured" href="#/story/chibi"><span>专题导读</span><strong>赤壁之战</strong><span>读懂战局与联盟 →</span></a>' : ''}<h3 class="rule-title">循着原文继续读</h3><div id="map-mention-list">${
          rows.length
            ? rows
                .slice(0, state.shown)
                .map((m) => {
                  const c = window.SANGUO_DATA.chapters[m.chapter - 1];
                  return `<article class="map-mention"><a href="#/story/chapter-${m.chapter}?section=${m.section}&highlight=${encodeURIComponent(m.matchedTerm)}"><span class="eyebrow">第 ${m.chapter} 回</span><h4>${esc(c.title)}</h4><p>${esc(m.excerpt)}</p><span class="text-link">查看原文 · 阅读第${m.section}节 →</span></a><small>小说原文 · 阅读分节</small></article>`;
                })
                .join('')
            : `<div class="empty-state">${p.mentions.length ? '<p>这个地点在当前条件下没有匹配回目。</p><button class="btn" id="map-empty-reset">查看全书提及</button>' : '<p>小说正文中尚未匹配到此地名，可沿上方史料足迹继续阅读。</p>'}</div>`
        }</div>${rows.length > state.shown ? `<button class="btn" id="map-more">再看 6 回（余 ${rows.length - state.shown} 回）</button>` : ''}<details class="map-source"><summary>这份地图如何使用？</summary><p>本索引逐回检索《三国演义》原文中的地名，每回保留首次匹配文字作为阅读入口；摘录须结合上下文核对。</p><p>山水绘卷使用艺术编排位置；切换“地理参考”才按来源经纬度排列。现代位置参考不等于已考古确认的古城址。同名与普通词（如“平原”）可能误匹配，摘录须结合上下文阅读。回目顺序不等于历史年份。</p><p>海岸与河流采用 Natural Earth 现代地理数据，不复原三国河道，不表示政权边界。坐标仅供区域阅读参照。</p><p class="geo-attribution"><a href="https://www.wikidata.org/wiki/Wikidata:Licensing" target="_blank" rel="noopener noreferrer">Wikidata · CC0</a> · <a href="https://www.naturalearthdata.com/about/terms-of-use/" target="_blank" rel="noopener">Natural Earth</a></p><a class="text-link" href="#/stories">查看图文故事 →</a></details>`;
    $('#map-place-picker').value = state.place || '';
    layoutLabels();
    $('#map-more')?.addEventListener('click', () => {
      state.shown += 6;
      draw();
      const links = document.querySelectorAll('.map-mention a');
      links[Math.max(0, state.shown - 6)]?.focus();
    });
    $('#map-empty-reset')?.addEventListener('click', reset);
    document.querySelectorAll('#map-detail [data-map-year]').forEach((b) =>
      b.addEventListener('click', () => {
        setYear(Number(b.dataset.mapYear), '', false);
        $(`#map-detail [data-map-year="${b.dataset.mapYear}"]`)?.focus();
      }),
    );
    document
      .querySelectorAll('[data-event]')
      .forEach((b) =>
        b.addEventListener('click', () =>
          selectEvent(
            b.dataset.event,
            b.dataset.step
              ? `#map-event [data-step="${b.dataset.step}"]`
              : `#map-detail [data-event="${b.dataset.event}"]`,
          ),
        ),
      );
  }
  function center(name = state.place) {
    if (!name) return;
    const p = position(data().find((p) => p.name === name)),
      v = $('.map-viewport'),
      s = $('#map-scene');
    v.scrollTo({
      left: (s.clientWidth * p.x) / 100 - v.clientWidth / 2,
      top: (s.clientHeight * p.y) / 100 - v.clientHeight / 2,
      behavior: 'auto',
    });
    positionTools(v.getBoundingClientRect());
  }
  function reset() {
    if (!state.place && state.panel === 'place') state.place = '赤壁';
    state.group = 'all';
    state.person = '';
    state.q = '';
    state.chapter = 0;
    state.shown = 6;
    $('#map-range').value = 'all';
    $('#map-person').value = '';
    $('#map-search').value = '';
    draw();
  }
  // 100% is the reading scale; zooming out goes down to the size that shows the whole map in the viewport.
  function zoom(action) {
    const v = $('.map-viewport'),
      s = $('#map-scene');
    const cx = s.clientWidth <= v.clientWidth ? 0.5 : (v.scrollLeft + v.clientWidth / 2) / s.clientWidth;
    const cy = s.clientHeight <= v.clientHeight ? 0.5 : (v.scrollTop + v.clientHeight / 2) / s.clientHeight;
    const ratio = state.skin === 'art' ? 1586 / 992 : 1100 / 930;
    const base =
      state.skin === 'art'
        ? Math.max(v.clientWidth, v.clientHeight * ratio)
        : Math.max(640, Math.min(v.clientWidth, Math.max(600, v.clientHeight) * ratio));
    const min = Math.min(1, v.clientWidth / base, (v.clientHeight * ratio) / base);
    let step =
      action === 'in'
        ? Math.floor(state.zoom * 4 + 0.001) / 4 + 0.25
        : Math.ceil(state.zoom * 4 - 0.001) / 4 - 0.25;
    if (action === 'in' && step - state.zoom < 0.1) step += 0.25;
    if (action === 'out' && step - min < 0.1) step = min;
    if (action !== 'resize') state.fit = action === 'fit';
    state.zoom = state.fit
      ? min
      : action === 'resize'
        ? Math.min(2.5, Math.max(min, state.zoom))
        : action === 'reset'
          ? 1
          : Math.min(2.5, Math.max(min, step));
    s.style.width = `${base * state.zoom}px`;
    s.style.minWidth = '0';
    $('#map-scale').textContent = `${Math.round(state.zoom * 100)}%`;
    $('[data-map-zoom="out"]').disabled = state.zoom <= min;
    $('[data-map-zoom="in"]').disabled = state.zoom === 2.5;
    v.scrollLeft = s.clientWidth * cx - v.clientWidth / 2;
    v.scrollTop = s.clientHeight * cy - v.clientHeight / 2;
    if (action === 'reset' || action === 'fit') center();
    // Preserve the northern cities in the initial panorama while keeping Red Cliffs in view.
    if (action === 'reset' && state.skin === 'art' && state.place === '赤壁') {
      const point = window.SANGUO_MAP_ART.points[state.place];
      v.scrollTop = Math.max(
        (s.clientHeight - v.clientHeight) / 2,
        (s.clientHeight * point[1]) / 100 - v.clientHeight * 0.74,
      );
    }
    layoutLabels();
  }
  function mount() {
    stop();
    $('.atlas-evidence').open = state.panel === 'event';
    $('.map-trail-tools').open = !!state.trail;
    const options = $('.map-display-options'),
      search = $('.atlas-search');
    for (const menu of [options, search]) {
      menu.addEventListener('toggle', () => {
        if (menu.open) (menu === options ? search : options).open = false;
      });
      menu.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') {
          menu.open = false;
          menu.querySelector('summary').focus();
        }
      });
    }
    $('.map-atlas').addEventListener('click', (e) => {
      if (!e.target.closest('.map-display-options,.atlas-search')) options.open = search.open = false;
    });
    $('#map-dense').addEventListener('change', (e) => {
      state.dense = e.target.checked;
      sync();
      layoutLabels();
    });
    $('#map-factions').addEventListener('change', (e) => {
      state.factions = e.target.checked;
      draw();
    });
    document.querySelectorAll('[data-map-mode]').forEach((button) =>
      button.addEventListener('click', () => {
        const mode = button.dataset.mapMode;
        state.layer = 'stories';
        if (mode === 'trails') {
          openTrails();
          return;
        }
        leaveTrail();
      }),
    );
    $('#map-time-caption').addEventListener('click', () => {
      if (state.year) setYear(state.year, state.event, false);
      else {
        state.panel = 'event';
        $('.atlas-evidence').open = true;
        draw();
      }
      center();
      $('.atlas-evidence').scrollIntoView({ block: 'start', behavior: 'instant' });
    });
    document.querySelectorAll('[data-reading-tab]').forEach((b) =>
      b.addEventListener('click', () => {
        state.panel = b.dataset.readingTab;
        draw();
      }),
    );
    document.querySelectorAll('.map-snapshots [data-map-year]').forEach((button) =>
      button.addEventListener('click', () => {
        const year = Number(button.dataset.mapYear),
          title = snapshot(year)?.title;
        const event = yearEvents(year).find((e) => title && e.title.includes(title));
        state.factions = true;
        $('#map-factions').checked = true;
        setYear(year, event?.id, false);
        centerEvent();
      }),
    );
    $('#map-period').addEventListener('change', (e) => {
      const y = Number(e.target.value);
      setYear(y, milestone(y)?.id, false);
      centerEvent();
    });
    $('#map-year').addEventListener('input', (e) => {
      if (Number(e.target.value) !== state.year) setYear(Number(e.target.value));
    });
    $('#map-year').addEventListener('change', centerEvent);
    $('#map-era-off').addEventListener('click', () => {
      setYear(0);
      $('#map-year').focus();
    });
    document
      .querySelectorAll('[data-trail]')
      .forEach((b) => b.addEventListener('click', () => chooseTrail(b.dataset.trail)));
    $('#map-place-picker').addEventListener('change', (e) => {
      select(e.target.value);
      $('.atlas-search').open = false;
    });
    $('#map-range').value = state.group;
    $('#map-person').value = state.person;
    if (!$('#map-person').value) state.person = '';
    const filterChanged = () => {
      state.shown = 6;
      if (!state.trail) {
        state.panel = 'place';
        const visible = data().filter((p) => matches(p).length);
        if (!visible.some((p) => p.name === state.place)) state.place = visible[0]?.name || '';
        $('.map-reading-rail').scrollTop = 0;
      }
      draw();
      center();
    };
    $('#map-range').addEventListener('change', (e) => {
      state.group = e.target.value;
      state.chapter = 0;
      filterChanged();
    });
    $('#map-person').addEventListener('change', (e) => {
      state.person = e.target.value;
      filterChanged();
    });
    $('#map-search').addEventListener('input', (e) => {
      state.q = e.target.value.trim();
      filterChanged();
    });
    $('#map-clear').addEventListener('click', reset);
    $('#map-center').addEventListener('click', () => center());
    $('#map-sound').addEventListener('click', () => window.SANGUO_ATMOSPHERE.toggle());
    $('#map-motion').addEventListener('click', () => {
      state.motion = !state.motion;
      applySkin();
    });
    document.querySelectorAll('[data-map-skin]').forEach((b) =>
      b.addEventListener('click', () => {
        state.skin = b.dataset.mapSkin;
        draw();
        zoom(state.fit ? 'fit' : 'reset');
      }),
    );
    bindPan();
    document.querySelectorAll('[data-map-layer]').forEach((b) =>
      b.addEventListener('click', () => {
        state.layer = b.dataset.mapLayer;
        draw();
      }),
    );
    document
      .querySelectorAll('[data-map-zoom]')
      .forEach((b) => b.addEventListener('click', () => zoom(b.dataset.mapZoom)));
    if (
      !state.trail &&
      state.panel === 'place' &&
      hasFilters() &&
      !new URLSearchParams(location.hash.split('?')[1] || '').has('place')
    ) {
      state.place = data().find((p) => matches(p).length)?.name || '';
    }
    draw();
    zoom('reset');
    const scene = $('#map-scene');
    const observer = new ResizeObserver(() => {
      if (scene.isConnected) layoutLabels();
      else observer.disconnect();
    });
    observer.observe(scene);
    const viewport = $('.map-viewport');
    let size = '';
    viewport.addEventListener('scrollend', layoutLabels);
    const viewportObserver = new ResizeObserver(() => {
      if (!viewport.isConnected) {
        viewportObserver.disconnect();
        return;
      }
      const next = `${viewport.clientWidth}:${viewport.clientHeight}`;
      if (next !== size) {
        size = next;
        zoom('resize');
      }
    });
    viewportObserver.observe(viewport);
    observers = [observer, viewportObserver];
  }
  return { page, mount, stop, trailLink, cite };
})();
