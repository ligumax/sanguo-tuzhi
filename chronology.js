/* The vignettes are decorative. All dates, names and map targets come from the same list. */
window.SANGUO_CHRONOLOGY = (() => {
  const sprite = 'assets/icons/chronology.svg';
  const opening = 10000,
    passage = 5000;
  const details = { 184: 'banner', 200: 'fire', 208: 'ship' };
  let unmount;
  function point([year, name], index) {
    const detail = details[year];
    const periods = window.SANGUO_TIMELINE.periods;
    const era = year ? periods.find((p) => p.start <= +year && +year <= p.end) : periods[0];
    const target = year
      ? `data-year="${year}" aria-label="${year}年，${name}，在地图上查看"`
      : `aria-label="序章，${name}，重看首页山水" aria-current="true"`;
    return `<button type="button" class="time-point${year ? '' : ' era-prologue active'}" ${target} data-period="${era.name}" title="${era.label}" style="--step:${index}">
      <span class="era-scene" aria-hidden="true">
        <svg viewBox="0 0 128 72" focusable="false">
          <use href="${sprite}#${year ? 'era-' + year : 'prologue'}"/>
          ${detail ? `<use class="era-${detail}" href="${sprite}#${detail}-${year}"/>` : ''}
        </svg>
      </span>
      <span class="time-node" aria-hidden="true"></span>
      <span class="time-year">${year ? year + '<small>年</small>' : '序章'}</span>
      <span class="time-event">${name}</span>
    </button>`;
  }
  function render(eras) {
    const stops = [[null, '汉末山河'], ...eras];
    return `<section class="timeline-band" aria-labelledby="home-chronology-title">
      <div class="container timeline-layout">
        <div class="chronology-caption">
          <span class="chronology-kicker">汉末 · 三国 · 西晋</span>
          <h2 id="home-chronology-title">三国年代简表</h2>
          <span class="chronology-range">${eras[0][0]} <i></i> ${eras.at(-1)[0]} 年</span>
          <span class="chronology-hint" aria-hidden="true">在地图上查看 ↗</span>
          <button type="button" class="era-toggle" aria-label="暂停年代轮播" title="暂停年代轮播"></button>
          <div class="era-arrows">
            <button type="button" aria-label="向前查看年代" disabled></button>
            <button type="button" aria-label="向后查看年代"></button>
          </div>
        </div>
        <div class="timeline-scroll" role="group" aria-label="选择年份查看地图，可横向滚动">
          <div class="timeline" style="--count:${stops.length};--index:0">
            <div class="era-rail" aria-hidden="true"></div>
            <div class="era-marker" aria-hidden="true">
              <div class="era-sun"></div><span class="era-birds"><i></i></span>
              <span class="era-seal"></span>
            </div>
            ${stops.map(point).join('')}
            <div class="era-river" aria-hidden="true">
              <div class="era-boat"><svg viewBox="0 0 46 32" focusable="false"><use href="${sprite}#ferry"/></svg></div>
            </div>
          </div>
        </div>
      </div>
    </section>`;
  }
  function stop() {
    unmount?.();
    unmount = null;
  }
  function mount(paintings) {
    stop();
    const band = document.querySelector('.timeline-band');
    if (!band) return;
    const strip = band.querySelector('.timeline-scroll'),
      track = strip.querySelector('.timeline');
    const points = [...track.querySelectorAll('.time-point')],
      boat = track.querySelector('.era-boat');
    const toggle = band.querySelector('.era-toggle'),
      [prev, next] = band.querySelectorAll('.era-arrows button');
    const hero = document.querySelector('.home-hero');
    const controller = new AbortController(),
      options = { signal: controller.signal };
    const reduced = matchMedia('(prefers-reduced-motion: reduce)');
    const motionAllowed = () => !reduced.matches && !navigator.connection?.saveData;
    let index = 0,
      voyage,
      visible = true,
      pointing = false,
      focused = false,
      stopped = false;
    let touching = false,
      settleTimer,
      imageTimer,
      painting,
      pending;
    const suspended = () => document.hidden || !visible;
    const holding = () => pointing || focused || stopped || touching || !!settleTimer;

    function returnToRiver() {
      if (!painting) return;
      const old = painting;
      painting = null;
      old.classList.remove('shown');
      const fade = old.getAnimations().find((a) => a.transitionProperty === 'opacity');
      if (fade)
        fade.finished.then(
          () => old.remove(),
          () => old.remove(),
        );
      else old.remove();
    }
    // The prologue uses the original animated river. Only dated stops need an overlay.
    function illustrate(delay) {
      clearTimeout(imageTimer);
      pending = null;
      const year = points[index].dataset.year,
        src = paintings[year];
      if (!src) return returnToRiver();
      if (!motionAllowed() || suspended() || painting?.getAttribute('src') === src) return;
      imageTimer = setTimeout(async () => {
        const image = new Image();
        pending = image;
        image.alt = '';
        image.className = 'era-painting';
        image.dataset.year = year;
        image.src = src;
        try {
          await image.decode();
        } catch {
          if (pending === image) returnToRiver();
          return;
        }
        if (controller.signal.aborted || pending !== image || suspended() || !motionAllowed()) return;
        pending = null;
        returnToRiver();
        painting = image;
        hero.append(image);
        // Establish the transparent state before crossfading both layers.
        image.getAnimations();
        image.classList.add('shown');
      }, delay);
    }

    // One animation is both the boat's position and the clock for changing years.
    // On the final leg the boat sails out to the right and returns from the left.
    function sail() {
      voyage?.cancel();
      const end = index === points.length - 1;
      const frame = (offset, x, opacity) => ({ offset, transform: 'translateX(' + x * 100 + '%)', opacity });
      const frames = [frame(0, index, 0), frame(0.14, index + 0.14, 1)];
      if (end) frames.push(frame(0.5, index + 0.5, 0), frame(0.5, -0.5, 0));
      const next = end ? 0 : index + 1;
      frames.push(frame(0.86, next - 0.14, 1), frame(1, next, 0));
      voyage = boat.animate(frames, { duration: index === 0 ? opening : passage, fill: 'both' });
      voyage.onfinish = (event) => {
        if (event.target !== voyage || controller.signal.aborted) return;
        select(next, true);
      };
    }
    function syncMotion() {
      const still = !motionAllowed(),
        paused = suspended(),
        hold = holding();
      band.classList.toggle('still', still);
      band.classList.toggle('paused', paused);
      band.classList.toggle('holding', hold);
      hero.toggleAttribute('data-era-paused', paused || hold);
      if (still) {
        voyage?.cancel();
        voyage = null;
        clearTimeout(imageTimer);
        hero.querySelectorAll('.era-painting').forEach((image) => image.remove());
        painting = pending = null;
        return;
      }
      if (!voyage) sail();
      if (paused || hold) voyage.pause();
      else if (voyage.playState === 'paused') voyage.play();
    }
    function refresh() {
      syncMotion();
      // CSS animation-play-state does not suspend an opacity transition in flight.
      for (const image of hero.querySelectorAll('.era-painting')) {
        for (const fade of image.getAnimations()) {
          if (fade.transitionProperty !== 'opacity') continue;
          if (suspended()) fade.pause();
          else if (fade.playState === 'paused') fade.play();
        }
      }
      illustrate(0);
    }
    function select(i, automatic = false) {
      if (i === index) return;
      points[index].classList.remove('active');
      points[index].removeAttribute('aria-current');
      index = i;
      points[i].classList.add('active');
      points[i].setAttribute('aria-current', 'true');
      track.classList.toggle('restart', automatic && i === 0);
      track.style.setProperty('--index', i);
      if (motionAllowed()) sail();
      syncMotion();
      illustrate(automatic ? 0 : 135);
      if (automatic) follow();
    }
    function follow() {
      // Move only the horizontal strip. Keep the next port visible on narrow screens.
      if (strip.scrollWidth <= strip.clientWidth) return;
      const width = track.clientWidth / points.length;
      const left = Math.max(0, (index + 2) * width - strip.clientWidth);
      strip.scrollTo({ left, behavior: index && motionAllowed() ? 'smooth' : 'instant' });
    }
    const observer = new IntersectionObserver(([entry]) => {
      if (visible === entry.isIntersecting) return;
      visible = entry.isIntersecting;
      refresh();
    });
    observer.observe(band);
    document.addEventListener('visibilitychange', refresh, options);
    reduced.addEventListener('change', refresh, options);
    navigator.connection?.addEventListener('change', refresh, options);

    for (const area of [hero, band]) {
      area.addEventListener(
        'pointerenter',
        (e) => {
          if (e.pointerType === 'touch') return;
          pointing = true;
          syncMotion();
        },
        options,
      );
      area.addEventListener(
        'pointerleave',
        (e) => {
          if (e.pointerType === 'touch') return;
          pointing = false;
          syncMotion();
        },
        options,
      );
    }
    toggle.onclick = () => {
      stopped = !stopped;
      toggle.classList.toggle('stopped', stopped);
      toggle.ariaLabel = toggle.title = stopped ? '继续年代轮播' : '暂停年代轮播';
      syncMotion();
    };
    points.forEach((button, i) => {
      button.onpointerenter = (e) => {
        if (e.pointerType === 'touch') return;
        band.classList.toggle('exploring', i !== 0);
        select(i);
      };
      button.onfocus = () => {
        focused = true;
        band.classList.toggle('exploring', i !== 0);
        syncMotion();
        select(i);
      };
      button.onblur = () => {
        focused = false;
        band.classList.remove('exploring');
        syncMotion();
      };
      button.onkeydown = (e) => {
        const target = { ArrowRight: i + 1, ArrowLeft: i - 1, Home: 0, End: points.length - 1 }[e.key];
        if (target === undefined) return;
        e.preventDefault();
        const item = points[target];
        if (!item) return;
        item.focus({ preventScroll: true });
        if (strip.scrollWidth > strip.clientWidth)
          item.scrollIntoView({
            inline: 'center',
            block: 'nearest',
            behavior: motionAllowed() ? 'smooth' : 'instant',
          });
      };
      button.onclick = (e) => {
        if (button.dataset.year) {
          location.hash = '/map?year=' + button.dataset.year;
          return;
        }
        select(0);
        if (voyage) voyage.currentTime = 0;
        if (e.detail) button.blur();
      };
    });
    track.onpointerleave = () => band.classList.toggle('exploring', focused && index !== 0);

    // Let a swipe settle before resuming. Never drag the page back to an offscreen year.
    function settle() {
      clearTimeout(settleTimer);
      settleTimer = setTimeout(() => {
        settleTimer = null;
        const width = track.clientWidth / points.length;
        const first = Math.max(0, Math.min(points.length - 1, Math.round(strip.scrollLeft / width)));
        const last = first + Math.round(strip.clientWidth / width) - 1;
        if (!focused && (index < first || index > last)) select(first);
        syncMotion();
      }, 480);
      syncMotion();
    }
    band.addEventListener(
      'touchstart',
      () => {
        touching = true;
        syncMotion();
      },
      { ...options, passive: true },
    );
    for (const event of ['touchend', 'touchcancel']) {
      band.addEventListener(
        event,
        () => {
          touching = false;
          settle();
        },
        options,
      );
    }
    strip.addEventListener(
      'wheel',
      (e) => {
        if (e.deltaX) settle();
      },
      { ...options, passive: true },
    );
    function updateArrows() {
      prev.disabled = strip.scrollLeft <= 1;
      next.disabled = strip.scrollLeft + strip.clientWidth >= strip.scrollWidth - 1;
      prev.parentElement.hidden = prev.disabled && next.disabled;
    }
    for (const [button, direction] of [
      [prev, -1],
      [next, 1],
    ]) {
      button.onclick = () => {
        settle();
        strip.scrollBy({
          left: direction * strip.clientWidth,
          behavior: motionAllowed() ? 'smooth' : 'instant',
        });
      };
    }
    strip.onscroll = () => {
      updateArrows();
      if (settleTimer) settle();
    };
    const resize = new ResizeObserver(() => {
      updateArrows();
      if (!holding() && motionAllowed()) follow();
    });
    resize.observe(strip);
    updateArrows();
    syncMotion();
    unmount = () => {
      clearTimeout(settleTimer);
      clearTimeout(imageTimer);
      voyage?.cancel();
      controller.abort();
      observer.disconnect();
      resize.disconnect();
    };
  }
  return { render, mount, stop };
})();
