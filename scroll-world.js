/* Geographic projection shared by the relief mesh, the landmarks and the DOM.
   Distances in degrees of latitude. X east, Y south, Z up. */
window.SANGUO_WORLD = (() => {
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const rad = Math.PI / 180;
  const [west, east, north, south] = SANGUO_SCROLL.bounds;
  const spanX = (east - west) * 0.84,
    spanY = north - south;
  const world = ([lon, lat]) => [(lon - west) * 0.84, north - lat];
  function load(url) {
    return new Promise((resolve, reject) => {
      const img = new Image();
      img.onload = () => resolve(img);
      img.onerror = () => reject(new Error('无法加载地图资源 ' + url));
      img.src = url;
    });
  }
  function relief(img) {
    const c = document.createElement('canvas'),
      w = (c.width = img.width),
      h = (c.height = img.height);
    const ctx = c.getContext('2d');
    ctx.drawImage(img, 0, 0);
    const pixels = ctx.getImageData(0, 0, w, h).data;
    const sample = (x, y) => (pixels[(x + y * w) * 4] / 255) * 1.15;
    function elevation(x, y) {
      const u = clamp((x / spanX) * (w - 1), 0, w - 1.01),
        v = clamp((y / spanY) * (h - 1), 0, h - 1.01);
      const a = Math.floor(u),
        b = Math.floor(v),
        fx = u - a,
        fy = v - b;
      return (
        (sample(a, b) * (1 - fx) + sample(a + 1, b) * fx) * (1 - fy) +
        (sample(a, b + 1) * (1 - fx) + sample(a + 1, b + 1) * fx) * fy
      );
    }
    const cols = (w - 1) / 2,
      rows = (h - 1) / 2;
    const points = new Float32Array((cols + 1) * (rows + 1) * 3);
    const indices = new Uint32Array(cols * rows * 6);
    let n = 0;
    for (let j = 0; j <= rows; j++)
      for (let i = 0; i <= cols; i++) {
        const k = j * (cols + 1) + i;
        points.set([(spanX * i) / cols, (spanY * j) / rows, sample(i * 2, j * 2)], k * 3);
        if (i < cols && j < rows) {
          indices.set([k, k + 1, k + cols + 1, k + 1, k + cols + 2, k + cols + 1], n);
          n += 6;
        }
      }
    return { points, indices, elevation };
  }

  // Small walled towns. Swept tiled roofs, raised ridges, painted timber, stone
  // ramparts and gold finials are triangles in the same space as the terrain.
  function towns(sites) {
    const vertices = [];
    const paint = (hex, f = 1) => [16, 8, 0].map((bit) => (((hex >> bit) & 255) * f) / 255);
    const ends = [];
    for (const [index, { x, y, z, size: s }] of sites.entries()) {
      const twist = [-0.28, 0.24, -0.21, 0.33, 0.09][index % 5],
        c = Math.cos(twist),
        d = Math.sin(twist);
      const tiles = [0x364344, 0x344949, 0x43483c, 0x27473c][index % 4];
      function pt([u, v, h]) {
        return [x + s * (u * c - v * d), y + s * (u * d + v * c), z + h * s + 0.018];
      }
      function tri(a, b, c, color, k) {
        const rgb = paint(color, k);
        for (const v of [a, b, c]) vertices.push(...pt(v), ...rgb);
      }
      function face(a, b, c, d, color, k = 1) {
        tri(a, b, c, color, k);
        tri(c, d, a, color, k);
      }
      function ring(u, v, h, w, d) {
        return [
          [u - w, v - d, h],
          [u + w, v - d, h],
          [u + w, v + d, h],
          [u - w, v + d, h],
        ];
      }
      function band(bottom, top, color) {
        for (let i = 0; i < 4; i++)
          face(bottom[i], bottom[(i + 1) % 4], top[(i + 1) % 4], top[i], color, [1, 0.64, 0.91, 1.18][i]);
      }
      function box(u, v, h, w, d, rise, color) {
        const a = ring(u, v, h, w, d),
          b = ring(u, v, h + rise, w, d);
        band(a, b, color);
        face(...b, color, 1.13);
      }
      function tower(u, v, h, r, levels) {
        for (let i = 0; i < levels; i++) {
          box(u, v, h, 0.68 * r, 0.43 * r, r * 0.55, 0x842e1b);
          for (const side of [-1, 1]) {
            for (let j = -1; j <= 1; j++)
              box(
                u + j * 0.39 * r,
                v + 0.437 * r * side,
                h + 0.12 * r,
                0.116 * r,
                0.018 * r,
                r * 0.27,
                0xffc264,
              );
          }
          const eave = ring(u, v, h + 0.72 * r, 1.16 * r, 0.82 * r),
            lower = eave.map(([a, b, c]) => [a, b, c - 0.083 * r]);
          const ridge = ring(u, v, h + 1.14 * r, 0.67 * r, 0.026 * r);
          for (const row of [eave, lower, ridge])
            for (let j = 0; j < 4; j++) {
              const a = row[j],
                b = row[(j + 1) % 4];
              row.push([(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, a[2] - 0.14 * r]);
            }
          for (let j = 0; j < 4; j++) {
            for (const k of [j, (j + 1) % 4]) {
              face(lower[k], lower[j + 4], eave[j + 4], eave[k], 0xf4bb5c);
              face(eave[k], eave[j + 4], ridge[j + 4], ridge[k], tiles, [1.55, 0.75, 0.96, 1.8][j]);
              tri(eave[k], ridge[k], [eave[k][0] + 0.082 * r, eave[k][1], eave[k][2]], 0xf2ba5e);
            }
          }
          box(u, v, h + 1.11 * r, 0.79 * r, 0.038 * r, r * 0.06, 0xe2a451);
          h += 1.02 * r;
          r *= 0.78;
        }
      }
      box(0, 0, -0.45, 1, 0.73, 0.57, 0x855e35);
      for (let i = 0; i < 12; i++) {
        const u = (i % 4) * 0.43 - 0.64,
          v = Math.floor(i / 4) * 0.4 - 0.44;
        box(u, v, 0.12, 0.16, 0.125, 0.15, 0x9d5936);
        band(ring(u, v, 0.27, 0.2, 0.16), ring(u, v, 0.42, 0.15, 0.025), 0x38403a);
      }
      for (const a of [-1, 1]) {
        box(0, a * 0.71, 0.05, 1, 0.05, 0.34, 0xc09860);
        box(a * 0.97, 0, 0.05, 0.05, 0.7, 0.34, 0xa98354);
        for (let j = -5; j <= 5; j++) box(j * 0.18, a * 0.71, 0.39, 0.048, 0.053, 0.058, 0xead29a);
        for (const b of [-1, 1]) tower(a * 0.95, b * 0.69, 0.36, 0.22, 1);
      }
      box(0, 0.77, 0.01, 0.12, 0.05, 0.3, 0x2b1e16);
      tower(0, 0.68, 0.37, 0.34, 1);
      tower(0, -0.12, 0.37, index < 5 ? 0.64 : 0.59, index < 3 ? 3 : 2);
      ends.push(vertices.length / 6);
    }
    return { vertices: new Float32Array(vertices), ends };
  }

  const vertex = `#version 300 es
  layout(location=0) in vec3 p;
  layout(location=1) in vec3 ink;
  layout(location=2) in vec3 normal;
  layout(location=3) in float motion;
  layout(location=4) in float tint;
  layout(location=5) in vec4 instance;
  layout(location=6) in vec4 orientation;
  layout(location=7) in vec4 cloth;
  uniform vec4 camera,view,angles,plinth;
  uniform vec4 lamps[6];
  uniform int lampCount;
  uniform vec2 castDir;
  uniform bool closeUp;
  uniform vec2 span;
  uniform float reliefScale,clock;
  uniform int mode;
  out vec2 uv,vShadow; out vec3 color; out float depth,height;
  mat2 turn(float a){float c=cos(a),s=sin(a);return mat2(c,s,-s,c);}
  void main(){
    height=0.;
    if(mode==4){
      vec2 p2=vec2(gl_VertexID==1?3.:-1.,gl_VertexID==2?3.:-1.);
      gl_Position=vec4(p2,0.,1.);
      uv=vec2(0.);vShadow=vec2(0.);color=vec3(0.);depth=0.;
      return;
    }
    vec3 q=p; color=ink;
    vShadow=vec2(0.);
    if(mode==2||mode==5){
      vec3 local=p/2048.;
      float phase=orientation.z;
      float wave=sin(clock*3.2+phase+local.x*4.+local.z*.83);
      float gait=sin(clock*6.3+phase);
      float move=orientation.w;
      int part=int(motion);
      if(part==1){local.y+=wave*.128;local.z+=.067*wave;}
      if(part==4)local.y+=wave*.09;
      if(part==8)local.x+=wave*.017*local.z;
      if(part==9)local.x+=.084*sin(clock*2.41+phase+local.y*2.);
      if(move==1.){
        if(part==2||part==3){
          local.xz=turn((part==2?.41:-.41)*gait)*(local.xz-vec2(0.,.78))+vec2(0.,.78);
        }
        if(part==6||part==7){
          local.xz=turn((part==6?.36:-.36)*gait)*(local.xz-vec2(0.,1.06))+vec2(0.,1.06);
        }
        if(part==5)local.xz=turn(-clock*1.36)*(local.xz-vec2(0.,.636))+vec2(0.,.636);
        else local.z+=.047*abs(gait);
      }
      if(move==2.)local.yz=turn(.036*sin(phase+clock*1.46))*local.yz;
      mat2 yaw=mat2(orientation.x,orientation.y,-orientation.y,orientation.x);
      local.xy=yaw*local.xy;
      q=instance.xyz+instance.w*local;
      // A second view along the sun rays. Use the same pose for the model and
      // its shadow, including a moving sail, cloth and articulated limbs.
      if(mode==5){
        vec3 l=(q-plinth.xyz)/plinth.w;
        gl_Position=vec4((l.xy+castDir*l.z)/vec2(16.,12.),-l.z*.1,1.);
        return;
      }
      vec3 n=vec3(yaw*normal.xy,normal.z);
      vec3 sun=normalize(vec3(-castDir,1.));
      float key=dot(n,sun);
      vec3 eye=vec3(angles.y*angles.w,angles.x*angles.w,angles.z);
      float rim=pow(max(0.,1.-abs(dot(n,eye))),3.);
      vec3 albedo=tint>.5?cloth.rgb:ink;
      color=albedo*(.67+.51*max(0.,key))+.13*rim*vec3(1.,.74,.42);
      color*=.83+.22*smoothstep(0.,1.6,local.z);
      if(part==8)color+=max(key,0.)*vec3(.12,.1,.035);
      if(closeUp){
        height=(q.z-plinth.z)/plinth.w;
        float gold=smoothstep(.1,.36,ink.r-ink.b)*step(.64,ink.r)*(1.-step(.5,tint));
        float sheen=pow(max(0.,dot(n,normalize(sun+eye))),18.);
        color+=vec3(1.,.79,.42)*sheen*(.045+gold*.37);
        color+=vec3(.025,.042,.06)*max(0.,n.z)*max(0.,1.-key);
        vec3 center=(q-plinth.xyz)/plinth.w;
        for(int j=0;j<lampCount;j++){
          vec3 delta=lamps[j].xyz-center;
          float power=lamps[j].w/(1.+.3*dot(delta,delta));
          float side=max(0.,dot(delta*inversesqrt(dot(delta,delta)+.01),n));
          color+=vec3(1.,.4,.064)*power*(.15+.89*side);
        }
      }
    }else if(mode==3){
      vec2 corners[6]=vec2[6](vec2(-1,-1),vec2(-1,1),vec2(1,-1),vec2(1,-1),vec2(-1,1),vec2(1,1));
      vShadow=corners[gl_VertexID];
      q=instance.xyz+vec3((vShadow*vec2(1.57,.97)+vec2(.23,.23))*instance.w*cloth.w,.014);
    }else if(plinth.w>0.){
      float dist=length((q.xy-plinth.xy)/vec2(13.5,6.7))/plinth.w;
      if(mode==0)q.z=mix(plinth.z,q.z,smoothstep(.88,1.47,dist));
    }
    vec2 a=q.xy-camera.xy;
    float x=dot(a,vec2(angles.x,-angles.y));
    float y=dot(a,angles.yx);
    float z=q.z*reliefScale;
    depth=y*angles.w+z*angles.z;
    float w=1.-depth*camera.w;
    vec2 pos=(view.xy*w+vec2(x,y*angles.z-z*angles.w)*camera.z)/view.zw;
    gl_Position=vec4(2.*pos.x-w,w-2.*pos.y,-depth/70.,w);
    uv=q.xy/span;
  }`;
  const fragment = `#version 300 es
  precision highp float;
  precision highp int;
  in vec2 uv,vShadow; in vec3 color; in float depth,height;
  uniform highp sampler2D sunDepth;
  uniform bool closeUp,useShadow;
  uniform vec2 castDir;
  uniform vec4 lamps[6];
  uniform int lampCount;
  uniform sampler2D land,stream,background;
  uniform highp sampler2D savedDepth;
  uniform bool baking;
  uniform vec4 camera,view,angles;
  uniform float cachedLod;
  uniform int mode,kind;
  uniform vec4 weather,plinth;
  uniform vec2 span;
  uniform float fog,clock;
  uniform bool waterOn;
  out vec4 outColor;
  float noise(vec2 p){
    vec2 a=floor(p),d=fract(p); d=d*d*(3.-2.*d);
    vec4 h=dot(a,vec2(127.1,311.7))+vec4(0.,127.1,311.7,438.8);
    vec4 r=fract(sin(h)*43758.55);
    return mix(mix(r.x,r.y,d.x),mix(r.z,r.w,d.x),d.y);
  }
  vec3 current(vec3 base,vec2 p,vec3 data){
    if(!waterOn||data.r<.021)return base;
    vec2 uv2=p*vec2(3584.,3072.);
    float d=data.r,flow=clock*1.25;
    float bank=smoothstep(.01,.32,d);
    float phase=atan(data.b-.498,data.g-.498)-flow;
    float shimmer=sin(phase*2.+d*19.+sin(phase*3.-d*10.));
    float foam=smoothstep(.79,1.,shimmer)*(.6+.4*sin(phase*5.-d*2.));
    float glint=smoothstep(.89,1.,sin(phase*4.+d*3.+sin(uv2.y*2.4+flow)));
    vec3 channel=mix(vec3(.33,.72,.65),vec3(.025,.29,.34),smoothstep(.01,.89,d));
    channel+=foam*vec3(.45,.39,.25)+glint*vec3(.23,.19,.1);
    if(d>.95)return base+vec3(.1,.09,.04)*smoothstep(.7,1.,sin(uv2.y*1.8+sin(uv2.x*.2)+flow));
    return mix(base,channel,.86*bank);
  }
  float shade(vec2 local,float z){
    vec2 xy=.5+(local+castDir*z)/vec2(32.,24.);
    if(!useShadow||any(greaterThan(abs(xy-.5),vec2(.495))))return 0.;
    // Interpolate four depth comparisons instead of averaging depths through silhouettes.
    vec2 res=vec2(textureSize(sunDepth,0));
    vec2 q=xy*res-.5, s=fract(q), a=(floor(q)+.5)/res;
    vec4 d=vec4(texture(sunDepth,a).r,textureOffset(sunDepth,a,ivec2(1,0)).r,
      textureOffset(sunDepth,a,ivec2(0,1)).r,textureOffset(sunDepth,a,ivec2(1,1)).r);
    vec4 v=step(d,vec4(.5-z*.05-.0038));
    return mix(mix(v.x,v.y,s.x),mix(v.z,v.w,s.x),s.y);
  }
  vec3 courtyard(vec2 p,float grain){
    // Offset stone slabs, worn mortar, and a woven border on the ceremonial runner.
    vec2 cell=p*vec2(.75,1.47);
    cell.x+=.5*mod(floor(cell.y),2.);
    vec2 seam=abs(fract(cell)-.5);
    float joint=smoothstep(.449,.5,max(seam.x,seam.y));
    vec3 stone=vec3(.63,.565,.47)*(.82+.12*noise(floor(cell))+.12*grain-.26*joint);
    if(kind==4&&abs(p.x)<1.33&&p.y>1.15){
      float border=abs(abs(p.x)-1.14);
      float hem=1.-smoothstep(.025,.055,min(border,abs(border-.121)));
      stone=mix(vec3(.59,.14,.072),vec3(.95,.68,.29),hem)*(.87+.14*grain);
    }
    return stone;
  }
  vec3 clearing(vec2 p,float grain,float m){
    float lane=abs(p.y-.85*sin(p.x*.397));
    vec3 earth=vec3(.719,.544,.348)*(.84+.2*m+.13*grain);
    if(kind==4||kind==5){
      float edge=max(abs(p.x)*.116,abs(p.y)*.205);
      return mix(courtyard(p,grain),earth,smoothstep(.89,1.,edge));
    }
    if(kind==3||kind==6){
      float path=kind==3?abs(p.y-2.1+.2*sin(p.x*.93)):abs(p.x);
      float moss=smoothstep(.71,2.91,path+.81*m+.93*noise(p*.38));
      return mix(earth,vec3(.36,.443,.232)*(.69+.51*m+.24*grain),moss*.89);
    }
    if(kind==7){
      float track=abs(abs(p.y+.24-.85*sin(p.x*.397))-.72);
      earth*=.81+.19*smoothstep(0.,.17,track+.05*m);
    }
    return earth*mix(1.11,.96,smoothstep(.35,1.44,lane+.17*m));
  }
  void main(){
    gl_FragDepth=gl_FragCoord.z;
    if(mode==5){outColor=vec4(0.);return;}
    if(mode==3){outColor=vec4(.06,.039,.012,.52*(1.-smoothstep(.05,1.,length(vShadow))));return;}
    vec2 tex=uv;
    float shadeDepth=depth;
    if(mode==4){
      ivec2 pixel=ivec2(gl_FragCoord.xy);
      vec4 saved=texelFetch(background,pixel,0);
      gl_FragDepth=texelFetch(savedDepth,pixel,0).r;
      if(saved.a>.51){outColor=vec4(saved.rgb,1.);return;}
      // Invert the same camera as the terrain. Using depth here keeps the
      // river bed fixed under changes in pitch, heading and screen density.
      float ndc=gl_FragDepth*2.-1.;
      shadeDepth=ndc/(camera.w*ndc-1./70.);
      vec2 screen=gl_FragCoord.xy/vec2(textureSize(savedDepth,0));
      vec2 offset=(vec2(screen.x,1.-screen.y)*view.zw-view.xy)*(1.-shadeDepth*camera.w)/camera.z;
      offset.y=offset.y*angles.z+shadeDepth*angles.w;
      tex=(camera.xy+mat2(angles.x,-angles.y,angles.y,angles.x)*offset)/span;
    }
    vec3 rgb=color;
    vec2 xy=tex*span;
    vec2 local=(xy-plinth.xy)/max(.0001,plinth.w);
    float dist=length(local/vec2(13.5,6.7));
    if(mode==1&&kind>0&&dist<1.13)discard;
    if(mode==0||mode==4){
      vec3 flow=mode==4?textureLod(stream,tex,cachedLod).rgb:texture(stream,tex).rgb;
      if(baking&&((waterOn&&flow.r>.021)||((kind==2||closeUp)&&dist<1.52))){
        outColor=vec4(0.);
        return;
      }
      vec3 ground=mode==4?textureLod(land,tex,cachedLod).rgb:texture(land,tex).rgb;
      rgb=current(ground,tex,flow);
      if(kind>0&&dist<1.52){
        float m=noise(local*1.6);
        float f=1.-smoothstep(.52,1.33,dist+.12*m);
        if(kind==2){
          float surf=noise(vec2(local.x*1.21-clock*.73,local.y*10.+clock*.51));
          float detail=noise(vec2(local.x*3.2-clock,local.y*24.+sin(clock*.54+local.x)));
          float glint=smoothstep(.57,.9,.6*surf+.4*detail);
          vec3 sea=mix(vec3(.03,.22,.24),vec3(.18,.51,.48),surf*.75+m*.25);
          sea+=glint*vec3(.91,.67,.29)*(.66+.35*cos(local.x*.77))*(lampCount>0?.38:1.);
          rgb=mix(rgb,sea,min(1.,f*1.09));
        }else{
          rgb=mix(rgb,clearing(local,noise(local*13.),m),min(.975,1.16*f));
        }
      }
    }
    vec3 glow=vec3(0.);
    if(closeUp&&dist<1.52){
      float focus=1.-smoothstep(.94,1.48,dist);
      float dark=shade(local,height)*focus;
      rgb*=vec3(1.)-dark*vec3(.365,.31,.215)*(kind==2?.78:1.);
      if(mode==0||mode==4){
        float light=0.;
        for(int j=0;j<lampCount;j++){
          vec2 delta=local-lamps[j].xy;
          if(kind==2)delta*=vec2(1.45,.55);
          light+=lamps[j].w/(1.+.34*dot(delta,delta));
        }
        if(kind==2&&lampCount>0)light*=.14+1.47*smoothstep(.29,.9,noise(local*vec2(2.6,19.)+clock));
        glow=vec3(1.,.38,.06)*(.54*light*focus);
      }
    }
    float mist=smoothstep(.46,8.4,-shadeDepth)*fog;
    vec3 sunlight=weather.rgb;
    vec3 haze=vec3(.88,.82,.69);
    if(closeUp){
      float back=smoothstep(.16,3.9,-shadeDepth)*fog;
      bool night=kind==6;
      haze=night?vec3(.29,.44,.6):weather.r<weather.b?vec3(.73,.806,.816):vec3(1.,.835,.58);
      mist=max(mist,back*(.57+weather.w));
      sunlight*=1.-.22*smoothstep(.61,1.88,dist);
      if(mode==2)sunlight=mix(sunlight,vec3(1.13,1.,.9),night?.34:.42);
    }else if(mode==2)sunlight=mix(sunlight,vec3(1.13,1.,.9),.56);
    rgb=mix(rgb*sunlight+glow,haze,mist*(.42+weather.w));
    float edge=min(min(tex.x,tex.y),min(1.-tex.x,1.-tex.y));
    rgb=mix(vec3(.054,.082,.078),rgb,smoothstep(0.,.068,edge));
    outColor=vec4(rgb,1.);
  }`;
  function engine(gl, art, mesh, models, assets, sites) {
    const program = gl.createProgram(),
      buffers = [],
      shaders = [];
    function attach(type, code) {
      const shader = gl.createShader(type);
      shaders.push(shader);
      gl.shaderSource(shader, code);
      gl.compileShader(shader);
      if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(shader));
      gl.attachShader(program, shader);
    }
    attach(gl.VERTEX_SHADER, vertex);
    attach(gl.FRAGMENT_SHADER, fragment);
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) throw Error(gl.getProgramInfoLog(program));
    gl.useProgram(program);
    const loc = (name) => gl.getUniformLocation(program, name);
    const cam = loc('camera'),
      view = loc('view'),
      angles = loc('angles'),
      flat = loc('reliefScale'),
      fog = loc('fog'),
      model = loc('mode');
    gl.uniform2f(loc('span'), spanX, spanY);
    function buffer(data, kind = gl.ARRAY_BUFFER) {
      const buf = gl.createBuffer();
      buffers.push(buf);
      gl.bindBuffer(kind, buf);
      gl.bufferData(kind, data, gl.STATIC_DRAW);
      return buf;
    }
    const ground = buffer(mesh.points),
      cities = buffer(models.vertices);
    buffer(mesh.indices, gl.ELEMENT_ARRAY_BUFFER);
    const surface = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, surface);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, art);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
    gl.generateMipmap(gl.TEXTURE_2D);
    gl.clearColor(0.054, 0.082, 0.078, 1);
    gl.enable(gl.DEPTH_TEST);
    const scenery = SANGUO_SCENERY.setup(gl, program, assets, mesh, sites, spanX, spanY);
    // On a slow renderer, retain the full detail of the last stationary view.
    // Colour and depth are paired so moving models can pass behind the relief.
    const bake = loc('baking'),
      lod = loc('cachedLod');
    gl.uniform1i(loc('background'), 2);
    gl.uniform1i(loc('savedDepth'), 3);
    let cache = null,
      failed = false,
      fence = null;
    function clearCache() {
      if (!cache) return;
      gl.deleteFramebuffer(cache.fbo);
      gl.deleteTexture(cache.color);
      gl.deleteTexture(cache.depth);
      cache = null;
    }
    function attachTarget(width, height) {
      if (cache && cache.width === width && cache.height === height) return true;
      clearCache();
      const fbo = gl.createFramebuffer();
      gl.bindFramebuffer(gl.FRAMEBUFFER, fbo);
      gl.activeTexture(gl.TEXTURE2);
      function target(fmt, slot) {
        const tex = gl.createTexture();
        gl.bindTexture(gl.TEXTURE_2D, tex);
        gl.texStorage2D(gl.TEXTURE_2D, 1, fmt, width, height);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST);
        gl.framebufferTexture2D(gl.FRAMEBUFFER, slot, gl.TEXTURE_2D, tex, 0);
        return tex;
      }
      cache = {
        width,
        height,
        fbo,
        color: target(gl.RGBA8, gl.COLOR_ATTACHMENT0),
        depth: target(gl.DEPTH_COMPONENT24, gl.DEPTH_ATTACHMENT),
      };
      gl.bindTexture(gl.TEXTURE_2D, null);
      gl.activeTexture(gl.TEXTURE0);
      failed = gl.checkFramebufferStatus(gl.FRAMEBUFFER) !== gl.FRAMEBUFFER_COMPLETE;
      gl.bindFramebuffer(gl.FRAMEBUFFER, null);
      if (failed) clearCache();
      return !failed;
    }
    function source(saved) {
      gl.activeTexture(gl.TEXTURE2);
      gl.bindTexture(gl.TEXTURE_2D, saved?.color || null);
      gl.activeTexture(gl.TEXTURE3);
      gl.bindTexture(gl.TEXTURE_2D, saved?.depth || null);
      gl.activeTexture(gl.TEXTURE0);
    }
    function landscape(t, buildings) {
      gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
      gl.bindBuffer(gl.ARRAY_BUFFER, ground);
      gl.enableVertexAttribArray(0);
      gl.disableVertexAttribArray(1);
      gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 0, 0);
      gl.uniform1i(model, 0);
      gl.drawElements(gl.TRIANGLES, mesh.indices.length, gl.UNSIGNED_INT, 0);
      if (buildings) {
        gl.bindBuffer(gl.ARRAY_BUFFER, cities);
        gl.enableVertexAttribArray(1);
        gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 24, 0);
        gl.vertexAttribPointer(1, 3, gl.FLOAT, false, 24, 12);
        gl.uniform1i(model, 1);
        gl.drawArrays(gl.TRIANGLES, 0, models.ends[t.cityCount - 1]);
      }
      scenery.draw(t);
    }
    return {
      available() {
        if (!fence) return true;
        if (gl.clientWaitSync(fence, 0, 0) === gl.TIMEOUT_EXPIRED) return false;
        gl.deleteSync(fence);
        fence = null;
        return true;
      },
      draw(t, buildings, env, sec) {
        const { width, height } = gl.canvas;
        gl.viewport(0, 0, width, height);
        gl.uniform4f(cam, t.x, t.y, t.k, t.f);
        gl.uniform4f(view, t.cx, t.cy, t.w, t.h);
        gl.uniform4f(angles, t.c, t.s, t.cp, t.sp);
        gl.uniform1f(flat, t.lift);
        gl.uniform1f(fog, t.sp);
        if (!t.cache || failed || !attachTarget(width, height)) {
          scenery.prepare(t, env, sec);
          landscape(t, buildings);
        } else {
          if (cache.t !== t || cache.env !== env) {
            source(null);
            gl.bindFramebuffer(gl.FRAMEBUFFER, cache.fbo);
            gl.uniform1i(bake, 1);
            scenery.prepare(t, env, sec, 'landscape');
            landscape(t, buildings);
            gl.bindFramebuffer(gl.FRAMEBUFFER, null);
            gl.uniform1i(bake, 0);
            source(cache);
            cache.t = t;
            cache.env = env;
          }
          scenery.prepare(t, env, sec, 'moving');
          gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
          gl.uniform1f(lod, Math.max(0, Math.log2((2688 * t.w) / (width * spanX * t.k))));
          gl.uniform1i(model, 4);
          gl.drawArrays(gl.TRIANGLES, 0, 3);
          scenery.draw(t);
        }
        fence = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
      },
      release() {
        clearCache();
        if (fence) gl.deleteSync(fence);
        scenery.dispose();
        gl.deleteTexture(surface);
        buffers.forEach((b) => gl.deleteBuffer(b));
        shaders.forEach((s) => gl.deleteShader(s));
        gl.deleteProgram(program);
      },
    };
  }

  function create(stage, { signal, onDraw, onTakeover, onReady }) {
    const canvas = stage.querySelector('canvas'),
      story = stage.closest('.ys');
    const mode = stage.querySelector('[data-act="tilt"]');
    const start = world([111.97, 31.85]);
    let state = { x: start[0], y: start[1], heading: 0, pitch: 45, zoom: 1 },
      t;
    let gpu = null,
      art = null,
      mesh = null,
      sites = [],
      frame = 0,
      tween = 0,
      buildings = true,
      cityView = true;
    let env = { woods: true, rivers: true },
      elapsed = 0,
      lastTime = 0,
      drawTime = 0,
      slowFrames = 0,
      limited = false;
    const ptr = new Map(),
      loading = new AbortController();
    const noMotion = () => story.classList.contains('ys-still');
    const observer = new ResizeObserver(() => redraw());
    observer.observe(stage);
    signal.addEventListener(
      'abort',
      () => {
        loading.abort();
        cancelAnimationFrame(frame);
        observer.disconnect();
        gpu?.release();
        gpu = null;
        mesh = null;
        art = null;
        canvas.width = canvas.height = 1;
      },
      { once: true },
    );
    function ready() {
      story.classList.add('ys-ready');
      onReady();
      redraw();
    }
    function fallback() {
      loading.abort();
      tween = 0;
      gpu?.release();
      gpu = null;
      mesh = null;
      art = null;
      sites = [];
      canvas.hidden = true;
      mode.disabled = true;
      mode.hidden = true;
      delete stage.dataset.actors;
      delete stage.dataset.forest;
      if (env.near && env.center) {
        [state.x, state.y] = env.center;
        state.zoom = 1.44;
        state.heading = 0;
      }
      state.pitch = 0;
      stage.dataset.renderer = '2d';
      story.classList.add('ys-flat');
      stage.querySelector('.ys-paper').style.backgroundImage = 'url("' + SANGUO_SCROLL.relief + '")';
    }
    canvas.addEventListener(
      'webglcontextlost',
      (e) => {
        e.preventDefault();
        if (!loading.signal.aborted) {
          fallback();
          ready();
        }
      },
      { signal },
    );
    async function initialize() {
      // The shared relief is 3584 × 3072. Flat mode needs only that CSS image.
      const gl = canvas.getContext('webgl2', { alpha: false, antialias: true, preserveDrawingBuffer: false });
      if (!gl || gl.getParameter(gl.MAX_TEXTURE_SIZE) < 3584) return fallback();
      const [texture, height, assets] = await Promise.all([
        load(SANGUO_SCROLL.relief),
        load(SANGUO_SCROLL.height),
        SANGUO_SCENERY.load(load, loading.signal),
      ]);
      if (loading.signal.aborted) return;
      art = texture;
      mesh = relief(height);
      sites = SANGUO_SCROLL.cities.map((name, i) => {
        const [x, y] = world(SANGUO_MAP_DATA.places.find((p) => p.name === name).coordinates);
        return { x, y, name, z: mesh.elevation(x, y), size: i < 5 ? 0.38 : i < 10 ? 0.273 : 0.225 };
      });
      gpu = engine(gl, art, mesh, towns(sites), assets, sites);
      stage.dataset.renderer = '3d';
    }
    initialize()
      .catch((err) => {
        if (!loading.signal.aborted) {
          console.warn(err);
          fallback();
        }
      })
      .finally(() => {
        if (!signal.aborted && !story.classList.contains('ys-ready')) ready();
      });

    function measure() {
      const w = stage.clientWidth,
        h = stage.clientHeight;
      if (!w || !h) return;
      const mobile = story.clientWidth <= 760;
      const inset =
        mobile || story.classList.contains('ys-clear')
          ? 0
          : story.querySelector('.ys-panel').offsetWidth * 1.0;
      const { heading, pitch, zoom } = state;
      const c = Math.cos(heading * rad),
        s = Math.sin(heading * rad),
        cp = Math.cos(pitch * rad),
        sp = Math.sin(pitch * rad);
      const k = Math.max((w - inset) / (mobile ? 11.3 : 17.15), h / 12.8) * zoom;
      const cx = (w + inset) / 2,
        cy = h * 0.5;
      const f = pitch === 0 ? 0 : Math.min(0.092, (sp * k) / (h * 3.9));
      const lift = clamp(pitch / 28, 0, 1);
      const cityCount = zoom < 0.82 ? 7 : zoom < 1.19 ? 14 : zoom < 1.75 ? 20 : sites.length;
      return { ...state, w, h, c, s, cp, sp, k, cx, cy, f, lift, mobile, inset, cityCount };
    }
    function project(x, y, z = 0) {
      const { k, cx, cy, c, s, cp, sp, f, lift } = t;
      const u = (x - t.x) * c - (y - t.y) * s,
        v = (x - t.x) * s + (y - t.y) * c;
      const scale = k / Math.max(0.01, 1 - f * (v * sp + z * lift * cp));
      return [cx + scale * u, cy + scale * (v * cp - z * lift * sp), scale];
    }
    function at(coords, offset = 0) {
      const [x, y] = world(coords);
      return project(x, y, (mesh?.elevation(x, y) || 0) + offset);
    }
    function ground(x, y, z = 0) {
      const { k, cx, cy, c, s, cp, sp, f } = t;
      const v = ((y - cy) * (1 - f * z * cp) + k * z * sp) / (k * cp + (y - cy) * f * sp);
      const u = ((x - cx) * (1 - f * (v * sp + z * cp))) / k;
      return [u * c + v * s, v * c - u * s];
    }
    function sceneZoom(m) {
      const width = Math.min(m.w - m.inset, m.h * 2.1);
      return clamp(width / ((m.k / m.zoom) * 5.12), 1.78, 4.65);
    }
    function zoomLimit(value) {
      if (!gpu || !env.near || !t) return clamp(value, 0.4, 4.75);
      const fit = sceneZoom(t);
      return clamp(value, fit * 0.68, Math.min(4.75, fit * 1.36));
    }
    // Keep the centre of the miniature stage in view, even after a pinch or
    // rotation. Constrain in screen space so hills and camera heading both count.
    function frameScene() {
      const [x, y] = env.center,
        z = mesh.elevation(x, y) + 0.014;
      const [px, py] = project(x, y, z),
        dx = (t.w - t.inset) * 0.16,
        dy = t.h * 0.14;
      if (Math.abs(px - t.cx) <= dx && Math.abs(py - t.cy) <= dy) return;
      const [u, v] = ground(clamp(px, t.cx - dx, t.cx + dx), clamp(py, t.cy - dy, t.cy + dy), z * t.lift);
      state.x = t.x = x - u;
      state.y = t.y = y - v;
    }
    function redraw() {
      cancelAnimationFrame(frame);
      if (signal.aborted) return;
      frame = requestAnimationFrame(draw);
    }
    function draw(time) {
      if (signal.aborted) return;
      if (gpu && !gpu.available()) {
        redraw();
        return;
      }
      if (tween) {
        const m = Math.min(1, (time - tween.s) / tween.duration),
          ease = m * m * (3 - 2 * m);
        for (const [key, v] of Object.entries(tween.to))
          state[key] = tween.from[key] + (v - tween.from[key]) * ease;
        if (m >= 1) tween = 0;
      }
      state.x = clamp(state.x, spanX * 0.12, spanX * 0.87);
      state.y = clamp(state.y, spanY * 0.115, spanY * 0.89);
      state.zoom = clamp(state.zoom, 0.4, 4.75);
      t = measure();
      if (!t) return;
      // Flights between events are free to cross the map. A user gesture
      // cancels the flight, so the same boundaries apply from its first frame.
      if (gpu && env.near && env.center && tween?.to?.x == null) {
        state.pitch = clamp(state.pitch, 24, 65);
        state.zoom = zoomLimit(state.zoom);
        if (t.pitch !== state.pitch || t.zoom !== state.zoom) t = measure();
        frameScene();
      }
      cityView = !!gpu && buildings && !env.near && t.pitch > 14;
      const ratio = Math.min(devicePixelRatio || 1, limited && !noMotion() ? 1.15 : t.mobile ? 2 : 1.65);
      if (gpu) {
        const w = Math.round(t.w * ratio),
          h = Math.round(t.h * ratio);
        if (canvas.width !== w || canvas.height !== h) {
          canvas.width = w;
          canvas.height = h;
        }
        t.project = project;
        t.cache = limited && !noMotion() && !tween;
        gpu.draw(t, cityView, env, elapsed);
        drawTime = time;
        stage.dataset.forest = t.detail.trees;
        stage.dataset.actors = t.detail.actors;
      } else if (canvas.hidden) {
        const el = stage.querySelector('.ys-paper');
        el.style.width = spanX * t.k + 'px';
        el.style.height = spanY * t.k + 'px';
        el.style.transform =
          'translate(' +
          t.cx +
          'px,' +
          t.cy +
          'px) rotate(' +
          state.heading +
          'deg) translate(' +
          -t.x * t.k +
          'px,' +
          -t.y * t.k +
          'px)';
      }
      story.classList.toggle('ys-flat', !t.pitch);
      mode.textContent = t.pitch ? '2D' : '3D';
      mode.setAttribute('aria-label', t.pitch ? '切换到平面地图' : '切换到立体地图');
      story.style.setProperty('--ys-heading', state.heading + 'deg');
      onDraw({ ...t, at, buildings: cityView, sites, scene: env.scene });
      if (tween) redraw();
    }
    // Fast path: animated water and meshes never require a DOM/label layout pass.
    function animate(time) {
      if (!gpu || !t?.project || signal.aborted) return;
      if (!noMotion() && !story.querySelector('dialog[open]'))
        elapsed += Math.min(125, time - lastTime) * 0.001;
      lastTime = time;
      if (!tween && !noMotion() && !story.querySelector('dialog[open]') && gpu.available()) {
        const duration = time - drawTime;
        if (!limited) {
          slowFrames = duration > 78 && duration < 1400 ? slowFrames + 1 : 0;
          if (slowFrames >= 3) {
            limited = true;
            redraw();
            return { detail: t.detail, elapsed };
          }
        }
        if (duration > 12) {
          gpu.draw(t, cityView, env, elapsed);
          drawTime = time;
        }
      }
      return { detail: t.detail, elapsed };
    }
    function decorate(settings) {
      env = { ...settings, center: settings.coords ? world(settings.coords) : null };
      if (settings.restart) elapsed = 0;
      redraw();
    }
    function move(to, duration = 710) {
      tween = 0;
      if (noMotion() || !duration || !t) Object.assign(state, to);
      else tween = { from: { ...state }, to, s: performance.now(), duration };
      redraw();
    }
    function focus(coords, zoom = 1.6, instant = false, opening = false) {
      const [x, y] = coords ? world(coords) : story.clientWidth <= 760 ? world([113.3, 30.65]) : start;
      if (env.near && gpu) {
        const m = measure();
        if (m) move({ x, y: y - 0.28, heading: 0, zoom: sceneZoom(m), pitch: 59 }, instant ? 0 : 980);
        return;
      }
      if (opening && gpu && !noMotion()) {
        Object.assign(state, { heading: -9, pitch: 55, zoom: 0.68 });
        t = measure();
      }
      const heading = state.heading - ((((state.heading % 360) + 540) % 360) - 180);
      move({ x, y, heading, zoom, pitch: gpu && state.pitch ? 45 : 0 }, instant ? 0 : opening ? 1450 : 860);
    }
    function overview() {
      const m = measure();
      if (!m) return;
      const [x, y] = world([113.47, 33.65]);
      const scale = Math.min((m.w - m.inset - (m.mobile ? 84 : 156)) / 17.7, (m.h - 84) / 12.8);
      move({
        x,
        y,
        zoom: Math.max(0.4, (scale * m.zoom) / m.k),
        heading: state.heading - ((((state.heading % 360) + 540) % 360) - 180),
        pitch: gpu && state.pitch ? 47 : 0,
      });
    }
    function zoomAt(x, y, k) {
      if (!t) return;
      const a = ground(x, y);
      state.zoom = zoomLimit(k);
      t = measure();
      const b = ground(x, y);
      state.x += a[0] - b[0];
      state.y += a[1] - b[1];
      redraw();
    }
    function action(key) {
      tween = 0;
      switch (key) {
        case 'in':
        case 'out':
          move({ zoom: zoomLimit(state.zoom * (key === 'in' ? 1.32 : 1 / 1.32)) }, 220);
          break;
        case 'north':
          move({ heading: state.heading - ((((state.heading % 360) + 540) % 360) - 180) }, 420);
          break;
        case 'left':
        case 'right':
          move({ heading: state.heading + (key === 'left' ? -22.5 : 22.5) }, 300);
          break;
        case 'tilt':
          if (gpu) move({ pitch: state.pitch ? 0 : 45 }, 510);
          break;
        case 'all':
          overview();
          break;
      }
    }
    const on = (name, fn, opts) => stage.addEventListener(name, fn, { signal, ...opts });
    const offset = (e) => {
      const r = stage.getBoundingClientRect();
      return [e.clientX - r.left, e.clientY - r.top];
    };
    on(
      'wheel',
      (e) => {
        if (e.target.closest('.ys-floating,.ys-toolset')) return;
        e.preventDefault();
        onTakeover();
        tween = 0;
        zoomAt(
          ...offset(e),
          state.zoom * Math.exp(-clamp(e.deltaY * (e.deltaMode ? 14 : 1), -180, 180) * 0.0023),
        );
      },
      { passive: false },
    );
    on('contextmenu', (e) => e.preventDefault());
    on('dblclick', (e) => {
      if (!e.target.closest('button')) {
        onTakeover();
        tween = 0;
        zoomAt(...offset(e), state.zoom * 1.75);
      }
    });
    let rotated = false,
      moved = false,
      origin;
    on('pointerdown', (e) => {
      if (e.target.closest('.ys-floating,.ys-toolset') || !t || e.button === 1) return;
      if (!ptr.size) {
        rotated = e.shiftKey || e.button === 2;
        origin = offset(e);
        moved = false;
      }
      ptr.set(e.pointerId, offset(e));
    });
    function pair() {
      const [a, b] = [...ptr.values()];
      return {
        x: (a[0] + b[0]) / 2,
        y: (a[1] + b[1]) / 2,
        distance: Math.hypot(a[0] - b[0], a[1] - b[1]) || 1,
        angle: Math.atan2(b[1] - a[1], b[0] - a[0]) / rad,
      };
    }
    function pan(a, b) {
      state.x += a[0] - b[0];
      state.y += a[1] - b[1];
    }
    on('pointermove', (e) => {
      const old = ptr.get(e.pointerId);
      if (!old || !t) return;
      const next = offset(e);
      if (!moved && ptr.size === 1 && Math.hypot(next[0] - origin[0], next[1] - origin[1]) < 5) return;
      if (!moved) {
        moved = true;
        tween = 0;
        onTakeover();
        stage.classList.add('dragging');
      }
      if (!stage.hasPointerCapture(e.pointerId)) stage.setPointerCapture(e.pointerId);
      const pre = ptr.size > 1 ? pair() : null;
      ptr.set(e.pointerId, next);
      if (pre) {
        const post = pair(),
          a = ground(pre.x, pre.y);
        state.heading += ((post.angle - pre.angle + 540) % 360) - 180;
        state.zoom = zoomLimit((state.zoom * post.distance) / pre.distance);
        t = measure();
        pan(a, ground(post.x, post.y));
      } else if (rotated) {
        state.heading += (next[0] - old[0]) * 0.35;
        if (gpu) state.pitch = clamp(state.pitch + (next[1] - old[1]) * 0.24, 0, 65);
      } else pan(ground(...old), ground(...next));
      redraw();
    });
    function end(e) {
      ptr.delete(e.pointerId);
      if (!ptr.size) stage.classList.remove('dragging');
    }
    for (const event of ['pointerup', 'pointercancel', 'pointerleave', 'lostpointercapture']) on(event, end);
    on(
      'click',
      (e) => {
        if (moved && e.detail && !e.target.closest('.ys-floating,.ys-toolset')) {
          moved = false;
          e.stopPropagation();
        }
      },
      { capture: true },
    );
    on('keydown', (e) => {
      if (e.target !== stage) return;
      const dirs = { ArrowLeft: [-75, 0], ArrowRight: [75, 0], ArrowDown: [0, 75], ArrowUp: [0, -75] };
      if (!dirs[e.key] || !t) return;
      e.preventDefault();
      onTakeover();
      tween = 0;
      const [x, y] = dirs[e.key];
      pan(ground(t.cx + x, t.cy + y), [0, 0]);
      redraw();
    });
    return {
      focus,
      overview,
      redraw,
      action,
      decorate,
      animate,
      showTowns: (b) => {
        buildings = b;
        redraw();
      },
    };
  }
  return { create };
})();
