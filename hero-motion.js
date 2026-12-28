/* A calm moving painting: the source stays local; only river ripples and mist move.
 * No video, camera movement or mouse parallax. The CSS background is the fallback. */
window.SANGUO_HERO = (() => {
  let state = null;
  const vertex = `attribute vec2 position;varying vec2 uv;void main(){uv=position*.5+.5;gl_Position=vec4(position,0.,1.);}`;
  const fragment = `precision mediump float;
 uniform sampler2D painting;uniform vec2 view,drawSize,offset;uniform float time;varying vec2 uv;
 float soft(float a,float b,float x){return smoothstep(a,b,x);}
 void main(){
   vec2 p=(vec2(uv.x,1.-uv.y)*view-offset)/drawSize;
   float depth=soft(.55,1.,p.y);
   float left=mix(.69,.47,depth),right=mix(.77,1.02,depth);
   float water=soft(left,left+.06,p.x)*(1.-soft(right-.03,right,p.x))*soft(.55,.68,p.y);
   // The large right-hand ship and riverbanks remain still.
   float ship=soft(.78,.82,p.x)*soft(.59,.68,p.y);
   water*=1.-ship;
   vec2 sampleP=p;
   sampleP.x+=water*.00135*sin(p.y*205.-time*1.1);
   sampleP.y+=water*.00085*sin(p.x*120.+p.y*90.-time*.8);
   vec3 color=texture2D(painting,vec2(sampleP.x,1.-sampleP.y)).rgb;
   float ripple=sin(p.y*260.-time*.75+sin(p.x*35.+time*.15));
   float glint=pow(max(0.,ripple),12.)*(.5+.5*sin(p.x*150.+time*.2));
   color+=vec3(.06,.045,.02)*glint*water;
   float mist=exp(-pow((p.y-.40-sin(p.x*7.+time*.025)*.028)/.075,2.));
   mist*=soft(.43,.6,p.x)*(.5+.5*sin(p.x*14.-time*.035));
   color=mix(color,vec3(.92,.9,.84),mist*.032);
   gl_FragColor=vec4(color,1.);
 }`;
  function release(s) {
    if (!s.gl) return;
    const gl = s.gl;
    gl.deleteTexture(s.texture);
    gl.deleteBuffer(s.buffer);
    gl.deleteProgram(s.program);
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    s.gl = null;
  }
  function stop() {
    if (!state) return;
    const s = state;
    state = null;
    cancelAnimationFrame(s.frame);
    s.io?.disconnect();
    s.ro?.disconnect();
    s.abort.abort();
    s.canvas.remove();
    s.weather.remove();
    delete s.hero.dataset.motionPaused;
    delete s.hero.dataset.motionMode;
    release(s);
  }
  function mount() {
    stop();
    const hero = document.querySelector('.home-hero');
    if (!hero || matchMedia('(prefers-reduced-motion: reduce)').matches || navigator.connection?.saveData)
      return;
    const src = getComputedStyle(hero).backgroundImage.match(/url\(["']?(.*?)["']?\)/)?.[1];
    if (!src) return;
    const canvas = document.createElement('canvas');
    canvas.className = 'hero-canvas';
    canvas.setAttribute('aria-hidden', 'true');
    const weather = document.createElement('div');
    weather.className = 'hero-atmosphere';
    weather.setAttribute('aria-hidden', 'true');
    weather.innerHTML = '<i class="hero-mist"></i><i class="hero-waterlight"></i>';
    // The decorative painting runs automatically while visible, without playback controls.
    const s = {
      hero,
      canvas,
      weather,
      abort: new AbortController(),
      visible: true,
      frame: 0,
      last: 0,
      elapsed: 0,
      tick: null,
    };
    state = s;
    const sync = () => {
      if (state !== s) return;
      cancelAnimationFrame(s.frame);
      s.last = 0;
      const paused = !s.visible || document.hidden;
      hero.dataset.motionPaused = canvas.dataset.paused = String(paused);
      if (!paused && s.tick) s.frame = requestAnimationFrame(s.tick);
    };
    hero.prepend(weather);
    hero.dataset.motionMode = 'css';
    s.io = new IntersectionObserver(([entry]) => {
      s.visible = entry.isIntersecting;
      sync();
    });
    s.io.observe(hero);
    document.addEventListener('visibilitychange', sync, { signal: s.abort.signal });
    sync();
    const fallback = () => {
      if (state !== s) return;
      s.tick = null;
      cancelAnimationFrame(s.frame);
      s.canvas.remove();
      s.ro?.disconnect();
      release(s);
      hero.dataset.motionMode = 'css';
      sync();
    };
    const img = new Image();
    img.onload = () => {
      if (state !== s) return;
      const gl = canvas.getContext('webgl', {
        alpha: false,
        antialias: false,
        premultipliedAlpha: false,
        preserveDrawingBuffer: false,
      });
      if (!gl) return;
      s.gl = gl;
      try {
        const compile = (type, source) => {
          const shader = gl.createShader(type);
          gl.shaderSource(shader, source);
          gl.compileShader(shader);
          if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
            gl.deleteShader(shader);
            throw Error('shader');
          }
          return shader;
        };
        const vs = compile(gl.VERTEX_SHADER, vertex),
          fs = compile(gl.FRAGMENT_SHADER, fragment),
          program = gl.createProgram();
        gl.attachShader(program, vs);
        gl.attachShader(program, fs);
        gl.linkProgram(program);
        gl.deleteShader(vs);
        gl.deleteShader(fs);
        s.program = program;
        if (!gl.getProgramParameter(program, gl.LINK_STATUS)) throw Error('program');
        gl.useProgram(program);
        const buffer = gl.createBuffer();
        s.buffer = buffer;
        gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
        gl.bufferData(
          gl.ARRAY_BUFFER,
          new Float32Array([-1, -1, 1, -1, -1, 1, -1, 1, 1, -1, 1, 1]),
          gl.STATIC_DRAW,
        );
        const pos = gl.getAttribLocation(program, 'position');
        gl.enableVertexAttribArray(pos);
        gl.vertexAttribPointer(pos, 2, gl.FLOAT, false, 0, 0);
        const texture = gl.createTexture();
        s.texture = texture;
        gl.bindTexture(gl.TEXTURE_2D, texture);
        gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, img);
        const uniforms = Object.fromEntries(
          ['view', 'drawSize', 'offset', 'time'].map((k) => [k, gl.getUniformLocation(program, k)]),
        );
        const paint = () => {
          gl.uniform1f(uniforms.time, s.elapsed);
          gl.drawArrays(gl.TRIANGLES, 0, 6);
          canvas.dataset.frame = String(Math.round(s.elapsed * 1000));
        };
        const resize = () => {
          if (state !== s) return;
          const w = hero.clientWidth,
            h = hero.clientHeight,
            dpr = Math.min(devicePixelRatio || 1, 1.5),
            scale = Math.max(w / img.naturalWidth, h / img.naturalHeight),
            dw = img.naturalWidth * scale,
            dh = img.naturalHeight * scale;
          const pos = getComputedStyle(hero)
            .backgroundPosition.split(',')
            .pop()
            .trim()
            .split(/\s+/)
            .map((v) => (v.endsWith('%') ? parseFloat(v) / 100 : 0.5));
          canvas.width = Math.round(w * dpr);
          canvas.height = Math.round(h * dpr);
          gl.viewport(0, 0, canvas.width, canvas.height);
          gl.uniform2f(uniforms.view, w, h);
          gl.uniform2f(uniforms.drawSize, dw, dh);
          gl.uniform2f(uniforms.offset, (w - dw) * (pos[0] ?? 0.5), (h - dh) * (pos[1] ?? 0.5));
          paint();
        };
        s.tick = (now) => {
          if (state !== s) return;
          if (s.last && now - s.last >= 42) {
            s.elapsed += Math.min(now - s.last, 100) / 1000;
            s.last = now;
            paint();
          } else if (!s.last) s.last = now;
          s.frame = requestAnimationFrame(s.tick);
        };
        hero.prepend(canvas);
        resize();
        canvas.classList.add('is-live');
        hero.dataset.motionMode = 'webgl';
        s.ro = new ResizeObserver(resize);
        s.ro.observe(hero);
        canvas.addEventListener('webglcontextlost', fallback, { signal: s.abort.signal });
        sync();
      } catch {
        fallback();
      }
    };
    img.src = src;
  }
  return { mount, stop };
})();
