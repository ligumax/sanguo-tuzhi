/* 一卷三国 — scene, time and reading share one selection. */
window.SANGUO_ATLAS = (() => {
  const I = SANGUO_TABLEAUX,
    A = SANGUO_SCROLL,
    T = SANGUO_TIMELINE,
    H = SANGUO_MAP_HISTORY,
    R = SANGUO_TRAILS;
  const {
    events,
    periods,
    periodGroups,
    range: [first, last],
  } = T;
  const picks = A.picks.map((p) => events.find((e) => e.id === p.id));
  const inPeriod = (year, p) => year >= p.start && year <= p.end;
  const periodFor = (year) => periods.find((p) => inPeriod(year, p));
  const places = () => SANGUO_MAP_DATA.places;
  const getPlace = (name) => places().find((p) => p.name === name);
  const getTrail = (name) => R.people.find((t) => t.name === name || t.id === name);
  const getPerson = (name) => D.people.find((p) => p.name === (A.aliases[name] || name));
  const current = () => events.find((e) => e.id === s.event);
  const dateLabel = (p) => (/[0-9]/.test(p.yearNote) ? p.yearNote.split('，')[0] : p.year + ' 年');
  const byYear = (year) => events.filter((e) => e.year === year);
  const bestEvent = (year) => picks.find((e) => e.year === year) || byYear(year)[0];
  const anchor = (e) => e && (A.focus[e.id] || e.places[0]);
  // The relief map has its own filters.
  const originalOptions = ['skin', 'labels', 'factions', 'group', 'person', 'q', 'chapter', 'layer'];
  const available = (t) => t.stops.filter((a) => s.novel || a.layer !== 'novel');
  const trails = () => [s.a, s.b].map(getTrail).filter(Boolean);
  const stops = () =>
    trails()
      .flatMap((t, i) => available(t).map((p, j) => ({ t, i, j, p })))
      .sort((x, y) => x.p.year - y.p.year);
  const selectedStop = () => stops().find((r) => r.t.id === s.who && r.j === s.stop);
  const atPlace = (e, n) => n && (e.places.includes(n) || anchor(e) === n);
  // A year alone cannot establish that someone was present at a battle.
  function stopEvent(r, year) {
    if (!r?.p?.place || r.p.year !== year || r.p.layer === 'novel') return;
    return byYear(year).find(
      (e) =>
        (I.scenes[e.id].trailPeople || e.people).includes(r.t.name) &&
        !I.scenes[e.id].regional &&
        (I.scenes[e.id].at || anchor(e)) === r.p.place,
    );
  }
  // Keep the record object across layer changes. The shared URL uses the
  // zero-based position in the *visible* list of the selected person.
  function track(year, record, who = s.who) {
    const t = trails().find((t) => t.id === who) || getTrail(s.a),
      list = available(t);
    const index = list.indexOf(record);
    const j = index >= 0 && record.year === year ? index : list.findLastIndex((p) => p.year <= year);
    const p = list[j];
    Object.assign(s, {
      year,
      who: t.id,
      stop: j,
      kind: 'trail',
      place: p?.place,
      event: stopEvent({ p, t }, year)?.id,
    });
  }
  function inspectPlace(place, preferred = current()) {
    const e =
      preferred?.year === s.year && atPlace(preferred, place)
        ? preferred
        : byYear(s.year).find((row) => atPlace(row, place));
    Object.assign(s, { kind: 'place', place, event: e?.id });
  }
  // A place can have records from many years. Only the current event drives
  // its scene. Keep the event the reader left separately for the return link.
  function placeYear(year) {
    const place = s.place;
    if (s.a) track(year, selectedStop()?.p);
    else s.year = year;
    inspectPlace(place);
    render(s.near);
  }
  const visitsAt = (place, people = R.people) =>
    people
      .flatMap((t) => t.stops.filter((p) => p.place === place && p.layer !== 'novel').map((p) => ({ t, p })))
      .sort((a, b) => a.p.year - b.p.year);
  const nearestVisit = (rows) =>
    rows.reduce(
      (best, r) => (!best || Math.abs(r.p.year - s.year) < Math.abs(best.p.year - s.year) ? r : best),
      null,
    );
  const snapshot = () => H.snapshots.find((q) => q.year === s.year);
  const control = (n, q = snapshot()) => q && (q.all || H.places[n]?.control?.[q.year]);
  const era = (year) => {
    const [start, name] = T.eraNames.filter((a) => a[0] <= year).at(-1);
    const n = year - start + 1,
      d = '零一二三四五六七八九';
    return (
      name +
      (n === 1
        ? '元'
        : n < 10
          ? d[n]
          : (n < 20 ? '' : d[Math.floor(n / 10)]) + '十' + (n % 10 ? d[n % 10] : '')) +
      '年'
    );
  };
  const esc = escapeHtml,
    pct = (y) => (100 * (y - first)) / (last - first);
  const icons = {
    back: 'M19 12H4m7-7-7 7 7 7',
    next: 'M5 12h14m-6-6 6 6-6 6',
    map: 'M2 19 9 6l5 9 3-6 5 10H2ZM6 12l3 2 2-2M16 5a1.5 1.5 0 1 0 .01 0',
    men: 'M7 12a4 4 0 1 1 .01 0M1.5 21c0-9 12-9 12 0m1-16a3.6 3.6 0 0 1 0 7M16 15c3 0 6 2 6 6',
    time: 'M4 5h14a2 2 0 0 1 2 2v12M4 5a2 2 0 1 1 4 0v13a2 2 0 1 1-4 0V5Zm2 15h14a2 2 0 0 0 2-2v-1H10m2-7h5m-5 3h4',
    search: 'M17 16l5 6M18 10.5a7.5 7.5 0 1 1-15 0 7.5 7.5 0 1 1 15 0Z',
    sound: 'M3 9h4l5-5v16l-5-5H3zM16 8q4 4 0 8m3-11q7 7 0 14',
    mute: 'M3 9h4l5-5v16l-5-5H3zM16 9l6 6m-6 0 6-6',
    full: 'M4 9V4h5m6 0h5v5m0 6v5h-5m-6 0H4v-5',
    exit: 'M9 4v5H4m11-5v5h5m0 6h-5v5m-6 0v-5H4',
    layers: 'm2 8 10-5 10 5-10 5Zm0 4 10 5 10-5M2 16l10 5 10-5',
    all: 'M3 12h4m10 0h4m-9-9v4m0 10v4m7-9a7 7 0 1 1-14 0 7 7 0 1 1 14 0Z',
    in: 'M5 12h14M12 5v14',
    out: 'M5 12h14',
    close: 'M5 5l14 14M19 5 5 19',
    prev: 'M6 5v14m12-14L8 12l10 7Z',
    skip: 'M18 5v14M6 5l10 7-10 7Z',
    play: 'M7 4v16l13-8Z',
    pause: 'M6 5h4v14H6Zm9 0h4v14h-4Z',
    info: 'M22 12A10 10 0 1 1 2 12a10 10 0 1 1 20 0ZM12 11v6M12 7v.6',
    eye: 'M1 12q11-16 22 0-11 16-22 0Zm14 0a3 3 0 1 1-6 0 3 3 0 0 1 6 0',
    left: 'M4 11C5 3 19 2 21 12q1 6-6 8M4 5v6h6',
    right: 'M20 11C19 3 5 2 3 12q-1 6 6 8M20 5v6h-6',
    book: 'M12 6Q7 3 2 5v14q5-2 10 1 5-3 10-1V5q-5-2-10 1v14',
    location: 'M12 22C9 18 4 13 4 9a8 8 0 0 1 16 0c0 4-5 9-8 13ZM15 9a3 3 0 1 1-6 0 3 3 0 0 1 6 0',
  };
  const ico = (k) =>
    `<svg viewBox="0 0 24 24" fill="${['prev', 'skip', 'play', 'pause'].includes(k) ? 'currentColor' : 'none'}" aria-hidden="true"><path d="${icons[k]}"/></svg>`;
  const btn = (k, name, key = k) =>
    `<button data-act="${k}" title="${name}" aria-label="${name}">${ico(key)}</button>`;
  const img = (src, alt = '') => `<img src="${src}" alt="${esc(alt)}" decoding="async" draggable="false">`;
  const face = (n) => A.portraits[n] || V.portraits[getPerson(n)?.id];
  const bust = (n) => `<i class="ys-face">${face(n) ? img(face(n), n + '艺术形象') : esc(n[0])}</i>`;
  const personBtn = (n) =>
    `<button class="ys-person" data-person="${esc(n)}">${bust(n)}<span>${esc(n)}</span></button>`;
  const scene = (e) => {
    const art = I.paintings[I.scenes[e?.id]?.art];
    if (art) return art;
    if (e?.id === 'chibi') return V.scenes.chibi.src;
    const ch = A.picks.find((p) => p.id === e?.id)?.chapter || e?.novel?.chapters?.at(-1);
    return ch ? V.chapter(ch).src : V.scenes[e ? 'court' : 'journey'].src;
  };
  const pickImage = (p) => (p.face ? face(p.face) : scene(events.find((e) => e.id === p.id)));
  const one = (sel) => root.querySelector(sel);
  const action = (k) => one('[data-act="' + k + '"]');
  const many = (sel) => [...root.querySelectorAll(sel)];
  const tabs = [
    ['map', '山河舆图'],
    ['men', '人物足迹'],
    ['time', '大事年表'],
  ];
  let root,
    s,
    controller,
    world,
    loaded = false,
    timer,
    rate = 1,
    dialog,
    anim,
    ambient,
    watchNav;
  function page() {
    return `<section class="ys" aria-label="一卷三国互动地图">
      <header class="ys-head">
        <div class="ys-brand"><a class="ys-back" href="#/map" title="返回原版地图" aria-label="返回原版地图">${ico('back')}<span>原版地图</span></a>
        <h1>一卷三国</h1><a href="#/home" class="ys-seal" title="三国图志首页">三国<br>图志</a></div>
        <nav aria-label="探索一卷三国">${tabs.map(([k, n]) => `<button data-act="${k}">${ico(k)}${n}</button>`).join('')}</nav>
        <div class="ys-actions"><button data-act="search" aria-label="搜索人物、地点或大事">${ico('search')}<span>搜索</span></button>${btn('sound', '开启琴音', 'mute')}${btn('full', '全屏浏览')}${btn('info', '操作与资料来源')}</div>
      </header>
      <div class="ys-main">
        <div class="ys-stage" tabindex="0" role="region" aria-label="互动地图，拖动平移，滚轮缩放，按住 Shift 拖动旋转，也可以使用方向键">
          <div class="ys-paper"></div><canvas class="ys-land" aria-hidden="true"></canvas>
          <canvas class="ys-wind" aria-hidden="true"></canvas>
          <div class="ys-vignette"></div>
          <div class="ys-scroll-caption" aria-hidden="true"></div>
          <div class="ys-mount" aria-hidden="true"><i></i><i></i></div>
          <svg class="ys-lines" aria-hidden="true"></svg>
          <div class="ys-names"></div>
          <div class="ys-compass ys-toolset">
            <button data-act="north" title="恢复正北" aria-label="恢复正北"><span>北</span><svg viewBox="-36 -36 72 72" aria-hidden="true"><circle r="31"/><circle r="27" stroke-dasharray="1 3.24"/><path d="M0 -30 6 0 0 30-6 0Z" fill="#dec18b"/><path fill="#a83419" d="M0-30 6 0 0-4-6 0Z"/><path d="M-25 0H-7m14 0H25M0 2v24"/><circle r="3" fill="#222b29"/></svg></button>
            <div>${btn('left', '向左旋转')}${btn('right', '向右旋转')}</div>
          </div>
          <div class="ys-tools ys-toolset">${btn('layers', '地图图层')}<button data-act="tilt" title="切换平面或立体视角">2D</button>${btn('all', '展开全卷')}${btn('in', '放大')}${btn('out', '缩小')}</div>
          <div class="ys-tools-foot ys-toolset">${btn('clear', '收起或显示资料', 'eye')}<button data-act="info-map">地理参照</button></div>
          <div class="ys-cameo ys-toolset" hidden></div>
          <button class="ys-scene ys-toolset" data-act="scene" hidden></button>
          <div class="ys-floating" hidden></div><div class="ys-key" hidden></div>
        </div>
        <aside class="ys-panel" aria-label="当前资料"></aside>
        <button class="ys-resume" data-act="resume" hidden>${ico('book')} 显示资料</button>
      </div>
      <footer class="ys-foot">
        <div class="ys-time">
          <div class="ys-transport">${btn('prev', '上一件大事')}${btn('play', '播放大事')}${btn('skip', '下一件大事')}<button data-act="speed" title="切换播放速度">1×</button></div>
          <label class="ys-period">
            <span aria-hidden="true"></span>
            <select id="ys-period" aria-label="历史时期" title="选择时期，前往该时期的第一年">
              ${periodGroups
                .map(
                  (g) =>
                    `<optgroup label="${esc(g.name)}">${periods
                      .filter((p) => inPeriod(p.start, g))
                      .map((p) => `<option value="${p.start}">${esc(p.label)}</option>`)
                      .join('')}</optgroup>`,
                )
                .join('')}
            </select>
          </label>
          <output class="ys-year" for="ys-range ys-period"></output>
          <div class="ys-track"><div class="ys-period-band"></div><div class="ys-bar"></div>${Array.from(
            { length: last - first + 1 },
            (_, i) => i + first,
          )
            .map(
              (y) =>
                `<i class="${y % 10 === 0 ? 'major' : ''} ${byYear(y).length ? 'record' : ''}" style="left:${pct(y)}%"></i>`,
            )
            .join('')}
          ${[first, 184, 200, 220, 240, 260, last].map((y) => `<span style="left:${pct(y)}%">${y}</span>`).join('')}
          <input id="ys-range" type="range" aria-label="逐年浏览" min="${first}" max="${last}" step="1"><div class="ys-cursor"></div></div>
          <button data-act="plan" title="选择播放篇目"></button>
        </div>
        <nav class="ys-picks" aria-label="九章精选">${A.picks.map((p, i) => `<button data-event="${p.id}" aria-label="${picks[i].year}年 ${p.label}" class="${p.face ? 'face-pick' : ''}">${img(pickImage(p))}<span>${picks[i].year}<small> 年</small></span><b>${p.label}</b></button>`).join('')}</nav>
      </footer>
      <dialog class="ys-dialog" aria-labelledby="ys-dtitle"><header><h2 id="ys-dtitle"></h2>${btn('close', '关闭')}</header><div class="ys-body"></div></dialog>
      <div role="status" class="ys-live"></div>
    </section>`;
  }

  function init() {
    const p = params(),
      y = Number(p.get('year'));
    const period = p.get('period');
    const requested = periods.find((q) => q.name === period) || periodGroups.find((q) => q.id === period);
    const place = getPlace(p.get('place'))?.name,
      a = getTrail(p.get('trail')),
      b = getTrail(p.get('compare'));
    const initial = (b && a && p.get('who') === b.id ? b : a)?.stops.find((r) => r.layer !== 'novel');
    const hasYear = y >= first && y <= last && Number.isInteger(y);
    const year = hasYear ? y : (requested?.start ?? initial?.year ?? 208);
    const e = byYear(year).find((row) => row.id === p.get('event')) || bestEvent(year);
    const manual = p.get('panel') === 'place' && place;
    s = {
      year,
      event: e?.id,
      place: anchor(e),
      kind: 'event',
      a: a?.id,
      b: a && a !== b ? b?.id : null,
      novel: !!a && p.get('novel') === '1',
      who: '',
      stop: -1,
      back: p.get('back'),
      original: originalOptions.filter((k) => p.has(k)).map((k) => [k, p.get(k)]),
      labels: true,
      reliefNames: true,
      buildings: true,
      power: p.get('power') === '1',
      picked: p.get('play') !== 'all',
      playing: false,
      clear: false,
      woods: true,
      rivers: true,
      tableaux: true,
      near: p.get('near') === '1',
    };
    if (a) {
      const t = trails().find((t) => t.id === p.get('who')) || a,
        list = available(t);
      const row = p.has('stop') ? list[Number(p.get('stop'))] : null;
      const aimed = !manual && p.get('panel') !== 'event' && place;
      const match =
        row?.year === year && (!aimed || row.place === aimed)
          ? row
          : aimed && list.findLast((r) => r.year === year && r.place === aimed);
      track(year, match || (!hasYear && !requested && initial), t.id);
      if (p.get('panel') === 'event') Object.assign(s, { kind: 'event', event: e?.id, place: anchor(e) });
    }
    if (manual) {
      if (!a) s.returnEvent = events.find((row) => row.id === p.get('fromEvent'));
      inspectPlace(place, e);
    }
    if (!snapshot()) s.power = false;
  }
  function sync() {
    const q = new URLSearchParams({ year: s.year });
    if (s.event) q.set('event', s.event);
    if (s.place) q.set('place', s.place);
    if (s.kind === 'place' || (s.a && s.kind === 'event')) q.set('panel', s.kind);
    if (s.kind === 'place' && !s.a && s.returnEvent) q.set('fromEvent', s.returnEvent.id);
    if (s.back) q.set('back', s.back);
    for (const [key, value] of s.original) q.set(key, value);
    if (s.a) {
      q.set('trail', s.a);
      if (s.b) q.set('compare', s.b);
      if (s.novel) q.set('novel', '1');
      if (s.who) q.set('who', s.who);
      if (s.stop >= 0) q.set('stop', s.stop);
    }
    one('.ys-back').href = '#/map?' + q;
    if (s.power) q.set('power', '1');
    if (s.near) q.set('near', '1');
    if (!s.picked) q.set('play', 'all');
    s.link = '#/map-v2?' + q;
    history.replaceState(null, '', s.link);
  }
  function story() {
    const e = current(),
      p = getPlace(s.place);
    const key = `<div class="ys-kicker"><span>公元 ${s.year} 年</span><i></i>${esc(e?.era || era(s.year))}${s.kind === 'event' && e?.when && e.when.length <= 5 ? ' · ' + esc(e.when) : ''}</div>`;
    const open = (k, label) => `<button class="ys-read" data-act="${k}">${label}${ico('next')}</button>`;
    if (s.kind === 'trail') return trailPanel();
    if (s.kind === 'place' && p) {
      const info = control(p.name);
      const near = events.filter((ev) => ev.places.includes(p.name));
      const visits = visitsAt(p.name);
      const people = [...new Set(visits.map((r) => r.t))];
      const q = info
        ? [info.nameThen, H.factions[info.faction].name, H.statuses[info.status]].filter(Boolean).join(' · ')
        : '';
      const portrait = (t) => {
        const rows = visits.filter((r) => r.t === t),
          { p: stop } = nearestVisit(rows);
        const year = (stop.status === 'inferred' ? '约' : '') + stop.year + '年';
        return `<button class="ys-person" data-person="${t.name}" data-at-place title="${esc(rows.map((r) => dateLabel(r.p)).join('、'))}">${bust(t.name)}<span>${t.name}</span><time>${year}</time></button>`;
      };
      return `<div class="ys-story ys-place-story">${key}<h2>${p.name}</h2><div class="ys-rule"></div>
        <p><span>${esc(H.places[p.name]?.modern || p.recordName)}</span>${q ? '<span>' + s.year + ' 年末 · ' + esc(q) + '</span>' : ''}</p>
        <small>历年足迹 ${people.length} 人　·　${near.length} 件关联大事　·　小说提及 ${p.mentions.length} 回</small>
        ${people.length ? `<div class="ys-row">${people.slice(0, 3).map(portrait).join('')}${people.length > 3 ? `<button class="ys-more" data-act="more-visits" aria-label="查看全部历年足迹">+${people.length - 3}</button>` : ''}</div>` : ''}
        ${open('place', '读地点与史料')}<button class="ys-text" data-act="return">${s.a ? '回到足迹' : '回到大事'}</button></div>`;
    }
    if (!e) {
      const list = R.people.filter((t) => t.stops.some((a) => a.year === s.year && a.layer !== 'novel'));
      return `<div class="ys-story ys-quiet-year">${key}<h2>${esc(periodFor(s.year).name)}</h2><div class="ys-rule"></div><p>年表暂未收录这一年的大事。${list.length ? '可读人物足迹。' : ''}</p>
        <div class="ys-year-links">${list.length ? `<div class="ys-row">${list.slice(0, 4).map(personBtn).join('')}</div>` : ''}${s.a ? open('return', '回到足迹') : open('time', '查看完整年表')}</div></div>`;
    }
    const peers = byYear(s.year),
      names = A.featured[e.id] || e.people;
    return `<div class="ys-paint" style="background-image:url('${scene(e)}')"></div><div class="ys-story">
      ${key}<h2 class="${e.title.length > 6 ? 'ys-long' : ''}">${e.title}</h2>
      <div class="ys-rule"></div><p>${esc(e.summary)}</p>
      <div class="ys-row">${names.slice(0, 4).map(personBtn).join('')}${names.length > 4 ? `<button class="ys-more" data-act="detail" aria-label="查看全部相关人物">+${names.length - 4}</button>` : ''}</div>
      <div class="ys-end">${open('detail', '细读此事')}${s.a ? '<button class="ys-text" data-act="return">回到足迹</button>' : peers.length > 1 ? `<button class="ys-text" data-act="same">同年大事 ⇄</button>` : ''}</div>
    </div>`;
  }
  function trailPanel() {
    const rec = selectedStop(),
      rows = stops(),
      group = trails();
    const lastSeen = (t) => rows.filter((a) => a.t === t && a.p.year <= s.year).at(-1);
    const line = (r) => {
      const { t, p, j } = r;
      return `<button data-stop="${t.id}:${j}" aria-pressed="${rec?.p === p}" class="${r.i ? 'second' : ''}"><strong><b aria-label="第${j + 1}站">${j + 1}</b>${esc(dateLabel(p))}　${esc(p.place || p.site)}${p.layer === 'novel' ? ' · 演义' : p.status === 'inferred' ? ' · 推定' : ''}${p.place ? '' : ' · 未定位'}</strong><span>${group.length === 2 ? t.name + '　' : ''}${esc(p.what)}</span></button>`;
    };
    return `<div class="ys-trail"><div class="ys-trail-head">${group
      .map((t, i) => {
        const r = rec?.t === t ? rec : lastSeen(t),
          end = parseInt(t.life.split('—')[1].replace('约', ''));
        return `<button data-person="${t.name}" class="${i ? 'second' : ''}">${bust(t.name)}<span>${t.name}<small>${s.year > end ? '已卒 · ' + t.life.split('—')[1] + '年' : r ? (r.p.layer === 'novel' ? '演义 ' : r.p.status === 'inferred' ? '推定 ' : '近录 ') + r.p.year + ' ' + esc(r.p.place || r.p.site) : '尚无记录'}</small></span></button>`;
      })
      .join('')}</div>
    <div class="ys-trail-controls"><button data-act="men">换人物</button><button data-act="compare">${s.b ? '取消对照' : '双人对照'}</button><button data-act="evidence">足迹依据</button>
      ${rec?.p.place ? `<button data-act="station-place" title="查看${esc(rec.p.place)}的地点资料">查看此地</button>` : rec ? '<span>地区记录</span>' : ''}</div>
    <div class="ys-guide">连线仅示先后，近录不代表当时所在。${group.some((t) => t.stops.some((p) => p.layer === 'novel')) ? `<label><input type="checkbox" data-layer="novel" ${s.novel ? 'checked' : ''}> 叠加演义</label>` : ''}</div>
    <div class="ys-steps">${rows.map(line).join('')}</div>
    <button class="ys-text" data-act="map">${ico('back')} 返回山河舆图</button></div>`;
  }

  function tableau() {
    if (!s.tableaux) return;
    if (s.kind === 'trail') {
      const stop = selectedStop();
      const linked = stopEvent(stop, s.year);
      return linked ? { ...I.scenes[linked.id], event: linked, lead: stop.t.name } : null;
    }
    const scene = I.scenes[s.event];
    if (s.kind === 'place' && (!scene || scene.regional || s.place !== (scene.at || anchor(current()))))
      return;
    return scene;
  }
  function styleScene() {
    const q = tableau(),
      overview = root.classList.contains('ys-overview');
    if (!q || overview || one('.ys-stage').dataset.renderer === '2d') s.near = false;
    const coords = q?.regional
      ? s.near
        ? root.clientWidth <= 760
          ? [113.3, 30.37]
          : [111.97, 31.57]
        : null
      : q
        ? getPlace(q.at || s.place)?.coordinates
        : null;
    const button = action('scene');
    button.hidden = !q || s.clear;
    root.classList.toggle('ys-near', s.near);
    if (q) {
      const art = I.paintings[q.art] || scene(q.event || current());
      button.innerHTML = `<span class="ys-scene-thumb">${img(art)}</span><span><small>${q.regional ? '区域意绘' : s.kind === 'trail' && selectedStop()?.p.layer === 'novel' ? '演义意绘' : '史事意绘'}</small><b>${q.name}</b></span><i>${s.near ? '回到地图' : '近看'} ${ico(s.near ? 'back' : 'next')}</i>`;
      button.setAttribute('aria-pressed', s.near);
    }
    const cameo = one('.ys-cameo');
    cameo.hidden = !s.near || s.clear;
    if (!cameo.hidden) {
      const still = root.classList.contains('ys-still');
      const refocus = document.activeElement === action('freeze');
      cameo.innerHTML = `<button data-person="${esc(q.lead)}">${bust(q.lead)}<span><small>${s.year} 年 · ${q.at ? esc(q.at) : q.regional ? '区域意绘' : '相关人物'}</small><b>${esc(q.lead)} ${ico('next')}</b></span></button>
        <button data-act="freeze" aria-pressed="${still}" title="${still ? '开启场景动态' : '暂停场景动态'}">${ico(still ? 'play' : 'pause')}${still ? '动起来' : '暂停画面'}</button>`;
      if (refocus) action('freeze').focus({ preventScroll: true });
    }
    const id = q ? s.year + ':' + s.event + ':' + q.name + ':' + s.place : '';
    world.decorate({
      scene: q,
      coords,
      near: s.near,
      woods: s.woods,
      rivers: s.rivers,
      overview,
      restart: s.frameId !== id,
    });
    s.frameId = id;
    root.dataset.tableau = q?.kind || '';
  }
  function cinematic() {
    if (!tableau()) return;
    if (one('.ys-stage').dataset.renderer === '2d') {
      if (s.kind === 'trail') evidence();
      else eventDetail();
      return;
    }
    s.near = !s.near;
    styleScene();
    recenter();
    sync();
  }
  // Cache a small periodic heat field. Cross-wind displaces the tips more than
  // the seat of the flame. Lower octaves carry the body, high ones split it.
  function flames() {
    const cache = [],
      noiseSheet = new Float32Array(128 * 128);
    for (let i = 0; i < noiseSheet.length; i++)
      noiseSheet[i] = Math.sin(i * 7.64 + Math.cos(i * 4.41) * 17) * 0.5 + 0.5;
    const smooth = (t) => t * t * (3 - 2 * t);
    function n(x, y) {
      const a = Math.floor(x),
        b = Math.floor(y);
      const u = smooth(x - a),
        v = smooth(y - b);
      const at = (i, j) => noiseSheet[(i & 127) + ((j & 15) << 7)];
      return (
        (1 - v) * ((1 - u) * at(a, b) + u * at(a + 1, b)) +
        v * ((1 - u) * at(a, b + 1) + u * at(a + 1, b + 1))
      );
    }
    const clamp = (x) => Math.max(0, Math.min(1, x));
    return (sec, seed) => {
      const i = Math.floor((sec * 0.69 + seed * 0.253) * 48) % 48;
      if (cache[i]) return cache[i];
      const c = document.createElement('canvas'),
        w = (c.width = 76),
        h = (c.height = 112);
      const g = c.getContext('2d'),
        frame = g.createImageData(w, h),
        out = frame.data;
      for (let row = 0; row < h; row++)
        for (let col = 0; col < w; col++) {
          const y = 1 - row / h,
            x = col / w - 0.37 - y * y * 0.275,
            t = i / 3 - y * 6;
          const d = x + (n(x * 3 + 6, t) - 0.5) * (0.078 + y * 0.31);
          const f = n(d * 7 + 47, t * 0.999) * 0.52 + n(d * 15, t * 2 + 6) * 0.32 + n(d * 33, t * 4) * 0.16;
          let heat = clamp((f + 0.253 - y * 0.88 - Math.abs(d) * 1.38) * 1.96);
          const k = (row * w + col) * 4;
          out[k] = 238 + 17 * heat;
          out[k + 1] = 34 + 218 * heat;
          out[k + 2] = 2 + 153 * heat ** 3;
          out[k + 3] =
            255 *
            smooth(clamp(heat * 1.55)) *
            smooth(clamp(y * 7)) *
            clamp((0.49 - Math.abs(x)) * 8) *
            clamp((1 - y) * 7);
        }
      g.putImageData(frame, 0, 0);
      cache[i] = c;
      return c;
    };
  }
  const flame = flames();
  function sceneFX(ctx, t, clock, effects, rnd) {
    const { w, h, scene } = t;
    if (!scene) return;
    const { light } = scene;
    const frac = (v) => v - Math.floor(v);
    const glow = (x, y, r, color) => {
      const f = ctx.createRadialGradient(x, y, 0, x, y, r);
      f.addColorStop(0, color);
      f.addColorStop(1, 'transparent');
      ctx.fillStyle = f;
      ctx.fillRect(x - r, y - r, r * 2, r * 2);
    };
    ctx.save();
    for (const { x, y, unit, id, type, size, basis } of effects || []) {
      const k = unit * size;
      if (x < -150 || x > w + 150 || y < -150 || y > h + 150) continue;
      ctx.save();
      ctx.translate(x, y);
      if (type === 'wake') {
        ctx.transform(...basis, 0, 0);
        ctx.lineWidth = 0.043;
        ctx.strokeStyle = '#ffefc9cf';
        for (const d of [-1, 1])
          for (let j = 0; j < 3; j++) {
            const shift = frac(clock * 0.33 + j / 3 + id * 0.21);
            ctx.globalAlpha = 0.63 * Math.sin(Math.PI * shift);
            ctx.beginPath();
            ctx.moveTo(3.48 - shift, d * 0.61);
            ctx.quadraticCurveTo(
              1.43 - shift * 4,
              d * (1.14 + 0.54 * shift),
              -4.2 - shift * 1.7,
              d * (1.31 + shift),
            );
            ctx.stroke();
          }
      } else if (type === 'dust') {
        for (let j = 0; j < 5; j++) {
          const f = frac(clock * 0.48 + j * 0.22 + id);
          ctx.globalAlpha = (1 - f) * 0.44;
          glow(k * (f * 1.71 - 0.21), -k * 0.94 * f, k * (0.48 + f), '#ffda96');
        }
      } else {
        const fire = type === 'fire';
        for (let j = 0; j < 10; j++) {
          const f = frac(clock * 0.215 + j * 0.137 + id * 0.32);
          ctx.globalAlpha = (1 - f) * 0.39;
          glow(
            k * (f * 2.7 + 0.46 * Math.sin(id + f * 7 + j)),
            -k * ((fire ? 0.69 : 0.1) + f * 4.6),
            k * (0.65 + f * 1.38),
            fire ? '#211e22' : '#f8e8c6',
          );
        }
        if (fire) {
          ctx.globalAlpha = 0.75;
          ctx.globalCompositeOperation = 'lighter';
          glow(0, -0.41 * k, k * 1.77, '#f24906');
          ctx.globalCompositeOperation = 'source-over';
          ctx.globalAlpha = 0.95;
          const scale = (1 + 0.14 * Math.sin(clock * 4 + id * 1.69)) * k;
          ctx.drawImage(flame(clock, id), -1.18 * k, -2.59 * scale, 3.21 * k, 3.22 * scale);
          ctx.globalCompositeOperation = 'lighter';
          ctx.globalAlpha = 0.47;
          glow(0, -0.36 * k, k * 1.08, '#fe7d14');
          for (let j = 0; j < 18; j++) {
            const f = frac(clock * (0.5 + rnd(j) * 0.25) + rnd(j + id * 7));
            const xx = k * ((rnd(j + id) - 0.56) * 1.46 + f * f * 1.21 + 0.12 * Math.sin(j + clock * 4));
            ctx.globalAlpha = (1 - f) * 0.95;
            ctx.fillStyle = j % 2 ? '#ff9d14' : '#ffc859';
            ctx.fillRect(xx, -f * k * 3.55, Math.max(1, k * 0.034), k * 0.079);
          }
          if (scene.kind === 'firefleet' && !t.detail?.lit)
            for (let j = 0; j < 9; j++) {
              ctx.globalAlpha = 0.58 - j * 0.055;
              ctx.fillStyle = '#ff882c';
              ctx.fillRect(
                k * (0.34 * Math.sin(clock * 2 + j) - 0.57),
                k * (1.14 + j * 0.152),
                k * (1.14 - 0.073 * j),
                0.061 * k,
              );
            }
        }
      }
      ctx.restore();
    }
    if (light === 'rain') {
      ctx.beginPath();
      ctx.lineWidth = 1;
      ctx.strokeStyle = '#bce5e951';
      for (let i = 0; i < w * 0.33; i++) {
        const y = frac(rnd(i) + clock * (0.5 + rnd(i + 3) * 0.82));
        const x = frac(rnd(i + 27) - 0.18 * y) * w;
        ctx.moveTo(x, y * h);
        ctx.lineTo(x - 4, y * h + 12);
      }
      ctx.stroke();
    }
    if (light === 'night' || light === 'fire' || light === 'dusk') {
      ctx.globalCompositeOperation = 'lighter';
      for (let i = 0; i < 60; i++) {
        const f = frac(rnd(i) + clock * 0.095),
          x = rnd(i + 23) * w + f * 54,
          y = h * (1 - f);
        ctx.globalAlpha = 0.68 * Math.sin(f * 3.14);
        glow(x, y, 1 + rnd(i + 1) * 2.15, light === 'night' ? '#cfe6ff' : '#ffb43b');
      }
    }
    ctx.restore();
  }

  function recenter(opening = false) {
    if (!loaded) return;
    const p = getPlace(s.place);
    const frame = tableau();
    if (s.near && frame) {
      world.focus(frame.regional ? null : getPlace(frame.at || s.place)?.coordinates, 3.4, false, opening);
      return;
    }
    const whole = s.kind === 'event' && s.event === 'chibi' && s.place === '赤壁';
    world.focus(
      whole ? null : p?.coordinates,
      whole || !p ? 1 : s.kind === 'place' ? 2.15 : s.kind === 'trail' ? 1.32 : 1.44,
      false,
      opening,
    );
  }
  function render(centre = true) {
    const panel = one('.ys-panel');
    panel.innerHTML = story();
    panel.scrollTop = 0;
    root.dataset.kind = s.kind;
    const step = one('.ys-steps [aria-pressed="true"]');
    if (step)
      step.parentNode.scrollTop = Math.max(
        0,
        step.offsetTop - Math.max(0, (step.parentNode.clientHeight - step.offsetHeight) / 2),
      );
    action('men').setAttribute('aria-pressed', s.kind === 'trail');
    action('map').setAttribute('aria-pressed', s.kind !== 'trail');
    const currentId = s.kind === 'event' ? s.event : null;
    const title =
      s.kind === 'trail'
        ? trails()
            .map((t) => t.name)
            .join(' · ')
        : s.kind === 'place'
          ? s.place
          : current()?.title || '山河舆图';
    one('.ys-scroll-caption').innerHTML =
      '<span>公元 ' +
      s.year +
      ' 年　·　' +
      esc(current()?.era || era(s.year)) +
      '</span><b>' +
      esc(title) +
      '</b>';
    for (const b of many('.ys-picks button')) {
      b.setAttribute('aria-pressed', b.dataset.event === currentId);
      if (b.dataset.event === currentId) {
        const row = b.parentNode;
        row.scrollLeft = b.offsetLeft - (row.clientWidth - b.offsetWidth) / 2;
      }
    }
    const period = periodFor(s.year);
    one('#ys-period').value = period.start;
    one('.ys-period span').innerHTML = `${esc(period.name)}<small>${period.start}–${period.end}</small>`;
    root.style.setProperty('--ys-from', pct(Math.max(first, period.start - 0.5)) + '%');
    root.style.setProperty('--ys-to', pct(Math.min(last, period.end + 0.5)) + '%');
    one('.ys-year').innerHTML = `${s.year}<small>年</small>`;
    one('#ys-range').value = s.year;
    one('#ys-range').setAttribute(
      'aria-valuetext',
      period.name + ' ' + s.year + ' 年 ' + (current()?.title || ''),
    );
    root.style.setProperty('--ys-pos', pct(s.year) + '%');
    const stop = s.kind === 'trail' && selectedStop();
    const status =
      s.kind === 'trail'
        ? stop
          ? stop.t.name + ' 第' + (stop.j + 1) + '站 ' + (stop.p.place || stop.p.site + '，未定位')
          : getTrail(s.who).name + '尚无记录'
        : s.kind === 'event'
          ? current()?.title || '本年未收录大事'
          : s.place;
    one('.ys-live').textContent = period.name + ' ' + s.year + ' 年 ' + status;
    const sel = snapshot(),
      key = one('.ys-key');
    if (!sel) s.power = false;
    key.hidden = !s.power;
    if (s.power) {
      const fs = new Set(places().map((p) => control(p.name)?.faction || 'unknown'));
      key.innerHTML = `<b>${s.year} 年末</b>${[...fs].map((k) => `<span><i style="background:${A.factions[H.factions[k].tone]}"></i>${H.factions[k].name}</span>`).join('')}<button data-act="power-off">关闭</button>`;
    }
    styleScene();
    sync();
    updatePlay();
    world?.redraw();
    if (centre) recenter();
  }

  // Labels are positioned after projection. An unlabelled point stays searchable.
  function layout() {
    const layer = one('.ys-names'),
      wind = one('.ys-wind'),
      ctx = wind.getContext('2d');
    const map = new Map(places().map((p) => [p.name, p]));
    const marks = places().map((p) => {
      const b = document.createElement('button');
      b.dataset.pin = p.name;
      b.setAttribute('aria-label', '地图地点 ' + p.name);
      b.title = p.name;
      b.innerHTML = '<i></i><span>' + p.name + '</span>';
      layer.append(b);
      return { p, b, label: b.lastChild, rank: A.cities.indexOf(p.name) };
    });
    const lands = A.landmarks.map(([name, x, y, r]) => {
      const el = document.createElement('em');
      el.textContent = name;
      layer.append(el);
      return { el, x, y, r };
    });
    const svg = one('.ys-lines');
    let view,
      torches = [],
      flags = [],
      lastFrame = -100,
      effects = [],
      clock = 0;
    // Several layers of soft translucent ink, made once, drift along the ridgelines.
    const veil = document.createElement('canvas');
    veil.width = 640;
    veil.height = 200;
    const brush = veil.getContext('2d');
    for (let i = 0; i < 260; i++) {
      const x = rnd(i) * 520 + 60,
        y = 102 + Math.sin(x * 0.017) * 13 + (rnd(i + 47) - 0.5) * 67;
      const r = 9 + rnd(i + 196) * 46;
      const g = brush.createRadialGradient(x, y, 0, x, y, r);
      g.addColorStop(0, 'rgba(253,240,199,' + 0.085 * Math.sin(((x - 60) / 520) * Math.PI) + ')');
      g.addColorStop(1, 'rgba(232,229,208,0)');
      brush.fillStyle = g;
      brush.fillRect(x - r, y - r, 2 * r, 2 * r);
    }
    const coords = (n) => view.at(map.get(n).coordinates);
    function rnd(i) {
      return Math.abs(Math.sin(128.112 * i + 12.94) * 579.263) % 1;
    }
    function draw(t) {
      view = t;
      torches = [];
      flags = [];
      effects = t.detail?.effects || [];
      const { w, h, mobile, inset, at } = t;
      const ratio = Math.min(devicePixelRatio || 1, 1.5);
      if (wind.width !== Math.round(w * ratio) || wind.height !== Math.round(h * ratio)) {
        wind.width = Math.round(w * ratio);
        wind.height = Math.round(h * ratio);
        ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
      }
      const boxes = [],
        points = [],
        paths = [],
        links = [],
        group = trails();
      const eventPlaces = s.kind === 'event' ? current()?.places || [] : [];
      const base3 = t.detail?.base;
      const staged = base3?.[3] ? t.project(...base3.slice(0, 3)) : null;
      const radius = staged ? staged[2] * base3[3] : 0;
      const tours = new Map();
      const close = (a, b, pad = 2) =>
        a[0] < b[2] + pad && a[2] > b[0] - pad && a[1] < b[3] + pad && a[3] > b[1] - pad;
      const inside = (x, y, padding = 12) =>
        x > inset + padding && y > padding && x < w - padding && y < h - padding;
      const valid = (box) =>
        inside(box[0], box[1], 4) && inside(box[2], box[3], 4) && !boxes.some((b) => close(box, b, 4));
      boxes.push([w - (mobile ? 62 : 96), 0, w, h * 0.88]);
      if (staged)
        boxes.push([
          staged[0] - radius * 9,
          staged[1] - radius * 5,
          staged[0] + radius * 9,
          staged[1] + radius * 3,
        ]);
      if (s.power) boxes.push([inset, h - 58, w, h]);
      function curve(a, b, bend, cls) {
        const dx = b[0] - a[0],
          dy = b[1] - a[1];
        if (Math.hypot(dx, dy) < 8) return;
        const x = (a[0] + b[0]) / 2 + dy * bend,
          y = (a[1] + b[1]) / 2 - dx * bend;
        const d = `M${a[0]},${a[1]}Q${x},${y} ${b[0]},${b[1]}`;
        paths.push(`<path class="shadow ${cls}" d="${d}"/><path class="line ${cls}" d="${d}"/>`);
      }
      if (s.kind === 'trail')
        group.forEach((t, i) => {
          let last = null;
          available(t).forEach((r, j) => {
            if (!r.place) {
              last = null;
              return;
            }
            const xy = coords(r.place);
            if (last)
              curve(
                last.xy,
                xy,
                i ? -0.24 : 0.14,
                (i ? 'second' : 'first') +
                  (s.who === t.id && s.stop === j && r.year === s.year ? ' progress' : '') +
                  (r.layer === 'novel' || last.r.layer === 'novel' ? ' novel' : '') +
                  (r.year > s.year ? ' future' : ''),
              );
            last = { r, xy };
            const mark = tours.get(r.place) || { badges: [], past: false };
            mark.badges.push(t.name + '第' + (j + 1) + '站' + (r.layer === 'novel' ? '（演义）' : ''));
            mark.past ||= r.year <= s.year;
            tours.set(r.place, mark);
          });
        });
      const route = s.kind === 'event' && t.scene?.route;
      if (route) curve(coords(route[0]), coords(route[1]), 0.16, 'travel');
      if (eventPlaces.length > 1 && s.place)
        for (const n of eventPlaces) {
          if (n !== s.place && !(route?.includes(n) && route.includes(s.place)))
            curve(coords(s.place), coords(n), 0.16, 'related');
        }
      for (const mark of marks) {
        const { b, p, rank } = mark,
          n = p.name;
        b.classList.remove('selected');
        const [x, y, scale] = coords(n),
          active = n === s.place,
          linked = eventPlaces.includes(n) && !active;
        const tour = tours.get(n),
          major = rank >= 0 && rank < (t.zoom < 0.86 ? 10 : t.zoom < 1.2 ? 17 : 30);
        const show =
          active ||
          linked ||
          tour ||
          major ||
          s.power ||
          t.zoom > 1.22 ||
          root.classList.contains('ys-overview');
        if (!show || !inside(x, y, active ? 0 : 8)) {
          b.hidden = true;
          continue;
        }
        const model = t.buildings && rank >= 0 && rank < t.cityCount,
          size = model ? t.sites[rank].size * scale : 0;
        const priority = active ? 1000 : linked ? 950 : tour ? 800 : major ? 500 - rank : 20;
        points.push({ x, y, scale, b, n, priority, size, active, linked, tour, major, model, mark });
      }
      for (const { x, y, scale, b, n, size, active, linked, tour, major, model, mark } of points.sort(
        (a, b) => b.priority - a.priority,
      )) {
        const dot = [x - 7, y - 6, x + 7, y + 6];
        if (!active && !linked && boxes.some((r) => close(dot, r, 1))) {
          b.hidden = true;
          continue;
        }
        b.hidden = false;
        b.style.transform = `translate3d(${(x - 9).toFixed(1)}px,${(y - 9).toFixed(1)}px,0)`;
        const c = control(n),
          force = H.factions[c?.faction || 'unknown'];
        b.style.setProperty(
          '--pin-color',
          s.power ? A.factions[force.tone] : active ? '#dc4c22' : linked ? '#ffbe4a' : '#7d3119',
        );
        b.className =
          'ys-pin' +
          (active ? ' selected' : '') +
          (linked ? ' linked' : '') +
          (tour ? ' stop' : '') +
          (tour && !tour.past ? ' future' : '') +
          (major ? ' major' : '') +
          (model ? ' model' : '') +
          (s.power ? ' powered' : '');
        const visits = tour ? ' · ' + tour.badges.join('、') : '';
        b.title =
          n + visits + (s.power ? ' · ' + force.name + ' · ' + (H.statuses[c?.status] || '证据不足') : '');
        const name = c?.nameThen || n;
        b.setAttribute('aria-label', '地图地点 ' + (name === n ? n : name + '（' + n + '）') + visits);
        const label = mark.label;
        if (label.textContent !== name) label.textContent = name;
        let wide =
          (active ? 23 : major || linked ? 16 : 13) * name.length + (active ? 39 : major || linked ? 20 : 10);
        const tall = active ? 39 : major || linked ? 27 : 22;
        const inScene =
          staged && Math.abs(staged[0] - x) < radius * 9 && Math.abs(staged[1] - y) < radius * 5;
        if (inScene && !active && !linked) {
          b.hidden = true;
          continue;
        }
        const base = active
          ? -Math.max(62, size * 1.75 + 25, inScene ? radius * 6.6 + 25 : 0)
          : model
            ? Math.max(19, size * 0.72 + 11)
            : 20;
        const shifts = [
          [0, base],
          [0, -base],
          [wide / 2 + 13, 0],
          [-wide / 2 - 13, 0],
          [0, -Math.max(35, size * 1.8 + 20)],
        ];
        if (linked || tour)
          shifts.push([wide * 0.58, 35], [-wide * 0.58, -35], [wide * 0.58, -35], [-wide * 0.58, 35]);
        const fit = shifts.find(([u, v]) =>
          valid([x + u - wide / 2, y + v - tall / 2, x + u + wide / 2, y + v + tall / 2]),
        );
        const showName = active || (s.labels && (major || linked || tour || t.zoom > 1.35));
        label.hidden = !showName || (!fit && !active);
        if (!label.hidden) {
          const [u, v] = fit || [0, base];
          label.style.transform = `translate(calc(-50% + ${u}px),calc(-50% + ${v}px))`;
          boxes.push([x + u - wide / 2, y + v - tall / 2, x + u + wide / 2, y + v + tall / 2]);
          if (active || Math.abs(v) > 29 || u) links.push(`<path d="M${x} ${y}l${u} ${v}" class="leader"/>`);
        }
        boxes.push(dot);
        if (active && !inScene && !s.near)
          torches.push([x, y, scale, n === '赤壁' && s.event === 'chibi' && s.kind === 'event']);
      }
      for (const [i, { name, size }] of t.sites.slice(0, t.cityCount).entries()) {
        if (!t.buildings || s.near) break;
        const [x, y, scale] = at(map.get(name).coordinates, size * (i < 3 ? 1.88 : 1.42));
        if (staged && Math.abs(staged[0] - x) < radius * 14 && Math.abs(staged[1] - y) < radius * 9) continue;
        if (inside(x, y) && size * scale > 13) flags.push([x, y, Math.min(2.4, (size * scale) / 26)]);
      }
      for (const { el, x, y, r } of lands) {
        const [u, v] = at([x, y]);
        const box = [u - 45, v - 21, u + 45, v + 21];
        el.hidden = !s.reliefNames || !valid(box);
        if (!el.hidden) {
          boxes.push(box);
          el.style.transform = `translate(${u}px,${v}px) translate(-50%,-50%) rotate(${r + t.heading}deg)`;
        }
      }
      svg.innerHTML = paths.join('') + links.join('');
      const line = svg.querySelector('.line.travel,.line.progress');
      if (line) {
        const node = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
        node.setAttribute('fill', '#ffde72');
        node.setAttribute('stroke', '#8b3316');
        node.setAttribute('r', '5');
        const path = line.getAttribute('d');
        if (!root.classList.contains('ys-still')) {
          const motion = document.createElementNS(node.namespaceURI, 'animateMotion');
          motion.setAttribute('path', path);
          motion.setAttribute('dur', '6s');
          motion.setAttribute('repeatCount', 'indefinite');
          node.append(motion);
        } else {
          const mid = line.getPointAtLength(line.getTotalLength() / 2);
          node.setAttribute('cx', mid.x);
          node.setAttribute('cy', mid.y);
        }
        if (s.kind === 'trail' && face(selectedStop()?.t.name)) {
          const head = document.createElementNS(node.namespaceURI, 'g');
          const ring = node.cloneNode(false);
          ring.setAttribute('r', 15);
          head.append(ring);
          const photo = document.createElementNS(node.namespaceURI, 'image');
          photo.setAttribute('href', face(selectedStop().t.name));
          photo.setAttribute('preserveAspectRatio', 'xMidYMin slice');
          photo.setAttribute('width', '28');
          photo.setAttribute('height', '28');
          photo.setAttribute('x', -14);
          photo.setAttribute('y', -14);
          photo.style.clipPath = 'circle(14px at 50% 50%)';
          photo.style.transformBox = 'fill-box';
          if (node.firstChild) {
            head.append(photo, node.firstChild);
            svg.append(head);
          } else svg.append(node);
        } else svg.append(node);
      }
      paint(performance.now());
    }
    function paint(time) {
      if (!view) return;
      const { w, h } = view,
        sec = root.classList.contains('ys-still') ? 1.2 : time / 1000;
      ctx.clearRect(0, 0, w, h);
      if (!root.classList.contains('ys-flat')) {
        ctx.save();
        ctx.globalCompositeOperation = 'screen';
        for (const [lon, lat, width, phase] of [
          [105.7, 35.7, 6, 0],
          [108.1, 35.6, 4.8, 3],
          [111.4, 36.6, 6, 4],
          [108.9, 28.5, 4.1, 2],
          [110.4, 27.8, 7.2, 1],
          [117.2, 27.3, 6, 4],
          [120, 28, 4, 3],
          [104.7, 30.9, 4.1, 2],
        ]) {
          const [x, y, k] = view.at([lon, lat], 0.37);
          const u = Math.min(width * k, 850);
          ctx.globalAlpha = 0.42 + 0.16 * Math.cos(phase + sec * 0.13);
          ctx.drawImage(
            veil,
            x - u * 0.5 + Math.sin(sec * 0.078 + phase) * u * 0.14,
            y - u * 0.1,
            u,
            u * 0.21,
          );
        }
        ctx.restore();
      }
      for (const [x, y, scale] of flags) {
        ctx.save();
        ctx.translate(x, y);
        ctx.scale(scale, scale);
        ctx.fillStyle = '#351e12';
        ctx.fillRect(-0.6, -16, 1.25, 18);
        ctx.fillStyle = '#ffe196';
        ctx.fillRect(-1, -17, 2, 2);
        ctx.beginPath();
        ctx.moveTo(0, -15);
        const d = Math.sin(sec * 3 + x * 0.06) * 2;
        ctx.bezierCurveTo(6, -17, 8, -11 + d, 16, -14 + d);
        ctx.lineTo(11, -11 + d);
        ctx.lineTo(15, -7 + d);
        ctx.bezierCurveTo(9, -5 + d, 6, -11, 0, -9);
        ctx.fillStyle = '#a12611';
        ctx.fill();
        ctx.strokeStyle = '#edaa4e';
        ctx.lineWidth = 0.6;
        ctx.stroke();
        ctx.restore();
      }
      sceneFX(ctx, view, clock, effects, rnd);
      for (const [x, y, scale, fire] of torches) {
        ctx.save();
        ctx.translate(x, y);
        const r = 32 + Math.sin(sec * 2) * 3;
        const light = ctx.createRadialGradient(0, 0, 1, 0, 0, r * 1.85);
        light.addColorStop(0, '#fffaab');
        light.addColorStop(0.36, '#ff8b1b99');
        light.addColorStop(1, '#ea420000');
        ctx.fillStyle = light;
        ctx.fillRect(-r * 2, -r * 2, 4 * r, 4 * r);
        for (let i = 0; i < 3; i++) {
          ctx.strokeStyle = ['#fff9a3', '#ffc351', '#ffefa195'][i];
          ctx.lineWidth = 1.45 - i * 0.35;
          ctx.beginPath();
          ctx.ellipse(0, 0, r * (0.76 + i * 0.18), r * (0.36 + i * 0.095), 0, 0, Math.PI * 2);
          ctx.stroke();
        }
        if (fire) {
          // Miniature masted boats mark the selected scene, not a plotted fleet route.
          for (const [u, v, k] of [
            [-33, 4, 0.82],
            [27, 9, 0.94],
            [-11, 12, 1.24],
          ]) {
            ctx.save();
            ctx.translate(u, v + Math.sin(sec * 2 + k * 8));
            ctx.scale(k, k);
            ctx.fillStyle = '#422518';
            ctx.beginPath();
            ctx.moveTo(-15, -4);
            ctx.lineTo(-10, 2);
            ctx.lineTo(9, 2);
            ctx.lineTo(16, -4);
            ctx.lineTo(1, -2);
            ctx.fill();
            ctx.fillRect(0, -25, 1, 23);
            ctx.fillStyle = '#a5230c';
            ctx.strokeStyle = '#f6b958';
            ctx.lineWidth = 0.8;
            for (let j = 0; j < 4; j++) {
              ctx.fillRect(-7 + j, -9 - j * 4, 13 - j, 4);
              ctx.strokeRect(-7 + j, -9 - j * 4, 13 - j, 4);
            }
            ctx.restore();
          }
        }
        ctx.globalCompositeOperation = 'lighter';
        for (let i = 0; i < 32; i++) {
          const p = (rnd(i) * 3 + sec * (0.3 + rnd(i + 1) * 0.6)) % 1;
          ctx.globalAlpha = (1 - p) * 0.9;
          ctx.fillStyle = '#ffc75a';
          ctx.fillRect((rnd(i + 1) - 0.5) * 66 + Math.sin(p * 5 + i) * 5, -p * 77, 1.75, 2.3);
        }
        ctx.restore();
      }
      ctx.save();
      ctx.fillStyle = '#fff4a9';
      for (let i = 0; i < 45; i++) {
        const x = (rnd(i) * w + sec * 4) % w,
          y = (rnd(i + 13) * h + sec * 1.75) % h;
        ctx.globalAlpha = 0.3 * (1 + Math.sin(i + sec));
        ctx.fillRect(x, y, 1.65, 1.6);
      }
      ctx.restore();
    }
    function tick(t) {
      if (controller.signal.aborted) return;
      if (t - lastFrame > 39 && !document.hidden && !root.classList.contains('ys-still') && !dialog.open) {
        lastFrame = t;
        const next = world.animate(t);
        if (next) {
          effects = next.detail?.effects || [];
          clock = next.elapsed;
        }
        paint(t);
      }
      anim = requestAnimationFrame(tick);
    }
    anim = requestAnimationFrame(tick);
    return draw;
  }

  const external = (href, text) =>
    `<a href="${esc(href)}" target="_blank" rel="noopener noreferrer">${esc(text)} ↗</a>`;
  const cite = (keys, reading) =>
    `<div class="ys-sources">${(keys || [])
      .map((id) => {
        const q = SANGUO_HISTORY_SOURCES[id],
          n = `《${q.work}》${q.juan} · ${q.section}`;
        if (q.work !== '三国志' || !q.volume) return external(q.url, n);
        const exact = reading?.sourceId === id;
        const target = exact
          ? `?s=${reading.section}&p=${reading.page}` +
            (reading.quote ? '&find=' + encodeURIComponent(reading.quote) : '')
          : q.readerSection
            ? '?s=' + q.readerSection + '&p=1'
            : '';
        return `<a href="#/history/${q.volume}${target}">${esc(n)} · ${exact ? '定位原文' : q.readerSection ? '读本篇' : '读全卷'} →</a>`;
      })
      .join('')}</div>`;
  const novelLink = (q) =>
    q
      ? `<p>${esc(q.note || '')}</p><div class="ys-chips">${q.chapters.map((c) => `<a href="#/story/chapter-${c}">第 ${c} 回</a>`).join('')}</div>`
      : '';
  const groupBtn = (p) => `<button data-locate="${p}">${ico('location')}${p}</button>`;
  const eventList = (list) =>
    list
      .map(
        (e) =>
          `<button class="ys-result" data-event="${e.id}" aria-pressed="${e.id === s.event}"><time>${e.year} 年</time><b>${e.title}</b><small>${e.when || ''}</small>${ico('next')}</button>`,
      )
      .join('');
  const sub = (text) => `<h3>${text}</h3>`;
  function show(title, html, cls = '') {
    pause();
    if (!dialog.open) watchNav = document.activeElement;
    dialog.className = 'ys-dialog ' + cls;
    one('#ys-dtitle').textContent = title;
    const body = one('.ys-body');
    body.innerHTML = html;
    body.scrollTop = 0;
    if (!dialog.open) dialog.showModal();
    const input = body.querySelector('[data-query]');
    if (input) input.focus();
    else action('close').focus({ preventScroll: true });
  }
  function close() {
    if (dialog.open) dialog.close();
  }
  function chronology() {
    const sections = periods.map((p) => {
      const rows = events.filter((e) => inPeriod(e.year, p));
      return `<section class="ys-era-list">
        <h3><button data-year-to="${p.start}" aria-label="前往${esc(p.name)}，${p.start}年">${esc(p.label)} ${ico('next')}</button></h3>
        ${rows.length ? eventList(rows) : '<p>这一时期尚未收录大事。</p>'}
      </section>`;
    });
    show(
      '大事年表',
      `<p>${first}—${last} 年　·　${periods.length} 个时期　·　${events.length} 件大事</p>${sections.join('')}<p>${esc(T.convention)}</p>`,
    );
    const body = one('.ys-body');
    const target =
      body.querySelector('[aria-pressed="true"]') ||
      body.querySelector(`[data-year-to="${periodFor(s.year).start}"]`);
    body.scrollTop = Math.max(0, target.getBoundingClientRect().top - body.getBoundingClientRect().top - 105);
  }
  function eventDetail() {
    const e = current();
    if (!e) return;
    const extra = I.paintings[I.scenes[e.id]?.secondary];
    show(
      e.title,
      `<div class="ys-picture">${img(scene(e), '主题插画')}<small>艺术想象</small></div>
      <div class="ys-meta">${e.year} 年　${e.era || era(e.year)}　${e.localEra || ''}　${e.when || ''}</div>
      ${sub('正史 · 事件梗概')}<p>${esc(e.summary)}</p>
      ${extra ? `<div class="ys-picture">${img(extra, '成都出降主题插画')}<small>艺术想象</small></div>` : ''}
      ${e.site ? `<p>${esc(e.site)}</p>` : ''}
      <div class="ys-chips">${e.places.map(groupBtn).join('')}</div>
      ${cite(e.sources, e.reading)}<small>${esc(T.reviewStatus)}</small>
      ${sub('相关人物')}<div class="ys-row">${e.people.map(personBtn).join('')}</div>
      ${e.novel ? sub('《三国演义》对读') + novelLink(e.novel) : ''}
      ${e.id === 'chibi' ? '<a class="ys-read" href="#/story/chibi">从不同人物看赤壁 →</a>' : ''}
      ${byYear(e.year).length > 1 ? sub('同年大事') + eventList(byYear(e.year).filter((q) => q !== e)) : ''}`,
    );
  }
  // Unlike data-stop, this identifier refers to a source record independent of the novel overlay.
  const visitKey = ({ t, p }) => t.id + ':' + t.stops.indexOf(p);
  const visitButton = (r) => {
    const { t, p } = r;
    return `<button class="ys-result ys-visit" data-visit="${visitKey(r)}">
      <time>${esc(dateLabel(p))}</time><b>${t.name}</b>${ico('next')}
      <span>${p.place ? '' : '地区记录，未定位 · ' + esc(p.site) + '　'}${p.status === 'inferred' ? '据史推定 · ' : ''}${esc(p.what)}</span>
    </button>`;
  };
  function placeDetail(p) {
    const history = [
      ...events.filter((e) => e.places.includes(p.name)).map((e) => ({ year: e.year, html: eventList([e]) })),
      ...visitsAt(p.name).map((r) => ({ year: r.p.year, html: visitButton(r) })),
    ].sort((a, b) => a.year - b.year);
    show(
      p.name,
      `<div class="ys-meta">今址参照　${esc(p.recordName)}　${p.coordinates.map((n, i) => n.toFixed(2) + (i ? '°N' : '°E')).join(' ')}</div>
      <p>${esc(p.note)}</p><div class="ys-sources">${p.sources.map((x) => external(x.url, x.title)).join('')}</div>
      ${history.length ? sub('历年大事与足迹') + '<small>点选大事或人物足迹可前往对应年份。同年记录不一定发生在同一天。</small>' + history.map((r) => r.html).join('') : ''}
      ${sub('年末归属 · 史籍依据')}<small>${esc(H.convention)} ${esc(H.reviewStatus)}</small>
      ${H.snapshots
        .map((q) => {
          const c = control(p.name, q);
          return `<article><button class="ys-result" data-power="${q.year}"><time>${q.year} 年</time><b>${H.factions[c?.faction || 'unknown'].name} ${c?.nameThen || ''}</b><small>${c ? H.statuses[c.status] : '证据不足'}</small>${ico('layers')}</button>
        ${c?.note ? '<p>' + esc(c.note) + '</p>' : ''}${c ? cite(c.sources || q.sources) : ''}</article>`;
        })
        .join('')}
      ${sub('《三国演义》地名索引 · ' + p.mentions.length + ' 回')}<small>仅表示文字提及，同名词可能误匹配。回目顺序与历史年份分开。</small>
      ${p.mentions.length ? `<input type="search" class="ys-filter" aria-label="检索提及回目" placeholder="查回次、标题或摘句" data-filter-mentions>${p.mentions.map((m) => `<a class="ys-mention" href="#/story/chapter-${m.chapter}?section=${m.section}"><strong>第 ${m.chapter} 回 · ${esc(D.chapters[m.chapter - 1].title)}</strong><p>${esc(m.excerpt)}</p></a>`).join('')}<p hidden class="ys-empty">没有匹配的回目。</p>` : ''}`,
    );
    action('close').focus({ preventScroll: true });
  }
  function peopleCatalog(compare = false) {
    show(
      compare ? '选择对照人物' : '循着人物读山河',
      `<p>沿史料中的地点看一生，也可以挑选两个人，比较他们何时走到同一处。</p>
      <div class="ys-cast">${R.people
        .filter((t) => !compare || t.id !== s.a)
        .map(
          (t) =>
            `<button data-${compare ? 'versus' : 'trail'}="${t.id}">${img(face(t.name), t.name + '艺术形象')}<strong>${t.name}</strong><small>${t.stops.filter((r) => r.layer !== 'novel').length} 条史料</small></button>`,
        )
        .join('')}</div>`,
      'ys-large',
    );
  }
  function personDetail(name, atPlace = false) {
    const p = getPerson(name),
      t = getTrail(name);
    const local = atPlace && t ? visitsAt(s.place, [t]) : [],
      nearest = nearestVisit(local);
    const rows = events.filter((e) => e.people.includes(name));
    const list = nearest ? [] : t?.stops.filter((r) => r.year === s.year && r.layer !== 'novel') || [];
    show(
      name,
      `<div class="ys-profile">${face(name) ? img(face(name), name + '艺术形象') : ''}<div><strong>${t?.life || (p?.zi && '字 ' + esc(p.zi)) || name}</strong><p>${esc(p?.intro || '')}</p>
      ${p ? `<a href="#/person/${p.id}">查看人物档案 →</a>` : ''}
      ${t ? `<button class="ys-read" data-trail="${t.id}" ${nearest ? 'data-visit="' + visitKey(nearest) + '"' : ''}>追随足迹${nearest ? `<time>${esc(dateLabel(nearest.p))}</time>` : ''} ${ico('next')}</button>` : ''}</div></div>
      ${local.length ? sub(esc(s.place) + ' · 历年足迹') + local.map(visitButton).join('') : ''}
      ${list.length ? sub(s.year + ' 年 · 史料足迹') + list.map((r) => `<article><strong>${esc(r.yearNote || '')} ${esc(r.place || r.site)} ${r.status === 'inferred' ? '· 推定' : ''}${r.place ? '' : ' · 地区记录，未定位'}</strong><p>${esc(r.what)}</p>${cite(r.sources, r.reading)}<small>${esc(r.sourceNote || '')}</small></article>`).join('') : ''}
      ${rows.length ? sub('人物与大事') + eventList(rows) : ''}`,
    );
  }
  function evidence() {
    const [a, b] = trails(),
      rows = stops(),
      rec = selectedStop();
    const common = b
      ? [
          ...new Set(
            a.stops
              .filter(
                (r) =>
                  r.place &&
                  r.layer !== 'novel' &&
                  b.stops.some((p) => p.place === r.place && p.layer !== 'novel'),
              )
              .map((r) => r.place),
          ),
        ]
      : [];
    const visits = (n) =>
      rows
        .filter((r) => r.p.place === n && r.p.layer !== 'novel')
        .map(
          ({ t, j, p }) =>
            `<button data-stop="${t.id}:${j}" aria-pressed="${rec?.p === p}">${t.name} · ${esc(dateLabel(p))}${p.status === 'inferred' ? '（推定）' : ''}</button>`,
        )
        .join('');
    const article = ({
      t,
      p,
      j,
    }) => `<article><button class="ys-result" data-stop="${t.id}:${j}" aria-pressed="${rec?.p === p}"><time>${esc(dateLabel(p))}</time><b>${t.name} · ${esc(p.place || p.site)}</b><small>${p.layer === 'novel' ? '演义' : p.status === 'inferred' ? '据史推定' : '史料'}${p.place ? '' : ' · 未定位'}</small>${ico('next')}</button>
      <p>${esc(p.what)}</p>${cite(p.sources, p.reading)}<small>${esc([p.yearNote !== dateLabel(p) && p.yearNote, p.sourceNote].filter(Boolean).join(' · '))}</small>
      ${!p.novel ? '' : p.layer === 'novel' ? novelLink(p.novel) : '<details><summary>演义对读</summary>' + novelLink(p.novel) + '</details>'}</article>`;
    show(
      '足迹与出处',
      `<small>${esc(R.convention)}</small>
      ${rec ? sub('当前足迹 · 第 ' + (rec.j + 1) + ' 站') + article(rec) : ''}
      ${b ? sub('两人都到过的地点') + (common.length ? common.map((n) => `<article><strong>${esc(n)}</strong><div class="ys-chips">${visits(n)}</div></article>`).join('') : '<p>已收录的史料里暂无共同地点。</p>') : ''}
      ${sub('按年对读')}${rows.map(article).join('')}`,
    );
  }
  function search(query = '') {
    const key = query.replace(/\s+/g, '').replace(/^(\d+)年$/, '$1');
    // Split province and locality in address fields, e.g. 河南 / 中牟 should not match 南中.
    const address = (value) =>
      value?.replace(
        /(河南|河北|山东|山西|陕西|甘肃|湖北|湖南|江苏|江西|浙江|安徽|四川|贵州|云南|福建|广东|广西|辽宁|内蒙古|重庆)(?=[\u4e00-\u9fff])/g,
        '$1 ',
      );
    const match = (n) => n?.includes(key);
    const addressKey = address(key);
    const matchAddress = (value) => address(value)?.includes(addressKey);
    const ps = places().filter((p) => {
      const past = H.places[p.name];
      const names = Object.values(past?.control || {}).map((c) => c.nameThen);
      return (
        [p.name, ...p.aliases, ...names].some(match) ||
        matchAddress(p.recordName) ||
        matchAddress(past?.modern)
      );
    });
    const names = [...new Set([...R.people.map((t) => t.name), ...events.flatMap((e) => e.people)])].filter(
      (n) => {
        const person = getPerson(n),
          surname = n.match(/^(诸葛|司马|夏侯|公孙|太史|皇甫|毌丘|.)/u)[0];
        return [
          n,
          person?.name,
          person?.zi,
          person?.zi && surname + person.zi,
          ...(person?.aliases || []),
        ].some(match);
      },
    );
    const es = events.filter(
      (e) =>
        [String(e.year), e.title, e.summary, ...e.places].some(match) ||
        matchAddress(e.site) ||
        e.people.some((n) => names.includes(n)),
    );
    const regions = key
      ? R.people.flatMap((t) =>
          t.stops
            .filter((p) => !p.place && p.layer !== 'novel' && matchAddress(p.site))
            .map((p) => ({ t, p })),
        )
      : [];
    const isYear = Number.isInteger(+key) && +key >= first && +key <= last;
    one('.ys-hits').innerHTML =
      (isYear
        ? `<button class="ys-result" data-year-to="${+key}">前往 ${+key} 年 ${ico('next')}</button>`
        : '') +
        (ps.length
          ? sub('地点 · ' + ps.length) +
            '<div class="ys-chips">' +
            ps.map((p) => groupBtn(p.name)).join('') +
            '</div>'
          : '') +
        (names.length
          ? sub('人物 · ' + names.length) +
            '<div class="ys-chips">' +
            names.map((n) => `<button data-person="${n}">${n}</button>`).join('') +
            '</div>'
          : '') +
        (regions.length ? sub('地区足迹 · ' + regions.length) + regions.map(visitButton).join('') : '') +
        (es.length ? sub('大事 · ' + es.length) + eventList(es) : '') ||
      '<p>地图中没有匹配的记录，请换一个关键词。</p>';
  }
  function info() {
    const credit = SANGUO_CREDITS.find((q) => q.id === 'scroll-relief');
    show(
      '读图说明',
      `${sub('在山河间移动')}<p>拖动平移，滚轮或双指缩放。按住 Shift 或右键拖动，改变方向和俯角。双指转动也能旋转地图。点罗盘回到正北，点圆形准星查看全图。</p>
      <p>选择时期可前往该时期的第一年。方向键在地图上平移，在年份尺上逐年移动。空格播放或暂停，左右键切换事件，按 Esc 关闭浮层。点击年份旁的巡游选项，可在九章与全部大事间切换。</p>
      ${sub('从地点看人物')}<p>在地点卡片上调年份可对照年末归属。头像下方是此人到过这里的记录年份，点击头像可选其他年份。打开「读地点与史料」可按年代查看本站收录的大事和足迹。</p>
      ${sub('年代与史料')}<p>${esc(T.convention)} ${esc(T.reviewStatus)}。</p><p>${esc(R.convention)}</p>
      ${sub('近看史事')}<p>${esc(I.source.note)} 水纹依现代河段绘制，树木作山林意象。点「近看」进入场景，拖动或旋转可换角度，按 Esc 返回。关闭「动态效果」即可静看。</p>
      ${sub('地理与图像')}<p>${esc(A.artSource.note)} 只给有依据的年份和地点标注归属，未画政权疆界。金色虚线表示同一事件关联，不能据此推断行军方向。地点坐标取自 Wikidata 的现代位置记录。</p>
      <p>${esc(credit.description)}</p><div class="ys-sources">${credit.links.map((x) => external(x.url, x.label)).join('')}<a href="assets/fonts/ma-shan-zheng-OFL.txt" target="_blank" rel="noopener">字体许可 ↗</a><a href="#/about">全站来源与阅读说明 →</a></div>`,
    );
  }

  function layers() {
    const panel = one('.ys-floating');
    panel.hidden = false;
    const flat = one('.ys-stage').dataset.renderer === '2d';
    const options = [
      ['labels', '城邑地名'],
      ['reliefNames', '山脉与水系题字'],
    ];
    if (!flat)
      options.push(
        ['buildings', '立体城楼'],
        ['rivers', '流动水系'],
        ['woods', '山林树木'],
        ['tableaux', '史事场景'],
      );
    options.push(['motion', '动态效果']);
    panel.innerHTML = `<header>地图图层 ${btn('dismiss', '收起图层', 'close')}</header>
      ${flat ? '<small>当前为平面地图。立体场景需浏览器支持 WebGL 2。</small>' : ''}
      ${options.map(([k, n]) => `<label>${n}<input type="checkbox" data-layer="${k}" ${(k === 'motion' ? !root.classList.contains('ys-still') : s[k]) ? 'checked' : ''}></label>`).join('')}
      <strong>地点归属 · 年末</strong><div>${H.snapshots.map((q) => `<button data-power="${q.year}" aria-pressed="${s.power && s.year === q.year}">${q.year}</button>`).join('')}<button data-act="power-off">关闭</button></div>
      <small>颜色只标地点。灰色表示归属待考。</small>`;
  }
  function toggleClear(on) {
    s.clear = on;
    root.classList.toggle('ys-clear', on);
    if (!on) root.classList.remove('ys-overview');
    one('.ys-panel').inert = on;
    one('.ys-resume').hidden = !on;
    styleScene();
    world.redraw();
  }
  function chooseEvent(e, year = e?.year) {
    toggleClear(false);
    Object.assign(s, {
      year,
      event: e?.id,
      returnEvent: null,
      kind: 'event',
      place: anchor(e),
      a: null,
      b: null,
      stop: -1,
      who: '',
      novel: false,
    });
    render();
  }
  function chooseYear(year) {
    if (s.kind === 'place') {
      placeYear(year);
      return;
    }
    if (!s.a) {
      chooseEvent(bestEvent(year), year);
      return;
    }
    toggleClear(false);
    track(year, selectedStop()?.p);
    render();
  }
  function choosePlace(n) {
    if (!getPlace(n)) return;
    toggleClear(false);
    if (s.kind === 'trail') {
      const rows = stops().filter((r) => r.p.place === n);
      if (rows.length) {
        const i = rows.findIndex((r) => r.t.id === s.who && r.j === s.stop);
        chooseStop(
          i >= 0 ? rows[(i + 1) % rows.length] : rows.findLast((r) => r.p.year <= s.year) || rows[0],
        );
        return;
      }
    }
    if (s.kind === 'place' && s.place === n) {
      placeDetail(getPlace(n));
      return;
    }
    if (s.kind === 'event' && !s.a) s.returnEvent = current();
    inspectPlace(n);
    render();
  }
  function chooseStop(r) {
    if (!r) return;
    toggleClear(false);
    track(r.p.year, r.p, r.t.id);
    render();
  }
  function chooseTrail(id, versus = false) {
    if (versus) {
      const prev = selectedStop()?.p;
      s.b = id;
      if (!trails().some((t) => t.stops.some((p) => p.layer === 'novel'))) s.novel = false;
      track(s.year, prev);
      render();
      return;
    }
    s.a = id;
    s.b = null;
    s.novel = false;
    s.returnEvent = null;
    const rows = stops().filter((r) => r.t.id === s.a);
    chooseStop(
      rows.findLast((r) => r.p.place === s.place && r.p.year === s.year) ||
        rows.findLast((r) => r.p.year <= s.year) ||
        rows[0],
    );
  }
  function sequence() {
    if (s.kind === 'trail') {
      const list = stops(),
        i = list.findIndex((r) => r.t.id === s.who && r.j === s.stop);
      return { list, i, next: chooseStop, year: (r) => r.p.year };
    }
    const list = s.picked ? picks : events;
    return {
      list,
      i: s.kind === 'event' ? list.indexOf(current()) : -1,
      next: chooseEvent,
      year: (r) => r.year,
    };
  }
  function step(dir, wrap = true) {
    const { list, i, next, year } = sequence();
    let idx =
      i === -1
        ? dir === 1
          ? list.findIndex((r) => year(r) > s.year)
          : list.findLastIndex((r) => year(r) < s.year)
        : i + dir;
    if (idx < 0 || idx >= list.length) {
      if (!wrap) {
        pause();
        return;
      }
      idx = dir === 1 ? 0 : list.length - 1;
    }
    next(list[idx]);
    chime();
  }
  function updatePlay() {
    const b = action('play'),
      tr = s.kind === 'trail' ? '足迹' : s.picked ? '九章精选' : '全部大事';
    b.innerHTML = ico(s.playing ? 'pause' : 'play');
    b.title = s.playing ? '暂停' : '播放' + tr;
    b.setAttribute('aria-label', b.title);
    b.setAttribute('aria-pressed', s.playing);
    for (const [act, label] of [
      ['prev', '上一'],
      ['skip', '下一'],
    ]) {
      const button = action(act);
      button.title = label + (s.kind === 'trail' ? '站' : '件大事');
      button.setAttribute('aria-label', button.title);
    }
    action('plan').textContent = s.kind === 'trail' ? '足迹巡游' : s.picked ? '九章巡游' : '全部大事';
    action('plan').title =
      s.kind === 'trail' ? '查看巡游站点' : s.picked ? '切换至全部大事' : '切换至九章巡游';
    action('speed').textContent = rate + '×';
    root.classList.toggle('is-playing', s.playing);
    root.style.setProperty('--ys-duration', seconds() + 's');
  }
  const seconds = () => (s.kind === 'trail' ? 4 : 6) / rate;
  function schedule() {
    clearTimeout(timer);
    if (!s.playing) return;
    timer = setTimeout(() => {
      step(1, false);
      if (s.playing) schedule();
    }, seconds() * 1000);
  }
  function pause() {
    clearTimeout(timer);
    if (s?.playing) {
      s.playing = false;
      updatePlay();
    }
  }
  function play() {
    if (s.playing) {
      pause();
      return;
    }
    const { list, i, next } = sequence();
    s.playing = true;
    if (i < 0 || i === list.length - 1) next(list[0]);
    else step(1);
    updatePlay();
    schedule();
  }
  // Plucked pentatonic tones, only after a user gesture.
  function chime() {
    if (!ambient) return;
    const ac = ambient;
    [0, 1, 2].forEach((i) => {
      const hz = [146.83, 196, 220, 293.66, 329.63][(s.year + i * 2) % 5],
        now = ac.currentTime + i * 0.42;
      for (let h = 1; h <= 4; h++) {
        const osc = ac.createOscillator(),
          gain = ac.createGain();
        osc.frequency.value = hz * h;
        osc.connect(gain);
        gain.connect(ac.destination);
        gain.gain.setValueAtTime(0.0001, now);
        gain.gain.exponentialRampToValueAtTime(0.052 / (h * h), now + 0.018);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + 3.1 / h);
        osc.start(now);
        osc.stop(now + 3.3);
      }
    });
  }
  function silence() {
    if (ambient) ambient.close().catch(() => {});
    ambient = null;
    if (!root) return;
    const b = action('sound');
    b.innerHTML = ico('mute');
    b.title = '开启琴音';
    b.setAttribute('aria-label', b.title);
  }
  function sound() {
    if (ambient) {
      silence();
      return;
    }
    try {
      ambient = new (window.AudioContext || window.webkitAudioContext)();
      ambient.resume().catch(silence);
      const b = action('sound');
      b.innerHTML = ico('sound');
      b.title = '关闭琴音';
      b.setAttribute('aria-label', b.title);
      chime();
    } catch {
      silence();
      action('sound').disabled = true;
    }
  }
  function changeLayer(k, on) {
    if (k === 'novel') {
      const record = selectedStop()?.p;
      s.novel = on;
      track(s.year, record);
      render();
      one('[data-layer="novel"]').focus({ preventScroll: true });
      return;
    }
    if (k === 'motion') {
      root.classList.toggle('ys-still', !on);
      if (on) one('.ys-mount').classList.add('opened');
      styleScene();
    } else s[k] = on;
    if (k === 'buildings') world.showTowns(on);
    if (['woods', 'rivers', 'tableaux'].includes(k)) {
      const near = s.near;
      styleScene();
      if (near !== s.near) recenter();
      sync();
    }
    world.redraw();
  }
  function setPower(y) {
    s.power = true;
    chooseYear(y);
  }
  function handle(ev) {
    const b = ev.target.closest('button');
    if (!ev.target.closest('.ys-floating,[data-act="layers"]')) one('.ys-floating').hidden = true;
    if (!b) return;
    const d = b.dataset,
      k = d.act;
    if (!['play', 'speed', 'full', 'sound', 'clear', 'resume', 'close'].includes(k)) pause();
    if (!d.visit && (d.event || d.locate || d.trail || d.versus || d.stop || d.power || d.yearTo)) close();
    if (d.event) {
      chooseEvent(events.find((e) => e.id === d.event));
      chime();
      return;
    }
    if (d.locate || d.pin) {
      choosePlace(d.locate || d.pin);
      return;
    }
    if (d.person) {
      personDetail(d.person, d.atPlace !== undefined);
      return;
    }
    if (d.visit) {
      const [id, n] = d.visit.split(':'),
        t = getTrail(id),
        p = t?.stops[Number(n)];
      if (!p || p.layer === 'novel' || (p.place && p.place !== s.place)) return;
      close();
      if (!trails().includes(t)) Object.assign(s, { a: id, b: null, novel: false, returnEvent: null });
      chooseStop({ t, p });
      return;
    }
    if (d.trail || d.versus) {
      chooseTrail(d.trail || d.versus, !!d.versus);
      return;
    }
    if (d.stop) {
      const [id, n] = d.stop.split(':');
      chooseStop(stops().find((r) => r.t.id === id && r.j === Number(n)));
      return;
    }
    if (d.power) {
      one('.ys-floating').hidden = true;
      setPower(Number(d.power));
      return;
    }
    if (d.yearTo) {
      chooseYear(Number(d.yearTo));
      return;
    }
    switch (k) {
      case 'scene':
        cinematic();
        break;
      case 'freeze':
        changeLayer('motion', root.classList.contains('ys-still'));
        break;
      case 'map':
        s.near = false;
        chooseEvent(current() || bestEvent(s.year), s.year);
        break;
      case 'men':
        peopleCatalog();
        break;
      case 'time':
        chronology();
        break;
      case 'same': {
        const ys = byYear(s.year);
        chooseEvent(ys[(ys.indexOf(current()) + 1) % ys.length]);
        break;
      }
      case 'more-visits':
      case 'place':
        placeDetail(getPlace(s.place));
        break;
      case 'station-place':
        inspectPlace(s.place);
        render();
        break;
      case 'detail':
        eventDetail();
        break;
      case 'return':
        if (s.a) {
          track(s.year, selectedStop()?.p);
          render();
        } else if (s.returnEvent) chooseEvent(s.returnEvent);
        else chooseEvent(current() || bestEvent(s.year), s.year);
        break;
      case 'compare':
        if (s.b) chooseTrail(null, true);
        else peopleCatalog(true);
        break;
      case 'evidence':
        evidence();
        break;
      case 'search':
        show(
          '搜寻山河与人物',
          '<input type="search" maxlength="80" class="ys-filter" data-query aria-label="搜索" placeholder="输入地名、人物、年份或事件"><div class="ys-hits"></div>',
        );
        search();
        break;
      case 'info':
      case 'info-map':
        info();
        break;
      case 'sound':
        sound();
        break;
      case 'close':
        close();
        break;
      case 'resume':
      case 'clear':
        toggleClear(!s.clear);
        if (!s.clear) recenter();
        break;
      case 'all':
        if (root.classList.contains('ys-overview')) {
          toggleClear(false);
          recenter();
        } else {
          toggleClear(true);
          root.classList.add('ys-overview');
          styleScene();
          sync();
          world.overview();
        }
        break;
      case 'layers':
        if (one('.ys-floating').hidden) layers();
        else one('.ys-floating').hidden = true;
        break;
      case 'dismiss':
        one('.ys-floating').hidden = true;
        action('layers').focus({ preventScroll: true });
        break;
      case 'power-off':
        s.power = false;
        one('.ys-floating').hidden = true;
        render(false);
        break;
      case 'play':
        play();
        break;
      case 'prev':
      case 'skip':
        step(k === 'prev' ? -1 : 1);
        break;
      case 'speed':
        rate = rate === 1 ? 1.5 : rate === 1.5 ? 2 : rate === 2 ? 0.5 : 1;
        updatePlay();
        schedule();
        break;
      case 'plan':
        if (s.kind === 'trail') {
          evidence();
          break;
        }
        s.picked = !s.picked;
        sync();
        updatePlay();
        break;
      case 'full':
        if (document.fullscreenElement) document.exitFullscreen();
        else
          root.requestFullscreen().catch(() => {
            b.title = '此浏览器不支持全屏';
            b.disabled = true;
          });
        break;
      default:
        if (k === 'tilt' && s.near) cinematic();
        world.action(k);
    }
  }
  function mount() {
    root = document.querySelector('.ys');
    dialog = one('dialog');
    init();
    loaded = false;
    document.body.classList.add('ys-open');
    controller = new AbortController();
    const { signal } = controller;
    const modeMedia = matchMedia('(prefers-reduced-motion: reduce)');
    root.classList.toggle('ys-still', modeMedia.matches);
    one('.ys-mount').addEventListener('animationend', () => one('.ys-mount').classList.add('opened'), {
      signal,
      once: true,
    });
    one('.ys-back').href = '#/map';
    if (!document.fullscreenEnabled) action('full').hidden = true;
    document.addEventListener(
      'fullscreenchange',
      () => {
        action('full').innerHTML = ico(document.fullscreenElement ? 'exit' : 'full');
        action('full').title = document.fullscreenElement ? '退出全屏' : '全屏浏览';
        action('full').setAttribute('aria-label', action('full').title);
      },
      { signal },
    );
    root.addEventListener('click', handle, { signal });
    one('#ys-period').addEventListener('pointerdown', pause, { signal });
    root.addEventListener(
      'input',
      (e) => {
        const el = e.target;
        if (el.id === 'ys-range' || el.id === 'ys-period') {
          pause();
          chooseYear(+el.value);
        }
        if (el.dataset.layer) {
          pause();
          changeLayer(el.dataset.layer, el.checked);
        }
        if (el.hasAttribute('data-query')) search(el.value);
        if (el.hasAttribute('data-filter-mentions')) {
          let count = 0;
          for (const a of many('.ys-mention')) {
            a.hidden = !a.textContent.includes(el.value.trim());
            if (!a.hidden) count++;
          }
          one('.ys-empty').hidden = count > 0;
        }
      },
      { signal },
    );
    dialog.addEventListener(
      'click',
      (e) => {
        if (e.target === dialog) close();
      },
      { signal },
    );
    // Native dialogs restore focus synchronously. Only fill in a lost target,
    // since by the queued close event the reader may already be using the ruler.
    dialog.addEventListener(
      'close',
      () => {
        if (!dialog.open && document.activeElement === document.body && watchNav?.isConnected)
          watchNav.focus({ preventScroll: true });
      },
      { signal },
    );
    document.addEventListener(
      'keydown',
      (e) => {
        if (
          dialog.open ||
          e.defaultPrevented ||
          e.ctrlKey ||
          e.metaKey ||
          e.altKey ||
          e.target.matches('input,select,textarea')
        )
          return;
        if (e.key === 'Escape') {
          one('.ys-floating').hidden = true;
          if (s.clear) {
            toggleClear(false);
            recenter();
          } else if (s.near) cinematic();
        }
        if (e.key === ' ' && !e.target.closest('button,a')) {
          e.preventDefault();
          play();
        }
        if (['ArrowLeft', 'ArrowRight'].includes(e.key)) {
          e.preventDefault();
          pause();
          step(e.key === 'ArrowLeft' ? -1 : 1);
        }
        if (e.key === '+' || e.key === '-') {
          pause();
          world.action(e.key === '+' ? 'in' : 'out');
        }
      },
      { signal },
    );
    function hide() {
      pause();
      silence();
    }
    document.addEventListener(
      'visibilitychange',
      () => {
        if (document.hidden) hide();
      },
      { signal },
    );
    window.addEventListener('pagehide', hide, { signal });
    world = SANGUO_WORLD.create(one('.ys-stage'), {
      signal,
      onDraw: layout(),
      onTakeover: pause,
      onReady: () => {
        const opening = !loaded;
        loaded = true;
        styleScene();
        if (!one('.ys-floating').hidden) layers();
        // Terrain loading can finish after a new URL is entered but before hashchange.
        if (location.hash === s.link) sync();
        if (opening) recenter(true);
      },
    });
    render(false);
  }
  function stop() {
    if (!root) return;
    pause();
    silence();
    controller.abort();
    cancelAnimationFrame(anim);
    document.body.classList.remove('ys-open');
    root = dialog = world = watchNav = controller = s = null;
    loaded = false;
  }
  return { page, mount, stop };
})();
