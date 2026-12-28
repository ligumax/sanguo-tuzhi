// Real-time paper theatre. All transforms are functions of the same seekable clock.
window.SANGUO_PAPER = (() => {
  'use strict';
  const { PI, sin, cos, min, max, abs, pow, floor } = Math;
  const lerp = (a, b, u) => a + (b - a) * u;
  const clamp = (n, l = 0, h = 1) => min(h, max(l, n));
  const smooth = (l, h, x) => {
    const u = clamp((x - l) / (h - l));
    return u * u * (3 - 2 * u);
  };
  const fract = (x) => x - floor(x);
  const rand = (n) => fract(sin(n * 47.1415 + 454.78) * 9489.76);
  const white = [1, 1, 1, 1],
    gold = [1, 0.79, 0.39, 1];
  const vertex = `#version 300 es
    precision highp float;
    layout(location=0) in vec3 xyz;
    layout(location=1) in vec2 st;
    layout(location=2) in vec4 shade;
    uniform vec4 view;
    uniform vec3 aim;
    uniform float ratio;
    uniform highp int mode;
    out vec4 color; out vec2 uv; out vec3 pos;
    void main(){
      uv=st; pos=xyz; color=shade;
      vec3 p=xyz-aim;
      float el=view.x, yaw=view.y, d=view.z;
      vec3 r=vec3(cos(yaw),0.,-sin(yaw));
      vec3 f=vec3(sin(yaw),0.,cos(yaw));
      float y=p.y*cos(el)-dot(f,p)*sin(el);
      float dep=d-dot(f,p)*cos(el)-p.y*sin(el);
      gl_Position=vec4(view.w*vec2(dot(r,p),ratio*y),dep*1.0025-.5006,dep);
      if (mode>=20) gl_Position=vec4(xyz,1.);
    }`;
  const fragment = `#version 300 es
    precision highp float;
    in vec4 color; in vec2 uv; in vec3 pos;
    uniform sampler2D art;
    uniform float time,opening;
    uniform vec2 screen;
    uniform highp int mode;
    out vec4 pixel;
    float hash(vec2 x){
      vec3 p=fract(x.xyx*vec3(.1031,.103,.0973));
      p+=dot(p,p.yzx+33.33);
      return fract((p.x+p.y)*p.z);
    }
    float noise(vec2 p){
      vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f);
      return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1)),f.x),f.y);
    }
    float fb(vec2 p){return noise(p)*.61+noise(p*2.31)*.26+noise(p*5.13)*.13;}
    float square(float n){return n*n;}
    float line(float d,float size){return 1.-smoothstep(size,size+.009,abs(d));}
    float windowLight(vec2 p){
      vec2 q=vec2(p.x+.57*p.y,p.y-.085*p.x)+vec2(-1.4+.58*cos(time*.23),1.1);
      vec2 slat=abs(fract(q/vec2(5.,6.5))-.5);
      float screenLight=smoothstep(.025,.096,slat.x)*smoothstep(.018,.082,slat.y);
      float across=exp(-square(.066*(q.x*.55+q.y+3.)));
      return across*(.32+.68*screenLight);
    }
    void main(){
      vec2 p=pos.xz; vec2 s=gl_FragCoord.xy/screen;
      vec4 c=color;
      if(mode==1){
        // Polished walnut viewed through the shadows of the lattice window.
        float ring=fb(p*vec2(.074,.91));
        float grain=noise(p*vec2(.51,9.24)+ring*3.);
        float hair=noise(p*vec2(2.01,50.)+grain);
        float board=(p.y+.7)/3.07;
        float seam=min(fract(board),1.-fract(board));
        float light=windowLight(p);
        float v=.32+.64*ring+.24*grain+.11*hair+.16*hash(vec2(floor(board),91.));
        v*=.75+.24*smoothstep(0.,.014,seam)+.11*line(seam-.012,.003);
        vec3 wood=vec3(.33,.143,.092)*v;
        wood*=.56+.81*light+.17*noise(p*.5);
        wood+=vec3(.41,.202,.076)*light*(.45+.55*ring);
        wood+=vec3(.15,.065,.04)*exp(-square(p.x*.096)-square((p.y+8.)*.16));
        vec2 edge=abs(p-vec2(4.39*(1.-opening),.0))-vec2(4.41*(1.+opening),5.46);
        float d=max(edge.x+.1,edge.y-.18);
        wood*=.29+.42*smoothstep(-.28,1.74,d)+.29*smoothstep(-.12,.48,d);
        wood=mix(wood,vec3(1.,.76,.51),smoothstep(10.,60.,-p.y));
        c=vec4(wood,1.);
      } else if(mode==2){
        // Rag paper, double printer's rule and dark gutter.
        vec2 q=uv*vec2(8.55,5.29*2.);
        float edge=min(min(q.x,8.55-q.x),min(q.y,10.58-q.y));
        float crease=exp(-q.x*3.);
        float pulp=.13*fb(q*3.)+.05*noise(q*64.)+.034*hash(floor(q*172.));
        vec3 paper=vec3(.907,.83,.663)+pulp;
        paper-=vec3(.15,.23,.27)*crease;
        paper-=vec3(.18,.25,.25)*(line(edge-.25,.009)+line(edge-.304,.003))*(.23+.77*smoothstep(.14,.37,q.x));
        paper-=vec3(.09,.15,.19)*exp(-edge*22.);
        paper*=.895+.106*windowLight(p)+.03*sin(uv.x*5.);
        c.rgb*=paper;
      } else if(mode==3){
        float grain=.065*sin(uv.y*131.)+.038*sin(uv.y*232.)+.079*noise(uv*vec2(22,339));
        c.rgb*=vec3(.82,.666,.459)+grain+.064*uv.y;
      } else if(mode==4){
        vec4 paint=texture(art,uv);
        vec2 q=uv*vec2(850.,1060.);
        float silk=(.5+.5*sin(q.x*2.3)*cos(q.y*2.3));
        float light=.06*silk+.08*fb(q*.017)+.052*hash(floor(q*1.63));
        vec3 cloth=vec3(.39,.032,.051)+vec3(1.28,.49,.2)*light;
        vec2 lattice=abs(fract(vec2(q.x+q.y,q.y-q.x)/44.)-.5);
        cloth+=vec3(.053,.026,.009)*(1.-smoothstep(.024,.07,min(lattice.x,lattice.y)));
        float bind=uv.x-.048;
        cloth*=.76+.24*smoothstep(.0,.013,abs(bind));
        float foil=pow(max(0.,cos(uv.x*4.5+uv.y*1.75-1.1*time-1.6)),12.);
        paint.rgb+=vec3(.39,.28,.16)*foil*smoothstep(.68,.94,paint.r);
        c.rgb*=mix(cloth,paint.rgb,paint.a)*(.93+.1*windowLight(p));
      } else if(mode==5){
        vec4 img=texture(art,uv);
        c*=img;
        c.rgb*=1.027-.089*uv.y+.018*hash(gl_FragCoord.xy);
        c.rgb+=vec3(.046,.022,.008)*smoothstep(.22,.97,1.-uv.y);
      } else if(mode==6){
        if(abs(p.x)>8.55||abs(p.y)>5.27)discard;
        c.a*=textureLod(art,uv,3.1+1.5*(1.-uv.y)).a;
      } else if(mode==7){
        c.a*=exp(-dot(uv-.5,uv-.5)*21.);
      } else if(mode==8){
        c.a*=smoothstep(0.,.19,min(uv.x,1.-uv.x))*smoothstep(0.,.16,min(uv.y,1.-uv.y));
      } else if(mode==9||mode==21){
        vec2 q=uv*2.-1.;
        q.x*=1.08+.24*q.y;
        float r=length(q)+.177*exp(-square(q.x*5.5))*smoothstep(.28,1.,q.y);
        float f=mode==21?.33:.088;
        c.rgb*=mix(vec3(1.,.235,.32),vec3(1.,.895,.77),uv.y);
        c.rgb+=vec3(.075,.035,.029)*sin(4.*q.x+1.6*q.y);
        c.a*=1.-smoothstep(.8-f,.87+f,r);
      } else if(mode==10||mode==22){
        vec2 q=abs(uv-.5);
        c.a*=exp(-45.*dot(q,q))+.35*exp(-q.x*126.-q.y*6.)+.35*exp(-q.y*126.-q.x*6.);
      } else if(mode==11){
        c.a*=sin(3.14159*uv.x);
      } else if(mode==20){
        vec2 q=s-vec2(.62+.18*sin(time*.31),1.18);
        float angle=atan(q.x,-q.y);
        float rays=noise(vec2(angle*48.+time*.52,2.))*noise(vec2(angle*15.-time*.13,8.));
        c=vec4(1.,.833,.545,(.22+.65*rays)*exp(-length(q)*2.8)*color.a);
      } else if(mode==23){
        float vignette=smoothstep(.22,.757,length((s-.5)*vec2(1.,.91)));
        c=vec4(.085,.021,.011,.49*vignette+.026*hash(gl_FragCoord.xy+floor(time*24.)));
      }
      if(c.a<.004) discard;
      pixel=c;
    }`;

  function bitmap(w, h, fn) {
    const canvas = document.createElement('canvas');
    canvas.width = w;
    canvas.height = h;
    fn(canvas.getContext('2d'), w, h);
    return canvas;
  }
  function cover(picture) {
    return bitmap(1400, 1740, (ctx, w, h) => {
      const ink = '#f4c77c',
        bright = '#fff2bb';
      const rule = (inset, l) => {
        ctx.lineWidth = l;
        ctx.strokeStyle = ink;
        ctx.strokeRect(inset + 26, inset, w - 2 * inset - 26, h - 2 * inset);
      };
      rule(38, 3);
      rule(55, 6);
      rule(69, 1.8);
      for (const x of [1, -1])
        for (const y of [1, -1]) {
          ctx.save();
          ctx.translate(x === 1 ? 95 : w - 69, y === 1 ? 69 : h - 69);
          ctx.scale(x, y);
          ctx.lineWidth = 4;
          ctx.beginPath();
          ctx.moveTo(0, 106);
          for (const xy of [
            [106, 106],
            [106, 0],
            [137, 0],
            [137, 58],
            [74, 58],
            [74, 23],
            [27, 23],
            [27, 78],
            [53, 78],
            [53, 48],
          ])
            ctx.lineTo(...xy);
          ctx.stroke();
          ctx.restore();
        }
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      const mid = w / 2 + 19,
        cy = h * 0.598;
      ctx.save();
      ctx.beginPath();
      ctx.arc(mid, cy, 426, 0, PI * 2);
      ctx.clip();
      ctx.drawImage(picture, mid - 643, cy - 430, 1290, 860);
      ctx.restore();
      for (const [r, l] of [
        [429, 9],
        [446, 3],
        [461, 1.8],
      ]) {
        ctx.lineWidth = l;
        ctx.beginPath();
        ctx.arc(mid, cy, r, 0, 2 * PI);
        ctx.stroke();
      }
      ctx.shadowColor = '#421307';
      ctx.shadowOffsetY = 6;
      ctx.shadowBlur = 4;
      function title(str, size, gap, y, brush = false) {
        ctx.font = brush ? size + 'px PeachInk, STKaiti, serif' : '600 ' + size + 'px "Songti SC", serif';
        const grad = ctx.createLinearGradient(0, y - size / 2, 0, y + size / 2);
        grad.addColorStop(0, '#fcdd92');
        grad.addColorStop(0.5, bright);
        grad.addColorStop(1, ink);
        ctx.fillStyle = grad;
        [...str].forEach((ch, i) => ctx.fillText(ch, mid + (i - (str.length - 1) * 0.5) * (size + gap), y));
      }
      title('三国演义', 65, 44, 187);
      title('桃园结义', 242, 15, 417, true);
      title('第一回', 56, 47, 1577);
      ctx.shadowBlur = 0;
      ctx.shadowOffsetY = 0;
      for (const y of [183, 1577])
        for (const dir of [-1, 1]) {
          ctx.beginPath();
          ctx.moveTo(mid + dir * 268, y);
          ctx.lineTo(mid + dir * 425, y);
          ctx.stroke();
          ctx.save();
          ctx.translate(mid + dir * 264, y);
          ctx.rotate(PI / 4);
          ctx.fillRect(-6, -6, 12, 12);
          ctx.restore();
        }
    });
  }

  function sceneAt(data, t) {
    return data.acts.findIndex((a) => t >= a.start - 0.3 && t < a.end + 0.14);
  }

  // The camera rises during a turn, settles to a child's eye level, then
  // tracks across the page. Manual yaw, elevation and zoom are independent.
  function camera(t, data, view, aspect) {
    const foldTime = min(t, 71.2 - t);
    const open = smooth(1.05, 2.93, foldTime);
    let yaw = lerp(0.246, -0.24, smooth(0.1, 2.9, foldTime)),
      elev = lerp(1.105, 0.59, smooth(0.66, 2.9, foldTime));
    let distance = lerp(23.6, 28.9, smooth(0.2, 2.57, foldTime)) - 0.72 * sin(PI * smooth(0, 1.62, foldTime));
    let x = 4.34 * (1 - smooth(1.12, 2.6, foldTime)),
      y = 0.12 + sin(PI * open) * 3.55;
    distance += 2.85 * sin(PI * open);
    if (foldTime > 2.9) {
      // Continuous yaw shared across the two sides of each page turn.
      const index = data.acts.findIndex((a) => t < a.end + 0.58);
      const a = data.acts[max(0, index)],
        elapsed = t - a.start,
        left = a.end - t;
      const fill = smooth(0, 3.5, elapsed) * smooth(-0.25, 2.13, left);
      const through = smooth(0, a.end - a.start, elapsed);
      const oath = index === 3,
        push = smooth(1.25, oath ? 11.8 : 7.6, elapsed);
      yaw = (index % 2 ? 1 : -1) * (0.24 - 0.48 * through);
      if (index === 4) yaw = -0.24 + 0.25 * sin(PI * through);
      if (index === 0) yaw -= 0.055 * sin(PI * through);
      elev = lerp(0.59, 0.31 - push * 0.123, fill);
      distance = lerp(28.9, (oath ? 22.3 : 22.7) - (oath ? 5.15 : 3.65) * push, fill);
      y = 0.12 + fill * (2.91 + 0.35 * push);
      x =
        fill *
        ([
          -1.74 * (1 - smooth(3.27, 6, elapsed)) + 0.75 * smooth(4.36, 7.3, elapsed),
          1.7 - 2.46 * smooth(0.51, 4.6, elapsed),
          -0.37 + 0.76 * sin(through * PI),
          0.25 * sin(t * 1.03),
          -0.69 + 0.94 * smooth(2.33, 5.67, elapsed),
        ][index] || 0);
      if (index > 0) y += 2.52 * (1 - smooth(0.03, 1.35, abs(elapsed + 0.58)));
      if (index < 4) y += 2.52 * (1 - smooth(0.03, 1.35, abs(left + 0.58)));
      const unfolding = smooth(0, 0.68, elapsed) * smooth(3.5, 0.82, elapsed);
      y += unfolding * (index === 3 ? 1.81 : 1.12);
      distance += unfolding * (index === 3 ? 2.27 : 0.95);
    }
    const portrait = smooth(1.6, 0.8, aspect);
    const focal = min(2.025, (2.02 * 1.7778) / aspect);
    distance *= 1 + portrait * 0.085;
    if (open < 0.99) distance *= 1 - portrait * 0.34 * (1 - open);
    return {
      open,
      yaw: yaw + view.yaw,
      el: clamp(elev + view.el, 0.122, 1.43),
      x,
      y: y + 0.18,
      distance: distance / view.zoom,
      focal,
    };
  }

  async function create(canvas, data) {
    const gl = canvas.getContext('webgl2', {
      alpha: false,
      antialias: true,
      powerPreference: 'high-performance',
    });
    if (!gl) throw Error('WebGL2');
    const program = gl.createProgram();
    for (const [type, source] of [
      [gl.VERTEX_SHADER, vertex],
      [gl.FRAGMENT_SHADER, fragment],
    ]) {
      const shader = gl.createShader(type);
      gl.shaderSource(shader, source);
      gl.compileShader(shader);
      if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(shader));
      gl.attachShader(program, shader);
      gl.deleteShader(shader);
    }
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) throw Error(gl.getProgramInfoLog(program));
    gl.useProgram(program);
    const U = Object.fromEntries(
      ['view', 'aim', 'ratio', 'screen', 'mode', 'time', 'opening'].map((n) => [
        n,
        gl.getUniformLocation(program, n),
      ]),
    );
    const buffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    for (const [slot, size, offset] of [
      [0, 3, 0],
      [1, 2, 3],
      [2, 4, 5],
    ]) {
      gl.enableVertexAttribArray(slot);
      gl.vertexAttribPointer(slot, size, gl.FLOAT, false, 36, offset * 4);
    }
    const atlas = {},
      aspects = {};
    function upload(name, img) {
      const tex = (atlas[name] = gl.createTexture());
      aspects[name] = img.width / img.height;
      gl.bindTexture(gl.TEXTURE_2D, tex);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img);
      gl.generateMipmap(gl.TEXTURE_2D);
    }
    const imgs = await Promise.all(
      Object.entries(data.art).map(async ([id, url]) => {
        const pic = new Image();
        pic.src = url;
        await pic.decode();
        return [id, pic];
      }),
    );
    await document.fonts.load('48px PeachInk', '桃园结义招募义兵');
    for (const [id, pic] of imgs) {
      if (id === 'garden') upload('cover', cover(pic));
      else if (id === 'notice')
        upload(
          id,
          bitmap(pic.width, pic.height, (c, w, h) => {
            c.drawImage(pic, 0, 0);
            c.fillStyle = '#452819';
            c.font = '66px PeachInk, serif';
            c.textAlign = 'center';
            [...'招募义兵'].forEach((letter, i) => c.fillText(letter, w * 0.494 + (i - 1.5) * 72, h * 0.575));
            c.fillStyle = '#93301c';
            c.fillRect(w * 0.739, h * 0.584, 16, 16);
          }),
        );
      else upload(id, pic);
    }
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
    gl.depthFunc(gl.LEQUAL);
    // One streaming vertex buffer. Batch contiguous quads by material.
    const verts = new Float32Array(9 * 6 * 4400),
      batches = [];
    let off = 0,
      t = 0,
      cam;
    function vtx(p, u, v, c) {
      verts[off++] = p[0];
      verts[off++] = p[1];
      verts[off++] = p[2];
      verts[off++] = u;
      verts[off++] = v;
      verts[off++] = c[0];
      verts[off++] = c[1];
      verts[off++] = c[2];
      verts[off++] = c[3];
    }
    function quad(mode, a, b, c, d, tint = white, id = '', l = 0, r = 1) {
      let run = batches.at(-1);
      if (!run || run.mode !== mode || run.id !== id) {
        run = { mode, id, first: off / 9, count: 0 };
        batches.push(run);
      }
      run.count += 6;
      vtx(a, l, 0, tint);
      vtx(b, r, 0, tint);
      vtx(c, r, 1, tint);
      vtx(c, r, 1, tint);
      vtx(d, l, 1, tint);
      vtx(a, l, 0, tint);
    }
    function flush() {
      gl.bufferData(gl.ARRAY_BUFFER, verts.subarray(0, off), gl.DYNAMIC_DRAW);
      for (const { mode, id, first, count } of batches) {
        if (mode >= 20) gl.disable(gl.DEPTH_TEST);
        else gl.enable(gl.DEPTH_TEST);
        gl.depthMask(mode < 6);
        gl.uniform1i(U.mode, mode);
        gl.bindTexture(gl.TEXTURE_2D, atlas[id || 'cover']);
        gl.drawArrays(gl.TRIANGLES, first, count);
      }
      gl.depthMask(true);
      off = batches.length = 0;
    }
    function plane(mode, x, y, z, w, h, c) {
      quad(
        mode,
        [x - w / 2, y, z - h / 2],
        [x + w / 2, y, z - h / 2],
        [x + w / 2, y, z + h / 2],
        [x - w / 2, y, z + h / 2],
        c,
      );
    }
    function face(mode, x, y, z, w, h, c) {
      quad(mode, [x - w / 2, y + h, z], [x + w / 2, y + h, z], [x + w / 2, y, z], [x - w / 2, y, z], c);
    }
    function base(dir) {
      const edge = 8.55 * dir,
        end = 8.81 * dir,
        ox = edge / 2;
      const red = [0.45, 0.064, 0.057, 1],
        deep = [0.272, 0.041, 0.022, 1];
      plane(0, end / 2, -0.423, 0, end, 10.96, red);
      face(0, end / 2, -0.574, 5.48, end, 0.151, deep);
      face(0, ox, -0.423, 5.29, edge, 0.425, [0.85, 0.69, 0.53, 1]);
      face(3, ox, -0.42, 5.3, edge, 0.42, white);
      quad(
        3,
        [edge, 0, -5.29],
        [edge, 0, 5.29],
        [edge, -0.423, 5.29],
        [edge, -0.423, -5.29],
        [0.82, 0.79, 0.77, 1],
      );
      quad(0, [end, -0.423, -5.48], [end, -0.423, 5.48], [end, -0.571, 5.48], [end, -0.571, -5.48], deep);
      plane(2, ox, 0, 0, edge, 10.58, white);
    }
    function leaf(angle, idx, hard = false) {
      const sn = sin(angle),
        cs = cos(angle),
        w = hard ? 8.81 : 8.54,
        d = hard ? 5.48 : 5.28;
      const bend = hard ? 0 : sn;
      function warp(f, z, side = 0) {
        const x = w * f,
          lift = bend * (0.78 * sin(PI * f) + (0.19 * f * z) / d);
        const thickness = side + (hard ? 0.16 : 0.032 * (5 - idx));
        return [cs * x + sn * (lift - thickness), sn * x + cs * (thickness - lift) + 0.175, z];
      }
      if (angle > 0.01 && angle < PI - 0.01) {
        const far = [w * (cs + 0.46 * sn), 0.017, -d + 2.35 * sn];
        quad(8, [0, 0.02, -d], far, [far[0], 0.017, d], [0, 0.02, d], [0.19, 0.069, 0.032, 0.23 * sn]);
      }
      const front = cs * sin(cam.el) - sn * sin(cam.yaw) * cos(cam.el) > 0;
      const count = hard ? 1 : 42;
      for (let j = 0; j < count; j++) {
        const a = j / count,
          b = (j + 1) / count;
        const light = 0.72 + 0.22 * abs(cs) + 0.085 * bend * sin(a * PI * 2);
        const ink = [light, light, light, 1];
        const p = warp(a, -d),
          q = warp(b, -d),
          r = warp(b, d),
          s = warp(a, d);
        quad(
          hard ? (front ? 4 : 0) : 2,
          p,
          q,
          r,
          s,
          hard && !front ? [0.42, 0.065, 0.042, 1] : ink,
          hard ? 'cover' : '',
          a,
          b,
        );
        const side = hard ? -0.124 : -0.024;
        quad(
          0,
          s,
          r,
          warp(b, d, side),
          warp(a, d, side),
          hard ? [0.31, 0.036, 0.026, 1] : [0.79, 0.57, 0.32, 1],
        );
        if (j === count - 1)
          quad(
            0,
            q,
            r,
            warp(b, d, side),
            warp(b, -d, side),
            hard ? [0.56, 0.089, 0.044, 1] : [0.78, 0.51, 0.28, 1],
          );
      }
    }
    function book(data) {
      plane(1, 0, -0.59, -70, 500, 280, white);
      base(1);
      const ft = min(t, 71.2 - t);
      if (ft > 2.6) base(-1);
      if (ft < 3.34) {
        for (let i = 5; i >= 0; i--) {
          const a = PI * smooth(1.05 + i * 0.09, 2.77 + i * 0.095, ft);
          if (a < PI - 0.001) leaf(a, i, i === 0);
        }
      } else {
        for (const [k, a] of data.acts.slice(0, -1).entries()) {
          const next = data.acts[k + 1];
          if (t > a.end - 0.12 && t < next.start + 0.05) {
            for (let j = 2; j >= 0; j--) {
              const turn = smooth(a.end - 0.12 + 0.065 * j, next.start - 0.12 + j * 0.08, t);
              if (turn > 0 && turn < 1) leaf(turn * PI, j + 3);
            }
          }
        }
      }
    }

    function incense(cx, y, z, amount) {
      for (let i = -1; i <= 1; i++) {
        const x = cx + i * 0.141,
          top = y + 0.73 + cos(i * 7.4) * 0.055;
        face(0, x, y, z, 0.036, top - y, [0.372, 0.171, 0.075, 1]);
        face(0, x, top - 0.051, z + 0.003, 0.041, 0.07, [0.97, 0.325, 0.047, 1]);
        face(10, x, top - 0.27, z + 0.009, 0.54, 0.54, [1, 0.52, 0.15, amount]);
        for (let n = 0; n < 2; n++) {
          function strand(u, side) {
            const swell = 0.045 + u * 0.135 + n * 0.069;
            return [
              x +
                u * (0.35 * sin(12 * u - t * 2.68 + i * 0.59) + 0.32 * sin(u * 6 - t * 1.69)) +
                swell * side,
              top + u * 2.3,
              z + sin(8 * u + t) * 0.205 * u,
            ];
          }
          for (let j = 0; j < 35; j++) {
            const v = j / 35,
              u = (j + 1) / 35;
            quad(11, strand(u, -1), strand(u, 1), strand(v, 1), strand(v, -1), [
              1,
              0.968,
              0.862,
              amount * (1 - v) * (0.27 - 0.156 * n),
            ]);
          }
        }
      }
    }
    function tableau(a) {
      const elapsed = t - a.start,
        left = a.end - t;
      const items = a.cards
        .map(([id, x, z, h, delay, width, flip, forward], i) => {
          const age = elapsed - delay;
          const remain = left - 0.035 * (a.cards.length - i);
          const rise = smooth(0, 1.11, age),
            lower = smooth(0.02, 0.85, remain);
          const snap = age > 1.11 ? sin((age - 1.11) * 10.4) * Math.exp(-(age - 1.11) * 4.2) * 0.178 : 0;
          const angle = (rise * PI * 0.5 + snap - 0.018 * rise) * lower;
          const w = (width || aspects[id] * h) * (flip ? -1 : 1);
          const y = h * sin(angle);
          const dz = (forward ? 1 : -1) * cos(angle) * h;
          const baseY = 0.027 + i * 0.003;
          const alpha = smooth(-0.14, 0.07, age) * smooth(0, 0.24, remain);
          return { id, x, z, h, y, w, dz, baseY, alpha, age, angle, lower };
        })
        .filter((p) => p.alpha > 0.002);
      for (const { id, x, z, y, w, dz, alpha } of items) {
        const x0 = x - w * 0.5,
          x1 = x + w * 0.5,
          dx = -0.39 * y,
          d = dz + 0.32 * y;
        quad(
          6,
          [x0 + dx, 0.014, z + d],
          [x1 + dx, 0.014, z + d],
          [x1, 0.014, z],
          [x0, 0.014, z],
          [0.23, 0.11, 0.066, 0.37 * alpha],
          id,
        );
        plane(7, x - 0.085, 0.028, z + 0.022, w * 1.29, 1.27, [0.241, 0.096, 0.041, 0.57 * alpha]);
      }
      for (const { id, x, z, w, h, y, dz, baseY, alpha, age, angle, lower } of items) {
        const x0 = x - w * 0.5,
          x1 = x + w * 0.5,
          light = 0.921 + 0.055 * sin(angle);
        const top = baseY + y;
        // A narrow double thickness along the cut edge; a glued tab at the hinge.
        const dd = 0.046 * sin(angle);
        quad(
          5,
          [x0, top, z + dz - dd],
          [x1, top, z + dz - dd],
          [x1, baseY, z - dd],
          [x0, baseY, z - dd],
          [0.69, 0.62, 0.49, alpha],
          id,
        );
        plane(0, x, baseY - 0.012, z - 0.07, w * 0.63, 0.146, [0.86, 0.761, 0.603, 0.65 * alpha]);
        quad(
          5,
          [x0, top, z + dz],
          [x1, top, z + dz],
          [x1, baseY, z],
          [x0, baseY, z],
          [light * 1.02, light, light * 0.985, alpha],
          id,
        );
        if (id === 'oath-table' && angle > 1.41)
          incense(x - 0.024, top - 0.155, z + dz + 0.013, smooth(0.98, 1.51, age) * lower);
      }
    }
    function sprite(mode, x, y, z, rx, ry, a, color) {
      const dx = cos(a) * rx,
        dy = sin(a) * rx,
        ex = -sin(a) * ry,
        ey = cos(a) * ry;
      quad(
        mode,
        [x - dx - ex, y - dy - ey, z],
        [x + dx - ex, y + dy - ey, z],
        [x + dx + ex, y + dy + ey, z],
        [x - dx + ex, y - dy + ey, z],
        color,
      );
    }
    // A brief glint follows the leading edge of the page. Petals caught in its
    // wake keep falling after the hinge stops, even when playing backwards.
    function flourish() {
      for (const [n, at] of [1.38, 15.15, 27.35, 38.85, 56.15, 68.16].entries()) {
        const dt = t - at;
        if (dt < 0 || dt > 3.88) continue;
        const life = n === 0 || n === 5 ? 1.84 : 1.36;
        const dir = n === 5 ? -1 : 1;
        for (let i = 0; i < 66; i++) {
          const age = dt - rand(i + 81) * 0.56;
          if (age <= 0) continue;
          const k = rand(i + 173),
            u = smooth(0, life, age);
          const a = (age / life) * PI,
            size = 0.056 + rand(i) * 0.12;
          const z = 4.78 - 9 * rand(i + 10);
          const x = dir * (7.43 - 15.02 * u) + (2 * k - 1) * age + sin(t * 2.41 + i) * age * 0.56;
          const y = 0.25 + (5.21 + 3.12 * k) * sin(PI * clamp(age / (life + 0.5 + k))) + k * 1.16;
          const alpha = smooth(0, 0.26, age) * smooth(life + 0.7 + k, life - 0.5, age);
          if (alpha < 0.01) continue;
          if (i % 3 === 1)
            sprite(9, x, y, z + 0.5, size * (0.14 + 0.85 * abs(cos(i + 4.6 * t))), size, i + 3.14 * t, [
              1,
              0.89,
              0.92,
              0.92 * alpha,
            ]);
          else sprite(10, x, y, z + 0.5, size * 1.28, size * 1.28, a, [1, 0.81, 0.48, 0.96 * alpha]);
        }
      }
      // The three points of light originate at the tips of the incense.
      const dt = t - 44.36;
      if (dt <= 0 || dt > 7.5) return;
      for (let k = -1; k <= 1; k++) {
        function spiral(u, edge) {
          const phi = 8 * u - 1.92 + 0.39 * k;
          const r = sin(PI * u);
          return [
            k * (0.14 + u * 3.42) + r * 2.24 * cos(phi),
            2.44 + 4.57 * u + 0.37 * r * sin(phi) + edge,
            3.39 + sin(phi) * r * 1.51 - 3.06 * u,
          ];
        }
        const lead = (dt - 0.25 * (k + 1)) / 4.4;
        for (let j = 0; j < 48; j++) {
          const u = lead - j * 0.0053;
          if (u <= 0 || u > 1) continue;
          const width = 0.019 * (1 - j / 58),
            gain = (1 - j / 48) * sin(PI * u);
          quad(
            11,
            spiral(u, width),
            spiral(u, -width),
            spiral(u - 0.0054, -width),
            spiral(u - 0.0054, width),
            [1, 0.865, 0.53, 0.74 * gain],
          );
          if (j % 4 === 0) {
            const [x, y, z] = spiral(u, 0);
            sprite(
              10,
              x + sin(j) * j * 0.005,
              y + cos(j) * j * 0.006,
              z,
              j ? 0.135 : 0.53,
              j ? 0.135 : 0.53,
              0,
              [1, 0.897, 0.61, gain],
            );
          }
        }
      }
    }
    function spring(visible, density, aspect) {
      // Loose petals on the table and on the pages. In flight their angular
      // velocity, drift and depth differ. Larger defocused petals cross the lens.
      for (let i = 0; i < 186; i++) {
        const desk = i < 86,
          x = (rand(i + 1) - 0.5) * (desk ? 32 : 16.4),
          z = (rand(i + 221) - 0.5) * (desk ? 17 : 10);
        if (desk && abs(x) < 8.8 && abs(z) < 5.47) continue;
        const y = desk ? -0.564 : 0.037,
          size = 0.085 + rand(i * 11) * 0.097,
          a = desk ? 0.75 : visible * density;
        if (a < 0.02) continue;
        plane(7, x - 0.03, y - 0.01, z + 0.038, 0.48, 0.26, [0.285, 0.08, 0.04, a * 0.58]);
        plane(9, x, y, z, size * 1.48, size * 1.03, [1, 0.934, 0.924, a]);
      }
      for (let i = 0; i < 82; i++) {
        const k = rand(i + 177);
        const phase = fract(rand(641 + i) + t * (0.063 + 0.069 * k));
        const z = rand(i + 189) * 12 - 4.6;
        const y = 10.1 - phase * 10.12;
        const x = (fract(rand(i * 13) + t * (0.041 + 0.06 * k)) - 0.5) * 27 + 0.72 * sin(t * 1.9 + i);
        const w = 0.051 + 0.122 * rand(i + 7),
          opacity = (0.19 + visible * 0.76) * density * smooth(0, 0.099, phase) * smooth(1, 0.86, phase);
        sprite(9, x, y, z, w * (0.16 + 0.84 * abs(cos(t * 2.76 + i))), w, t * 2.08 + 4 * i, [
          1,
          0.94,
          0.942,
          opacity,
        ]);
      }
      flourish();
      sprite(20, 0, 0, 0, 1, 1, 0, [1, 1, 1, 0.35 + visible * 0.53]);
      for (let i = 0; i < 192; i++) {
        const a = fract(rand(i + 127) + t * 0.017);
        const x = 2 * fract(rand(i + 99) + t * 0.014 + 0.021 * sin(i * 8 + t * 0.89)) - 1;
        const y = 2 * a - 1;
        const r = 0.00086 + 0.0051 * pow(rand(i + 67), 2);
        const glow = (0.56 + 0.44 * sin(t * 2.06 + i)) * (0.45 + 0.48 * rand(i * 77));
        sprite(22, x, y, 0, r * 1.7, r * 1.7 * aspect, 0, [1, 0.85, 0.46, glow]);
      }
      for (let i = 0; i < 7; i++) {
        const u = fract(t * (0.118 + 0.09 * rand(23 * i)) + rand(i + 1));
        const x = u * 2.9 - 1.52,
          y = 0.78 + 0.59 * sin(i * 24.45) - u * 1.62 + 0.266 * sin(8 * u + i);
        const w = 0.023 + 0.042 * rand(i * 15 + 48);
        sprite(21, x, y, 0, w * (0.22 + 0.78 * abs(cos(t * 3.4 + i))), w * aspect, t * 2.1 + i * 6, [
          1,
          0.896,
          0.913,
          0.51 * density,
        ]);
      }
      sprite(23, 0, 0, 0, 1, 1, 0, white);
    }
    function render(time, view = { yaw: 0, el: 0, zoom: 1 }) {
      t = clamp(time, 0, data.duration);
      const w = canvas.width,
        h = canvas.height,
        aspect = w / h;
      cam = camera(t, data, view, aspect);
      gl.viewport(0, 0, w, h);
      gl.uniform4f(U.view, cam.el, cam.yaw, cam.distance, cam.focal);
      gl.uniform3f(U.aim, cam.x, cam.y, 0);
      gl.uniform1f(U.ratio, aspect);
      gl.uniform1f(U.time, t);
      gl.uniform1f(U.opening, cam.open);
      gl.uniform2f(U.screen, w, h);
      gl.clearColor(1, 0.76, 0.51, 1);
      gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
      book(data);
      const i = sceneAt(data, t),
        a = data.acts[i];
      if (a) tableau(a);
      const visible = a ? smooth(a.start, a.start + 0.76, t) * smooth(a.end, a.end - 0.81, t) : 0;
      spring(visible, 0.46 + smooth(27, 31, t) * 0.47 + 0.22 * smooth(40, 44, t), aspect);
      flush();
    }
    function dispose() {
      for (const tex of Object.values(atlas)) gl.deleteTexture(tex);
      gl.deleteBuffer(buffer);
      gl.deleteProgram(program);
      gl.getExtension('WEBGL_lose_context')?.loseContext();
    }
    return { render, dispose };
  }
  return { create, sceneAt };
})();
