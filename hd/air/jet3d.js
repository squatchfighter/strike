'use strict';




const JMESH=(()=>{
const SUN=[-0.76936468,0.22628373,0.59738904],E=Math.PI/6,K=6.05,MID=2,SPAN=9.6,LIT=1.7,SKYL=0.52,D2=Math.PI/180;
const VS=`#version 300 es
  layout(location=0) in vec3 p; layout(location=1) in vec2 k; layout(location=2) in vec3 n; layout(location=3) in vec2 uv; uniform vec4 P[156]; uniform mat3 B[8]; uniform mat3 R; uniform float wide; uniform vec3 pet; uniform mat4 C, D; uniform float s; out vec3 N; out vec2 T; out vec3 Q; out vec3 L; flat out float M;
  void main() { int i = int(k.x + 0.5); vec4 a = P[i * 3], b = P[i * 3 + 1], c = P[i * 3 + 2]; vec4 v = vec4(p * s, 1.0); L = v.xyz; vec3 m = n; M = k.y;
    if (M > 3.5) { float g = pow(clamp((pet.x - v.x) / pet.y, 0.0, 1.0), 1.25), f = (0.605 - (0.605 - mix(pet.z, 0.58, wide)) * g) / (0.605 - (0.605 - pet.z) * g); v.yz = vec2(v.y * f, (v.z - 2.08) * f + 2.08); }      // (the petals opened by the afterburner)
    if (i < 8) m = B[i] * n; vec3 w = R * vec3(dot(a, v), dot(b, v) , dot(c, v)) - R * vec3(0.0, 0.0, ${MID.toFixed(1)}); N = R * vec3(dot(a.xyz, m), dot(b.xyz, m), dot(c.xyz, m)); T = uv; vec4 q = D * vec4(w + normalize(N) * 0.03, 1.0); Q = q.xyz * 0.5 + 0.5; gl_Position = C * vec4(w, 1.0); }`;
const FS=`#version 300 es
  precision highp float; precision highp sampler2DShadow; in vec3 N; in vec2 T; in vec3 Q; in vec3 L; flat in float M; uniform float cut; uniform sampler2D skin; uniform sampler2DShadow sh; uniform float sky, pit; uniform vec3 S, V, U, pane, deep; out vec4 o; const vec3 SKY = vec3(0.92, 1.0, 1.1), LOW = vec3(0.15, 0.165, 0.18);
  void main() { if (cut != 0.0 && -L.y * cut > 1.35 && L.x < 1.4 && L.x > -4.23 && L.z > 2.03 && (L.z < 2.42 || L.x > -3.4)) { o = vec4(0.0); return; }      // (cut: one wing a hole, everything else as it is, her depth too: for what is drawn behind her but over that wing)
    vec3 n = normalize(N), c = texture(skin, T, -0.9).rgb; if (pit > 0.0 && L.x > -0.6 && L.x < 4.24 && abs(L.y) < 1.28 && L.z > 2.3 && L.z < 3.9 && c.g - c.r < 0.027) c *= min(1.0, mix(0.8, 0.44, pit) / max(max(c.r, c.g), max(c.b, 0.01)));      // (pit: the white paint inside her upper doors and round the lift fan, down to a light grey as she climbs)
    if (M > 0.5 && M < 1.5 && L.x > 3.9 && L.z > 1.8) c *= mix(0.55, 1.75, smoothstep(0.12, 0.28, dot(c, vec3(0.3333)))) * vec3(1.06, 1.0, 0.86);      // (the cockpit: him in the light, what is round him dark, as in her pictures; behind the glass he was gone, 31 Dec 2026)
    vec3 c0 = c; if (M > 1.5 && M < 2.5) { float v = clamp(-dot(n, V), 0.0, 1.0), k = clamp(sky / 0.52, 0.0, 1.0), f = 0.07 + 0.12 * (1.0 - k) + 0.55 * pow(1.0 - v, 3.0); vec3 g = pane * mix(0.4, 1.0, k) * (0.55 + 0.6 * clamp(n.z, 0.0, 1.0)) * f + deep * mix(0.25, 1.0, k) + pow(clamp(dot(n, normalize(S - V)), 0.0, 1.0), 40.0) * vec3(0.34, 0.31, 0.25); o = vec4(pow(g, vec3(0.85)), 1.0 - 0.8 * (1.0 - f)); return; }
    float l = dot(n, S), e = 1.0 / float(textureSize(sh, 0).x), d = 0.0; if (M < 0.5) { vec3 h = normalize(S - V); float a = clamp(dot(n, h), 0.0, 1.0), v = 1.0 - clamp(-dot(n, V), 0.0, 1.0), g = clamp((l + 0.10) / 0.55, 0.0, 1.0); g = g * g * (3.0 - 2.0 * g);      // (her coating: jet_real.shade)
      c = c * (0.79 + 0.32 * g) + (pow(a, 9.0) * 0.08 + pow(a, 60.0) * 0.08 + v * v * v * v * 0.1 * clamp(n.z + 0.4, 0.0, 1.0)) * vec3(1.0, 0.985, 0.95); }
    c = pow(clamp(c * (0.62 + 0.75 * clamp(l, 0.0, 1.0) + 0.18 * clamp(-dot(n, V), 0.0, 1.0)), 0.0, 1.0), vec3(0.85));
    for (int i = 0; i < 4; i++) d += texture(sh, Q + vec3((float(i & 1) - 0.5) * e, (float(i >> 1) - 0.5) * e, -1.23 * e)); d = 1.0 - d / 4.0; d = max(d, 1.0 - smoothstep(0.0, 0.14, l)); if (M > 0.5 && M < 1.5) { d = 0.35; c *= mix(0.7, 1.0, clamp(sky / 0.52, 0.0, 1.0)); } c *= 1.0 - 0.42 * d; c += c0 * (1.0 - 0.75 * c0) * SKY * sky * d * (0.35 + 0.65 * clamp(n.z * 0.6 + 0.4, 0.0, 1.0)) + c0 * (1.0 - 0.95 * c0) * LOW * smoothstep(0.35, 0.85, -dot(n, U)) * (1.0 - smoothstep(-0.02, 0.1, l)); o = vec4(min(c, 1.0), 1.0); }      // (sky: the blue light from above, where the sun is not: 2026-12-26, the Coordinator: "so that she never turns into a black shape"; LOW: from below, off the ground and the sea, on her own underside alone (U: her up) and only while the sun is not on it; everything else is as in the film Michael called epic: the belly in a left turn was "dark and brown")`;
const FD=`#version 300 es
  precision mediump float; void main() {}`,FB=`#version 300 es
  precision mediump float; out vec4 o; void main() { o = vec4(0.0, 0.0, 0.0, 1.0); }`;

const VQ=`#version 300 es
  out vec2 T; void main() { vec2 p = vec2(float((gl_VertexID & 1) << 2) - 1.0, float((gl_VertexID & 2) << 1) - 1.0); T = p * 0.5 + 0.5; gl_Position = vec4(p, 0.0, 1.0); }`,FQ=`#version 300 es
  precision mediump float; in vec2 T; uniform sampler2D t; uniform float soft; out vec4 o; void main() { vec4 c = texture(t, T); o = soft > 0.5 ? c : c.a >= 0.5 ? vec4(c.rgb / c.a, 1.0) : vec4(0.0); }`;
const dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],unit=(a)=>{const l=Math.hypot(...a);return a.map((v)=>v/l);};

function turn(h,b,p){const c=Math.cos(h),s=Math.sin(h),B=-b,cb=Math.cos(B),sb=Math.sin(B),cp=Math.cos(p),sp=Math.sin(p),f=(v)=>{const x=v[0]*cp+v[2]*sp,z0=-v[0]*sp+v[2]*cp,y=v[1]*cb+z0*sb,z=-v[1]*sb+z0*cb;return[c*x+s*y,-s*x+c*y,z];};return[...f([1,0,0]),...f([0,1,0]),...f([0,0,1])];}
function hinge(at,ax,a){const c=Math.cos(a),s=Math.sin(a),[x,y,z]=ax,t=1-c,r=[t*x*x+c,t*x*y+s*z,t*x*z-s*y,t*x*y-s*z,t*y*y+c,t*y*z+s*x,t*x*z+s*y,t*y*z-s*x,t*z*z+c];return[r[0],r[1],r[2],0,r[3],r[4],r[5],0,r[6],r[7],r[8],0,...[0,1,2].map((i)=>at[i]-r[i]*at[0]-r[3+i]*at[1]-r[6+i]*at[2]),1];}


const NOZ=/^noz\d$/,NOZY=12.5*Math.PI/180,NOZZ=2.08;
const DOOR=new Set(['fan','aux','aft','roll','bay','gear']);
function middles(bytes,n,H){const D=new DataView(bytes,4+n),L=H.parts.map(()=>[1e9,1e9,1e9,-1e9,-1e9,-1e9]);for(let i=0;i<H.vertices;i++){const o=i*H.stride,b=L[D.getUint8(o+6)];for(let c=0;c<3;c++){const q=D.getInt16(o+2*c,true)*H.scale;b[c]=Math.min(b[c],q);b[3+c]=Math.max(b[3+c],q);}}return L.map((b)=>[0,1,2].map((c)=>(b[c]+b[3+c])/2));}
const view=(x,y,z,sx,sy,sz)=>[x[0]*sx,y[0]*sy,z[0]*sz,0,x[1]*sx,y[1]*sy,z[1]*sz,0,x[2]*sx,y[2]*sy,z[2]*sz,0,0,0,0,1];
const X=[1,0,0],SX=unit(cross([0,0,1],SUN)),SY=cross(SUN,SX),DM=view(SX,SY,SUN.map((v)=>-v),1/SPAN,1/SPAN,1/SPAN),I4=[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1];
function make(gl,bytes,skin,SH=1024){
if(!gl||!gl.createVertexArray)return null;const n=new DataView(bytes).getUint32(0,true),H=JSON.parse(new TextDecoder().decode(new Uint8Array(bytes,4,n))),prog=(v,f)=>{const p=gl.createProgram();for(const[t,s]of[[gl.VERTEX_SHADER,v],[gl.FRAGMENT_SHADER,f]]){const q=gl.createShader(t);gl.shaderSource(q,s);gl.compileShader(q);if(!gl.getShaderParameter(q,gl.COMPILE_STATUS))throw new Error(gl.getShaderInfoLog(q));gl.attachShader(p,q);}gl.linkProgram(p);if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw new Error(gl.getProgramInfoLog(p));return p;};
const A=prog(VS,FS),Z=prog(VS,FD),G=prog(VS,FB),Y=prog(VQ,FQ),uy=gl.getUniformLocation(Y,'t'),ys=gl.getUniformLocation(Y,'soft'),ve=gl.createVertexArray(),u=(p)=>{const o={};for(const k of['P','B','R','C','D','s','skin','sh','S','V','wide','sky','pet','cut','pit','U','pane','deep'])o[k]=gl.getUniformLocation(p,k);return o;},ua=u(A),uz=u(Z),ug=u(G),va=gl.createVertexArray(),vb=gl.createBuffer(),ib=gl.createBuffer(),nb=H.vertices*H.stride;
gl.bindVertexArray(va);gl.bindBuffer(gl.ARRAY_BUFFER,vb);gl.bufferData(gl.ARRAY_BUFFER,new Uint8Array(bytes,4+n,nb),gl.STATIC_DRAW);gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,ib);gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,new Uint8Array(bytes,4+n+nb,H.indices*H.wide),gl.STATIC_DRAW);
[[3,gl.SHORT,false,0],[2,gl.UNSIGNED_BYTE,false,6],[3,gl.BYTE,true,8],[2,gl.UNSIGNED_SHORT,true,12]].forEach((q,i)=>{gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,q[0],q[1],q[2],H.stride,q[3]);});gl.bindVertexArray(null);
const tex=(f)=>{const t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);f();return t;},par=(a,b)=>{gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,a);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,b);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);};
const sk=tex(()=>{gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,skin);gl.generateMipmap(gl.TEXTURE_2D);par(gl.LINEAR_MIPMAP_LINEAR,gl.LINEAR);}),sm=tex(()=>{gl.texStorage2D(gl.TEXTURE_2D,1,gl.DEPTH_COMPONENT16,SH,SH);par(gl.LINEAR,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_COMPARE_MODE,gl.COMPARE_REF_TO_TEXTURE);});
const fs=gl.createFramebuffer();gl.bindFramebuffer(gl.FRAMEBUFFER,fs);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.TEXTURE_2D,sm,0);const OUT=new Map(),WORK=new Map();

function target(w,h){
const key=w+'x'+h;let T=WORK.get(key);if(T)return T;if(WORK.size>1)workFree();const rb=(f)=>{const r=gl.createRenderbuffer();gl.bindRenderbuffer(gl.RENDERBUFFER,r);gl.renderbufferStorageMultisample(gl.RENDERBUFFER,4,f,w,h);return r;};
WORK.set(key,T={w,h,c:rb(gl.RGBA8),d:rb(gl.DEPTH_COMPONENT16),mid:tex(()=>{gl.texStorage2D(gl.TEXTURE_2D,1,gl.RGBA8,w,h);par(gl.LINEAR,gl.LINEAR);}),fm:gl.createFramebuffer(),fi:gl.createFramebuffer()});
gl.bindFramebuffer(gl.FRAMEBUFFER,T.fm);gl.framebufferRenderbuffer(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.RENDERBUFFER,T.c);gl.framebufferRenderbuffer(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.RENDERBUFFER,T.d);gl.bindFramebuffer(gl.FRAMEBUFFER,T.fi);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,T.mid,0);return T;
}
function workFree(){for(const T of WORK.values()){gl.deleteTexture(T.mid);gl.deleteRenderbuffer(T.c);gl.deleteRenderbuffer(T.d);gl.deleteFramebuffer(T.fm);gl.deleteFramebuffer(T.fi);}WORK.clear();}
function finished(slot,w,h,soft){
let o=OUT.get(slot);if(o&&o.w===w&&o.h===h)return o;if(o){gl.deleteTexture(o.tex);gl.deleteFramebuffer(o.fr);}else OUT.set(slot,o={});o.w=w;o.h=h;o.tex=tex(()=>{gl.texStorage2D(gl.TEXTURE_2D,1,gl.RGBA8,w,h);par(soft?gl.LINEAR:gl.NEAREST,soft?gl.LINEAR:gl.NEAREST);});o.fr=gl.createFramebuffer();gl.bindFramebuffer(gl.FRAMEBUFFER,o.fr);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,o.tex,0);return o;
}
function drop(slot){for(const e of['j','s','n']){const o=OUT.get(slot+e);if(o){gl.deleteTexture(o.tex);gl.deleteFramebuffer(o.fr);OUT.delete(slot+e);}}}
function free(){workFree();for(const o of OUT.values()){gl.deleteTexture(o.tex);gl.deleteFramebuffer(o.fr);}OUT.clear();gl.deleteTexture(sk);gl.deleteTexture(sm);gl.deleteFramebuffer(fs);gl.deleteBuffer(vb);gl.deleteBuffer(ib);gl.deleteVertexArray(va);gl.deleteVertexArray(ve);for(const p of[A,Z,G,Y])gl.deleteProgram(p);}
const MIDS=middles(bytes,n,H),PM=new Float32Array(H.parts.length*12),BM=new Float32Array(72),solid=H.solid,CON=[];


const POSED=new Float64Array(24),NOW=new Float64Array(24);POSED[0]=NaN;
function posed(o){
const f=o.surf||{},n=o.noz||0;let i=0;for(const x of[n,n>0.02?o.spin||0:0,o.gear||0,o.bay||0,o.lid||0,o.pilot===undefined?1:o.pilot,o.out?1:0,n>0.02?o.nozY||0:0])NOW[i++]=x;for(const k in f)if(i<24)NOW[i++]=f[k];while(i<24)NOW[i++]=0;
let same=!o.load;for(let j=0;j<24;j++){if(!(NOW[j]===POSED[j]))same=false;POSED[j]=NOW[j];}if(o.load)POSED[0]=NaN;return same;
}
function pose(o){
if(posed(o))return;const d=drive(o);
H.parts.forEach((p,i)=>{
let m=I4;if(p.show&&!(d.raw[p.show[0]]>p.show[1])||(p.load!==undefined&&o.load&&!o.load[p.load])||(o.out&&(p.n==='glass'||p.n==='pilot')))m=NIL;else if(p.table){const x=Math.max(0,Math.min(1,d[p.by]))*(p.table.length-1),a=p.table[Math.floor(x)],b=p.table[Math.ceil(x)],f=x-Math.floor(x),q=a.map((v,j)=>v+(b[j]-v)*f);m=[q[0],q[1],q[2],0,q[3],q[4],q[5],0,q[6],q[7],q[8],0,q[9],q[10],q[11],1];const y=NOZ.test(p.n)&&o.nozY?Math.max(-NOZY,Math.min(NOZY,o.nozY))*Math.min(1,4*d[p.by]):0;if(y){const c=Math.cos(y),z=Math.sin(y);for(let e=0;e<16;e+=4){const v=m[e+1],u=m[e+2]-(e===12?NOZZ:0);m[e+1]=v*c-u*z;m[e+2]=v*z+u*c+(e===12?NOZZ:0);}}}else if(p.axis){const a=((d[p.by]||0)*p.k+p.off)*D2;if(a)m=hinge(p.at,p.axis,a);}
if(DOOR.has(p.by)&&!p.off&&!d[p.by]&&m!==NIL){const g=MIDS[i],k=1.03;m=[...m];for(let r=0;r<3;r++){for(let c=0;c<3;c++)m[c*4+r]*=k;m[12+r]=0;for(let c=0;c<3;c++)m[12+r]+=(c===r?g[c]:0)-m[c*4+r]*g[c];}}
for(let r=0;r<3;r++)for(let c=0;c<4;c++)PM[i*12+r*4+c]=m[c*4+r];
if(i<8){const lit=p.by&&/^[ahr][LR]$/.test(p.by),b=lit&&d[p.by]?hinge([0,0,0],p.axis,d[p.by]*p.k*(LIT-1)*D2):I4;BM.set([b[0],b[1],b[2],b[4],b[5],b[6],b[8],b[9],b[10]],i*9);}});
}
const state=()=>{gl.disable(gl.BLEND);gl.disable(gl.SCISSOR_TEST);gl.disable(gl.STENCIL_TEST);gl.enable(gl.DEPTH_TEST);gl.depthFunc(gl.LEQUAL);gl.depthMask(true);gl.colorMask(true,true,true,true);gl.disable(gl.CULL_FACE);gl.bindVertexArray(va);},ty=H.wide===2?gl.UNSIGNED_SHORT:gl.UNSIGNED_INT;
const set=(l,c,R)=>{gl.uniform4fv(l.P,PM);gl.uniform1f(l.wide,WIDE);gl.uniform3fv(l.pet,H.petals||[0,1,0.4]);if(l.B)gl.uniformMatrix3fv(l.B,false,BM);gl.uniformMatrix3fv(l.R,false,R);gl.uniformMatrix4fv(l.C,false,c);if(l.D)gl.uniformMatrix4fv(l.D,false,DM);gl.uniform1f(l.s,H.scale);};
let WIDE=0;const give=(t,slot,soft,k=1)=>{const o=finished(slot,t.w/k,t.h/k,soft);gl.bindFramebuffer(gl.READ_FRAMEBUFFER,t.fm);gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER,t.fi);gl.blitFramebuffer(0,0,t.w,t.h,0,0,t.w,t.h,gl.COLOR_BUFFER_BIT,gl.NEAREST);
gl.bindFramebuffer(gl.FRAMEBUFFER,o.fr);gl.viewport(0,0,o.w,o.h);gl.disable(gl.DEPTH_TEST);gl.useProgram(Y);gl.bindVertexArray(ve);gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,t.mid);gl.uniform1i(uy,0);gl.uniform1f(ys,soft?1:0);gl.drawArrays(gl.TRIANGLES,0,3);gl.bindVertexArray(null);return o;};

function shadow(o){const t=target(o.w,o.h),q=K*o.z,sx=SUN[0]/SUN[2],sy=SUN[1]/SUN[2];WIDE=o.wide||0;pose(o);state();gl.bindFramebuffer(gl.FRAMEBUFFER,t.fm);gl.viewport(0,0,o.w,o.h);gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);gl.useProgram(G);set(ug,view([1,0,-sx],[0,1,-sy],[0,0,1],2*q/o.w,q/o.h,0.05),turn(o.head||0,o.bank||0,o.pitch||0));gl.drawElements(gl.TRIANGLES,H.indices,ty,0);return give(t,(o.slot||0)+'s',true);}


function draw(o){
const k=o.z<1.5?2:1,t=target(o.w*k,o.h*k),R=turn(o.head||0,o.bank||0,o.pitch||0),q=K*o.z,el=o.el===undefined?E:o.el,up=[0,Math.sin(el),Math.cos(el)],eye=[0,Math.cos(el),-Math.sin(el)],C=view(X,up,eye,2*q/o.w,2*q/o.h,1/12);WIDE=o.wide||0;pose(o);state();
gl.bindFramebuffer(gl.FRAMEBUFFER,fs);gl.viewport(0,0,SH,SH);gl.clear(gl.DEPTH_BUFFER_BIT);gl.useProgram(Z);set(uz,DM,R);gl.drawElements(gl.TRIANGLES,solid,ty,0);
gl.bindFramebuffer(gl.FRAMEBUFFER,t.fm);gl.viewport(0,0,t.w,t.h);gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);gl.useProgram(A);set(ua,C,R);gl.uniform3fv(ua.S,SUN);gl.uniform3fv(ua.V,eye);gl.uniform3f(ua.U,R[6],R[7],R[8]);gl.uniform3fv(ua.pane,H.pane||[0.56,0.54,0.5]);gl.uniform3fv(ua.deep,H.deep||[0.05,0.04,0.025]);
gl.uniform1f(ua.cut,o.cut||0);gl.uniform1f(ua.pit,o.pit||0);gl.uniform1f(ua.sky,o.sky===undefined?SKYL:o.sky);gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,sk);gl.uniform1i(ua.skin,0);gl.activeTexture(gl.TEXTURE1);gl.bindTexture(gl.TEXTURE_2D,sm);gl.uniform1i(ua.sh,1);gl.drawElements(gl.TRIANGLES,solid,ty,0);
if(solid<H.indices){gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);gl.drawElements(gl.TRIANGLES,H.indices-solid,ty,solid*H.wide);gl.disable(gl.BLEND);}
return give(t,(o.slot||0)+(o.cut?'n':'j'),false,k);
}
const bytes3=()=>{let b=H.vertices*H.stride+H.indices*H.wide+H.skin[0]*H.skin[1]*4*(skin.width/H.skin[0])**2*1.33+SH*SH*2;for(const T of WORK.values())b+=T.w*T.h*36;for(const o of OUT.values())b+=o.w*o.h*4;return b;};
return{draw,shadow,drop,free,workFree,bytes:bytes3,head:H,read:(t)=>{gl.bindFramebuffer(gl.FRAMEBUFFER,t.fr);const b=new Uint8Array(t.w*t.h*4);gl.readPixels(0,0,t.w,t.h,gl.RGBA,gl.UNSIGNED_BYTE,b);return b;}};
}

const NIL=[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1],ease=(u)=>u*u*(3-2*u),part=(v,a,b)=>Math.max(0,Math.min(1,(v-a)/(b-a)));
function drive(o){const n=o.noz||0,f=o.surf||{},d={fan:ease(part(n,0,0.27)),roll:ease(part(n,0.10,0.30)),aux:ease(part(n,0.16,0.40)),aft:ease(part(n,0.26,0.53)),swing:part(n,0.83,1),gear:ease(o.gear||0),bay:ease(o.bay||0),lid:ease(o.lid||0),spin:(o.spin||0)/D2};for(const k in f)d[k]=f[k]/D2;d.raw={gear:o.gear||0,bay:d.bay,pilot:o.pilot===undefined?1:o.pilot};return d;}

const surfaces=(c)=>({aL:(22*c.roll+5*c.pull)*D2,aR:(-22*c.roll+5*c.pull)*D2,hL:(8*c.roll-13*c.pull)*D2,hR:(-8*c.roll-13*c.pull)*D2,rL:-16*c.yaw*D2,rR:-16*c.yaw*D2});
return{make,turn,surfaces};
})();



const JLIVE={on:typeof location!=='undefined'&&!/[?&]jet3d=0/.test(location.search),J:null,gen:-1,state:0,bytes:null,skin:null,bad:0,drawn:0,n:0,ms:0,half:9.0,low:7.4,shade:13,keep:20,sky:[0.52,0.06],last:-1e9,only:typeof location!=='undefined'&&/[?&]jet3d=all/.test(location.search),fails:0,mix:0.4,wait:2.5,lean:{k:1.9,max:15,lo:-6,hi:9,g:6,o:4.2},nozY:12.5*Math.PI/180};
const jliveOn=()=>JLIVE.on&&JET.on&&GLR.on&&GLR.active&&!!GLR.outside&&!!(GLR.gl&&GLR.gl.createVertexArray);

const jliveOnly=()=>JLIVE.only&&JLIVE.fails<2&&jliveOn();
function jliveLoad(){
if(JLIVE.state||time<JLIVE.bad||typeof HD_FILES==='undefined'||!HD_FILES.f35_mesh||hdState!=='ready'||!/^https?:/.test(location.protocol))return;JLIVE.state=1;const url=(n)=>new URL('hd/'+HD_FILES[n]+'?v='+BUILD,location.href).href,fail=()=>{JLIVE.fails++;JLIVE.state=0;JLIVE.bad=time+20;};
const im=new Image();im.src=url(PHONE?'f35_skin_p':'f35_skin');
Promise.all([fetch(url('f35_mesh')).then((r)=>{if(!r.ok)throw new Error('http '+r.status);return r.arrayBuffer();}),im.decode()]).then(([b])=>{JLIVE.bytes=b;JLIVE.skin=im;JLIVE.state=2;}).catch(fail);
}


const jliveSky=(n,bank,alt=99)=>{const up=Math.max(0,1-Math.abs(bank)/0.7),k=Math.max(n*n*(3-2*n),1-Math.min(1,alt/25))*up*up*(3-2*up);return JLIVE.sky[0]+(JLIVE.sky[1]-JLIVE.sky[0])*k;};


function jliveLean(v,S,J,dt){
const L=JLIVE.lean,D=Math.PI/180,h=helis[v.by],Q=S.ln||(S.ln={vx:h?h.vx:0,vy:h?h.vy:0,b:S.bank,bv:0,p:S.pitch,pv:0});if(!h)return;
const w=jetEase(jetClamp((J.noz-0.3)/0.5,0,1))*jetEase(jetClamp(((v.alt||0)-2)/14,0,1))*(1-jetEase(jetClamp(Math.abs(J.nx||0)/0.09,0,1)))*(1-jetEase(jetClamp((Math.abs(J.bank||0)/D-14)/10,0,1)));
if(dt>0){
const a=((h.vx-Q.vx)*Math.cos(v.h)+(h.vy-Q.vy)*Math.sin(v.h))/dt/PX_G,go=(x,xv,to)=>{const n=Math.max(1,Math.ceil(dt/0.02)),d=dt/n;for(let i=0;i<n;i++){xv+=(L.o*L.o*(to-x)-2*L.o*xv)*d;x+=xv*d;}return[x,xv];};
Q.vx=h.vx;Q.vy=h.vy;[Q.b,Q.bv]=go(Q.b,Q.bv,jetClamp((J.bank||0)*L.k,-L.max*D,L.max*D));[Q.p,Q.pv]=go(Q.p,Q.pv,jetClamp(a*L.g,-L.hi,-L.lo)*D);
}
S.bank+=(Q.b-S.bank)*w;S.pitch+=(Q.p-S.pitch)*w;
}

function jliveState(v){
const J=jetJ(v),air=(v.alt||0)>0.5;if(J){if(v.jIn===undefined)v.jIn=air?-99:time-jetShut(v)*JART.out;}else v.jIn=undefined;
const n=!J?jetShut(v):Math.min(J.noz,Math.max(0,time-v.jIn)/JART.out),burn=J?jetBurn(v,J.sp,n):0,S=jliveOf(v),dt=Math.max(0,Math.min(0.1,time-S.t));S.t=time;if(J)v.jEnd={t:time,n};
const fan=jetFan(n);if(fan>0.02)S.spin=(S.spin+dt*34*fan)%(Math.PI*2);if(!JLIVE.only)S.lid=v.jl||0;else{const lid=!J&&!air&&jetLidUp(v)?1:0;S.lid+=Math.max(-dt/1.5,Math.min(dt/1.5,lid-S.lid));}
{const tr=J&&air?J.tr||0:0,a=dt>0?(tr-(S.tr||0))/dt:0;S.tr=tr;const to=Math.max(-1,Math.min(1,-(tr*0.35+a*0.25)))*JLIVE.nozY;S.nozY=(S.nozY||0)+(to-(S.nozY||0))*(1-Math.exp(-dt/0.12));}
const cs=J&&J.cs&&air?J.cs:{roll:0,pull:0,yaw:0};S.J=J;S.n=n;S.burn=burn;
Object.assign(S,{head:v.h,bank:J?J.bank||0:0,pitch:J?-(J.pit||0):0,noz:n,gear:J?J.gear:air?0:1,bay:J?J.bay:0,wide:burn,pilot:J&&!v.ejJ?1:0,out:v.ejJ?1:0,surf:JMESH.surfaces(cs),sky:jliveSky(n,J?J.bank||0:0,v.alt||0),pit:jetEase(Math.max(0,Math.min(1,((v.alt||0)-0.5)/14)))});
if(J&&!v.ejJ&&!JLIVE.only)jliveLean(v,S,J,dt);
if(v.ejJ){
const p=S.pitch,b=Math.asin(Math.cos(p)*Math.sin(S.bank)),q=Math.asin(Math.max(-1,Math.min(1,Math.sin(p)/Math.max(1e-3,Math.cos(b)))));S.head=v.h+Math.atan2(Math.sin(q)*Math.sin(b),Math.cos(q));S.bank=b;S.pitch=q;}
return S;
}
const jliveKey=(S,z)=>[z,S.head*500,S.bank*400,S.pitch*400,S.noz*300,S.gear*60,S.bay*60,S.lid*60,S.wide*30,S.pilot,S.out,S.noz>0.02?S.nozY*300:0,S.noz>0.3?S.spin*20:0,S.surf.aL*200,S.surf.aR*200,S.surf.hL*200,S.surf.hR*200,S.surf.rL*200,S.sky*60,S.pit*20,(S.J&&S.J.vapFar)||0].map(Math.round).join();


const jliveOf=(v)=>v.j3||(v.j3={t:time,spin:0,lid:0});
function jliveSwap(){return!JLIVE.only&&JLIVE.fails<2&&jliveOn();}
const jliveUp=(v)=>!!v&&!!v.j3&&v.j3.mix>=1&&!!v.j3.pic&&v.alt>20&&!(v.by>=0&&players[v.by].landing);
function jliveWant(v){
if(JLIVE.only||v.ejJ||(v.alt||0)>0.5)return 1;const J=jetJ(v),C=v.jc,B=v.by>=0&&players[v.by].brd;
if(J&&J.ph!=='land'&&!B&&!jetCold(v)&&!(v.jl>0.02)&&!(v.jf>0.02)&&!(C&&C.lad<6))return 1;
return JART.t&&JART.b&&JSTAND.every((n)=>IMG[n])&&((jetShut(v)<=0.01&&!(J&&J.noz>0.01))||(jetHas('f35_doors')&&jetHas('f35_nozzle')))?0:v.j3&&v.j3.mix>0?1:0;
}

const jliveSharp=(S)=>{if(PHONE||!(V4.live&&!V4.hold&&(SUP>1||RES>=4)))return true;if(S.askT===undefined||time<S.askT){S.askT=time;S.sharp=false;}return S.sharp||time-S.askT>JLIVE.wait;};
function jliveMix(v){const S=jliveOf(v),w=jliveWant(v),dt=Math.max(0,Math.min(0.1,time-(S.mt===undefined?time:S.mt)));S.mt=time;if(w>0)S.askT=undefined;if(S.mix===undefined)S.mix=w;else if(w<=0?S.mix<1||jliveSharp(S):S.pic)S.mix=Math.max(0,Math.min(1,S.mix+(w>0?dt:-dt)/JLIVE.mix));return S.mix;}
const jliveIn=(S)=>(S.mix===undefined||S.mix>=1?1:jetEase(Math.min(1,S.mix*2))),jliveOut=(S)=>(S.mix===undefined||S.mix>=1?0:1-jetEase(Math.max(0,S.mix*2-1)));
function jliveFrame(){
JLIVE.drawn=0;if(!jliveOn()||!vehicles)return;const L=[];let any=false;
for(const v of[...vehicles,...ejJets()]){if(!v||v.kind!=='f35'||!v.alive||v.gone||v.crash||v.s)continue;any=true;if(!(jliveMix(v)>0)&&!(v.by>=0))continue;/* (somebody sits in her: her live picture is made ready before it is wanted) */const y=v.y-liftAt(v.x,v.y)-(v.alt||0);if(Math.abs(v.x-cam.x)<W/2+60&&Math.abs(y-cam.y)<H/2+60)L.push(v);}
if(any&&(!PHONE||JLIVE.only||jetHold()>0||L.length))jliveLoad();if(L.length)JLIVE.last=time;
if(JLIVE.J&&!L.length&&(time-JLIVE.last>JLIVE.keep||time<JLIVE.last)){const q=JLIVE.J;if(JLIVE.gen===GLR.gen)GLR.outside(()=>q.free());JLIVE.J=null;for(const v of vehicles)if(v&&v.j3)v.j3.pic=null;}
if(!L.length||JLIVE.state!==2)return;const z=RES*SUP,sizes=[2*Math.ceil(JLIVE.half*PX_M*z),2*Math.ceil(JLIVE.low*PX_M*z)],todo=[];
if(JLIVE.gen!==GLR.gen)JLIVE.J=null;
for(const v of L){const S=jliveState(v),k=jliveKey(S,z);if(!JLIVE.J||S.key!==k||!S.pic){S.key=k;todo.push([v,S]);}}
if(!todo.length)return;const t0=performance.now();
const ok=GLR.outside((gl)=>{
if(!JLIVE.J){JLIVE.J=JMESH.make(gl,JLIVE.bytes,JLIVE.skin,PHONE?512:1024);JLIVE.gen=GLR.gen;if(!JLIVE.J){JLIVE.on=false;return false;}for(const v of vehicles)if(v&&v.j3)v.j3.pic=null;}
for(const[v,S]of todo){S.slot='v'+v.id+'_';S.z=z;S.w=sizes[0];S.h=sizes[1];S.pic=JLIVE.J.draw(S);S.sw=2*Math.ceil(JLIVE.shade*PX_M*z/2);if(PHONE&&S.shade&&S.sf===JLIVE.J&&v.alt>20)S.sf=null;else{S.sf=JLIVE.J;S.shade=JLIVE.J.shadow({...S,z:z/2,w:S.sw,h:sizes[1]/2});}/* (on a phone, high up, its shape every other frame: where it lies is worked out in each) */const far=Math.sign((S.J&&S.J.vapFar)||0);S.nearOf=far;S.near=far?JLIVE.J.draw({...S,cut:far}):null;JLIVE.drawn++;
}
});
if(!ok){for(const[,S]of todo)S.pic=null;JLIVE.bad=time+5;if(GLR.stats.outErr)JLIVE.err=GLR.stats.outErr;}JLIVE.n+=JLIVE.drawn;JLIVE.ms=performance.now()-t0;
}
const jlivePic=(v)=>JLIVE.on&&v.j3&&v.j3.pic&&(JLIVE.only||v.j3.mix>0)&&JLIVE.gen===GLR.gen&&JLIVE.J&&jliveOn()?v.j3:null;

function jliveAt(S,[f,r,u]){const c=Math.cos(S.pitch),s=Math.sin(S.pitch);return jetGround3(S.head,S.bank,[f*c+(u-2)*s,r,2-f*s+(u-2)*c]);}


const JFIN=[[2.7,-3.65,-6.0,1.57],[4.36,-5.5,-6.72,2.16]];
function jliveClear(S,q){
const O=jliveAt(S,[0,0,0]),X=[[1,0,0],[0,1,0],[0,0,1]].map((e)=>{const p=jliveAt(S,e);return[p[0]-O[0],p[1]-O[1]];}),dir=[X[1][0]*X[2][1]-X[2][0]*X[1][1],X[2][0]*X[0][1]-X[0][0]*X[2][1],X[0][0]*X[1][1]-X[1][0]*X[0][1]],l=Math.hypot(...dir),[A,B]=JFIN,k=(B[3]-A[3])/(B[0]-A[0]);let c=1;
for(const g of[1,-1]){
const n=(g*dir[1]-k*dir[2])/l;if(Math.abs(n)<1e-3)continue;const t=(A[3]+(q[2]-A[0])*k-g*q[1])/n;if(t<0.3)continue;
const u=q[2]+t*dir[2]/l,f=q[0]+t*dir[0]/l,w=(u-A[0])/(B[0]-A[0]),m=Math.min(u-A[0],B[0]-u,A[1]+(B[1]-A[1])*w-f,f-A[2]-(B[2]-A[2])*w);c=Math.min(c,1-Math.max(0,Math.min(1,m/0.15)));
}
return c;
}
function jliveLights(v,S,hx,gy){
const J=S.J,a=!J||!JLIT.on||!SKY.defer||SKY.dark<=JLIT.from?0:Math.min(1,J.gear*2)*Math.min(1,(SKY.dark-JLIT.from)/0.3)*airLitK(v.x,v.y,false);if(a<=0.02)return;const[k,b]=jetHeld(v,S.bank),L=[];
for(const n in JLAMP){const q=JLAMP[n];if(!((q[5][b]>>>k)&1))continue;const blink=n.startsWith('beacon')?Math.max(0,Math.sin((time*1.1+v.id*0.37)*2*Math.PI)):1;if(blink<0.05)continue;const o=jliveAt(S,q),see=jliveClear(S,q);if(see<0.05)continue;L.push([q[3],hx+o[0],gy+o[1],q[4]*(0.6+0.4*blink),a*blink*see,n]);}
const h=v.alt||0,C=Math.cos(S.head),s=Math.sin(S.head);if(J.gear>0.8)for(let i=0;i<6;i++){const w=11+i*4+h*0.35,u=36+i*(11+h*0.12)+h*1.6;SKY.beams.push(1,hx+C*u,gy+h+s*u/2,w,w/2,(0.2-i*0.02)*a);}
JLIT.at=L;skyLight(jetLampsDraw,L);
}

function jliveFlame(S,hx,gy){
const n=0.6+0.4*S.burn,len=(2.2+3.4*S.burn)*(1+0.06*Math.sin(time*47)),a=jliveAt(S,[-5.8,0,2.08]),b=jliveAt(S,[-5.8-len,0,2.08]);
return{far:Math.sin(S.head)*Math.cos(S.pitch)*0.866-0.5*Math.sin(S.pitch)>0.087,draw:()=>{for(const[w,l,col]of[[5.2,1,'rgba(255,150,70,0.35)'],[3.4,0.8,'rgba(255,196,120,0.6)'],[1.7,0.5,'rgba(255,244,224,0.9)']]){const x=hx+a[0],y=gy+a[1],X=x+(b[0]-a[0])*l,Y=y+(b[1]-a[1])*l,L=Math.hypot(X-x,Y-y)||1,nx=-(Y-y)/L*w/2*n,ny=(X-x)/L*w/2*n;ctx.fillStyle=col;ctx.beginPath();ctx.moveTo(x+nx,y+ny);ctx.lineTo(X,Y);ctx.lineTo(x-nx,y-ny);ctx.closePath();ctx.fill();}}};
}


function jliveShape(S){
if(S.sil&&(S.silK===S.key||Math.abs(time-S.silT)<0.5))return S.sil;let px=null;GLR.outside(()=>{px=JLIVE.J.read(S.pic);});if(!px)return S.sil||null;
const w=Math.round(S.w/S.z),h=Math.round(S.h/S.z),c=document.createElement('canvas'),g=(c.width=w,c.height=h,GLR.ctx2(c)),d=g.createImageData(w,h);for(let y=0;y<h;y++)for(let x=0;x<w;x++)d.data[(y*w+x)*4+3]=px[((S.h-1-Math.floor((y+0.5)*S.z))*S.w+Math.floor((x+0.5)*S.z))*4+3];
g.putImageData(d,0,0);S.silK=S.key;S.silT=time;JLIVE.shapes=(JLIVE.shapes||0)+1;return(S.sil=c);
}

const JTIPS={red:'#d8462f',green:'#4fbe62'};
function jliveTips(S,v,hx,gy){const d=0.55;if(S.z<1.5||S.z>=6)return;const[k,b]=jetHeld(v,S.bank);for(const n in JTIPS){const q=JLAMP[n];if(!((q[5][b]>>>k)&1))continue;if(jliveClear(S,q)<0.5)continue;const o=jliveAt(S,q);ctx.fillStyle=JTIPS[n];ctx.fillRect(hx+o[0]-d*0.7,gy+o[1]-d/2,d*1.4,d);}}
function jliveDraw(v,S,hx,gy){
if(ctx===hideRec){const c=jliveShape(S);if(c)ctx.drawImage(c,0,0,c.width,c.height,hx-c.width/2,gy-1.732*PX_M-c.height/2,c.width,c.height);return;}
const J=S.J,w=S.w/S.z,h=S.h/S.z;if(J&&time-(J.flT||-9)<0.045){const o=jliveAt(S,JMUZ.flash);const f=jliveAt(S,[JMUZ.flash[0]+2,JMUZ.flash[1],JMUZ.flash[2]]);g30Flash(hx+o[0],gy+o[1],Math.atan2(f[1]-o[1],f[0]-o[0]));}
const flame=S.burn>0.03?jliveFlame(S,hx,gy):null;if(flame&&flame.far)flame.draw();if(J)jliveLights(v,S,hx,gy);
ctx.drawImage(GLR.foreign(S.pic),0,0,S.w,S.h,hx-w/2,gy-1.732*PX_M-h/2,w,h);jliveTips(S,v,hx,gy);if(flame&&!flame.far)flame.draw();
}
{const art=jetDrawArt,shade=jetShadowArt,draw0=draw;
jetDrawArt=function(v,hx,gy){
const S=jlivePic(v);if(!S)return art(v,hx,gy);const pic=!!JART.t&&(jetArtFor(v)||jetWaits(v)),o=pic?jliveOut(S):0,i=pic?jliveIn(S):1,a=ctx.globalAlpha;
if(ctx===hideRec)return o>0.5?art(v,hx,gy):jliveDraw(v,S,hx,gy);
if(o<=0&&pic&&S.askT!==undefined&&!S.sharp){const n=JART.n,m=JV4.n,l=JLIT.on;JLIT.on=false;ctx.globalAlpha=a*0.01;try{art(v,hx,gy);}finally{ctx.globalAlpha=a;JLIT.on=l;}S.sharp=JV4.n>m&&JV4.n-m>=JART.n-n;}
const lit=JLIT.on,one=o>0&&i>0,half=S.mix<0.5;
if(o>0){ctx.globalAlpha=a*o;JLIT.on=lit&&(!one||half);try{art(v,hx,gy);}finally{ctx.globalAlpha=a;JLIT.on=lit;}}else{const J=jetJ(v);jetWaitStep(v,J,(v.alt||0)>0.5,J?J.noz:jetShut(v));}
if(i>0){ctx.globalAlpha=a*i;JLIT.on=lit&&!(one&&half);try{jliveDraw(v,S,hx,gy);}finally{ctx.globalAlpha=a;JLIT.on=lit;}}
};
jetShadowArt=function(sg,v,ox,oy){const S=jlivePic(v);if(!S||!S.shade)return jliveOnly()?false:shade(sg,v,ox,oy);if(jliveOut(S)>0.5)return shade(sg,v,ox,oy);const[x,y]=jetShade(v),w=S.sw*2/S.z,h=S.h/S.z;sg.drawImage(GLR.foreign(S.shade),0,0,S.sw,S.h/2,x-ox+2*PX_M*1.29-w/2,y-oy-liftAt(x,y)+2*PX_M*0.19-h/2,w,h);return true;};
draw=function(dt){try{jliveFrame();}catch(e){JLIVE.err=String(e&&e.message||e);JLIVE.on=false;}return draw0(dt);};}


function jliveCost(reps=12){
if(!jliveOn()||!JLIVE.J||JLIVE.gen!==GLR.gen)return null;const z=RES*SUP,w=2*Math.ceil(JLIVE.half*PX_M*z),h=2*Math.ceil(JLIVE.low*PX_M*z),out={},px=new Uint8Array(4);
const ok=GLR.outside((gl)=>{
const done=()=>{gl.bindFramebuffer(gl.FRAMEBUFFER,JLIVE.J.draw({z,w,h,head:0,slot:'cost0_'}).fr);gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,px);};
const run=(jets)=>{done();const t0=performance.now();done();const t1=performance.now();for(let i=0;i<reps;i++)for(let k=0;k<jets;k++){const o={z,w,h,head:i*0.3+k,bank:0.6,noz:k===1?1:0,spin:i,slot:'cost'+k+'_'};JLIVE.J.draw(o);JLIVE.J.shadow({...o,z:z/2,w:2*Math.ceil(JLIVE.shade*PX_M*z/2),h:h/2});}const t2=performance.now();done();const t3=performance.now();return{page:(t2-t1)/reps,all:Math.max(0,(t3-t1)-(t1-t0))/reps};};
out.one=run(1);out.three=run(3);for(let k=0;k<3;k++)JLIVE.J.drop('cost'+k+'_');});
return ok?out:null;
}
function jliveLine(){if(!JLIVE.on)return'';const c=jliveCost();if(!c)return'JET 3D on, nothing to measure ('+(JLIVE.err||'no jet in sight')+')';const f=(q)=>q.all.toFixed(2)+' ms (page '+q.page.toFixed(2)+')';return'JET 3D one jet '+f(c.one)+' · three '+f(c.three)+' · '+(JLIVE.J.bytes()/1048576).toFixed(1)+' MB · x'+RES*SUP;}
