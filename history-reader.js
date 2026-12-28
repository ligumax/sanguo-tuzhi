window.SANGUO_HISTORY = (function historyModule() {
  const { esc, preference } = window.SANGUO_READING;
  const books = ['魏书', '蜀书', '吴书'];
  const defaultCatalog = '#/stories?book=history';
  const number = (n) => {
    const digits = '〇一二三四五六七八九';
    return n < 10
      ? digits[n]
      : (n >= 20 ? digits[Math.floor(n / 10)] : '') + '十' + (digits[n % 10] === '〇' ? '' : digits[n % 10]);
  };
  const params = () => new URLSearchParams(location.hash.split('?')[1]);
  const bounded = (value, max) => Math.max(1, Math.min(Number.parseInt(value, 10) || 1, max));
  let catalogRequest;
  let cachedVolume;
  async function json(path) {
    const response = await fetch(path);
    if (!response.ok) throw Error('无法读取');
    return response.json();
  }
  function volumes() {
    if (!catalogRequest)
      catalogRequest = json('data/public/volumes.json').catch((error) => {
        catalogRequest = null;
        throw error;
      });
    return catalogRequest;
  }
  function readerLink(volume, section, page, from) {
    const query = new URLSearchParams();
    if (section > 1) query.set('s', section);
    if (page > 1) query.set('p', page);
    if (from && from !== defaultCatalog) query.set('from', from.slice(1));
    return `#/history/${volume}${query.size ? '?' + query : ''}`;
  }
  function loadError(host, retry) {
    if (!host.isConnected) return;
    host.setAttribute('aria-busy', 'false');
    host.innerHTML =
      '<div class="empty-state"><p role="alert">读本暂时未能载入。</p><button class="btn">重新读取</button> <a class="text-link" href="#/stories">返回故事馆</a></div>';
    host.querySelector('button').onclick = retry;
  }
  function directoryPage() {
    return `<header class="history-banner"><div class="container history-banner-copy">
      <h1>三国志</h1><p>陈寿 撰 <span>·</span> 裴松之 注 <span>·</span> 六十五卷</p>
    </div></header>
      <section class="container history-catalog-shell" id="history-catalog" aria-label="三国志目录" aria-busy="true"><p role="status">正在翻开《三国志》…</p></section>`;
  }
  function volumeName(v) {
    return v.title.slice(v.title.indexOf(' ') + 1);
  }
  function locationInBook(n) {
    return '卷' + number(n);
  }
  function entryTitle(entry, volumeTitle) {
    const names = entry.people || [];
    if (entry.title === volumeTitle) return names.join('、') || '卷首';
    const heading = entry.title.replace(/\s/gu, '');
    return names.some((name) => !heading.includes(name)) ? names.join('、') : entry.title;
  }
  function catalogHtml() {
    return `<div class="chronicle-directory">
      <div class="story-controls">
        ${window.SANGUO_LIBRARY.books('history')}
        <div class="story-toolbar chronicle-modes" role="group" aria-label="浏览方式">
        <button type="button" data-list="volumes"><img src="assets/icons/book.svg" alt="">全书卷目</button>
        <button type="button" data-list="people"><img src="assets/icons/person.svg" alt="">人物索引</button></div>
        <form class="story-search" role="search" aria-label="三国志检索"><input type="search" id="library-search" maxlength="80">
          <button type="submit" aria-label="搜索"><img src="assets/icons/search.svg" alt=""></button></form></div>
      <div class="catalog-scope"><nav class="kingdoms" aria-label="分书筛选">${['all', ...books].map((b) => `<button type="button" data-kingdom="${b}">${b === 'all' ? '全书' : b}</button>`).join('')}</nav>
        <span id="library-count" role="status" aria-live="polite"></span></div>
      <div id="library-rows"></div>
      <nav class="library-pagination" aria-label="目录翻页"><button class="btn" id="library-prev">上一页</button><span id="library-page"></span><button class="btn" id="library-next">下一页</button></nav>
      <details class="catalog-edition"><summary>读史与版本说明</summary><p>三书按卷编排，合传中可以按人选读。陈寿正文中的注码可展开裴松之注或底本异文，各卷末尾可查固定版本及署名。</p><a class="text-link" href="#/about">查看来源与阅读说明 →</a></details></div>`;
  }
  function catalogOverview(rows, origin) {
    return `<div class="book-folios">${books
      .map((book, i) => {
        const range = rows.filter((v) => v.section === book);
        const start = range[0].volume,
          end = range.at(-1).volume;
        const destination =
          origin.split('?')[0] + '?' + new URLSearchParams({ book: 'history', range: book });
        return `<section class="book-folio folio-${i}"><header class="folio-heading"><a class="folio-open" href="${esc(destination)}" aria-label="查看${book}全部${range.length}卷">
        <div><h2>${book}</h2><span>${range.length} 卷</span></div><small class="folio-range">${locationInBook(start)} 至 ${locationInBook(end)}</small><span class="folio-action">查看全部 →</span></a></header>
        <ol class="folio-list">${range
          .slice(0, 5)
          .map(
            (v) =>
              `<li><a class="chronicle-enter" href="${esc(readerLink(v.volume, 1, 1, origin))}"><small>${locationInBook(v.volume)}</small><span><strong>${esc(volumeName(v))}</strong><span class="folio-names">${esc(v.subjects.slice(0, 3).join('、'))}${v.subjects.length > 3 ? '等' : ''}</span></span></a></li>`,
          )
          .join('')}</ol></section>`;
      })
      .join('')}</div>`;
  }
  function volumeRow(v, q, matchesName, origin) {
    const hits = q
      ? v.sections
          .map((s, i) => ({ s, i }))
          .filter(({ s }) => s.title.includes(q) || s.people?.some(matchesName))
      : [];
    const section = hits.length === 1 ? hits[0].i + 1 : 1;
    const detail =
      hits.length === 1 ? '定位至 ' + entryTitle(hits[0].s, volumeName(v)) : v.subjects.join('、');
    return `<article class="library-row chronicle-row"><a class="chronicle-enter" href="${esc(readerLink(v.volume, section, 1, origin))}">
      <small>${locationInBook(v.volume)}</small><div><h3>${esc(volumeName(v))}</h3><p>${esc(detail)}</p></div><span aria-hidden="true">→</span></a></article>`;
  }
  function groupedResults(list, peopleMode, q, matchesName, origin) {
    return books
      .map((book, i) => {
        const volumes = list.filter((row) => row.v.section === book);
        if (!volumes.length) return '';
        return `<section class="catalog-group folio-${i}"><h2 class="catalog-group-title">${book}</h2>${volumes
          .map(({ v, people }) => {
            if (!peopleMode) return volumeRow(v, q, matchesName, origin);
            const fromVolume = origin + '&at=' + v.volume;
            return `<section class="people-volume" data-volume="${v.volume}"><h3><a href="${esc(readerLink(v.volume, 1, 1, fromVolume))}"><small>${locationInBook(v.volume)}</small>${esc(volumeName(v))}</a></h3>
          <div class="volume-names">${people.map(({ name, s }) => `<a class="chronicle-person" href="${esc(readerLink(v.volume, s, 1, fromVolume))}">${esc(name)}</a>`).join('')}</div></section>`;
          })
          .join('')}</section>`;
      })
      .join('');
  }
  async function catalog(host) {
    const path = location.hash.split('?')[0];
    const query = params();
    let rows;
    try {
      rows = await volumes();
    } catch {
      loadError(host, () => catalog(host));
      return;
    }
    if (!host.isConnected) return;
    document.title = '三国志目录 · 三国图志';
    let range = books.includes(query.get('range')) ? query.get('range') : 'all';
    let peopleMode = query.get('view') === 'people';
    let pageNo = bounded(query.get('p'), 1000);
    host.innerHTML = catalogHtml();
    host.setAttribute('aria-busy', 'false');
    const input = host.querySelector('#library-search');
    const results = host.querySelector('#library-rows');
    input.value = (query.get('q') || '').slice(0, 80);
    const indexed = rows.map((v) => ({
      v,
      people: v.sections.flatMap((entry, i) => (entry.people || []).map((name) => ({ name, s: i + 1 }))),
    }));
    function draw(restorePosition = false) {
      const q = input.value.trim();
      const aliases = new Set(
        q
          ? window.SANGUO_PEOPLE.people
              .filter((p) => p.zi === q || p.aliases.includes(q))
              .map((p) => p.shortName)
          : [],
      );
      const matchesName = (name) => name.includes(q) || aliases.has(name);
      const ordinal = q.match(/^(?:第|卷)?\s*(\d+|[一二三四五六七八九十]+)\s*卷?$/);
      const inRange = indexed.filter(({ v }) => range === 'all' || v.section === range);
      const list = peopleMode
        ? inRange
            .map(({ v, people }) => ({ v, people: people.filter(({ name }) => matchesName(name)) }))
            .filter((r) => r.people.length)
        : inRange.filter(
            ({ v, people }) =>
              !q ||
              (ordinal
                ? v.volume === Number(ordinal[1]) || number(v.volume) === ordinal[1]
                : v.title.includes(q) ||
                  v.subjects.some(matchesName) ||
                  people.some(({ name }) => matchesName(name)) ||
                  v.sections.some((s) => s.title.includes(q))),
          );
      const count = peopleMode ? list.reduce((n, r) => n + r.people.length, 0) : list.length;
      const volumesPerPage = 10;
      const pages = peopleMode ? 1 : Math.max(1, Math.ceil(count / volumesPerPage));
      let at;
      if (restorePosition && peopleMode && count) {
        at = list.find(({ v }) => v.volume === Number(query.get('at')))?.v.volume;
      }
      pageNo = bounded(pageNo, pages);
      const overview = !peopleMode && !q && range === 'all' && pageNo === 1;
      const state = new URLSearchParams({ book: 'history' });
      if (peopleMode) state.set('view', 'people');
      if (range !== 'all') state.set('range', range);
      if (q) state.set('q', q);
      if (pageNo > 1) state.set('p', pageNo);
      const origin = path + '?' + state;
      window.history.replaceState(null, '', at ? origin + '&at=' + at : origin);
      const placeholder = peopleMode ? '搜索人名或字，如赵云、子龙' : '搜索卷名、人名或卷号';
      input.placeholder = peopleMode ? '搜索人物' : '搜索卷目';
      input.title = placeholder;
      input.setAttribute('aria-label', placeholder);
      host
        .querySelectorAll('[data-list]')
        .forEach((b) => b.setAttribute('aria-pressed', (b.dataset.list === 'people') === peopleMode));
      host
        .querySelectorAll('[data-kingdom]')
        .forEach((b) => b.setAttribute('aria-pressed', b.dataset.kingdom === range));
      const total = count + (peopleMode ? ' 个人物条目' : ' 卷');
      host.querySelector('#library-count').textContent = (q ? '找到 ' : '共 ') + total;
      if (overview) results.innerHTML = catalogOverview(rows, origin);
      else if (list.length) {
        const start = (pageNo - 1) * volumesPerPage;
        const visible = peopleMode ? list : list.slice(start, start + volumesPerPage);
        results.innerHTML = groupedResults(visible, peopleMode, q, matchesName, origin);
      } else {
        results.innerHTML =
          '<div class="empty-state"><p>没有找到对应条目。</p><button class="btn">清除筛选</button></div>';
        results.querySelector('button').onclick = () => {
          range = 'all';
          input.value = '';
          pageNo = 1;
          draw();
          input.focus();
        };
      }
      host.querySelector('#library-page').textContent = `${pageNo} / ${pages}`;
      host.querySelector('.library-pagination').hidden = overview || pages === 1;
      host.querySelector('#library-prev').disabled = pageNo === 1;
      host.querySelector('#library-next').disabled = pageNo === pages;
      if (at)
        results
          .querySelector(`[data-volume="${at}"]`)
          .scrollIntoView({ block: 'start', behavior: 'instant' });
    }
    results.onclick = (event) => {
      const link = event.target.closest('.people-volume a');
      if (!link || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      const state = params();
      state.set('at', link.closest('.people-volume').dataset.volume);
      window.history.replaceState(null, '', path + '?' + state);
    };
    input.form.onsubmit = (e) => {
      e.preventDefault();
      pageNo = 1;
      draw();
    };
    input.oninput = () => {
      pageNo = 1;
      draw();
    };
    host.querySelectorAll('[data-list]').forEach(
      (b) =>
        (b.onclick = () => {
          peopleMode = b.dataset.list === 'people';
          pageNo = 1;
          draw();
        }),
    );
    host.querySelectorAll('[data-kingdom]').forEach(
      (b) =>
        (b.onclick = () => {
          range = b.dataset.kingdom;
          pageNo = 1;
          draw();
        }),
    );
    for (const [id, d] of [
      ['prev', -1],
      ['next', 1],
    ])
      host.querySelector('#library-' + id).onclick = () => {
        pageNo += d;
        draw();
        host.querySelector('.catalog-scope').scrollIntoView({ block: 'start' });
      };
    draw(true);
  }
  function page() {
    return '<section class="container chronicle-reader" id="history-reader" aria-label="三国志站内读本" aria-busy="true"><p role="status">正在翻开卷册…</p></section>';
  }
  function paginate(paragraphs) {
    const pages = [[]];
    let weight = 0;
    for (const paragraph of paragraphs) {
      const length = paragraph.reduce(
        (n, run) => n + (typeof run === 'string' ? run.length : Math.min(120, Object.values(run)[0].length)),
        0,
      );
      if (weight && weight + length > 1600) {
        pages.push([]);
        weight = 0;
      }
      pages.at(-1).push(paragraph);
      weight += length;
    }
    return pages;
  }
  // Add visual breaks at sentence endings while preserving the transcription exactly.
  function typeset(text) {
    if (text.length < 380) return esc(text);
    const pieces = [];
    let start = 0;
    for (const end of text.matchAll(/[。！？][”’」』）》]*/gu)) {
      const stop = end.index + end[0].length;
      if (stop - start >= 180 && text.length - stop >= 60) {
        pieces.push(esc(text.slice(start, stop)));
        start = stop;
      }
    }
    pieces.push(esc(text.slice(start)));
    return pieces.join('<br class="chronicle-break">');
  }
  function paragraphsHtml(paragraphs) {
    let n = 0;
    return paragraphs
      .map((paragraph) => {
        const notes = [],
          hasBody = paragraph.some((run) => typeof run === 'string');
        const text = paragraph
          .map((run) => {
            if (typeof run === 'string') return typeset(run);
            const label = run.variant ? '底本异文' : '裴注';
            n++;
            const id = 'history-note-' + n;
            const content = run.note || run.variant;
            const back =
              hasBody && content.length >= 380
                ? '<button class="note-return" type="button">收起并返回注码 ↑</button>'
                : '';
            notes.push(
              `<details class="chronicle-note" id="${id}" ${hasBody ? 'hidden' : 'open'}><summary>${label} ${n}</summary><div>${typeset(content)}</div>${back}</details>`,
            );
            return hasBody
              ? `<sup><button class="chronicle-call" type="button" data-note="${id}" aria-expanded="false" aria-controls="${id}" aria-label="${label}${n}">${n}</button></sup>`
              : '';
          })
          .join('');
        return `<div class="chronicle-paragraph">${hasBody ? `<p>${text}</p>` : ''}${notes.length ? `<div class="chronicle-notes">${notes.join('')}</div>` : ''}</div>`;
      })
      .join('');
  }
  // Follow a cited phrase into the text or its original annotation.
  function revealCitation(host, phrase) {
    if (!phrase || phrase.length > 80) return;
    const nodes = document.createTreeWalker(host.querySelector('.chronicle-prose'), NodeFilter.SHOW_TEXT);
    let node;
    while ((node = nodes.nextNode())) {
      const at = node.data.indexOf(phrase);
      if (at < 0 || !node.parentElement.closest('.chronicle-paragraph>p,.chronicle-note>div')) continue;
      const note = node.parentElement.closest('.chronicle-note');
      if (note) {
        note.hidden = false;
        note.open = true;
      }
      const range = document.createRange();
      range.setStart(node, at);
      range.setEnd(node, at + phrase.length);
      const mark = document.createElement('mark');
      range.surroundContents(mark);
      mark.scrollIntoView({ block: 'center' });
      break;
    }
  }
  async function read(n) {
    const host = document.getElementById('history-reader');
    const query = params();
    const origin = query.get('from') || '';
    const from = /^\/stories\?book=history(?:&|$)/.test(origin) ? '#' + origin : defaultCatalog;
    try {
      const list = await volumes();
      const volume = list[n - 1];
      if (!cachedVolume || cachedVolume.volume !== n) {
        const body = await json(volume.textPath);
        if (!host.isConnected) return;
        cachedVolume = body;
      }
      if (!host.isConnected) return;
      const body = cachedVolume;
      const s = bounded(query.get('s'), body.sections.length);
      const section = body.sections[s - 1];
      const pages = paginate(section.paragraphs);
      const p = bounded(query.get('p'), pages.length);
      const href = (v, sec = 1, pg = 1) => esc(readerLink(v, sec, pg, from));
      const book = volume.section,
        title = volume.title.split(' ').slice(1).join(' ');
      const previous =
        p > 1
          ? [n, s, p - 1, '上一页']
          : s > 1
            ? [
                n,
                s - 1,
                paginate(body.sections[s - 2].paragraphs).length,
                '上一篇 · ' + entryTitle(body.sections[s - 2], title),
              ]
            : null;
      const next =
        p < pages.length
          ? [n, s, p + 1, '下一页']
          : s < body.sections.length
            ? [n, s + 1, 1, '下一篇 · ' + entryTitle(body.sections[s], title)]
            : null;
      const pageLink = (v, back) =>
        v ? `<a href="${href(...v.slice(0, 3))}">${back ? '← ' : ''}${esc(v[3])}${back ? '' : ' →'}</a>` : '';
      const credit = window.SANGUO_CREDITS.find((c) => c.id === body.source.creditId);
      const activeTitle = entryTitle(section, title);
      host.innerHTML = `<nav class="chronicle-crumb" aria-label="阅读位置"><a href="${esc(from)}">← 三国志目录</a><span>${book} · ${locationInBook(n)}</span><span>${esc(title)}</span></nav>
        <div class="chronicle-spread"><aside class="chronicle-side"><details class="chronicle-toc"><summary>卷内目录 <span>${body.sections.length} 篇</span></summary><nav aria-label="本卷篇目">${body.sections.map((entry, i) => `<a href="${href(n, i + 1)}" ${i + 1 === s ? 'aria-current="page"' : ''}>${esc(entryTitle(entry, title))}${entry.parent && !entry.title.includes(entry.parent) ? `<small>${esc(entry.parent)}</small>` : ''}</a>`).join('')}</nav></details>
        <nav class="chronicle-volumes" aria-label="卷间翻阅">${n > 1 ? `<a href="${href(n - 1)}">← 上一卷</a>` : ''}${n < 65 ? `<a href="${href(n + 1)}">下一卷 →</a>` : ''}</nav></aside>
        <article class="chronicle-leaf"><header class="chronicle-leaf-head"><div><h1>${esc(activeTitle)}</h1>${activeTitle !== section.title && section.title !== title ? `<p>底本篇题「${esc(section.title)}」</p>` : ''}<p>${section.parent ? `${esc(section.parent)} · ` : ''}陈寿 撰　裴松之 注</p></div>
        <div class="chronicle-reading-tools">${pages.length > 1 ? `<select id="history-page" aria-label="跳到本篇阅读页">${pages.map((_, i) => `<option value="${i + 1}" ${i + 1 === p ? 'selected' : ''}>第 ${i + 1} / ${pages.length} 页</option>`).join('')}</select>` : ''}<button class="btn" id="history-font" type="button" aria-pressed="false">大字阅读</button></div></header>
        <div class="chronicle-prose">${paragraphsHtml(pages[p - 1])}</div>
        <nav class="chronicle-pager" aria-label="接续阅读">${pageLink(previous, true) || (n > 1 ? `<a href="${href(n - 1)}">← 上一卷</a>` : '<span></span>')}${pageLink(next, false) || (n < 65 ? `<a href="${href(n + 1)}">下一卷 →</a>` : `<a href="${esc(from)}">返回目录 →</a>`)}</nav>
        <details class="chronicle-source"><summary>底本与署名</summary><p>《三国志》卷${number(n)}，${esc(title)}。${esc(credit.description)}</p>
        <a href="${esc(body.source.revisionUrl)}" target="_blank" rel="noopener">固定底本 #${body.revision} ↗</a> · <a href="${esc(body.source.contributorsUrl)}" target="_blank" rel="noopener">贡献者 ↗</a>${credit.links.map((l) => ` · <a href="${esc(l.url)}" target="_blank" rel="noopener">${esc(l.label)} ↗</a>`).join('')}</details></article></div>`;
      host.setAttribute('aria-busy', 'false');
      document.title = `${activeTitle} · 三国志卷${number(n)} · 三国图志`;
      const toc = host.querySelector('.chronicle-toc');
      const revealCurrent = () => {
        if (!toc.open) return;
        const nav = toc.querySelector('nav'),
          link = nav.querySelector('[aria-current]');
        const offset = link.getBoundingClientRect().top - nav.getBoundingClientRect().top;
        if (offset < 0 || offset + link.offsetHeight > nav.clientHeight)
          nav.scrollTop += offset - (nav.clientHeight - link.offsetHeight) / 2;
      };
      toc.ontoggle = revealCurrent;
      toc.open = window.matchMedia('(min-width: 821px)').matches;
      revealCurrent();
      host.querySelector('#history-page')?.addEventListener('change', (e) => {
        location.hash = readerLink(n, s, Number(e.target.value), from);
      });
      const font = host.querySelector('#history-font');
      const setFont = (large) => {
        host.classList.toggle('large-print', large);
        font.setAttribute('aria-pressed', large);
        font.textContent = large ? '恢复字号' : '大字阅读';
      };
      setFont(preference('large'));
      font.onclick = () => {
        const large = !preference('large');
        preference('large', large);
        setFont(large);
      };
      host.querySelectorAll('[data-note]').forEach((b) => {
        const note = document.getElementById(b.dataset.note);
        b.onclick = () => {
          note.hidden = false;
          note.open = !note.open;
          if (note.open) note.querySelector('summary').focus();
        };
        note.ontoggle = () => {
          if (!note.open && note.contains(document.activeElement)) b.focus();
          b.setAttribute('aria-expanded', note.open);
          note.hidden = !note.open;
        };
        note.querySelector('.note-return')?.addEventListener('click', () => {
          note.open = false;
          b.focus();
          b.scrollIntoView({ block: 'center' });
        });
      });
      revealCitation(host, query.get('find'));
    } catch {
      loadError(host, () => read(n));
    }
  }
  return { directoryPage, catalog, page, read };
})();
