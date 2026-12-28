/* Pointer intent: moving, dragging, and settled reading never share a highlight. */
(function (scope) {
  function create({
    hit,
    show,
    inSphere,
    onRegion = () => {},
    schedule = setTimeout,
    cancel = clearTimeout,
    delay = 360,
  }) {
    let timer = null,
      point = null,
      down = null,
      dragged = false,
      inside = false,
      disposed = false,
      settled = null,
      downHit = null,
      downTouch = false;
    function clear() {
      if (timer !== null) cancel(timer);
      timer = null;
      settled = null;
      show(null, null, 'moving');
    }
    function region(p) {
      const value = !!p && inSphere(p);
      if (value !== inside) {
        inside = value;
        onRegion(value);
      }
    }
    function arm() {
      if (!inside || down || disposed) return;
      const target = { ...point };
      timer = schedule(() => {
        timer = null;
        if (!down && inside && !disposed) {
          settled = hit(target);
          show(settled, target, 'settled');
        }
      }, delay);
    }
    function move(p) {
      if (!down && point && Math.hypot(p.x - point.x, p.y - point.y) < 0.5) return false;
      point = p;
      region(p);
      clear();
      if (down) {
        if (Math.hypot(p.x - down.x, p.y - down.y) > 4) dragged = true;
        return dragged;
      }
      if (inside) arm();
      else show(null, null, 'outside');
      return false;
    }
    function start(p, { touch = false } = {}) {
      downTouch = touch;
      point = p;
      region(p);
      downHit = settled;
      clear();
      down = { ...p };
      dragged = false;
    }
    function markDrag() {
      dragged = true;
      clear();
    }
    function end(p) {
      point = p;
      region(p);
      let click = down && !dragged ? hit(p) : null;
      if (click?.type === 'edge' && !downTouch && (downHit?.type !== 'edge' || downHit.id !== click.id))
        click = null;
      down = null;
      clear();
      if (!dragged) arm();
      else show(null, null, 'idle');
      return click;
    }
    function resume(p = point) {
      point = p;
      region(p);
      clear();
      if (inside) arm();
      else show(null, null, 'outside');
    }
    function wheel(p) {
      resume(p);
    }
    function leave() {
      point = null;
      region(null);
      clear();
      show(null, null, 'outside');
    }
    function cancelGesture() {
      down = null;
      dragged = false;
      clear();
    }
    return {
      move,
      start,
      end,
      markDrag,
      wheel,
      resume,
      leave,
      cancel: cancelGesture,
      clear,
      get settled() {
        return settled;
      },
      get inside() {
        return inside;
      },
      get dragging() {
        return dragged;
      },
      dispose() {
        disposed = true;
        cancelGesture();
        point = null;
      },
    };
  }
  const controls = { create };
  scope.SANGUO_STAR_INPUT = controls;
})(typeof window === 'object' ? window : globalThis);
