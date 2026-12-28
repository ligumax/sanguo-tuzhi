window.SANGUO_READER = (() => {
  const escape = (value) =>
    String(value).replace(
      /[&<>"']/g,
      (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c],
    );
  const catalog = () => window.SANGUO_DATA.chapters;
  const chineseNumber = (n) => {
    const digit = '零一二三四五六七八九',
      tens = Math.floor((n % 100) / 10);
    const prefix = n >= 100 ? '一百' + (n > 100 && n < 110 ? '零' : '') : '';
    return (
      prefix + (tens ? (tens === 1 && n < 100 ? '' : digit[tens]) + '十' : '') + (n % 10 ? digit[n % 10] : '')
    );
  };
  function matchesChapter(c, query, guide = true) {
    const q = query.trim();
    const ordinal = q.match(/^(?:第\s*)?([0-9０-９]+|[一二三四五六七八九十百零〇]+)\s*回?$/u);
    if (ordinal) {
      const chapterNumber = ordinal[1].normalize('NFKC').replaceAll('〇', '零');
      if (/^\d+$/.test(chapterNumber)) return Number(chapterNumber) === c.number;
      if (q.includes('回') || q.startsWith('第')) return chapterNumber === chineseNumber(c.number);
    }
    return [c.title, c.alternateTitle, ...(guide ? [c.desc, ...c.people, ...c.stories] : [])]
      .join(' ')
      .includes(q);
  }
  const edition = () =>
    new URLSearchParams(location.hash.split('?')[1] || '').get('edition') === 'children'
      ? 'children'
      : 'original';
  const chapterUrl = (n, mode = edition()) =>
    `#/story/chapter-${n}${mode === 'children' ? '?edition=children' : ''}`;
  const modeUrl = (n, mode) => {
    const query = new URLSearchParams(location.hash.split('?')[1] || '');
    if (mode === 'children') query.set('edition', 'children');
    else query.delete('edition');
    return `#/story/chapter-${n}${query.size ? '?' + query : ''}`;
  };
  const link = (n, label) =>
    n > 0 && n <= 120
      ? `<a class="btn" href="${chapterUrl(n)}">${label}</a>`
      : `<span class="muted">${n < 1 ? '全书开篇' : '全书终章'}</span>`;
  const childrenChapter = (n) => window.SANGUO_CHILDREN?.chapters.find((c) => c.number === n);
  function chapterDirectory(number) {
    const chapters = catalog();
    const groups = window.SANGUO_DATA.readingGroups
      .map((title, index) => {
        const entries = chapters.slice(index * 10, index * 10 + 10);
        const first = entries[0].number,
          last = entries[entries.length - 1].number;
        const links = entries
          .map((entry) => {
            const lines = entry.title
              .trim()
              .split(/\s+/u)
              .map((line) => `<span>${escape(line)}</span>`)
              .join(' ');
            return `<a href="${chapterUrl(entry.number, 'original')}" ${entry.number === number ? 'aria-current="page"' : ''}><small>第${entry.number}回</small><span class="toc-couplet">${lines}</span></a>`;
          })
          .join('');
        return `<details name="novel-chapter-groups" ${number >= first && number <= last ? 'open' : ''}>
        <summary><strong>${escape(title)}</strong><small>第${first}–${last}回</small></summary>${links}
      </details>`;
      })
      .join('');
    return `<aside class="novel-toc">
      <div class="novel-toc-heading"><h2>回目目录</h2><small>全${chapters.length}回</small></div>
      <button type="button" class="novel-toc-toggle" aria-expanded="false" aria-controls="novel-toc-list">回目目录 <small>第${number}回</small></button>
      <nav id="novel-toc-list" aria-label="三国演义回目目录">${groups}</nav>
    </aside>`;
  }
  function revealCurrentChapter() {
    const list = document.getElementById('novel-toc-list');
    if (!list?.clientHeight) return;
    const current = list.querySelector('[aria-current="page"]');
    const group = current.closest('details');
    group.open = true;
    // Scroll the index independently so a deep-linked reading section stays in place.
    list.scrollTop += group.getBoundingClientRect().top - list.getBoundingClientRect().top;
    const clipped = current.getBoundingClientRect().bottom - list.getBoundingClientRect().bottom;
    if (clipped > 0) list.scrollTop += clipped + 4;
  }
  window.matchMedia('(min-width: 821px)').addEventListener('change', () => {
    const toggle = document.querySelector('.novel-toc-toggle');
    if (toggle) {
      toggle.setAttribute('aria-expanded', 'false');
      revealCurrentChapter();
    }
  });
  function page(chapter) {
    const n = chapter.number,
      visual = window.SANGUO_VISUALS.chapter(n),
      adapted = childrenChapter(n);
    const unavailable = edition() === 'children' && !adapted;
    if (unavailable) {
      const q = new URLSearchParams(location.hash.split('?')[1]);
      for (const key of ['edition', 'kidSection', 'demo']) q.delete(key);
      history.replaceState(null, '', '#/story/chapter-' + n + (q.size ? '?' + q : ''));
    }
    const children = edition() === 'children';
    const source = chapter.source,
      credit = window.SANGUO_CREDITS.find((c) => c.id === source.creditId);
    const credits = `<details class="reader-source"><summary>底本、校记与署名</summary>
      <p>${escape(credit.description)}</p>
      ${chapter.alternateTitle ? `<p>本回回目另有“${escape(chapter.alternateTitle)}”的写法。</p>` : ''}
      ${chapter.editionNotes.map((note) => `<p>本回校记 · 底本“${escape(note.original)}”共${note.count}处，本站校为“${escape(note.text)}”。${escape(note.reason)}</p>`).join('')}
      <a class="text-link" href="${escape(source.revisionUrl)}" target="_blank" rel="noopener noreferrer">固定底本 #${source.revision} ↗</a> ·
      <a class="text-link" href="${escape(source.contributorsUrl)}" target="_blank" rel="noopener noreferrer">贡献者记录 ↗</a> ·
      <a class="text-link" href="${escape(credit.links.find((l) => l.url.includes('/by-sa/')).url)}" target="_blank" rel="noopener noreferrer">CC BY-SA 4.0 ↗</a>
      <p>导读和儿童白话版由本站依据小说编写，情节与人物对话不能直接当作史实。</p>
      <a class="context-link" href="#/about">来源与阅读说明 →</a></details>`;
    const guidePeople = chapter.guidePeople || chapter.people.map((name) => ({ name }));
    const cover = children
      ? ''
      : `<figure class="chapter-cover"><img src="${visual.src}" alt="${escape(visual.alt)}" width="1536" height="1024" loading="lazy" decoding="async"><figcaption>${escape(visual.label)} · ${visual.kind === 'chapter-scene' ? '据本回情节创作' : '主题意象'}</figcaption></figure>`;
    const guide = `<aside class="novel-aside">
        <details class="reader-guide"><summary>${children ? '这一回，怎样读<span class="reader-guide-hint">导读与人物线索</span>' : '本回导读'}</summary><div class="reader-guide-body">${cover}<div>
          <p>${escape(chapter.desc)}</p><span class="source-note">本站导读 · 小说情节</span>
          <h3>人物线索</h3><div class="chips">${guidePeople.map(({ name, personId }) => `<a class="chip" href="${personId ? '#/person/' + personId : '#/people?view=all&q=' + encodeURIComponent(name)}">${escape(name)} →</a>`).join('')}</div>
          <h3>回目中的两条线索</h3><ol>${chapter.stories.map((s) => `<li>${escape(s)}</li>`).join('')}</ol>
          ${credits}
          ${window.SANGUO_LIBRARY.citation(chapter)}
          <a class="context-link" href="#/stories?book=history">查找《三国志》纪传 →</a>
          <a class="context-link" href="#/map?chapter=${n}">在地图上查找本回地名 →</a>
        </div></div></details>
      </aside>`;
    const nextChapter =
      children && !childrenChapter(n + 1) && n < 120
        ? `<a class="btn" href="${chapterUrl(n + 1, 'original')}">下一回原文 →</a>`
        : link(n + 1, '下一回 →');
    const endNavigation = `<nav class="reader-navigation reader-end" aria-label="读完继续">${link(n - 1, '← 上一回')}<a class="text-link" href="#/stories?group=${Math.floor((n - 1) / 10)}">返回故事馆</a>${nextChapter}</nav>`;
    const editions = `<nav class="reader-editions" aria-label="阅读版本">
      <a data-reader-edition="original" href="${escape(modeUrl(n, 'original'))}" aria-label="小说原文" ${children ? '' : 'aria-current="page"'}>${children ? '' : '<span class="reader-long-label">小说</span>'}原文</a>
      ${adapted ? `<a data-reader-edition="children" href="${escape(modeUrl(n, 'children'))}" ${children ? 'aria-current="page"' : ''}>${children ? '白话文<span>· 儿童版</span>' : '儿童白话'}</a>` : ''}
      ${n === 1 ? '<a class="pk-entry" href="#/story/peach" aria-label="打开桃园结义立体绘本">立体绘本</a>' : ''}
    </nav>`;
    if (!children) {
      const title = chapter.title
        .trim()
        .split(/\s+/u)
        .map((part) => `<span>${escape(part)}</span>`)
        .join(' ');
      return `<div class="original-spread container">${chapterDirectory(n)}<div class="original-column"><header class="chapter-heading original-heading">
        <div class="original-context">
          <nav class="original-location" aria-label="阅读位置"><a href="#/stories${n > 10 ? '?group=' + Math.floor((n - 1) / 10) : ''}">三国演义目录</a><span aria-hidden="true">/</span><span>第${n}回</span></nav>
          ${guide}
        </div>
        <h1 id="reader-content-title">${title}</h1>
      </header>
      <div class="novel-layout original-layout"><article class="novel-main" aria-labelledby="reader-content-title">
        <div class="original-tools">${editions}<div class="original-actions">
          <div id="reader-tools"></div><button id="reader-font" aria-pressed="false">大字阅读</button>
        </div></div>
        ${unavailable ? `<p class="source-note" role="status">本回儿童白话尚未发布，以下为小说原文。<a class="text-link" href="#/story/chapter-1?edition=children">从第一回读儿童白话 →</a></p>` : ''}
        <div id="novel-text" data-edition="original" aria-busy="true"><p role="status">正在载入本回原文…</p></div>
        <p class="novel-credit">《三国演义》第${n}回 · 中文维基文库贡献者整理 · <a class="text-link" href="${escape(source.revisionUrl)}" target="_blank" rel="noopener noreferrer">底本 #${source.revision} ↗</a> · <a class="text-link" href="#/about">CC BY-SA 4.0 与署名</a></p>
        ${endNavigation}
      </article></div></div></div>`;
    }
    const chapterJump = `<select id="chapter-jump" aria-label="跳转回目">${catalog()
      .filter((c) => childrenChapter(c.number))
      .map(
        (c) =>
          `<option value="${c.number}" ${c.number === n ? 'selected' : ''}>第${c.number}回 · ${escape(c.title)}</option>`,
      )
      .join('')}</select>`;
    const versionNote = `第 ${n} / 120 回 · ${escape(adapted.editionLabel || '本站小说改写')} · ${adapted.sectionCount} 幕 · 约 ${Math.ceil(adapted.charCount / 350)} 分钟`;
    return `<section class="chapter-heading container picturebook-heading">
      <div class="chapter-heading-copy">
        <a class="text-link chapter-back" href="#/stories?group=${Math.floor((n - 1) / 10)}">‹ 返回本组目录</a>
        <div class="chips"><span class="chip red">小说改写</span><span class="chip">第 ${n} / 120 回</span></div>
        <h1>${escape(chapter.title)}</h1><p class="chapter-meta">${versionNote}</p>
        ${editions}
        <div class="picturebook-heading-actions" aria-label="绘本操作"><button class="picturebook-heading-action" id="picturebook-pinyin" type="button" aria-pressed="false" aria-label="显示拼音" title="显示拼音" hidden><span class="pinyin-sample" aria-hidden="true">ā</span><span>拼音</span></button><button class="picturebook-heading-action picturebook-print-button" id="picturebook-print" title="打开浏览器打印" disabled><span class="picturebook-action-icon picturebook-action-print" aria-hidden="true"></span><span>打印本回</span></button></div>
      </div></section>
    <div class="container novel-layout picturebook-layout">
      <article class="novel-main" aria-labelledby="reader-content-title">
        <h2 class="picturebook-sr" id="reader-content-title">图文故事</h2>
        <div id="reader-tools"></div><div id="novel-text" data-edition="children" aria-busy="true"><p role="status">正在载入儿童白话版…</p></div>
        <div class="reader-toolbar"><label class="reader-chapter-jump"><span>跳转回目</span>${chapterJump}</label><button class="btn" id="reader-font" aria-pressed="false" hidden>大字阅读</button>${endNavigation}</div>
      </article>${guide}
    </div>`;
  }
  async function mount(number) {
    const chapter = catalog()[number - 1],
      host = document.getElementById('novel-text');
    if (!chapter || !host) return;
    const mode = edition(),
      children = mode === 'children',
      adapted = childrenChapter(number),
      tools = document.getElementById('reader-tools');
    const query = new URLSearchParams(location.hash.split('?')[1] || '');
    const sectionKey = children ? 'kidSection' : 'section',
      requestedPage = Number(query.get(sectionKey));
    const keyword = children
      ? ''
      : (query.get('highlight') || '').slice(0, 80).replace(/[\uD800-\uDBFF]$/, '');
    const font = document.getElementById('reader-font');
    const applyFont = () => {
      const large = !children && window.SANGUO_READING.preference('large');
      host.classList.toggle('large-print', large);
      font.setAttribute('aria-pressed', String(large));
      font.setAttribute('aria-label', large ? '恢复字号' : '大字阅读');
      font.innerHTML = large
        ? '恢复<span class="reader-long-label">字号</span>'
        : '大字<span class="reader-long-label">阅读</span>';
      font.hidden = children;
    };
    applyFont();
    if (children)
      document.getElementById('chapter-jump').addEventListener('change', (e) => {
        location.hash = chapterUrl(e.target.value);
      });
    else {
      const toggle = document.querySelector('.novel-toc-toggle');
      toggle.onclick = () => {
        const opening = toggle.getAttribute('aria-expanded') === 'false';
        toggle.setAttribute('aria-expanded', String(opening));
        if (opening) revealCurrentChapter();
      };
      document.querySelector('#novel-toc-list a[aria-current]').onclick = (event) => {
        if (event.currentTarget.hash === location.hash && toggle.getAttribute('aria-expanded') === 'true') {
          toggle.setAttribute('aria-expanded', 'false');
          toggle.focus({ preventScroll: true });
        }
      };
      revealCurrentChapter();
    }
    if (!children)
      font.addEventListener('click', () => {
        window.SANGUO_READING.preference('large', !window.SANGUO_READING.preference('large'));
        applyFont();
      });

    async function fetchText() {
      host.setAttribute('aria-busy', 'true');
      try {
        const res = await fetch(children ? adapted.textPath : chapter.textPath);
        if (!res.ok) throw new Error('正文读取失败');
        const body = await res.json();
        if (!host.isConnected) return;
        if (
          body.number !== number ||
          body.sourceType !== (children ? 'adaptation' : 'novel') ||
          !body.pages?.length
        )
          throw Error('章节不匹配');
        if (children) {
          window.SANGUO_PICTUREBOOK.mount({
            chapter,
            pages: body.pages,
            host,
            pinyin: body.pinyin,
            adaptationNote: body.adaptationNote,
            characterNames: body.characterNames,
          });
          return;
        }
        host.innerHTML = body.pages
          .map(
            (p) =>
              `<section class="novel-page" id="reading-section-${p.section}" aria-label="阅读第${p.section}节">${p.section > 1 ? `<div class="novel-page-label">第 ${p.section} 节</div>` : ''}${p.title ? `<h3 class="reading-section-title">${escape(p.title)}</h3>` : ''}${p.paragraphs.map((text) => `<p>${escape(text)}</p>`).join('')}</section>`,
          )
          .join('');
        if (keyword) {
          const walker = document.createTreeWalker(host, NodeFilter.SHOW_TEXT, {
            acceptNode: (node) =>
              node.parentElement.matches('.novel-page p')
                ? NodeFilter.FILTER_ACCEPT
                : NodeFilter.FILTER_REJECT,
          });
          const texts = [];
          while (walker.nextNode()) texts.push(walker.currentNode);
          for (const node of texts) {
            if (!node.textContent.includes(keyword)) continue;
            const parts = node.textContent.split(keyword),
              fragment = document.createDocumentFragment();
            parts.forEach((part, i) => {
              if (i) {
                const mark = document.createElement('mark');
                mark.textContent = keyword;
                fragment.append(mark);
              }
              fragment.append(document.createTextNode(part));
            });
            node.replaceWith(fragment);
          }
        }
        tools.innerHTML = `<select id="reader-page-jump" aria-label="跳转阅读分节">${body.pages.map((p) => `<option value="${p.section}">第${p.section}/${body.pages.length}节</option>`).join('')}</select>`;
        const select = document.getElementById('reader-page-jump');
        select.onchange = (e) => {
          document
            .getElementById('reading-section-' + e.target.value)
            ?.scrollIntoView({ block: 'start', behavior: 'instant' });
          query.set(sectionKey, e.target.value);
          history.replaceState(null, '', `#/story/chapter-${number}?${query}`);
          document
            .querySelectorAll('[data-reader-edition]')
            .forEach((a) => (a.href = modeUrl(number, a.dataset.readerEdition)));
        };
        if (body.pages.some((p) => p.section === requestedPage)) {
          select.value = requestedPage;
          const target = document.getElementById('reading-section-' + requestedPage);
          target.scrollIntoView({ block: 'start', behavior: 'instant' });
          const hit = target.querySelector('mark');
          if (hit && hit.getBoundingClientRect().bottom > innerHeight)
            hit.scrollIntoView({ block: 'center', behavior: 'instant' });
        }
      } catch {
        if (!host.isConnected) return;
        host.innerHTML = `<div class="empty-state"><p>${children ? '本回儿童白话版' : '本回原文'}暂时无法载入。</p><button class="btn" id="retry-text">重新载入</button></div>`;
        host.querySelector('button').addEventListener('click', fetchText);
      } finally {
        host.setAttribute('aria-busy', 'false');
      }
    }
    await fetchText();
  }
  return { page, mount, matchesChapter };
})();
