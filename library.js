/* Public classical works, linked at chapter or volume level. */
window.SANGUO_LIBRARY = (() => {
  const esc = (value) =>
    String(value).replace(
      /[&<>"']/g,
      (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c],
    );
  function invitation() {
    const art = window.SANGUO_VISUALS.scenes;
    const door = (book, scene, alt, title, kind, author, contents) => `
      <a class="book-door book-door-${book}" href="${book === 'history' ? '#/stories?book=history' : '#/stories'}">
        <img class="book-door-image" src="${scene.src}" srcset="${scene.preview} 640w, ${scene.src} ${scene.width}w"
          sizes="(max-width:760px) 42vw, (max-width:1348px) 20vw, 268px" alt="${alt}" width="1536" height="1024" decoding="async">
        <div class="book-door-copy">
          <div class="book-door-heading"><h3>${title}</h3><span class="book-door-kind">${kind}</span></div>
          <p class="book-door-author">${author}</p>
          <span class="book-door-open">${contents}<span aria-hidden="true">→</span></span>
        </div>
      </a>`;
    return `<section class="library-invitation" aria-labelledby="library-invitation-title">
      <header class="feature-heading"><h2 class="rule-title" id="library-invitation-title">一个三国，两种读法</h2></header>
      <div class="book-doors">
        ${door('novel', art.peach, '桃园结义，刘备、关羽、张飞举杯结义', '三国演义', '小说', '罗贯中 著', '120 回原文与导读')}
        ${door('history', art.library, '书卷与文房', '三国志', '史书', '陈寿 撰 · 裴松之 注', '65 卷原文与裴注')}
      </div>
    </section>`;
  }
  function books(current) {
    const tab = (
      id,
      href,
      title,
      count,
      kind,
    ) => `<a href="${href}" data-book="${id}" ${current === id ? 'aria-current="page"' : ''}
      aria-label="${title}，${kind}${count}">${title}<small>${count}</small></a>`;
    return `<nav class="story-books" aria-label="故事馆书目">
      ${tab('novel', '#/stories', '三国演义', '120 回', '小说')}
      ${tab('history', '#/stories?book=history', '三国志', '65 卷', '纪传')}
    </nav>`;
  }
  function citation(chapter) {
    return `<details class="library-citation"><summary>卷篇引用</summary>
      <p>罗贯中：《三国演义》第${chapter.number}回“${esc(chapter.title)}”。</p>
      <p class="muted">引用时请核对原文及所用版本。</p>
    </details>`;
  }
  function editionNotes() {
    return `<details class="novel-edition">
      <summary>版本说明</summary>
      <p>小说以情节塑造人物，史书按纪传组织材料。读《三国志》时，请区分陈寿正文、裴松之注文和现代编者说明。遇到不同记载，可对照注文所引的书名与原文。</p>
      <p>《三国演义》收录 120 回原文与导读，另有 ${window.SANGUO_CHILDREN.chapters.length} 回<a class="text-link" href="#/story/chapter-1?edition=children">儿童白话绘本</a>，可按需显示拼音。《三国志》可读全 65 卷正文与裴注。《三国演义》原文采用中文维基文库简体显示版，尚未逐字校订。分节仅用于定位。</p>
      <p>导读由本站编写，每回的固定版本、署名与校记见「本回导读」。<a class="text-link" href="#/about">来源与阅读说明 →</a></p>
    </details>`;
  }
  return { invitation, books, citation, editionNotes };
})();
