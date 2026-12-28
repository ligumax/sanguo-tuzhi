window.SANGUO_STORIES = (() => {
  const esc = window.SANGUO_READING.esc;
  let state;
  function storyControls() {
    // The numeric values are also used by existing story links.
    const modes = [
      [0, '图文故事', '图文'],
      [1, '故事进程', '进程'],
      [2, '按人物', '人物'],
      [3, '按主题', '主题'],
      [4, '地图'],
    ];
    return `<div class="story-controls">
     ${window.SANGUO_LIBRARY.books('novel')}
     <div class="story-toolbar" role="group" aria-label="浏览方式">
       ${modes
         .map(
           ([
             id,
             label,
             compact,
           ]) => `<button type="button" data-mode="${id}" aria-label="${label}" ${id === 4 ? '' : `aria-pressed="${id === state.mode}"`}>
         ${compact ? `<span class="story-full-label">${label}</span><span class="story-compact-label">${compact}</span>` : label}
       </button>`,
         )
         .join('')}
     </div>
     <form id="story-search-form" class="story-search" role="search" aria-label="故事馆检索">
       <input id="story-search" type="search" aria-label="搜索故事" placeholder="搜索故事" title="搜索回次、标题、人物或导读关键词" value="${esc(state.q)}">
       <button type="submit" aria-label="搜索"><img src="assets/icons/search.svg" alt=""></button>
     </form>
   </div>`;
  }
  function page() {
    const q = new URLSearchParams(location.hash.split('?')[1] || '');
    const history = q.get('book') === 'history';
    if (history) return window.SANGUO_HISTORY.directoryPage();
    const top = `<section class="directory-hero stories">
   <div class="container directory-title"><h1>三国<em>故事</em>馆</h1><p>读小说回目，寻三国纪传</p></div>
   <a class="story-illustration-link" href="#/story/chapter-46" aria-label="草船借箭，阅读《三国演义》第四十六回">
     <span>第四十六回</span>草船借箭 <b aria-hidden="true">↗</b>
   </a>
 </section><div class="container stories-container">`;
    const term = (q.get('q') || '').trim();
    const pageNo = Math.max(1, Math.floor(Number(q.get('p')) || 1));
    const range = window.SANGUO_DATA.readingGroups.findIndex((_, i) => String(i) === q.get('range'));
    const group = Math.max(0, Math.min(12, Math.floor(Number(q.get('group')) || 0)));
    state = {
      q: term,
      group,
      mode: Math.max(0, Math.min(3, Math.floor(Number(q.get('mode')) || 0))),
      theme: q.get('theme') || 'friendship',
      person: q.get('person') || '',
      page: pageNo,
      range: term ? range : -1,
      titlesOnly: Boolean(term) && q.get('titles') === '1',
    };
    return `${top}${storyControls()}<div class="directory-layout story-directory"><aside class="filter-sidebar chapter-side" ${state.mode ? 'hidden' : ''}><label class="story-group-picker">全书目录<select id="story-group" aria-label="选择回目分组">${window.SANGUO_DATA.readingGroups.map((title, i) => `<option value="${i}" ${i === state.group ? 'selected' : ''}>第${i * 10 + 1}–${i * 10 + 10}回 · ${title}</option>`).join('')}<option value="12" ${state.group === 12 ? 'selected' : ''}>赤壁专题 · 独立故事</option></select></label><h3>全书目录</h3>${window.SANGUO_DATA.readingGroups.map((name, i) => `<button class="chapter-group ${state.group === i ? 'active' : ''}" data-group="${i}" aria-pressed="${state.group === i}">第 ${i * 10 + 1}–${i * 10 + 10} 回<br><strong>${name}</strong> ›</button>`).join('')}<button class="chapter-group ${state.group === 12 ? 'active' : ''}" data-group="12" aria-pressed="${state.group === 12}">赤壁专题<br><strong>独立故事</strong> ›</button><a class="context-link" href="#/questions">从12个问题进入专题 →</a></aside><section class="directory-main chapter-list" id="story-results"></section></div></div>`;
  }
  function url() {
    const q = new URLSearchParams();
    for (const k of ['q', 'mode', 'group', 'person']) if (state[k]) q.set(k, state[k]);
    if (state.mode === 3) q.set('theme', state.theme);
    if (state.mode === 0 && state.q) {
      if (state.range >= 0) q.set('range', state.range);
      if (state.titlesOnly) q.set('titles', '1');
    }
    if (state.page > 1) q.set('p', state.page);
    history.replaceState(null, '', '#/stories' + (q.size ? '?' + q : ''));
  }
  function searchOptions(groups) {
    return `<div class="story-scopes">
     <select id="story-range" aria-label="搜索范围">
       <option value="-1">全书</option>
       ${groups.map((_, i) => `<option value="${i}" ${state.range === i ? 'selected' : ''}>第 ${i * 10 + 1}–${i * 10 + 10} 回</option>`).join('')}
     </select>
     <label><input id="story-titles" type="checkbox" ${state.titlesOnly ? 'checked' : ''}>仅查回目</label>
   </div>`;
  }
  function draw() {
    const D = window.SANGUO_DATA;
    const q = state.q,
      searching = state.mode === 0 && Boolean(q);
    const titlesOnly = searching && state.titlesOnly;
    const scoped = searching && state.range >= 0;
    let rows = D.chapters.filter((c) => !q || window.SANGUO_READER.matchesChapter(c, q, !titlesOnly)),
      intro = '',
      controls = '';
    document.querySelector('.chapter-side').hidden = state.mode !== 0 || searching;
    if (state.mode === 0) {
      const group = searching ? state.range : state.group;
      if (group >= 0) rows = rows.filter((c) => Math.floor((c.number - 1) / 10) === group);
      intro = searching ? '搜索结果' : group === 12 ? '赤壁专题' : D.readingGroups[group];
    } else if (state.mode === 1) {
      intro = '沿着小说的进程阅读';
      controls =
        '<p class="source-note">按小说回目分段；小说顺序不等于严格的历史编年。</p><div class="narrative-path">' +
        D.readingGroups
          .map(
            (t, i) =>
              `<a href="#/stories?group=${i}"><span>${String(i + 1).padStart(2, '0')}</span><strong>${t}</strong><small>第 ${i * 10 + 1}–${i * 10 + 10} 回 →</small></a>`,
          )
          .join('') +
        '</div>';
    } else if (state.mode === 2) {
      intro = '从人物进入故事';
      const names = [...new Set(D.chapters.flatMap((c) => c.people))].sort((a, b) =>
        a.localeCompare(b, 'zh-CN'),
      );
      controls = `<label class="story-select">选择人物<select id="story-person"><option value="">全部人物线索</option>${names.map((n) => `<option ${n === state.person ? 'selected' : ''}>${esc(n)}</option>`).join('')}</select></label><p class="source-note">按本回导读列出的人物筛选；完整姓名命中可使用全站原文检索。</p>`;
      if (state.person) rows = rows.filter((c) => c.people.includes(state.person));
    } else {
      const themes = window.SANGUO_STORY_THEMES,
        theme = themes.find((t) => t.id === state.theme) || themes[0];
      state.theme = theme.id;
      intro = '循着一个主题读三国';
      controls = `<div class="theme-tabs">${themes.map((t) => `<button class="btn ${t.id === state.theme ? 'btn-primary' : ''}" data-theme="${t.id}" aria-pressed="${t.id === state.theme}">${t.title}</button>`).join('')}</div><p>${theme.description}</p><p class="source-note">本站编辑阅读路径；同一回可属于多个主题。</p>`;
      rows = rows.filter((c) => theme.chapters.includes(c.number));
    }
    const size = 10,
      pages = Math.max(1, Math.ceil(rows.length / size));
    state.page = Math.min(state.page, pages);
    url();
    const specials =
      state.mode === 0 && !titlesOnly && !scoped && (state.group === 12 || q) ? independentStories(q) : [];
    const hasResults = state.mode !== 1 || Boolean(q);
    const resultCount = hasResults
      ? `<p class="result-count">${rows.length} 回${specials.length ? ' · ' + specials.length + ' 个独立故事' : ''}${q ? ` · <a class="text-link" href="#/search?q=${encodeURIComponent(q)}">也查原文 →</a>` : ''}</p>`
      : '';
    const results = hasResults
      ? `${rows
          .slice((state.page - 1) * size, state.page * size)
          .map((c) => chapterArticle(c, c.number - 1))
          .join(
            '',
          )}${specials.map(storyLink).join('')}${!rows.length && !specials.length ? '<div class="empty-state"><p>没有找到对应回目，试试更短的词，或清除筛选。</p><button class="btn" id="story-reset">清除筛选</button></div>' : ''}${pages > 1 ? `<div class="library-pagination"><button class="btn" id="story-prev" ${state.page === 1 ? 'disabled' : ''}>上一页</button><span>${state.page} / ${pages}</span><button class="btn" id="story-next" ${state.page === pages ? 'disabled' : ''}>下一页</button></div>` : ''}`
      : '';
    const extra = searching
      ? searchOptions(D.readingGroups)
      : state.mode === 0 && state.group !== 12
        ? window.SANGUO_LIBRARY.editionNotes()
        : '';
    const host = document.getElementById('story-results');
    host.innerHTML = `<div class="story-results-heading"><h2>${intro}</h2>${resultCount}${extra}</div>${controls}${results}`;
    host.querySelector('.story-scopes')?.addEventListener('change', ({ target }) => {
      state.range = Number(host.querySelector('#story-range').value);
      state.titlesOnly = host.querySelector('#story-titles').checked;
      state.page = 1;
      draw();
      document.getElementById(target.id).focus({ preventScroll: true });
    });
    host.querySelectorAll('[data-theme]').forEach(
      (b) =>
        (b.onclick = () => {
          state.theme = b.dataset.theme;
          state.page = 1;
          url();
          draw();
        }),
    );
    host.querySelector('#story-person')?.addEventListener('change', (e) => {
      state.person = e.target.value;
      state.page = 1;
      url();
      draw();
    });
    for (const [id, d] of [
      ['prev', -1],
      ['next', 1],
    ])
      host.querySelector('#story-' + id)?.addEventListener('click', () => {
        state.page += d;
        draw();
        host.scrollIntoView({ block: 'start' });
      });
    host.querySelector('#story-reset')?.addEventListener('click', () => {
      state.person = '';
      const input = document.getElementById('story-search');
      input.value = '';
      input.oninput();
      input.focus();
    });
  }
  function mount() {
    const historyCatalog = document.getElementById('history-catalog');
    if (historyCatalog) return window.SANGUO_HISTORY.catalog(historyCatalog);
    const input = document.querySelector('#story-search-form input');
    const modes = document.querySelectorAll('.story-toolbar [data-mode]');
    modes.forEach(
      (button) =>
        (button.onclick = () => {
          const mode = button.dataset.mode;
          const term = input.value.trim();
          if (mode === '4') {
            location.hash =
              '/map?' +
              (term
                ? 'q=' + encodeURIComponent(term)
                : state.group === 12
                  ? 'place=赤壁'
                  : 'group=' + state.group);
            return;
          }
          state.mode = Number(mode);
          state.page = 1;
          modes.forEach((x) => {
            if (x.dataset.mode !== '4') x.setAttribute('aria-pressed', x === button);
          });
          draw();
        }),
    );
    const search = () => {
      state.q = input.value.trim();
      if (!state.q) {
        state.range = -1;
        state.titlesOnly = false;
      }
      state.page = 1;
      draw();
    };
    input.form.onsubmit = (e) => {
      e.preventDefault();
      search();
    };
    input.oninput = search;
    const picker = document.getElementById('story-group');
    picker.onchange = () => document.querySelector(`[data-group="${picker.value}"]`).click();
    document.querySelectorAll('[data-group]').forEach(
      (b) =>
        (b.onclick = () => {
          state.group = Number(b.dataset.group);
          picker.value = b.dataset.group;
          state.q = '';
          input.value = '';
          state.page = 1;
          document.querySelectorAll('[data-group]').forEach((x) => {
            x.classList.toggle('active', x === b);
            x.setAttribute('aria-pressed', x === b);
          });
          url();
          draw();
        }),
    );
    draw();
  }
  return { page, mount };
})();
