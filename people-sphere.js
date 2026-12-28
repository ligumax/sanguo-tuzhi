/* Small, deterministic 3D geometry for the SVG renderer. */
(function (scope) {
  const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
  const unit = (p) => {
    const n = Math.hypot(...p) || 1;
    return p.map((v) => v / n);
  };
  function rotate(p, yaw, pitch) {
    const x = p[0] * Math.cos(yaw) + p[2] * Math.sin(yaw);
    const z = p[2] * Math.cos(yaw) - p[0] * Math.sin(yaw);
    return [x, p[1] * Math.cos(pitch) - z * Math.sin(pitch), p[1] * Math.sin(pitch) + z * Math.cos(pitch)];
  }
  function project(p, camera) {
    const v = rotate(p, camera.yaw, camera.pitch),
      scale = 3.8 / (3.8 - v[2]);
    return {
      x: camera.cx + v[0] * camera.radius * scale,
      y: camera.cy + v[1] * camera.radius * scale,
      z: v[2],
      scale,
    };
  }
  function fibonacci(i, count) {
    const y = 1 - (2 * (i + 0.5)) / count,
      r = Math.sqrt(1 - y * y),
      a = i * Math.PI * (3 - Math.sqrt(5));
    return [Math.cos(a) * r, y, Math.sin(a) * r];
  }
  function arc(a, b, lane = 0) {
    const dot = clamp(
        a.reduce((s, v, i) => s + v * b[i], 0),
        -1,
        1,
      ),
      angle = Math.acos(dot);
    let normal = unit([a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]);
    if (Math.hypot(...normal) < 0.5)
      normal = Math.abs(a[0]) < 0.8 ? unit([0, a[2], -a[1]]) : unit([-a[2], 0, a[0]]);
    return Array.from({ length: 25 }, (_, i) => {
      const t = i / 24,
        sine = Math.sin(angle);
      let p;
      if (Math.abs(sine) > 0.001)
        p = a.map((v, k) => (v * Math.sin((1 - t) * angle) + b[k] * Math.sin(t * angle)) / sine);
      else if (dot < 0) p = a.map((v, k) => v * Math.cos(Math.PI * t) + normal[k] * Math.sin(Math.PI * t));
      else p = a.map((v, k) => v * (1 - t) + b[k] * t);
      return p.map((v, k) => v + normal[k] * lane * 0.045 * Math.sin(Math.PI * t));
    });
  }
  function segmentDistance(p, a, b) {
    const dx = b.x - a.x,
      dy = b.y - a.y,
      den = dx * dx + dy * dy;
    const t = den ? clamp(((p.x - a.x) * dx + (p.y - a.y) * dy) / den, 0, 1) : 0;
    return Math.hypot(p.x - a.x - t * dx, p.y - a.y - t * dy);
  }
  function nearestEdge(p, entries, tolerance = 6) {
    let best = null,
      distance = tolerance;
    for (const edge of entries) {
      if (edge.pickable === false) continue;
      for (let i = 1; i < edge.points.length; i++) {
        if (edge.frontOnly && (edge.points[i - 1].z < 0 || edge.points[i].z < 0)) continue;
        const d = segmentDistance(p, edge.points[i - 1], edge.points[i]);
        if (d < distance - 0.001 || (Math.abs(d - distance) < 0.001 && best && edge.id < best.id)) {
          best = edge;
          distance = d;
        }
      }
    }
    return best;
  }
  function inSphere(p, camera) {
    return Math.hypot(p.x - camera.cx, p.y - camera.cy) <= (camera.radius * 3.8) / Math.sqrt(3.8 * 3.8 - 1);
  }
  function pickNode(p, nodes) {
    const visible = nodes.filter((n) => n.z > 0.02),
      distance = (n) => Math.hypot(p.x - n.x, p.y - n.y);
    // A direct dot hit must win over a nearby person's label rectangle.
    const dot = visible
      .filter((n) => distance(n) <= (n.dotRadius ?? Math.min(3, n.radius)) + 0.5)
      .sort((a, b) => distance(a) - distance(b) || b.z - a.z)[0];
    if (dot) return dot;
    const label = visible
      .filter(
        (n) =>
          n.labelBox &&
          p.x >= n.labelBox.x &&
          p.x <= n.labelBox.x + n.labelBox.w &&
          p.y >= n.labelBox.y &&
          p.y <= n.labelBox.y + n.labelBox.h,
      )
      .sort((a, b) => b.z - a.z)[0];
    if (label) return label;
    return (
      visible
        .filter((n) => distance(n) <= n.radius)
        .sort((a, b) => distance(a) - distance(b) || b.z - a.z)[0] || null
    );
  }
  const geometry = {
    clamp,
    unit,
    rotate,
    project,
    fibonacci,
    arc,
    segmentDistance,
    nearestEdge,
    inSphere,
    pickNode,
  };
  scope.SANGUO_SPHERE = geometry;
})(typeof window === 'object' ? window : globalThis);
