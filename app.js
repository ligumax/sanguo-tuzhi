const D = window.SANGUO_DATA;
const V = window.SANGUO_VISUALS;
const $ = (s, root = document) => root.querySelector(s);
const $$ = (s, root = document) => [...root.querySelectorAll(s)];
const icon = (name) => `assets/icons/${name}.svg`;
const escapeHtml = (text) =>
  String(text).replace(
    /[&<>"']/g,
    (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c],
  );
const route = () => (location.hash.slice(1) || '/home').split('?')[0];
const params = () => new URLSearchParams(location.hash.split('?')[1] || '');
let storyPart = 1,
  perspectiveName = '周瑜',
  evidenceIndex = 0;

function sourceNote(key) {
  const source = D.sources[key];
  return `<p class="source-note"><span class="chip">${source.type}</span> ${source.title} · ${source.status}</p>`;
}
function portrait(p, className = '') {
  const src = p.portrait || V.portraits[p.id];
  if (!src) return `<span class="portrait name-seal ${className}" aria-label="${p.name}">${p.name}</span>`;
  if (className === 'full-portrait')
    return `<img class="portrait" src="${src}" alt="${p.name}艺术形象" width="1024" height="1536" decoding="async">`;
  return `<svg class="portrait ${className}" viewBox="${p.portraitCrop || '100 40 824 980'}" preserveAspectRatio="xMidYMid slice" role="img" aria-label="${p.name}艺术形象"><image href="${src}" width="1024" height="1536"/></svg>`;
}
function sceneImage(key, className, eager = false) {
  const visual = V.scenes[key];
  return `<img class="${className}" src="${visual.src}" alt="${visual.alt}（主题插画）" loading="${eager ? 'eager' : 'lazy'}" decoding="async">`;
}

function roundPeople(names) {
  return `<div class="round-people">${names
    .map((name) => D.people.find((p) => p.name === name))
    .filter(Boolean)
    .map((p) => `<a class="round-person" href="#/person/${p.id}">${portrait(p)}<span>${p.name}</span></a>`)
    .join('')}</div>`;
}
function header() {
  const path = route();
  const active =
    path === '/questions' || path.startsWith('/topic/')
      ? '/home'
      : path.startsWith('/person')
        ? '/people'
        : path.startsWith('/story') || path.startsWith('/history/')
          ? '/stories'
          : path.startsWith('/dialogue')
            ? '/dialogue'
            : path;
  const links = [
    ['/home', '探索三国'],
    ['/people', '人物'],
    ['/stories', '故事'],
    ['/map', '地图'],
    ['/dialogue', '对话'],
  ];
  $('#site-header').innerHTML =
    `<div class="header-inner"><a class="brand" href="#/home"><img class="brand-mark" src="assets/icons/sanguo.svg" width="38" height="38" alt=""><span class="brand-name">三国图志</span></a><nav class="main-nav" aria-label="主导航">${links.map(([href, text]) => `<a class="nav-link ${active === href ? 'active' : ''}" ${active === href ? 'aria-current="page"' : ''} href="#${href}">${text}</a>`).join('')}</nav><form class="global-search" id="global-search" role="search"><img src="${icon('search')}" alt=""><input name="q" type="search" maxlength="80" aria-label="全站搜索" placeholder="搜索人物、故事或地点"><button aria-label="提交搜索">→</button></form></div>`;
  $('#footer-nav').innerHTML = '<a href="#/questions">问题专题</a><a href="#/about">来源与阅读说明</a>';
  $('#global-search').addEventListener('submit', (e) => {
    e.preventDefault();
    const q = new FormData(e.currentTarget).get('q').trim();
    if (q) location.hash = `/search?q=${encodeURIComponent(q)}`;
  });
}
function home() {
  return `<section class="home-hero"><div class="container"><div class="home-copy"><div class="eyebrow">中国历史上最波澜壮阔的时代之一</div><h1><span>一卷三国，</span><span>万千人生</span></h1><p class="subtitle">读故事 · 识人物 · 看天下</p>
</div></div></section>
${window.SANGUO_CHRONOLOGY.render(D.eras)}
<div class="home-feature container">
  ${homeFilm(D.homeFilm)}
  ${window.SANGUO_LIBRARY.invitation()}
</div>
<section class="section home-discovery"><div class="container"><div class="question-intro"><h2 class="rule-title">从一个问题，走进三国</h2><p>看人物的选择如何改变战局。</p><a class="home-more-questions" href="#/questions">全部 ${window.SANGUO_TOPICS.topics.length} 题 →</a></div><div class="story-grid">
${window.SANGUO_TOPICS_UI.featured()}
</div></div></section>`;
}

function homeFilm(film) {
  return `<section id="home-film" aria-labelledby="film-title">
    <header class="feature-heading">
      <h2 class="rule-title" id="film-title">${film.title}</h2>
      <span class="film-note">（用代码生成的视频）</span>
    </header>
    <div class="home-film-frame">
      <a id="film-poster" href="${film.url}" target="_blank" rel="noopener noreferrer"
         aria-label="前往体验站观看${film.title}（在新标签页打开）">
        <img src="${film.poster}" alt="" width="1280" height="720">
        <span class="film-caption"><span class="film-play" aria-hidden="true"></span>去体验站观看 ↗
          <span class="film-duration">${film.duration}</span>
        </span>
      </a>
    </div>
  </section>`;
}

function people() {
  return window.SANGUO_PEOPLE_UI.page();
}

function chapterArticle(c, index) {
  const visual = V.chapter(index + 1);
  const href = `#/story/chapter-${index + 1}`;
  const forChildren = window.SANGUO_CHILDREN.chapters.some((entry) => entry.number === c.number)
    ? `<a class="chapter-children" href="${href}?edition=children" aria-label="读第${c.number}回儿童白话">儿童白话 →</a>`
    : '';
  return `<article class="chapter-row paper-card">
    <a class="chapter-art" href="${href}" aria-label="阅读${c.no}：${escapeHtml(c.title)}"><img src="${visual.src}" alt="${escapeHtml(visual.alt)}" width="1536" height="1024" loading="lazy" decoding="async"></a>
    <div class="chapter-copy">
      <div class="chapter-meta"><span class="chip">${c.no}</span>${forChildren}${c.number === 1 ? '<a class="chapter-children pk-entry" href="#/story/peach">桃园结义立体绘本</a>' : ''}</div>
      <h3><a href="${href}">${c.title}</a></h3>
      <p>${c.desc}</p>
      <div class="chapter-foot">
        <div class="chips">${c.people.map((name) => `<span class="chip">${name}</span>`).join('')}</div>
        <a class="chapter-read-link" href="${href}" aria-label="开始阅读${c.no}：${escapeHtml(c.title)}"><span>开始阅读</span><span aria-hidden="true">→</span></a>
      </div>
    </div>
  </article>`;
}
function independentStories(query) {
  return D.independentStories.filter((s) =>
    [s.title, s.region, s.summary, ...s.keywords].some((term) => term.includes(query)),
  );
}
function storyLink(story) {
  const art = V.scenes[story.scene];
  return `<a class="catalog-story paper-card" href="#/story/${story.id}"><img src="${art.src}" alt="${escapeHtml(art.alt)}" loading="lazy"><div><span class="chip">${story.year}年 · ${story.region}</span><h3>${story.title}</h3><p>${story.summary}</p><span class="text-link">阅读故事 →</span></div></a>`;
}
function stories() {
  return window.SANGUO_STORIES.page();
}
function personDetail(id) {
  return window.SANGUO_PEOPLE_UI.detail(id);
}
function storyDetail(id) {
  if (id === 'peach') return window.SANGUO_POPUP.page();
  if (id !== 'chibi') {
    const match = /^chapter-(\d+)$/.exec(id),
      chapter = match && D.chapters[Number(match[1]) - 1];
    if (!chapter) return notFound('暂未收录这个故事');
    return window.SANGUO_READER.page(chapter);
  }
  return `<section class="story-hero"><div class="container story-hero-copy"><h1>赤壁之战</h1><h3>一场战役，如何改变天下格局？</h3><p>建安十三年 · 208年　｜　长江中游</p></div></section><div class="container story-detail-layout"><section><div class="story-tabs">${['前因 · 为何交战', '经过 · 战局如何变化', '后果 · 改变了什么'].map((name, i) => `<button data-part="${i}" class="${i === storyPart ? 'active' : ''}" aria-pressed="${i === storyPart}">${name}</button>`).join('')}</div><section class="story-reading" id="story-part"></section><section class="perspective paper-card"><h3 class="rule-title">换一个人的位置，看这场战役</h3><div class="portrait-tabs">${Object.keys(
    D.perspectives,
  )
    .map(
      (name) =>
        `<button class="portrait-tab ${name === perspectiveName ? 'active' : ''}" data-perspective="${name}" aria-pressed="${name === perspectiveName}">${name}</button>`,
    )
    .join(
      '',
    )}</div><div id="perspective-panel"></div></section></section><aside class="story-rail"><section class="rail-card paper-card"><h3 class="rule-title">把故事放回地图</h3><a class="mini-map" href="#/map?place=赤壁&year=208" aria-label="在地图上查看赤壁"></a><a class="text-link" href="#/map?place=赤壁&year=208">打开地图 →</a></section><section class="rail-card paper-card"><h3 class="rule-title">演义与史实</h3><div class="evidence-toggle">${['小说描写', '史料解读'].map((text, i) => `<button data-evidence="${i}" class="${i === evidenceIndex ? 'active' : ''}" aria-pressed="${i === evidenceIndex}">${text}</button>`).join('')}</div><div id="evidence-panel"></div></section><section class="rail-card paper-card"><h3 class="rule-title">相关人物</h3>${roundPeople(['曹操', '周瑜', '刘备', '诸葛亮'])}</section></aside></div>`;
}
function updateStoryPart() {
  const part = D.storyParts[storyPart];
  $('#story-part').innerHTML =
    `<h2 class="rule-title">${part.title}</h2><p class="muted">${part.text}</p><div class="sequence-grid">${part.cards.map(([title, text], i) => `<div class="sequence-card">${sceneImage(V.storyParts[storyPart][i], 'sequence-art')}<h4><span class="step-number">${i + 1}</span>${title}</h4><p>${text}</p></div>`).join('')}</div><p class="source-note"><span class="chip green">史料概述</span> ${window.SANGUO_PEOPLE_UI.sources(part.sourceIds)} · 编辑导读，来源定位至卷篇。</p>`;
}
function updatePerspective() {
  const p = D.perspectives[perspectiveName];
  $('#perspective-panel').innerHTML =
    `<span class="source-note">现代解读 · 本站编辑视角</span><h3>${p.title}</h3><p class="muted">${p.text}</p><a class="text-link" href="#/topic/many-eyes?a=${p.id}&section=voices">在专题里比较不同人物 →</a>`;
}
function updateEvidence() {
  const e = D.evidence[evidenceIndex];
  $('#evidence-panel').innerHTML =
    `<h4>${e.title}</h4><p class="muted">${e.text}</p><details><summary>查看来源说明</summary>${sourceNote(e.source)}${e.sourceIds ? `<p>${window.SANGUO_PEOPLE_UI.sources(e.sourceIds)}</p>` : ''}${(e.chapters || []).map((n) => `<a class="context-link" href="#/story/chapter-${n}">小说第${n}回 →</a>`).join('')}</details>`;
}
function mapPage() {
  return window.SANGUO_MAP.page();
}
function dialogue(id) {
  return window.SANGUO_DIALOGUE_PREVIEW.page(id);
}
function searchPage() {
  return window.SANGUO_SEARCH.page();
}
function notFound(title = '没有找到这个页面') {
  return `<section class="container reading-page"><h1>${title}</h1><a class="btn" href="#/home">返回首页 →</a></section>`;
}
function activate(button) {
  $$('button', button.parentElement).forEach((b) => {
    b.classList.toggle('active', b === button);
    b.setAttribute('aria-pressed', String(b === button));
  });
}
// Load scripts from the route template. Keep one in-flight request
// per script, and do not let a slow navigation replace a more recent page.
const requests = new Map();
let navigation = 0;
function resource(name) {
  if (window[name]) return Promise.resolve();
  if (requests.has(name)) return requests.get(name);
  const source = $('#route-resources').content.querySelector('[data-provides="' + name + '"]');
  const script = document.createElement('script');
  const task = new Promise((resolve, reject) => {
    script.src = source.src;
    script.onload = () => {
      if (!window[name]) return reject(new Error(name));
      if (name === 'SANGUO_PEOPLE') V?.attachPortraits(D.people);
      resolve();
    };
    script.onerror = () => reject(new Error(name));
    document.head.append(script);
  }).finally(() => {
    requests.delete(name);
    script.remove();
  });
  requests.set(name, task);
  return task;
}
function routeResources(path) {
  const isDialogue = /^\/dialogue(?:\/|$)/.test(path);
  if (isDialogue) return ['SANGUO_DIALOGUE_PREVIEW_DATA', 'SANGUO_DIALOGUE_PREVIEW'].map(resource);
  const historyIndex = path === '/stories' && params().get('book') === 'history';
  const needsPeople =
    historyIndex ||
    /^\/(?:people|person|map|map-v2|about|search|topic|questions)(?:\/|$)/.test(path) ||
    path === '/story/chibi';
  const tasks = [];
  if (path === '/story/peach') tasks.push(...['SANGUO_PEACH', 'SANGUO_PAPER', 'SANGUO_POPUP'].map(resource));
  if (needsPeople && (!window.SANGUO_PEOPLE_UI || !window.SANGUO_STAR)) {
    tasks.push(
      resource('SANGUO_PEOPLE').then(() =>
        Promise.all([resource('SANGUO_PEOPLE_UI'), resource('SANGUO_STAR')]),
      ),
    );
  }
  if (path === '/map-v2')
    tasks.push(
      resource('SANGUO_SCROLL').then(() =>
        resource('SANGUO_TABLEAUX').then(() =>
          Promise.all([resource('SANGUO_SCENERY'), resource('SANGUO_WORLD'), resource('SANGUO_ATLAS')]),
        ),
      ),
    );
  if (['/map', '/map-v2', '/about', '/search'].includes(path) && !window.SANGUO_MAP_DATA)
    tasks.push(resource('SANGUO_MAP_DATA'));
  return tasks;
}
function render() {
  const requested = location.hash;
  renderPage().catch((error) => {
    if (requested !== location.hash) return;
    console.error('Page failed to render', error);
    const main = $('#app');
    main.removeAttribute('aria-busy');
    document.title = '页面暂时未能打开 · 三国图志';
    main.innerHTML =
      '<section class="container section"><h1>页面暂时未能打开</h1><p role="alert">请检查网络连接，再试一次。</p><button class="btn" id="retry-page">重新加载本页</button> <a class="text-link" href="./">返回首页 →</a></section>';
    $('#retry-page').onclick = () => location.reload();
  });
}
async function renderPage() {
  if (location.hash === '#app') {
    if (window.__sanguoRendered) {
      $('#app').focus();
      return;
    }
    history.replaceState(null, '', '#/home');
  }
  window.SANGUO_MAP?.stop();
  window.SANGUO_ATLAS?.stop();
  window.SANGUO_POPUP?.stop();
  window.SANGUO_ATMOSPHERE?.stop();
  window.SANGUO_PEOPLE_UI?.stop();
  window.SANGUO_STAR?.stop();
  window.SANGUO_CHRONOLOGY.stop();
  window.SANGUO_HERO?.stop();
  window.SANGUO_PICTUREBOOK?.stop();
  window.SANGUO_PICTUREBOOK_TURN?.stop();
  header();
  const turn = ++navigation,
    pending = routeResources(route());
  const main = $('#app');
  main.removeAttribute('aria-busy');
  if (pending.length) {
    main.setAttribute('aria-busy', 'true');
    main.innerHTML = '<section class="container section"><p role="status">正在载入资料…</p></section>';
    try {
      await Promise.all(pending);
    } catch {
      if (turn !== navigation) return;
      document.title = '资料暂时未能载入 · 三国图志';
      main.innerHTML =
        '<section class="container section"><h1>资料暂时未能载入</h1><p role="alert">请检查网络连接后重试。</p><button class="btn" id="retry-route">重新载入</button> <a class="text-link" href="#/home">返回首页 →</a></section>';
      $('#retry-route').onclick = render;
      return;
    } finally {
      if (turn === navigation) main.removeAttribute('aria-busy');
    }
    if (turn !== navigation) return;
  }
  const segments = route().split('/');
  const path = segments.join('/');
  if (segments.length > 3 || !path.startsWith('/') || (segments.length === 3 && !segments[2])) {
    main.innerHTML = notFound();
    document.title = '没有找到这个页面 · 三国图志';
    main.focus();
    return;
  }
  storyPart = 1;
  perspectiveName = '周瑜';
  evidenceIndex = 0;
  const html =
    path === '/home'
      ? home()
      : path === '/questions'
        ? window.SANGUO_TOPICS_UI.directory()
        : segments[1] === 'topic'
          ? window.SANGUO_TOPICS_UI.detail(segments[2])
          : path === '/people'
            ? people()
            : path === '/stories'
              ? stories()
              : /^\/history\/(?:[1-9]|[1-5]\d|6[0-5])$/.test(path)
                ? window.SANGUO_HISTORY.page()
                : segments[1] === 'person'
                  ? personDetail(segments[2])
                  : segments[1] === 'story'
                    ? storyDetail(segments[2])
                    : path === '/map-v2'
                      ? window.SANGUO_ATLAS.page()
                      : path === '/map'
                        ? mapPage()
                        : segments[1] === 'dialogue'
                          ? dialogue(segments[2])
                          : path === '/search'
                            ? searchPage()
                            : path === '/about'
                              ? window.SANGUO_ABOUT()
                              : notFound();
  $('#app').innerHTML = html;
  if (!path.startsWith('/topic/') && path !== '/questions' && path !== '/map-v2' && path !== '/story/peach')
    $('#app').insertAdjacentHTML('afterbegin', window.SANGUO_TOPICS_UI.contextBar());

  document.title = `${$('#app h1')?.textContent || '探索三国'} · 三国图志`;
  bind();
  window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
  if (window.__sanguoRendered) $('#app').focus({ preventScroll: true });
  window.__sanguoRendered = true;
}
function bind() {
  if (route() === '/story/peach') window.SANGUO_POPUP.mount();
  if ($('#novel-text')) window.SANGUO_READER.mount(Number(route().split('chapter-')[1]));
  if ($('#history-reader')) window.SANGUO_HISTORY.read(Number(route().split('/')[2]));
  if (route() === '/home') {
    window.SANGUO_CHRONOLOGY.mount(V.eraPaintings);
    window.SANGUO_HERO?.mount();
  }
  if (route() === '/questions') window.SANGUO_TOPICS_UI.mountDirectory();
  if ($('.topic-page')) window.SANGUO_TOPICS_UI.mountDetail(route().split('/')[2]);
  if (route() === '/people') window.SANGUO_PEOPLE_UI.mount();
  if (route().startsWith('/person/')) window.SANGUO_PEOPLE_UI.mountDetail();
  if (route() === '/stories') window.SANGUO_STORIES.mount();
  if (route() === '/search') window.SANGUO_SEARCH.mount();
  if ($('#story-part')) {
    $$('[data-part]').forEach((b) =>
      b.addEventListener('click', () => {
        activate(b);
        storyPart = Number(b.dataset.part);
        updateStoryPart();
      }),
    );
    $$('[data-perspective]').forEach((b) =>
      b.addEventListener('click', () => {
        activate(b);
        perspectiveName = b.dataset.perspective;
        updatePerspective();
      }),
    );
    $$('[data-evidence]').forEach((b) =>
      b.addEventListener('click', () => {
        activate(b);
        evidenceIndex = Number(b.dataset.evidence);
        updateEvidence();
      }),
    );
    updateStoryPart();
    updatePerspective();
    updateEvidence();
  }
  if (route() === '/map') window.SANGUO_MAP.mount();
  if (route() === '/map-v2') window.SANGUO_ATLAS.mount();
  if ($('.dialogue-preview')) window.SANGUO_DIALOGUE_PREVIEW.mount();
  $('#page-search')?.addEventListener('submit', (e) => {
    e.preventDefault();
    const q = new FormData(e.target).get('q').trim();
    if (q) location.hash = `/search?q=${encodeURIComponent(q)}`;
  });
}
$('.skip-link').addEventListener('click', (e) => {
  e.preventDefault();
  $('#app').focus();
  $('#app').scrollIntoView();
});
window.addEventListener('hashchange', render);
render();
