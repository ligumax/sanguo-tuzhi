/* A shared geographic camera for Blender actors, water, forests and the atlas. */
window.SANGUO_SCENERY = (() => {
  const content = SANGUO_TABLEAUX;
  const tone = {
    iron: 0x364f7b,
    red: 0xc42e17,
    jade: 0x1b7853,
    ochre: 0xf2ac17,
    gold: 0xffc641,
    ivory: 0xffedca,
    violet: 0x633f80,
  };
  const climates = {
    dawn: [1.06, 1.01, 0.94, 0],
    mist: [0.93, 1.03, 1.06, 0.22],
    dusk: [1.07, 0.88, 0.78, 0.04],
    fire: [1.03, 0.83, 0.76, 0.07],
    rain: [0.71, 0.84, 0.96, 0.25],
    frost: [0.91, 1.01, 1.13, 0.24],
    dust: [1.08, 0.97, 0.81, 0.1],
    autumn: [1.09, 0.96, 0.82, 0.035],
    night: [0.53, 0.68, 0.87, 0.09],
  };
  const water = new Set(['firefleet', 'flotilla', 'flood', 'stealth']);
  // Local materials for the event stage only. The map still uses the geographic texture.
  const floor = {
    visit: 3,
    court: 4,
    audience: 4,
    mourning: 5,
    entry: 5,
    coup: 5,
    submit: 5,
    vigil: 6,
    caravan: 7,
    refugees: 7,
    march: 7,
  };
  const twilight = {
    night: [0.32, 0.49, 0.74, 0.18],
    fire: [0.79, 0.64, 0.63, 0.09],
    dusk: [1.03, 0.8, 0.71, 0.12],
  };
  const fract = (n) => n - Math.floor(n),
    rand = (i) => fract(Math.sin(i * 27.851 + 0.973) * 3245.134);
  function readMeshes(data) {
    const length = new DataView(data).getUint32(0, true);
    return {
      ranges: JSON.parse(new TextDecoder().decode(new Uint8Array(data, 4, length))),
      vertices: new Uint8Array(data, 4 + length),
    };
  }
  function groves(mask, sites, mesh, sx, sy) {
    const c = document.createElement('canvas'),
      w = (c.width = mask.width),
      h = (c.height = mask.height);
    const ctx = c.getContext('2d');
    ctx.drawImage(mask, 0, 0);
    const data = ctx.getImageData(0, 0, w, h).data,
      rows = [];
    const avoid = SANGUO_MAP_DATA.places.map((p) => [
      (p.coordinates[0] - 96) * 0.84,
      45.5 - p.coordinates[1],
    ]);
    for (let i = 0; i < data.length; i += 4) {
      if (!data[i]) continue;
      const k = i >> 2,
        x = ((k % w) / (w - 1)) * sx,
        y = (Math.floor(k / w) / (h - 1)) * sy;
      if (
        sites.some((q) => (x - q.x) ** 2 + (y - q.y) ** 2 < q.size * q.size * 1.56) ||
        avoid.some(([u, v]) => (x - u) ** 2 + (y - v) ** 2 < 0.025)
      )
        continue;
      const z = mesh.elevation(x, y),
        pine = data[i] >= 178;
      const species = pine ? 'pine' : rand(k) < 0.71 ? 'tree' : 'pine';
      const scale = (0.043 + rand(k + 9) * 0.059) * (pine ? 1.18 : 1);
      const tint = pine ? [0x174233, 0x1a4b3d, 0x38664a] : [0x57753a, 0x658448, 0x275739, 0x9b8633];
      rows.push({ x, y, z, k, species, scale, col: tint[Math.floor(rand(k + 27) * tint.length)] });
    }
    c.width = c.height = 1;
    return rows;
  }
  function cast(scene, time, put, spark) {
    const { kind, tone: shade } = scene,
      color = tone[shade],
      enemy = shade === 'iron' ? tone.red : tone.iron;
    const loop = (i, n, speed) => fract(time * speed + (i + 0.5) / n);
    const group = (role, n, x, y, dx, dy, sz, dir, tint, walk = 0) => {
      for (let i = 0; i < n; i++) put(role, x + i * dx, y + i * dy, sz, dir, tint, i * 1.417, walk);
    };
    if (water.has(kind)) {
      const fire = kind === 'firefleet',
        flood = kind === 'flood',
        stealth = kind === 'stealth';
      for (let i = 0; i < 5; i++) {
        const dir = fire && i < 2 ? -1 : 1,
          f = dir * (Math.sin(time * 0.26 + i * 0.93) * 0.52);
        const x = [-5.9, 1.1, 6.85, -3.24, 3.44][i] + f;
        const y = [-1.42, -2.67, -0.9, 1.68, 2.04][i] + Math.sin(time * 0.49 + i) * 0.22;
        const size = [0.79, 0.82, 0.65, 1, 0.82][i],
          skiff = stealth || (flood && i > 1);
        const yaw = dir < 0 ? Math.PI - 0.37 : -0.31 + (i - 2) * 0.064,
          bob = 0.11 + Math.sin(time * 1.42 + i) * 0.086;
        put(
          skiff ? 'skiff' : fire && i > 1 ? 'barque' : 'junk',
          x,
          y,
          size,
          yaw,
          fire && i < 2 ? enemy : color,
          i * 1.67,
          2,
          bob,
        );
        spark('wake', x, y, 0.09, i, size, yaw);
        if (fire && i < 2)
          for (let j = 0; j < 3; j++) {
            const offset = (j - 1) * 1.8 * size;
            spark(
              'fire',
              x + Math.cos(yaw) * offset,
              y + Math.sin(yaw) * offset,
              bob + size * 1.16,
              i * 3 + j,
              0.89 + rand(i * 3 + j) * 0.33,
            );
          }
      }
      return;
    }
    if (['caravan', 'refugees', 'march', 'journey'].includes(kind)) {
      const march = kind === 'march',
        trail = kind === 'journey';
      for (let i = 0; i < 3; i++) {
        const x = (loop(i, 3, 0.044) - 0.5) * 19.5,
          y = -0.24 + Math.sin(x * 0.397) * 0.85;
        const a = Math.atan(0.336 * Math.cos(x * 0.397));
        put(i === 0 || march || trail ? 'marshal' : 'horse', x, y, 0.98, a, color, i, 1);
        if (!i || march || trail) put('rider', x - 2.3, y - 0.72, 0.887, a, color, i + 0.4, 1);
        else put('cart', x - 2.44, y - 0.58 * Math.cos(x * 0.397), 0.91, a, color, i, 1);
        spark('dust', x - 1.26, y, 0.23, i, 1.1);
      }
      for (let i = 0; i < (trail ? 5 : 17); i++) {
        const x = (loop(i, trail ? 5 : 17, 0.039) - 0.5) * 19;
        const y = (i % 2 ? 2.33 : -2.29) + Math.sin(x * 0.397) * 0.73;
        const role = march || trail ? (i % 5 === 0 ? 'bearer' : 'guard') : i % 2 ? 'porter' : 'pilgrim';
        put(role, x, y, 0.9 + rand(i) * 0.15, 0.2 * Math.cos(x * 0.4), i % 3 ? color : 0x784226, i * 2.68, 1);
      }
      return;
    }
    if (['battle', 'campfire', 'rally', 'siege', 'pass', 'garrison'].includes(kind)) {
      const camp = kind === 'campfire' || kind === 'garrison',
        siege = kind === 'siege' || kind === 'pass',
        rally = kind === 'rally';
      if (siege) {
        put('gate', 1, -2.72, 1.13, 0, enemy);
        if (kind === 'pass')
          for (const side of [-1, 1])
            for (let i = 0; i < 5; i++)
              put(
                'crag',
                side * (6 + i * 0.74),
                -1.7 + rand(i),
                1.44 + rand(i + 1) * 1.75,
                0.22 * i,
                0x51704c,
              );
      }
      if (camp)
        for (let j = 0; j < 5; j++) {
          put('tent', -6.5 + 3.36 * j, -2.82, 0.87, 0.58, enemy);
          if (kind === 'campfire' && j !== 1) spark('fire', -6.65 + j * 3.36, -2.48, 0.65, j, 1.15);
        }
      for (let j = 0; j < 2; j++) {
        const side = j ? -1 : 1,
          c = rally || kind === 'garrison' || siege ? color : j ? enemy : color;
        const a = j ? Math.PI + 0.11 : -0.11;
        for (let row = 0; row < 3; row++)
          for (let i = 0; i < 6; i++) {
            const y = (camp || siege ? 0.45 : -0.49) + i * 0.73 - 1.05 + rand(i + row) * 0.3;
            const push = 0.5 - 0.5 * Math.cos(time * 1.18 - row * 0.22 - i * 0.051);
            const advance = rally ? 0.16 : kind === 'garrison' ? 0.31 * push : 2.36 * push;
            const x = side * (-3.44 - 1.37 * row + advance + 0.27 * rand(row * 7 + i));
            const flag = i === 0 || (i === 4 && row === 1);
            put(
              flag ? 'bearer' : rally ? 'pilgrim' : 'guard',
              x,
              y,
              0.83 + rand(i + row) * 0.084,
              a,
              c,
              i * 1.76 + row,
              1,
            );
          }
        for (let n = 0; n < (rally ? 1 : 3); n++) {
          const u = time * 0.88 + n * 0.39 + j * 0.13;
          const x =
            side * (-3.39 - 2.65 * n + (rally ? 0 : 2.74 * (0.5 - 0.5 * Math.cos(time * 1.18 - n * 0.17))));
          const y = 3.33 + 0.53 * Math.cos(u) + side * 0.36;
          put(n ? 'rider' : 'marshal', x, y, 1.02, a, c, u, 1);
          if (!rally) spark('dust', x - 1.03 * side, y, 0.14, n + j * 3, 1.08);
        }
      }
      if (rally) put('official', 0, 0.38, 1.46, 0.75, color);
      if (kind === 'battle') spark('dust', 0, 0.9, 0.36, 8, 2.1);
      return;
    }
    if (kind === 'visit') {
      put('cottage', -2.3, -1.1, 1.38, -0.18, 0);
      for (let i = 0; i < 3; i++)
        put('horse', 6.51 + i * 1.38, -0.43 + Math.sin(i * 3), 0.94, 1.48, tone.jade, i);
      put('official', -1.99, 2.2, 1.21, 0.14, tone.ivory);
      group('official', 3, 0.79, 2.35, 1.21, -0.31, 1.065, Math.PI, color);
      for (let i = 0; i < 7; i++)
        put('pine', -7 + rand(i) * 2.34, -2 + rand(i + 3) * 4, 1.1 + rand(i) * 1.17, 0.67 * i, 0x21513a);
      for (let i = 0; i < 9; i++) {
        const x = 2.3 + i * 0.85;
        put(
          i % 3 ? 'tree' : 'pine',
          x,
          -3.8 + 0.74 * rand(i + 2),
          0.69 + rand(i) * 0.71,
          i,
          i % 3 ? 0x657f48 : 0x326449,
        );
      }
      for (let i = 0; i < 6; i++)
        put('crag', -5.8 + 2.3 * rand(i), 3.24 + rand(i) * 0.53, 0.16 + rand(i + 1) * 0.17, i, 0x76914b);
      spark('smoke', -3.58, -1.76, 3.23, 0, 0.77);
      return;
    }
    const quiet = kind === 'vigil' || kind === 'mourning',
      gate = ['entry', 'coup', 'submit'].includes(kind);
    if (kind === 'vigil') {
      group('tent', 3, -4.83, -2, 4.88, 0, 1.26, 0.99, color);
      spark('fire', 0.79, 2.84, 0, 0, 0.66);
      for (const side of [-1, 1])
        for (let i = 0; i < 5; i++)
          put(
            'pine',
            side * (8.18 + 0.93 * rand(i)),
            -3.05 + i * 1.2,
            0.98 + 0.78 * rand(i + 11),
            i,
            0x205343,
          );
    } else put(gate ? 'gate' : 'hall', 0, -1.69, 1.32, 0, color);
    for (const side of [-1, 1]) {
      const a = side < 0 ? 0 : Math.PI;
      group(quiet ? 'official' : 'bearer', 3, side * 6.55, -0.97, 0, 1.86, 1.04, a, color);
      group(
        gate ? 'guard' : 'official',
        5,
        side * 5.04,
        0.55,
        -side * 0.66,
        0.763,
        0.94,
        a - 0.28,
        gate ? color : 0x672b22,
      );
      if (!quiet) group('guard', 4, side * 8.26, -1.34, 0, 1.33, 0.83, a, tone.iron);
    }
    if (gate) {
      put('marshal', -1.44 + Math.sin(time * 0.58) * 0.46, 1.84, 1.18, 0.32, color, 0, 1);
      put(kind === 'coup' ? 'rider' : 'official', 1.7, 2.33, 1.23, Math.PI, enemy, 1, 1);
    } else {
      put(kind === 'court' ? 'emperor' : 'official', 0, 1.57, 1.42, 1.19, color);
      if (!quiet) group('official', 3, -1.08, 3.72, 1.117, 0, 1.03, -1.43, 0x683323);
    }
  }

  async function load(image, signal) {
    const [binary, flow, mask] = await Promise.all([
      fetch(content.mesh, { signal }).then((r) => {
        if (!r.ok) throw Error(r.status);
        return r.arrayBuffer();
      }),
      image(content.flow),
      image(content.trees),
    ]);
    return { ...readMeshes(binary), flow, mask };
  }

  function setup(gl, program, assets, mesh, sites, sx, sy) {
    const { ranges, vertices, flow, mask } = assets;
    const forest = groves(mask, sites, mesh, sx, sy);
    const uniform = (n) => gl.getUniformLocation(program, n),
      bind = (n, v) => gl.uniform1i(uniform(n), v);
    const uTime = uniform('clock'),
      uStage = uniform('plinth'),
      uWeather = uniform('weather'),
      uKind = uniform('kind');
    const uRiver = uniform('waterOn'),
      uMode = uniform('mode');
    const uNear = uniform('closeUp'),
      uShadow = uniform('useShadow'),
      uSun = uniform('castDir');
    const uLamps = uniform('lamps[0]'),
      uCount = uniform('lampCount');
    const lamps = new Float32Array(6 * 4);
    let shadow = null,
      shadowFailed = false;
    bind('sunDepth', 4);
    const waterMap = gl.createTexture();
    gl.activeTexture(gl.TEXTURE1);
    gl.bindTexture(gl.TEXTURE_2D, waterMap);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, flow);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
    gl.generateMipmap(gl.TEXTURE_2D);
    bind('stream', 1);
    gl.activeTexture(gl.TEXTURE0);
    const vao = gl.createVertexArray(),
      geometry = gl.createBuffer(),
      instances = gl.createBuffer();
    gl.bindVertexArray(vao);
    gl.bindBuffer(gl.ARRAY_BUFFER, geometry);
    gl.bufferData(gl.ARRAY_BUFFER, vertices, gl.STATIC_DRAW);
    // 16 bytes: signed position, packed local normal, motion group, colour and tint.
    for (const [i, n, type, normal, off] of [
      [0, 3, gl.SHORT, false, 0],
      [1, 3, gl.UNSIGNED_BYTE, true, 10],
      [2, 3, gl.BYTE, true, 6],
      [3, 1, gl.UNSIGNED_BYTE, false, 9],
      [4, 1, gl.UNSIGNED_BYTE, false, 13],
    ]) {
      gl.enableVertexAttribArray(i);
      gl.vertexAttribPointer(i, n, type, normal, 16, off);
    }
    gl.bindBuffer(gl.ARRAY_BUFFER, instances);
    for (let i = 5; i <= 7; i++) {
      gl.enableVertexAttribArray(i);
      gl.vertexAttribDivisor(i, 1);
    }
    gl.bindVertexArray(null);
    const batches = new Map(Object.keys(ranges).map((name) => [name, []]));
    const treeCounts = {};
    let groups = [],
      lastView = null,
      lastScene = null,
      base = [0, 0, 0, 0];
    function insert(name, x, y, z, scale, a, col, phase = 0, movement = 0, radius = 0.28) {
      batches
        .get(name)
        .push(
          x,
          y,
          z,
          scale,
          Math.cos(a),
          Math.sin(a),
          phase,
          movement,
          ((col >> 16) & 255) / 255,
          ((col >> 8) & 255) / 255,
          (col & 255) / 255,
          radius,
        );
    }
    function update(t, env) {
      lastView = t;
      lastScene = env;
      const { center, scene, near } = env;
      const u = near ? 0.174 : Math.max(0.115, Math.min(0.189, (t.mobile ? 5.6 : 9.15) / t.k));
      const x = center?.[0] ?? t.x,
        y = center?.[1] ?? t.y;
      const visible = scene && t.pitch > 8 && t.zoom > 0.7 && (!scene.regional || near) && !env.overview;
      base = [x, y, mesh.elevation(x, y) + 0.014, visible ? u : 0];
      groups = [];
      if (!env.woods || t.pitch < 12) return;
      for (const g of forest) {
        const dx = g.x - x,
          dy = g.y - y;
        if (visible && dx * dx * 0.25 + dy * dy < (water.has(scene.kind) ? 81 : 61) * u * u) continue;
        const [px, py, scale] = t.project(g.x, g.y, g.z);
        if (px < t.inset * 0.56 - 28 || px > t.w + 30 || py < -20 || py > t.h + 45 || scale * g.scale < 2.4)
          continue;
        if ((t.zoom < 0.95 || (t.mobile && t.zoom < 1.45)) && g.k % 3) continue;
        let col = g.col;
        if (scene?.light === 'autumn' && g.species === 'tree' && g.k % 3) col = g.k % 2 ? 0xc47422 : 0x94371b;
        if (scene?.light === 'frost' && g.k % 2 === 0) col = 0x8ca59a;
        groups.push([g.species, g.x, g.y, g.z, g.scale, g.k % 17, col, g.k % 7, 0, 0.62]);
        if (t.zoom >= 1.23 && g.k % 2)
          for (const s of [-1, 1]) {
            const xx = g.x + s * g.scale * 0.63,
              yy = g.y + (rand(g.k + s) - 0.5) * g.scale * 1.6;
            groups.push([
              g.species,
              xx,
              yy,
              mesh.elevation(xx, yy),
              g.scale * (0.59 + 0.24 * rand(g.k)),
              s,
              col,
              g.k % 12,
              0,
              0.46,
            ]);
          }
      }
    }
    const radii = {
      junk: 2.62,
      barque: 2.62,
      skiff: 2.42,
      cart: 1.48,
      tent: 1.83,
      horse: 0.89,
      rider: 1,
      marshal: 1,
      gate: 3.8,
      hall: 3.6,
      cottage: 2.96,
    };
    // Only the close-up cast needs a live depth map. Trees outside the set
    // retain their small contact shadows and can stay in the terrain cache.
    function sunlight(t) {
      if (shadowFailed) return false;
      gl.activeTexture(gl.TEXTURE4);
      if (!shadow) {
        const size = t.mobile ? 512 : 768;
        const map = gl.createTexture(),
          fbo = gl.createFramebuffer();
        gl.bindTexture(gl.TEXTURE_2D, map);
        gl.texStorage2D(gl.TEXTURE_2D, 1, gl.DEPTH_COMPONENT24, size, size);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST);
        gl.bindFramebuffer(gl.FRAMEBUFFER, fbo);
        gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.TEXTURE_2D, map, 0);
        gl.drawBuffers([gl.NONE]);
        gl.readBuffer(gl.NONE);
        if (gl.checkFramebufferStatus(gl.FRAMEBUFFER) !== gl.FRAMEBUFFER_COMPLETE) {
          gl.bindFramebuffer(gl.FRAMEBUFFER, null);
          gl.deleteFramebuffer(fbo);
          gl.deleteTexture(map);
          gl.activeTexture(gl.TEXTURE0);
          shadowFailed = true;
          return false;
        }
        shadow = { map, fbo, size };
      }
      gl.bindTexture(gl.TEXTURE_2D, null);
      gl.bindFramebuffer(gl.FRAMEBUFFER, shadow.fbo);
      gl.viewport(0, 0, shadow.size, shadow.size);
      gl.clear(gl.DEPTH_BUFFER_BIT);
      draw(t, true);
      gl.bindFramebuffer(gl.FRAMEBUFFER, null);
      gl.viewport(0, 0, gl.canvas.width, gl.canvas.height);
      gl.bindTexture(gl.TEXTURE_2D, shadow.map);
      gl.activeTexture(gl.TEXTURE0);
      gl.uniform1i(uMode, 0);
      return true;
    }
    function prepare(t, env, sec, pass = 'all') {
      if (lastScene !== env || lastView !== t) update(t, env);
      const { scene } = env,
        [x, y, z, u] = base;
      const near = !!(u && env.near),
        low = scene?.light === 'dawn' || scene?.light === 'dusk';
      gl.uniform1i(uNear, near ? 1 : 0);
      if (near && low) gl.uniform2f(uSun, 1.12, 0.63);
      else gl.uniform2f(uSun, 0.7, 0.38);
      let count = 0;
      gl.uniform1f(uTime, sec);
      gl.uniform4fv(uStage, base);
      const material = water.has(scene?.kind) ? 2 : (near && floor[scene.kind]) || 1;
      gl.uniform1i(uKind, u ? material : 0);
      gl.uniform4fv(uWeather, (near && twilight[scene.light]) || climates[scene?.light] || [1, 1, 1, 0]);
      gl.uniform1i(uRiver, env.rivers ? 1 : 0);
      gl.uniform1i(uMode, 0);
      const effects = [];
      for (const b of batches.values()) b.length = 0;
      if (pass !== 'moving') for (const row of groups) insert(...row);
      treeCounts.pine = batches.get('pine').length;
      treeCounts.tree = batches.get('tree').length;
      if (u && pass !== 'landscape') {
        const translate = (a, b, h = 0) => [x + a * u, y + b * u, z + u * h];
        const put = (name, a, b, size, r, c, phase = 0, motion = 0, h = 0.028) => {
          const fade = Math.min(1, Math.max(0.01, (10.55 - Math.abs(a)) * 0.79));
          insert(name, ...translate(a, b, h), size * u * fade, r, c, phase, motion, radii[name] || 0.42);
        };
        const spark = (type, a, b, h, id, size, yaw) => {
          if (near && type === 'fire' && count < 6) {
            const strength =
              (0.86 + 0.09 * Math.sin(4.1 * sec + id) + 0.05 * Math.cos(9.7 * sec - id)) *
              (scene.kind === 'vigil' ? 3.7 : 0.86) *
              size;
            lamps.set([a, b, h + 0.81 * size, strength], 4 * count++);
          }
          const [px, py, k] = t.project(...translate(a, b, h));
          const effect = { type, x: px, y: py, unit: k * u, id, size };
          if (type === 'wake') {
            // Project the hull axes onto the water, including pitch and perspective.
            const dx = size * Math.cos(yaw),
              dy = size * Math.sin(yaw);
            const fore = t.project(...translate(a + dx, b + dy, h)),
              port = t.project(...translate(a - dy, b + dx, h));
            effect.basis = [fore[0] - px, fore[1] - py, port[0] - px, port[1] - py];
          }
          effects.push(effect);
        };
        cast(scene, sec, put, spark);
      }
      t.detail = { base, effects, trees: groups.length, actors: 0, lit: count > 0 };
      planted = pass === 'moving' ? 0 : groups.length;
      gl.uniform1i(uCount, count);
      if (count) gl.uniform4fv(uLamps, lamps);
      gl.uniform1i(uShadow, near && pass !== 'landscape' && sunlight(t) ? 1 : 0);
    }
    let planted = 0;
    const cache = new Float32Array((forest.length * 3 + 200) * 12);
    function draw(t, shadowPass = false) {
      const draws = [];
      let n = 0;
      for (const [name, list] of batches) {
        const start = shadowPass ? treeCounts[name] || 0 : 0;
        if (list.length === start) continue;
        const data = start ? list.slice(start) : list;
        cache.set(data, n);
        draws.push([name, n * 4, data.length / 12]);
        n += data.length;
      }
      if (!n) return;
      if (!shadowPass) t.detail.actors = n / 12 - planted;
      gl.bindVertexArray(vao);
      gl.bindBuffer(gl.ARRAY_BUFFER, instances);
      gl.bufferData(gl.ARRAY_BUFFER, cache.subarray(0, n), gl.DYNAMIC_DRAW);
      function point(offset) {
        for (let i = 5; i <= 7; i++) gl.vertexAttribPointer(i, 4, gl.FLOAT, false, 48, offset + 16 * (i - 5));
      }
      if (!shadowPass) {
        point(0);
        gl.uniform1i(uMode, 3);
        // Preserve the water mask in the alpha channel under tree shadows.
        gl.enable(gl.BLEND);
        gl.blendFuncSeparate(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA, gl.ZERO, gl.ONE);
        gl.depthMask(false);
        gl.drawArraysInstanced(gl.TRIANGLES, 0, 6, n / 12);
        gl.depthMask(true);
        gl.disable(gl.BLEND);
      }
      gl.uniform1i(uMode, shadowPass ? 5 : 2);
      for (const [name, off, count] of draws) {
        point(off);
        gl.drawArraysInstanced(gl.TRIANGLES, ...ranges[name], count);
      }
      gl.bindVertexArray(null);
    }
    function dispose() {
      if (shadow) {
        gl.deleteFramebuffer(shadow.fbo);
        gl.deleteTexture(shadow.map);
      }
      gl.deleteTexture(waterMap);
      gl.deleteVertexArray(vao);
      gl.deleteBuffer(geometry);
      gl.deleteBuffer(instances);
    }
    return { prepare, draw, dispose };
  }
  return { load, setup };
})();
