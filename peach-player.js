window.SANGUO_POPUP = (() => {
  'use strict';
  const icons = {
    back: 'M20 12H4m7-7-7 7 7 7',
    prev: 'M15 5l-7 7 7 7',
    next: 'M9 5l7 7-7 7',
    audio: 'M4 10v4m4-8v12m4-15v18m4-14v10m4-8v6',
    mute: 'M3 9h4l5-4v14l-5-4H3ZM16 10l5 5m-5 0 5-5',
    book: 'M12 6Q7 3 2 5v14q5-2 10 1 5-3 10-1V5q-5-2-10 1v14',
    fullscreen: 'M3 9V3h6m6 0h6v6m0 6v6h-6m-6 0H3v-6',
    exit: 'M3 9h6V3m6 0v6h6m0 6h-6v6m-6 0v-6H3',
    close: 'M5 5l14 14M19 5 5 19',
    replay: 'M3 10a9 9 0 1 1 1 7M3 4v6h6',
    reset: 'M12 1v4m0 14v4M1 12h4m14 0h4M4 12a8 8 0 1 0 16 0 8 8 0 1 0-16 0M10 12h4m-2-2v4',
    zoom: 'M5 12h14M12 5v14',
    out: 'M5 12h14',
    play: 'M7 4l13 8L7 20Z',
    pause: 'M6.5 5h3v14h-3zM14.5 5h3v14h-3z',
  };
  const svg = (name) =>
    `<svg aria-hidden="true" viewBox="0 0 24 24" width="22" height="22"><path d="${icons[name]}" fill="${['play', 'pause'].includes(name) ? 'currentColor' : 'none'}" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
  const label = ['一', '二', '三', '四', '五'];
  const button = (name, text, show = false) =>
    `<button type="button" class="pk-key pk-${name}" data-peach="${name}" title="${text}" aria-label="${text}">${svg(name)}${show ? `<span>${text}</span>` : ''}</button>`;
  const fmt = (t) => Math.floor(t / 60) + ':' + String(Math.floor(t % 60)).padStart(2, '0');
  const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
  let release;
  function page() {
    const D = window.SANGUO_PEACH;
    const back = `<a class="pk-back" href="#/stories">${svg('back')}故事馆</a>`;
    return `<section class="pk-theatre" id="peach" aria-labelledby="pk-name">
      <header class="pk-head">
        <div class="pk-title">${back}<h1 id="pk-name">${D.title}</h1><small>立体绘本</small></div>
        <div class="pk-options">
          ${button('book', '读本幕', true)}${button('mute', '配乐', true)}${button('fullscreen', '全屏')}
        </div>
      </header>
      <div class="pk-mat">
        <canvas tabindex="0" title="拖动旋转视角，滚轮或双指缩放，轻点暂停" aria-label="拖动转动书本，空格播放或暂停，方向键翻页"></canvas>
        <img class="pk-plate" src="${D.plates[0]}" alt="桃园结义 · 书封">
        <p class="pk-loading" role="status">正在展开书页…</p>
        <div class="pk-view">${button('zoom', '放大')}${button('out', '缩小')}${button('reset', '回到原视角')}</div>
        <span class="pk-notice" role="status"></span>
      </div>
      <div class="pk-narrative">
        <p class="pk-caption" aria-live="polite"></p>
        <button class="pk-source" data-peach="source">小说改编<span> · 来源对读</span></button>
      </div>
      <div class="pk-desk">
        <div class="pk-rail"><time class="pk-clock">0:00</time>
        <input type="range" min="0" max="${D.duration}" step="0.01" value="0" aria-label="绘本播放进度">
        <time>${fmt(D.duration)}</time></div>
        <div class="pk-nav">
          <div class="pk-transport">${button('prev', '上一幕')}${button('play', '播放')}${button('next', '下一幕')}</div>
          <nav class="pk-acts" aria-label="绘本分幕">
            ${D.acts.map((a, i) => `<button data-act="${i}" aria-label="第${label[i]}幕，${a.name}"><i>${label[i]}</i><span>${a.name}</span><b>${a.brief}</b></button>`).join('')}
          </nav>
          <div class="pk-extra">${button('replay', '从头播放')}</div>
        </div>
      </div>
      <dialog class="pk-reader" aria-labelledby="pk-reader-title">
        <div class="pk-paper">${button('close', '关闭')}
        <div class="pk-text"></div>
        </div>
      </dialog>
    </section>`;
  }
  async function mount() {
    stop();
    const D = window.SANGUO_PEACH,
      root = document.getElementById('peach');
    const get = (s) => root.querySelector(s),
      key = (s) => get('[data-peach="' + s + '"]');
    const canvas = get('canvas'),
      plate = get('.pk-plate'),
      bar = get('input'),
      caption = get('.pk-caption');
    const modal = get('dialog'),
      notice = get('.pk-notice'),
      pages = [...root.querySelectorAll('[data-act]')];
    const abort = new AbortController(),
      on = (target, name, fn, opts = {}) =>
        target.addEventListener(name, fn, { ...opts, signal: abort.signal });
    const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
    key('fullscreen').hidden = !document.fullscreenEnabled;
    const linked = Number(new URLSearchParams(location.hash.split('?')[1] || '').get('act'));
    const start = Number.isInteger(linked) && linked > 0 && linked <= pages.length ? linked - 1 : -1;
    // A static host can return the entire MP3 even for range requests. A
    // local Blob gives the score a seekable buffer on those hosts too.
    const audio = new Audio();
    audio.preload = 'auto';
    let scoreURL = '';
    if (D.audio.startsWith('data:')) audio.src = D.audio;
    else {
      key('mute').disabled = true;
      fetch(D.audio, { signal: abort.signal })
        .then((r) => {
          if (!r.ok) throw Error(r.status);
          return r.blob();
        })
        .then((blob) => {
          if (abort.signal.aborted) return;
          scoreURL = URL.createObjectURL(blob);
          audio.src = scoreURL;
          key('mute').disabled = false;
        })
        .catch(() => {
          if (!abort.signal.aborted) flash('配乐暂时无法载入');
        });
    }
    const view = { yaw: 0, el: 0, zoom: 1 };
    const clock = () => performance.now() * 0.001;
    let stage = null,
      loaded = false,
      playing = false,
      sound = false,
      raf = 0,
      epoch = 0;
    let t = start >= 0 ? D.acts[start].still : reduced ? D.acts[0].still : 0;
    let last = -2,
      prevCaption,
      turn = null,
      flashTimer;
    const idx = () => D.acts.findLastIndex((a) => t >= a.start - 0.31);
    const current = () => Math.max(0, idx());
    const ended = () => t >= D.duration;
    const flash = (msg) => {
      notice.textContent = msg;
      clearTimeout(flashTimer);
      flashTimer = setTimeout(() => {
        notice.textContent = '';
      }, 2600);
    };
    function describe(b, str, icon, visible = false) {
      b.setAttribute('title', str);
      b.setAttribute('aria-label', str);
      b.innerHTML = svg(icon) + (visible ? `<span>${visible}</span>` : '');
    }
    function buttons() {
      describe(
        key('play'),
        playing ? '暂停' : ended() ? '再看一遍' : '播放',
        playing ? 'pause' : ended() ? 'replay' : 'play',
      );
      describe(key('mute'), sound ? '关闭配乐' : '开启配乐', sound ? 'audio' : 'mute', '配乐');
      key('mute').setAttribute('aria-pressed', String(sound));
      key('play').setAttribute('aria-pressed', String(playing));
      root.classList.toggle('pk-playing', playing);
    }
    function sync(force = false) {
      if (!playing || !sound || document.hidden) {
        audio.pause();
        return;
      }
      if ((force || Math.abs(audio.currentTime - t) > 0.28) && audio.readyState > 0) audio.currentTime = t;
      if (audio.paused)
        audio.play().catch((e) => {
          if (abort.signal.aborted || e.name === 'AbortError') return;
          sound = false;
          buttons();
          flash('配乐暂时无法播放');
        });
    }
    on(audio, 'loadedmetadata', () => {
      if (playing && sound) sync(true);
    });
    function paint() {
      const i = idx(),
        a = D.acts[i],
        end = t >= D.close + 0.1;
      if (i !== last || plate.dataset.end !== String(end)) {
        last = i;
        pages.forEach((el, k) => el.setAttribute('aria-current', String(k === i && !end)));
        key('prev').disabled = i < 1 && !end;
        key('next').disabled = i >= pages.length - 1;
        const pi = end ? 0 : i + 1;
        plate.dataset.end = String(end);
        if (!stage) plate.src = D.plates[pi];
        plate.alt = pi ? a.alt : '桃园结义 · 书封';
        canvas.setAttribute(
          'aria-label',
          plate.alt + ' 拖动或按 Shift 加方向键旋转视角，空格播放或暂停，左右方向键翻页。',
        );
      }
      stage?.render(t, view);
      const text = end
        ? '卷终　·　桃园结义'
        : a
          ? (a.lines.findLast(([s]) => s <= t) || a.lines[0])[1]
          : '三国演义　·　第一回';
      if (text !== prevCaption) {
        prevCaption = text;
        caption.textContent = text;
        if (!reduced)
          caption.animate(
            [
              { opacity: 0.3, transform: 'translateY(5px)' },
              { opacity: 1, transform: 'translateY(0)' },
            ],
            { duration: 250 },
          );
      }
      get('.pk-clock').textContent = fmt(t);
      bar.value = t;
      bar.setAttribute('aria-valuetext', fmt(t) + ' / ' + fmt(D.duration));
      bar.style.setProperty('--p', (t / D.duration) * 100 + '%');
    }
    function size() {
      const scale = Math.min(
        window.devicePixelRatio || 1,
        2,
        2160 / Math.max(canvas.clientWidth, canvas.clientHeight, 1),
      );
      canvas.width = Math.max(1, Math.round(canvas.clientWidth * scale));
      canvas.height = Math.max(1, Math.round(canvas.clientHeight * scale));
      if (loaded) paint();
    }
    function tick() {
      if (document.hidden) return;
      if (turn) {
        const q = clamp((clock() - turn.at) / turn.duration, 0, 1);
        t = turn.sample(q);
        if (q >= 1) {
          t = turn.dest;
          turn = null;
        }
      } else if (playing) {
        t = clamp(clock() - epoch, 0, D.duration);
        if (ended()) {
          playing = false;
          sync();
          buttons();
        } else if (sound && audio.readyState >= 2 && !audio.seeking && Math.abs(t - audio.currentTime) > 0.34)
          sync(true);
      }
      paint();
      if (playing || turn) raf = requestAnimationFrame(tick);
    }
    function pause() {
      cancelAnimationFrame(raf);
      turn = null;
      playing = false;
      sync();
      buttons();
    }
    function play(restart = false) {
      if (!loaded) return;
      cancelAnimationFrame(raf);
      turn = null;
      if (restart || ended()) {
        t = 0;
        reset();
      }
      playing = true;
      epoch = clock() - t;
      sync(true);
      buttons();
      raf = requestAnimationFrame(tick);
    }
    function reset() {
      Object.assign(view, { yaw: 0, el: 0, zoom: 1 });
      paint();
    }
    function jump(i) {
      if (!loaded || i < 0 || i >= pages.length) return;
      const active = playing,
        from = idx(),
        a = D.acts[i],
        now = t;
      pause();
      reset();
      if (reduced || !stage) {
        t = a.still;
        paint();
        if (active) play();
        return;
      }
      if (active) {
        t = Math.max(0, a.start - 1.09);
        play();
        return;
      }
      // While paused a single turn lands on an unfolded spread, even for a
      // non-adjacent chapter. Reverse turns run the same hinges backwards.
      const reverse = i < from,
        here = D.acts[from],
        dest = a.still;
      const lo = reverse ? a.end + 0.98 : Math.max(0, a.start - 1.23);
      const hi = reverse ? a.end - 1.43 : a.start + (i === 0 ? 6.28 : i === 3 ? 4.48 : 4.22);
      const fold = reverse ? here?.start : here?.end;
      const source = reverse ? Math.min(now, (fold || 0) + 4.22) : Math.max(now, (fold || 0) - 1.5);
      const wind = here && from !== i && now < here.end && now > here.start;
      turn = {
        at: clock(),
        duration: wind ? 1.95 : 1.48,
        dest,
        sample(q) {
          if (wind && q < 0.27) return source + ((fold - source) * q) / 0.27;
          const u = wind ? (q - 0.27) / 0.73 : q;
          return u < 0.86 ? lo + ((hi - lo) * u) / 0.86 : hi + ((dest - hi) * (u - 0.86)) / 0.14;
        },
      };
      raf = requestAnimationFrame(tick);
    }

    function openText(sources) {
      pause();
      const i = current(),
        a = D.acts[i],
        body = get('.pk-text');
      const paragraphs = a.lines.map(([at, str]) => str);
      if (paragraphs[1].endsWith('，')) paragraphs.splice(1, 2, paragraphs[1] + paragraphs[2]);
      const info = D.sources
        .map(
          (s) =>
            `<article><small>${s.label}</small><h3>${s.title}</h3><p>${s.note}</p><a href="${s.url}">阅读原文　→</a></article>`,
        )
        .join('');
      body.innerHTML =
        `<small>${D.edition}　·　小说改编</small><h2 id="pk-reader-title">${sources ? '演义与史实' : a.name}</h2>` +
        (sources
          ? info
          : `<div class="pk-passages">${paragraphs.map((s) => '<p>' + s + '</p>').join('')}</div>
          ${i === 3 ? '<aside>“救困扶危”是说帮助有困难、遇到危险的人。“黎庶”就是老百姓。</aside>' : ''}
          <a href="${D.sources[0].url}">对照原文　→</a>
          <button class="pk-evidence" data-peach="source">演义与史实</button>`);
      if (!modal.open) modal.showModal();
      else key('close').focus();
      modal.scrollTop = 0;
    }
    function setZoom(n) {
      if (!stage) return;
      view.zoom = clamp(n, 0.76, 1.57);
      paint();
    }
    function screen() {
      if (document.fullscreenElement) document.exitFullscreen();
      else if (root.requestFullscreen) root.requestFullscreen().catch(() => flash('当前浏览器不支持全屏'));
    }
    function toggle() {
      playing || turn ? pause() : play();
    }
    function steer(k) {
      if (k === 'play') toggle();
      if (k === 'mute') {
        sound = !sound;
        buttons();
        sync(true);
        if (sound && !playing) flash('继续播放时将开启配乐');
      }
      if (k === 'prev') jump(t > D.close ? pages.length - 1 : current() - 1);
      if (k === 'next') jump(idx() + 1);
      if (k === 'replay') play(true);
      if (k === 'source' || k === 'book') openText(k === 'source');
      if (k === 'zoom' || k === 'out') setZoom(view.zoom * (k === 'zoom' ? 1.15 : 1 / 1.15));
      if (k === 'reset') reset();
      if (k === 'fullscreen') screen();
      if (k === 'close') modal.close();
    }
    on(root, 'click', (e) => {
      const b = e.target.closest('button');
      if (!b) return;
      if (b.dataset.peach) steer(b.dataset.peach);
      if (b.dataset.act != null) jump(Number(b.dataset.act));
    });
    on(modal, 'click', (e) => {
      if (e.target === modal) modal.close();
    });
    on(document, 'fullscreenchange', () => {
      const full = !!document.fullscreenElement;
      describe(key('fullscreen'), full ? '退出全屏' : '全屏', full ? 'exit' : 'fullscreen');
      size();
    });
    on(document, 'keydown', (e) => {
      if (!loaded || modal.open || e.altKey || e.metaKey || e.ctrlKey || e.target === bar) return;
      if (stage && e.shiftKey && e.key.startsWith('Arrow')) {
        e.preventDefault();
        pause();
        view.yaw = clamp(view.yaw + ({ ArrowLeft: -0.08, ArrowRight: 0.08 }[e.key] || 0), -0.68, 0.68);
        view.el = clamp(view.el + ({ ArrowDown: -0.06, ArrowUp: 0.06 }[e.key] || 0), -0.28, 0.92);
        paint();
        return;
      }
      const action = {
        ArrowLeft: 'prev',
        ArrowRight: 'next',
        Home: 'replay',
        '+': 'zoom',
        '-': 'out',
        0: 'reset',
      }[e.key];
      if (action) {
        e.preventDefault();
        steer(action);
        return;
      }
      if (e.code === 'Space' && !e.target.closest('button,a')) {
        e.preventDefault();
        toggle();
      }
    });
    on(bar, 'input', () => {
      cancelAnimationFrame(raf);
      turn = null;
      t = Number(bar.value);
      epoch = clock() - t;
      if (ended()) playing = false;
      buttons();
      paint();
      sync(true);
      if (playing) raf = requestAnimationFrame(tick);
    });
    const pointers = new Map();
    let drag;
    const pinch = () => {
      const [a, b] = pointers.values();
      return Math.max(1, Math.hypot(a.x - b.x, a.y - b.y));
    };
    on(canvas, 'pointerdown', (e) => {
      if (e.button !== 0 || !stage) return;
      canvas.setPointerCapture(e.pointerId);
      pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
      drag = { x: e.clientX, y: e.clientY, ...view, did: false };
      if (pointers.size >= 2) {
        drag.distance = pinch();
        drag.did = true;
        pause();
      }
    });
    on(canvas, 'pointermove', (e) => {
      if (!drag || !pointers.has(e.pointerId)) return;
      pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
      if (pointers.size > 1) {
        setZoom((drag.zoom * pinch()) / drag.distance);
        return;
      }
      const dx = e.clientX - drag.x,
        dy = e.clientY - drag.y;
      if (!drag.did && Math.hypot(dx, dy) < 4) return;
      if (!drag.did) {
        drag.did = true;
        pause();
      }
      view.yaw = clamp(drag.yaw - (dx * 1.92) / canvas.clientWidth, -0.68, 0.68);
      view.el = clamp(drag.el + (dy * 1.38) / canvas.clientHeight, -0.28, 0.92);
      paint();
    });
    function lift(e) {
      if (!pointers.delete(e.pointerId)) return;
      if (e.type === 'pointerup' && drag && !drag.did) toggle();
      const finger = pointers.values().next().value;
      drag = finger ? { ...finger, ...view, did: true } : null;
    }
    for (const type of ['pointerup', 'pointercancel', 'lostpointercapture']) on(canvas, type, lift);
    on(
      canvas,
      'wheel',
      (e) => {
        if (!stage || e.ctrlKey) return;
        e.preventDefault();
        setZoom(view.zoom * Math.exp(-e.deltaY * 0.0015));
      },
      { passive: false },
    );
    on(plate, 'click', toggle);
    on(document, 'visibilitychange', () => {
      if (document.hidden) {
        cancelAnimationFrame(raf);
        sync();
        if (turn) {
          t = turn.dest;
          turn = null;
          paint();
        }
      } else if (playing) {
        epoch = clock() - t;
        sync(true);
        raf = requestAnimationFrame(tick);
      }
    });
    function fallback() {
      stage = null;
      root.classList.add('pk-static');
      plate.hidden = false;
      last = -2;
      get('.pk-loading').textContent = '静态绘本 · 可逐幕阅读';
      paint();
    }
    const ro = new ResizeObserver(size);
    ro.observe(get('.pk-mat'));
    release = () => {
      abort.abort();
      ro.disconnect();
      cancelAnimationFrame(raf);
      clearTimeout(flashTimer);
      audio.pause();
      audio.removeAttribute('src');
      audio.load();
      if (scoreURL) URL.revokeObjectURL(scoreURL);
      if (modal.open) modal.close();
      stage?.dispose();
      stage = null;
    };
    on(canvas, 'webglcontextlost', () => {
      if (loaded) fallback();
    });
    buttons();
    size();
    try {
      const instance = await window.SANGUO_PAPER.create(canvas, D);
      if (abort.signal.aborted) {
        instance.dispose();
        return;
      }
      stage = instance;
      plate.hidden = true;
      get('.pk-loading').hidden = true;
    } catch (e) {
      if (abort.signal.aborted) return;
      console.warn('实时纸景暂不可用', e);
      fallback();
    }
    loaded = true;
    root.classList.add('pk-ready');
    paint();
    if (!reduced && start === -1 && !modal.open) play();
  }
  function stop() {
    release?.();
    release = null;
  }
  return { page, mount, stop };
})();
