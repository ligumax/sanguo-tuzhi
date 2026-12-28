/* One chapter model, two presentations: interactive reading and A4 print. */
window.SANGUO_PICTUREBOOK = (() => {
  const esc = (value) =>
    String(value ?? '').replace(
      /[&<>"']/g,
      (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c],
    );
  const localImage = (src) =>
    /^assets\/images\/illustrations\/[\w./-]+\.(?:png|webp|jpe?g)$/.test(src || '') && !src.includes('..');
  let active = null;
  const stop = () => {
    if (active) {
      active.abort.abort();
      active.motion?.cancel();
      active = null;
    }
    document.body.classList.remove('picturebook-print-ready');
  };
  const captionParts = (caption) =>
    String(caption || '')
      .split('·')
      .map((part) => part.trim())
      .filter(Boolean);
  function withReadings(value, readings) {
    if (!readings || !Object.hasOwn(readings, value)) return esc(value);
    const sounds = readings[value].split(' ');
    let i = 0;
    // Punctuation is not a syllable. Only use a complete, reviewed line.
    const markup = Array.from(value, (ch) =>
      /[\u3400-\u9fff]/u.test(ch)
        ? `<ruby>${esc(ch)}<rt lang="zh-Latn" aria-hidden="true">${esc(sounds[i++])}</rt></ruby>`
        : esc(ch),
    ).join('');
    return i === sounds.length ? markup : esc(value);
  }
  const wordMarkup = (page, read) =>
    page.words?.length
      ? `<div class="picturebook-words" aria-label="词语讲解"><span>词语解释</span>${page.words.map((word) => `<div class="picturebook-word"><strong>${read(word.term)}</strong><span>${read(word.meaning)}</span></div>`).join('')}</div>`
      : '';

  function sceneMarkup({ page, index, fallback, originalUrl, characterNames = {}, print = false, readings }) {
    const read = (text) => withReadings(text, readings);
    const art = page.illustration,
      awaitingArt = !art,
      hasArt = localImage(art?.src);
    const caption = awaitingArt ? '' : hasArt ? art.caption : '本回封面 · 本页插画待补',
      parts = captionParts(caption);
    const image = awaitingArt
      ? ''
      : `<img src="${esc(hasArt ? art.src : fallback.src)}" alt="${esc(hasArt ? art.alt : fallback.alt)}" width="1536" height="1024" decoding="${print ? 'async' : 'sync'}">`;
    const printHeading =
      print && !awaitingArt
        ? `<div class="picturebook-print-art-heading"><span>${esc(parts[0] || `第${index + 1}幕`)}</span><strong>${read(parts[1] || page.title)}</strong></div>`
        : '';
    const screenCaption =
      !print && !awaitingArt
        ? `<figcaption class="picturebook-art-title"><span>${esc(parts[0] || `第${index + 1}幕`)}</span><strong>${read(parts[1] || page.title)}</strong>${parts.length > 2 ? `<small>${esc(parts.slice(2).join(' · '))}</small>` : ''}</figcaption>`
        : '';
    const printCaption = print && caption ? `<figcaption>${esc(caption)}</figcaption>` : '';
    const people =
      print && !awaitingArt && page.characters?.length
        ? `<div class="picturebook-print-people" aria-label="本幕人物">${page.characters.map((id) => `<span>${esc(characterNames[id] || id)}</span>`).join('')}</div>`
        : '';
    const copyId = print ? '' : ` id="reading-section-${page.section}"`;
    const source = !print
      ? `<a class="text-link children-source-link" href="${esc(originalUrl(page))}">对照这一页的原文 →</a>`
      : '';
    const thinking =
      page.question && page.insight
        ? print
          ? `<div class="picturebook-print-think"><strong>${read(page.question)}</strong><p>${read(page.insight)}</p></div>`
          : `<details class="picturebook-think"><summary><span>想一想</span><strong>${read(page.question)}</strong></summary><p>${read(page.insight)}</p></details>`
        : '';
    return `<figure class="picturebook-art">${printHeading}${screenCaption}${image}${printCaption}${people}${thinking}</figure>
    <div class="picturebook-copy"${copyId}><span class="picturebook-scene-number">第 ${String(index + 1).padStart(2, '0')} 幕</span>
      <h3 class="reading-section-title"${print ? '' : ' tabindex="-1"'}>${read(page.title)}</h3>
      <div class="picturebook-prose">${page.paragraphs.map((text) => `<p>${read(text)}</p>`).join('')}</div>
      ${wordMarkup(page, read)}${source}</div>`;
  }

  function printMarkup({ chapter, pages, fallback, originalUrl, characterNames, readings }) {
    return `<section class="picturebook-print-stack" aria-hidden="true" inert data-print-source="shared-picturebook-template">${pages.map((page, index) => `<article class="picturebook-print-spread" data-print-section="${page.section}"><header class="picturebook-print-header"><strong>三国图志</strong><span>儿童白话 · 第 ${chapter.number} 回</span></header>${sceneMarkup({ page, index, fallback, originalUrl, characterNames, print: true, readings })}<footer class="picturebook-print-footer"><span>小说白话改写 · 据《三国演义》第${chapter.number}回</span><span>${String(index * 2 + 2).padStart(2, '0')}</span><span>${String(page.illustration ? index * 2 + 3 : index + 1).padStart(2, '0')}</span></footer></article>`).join('')}</section>`;
  }

  function mount({ chapter, pages, host, pinyin, adaptationNote = '', characterNames = {} }) {
    stop();
    const abort = new AbortController(),
      fallback = window.SANGUO_VISUALS.chapter(chapter.number),
      tools = document.getElementById('reader-tools'),
      lowerToolbar = document.querySelector('.picturebook-layout .reader-toolbar');
    const query = new URLSearchParams(location.hash.split('?')[1] || '');
    let index = Math.max(
      0,
      pages.findIndex((page) => page.section === Number(query.get('kidSection'))),
    );
    const originalUrl = (page) => {
      const params = new URLSearchParams(location.hash.split('?')[1] || '');
      params.delete('edition');
      params.set('section', page.originalSections[0]);
      return `#/story/chapter-${chapter.number}${params.size ? '?' + params : ''}`;
    };
    tools.innerHTML = '';
    tools.hidden = true;
    lowerToolbar.insertAdjacentHTML(
      'afterbegin',
      `<label class="reader-page-jump"><span>跳转分幕</span><select id="reader-page-jump" aria-label="跳转故事页">${pages.map((page) => `<option value="${page.section}">第${page.section}幕 · ${esc(page.title)}</option>`).join('')}</select></label>`,
    );
    const toggle = document.getElementById('picturebook-pinyin');
    const heading = document.querySelector('.picturebook-heading h1');
    const title = heading?.textContent;
    let showPinyin = !!pinyin && window.SANGUO_READING.preference('pinyin');
    const printPages = () =>
      printMarkup({
        chapter,
        pages,
        fallback,
        originalUrl,
        characterNames,
        readings: showPinyin ? pinyin : null,
      });
    const print = printPages();
    const textOnly = pages.every((page) => !page.illustration);
    host.classList.toggle('children-text-only', textOnly);
    host.innerHTML = `<section class="picturebook" aria-label="第${chapter.number}回儿童白话"><div class="picturebook-spread"></div><nav class="picturebook-pagination" aria-label="绘本翻页"><button class="btn" id="picturebook-prev">← 上一页</button><span id="picturebook-position" aria-live="polite" aria-atomic="true"></span><button class="btn primary" id="picturebook-next">下一页 →</button></nav></section>${print}`;
    const book = host.querySelector('.picturebook'),
      spread = book.querySelector('.picturebook-spread'),
      previous = book.querySelector('#picturebook-prev'),
      next = book.querySelector('#picturebook-next'),
      select = lowerToolbar.querySelector('#reader-page-jump'),
      printButton = document.getElementById('picturebook-print');
    const guideBody = document.querySelector('.picturebook-layout .reader-guide-body');
    if (adaptationNote && guideBody && !guideBody.querySelector('.picturebook-edition-note'))
      guideBody.insertAdjacentHTML(
        'beforeend',
        `<details class="picturebook-edition-note"><summary>白话改写说明</summary><p>${esc(adaptationNote)}</p></details>`,
      );
    document.body.classList.add('picturebook-print-ready');
    const motion = textOnly
      ? { change: (draw) => draw(), cancel: () => {} }
      : window.SANGUO_PICTUREBOOK_TURN.create(spread);
    active = { abort, motion };
    let busy = false,
      pointer = null;
    const controls = () => {
      previous.disabled = busy || index === 0;
      next.disabled = busy || index === pages.length - 1;
      if (select) select.disabled = busy;
      if (toggle) toggle.disabled = busy;
      if (printButton) printButton.disabled = busy;
    };
    function imageFallback(root) {
      const image = root.querySelector('img'),
        caption = root.querySelector('figcaption');
      image?.addEventListener(
        'error',
        () => {
          image.src = fallback.src;
          image.alt = fallback.alt;
          if (caption.classList.contains('picturebook-art-title'))
            caption.innerHTML = '<span>本回封面</span><strong>本页插画暂无法载入</strong>';
          else caption.textContent = '本回封面 · 本页插画暂无法载入';
        },
        { once: true, signal: abort.signal },
      );
    }
    const stacked = matchMedia('(max-width:800px)');
    function positionQuestion() {
      const think = spread.querySelector('.picturebook-think');
      if (!think) return;
      if (stacked.matches) spread.querySelector('.children-source-link').before(think);
      else spread.querySelector('.picturebook-art').append(think);
    }
    stacked.addEventListener('change', positionQuestion, { signal: abort.signal });
    function draw() {
      const page = pages[index];
      spread.innerHTML = sceneMarkup({
        page,
        index,
        fallback,
        originalUrl,
        characterNames,
        readings: showPinyin ? pinyin : null,
      });
      imageFallback(spread);
      controls();
      positionQuestion();
      book.querySelector('#picturebook-position').textContent = `${index + 1} / ${pages.length}`;
      if (select) select.value = page.section;
    }
    function applyPinyin() {
      host.classList.toggle('has-pinyin', showPinyin);
      if (toggle) {
        toggle.hidden = !pinyin;
        toggle.setAttribute('aria-pressed', String(showPinyin));
        toggle.title = showPinyin ? '隐藏拼音' : '显示拼音';
        toggle.setAttribute('aria-label', toggle.title);
      }
      if (heading) heading.innerHTML = withReadings(title, showPinyin ? pinyin : null);
    }
    applyPinyin();
    if (toggle && pinyin)
      toggle.addEventListener(
        'click',
        () => {
          if (busy) return;
          const expanded = spread.querySelector('.picturebook-think')?.open;
          showPinyin = !showPinyin;
          window.SANGUO_READING.preference('pinyin', showPinyin);
          applyPinyin();
          draw();
          const think = spread.querySelector('.picturebook-think');
          if (expanded && think) think.open = true;
          host.querySelector('.picturebook-print-stack').outerHTML = printPages();
          host.querySelectorAll('.picturebook-print-spread .picturebook-art').forEach(imageFallback);
        },
        { signal: abort.signal },
      );
    async function turn(target) {
      if (busy || target < 0 || target >= pages.length || target === index) return;
      const forward = target > index;
      busy = true;
      controls();
      index = target;
      query.set('kidSection', pages[index].section);
      history.replaceState(null, '', `#/story/chapter-${chapter.number}?${query}`);
      document.querySelectorAll('[data-reader-edition]').forEach((link) => {
        const params = new URLSearchParams(query);
        if (link.dataset.readerEdition === 'children') params.set('edition', 'children');
        else params.delete('edition');
        link.href = `#/story/chapter-${chapter.number}${params.size ? '?' + params : ''}`;
      });
      await motion.change(draw, forward);
      if (!host.isConnected) return;
      busy = false;
      controls();
      // Keep a visible spread still. On long pages bring the new scene back below the sticky header.
      const top = spread.getBoundingClientRect().top;
      const headerBottom = document.getElementById('site-header')?.getBoundingClientRect().bottom ?? 0;
      if (top < headerBottom || top >= innerHeight)
        spread.scrollIntoView({ block: 'start', behavior: 'instant' });
      spread.querySelector('h3').focus({ preventScroll: true });
    }
    previous.onclick = () => turn(index - 1);
    next.onclick = () => turn(index + 1);
    if (select)
      select.onchange = () => turn(pages.findIndex((page) => page.section === Number(select.value)));
    book.addEventListener(
      'keydown',
      (event) => {
        if (
          event.altKey ||
          event.ctrlKey ||
          event.metaKey ||
          event.shiftKey ||
          event.target.closest('input,select,textarea')
        )
          return;
        if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
          event.preventDefault();
          turn(index + (event.key === 'ArrowRight' ? 1 : -1));
        }
      },
      { signal: abort.signal },
    );
    book.addEventListener(
      'pointerdown',
      (event) => {
        if (event.pointerType === 'mouse' || busy || event.target.closest('a,button,select')) return;
        pointer = { id: event.pointerId, x: event.clientX, y: event.clientY };
      },
      { signal: abort.signal },
    );
    book.addEventListener(
      'pointerup',
      (event) => {
        if (!pointer || pointer.id !== event.pointerId) return;
        const dx = event.clientX - pointer.x,
          dy = event.clientY - pointer.y;
        pointer = null;
        if (Math.abs(dx) > 55 && Math.abs(dx) > Math.abs(dy) * 1.35) turn(index + (dx < 0 ? 1 : -1));
      },
      { signal: abort.signal },
    );
    book.addEventListener('pointercancel', () => (pointer = null), { signal: abort.signal });
    if (printButton)
      printButton.onclick = () => {
        motion.cancel();
        requestAnimationFrame(() => window.print());
      };
    window.addEventListener(
      'beforeprint',
      () => {
        motion.cancel();
      },
      { signal: abort.signal },
    );
    host.querySelectorAll('.picturebook-print-spread .picturebook-art').forEach(imageFallback);
    draw();
    host.setAttribute('aria-busy', 'false');
  }

  return { mount, stop };
})();
