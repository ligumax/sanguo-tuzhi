window.SANGUO_SEARCH = (() => {
  const esc = window.SANGUO_READING.esc;
  let indexPromise;
  const index = () =>
    indexPromise ||
    (indexPromise = fetch('data/public/search-index.json')
      .then((r) => {
        if (!r.ok) throw Error();
        return r.json();
      })
      .catch((e) => {
        indexPromise = null;
        throw e;
      }));
  // Search both orthographies but highlight the actual spelling in this edition.
  function spellings(query) {
    const groups = [
      ['长坂', '长阪'],
      ['孙綝', '孙𬘭'],
      ['段珪', '段圭'],
      ['钟会', '锺会'],
      ['朱儁', '朱隽'],
      ['费祎', '费袆'],
    ];
    const pair = groups.find((group) => group.some((s) => query.includes(s)));
    if (!pair) return [query];
    const [a, b] = pair;
    return [query, query.includes(a) ? query.replaceAll(a, b) : query.replaceAll(b, a)];
  }
  const keyword = (query) =>
    (query.get('q') || '')
      .trim()
      .slice(0, 80)
      .replace(/[\uD800-\uDBFF]$/, '');
  function page() {
    const q = keyword(new URLSearchParams(location.hash.split('?')[1] || ''));
    return `<section class="container section search-results"><span class="eyebrow">人物 · 专题 · 故事 · 原文 · 山河</span><h1>在三国里找一找</h1><form class="search-large" id="page-search" role="search"><input name="q" type="search" maxlength="80" aria-label="搜索关键词" value="${esc(q)}" placeholder="姓名、回目或原文中的一句话"><button class="btn btn-primary">搜索</button></form><div id="search-output" aria-live="polite"></div></section>`;
  }
  function highlight(text, q) {
    return text
      .split(q)
      .map(esc)
      .join(`<mark>${esc(q)}</mark>`);
  }
  function mount() {
    const query = new URLSearchParams(location.hash.split('?')[1] || ''),
      q = keyword(query),
      host = document.getElementById('search-output');
    if (!q) {
      host.innerHTML =
        '<p class="muted">输入关键词，也可以从这些线索出发。</p><div class="chips">' +
        ['孔明', '草船借箭', '梅林', '洛阳']
          .map((s) => `<a class="chip" href="#/search?q=${encodeURIComponent(s)}">${s}</a>`)
          .join('') +
        '</div>';
      return;
    }
    const people = window.SANGUO_PEOPLE.people.filter((p) =>
      [p.name, p.rosterName, p.zi, ...p.aliases, p.intro].join(' ').includes(q),
    );
    const stories = independentStories(q);
    const chapters = window.SANGUO_DATA.chapters.filter((c) => window.SANGUO_READER.matchesChapter(c, q));
    const places = window.SANGUO_MAP_DATA.places.filter((p) => [p.name, ...p.aliases].join(' ').includes(q));
    const topics = window.SANGUO_TOPICS_UI.findQuestions(q);
    host.innerHTML = `<p class="result-count">“${esc(q)}” · ${topics.length} 个专题、${stories.length} 个独立故事、${people.length} 个人物、${chapters.length} 回导读、${places.length} 处地点</p>${stories.length ? '<h2>独立故事</h2>' + stories.map(storyLink).join('') : ''}${topics.length ? `<h2>问题专题</h2><div class="search-topics">${topics.map(({ topic, href, excerpt }) => `<a class="search-hit" href="${esc(href)}"><h3>${highlight(topic.title, q)}</h3><p>${highlight(excerpt, q)}</p><span class="text-link">阅读专题 →</span></a>`).join('')}</div>` : ''}${
      people.length
        ? `<h2>人物</h2><div class="search-people">${people
            .slice(0, 12)
            .map(
              (p) =>
                `<a class="search-person" href="#/person/${p.id}"><strong>${highlight(p.displayName || p.name, q)}</strong><span>${esc(p.zi ? '字 ' + p.zi : window.SANGUO_PEOPLE_UI.status(p))}</span><small>${esc(p.intro)}</small></a>`,
            )
            .join(
              '',
            )}</div>${people.length > 12 ? `<a class="context-link" href="#/people?view=all&q=${encodeURIComponent(q)}">查看全部 ${people.length} 个人物 →</a>` : ''}`
        : ''
    }${
      chapters.length
        ? `<h2>回目与导读</h2>${chapters
            .slice(0, 10)
            .map(
              (c) =>
                `<a class="context-link" href="#/story/chapter-${c.number}">第${c.number}回 · ${highlight(c.title, q)} →</a>`,
            )
            .join(
              '',
            )}${chapters.length > 10 ? `<a class="context-link" href="#/stories?q=${encodeURIComponent(q)}">查看全部 ${chapters.length} 回 →</a>` : ''}`
        : ''
    }${places.length ? `<h2>地点</h2><div class="chips">${places.map((p) => `<a class="chip" href="#/map?place=${encodeURIComponent(p.name)}">${esc(p.name)} →</a>`).join('')}</div>` : ''}<h2 class="search-text-heading">原著全文</h2><p class="source-note">检索《三国演义》120回正文；文本仍在校订。点击结果可直接定位并高亮关键词。</p><div id="fulltext-results" aria-busy="true"><p role="status">正在检索原文…</p></div><a class="context-link" href="#/stories?book=history&q=${encodeURIComponent(q)}">在《三国志》65卷目录中查找 →</a>`;
    const target = host.querySelector('#fulltext-results');
    async function search() {
      try {
        target.setAttribute('aria-busy', 'true');
        const data = await index();
        if (!target.isConnected) return;
        const terms = spellings(q);
        const rows = data.pages.flatMap((p) => {
          const hit = terms.find((word) => p.text.includes(word));
          return hit ? [{ ...p, hit }] : [];
        });
        let current = Math.max(
          0,
          Math.min(Math.ceil(rows.length / 12) - 1, Math.floor(Number(query.get('p')) || 1) - 1),
        );
        const size = 12;
        function draw() {
          const params = new URLSearchParams({ q });
          if (current) params.set('p', current + 1);
          history.replaceState(null, '', '#/search?' + params);
          target.innerHTML = `<p class="result-count">${rows.length} 节命中 · 每页显示 ${size} 条${terms.length > 1 ? ` · 含“${esc(terms[1])}”的写法` : ''}</p>${
            rows
              .slice(current * size, (current + 1) * size)
              .map((p) => {
                const i = p.text.indexOf(p.hit),
                  snippet = p.text
                    .slice(Math.max(0, i - 45), i + p.hit.length + 100)
                    .replace(/^[\uDC00-\uDFFF]|[\uD800-\uDBFF]$/g, '');
                return `<a class="search-hit" href="#/story/chapter-${p.chapter}?section=${p.section}&highlight=${encodeURIComponent(p.hit)}"><span class="eyebrow">第 ${p.chapter} 回 · 阅读第 ${p.section} 节</span><h3>${esc(window.SANGUO_DATA.chapters[p.chapter - 1].title)}</h3><p>…${highlight(snippet, p.hit)}…</p></a>`;
              })
              .join('') ||
            '<div class="empty-state"><p>原文中没有找到这个词。可尝试姓名、简体字或更短的词组。</p></div>'
          }${rows.length > size ? `<div class="library-pagination"><button class="btn" id="search-prev" ${current === 0 ? 'disabled' : ''}>上一页</button><span>${current + 1} / ${Math.ceil(rows.length / size)}</span><button class="btn" id="search-next" ${(current + 1) * size >= rows.length ? 'disabled' : ''}>下一页</button></div>` : ''}`;
          for (const [id, d] of [
            ['prev', -1],
            ['next', 1],
          ])
            target.querySelector('#search-' + id)?.addEventListener('click', () => {
              current += d;
              draw();
              document.querySelector('.search-text-heading').scrollIntoView({ block: 'start' });
            });
        }
        draw();
      } catch {
        if (target.isConnected) {
          target.innerHTML = '<p>原文索引未能加载。</p><button class="btn" id="retry-search">重试</button>';
          target.querySelector('button').onclick = search;
        }
      } finally {
        target.setAttribute('aria-busy', 'false');
      }
    }
    search();
  }
  return { page, mount };
})();
