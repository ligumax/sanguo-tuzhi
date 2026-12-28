/* Two-sided paper transition. Reading content remains in the ordinary DOM. */
window.SANGUO_PICTUREBOOK_TURN = (() => {
  let active = null;
  function create(spread) {
    stop();
    const abort = new AbortController(),
      motion = matchMedia('(prefers-reduced-motion: reduce)');
    const state = { spread, abort, turnId: 0, animation: null, overlay: null };
    active = state;
    const clear = () => {
      state.animation?.cancel();
      state.animation = null;
      state.overlay?.remove();
      state.overlay = null;
      spread.style.minHeight = '';
      spread.dataset.turning = 'false';
    };
    const cancel = () => {
      state.turnId++;
      clear();
    };
    const copy = (node) => {
      const result = node.cloneNode(true);
      result.removeAttribute('id');
      result.querySelectorAll('[id]').forEach((e) => e.removeAttribute('id'));
      result
        .querySelectorAll('a,button,select,input,[tabindex]')
        .forEach((e) => e.setAttribute('tabindex', '-1'));
      return result;
    };
    const panel = (node, cls) => {
      const div = document.createElement('div');
      div.className = cls;
      div.append(copy(node));
      return div;
    };
    async function change(draw, forward) {
      cancel();
      const turnId = state.turnId;
      const oldBox = spread.getBoundingClientRect(),
        mobile = innerWidth <= 800;
      const old = copy(spread);
      old.removeAttribute('data-turning');
      draw();
      if (motion.matches || !spread.animate) return;
      const newBox = spread.getBoundingClientRect();
      spread.style.minHeight = Math.max(oldBox.height, newBox.height) + 'px';
      spread.dataset.turning = 'true';
      const overlay = document.createElement('div');
      overlay.className = 'picturebook-turn-overlay';
      overlay.setAttribute('aria-hidden', 'true');
      overlay.inert = true;
      state.overlay = overlay;
      const leaf = document.createElement('div');
      leaf.className = `picturebook-leaf ${forward ? 'pb-forward' : 'pb-backward'}${mobile ? ' pb-single' : ''}`;
      if (mobile) {
        leaf.append(panel(old, 'pb-face pb-front'));
        const back = document.createElement('div');
        back.className = 'pb-face pb-back pb-paper';
        leaf.append(back);
      } else {
        const previousArt = old.querySelector('.picturebook-art'),
          previousCopy = old.querySelector('.picturebook-copy');
        overlay.append(
          panel(
            forward ? previousArt : previousCopy,
            `pb-still ${forward ? 'pb-still-left' : 'pb-still-right'}`,
          ),
        );
        leaf.append(panel(forward ? previousCopy : previousArt, 'pb-face pb-front'));
        leaf.append(
          panel(spread.querySelector(forward ? '.picturebook-art' : '.picturebook-copy'), 'pb-face pb-back'),
        );
      }
      overlay.append(leaf);
      spread.append(overlay);
      const images = await Promise.allSettled([...spread.querySelectorAll('img')].map((img) => img.decode()));
      if (active !== state || turnId !== state.turnId || !spread.isConnected) return;
      if (images.some((result) => result.status === 'rejected')) {
        clear();
        return;
      }
      state.animation = leaf.animate(
        [{ transform: 'rotateY(0deg)' }, { transform: `rotateY(${forward ? -180 : 180}deg)` }],
        { duration: 760, easing: 'cubic-bezier(.38,.02,.22,1)', fill: 'forwards' },
      );
      try {
        await state.animation.finished;
      } catch {
        /* Resize, navigation or a motion preference change completes the visible page. */
      }
      if (turnId === state.turnId) clear();
    }
    let width = innerWidth;
    window.addEventListener(
      'resize',
      () => {
        if (width !== innerWidth) {
          width = innerWidth;
          cancel();
        }
      },
      { signal: abort.signal },
    );
    motion.addEventListener(
      'change',
      () => {
        if (motion.matches) cancel();
      },
      { signal: abort.signal },
    );
    document.addEventListener(
      'visibilitychange',
      () => {
        if (document.hidden) cancel();
      },
      { signal: abort.signal },
    );
    state.cancel = cancel;
    spread.dataset.turning = 'false';
    return { change, cancel };
  }
  function stop() {
    if (!active) return;
    const state = active;
    active = null;
    state.abort.abort();
    state.cancel();
  }
  return { create, stop };
})();
