/* Question-led reading. Content and citations live in data/topics.js. */
window.SANGUO_TOPICS_UI = (() => {
  const esc = (s) =>
    String(s ?? '').replace(
      /[&<>"']/g,
      (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c],
    );
  const data = () => window.SANGUO_TOPICS;
  const byId = (id) => data().topics.find((t) => t.id === id);
  const person = (id) => window.SANGUO_PEOPLE.people.find((p) => p.id === id);
  const name = (id) => person(id)?.displayName || person(id)?.name || id;
  const category = (id) => data().categories.find((c) => c.id === id)?.label || '';
  const query = () => new URLSearchParams(location.hash.split('?')[1] || '');
  const kinds = {
    history: '史料概述',
    novel: '小说描写',
    interpretation: '本站解读',
    disputed: '分歧与限度',
  };
  const image = (t) =>
    t.image.scene
      ? window.SANGUO_VISUALS.scenes[t.image.scene]
      : window.SANGUO_VISUALS.chapter(t.image.chapter);
  function resolveTopic(t) {
    if (!t?.perspectives?.scenes) return t;
    const series = t.perspectives,
      scene =
        series.scenes.find((s) => s.id === query().get('scene')) ||
        series.scenes.find((s) => s.id === series.defaultScene);
    return {
      ...t,
      _series: series,
      perspectives: scene,
      closeReading: scene.closeReading,
      chronology: scene.chronology,
      evidence: scene.evidence,
      people: scene.people,
      places: scene.places,
      reading: scene.reading,
    };
  }
  function momentUrl(t, scene, actor, section = 'voices') {
    const q = new URLSearchParams({ scene: scene.id, section });
    if (scene.voices.some((v) => v.personId === actor)) q.set('a', actor);
    if (['0', '1'].includes(query().get('compare'))) q.set('compare', query().get('compare'));
    return '#/topic/' + t.id + '?' + q;
  }
  function moments(t) {
    if (!t._series) return '';
    return `<section class="topic-moments" id="topic-moments" tabindex="-1"><div class="moment-heading"><div><span class="eyebrow">沿着年代，进入不同处境</span><h2>先选一个时刻</h2></div><p>${t._series.scenes.length}个时刻 · ${t._series.scenes.reduce((sum, s) => sum + s.voices.length, 0)}组人物视角</p></div><nav class="moment-grid" aria-label="选择历史时刻">${t._series.scenes.map((scene) => `<a href="${esc(momentUrl(t, scene, query().get('a')))}" data-moment="${scene.id}" ${scene.id === t.perspectives.id ? 'aria-current="true"' : ''}><span class="moment-year">${scene.cutoff}<small>年</small></span><h3>${esc(scene.title)}</h3><p>${esc(scene.question)}</p><small>${scene.voices.map((v) => esc(name(v.personId))).join(' · ')}</small></a>`).join('')}</nav></section>`;
  }
  function citations(ids = [], chapters = []) {
    const sources = { ...window.SANGUO_HISTORY_SOURCES, ...data().sources };
    return (
      [...new Set(ids)]
        .map((id) => {
          const s = sources[id];
          return s
            ? `<a href="${esc(s.url)}" target="_blank" rel="noopener">《${esc(s.work)}》${esc(s.juan || '')}·${esc(s.section)}${s.type === 'annotation' ? '（裴注）' : s.type === 'chronicle' ? '（编年史）' : ''} ↗</a>`
            : '';
        })
        .join('；') +
      chapters.map((n) => ` <a href="#/story/chapter-${n}">《三国演义》第${n}回 →</a>`).join('')
    );
  }
  function evidenceNote(ids, chapters) {
    const body = citations(ids, chapters);
    return body
      ? `<details class="topic-citations"><summary>查看依据与原文</summary><p>${body}</p></details>`
      : '';
  }
  const topicUrl = (id, section = '') =>
    `#/topic/${id}${section ? '?section=' + encodeURIComponent(section) : ''}`;
  function outbound(path, t, section) {
    const [base, search = ''] = path.split('?');
    const q = new URLSearchParams(search),
      back = query();
    back.set('section', section);
    q.set('back', `/topic/${t.id}?${back}`);
    return '#' + base + '?' + q;
  }
  function closeReading(t) {
    const reading = t.closeReading;
    const sources = { ...window.SANGUO_HISTORY_SOURCES, ...data().sources };
    const passages = reading.passages
      .map((item) => {
        const src = sources[item.sourceId],
          annotation = src.type === 'annotation';
        const params = new URLSearchParams({ s: item.section, p: item.page, find: item.quote });
        const href = outbound('/history/' + src.volume + '?' + params, t, 'passages');
        return `<figure>
        <figcaption><span>${annotation ? '裴注' : '正文'}</span>${esc(src.juan)} · ${esc(src.section.replace(/^[魏蜀吴]书·/, ''))}</figcaption>
        <blockquote>“${esc(item.quote)}”</blockquote>
        <p>${esc(item.note)}</p>
        <a class="text-link" href="${esc(href)}" aria-label="在《三国志》${esc(src.juan)}中查看「${esc(item.quote)}」">查看${annotation ? '注文' : '原文'}上下文 →</a>
      </figure>`;
      })
      .join('');
    return `<section class="topic-section topic-passages" id="topic-passages" tabindex="-1">
      <div class="topic-section-title"><span>${t.perspectives ? t.perspectives.cutoff + '年 · ' : ''}《三国志》原文对读</span><h2>${esc(reading.title)}</h2></div>
      <div class="topic-parallel">${passages}</div>
      <p><strong>对读札记</strong>${esc(reading.analysis)}</p>
    </section>`;
  }

  // Return a passage or a moment link when the match is buried in the article.
  function findQuestions(term) {
    const hit = (values) => values.some((v) => String(v).includes(term));
    const inReading = (r) => hit([r.title, r.analysis, ...r.passages.flatMap((p) => [p.quote, p.note])]);
    return data().topics.flatMap((t) => {
      const result = (href = topicUrl(t.id), excerpt = t.summary) => [{ topic: t, href, excerpt }];
      if (!term || hit([t.title, t.summary, t.kicker, ...t.intro])) return result();
      for (const scene of t.perspectives?.scenes || []) {
        if (inReading(scene.closeReading))
          return result(momentUrl(t, scene, null, 'passages'), scene.closeReading.title);
        if (hit([scene.title, scene.question, scene.intro, scene.cutoff]))
          return result(momentUrl(t, scene), scene.question);
        const voice = scene.voices.find((v) =>
          hit([name(v.personId), v.situation, v.known, v.options, v.decision]),
        );
        if (voice)
          return result(
            momentUrl(t, scene, voice.personId, 'compare'),
            scene.cutoff + '年 · ' + scene.title + ' · ' + name(voice.personId),
          );
      }
      if (t.closeReading && inReading(t.closeReading))
        return result(topicUrl(t.id, 'passages'), t.closeReading.title);
      const section = t.sections.find((s) => hit([s.title, ...s.paragraphs]));
      if (section) return result(topicUrl(t.id, section.id), section.title);
      if (hit([...t.places, ...t.people.map(name), ...t.keyPoints.flatMap((k) => [k.title, k.text])]))
        return result();
      return [];
    });
  }
  function card({ topic: t, href, excerpt }, i) {
    const v = image(t);
    return `<a class="question-card" href="${esc(href)}"><div class="question-card-image"><img src="${esc(v.src)}" alt="${esc(v.alt || t.title)}（主题插画）" loading="lazy" decoding="async"><span aria-hidden="true">${String(i + 1).padStart(2, '0')}</span></div><div class="question-card-copy"><span class="eyebrow">${esc(category(t.category))} · ${esc(t.period.label)}</span><h2>${esc(t.title)}</h2><p>${esc(excerpt)}</p><span class="text-link">${excerpt === t.summary ? '进入专题' : '阅读相关段落'} →</span></div></a>`;
  }
  function featured() {
    return data()
      .topics.filter((t) => t.featured)
      .slice(0, 3)
      .map((t) => {
        const v = image(t);
        return `<a class="story-card paper-card" href="${topicUrl(t.id)}"><img class="story-image" src="${esc(v.src)}" ${v.preview ? `srcset="${esc(v.preview)} 640w, ${esc(v.src)} ${v.width}w" sizes="(max-width: 700px) 94vw, 32vw"` : ''} alt="${esc(v.alt || t.title)}（主题插画）" loading="lazy" decoding="async"><div class="story-body"><h3>${esc(t.title)}</h3><p>${esc(t.summary)}</p><div class="chips"><span class="chip">${esc(category(t.category))}</span><span class="chip green">${t.perspectives ? '切换人物视角' : '阅读专题'}</span></div></div></a>`;
      })
      .join('');
  }
  function directory() {
    const q = query();
    return `<section class="question-heading"><div class="container"><a class="text-link" href="#/home">← 探索三国</a><span class="eyebrow">问题专题 · ${data().topics.length} 个入口</span><h1>从一个问题，走进三国</h1><p>从熟悉的情节出发，逐句对读《三国志》正文与裴注，再回到小说，看看作者改动了哪一笔。</p></div></section><section class="container question-directory"><form class="question-search" id="question-search" role="search"><label for="question-query">寻找感兴趣的问题</label><div><input id="question-query" type="search" maxlength="80" value="${esc((q.get('q') || '').slice(0, 80))}" placeholder="试试乌巢、黄权、三顾臣于草庐"><button class="btn" type="submit">查找 →</button></div></form><div class="question-filters" role="group" aria-label="问题分类">${[{ id: 'all', label: '全部问题' }, ...data().categories].map((c) => `<button type="button" data-category="${c.id}" aria-pressed="false">${esc(c.label)}</button>`).join('')}</div><div class="question-results-head"><p id="question-count" role="status"></p><button class="text-link" id="question-reset" type="button">清空筛选</button></div><div id="question-results" class="question-grid"></div><p class="source-note">专题正文为本站编辑整理；小说、史料与解读分别标注。每篇都可继续查看相关人物、地点和古典原文。</p></section>`;
  }
  function mountDirectory() {
    const q = query(),
      input = document.getElementById('question-query');
    let selected = data().categories.some((c) => c.id === q.get('category')) ? q.get('category') : 'all';
    function draw() {
      const term = input.value.trim().slice(0, 80),
        params = new URLSearchParams();
      if (selected !== 'all') params.set('category', selected);
      if (term) params.set('q', term);
      history.replaceState(null, '', '#/questions' + (params.size ? '?' + params : ''));
      const list = findQuestions(term).filter(
        ({ topic }) => selected === 'all' || selected === topic.category,
      );
      document
        .querySelectorAll('[data-category]')
        .forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.category === selected)));
      document.getElementById('question-count').textContent =
        `${list.length} / ${data().topics.length} 个问题${term ? ` · “${term}”` : ''}`;
      document.getElementById('question-reset').hidden = selected === 'all' && !term;
      document.getElementById('question-results').innerHTML = list.length
        ? list.map((hit) => card(hit, data().topics.indexOf(hit.topic))).join('')
        : '<div class="empty-state"><p>没有找到这个问题。换一个词，或清空筛选看看。</p></div>';
    }
    document.getElementById('question-search').addEventListener('submit', (e) => {
      e.preventDefault();
      draw();
    });
    input.addEventListener('input', draw);
    document.querySelectorAll('[data-category]').forEach((b) =>
      b.addEventListener('click', () => {
        selected = b.dataset.category;
        draw();
      }),
    );
    document.getElementById('question-reset').addEventListener('click', () => {
      selected = 'all';
      input.value = '';
      draw();
      input.focus();
    });
    draw();
  }
  function peopleLinks(t) {
    return t.people
      .map((id) => {
        const p = person(id),
          src = p?.portrait || window.SANGUO_VISUALS.portraits[id];
        return `<a href="${esc(outbound('/person/' + id, t, 'connections'))}" class="topic-person">${src ? `<img src="${esc(src)}" alt="" loading="lazy">` : `<span class="topic-person-seal" aria-hidden="true">${esc(name(id).slice(0, 1))}</span>`}<span>${esc(name(id))}<small>查看人物 →</small></span></a>`;
      })
      .join('');
  }
  function mapLink(t, place) {
    return outbound(
      '/map?' + new URLSearchParams({ place, year: t.perspectives?.cutoff || t.period.end }),
      t,
      'connections',
    );
  }
  function mapPreview(t) {
    const places = t.places.filter((p) => window.SANGUO_MAP_ART.points[p]);
    return `<svg class="topic-map" viewBox="0 0 1000 600" role="img" aria-label="${esc(t.places.join('、'))}位置示意，可打开地图查看"><image href="assets/images/illustrations/map-base.webp" width="1000" height="600" preserveAspectRatio="none" opacity=".72"/>${places
      .map((p) => {
        const xy = window.SANGUO_MAP_ART.points[p],
          x = xy[0] * 10,
          y = xy[1] * 6;
        return `<a href="${esc(mapLink(t, p))}" aria-label="在地图上查看${esc(p)}"><circle cx="${x}" cy="${y}" r="13" fill="#a93425" stroke="#fff7e8" stroke-width="5"/><text x="${x}" y="${y - 22}" text-anchor="middle" stroke="#f5f0e5" stroke-width="5" paint-order="stroke" fill="#211a15" font-size="24">${esc(p)}</text></a>`;
      })
      .join('')}</svg>`;
  }
  function perspectives(t) {
    const p = t.perspectives;
    return `<section class="topic-section topic-perspectives" id="topic-voices" tabindex="-1"><div class="topic-section-title"><span>01 / 同场看局</span><h2>${esc(p.title || p.label)}</h2></div><p class="moment-boundary">${esc(p.boundary)}</p><p class="moment-question">${esc(p.question)}</p><p>${esc(p.intro)}</p><div class="topic-shared"><h3>此刻的局势</h3><p class="source-note">各方记载合在一起，能看到比当事人更多的消息。</p><ul>${p.sharedFacts.map((f) => `<li>${esc(f.text)}${evidenceNote(f.sourceIds)}</li>`).join('')}</ul></div><p class="source-note">行动据史料整理，可选的做法由本站分析。</p><div class="perspective-controls" id="topic-compare" tabindex="-1"><label>人物视角<select id="voice-a" aria-label="选择第一位人物">${p.voices.map((v) => `<option value="${v.personId}">${esc(name(v.personId))}</option>`).join('')}</select></label><label class="perspective-compare-toggle"><input type="checkbox" id="voice-compare"> 同时对比另一人</label><label id="voice-b-label">对比人物<select id="voice-b" aria-label="选择对比人物"></select></label></div><div class="topic-voices" id="topic-voice-panels" aria-live="polite"></div><a class="text-link" id="voice-map-link" href="#/map?year=${p.cutoff}">在地图上看此刻的局势 →</a><div class="moment-follow"><button type="button" class="text-link" data-topic-jump="outcome">看看这个时刻后来的结果 ↓</button><button type="button" class="text-link" data-topic-jump="moments">换一个历史时刻 ↑</button></div></section>`;
  }
  function detail(id) {
    const t = resolveTopic(byId(id));
    if (!t)
      return '<section class="container reading-page"><h1>没有找到这个专题</h1><a class="btn" href="#/questions">返回问题目录 →</a></section>';
    const v = image(t),
      sections = [
        ...(t.perspectives
          ? [
              { id: 'moments', title: '切换历史时刻' },
              { id: 'voices', title: '此刻的局势' },
              { id: 'compare', title: '比较人物判断' },
            ]
          : []),
        { id: 'passages', title: '《三国志》原文对读' },
        ...t.sections,
        ...(t.chronology.length ? [{ id: 'chronology', title: '沿时间梳理' }] : []),
        { id: 'evidence', title: '证据与分歧' },
        ...(t.perspectives ? [{ id: 'outcome', title: '后来发生了什么' }] : []),
        { id: 'connections', title: '走进人物与山河' },
        { id: 'reading', title: '接着读哪几回' },
      ];
    return `<div class="topic-page" data-topic-id="${t.id}"><section class="topic-hero container"><div class="topic-hero-copy"><a class="text-link" href="#/questions">← 全部 ${data().topics.length} 个问题</a><span class="eyebrow">${esc(t.kicker)} · ${esc(category(t.category))}</span><h1>${esc(t.title)}</h1><p>${esc(t.summary)}</p><span class="topic-period">${esc(t.period.label)}</span>${t.perspectives ? '<button class="btn btn-primary topic-enter-perspectives" data-topic-jump="moments">选择时刻，比较人物判断 →</button>' : '<button class="topic-enter-reading" data-topic-jump="passages">读两段《三国志》原文 ↓</button>'}</div><figure><img src="${esc(v.src)}" alt="${esc(v.alt || t.title)}" decoding="async"><figcaption>本站主题插画 · 非历史现场复原</figcaption></figure></section><div class="container">${moments(t)}<section class="topic-opening" aria-label="专题导读">${t.intro.map((s) => `<p>${esc(s)}</p>`).join('')}<div class="topic-keypoints">${t.keyPoints.map((k, i) => `<div><span>${String(i + 1).padStart(2, '0')}</span><h2>${esc(k.title)}</h2><p>${esc(k.text)}</p></div>`).join('')}</div></section><div class="topic-layout"><aside class="topic-guide"><nav aria-label="专题目录"><h2>本篇阅读</h2>${sections.map((s) => `<button type="button" data-topic-jump="${s.id}">${esc(s.title)}</button>`).join('')}</nav><p>原文、史料概述与本站解读分别阅读。有关人物动机的解释，并不等于史书记载的原话。</p><a class="text-link" href="#/questions">选择另一个问题 →</a></aside><article class="topic-article">${t.perspectives ? perspectives(t) : ''}${closeReading(t)}${t.sections.map((s, i) => `<section class="topic-section" id="topic-${s.id}" tabindex="-1"><div class="topic-section-title"><span>${String(i + (t.perspectives ? 2 : 1)).padStart(2, '0')} / ${kinds[s.kind]}</span><h2>${esc(s.title)}</h2></div>${s.paragraphs.map((p) => `<p>${esc(p)}</p>`).join('')}${evidenceNote(s.sourceIds, s.chapters)}</section>`).join('')}${t.chronology.length ? `<section class="topic-section" id="topic-chronology" tabindex="-1"><h2>${t.perspectives ? '怎样走到这个时刻' : '沿时间梳理'}</h2><ol class="topic-chronology">${t.chronology.map((c) => `<li><a class="topic-year" href="${esc(outbound('/map?year=' + c.year, t, 'chronology'))}" aria-label="在地图时间轴上查看${c.year}年">${c.year}年 ↗</a><div><h3>${esc(c.label)}</h3><p>${esc(c.text)}</p>${evidenceNote(c.sourceIds)}</div></li>`).join('')}</ol></section>` : ''}<section class="topic-section" id="topic-evidence" tabindex="-1"><h2>证据与分歧</h2><div class="topic-evidence">${t.evidence.map((e) => `<section data-evidence-kind="${e.kind}"><span class="chip ${e.kind === 'history' ? 'green' : ''}">${kinds[e.kind]}</span><h3>${esc(e.title)}</h3><p>${esc(e.text)}</p>${evidenceNote(e.sourceIds, e.chapters)}</section>`).join('')}</div></section>${t.perspectives ? `<section class="topic-section" id="topic-outcome" tabindex="-1"><details class="topic-outcome" id="topic-outcome-detail"><summary>离开此刻，看看后来发生了什么 <span aria-hidden="true">＋</span></summary><div><span class="eyebrow">后来回看 · 不属于人物当时所知</span><h2>${esc(t.perspectives.outcome.title)}</h2>${t.perspectives.outcome.paragraphs.map((p) => `<p>${esc(p)}</p>`).join('')}${evidenceNote(t.perspectives.outcome.sourceIds)}</div></details></section>` : ''}<section class="topic-section" id="topic-connections" tabindex="-1"><h2>走进人物与山河</h2><div class="topic-people">${peopleLinks(t)}</div>${mapPreview(t)}<p class="source-note">绘卷只作位置示意；打开地图可切换地理参考，查看位置依据与人物足迹。</p><div class="topic-place-links">${t.places.map((p) => `<a href="${esc(mapLink(t, p))}">${esc(p)} →</a>`).join('')}</div></section><section class="topic-section" id="topic-reading" tabindex="-1"><h2>接着读哪几回</h2><p class="source-note">按这个顺序重读小说，留意每一处叙述怎样安排人物与冲突。</p><ol class="topic-reading">${t.reading.map((r) => `<li><a href="${esc(outbound('/story/chapter-' + r.chapter, t, 'reading'))}"><span>第${r.chapter}回</span><div><h3>${esc(window.SANGUO_DATA.chapters[r.chapter - 1].title)}</h3><p>${esc(r.reason)}</p></div><span aria-hidden="true">→</span></a></li>`).join('')}</ol></section></article></div><section class="topic-related"><div><span class="eyebrow">沿着问题继续走</span><h2>下一篇，想读什么？</h2></div><div>${t.related
      .map(byId)
      .filter(Boolean)
      .map(
        (r) =>
          `<a href="${topicUrl(r.id)}"><span>${esc(category(r.category))}</span><h3>${esc(r.title)} →</h3></a>`,
      )
      .join('')}</div></section></div></div>`;
  }
  function mountDetail(id) {
    const t = resolveTopic(byId(id));
    if (!t) return;
    const params = query();
    function save(key, value) {
      if (value) params.set(key, value);
      else params.delete(key);
      history.replaceState(null, '', '#/topic/' + id + (params.size ? '?' + params : ''));
    }
    function jump(section, smooth) {
      const el = document.getElementById('topic-' + section);
      if (!el) return;
      el.focus({ preventScroll: true });
      el.scrollIntoView({
        block: 'start',
        behavior: smooth && !matchMedia('(prefers-reduced-motion: reduce)').matches ? 'smooth' : 'instant',
      });
      document
        .querySelectorAll('[data-topic-jump]')
        .forEach((b) =>
          b.setAttribute('aria-current', b.dataset.topicJump === section ? 'location' : 'false'),
        );
    }
    document.querySelectorAll('[data-topic-jump]').forEach((b) =>
      b.addEventListener('click', () => {
        save('section', b.dataset.topicJump);
        jump(b.dataset.topicJump, true);
      }),
    );
    // Add a stable return target to evidence links, too.
    document.querySelectorAll('.topic-article .topic-citations a[href^="#/story/"]').forEach((a) => {
      a.href = outbound(a.getAttribute('href').slice(1), t, a.closest('.topic-section').id.slice(6));
    });
    document.querySelector('.topic-page').addEventListener('click', (event) => {
      const a = event.target.closest('a[href^="#/"]');
      if (!a) return;
      const [path, search = ''] = a.getAttribute('href').slice(1).split('?');
      const q = new URLSearchParams(search),
        back = q.get('back');
      if (!back?.startsWith('/topic/' + id + '?')) return;
      const section = new URLSearchParams(back.split('?')[1]).get('section') || 'connections';
      q.delete('back');
      a.href = outbound(path + '?' + q, t, section);
    });
    if (t.perspectives) {
      const scene = t.perspectives;
      save('scene', scene.id);
      const voices = scene.voices,
        a = document.getElementById('voice-a'),
        b = document.getElementById('voice-b'),
        compare = document.getElementById('voice-compare');
      a.value = voices.some((v) => v.personId === params.get('a')) ? params.get('a') : voices[0].personId;
      let second = voices.some((v) => v.personId === params.get('b') && v.personId !== a.value)
        ? params.get('b')
        : voices.find((v) => v.personId !== a.value).personId;
      compare.checked = params.has('compare') ? params.get('compare') === '1' : window.innerWidth >= 760;
      const voiceCard = (v) => {
        const src = person(v.personId)?.portrait || window.SANGUO_VISUALS.portraits[v.personId];
        const other = (t._series?.scenes || []).filter(
          (s) => s.id !== scene.id && s.voices.some((w) => w.personId === v.personId),
        );
        return `<section class="topic-voice" data-voice="${v.personId}"><header><div class="topic-voice-person">${src ? `<img src="${esc(src)}" alt="${esc(name(v.personId))}艺术形象">` : `<span class="topic-person-seal" aria-hidden="true">${esc(name(v.personId).slice(0, 1))}</span>`}<h3>${esc(name(v.personId))}<small>${scene.cutoff}年 · ${esc(scene.title)}</small></h3></div><p class="topic-voice-role">${esc(v.role)}</p></header><dl>${[
          ['situation', '身在何处，面对什么'],
          ['known', '有哪些已知信息'],
          ['options', '可以怎样选择'],
          ['decision', '作出了什么行动'],
        ]
          .map(([key, label]) => `<div><dt>${label}</dt><dd>${esc(v[key])}</dd></div>`)
          .join(
            '',
          )}</dl><footer>${evidenceNote(v.sourceIds)}${other.length ? `<div class="voice-other-moments"><span>另一个时刻的${esc(name(v.personId))}</span>${other.map((s) => `<a href="${esc(momentUrl(t, s, v.personId, 'compare'))}">${s.cutoff}年 · ${esc(s.title)} →</a>`).join('')}</div>` : ''}</footer></section>`;
      };
      function draw() {
        if (a.value === second) second = voices.find((v) => v.personId !== a.value).personId;
        b.innerHTML = voices
          .filter((v) => v.personId !== a.value)
          .map(
            (v) =>
              `<option value="${v.personId}" ${v.personId === second ? 'selected' : ''}>${esc(name(v.personId))}</option>`,
          )
          .join('');
        document.getElementById('voice-b-label').hidden = !compare.checked;
        const panel = document.getElementById('topic-voice-panels');
        panel.classList.toggle('is-comparing', compare.checked);
        panel.innerHTML =
          voiceCard(voices.find((v) => v.personId === a.value)) +
          (compare.checked ? voiceCard(voices.find((v) => v.personId === second)) : '');
        save('a', a.value);
        save('b', second);
        save('compare', compare.checked ? '1' : '0');
        const link = document.getElementById('voice-map-link');
        const trailIds = new Set(window.SANGUO_TRAILS.people.map((p) => p.id));
        const mapped = trailIds.has(a.value) && (!compare.checked || trailIds.has(second));
        const mapParams = mapped
          ? { trail: a.value, ...(compare.checked ? { compare: second } : {}), year: scene.cutoff }
          : { place: scene.mapPlace, year: scene.cutoff };
        link.href = outbound('/map?' + new URLSearchParams(mapParams), t, 'compare');
        link.textContent = mapped
          ? compare.checked
            ? '在地图上对比两人的足迹 →'
            : '在地图上看这一人的足迹 →'
          : '在地图上看这一时刻的地点 →';
        document.querySelectorAll('[data-moment]').forEach((link) => {
          link.href = momentUrl(
            t,
            t._series.scenes.find((s) => s.id === link.dataset.moment),
            a.value,
          );
        });
      }
      a.addEventListener('change', draw);
      b.addEventListener('change', () => {
        second = b.value;
        draw();
      });
      compare.addEventListener('change', draw);
      draw();
      const outcome = document.getElementById('topic-outcome-detail');
      outcome.open = params.get('outcome') === '1';
      outcome.querySelector('summary').addEventListener('click', (event) => {
        event.preventDefault();
        outcome.open = !outcome.open;
        save('outcome', outcome.open ? '1' : '');
      });
      outcome.addEventListener('toggle', () => {
        if (outcome.isConnected) save('outcome', outcome.open ? '1' : '');
      });
    }
    if (params.get('section'))
      requestAnimationFrame(() => {
        if (document.querySelector('.topic-page')?.dataset.topicId === id) jump(params.get('section'), false);
      });
  }
  function contextBar() {
    const back = query().get('back'),
      match = /^\/topic\/([a-z0-9-]+)(?:\?[^#]*)?$/.exec(back || '');
    const t = match && byId(match[1]);
    if (!t) return '';
    return `<nav class="topic-return container" aria-label="返回阅读专题"><a href="#${esc(back)}">← 返回专题：${esc(t.title)}</a></nav>`;
  }
  function relatedTo(key, value) {
    const list = data().topics.filter((t) => t[key]?.includes(value));
    return list.length
      ? `<section class="entity-topics"><h3>从问题继续探索</h3>${list
          .map((t) => {
            const scene = t.perspectives?.scenes.find((s) => s[key]?.includes(value));
            const href = scene
              ? momentUrl(
                  t,
                  scene,
                  key === 'people' ? value : '',
                  key === 'people' ? 'compare' : 'connections',
                )
              : topicUrl(t.id, 'connections');
            return `<a class="context-link" href="${esc(href)}">${esc(t.title)}${scene ? ' · ' + scene.cutoff + '年' : ''} →</a>`;
          })
          .join('')}</section>`
      : '';
  }
  return { findQuestions, directory, mountDirectory, detail, mountDetail, featured, contextBar, relatedTo };
})();
