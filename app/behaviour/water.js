// The falling water on the summer cover photo (used by motion.js).
// The water is worked out rather than drawn: a stream leaves the spout, thins as it speeds up, pinches into drops
// that wobble, and each drop sends waves across the pool. A small WebGL program then does what clear water does to
// light: every point of the surface shows a bent, upside-down piece of the photo behind it, with the glints that
// the real water in the photo has; the waves bend the pool in the same way.
// It needs the photo with its frozen water painted out (tools/summer_water.py): the part from BOX, in photo pixels.
// Without WebGL nothing is drawn and the photo stays as it is.

const { sin, cos, exp, sqrt, min, max, floor } = Math;
const BOX = { x: 640, y: 600, w: 260, h: 730 };
// photo pixels and seconds. About a third of real speed, so the eye can follow a drop.
const V0 = 330, G = 850, GAP = 0.098, TOP = 672, LAND = 1238, AXIS = 765, STREAM = 11;
const FALL = (sqrt(V0 * V0 + 2 * G * (LAND - TOP)) - V0) / G;
const DROPS = 13, BALLS = 22, WAVES = 14;
const rnd = (n, k) => { const v = sin((n % 4099) * 127.1 + k * 74.7 + 1.3) * 43758.5453; return v - floor(v); };

const VERT = 'attribute vec2 a;varying vec2 p;uniform vec4 box;void main(){p=box.xy+(a*.5+.5)*box.zw;gl_Position=vec4(a.x,-a.y,0.,1.);}';
const FRAG = `precision highp float;
varying vec2 p;
uniform sampler2D photo;uniform vec4 box;uniform float t,px,parts,dip;
uniform vec4 drop[${DROPS}];   // x, y, radius, speed
uniform vec4 form[${DROPS}];   // how tall for its width, how far it has come apart from the stream, which light, mirrored or not
uniform vec4 ball[${BALLS}];   // small round ones: x, y, radius, speed
uniform vec4 wave[${WAVES}];   // x, y, age, strength
vec3 see(vec2 q){return texture2D(photo,(clamp(q,box.xy+3.,box.xy+box.zw-3.)-box.xy)/vec2(300.,730.)).rgb;}

// the light inside the photo's own water: down the stream, or across one of four drops
vec3 rope(float u,float v){v=abs(mod(v,376.)-188.);return texture2D(photo,vec2(280.+u*14.5,6.+v)/vec2(300.,730.)).rgb;}
vec3 disc(vec2 n,float k){return texture2D(photo,vec2(280.+n.x*14.5,220.+36.*k+n.y*14.5)/vec2(300.,730.)).rgb;}
// light through and off clear water; n is the way the surface faces, r its size
vec3 water(vec2 q,vec2 n,float r,vec3 inside){
  float d=min(dot(n,n),1.);
  vec3 bent=see(q-n*r*(1.9+3.4*d));
  vec3 light=mix(inside,smoothstep(.08,.92,inside),.6);
  vec3 c=light*mix(vec3(.95),bent,.36)*1.22+.03;
  vec2 l=n-vec2(-.34,-.5);
  return c+vec3(1.,.99,.97)*(.6*exp(-dot(l,l)*60.)+.18*smoothstep(.5,.8,dot(n,vec2(.3,.95)))*(1.-smoothstep(.8,.95,sqrt(d))));
}
// half the width of the water at height y; mid is where its middle is
float width(float y,float back,out float mid,out float big,out vec2 kind){
  float fall=max(y-${TOP}.,0.),v=sqrt(${V0 * V0}.+${2 * G}.*fall);
  float thin=${STREAM}.*sqrt(${V0}./v),near=1e4,gap=v*${GAP},apart=0.,ballw=0.,x=${AXIS}.;
  big=thin;kind=vec2(0.,1.);
  for(int i=0;i<${DROPS};i++){
    vec4 o=drop[i];if(o.z<=0.)continue;
    float d=y-(o.y-o.w*back),h=o.z*form[i].x,m=abs(d);
    if(m<near){near=m;apart=form[i].y;x=o.x;kind=form[i].zw;}
    if(m<h){float w=o.z/sqrt(form[i].x)*sqrt(1.-d*d/(h*h));if(w>ballw){ballw=w;}}
  }
  // the stream: a slightly twisted, trembling rope, beading more and more on the way down
  float bead=smoothstep(50.,215.,fall),c=cos(6.2832*min(near/gap,.5));
  float rope=thin*(1.+.2*sin(fall*.115+.5*sin(t*2.3)-.6)*(1.-bead)+(.12+.95*bead*bead)*c*bead);
  mid=mix(${AXIS}.+1.3*sin(fall*.05-t*7.)*min(fall/60.,1.),x,apart);
  big=mix(thin,${STREAM + 3}.,apart);
  return max(mix(rope,ballw,apart),0.);
}
void over(inout vec4 o,vec3 c,float a){o=vec4(mix(o.rgb,c,a),max(o.a,a));}

vec4 falling(float back){
  float mid,big,m,b;vec2 kind,o;
  float w=width(p.y,back,mid,big,kind);
  if(w<.4)return vec4(0.);
  float x=p.x-mid;
  float cover=smoothstep(-.5,.5,(w-abs(x))/px)*smoothstep(${TOP - 4}.,${TOP + 9}.,p.y);
  // nothing shows below the surface of the pool
  cover*=1.-smoothstep(${LAND - 3}.,${LAND + 3}.,p.y);
  if(cover<=0.)return vec4(0.);
  float slope=(width(p.y+1.,back,m,b,o)-width(p.y-1.,back,m,b,o))*.5;
  vec2 n=vec2(x,-w*slope)/max(w,1.);
  float l=length(n);if(l>.995)n*=.995/l;
  float fall=p.y-${TOP}.,free=smoothstep(120.,230.,fall);
  // inside the rope: folds that slide down with the water
  float v=sqrt(${V0 * V0}.+${2 * G}.*max(fall,0.)),age=(v-${V0}.)/${G}.;
  float down=(t-back-age)*${V0}.;                     // the same water keeps the same folds as it falls
  vec3 stream=rope(clamp(x/w,-1.,1.),down),drops=disc(vec2(n.x*kind.y,n.y),kind.x);
  vec2 fold=vec2(sin(down*.09+x*.42),cos(down*.11+x*.35))*.25*(1.-dot(n,n))*(1.-free);
  return vec4(water(p,n+fold,big,mix(stream,drops,free)),cover);
}
void main(){
  // the pool: waves tilt its surface, which bends what is seen in it and catches the light
  vec2 tilt=vec2(sin(p.y*.21-t*4.2+p.x*.05),sin(p.y*.17+p.x*.06-t*5.1)+.6*sin(p.x*.11-p.y*.09+t*3.7))*.05;
  vec2 e=(p-vec2(764.,1229.))/vec2(86.,62.);
  float pool=1.-smoothstep(.5,1.,length(e));
  if(pool>0.)for(int i=0;i<${WAVES};i++){
    vec4 o=wave[i];if(o.w<=0.)continue;
    vec2 d=vec2(p.x-o.x,(p.y-o.y)/.42);
    float r=length(d)+.01,s=r-6.-118.*o.z;
    float h=o.w*sin(s*.36)*exp(-s*s*.0045)*exp(-2.3*o.z)/sqrt(1.+r*.045);
    tilt+=d/r*h;
  }
  // the flowers at its edge nod
  float nodR=1.-smoothstep(.2,1.,length((p-vec2(834.,1248.))/vec2(52.,44.)));
  float nodL=1.-smoothstep(.2,1.,length((p-vec2(664.,1190.))/vec2(40.,48.)));
  vec2 nod=vec2(.25*nodR-.2*nodL,nodR+.8*nodL)*dip;
  // the water clinging to the spout quivers
  float lip=smoothstep(640.,652.,p.y)*(1.-smoothstep(676.,690.,p.y))*(1.-smoothstep(14.,30.,abs(p.x-${AXIS}.)));
  vec2 quiver=vec2(sin(t*11.+p.y*.3),sin(t*8.+p.x*.35))*lip*.9;
  vec3 c=see(p-nod+quiver+tilt*vec2(15.,11.)*pool);
  float glint=max(-tilt.y,0.)+.35*max(-tilt.x,0.);
  c+=pool*(vec3(.8,.84,.95)*(.5*glint*glint*3.+.75*smoothstep(.42,.75,glint))-.16*max(tilt.y,0.));
  float lane=(1.-smoothstep(28.,38.,abs(p.x-${AXIS}.)))*smoothstep(${TOP - 8}.,${TOP + 4}.,p.y)*(1.-smoothstep(1262.,1284.,p.y));
  float shown=max(max(lane,lip),max(pool,max(nodL,nodR)));
  // a drop moves while the shutter is open: a few moments added together
  vec4 sum=vec4(0.);
  if(abs(p.x-${AXIS}.)<36.&&p.y<${LAND + 4}.&&p.y>${TOP - 5}.)
    for(int i=0;i<4;i++){if(float(i)>=parts)break;vec4 f=falling((float(i)/parts)*.0055);sum+=vec4(f.rgb*f.a,f.a);}
  if(sum.a>0.){c=mix(c,sum.rgb/sum.a,sum.a/parts);shown=max(shown,sum.a/parts);}
  if(abs(p.x-${AXIS}.)<95.&&p.y>${TOP}.)for(int i=0;i<${BALLS};i++){
    vec4 o=ball[i];if(o.z<=0.)continue;
    vec2 d=p-o.xy;float tall=1.+min(abs(o.w)*.0045/o.z,1.2);d.y/=tall;
    float r=length(d);if(r>o.z+px)continue;
    float a=smoothstep(-.5,.5,(o.z-r)/px)/sqrt(tall);
    c=mix(c,water(p,d/max(o.z,r),o.z*1.5,disc(d/max(o.z,r),mod(float(i),4.))),a);shown=max(shown,a);
  }
  gl_FragColor=vec4(clamp(c,0.,1.)*shown,shown);
}`;

export function makeWater(sheet) {
  const canvas = document.createElement('canvas');
  const gl = canvas.getContext('webgl', { premultipliedAlpha: true, antialias: false, depth: false });
  if (!gl) return null;
  const program = gl.createProgram();
  for (const [type, source] of [[gl.VERTEX_SHADER, VERT], [gl.FRAGMENT_SHADER, FRAG]]) {
    const s = gl.createShader(type);
    gl.shaderSource(s, source); gl.compileShader(s); gl.attachShader(program, s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS) && !gl.isContextLost()) console.warn(gl.getShaderInfoLog(s));
  }
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return null;
  gl.useProgram(program);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
  const a = gl.getAttribLocation(program, 'a');
  gl.enableVertexAttribArray(a); gl.vertexAttribPointer(a, 2, gl.FLOAT, false, 0, 0);
  gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, sheet);
  for (const k of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, k, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
  const at = {};
  for (const n of ['box', 't', 'px', 'parts', 'dip', 'drop', 'form', 'ball', 'wave']) at[n] = gl.getUniformLocation(program, n);
  gl.uniform4f(at.box, BOX.x, BOX.y, BOX.w, BOX.h);
  return { gl, canvas, at, drop: new Float32Array(DROPS * 4), form: new Float32Array(DROPS * 4), ball: new Float32Array(BALLS * 4), wave: new Float32Array(WAVES * 4) };
}

const leaves = n => (n + 0.42 * (rnd(n, 1) - 0.5)) * GAP;             // uneven timing
const size = n => mix(11.2, 15.6, rnd(n, 2) ** 1.4);                  // uneven sizes
const landsAt = n => AXIS - 2 + 15 * (rnd(n, 3) - 0.5);
const heavy = n => rnd(n, 4) > 0.8;
function mix(a, b, u) { return a + (b - a) * u; }
const step = (a, b, x) => { const u = min(1, max(0, (x - a) / (b - a))); return u * u * (3 - 2 * u); };

export function paintWater({ g, dpr, art, t, photo, quality }) {
  if (!art || art.gl.isContextLost()) return;
  const { gl, canvas, at, drop, form, ball, wave } = art;
  const [ox, oy] = photo(0, 0), k = (photo(1, 0)[0] - ox) / 1500;
  const w = Math.round(BOX.w * k * dpr), h = Math.round(BOX.h * k * dpr);
  if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; gl.viewport(0, 0, w, h); }
  drop.fill(0); form.fill(0); ball.fill(0); wave.fill(0);
  let d = 0, b = 0, v = 0, dip = 0;
  // where the stream breaks up wanders a little
  const breaks = 846 + 16 * sin(t * 1.9) + 11 * sin(t * 4.7 + 1);
  const addBall = (x, y, r, speed) => { if (b < BALLS) ball.set([x, y, r, speed], 4 * b++); };
  for (let n = floor(t / GAP) + 1; n * GAP > t - FALL - 1.3; n--) {
    const age = t - leaves(n), after = age - FALL, big = heavy(n);
    if (age < -GAP) continue;
    if (after < 0.03 && d < DROPS) {
      const speed = V0 + G * age, y = TOP + V0 * age + G * age * age / 2, down = max(0, (y - TOP) / (LAND - TOP));
      const x = mix(AXIS, landsAt(n), down ** 1.3), free = step(breaks - 45, breaks + 45, y);
      const since = max(0, y - breaks) / speed;                       // a drop swings between tall and flat, then settles
      form.set([1 + 0.34 * exp(-4 * since) * cos(since * 30 + 0.4) + 0.05 * sin(age * 34 + n), free, floor(rnd(n, 9) * 4), rnd(n, 10) < 0.5 ? -1 : 1], 4 * d);
      drop.set([x, y, size(n) * (big ? 1.12 : 1), speed], 4 * d++);
      // a bead left behind where the stream pinched
      if (free > 0.9 && y < LAND && rnd(n, 5) < 0.6) addBall(x + 5 * (rnd(n, 6) - 0.5), y - speed * GAP * mix(0.42, 0.56, rnd(n, 7)), mix(2.4, 5, rnd(n, 8)) * step(0.9, 1, free), speed);
    }
    if (after < 0) continue;
    if (big) dip += 2.4 * exp(-3.2 * after) * sin(9 * after);
    if (v < WAVES && after < 1.3) wave.set([landsAt(n), LAND, after, (big ? 1.05 : 0.6) * step(0, 0.06, after)], 4 * v++);
    if (after < 0.7) for (let i = 0; i < (big ? 6 : 2); i++) {        // splashes
      const r = q => rnd(n * 7 + i, q), up = mix(110, big ? 310 : 200, r(11)), y = LAND - up * after + G * after * after / 2;
      if (y < LAND) addBall(landsAt(n) + (r(12) - 0.5) * (big ? 190 : 120) * after, y, mix(1.3, big ? 3.6 : 2.6, r(13)), up - G * after);
    }
  }
  gl.uniform1f(at.t, t % 900); gl.uniform1f(at.px, 1 / (k * dpr)); gl.uniform1f(at.dip, dip); gl.uniform1f(at.parts, quality < 1 ? 2 : 4);
  gl.uniform4fv(at.drop, drop); gl.uniform4fv(at.form, form); gl.uniform4fv(at.ball, ball); gl.uniform4fv(at.wave, wave);
  gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
  g.globalAlpha = 1;
  g.setTransform(1, 0, 0, 1, 0, 0);
  g.drawImage(canvas, (ox + BOX.x * k) * dpr, (oy + BOX.y * k) * dpr, BOX.w * k * dpr, BOX.h * k * dpr);
}
