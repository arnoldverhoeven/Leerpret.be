'use strict';
/* Kleine eigen 3D-motor (WebGL2): schaduwen, zachte belichting, mist en lucht. Geen externe bibliotheken nodig. */
const M4 = {
  id: () => new Float32Array([1,0,0,0, 0,1,0,0, 0,0,1,0, 0,0,0,1]),
  mul(a, b) {
    const o = new Float32Array(16);
    for (let c = 0; c < 4; c++) for (let r = 0; r < 4; r++)
      o[c*4+r] = a[r]*b[c*4] + a[4+r]*b[c*4+1] + a[8+r]*b[c*4+2] + a[12+r]*b[c*4+3];
    return o;
  },
  // verplaatsen, draaien (Y, dan X, dan Z), schalen
  trs(x=0, y=0, z=0, rx=0, ry=0, rz=0, sx=1, sy=sx, sz=sx) {
    const a=Math.cos(ry), b=Math.sin(ry), c=Math.cos(rx), d=Math.sin(rx), e=Math.cos(rz), f=Math.sin(rz);
    return new Float32Array([
      (a*e+b*d*f)*sx, c*f*sx, (-b*e+a*d*f)*sx, 0,
      (-a*f+b*d*e)*sy, c*e*sy, (b*f+a*d*e)*sy, 0,
      b*c*sz, -d*sz, a*c*sz, 0,  x, y, z, 1]);
  },
  persp(fov, asp, n, f, shift=0) {
    const t = 1/Math.tan(fov/2), o = new Float32Array(16);
    o[0]=t/asp; o[5]=t; o[9]=-shift; o[10]=(f+n)/(n-f); o[11]=-1; o[14]=2*f*n/(n-f);
    return o;
  },
  ortho(s, n, f) {
    const o = M4.id(); o[0]=1/s; o[5]=1/s; o[10]=-2/(f-n); o[14]=-(f+n)/(f-n); return o;
  },
  look(e, t, up=[0,1,0]) {
    const z = V.norm(V.sub(e,t)); let c = V.cross(up,z); if (Math.hypot(c[0],c[1],c[2])<1e-5) c = V.cross([1,0,0],z); const x = V.norm(c), y = V.cross(z,x);
    return new Float32Array([x[0],y[0],z[0],0, x[1],y[1],z[1],0, x[2],y[2],z[2],0, -V.dot(x,e),-V.dot(y,e),-V.dot(z,e),1]);
  },
  pt(m, p) { const r=[]; for (let i=0;i<4;i++) r[i]=m[i]*p[0]+m[4+i]*p[1]+m[8+i]*p[2]+m[12+i]; return r; }
};
const V = {
  sub:(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]], dot:(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],
  cross:(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],
  norm(a){const l=Math.hypot(...a)||1;return[a[0]/l,a[1]/l,a[2]/l];},
  mix:(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t)
};
const T = M4.trs;
const lin = hex => { const n=parseInt(hex.slice(1),16); return [n>>16&255,n>>8&255,n&255].map(v=>Math.pow(v/255,2.2)); };

/* ---- vormen ---- */
const G = {
  lathe(prof, seg=20) {
    const p=[],n=[],i=[],L=prof.length;
    const segN=k=>{ if(k<0||k>=L-1) return [0,0]; const dr=prof[k+1][0]-prof[k][0], dy=prof[k+1][1]-prof[k][1], l=Math.hypot(dr,dy); return l<1e-6?[0,0]:[dy/l,-dr/l]; };
    for (let k=0;k<L;k++) {
      const a=segN(k-1), b=segN(k); let nr=a[0]+b[0], ny=a[1]+b[1]; const l=Math.hypot(nr,ny)||1; nr/=l; ny/=l;
      for (let s=0;s<=seg;s++){ const t=s/seg*Math.PI*2, c=Math.cos(t), d=Math.sin(t); p.push(prof[k][0]*c,prof[k][1],prof[k][0]*d); n.push(nr*c,ny,nr*d); }
    }
    for (let k=0;k<L-1;k++) for (let s=0;s<seg;s++){ const a=k*(seg+1)+s,b=a+seg+1; i.push(a,b,a+1,a+1,b,b+1); }
    return {p,n,i};
  },
  sphere(seg=20, ring=12){ const pr=[]; for(let k=0;k<=ring;k++){const t=-Math.PI/2+Math.PI*k/ring; pr.push([Math.max(Math.cos(t),0),Math.sin(t)]);} const g=G.lathe(pr,seg); g.n=g.p.slice(); return g; },
  capsule(r, len, seg=14){ const pr=[],h=len/2; for(let k=0;k<=6;k++){const t=-Math.PI/2+Math.PI/2*k/6; pr.push([r*Math.cos(t),-h+r*Math.sin(t)]);} for(let k=0;k<=6;k++){const t=Math.PI/2*k/6; pr.push([r*Math.cos(t),h+r*Math.sin(t)]);} return G.lathe(pr,seg); },
  cyl(r0,r1,h,seg=20){ return G.lathe([[0,-h/2],[r0,-h/2],[r0,-h/2],[r1,h/2],[r1,h/2],[0,h/2]],seg); },
  disc(seg=28){ return G.lathe([[1,0],[0,0]],seg); },
  ring(a,b,seg=40){ return G.lathe([[b,0],[a,0]],seg); },
  torus(R,r,a0=0,a1=Math.PI*2,seg=24,tube=8){
    const p=[],n=[],i=[]; for(let s=0;s<=seg;s++){const t=a0+(a1-a0)*s/seg,c=Math.cos(t),d=Math.sin(t); for(let k=0;k<=tube;k++){const u=k/tube*Math.PI*2; const q=R+r*Math.cos(u); p.push(q*c,q*d,r*Math.sin(u)); n.push(Math.cos(u)*c,Math.cos(u)*d,Math.sin(u));}}
    for(let s=0;s<seg;s++)for(let k=0;k<tube;k++){const a=s*(tube+1)+k,b=a+tube+1;i.push(a,b,a+1,a+1,b,b+1);} return{p,n,i};
  },
  // doos met afgeronde randen
  rbox(w,h,d,r=.05,s=3){
    r=Math.min(r,w/2,h/2,d/2); const p=[],n=[],i=[], In=[w/2-r,h/2-r,d/2-r], us=[];
    for(let k=0;k<=s;k++)us.push([-1+k/s,-1]); for(let k=0;k<=s;k++)us.push([k/s,1]);
    const N=us.length;
    for(let ax=0;ax<3;ax++)for(const sg of[-1,1]){ const base=p.length/3;
      for(const[u,su]of us)for(const[v,sv]of us){ const q=[0,0,0],sn=[0,0,0]; const b=(ax+1)%3,c=(ax+2)%3; q[ax]=sg;q[b]=u;q[c]=v; sn[ax]=sg;sn[b]=su;sn[c]=sv; const m=V.norm(q); for(let k=0;k<3;k++){p.push(sn[k]*In[k]+m[k]*r);n.push(m[k]);} }
      for(let a=0;a<N-1;a++)for(let b=0;b<N-1;b++){const x=base+a*N+b;i.push(x,x+N,x+1,x+1,x+N,x+N+1);} }
    return{p,n,i};
  },
  quad(w=1,h=1){ return {p:[-w/2,-h/2,0, w/2,-h/2,0, w/2,h/2,0, -w/2,h/2,0], n:[0,0,1,0,0,1,0,0,1,0,0,1], t:[0,1,1,1,1,0,0,0], i:[0,1,2,0,2,3]}; },
  // willekeurig oppervlak f(u,v)->[x,y,z], dubbelzijdig
  sheet(f, nu, nv, thick=.0){
    const p=[],n=[],i=[]; const e=1e-3;
    for(const side of[1,-1]){ const base=p.length/3;
      for(let a=0;a<=nu;a++)for(let b=0;b<=nv;b++){ const u=a/nu,v=b/nv,q=f(u,v); let m=V.norm(V.cross(V.sub(f(Math.min(u+e,1),v),f(Math.max(u-e,0),v)),V.sub(f(u,Math.min(v+e,1)),f(u,Math.max(v-e,0))))); m=m.map(x=>x*side); p.push(q[0]+m[0]*thick/2,q[1]+m[1]*thick/2,q[2]+m[2]*thick/2); n.push(...m);}
      for(let a=0;a<nu;a++)for(let b=0;b<nv;b++){const x=base+a*(nv+1)+b;i.push(x,x+nv+1,x+1,x+1,x+nv+1,x+nv+2);} }
    return{p,n,i};
  }
};

/* ---- bouwer: plakt vormen samen tot één mesh met kleuren ---- */
class Build {
  constructor(){ this.v=[]; this.i=[]; }
  add(g, m, col, aux=0) {
    const c = typeof col==='string'?lin(col):col, base=this.v.length/12;
    const k=[0,4,8].map(o=>m[o]*m[o]+m[o+1]*m[o+1]+m[o+2]*m[o+2]);
    for (let j=0;j<g.p.length;j+=3) {
      const x=g.p[j],y=g.p[j+1],z=g.p[j+2], a=g.n[j]/k[0],b=g.n[j+1]/k[1],d=g.n[j+2]/k[2];
      let nx=m[0]*a+m[4]*b+m[8]*d, ny=m[1]*a+m[5]*b+m[9]*d, nz=m[2]*a+m[6]*b+m[10]*d; const l=Math.hypot(nx,ny,nz)||1;
      this.v.push(m[0]*x+m[4]*y+m[8]*z+m[12], m[1]*x+m[5]*y+m[9]*z+m[13], m[2]*x+m[6]*y+m[10]*z+m[14], nx/l,ny/l,nz/l, c[0],c[1],c[2], aux, g.t?g.t[j/3*2]:0, g.t?g.t[j/3*2+1]:0);
    }
    for (const q of g.i) this.i.push(base+q);
    return this;
  }
  mesh(){ return E.mesh(this.v,this.i); }
}

/* ---- motor ---- */
const E = {
  list:[], scale:1, w:1, h:1,
  init(canvas) {
    const gl = this.gl = canvas.getContext('webgl2',{antialias:true,alpha:true,powerPreference:'high-performance'});
    if (!gl) return false;
    this.cv = canvas;
    const sh=(t,s)=>{const o=gl.createShader(t);gl.shaderSource(o,'#version 300 es\nprecision highp float;precision highp sampler2DShadow;\n'+s);gl.compileShader(o);if(!gl.getShaderParameter(o,gl.COMPILE_STATUS))throw new Error(gl.getShaderInfoLog(o));return o;};
    const prog=(v,f)=>{const p=gl.createProgram();gl.attachShader(p,sh(gl.VERTEX_SHADER,v));gl.attachShader(p,sh(gl.FRAGMENT_SHADER,f));gl.linkProgram(p);if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw new Error(gl.getProgramInfoLog(p));const u={};const n=gl.getProgramParameter(p,gl.ACTIVE_UNIFORMS);for(let k=0;k<n;k++){const a=gl.getActiveUniform(p,k).name;u[a]=gl.getUniformLocation(p,a);}return{p,u};};
    this.pMain = prog(`
layout(location=0) in vec3 aP;layout(location=1) in vec3 aN;layout(location=2) in vec3 aC;layout(location=3) in float aA;layout(location=4) in vec2 aU;
uniform mat4 uM,uVP,uLS;uniform float uTime,uPush;out vec3 vP,vN,vC;out vec2 vU;flat out float vA;out vec4 vS;
void main(){vec4 w=uM*vec4(aP+normalize(aN)*uPush,1.);
 if(aA>2.5&&aA<3.5){float s=sin(uTime*1.7+w.x*.8+w.z*.6);w.x+=s*.06;w.y+=s*.03;}
 vP=w.xyz;mat3 m=mat3(uM);m[0]/=dot(m[0],m[0]);m[1]/=dot(m[1],m[1]);m[2]/=dot(m[2],m[2]);vN=m*aN;vC=aC;vU=aU;vA=aA;vS=uLS*vec4(w.xyz+normalize(vN)*.03,1.);gl_Position=uVP*w;}`,`
in vec3 vP,vN,vC;in vec2 vU;flat in float vA;in vec4 vS;out vec4 o;
uniform vec3 uSun,uSunC,uSky,uGnd,uEye,uFog,uUp;uniform vec4 uTint;uniform float uFlat,uTexOn,uFogD,uWet,uSoft,uCau,uTime,uSea;uniform vec3 uSeaTop,uSeaDeep;uniform sampler2D uTex;uniform sampler2DShadow uSh;
float hs(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float no(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hs(i),hs(i+vec2(1,0)),f.x),mix(hs(i+vec2(0,1)),hs(i+vec2(1,1)),f.x),f.y);}
void main(){if(uFlat>.5){o=vec4(uTint.rgb,1.);return;}vec3 n=normalize(vN),c=vC*uTint.rgb,V=normalize(uEye-vP);float al=uTint.a,gl=.12,pw=24.;
 if(uTexOn>.5){vec4 t=texture(uTex,vU);if(t.a<.04)discard;c*=pow(t.rgb,vec3(2.2));al*=t.a;}
 int k=int(vA+.5);
 if(k==1){float a=no(vP.xz*.35)*.5+no(vP.xz*1.7)*.3+no(vP.xz*22.)*.2;c*=.78+.42*a;gl=.04+uWet*.5;pw=60.;}
 else if(k==2){float a=no(vP.xz*.6)*.5+no(vP.xz*vec2(14.,9.))*.5;c*=.7+.6*a;gl=.0;}
 else if(k==3){vec3 q=vP*6.;vec3 t=vec3(no(q.xy),no(q.yz+3.),no(q.xz+7.));vec3 t2=vec3(no(q.yx*2.1+5.),no(q.zy*2.1),no(q.zx*2.1+9.));float a=(t.x+t.y+t.z+t2.x+t2.y+t2.z)/6.;c*=clamp(.15+1.7*a,.4,1.5);n=normalize(n+(t2-.5)*1.3);gl=.0;}
 else if(k==9){vec3 q=vP*2.6;vec3 ci=floor(q),fq=fract(q);float sp=0.;for(int x=-1;x<=1;x++)for(int y=-1;y<=1;y++)for(int z=-1;z<=1;z++){vec3 g=vec3(x,y,z),h=ci+g;vec3 r=vec3(hs(h.xy+h.z*.37),hs(h.yz+h.x*.71+3.1),hs(h.zx+h.y*.53+7.3));float d=length(g+r*.7+.15-fq);float on=step(.5,hs(h.xz*1.7+h.y*2.3+11.));sp=max(sp,on*smoothstep(.36,.26,d));}
  float a=no(vP.xy*3.+vP.z)*.5+no(vP.yz*7.+1.)*.5;c*=(.95+.1*a)*mix(1.,.8,sp);gl=.22;pw=28.;}
 else if(k==10){vec3 q=vP*7.;float a=(no(q.xy)+no(q.yz+3.)+no(q.xz+7.))/3.;vec3 t=vec3(no(q.yx*2.+5.),no(q.zy*2.),no(q.zx*2.+9.));c*=.85+.32*a;n=normalize(n+(t-.5)*.45);gl=.03;}
 else if(k==5){gl=.7;pw=70.;}
 else if(k==6){gl=.1;}
 else if(k==7){vec2 b=vec2(abs(n.z)>.5?vP.x:vP.z,vP.y)*vec2(2.2,5.);b.x+=mod(floor(b.y),2.)*.5;vec2 f=fract(b);float m=smoothstep(0.,.06,f.x)*smoothstep(0.,.1,f.y);c*=mix(1.25,.85+.3*hs(floor(b)),m);gl=.02;}
 else if(k==8){vec3 q=vP*.22;float a=no(q.xy)*.5+no(q.yz*2.3+3.)*.3+no(q.zx*5.1+7.)*.2;c*=.72+.56*a;gl=.06;}
 if(k==4){o=vec4(pow(c,vec3(1./2.2))*al,al);return;}
 float nl=dot(n,uSun),sh=1.;vec3 s=vS.xyz/vS.w*.5+.5;
 if(all(greaterThan(s,vec3(0.)))&&all(lessThan(s,vec3(1.)))){sh=0.;vec2 tx=uSoft/vec2(textureSize(uSh,0));for(int x=-1;x<=1;x++)for(int y=-1;y<=1;y++)sh+=texture(uSh,vec3(s.xy+vec2(x,y)*tx,s.z-.0012));sh/=9.;vec2 ed=min(s.xy,1.-s.xy);sh=mix(1.,sh,smoothstep(0.,.06,min(ed.x,ed.y)));}
 float df=clamp((nl+.2)/1.2,0.,1.)*sh;
 vec3 am=mix(uGnd,uSky,dot(n,uUp)*.5+.5);
 float fr=pow(1.-max(dot(n,V),0.),3.);
 vec3 H=normalize(uSun+V);
 vec3 r=c*(am+uSunC*df)+uSunC*pow(max(dot(n,H),0.),pw)*gl*sh+(c*.6+.1)*uSky*fr*(k==1||k==2?.0:.55)*(.4+.6*sh);
 if(uCau>0.){vec3 t1=normalize(cross(uUp,abs(uUp.y)<.9?vec3(0,1,0):vec3(1,0,0))),t2=cross(uUp,t1);vec2 cp=vec2(dot(vP,t1),dot(vP,t2))*.38;float n1=no(cp+vec2(uTime*.31,uTime*.17)),n2=no(cp*1.37+vec2(-uTime*.23,uTime*.29)+4.1);float ca=pow(clamp(1.-abs(n1-n2)*3.2,0.,1.),4.);r+=c*uSunC*ca*uCau*(.3+.7*sh)*clamp(dot(n,uUp)*.7+.35,0.,1.);}
 float d=length(uEye-vP),fa=1.-exp(-pow(d*uFogD,2.));
 if(uSea>.5){float yy=dot(normalize(vP-uEye),uUp);vec3 fc=pow(mix(uSeaDeep,uSeaTop,smoothstep(-.75,.85,yy)),vec3(1./2.2));r=r*(1.+r*.06)/(1.+r*.28);r=pow(clamp(r*.98,0.,1.),vec3(1./2.2));r=mix(r,fc,fa);}
 else{r=mix(r,uFog,fa);r=r*(1.+r*.06)/(1.+r*.28);r=pow(clamp(r*.98,0.,1.),vec3(1./2.2));}
 o=vec4(r*al,al);}`);
    this.pSh = prog(`layout(location=0) in vec3 aP;uniform mat4 uM,uVP;void main(){gl_Position=uVP*uM*vec4(aP,1.);}`,`out vec4 o;void main(){o=vec4(1.);}`);
    this.pSky = prog(`out vec2 v;void main(){vec2 p=vec2(gl_VertexID==1?3.:-1.,gl_VertexID==2?3.:-1.);v=p;gl_Position=vec4(p,.9999,1.);}`,`in vec2 v;out vec4 o;uniform vec3 uTop,uHor;uniform float uY;void main(){float t=clamp((v.y-uY)*.75,0.,1.);vec3 c=mix(uHor,uTop,pow(t,.7));o=vec4(pow(c,vec3(1./2.2)),1.);}`);
    this.pSpace = prog(`out vec2 v;void main(){vec2 p=vec2(gl_VertexID==1?3.:-1.,gl_VertexID==2?3.:-1.);v=p;gl_Position=vec4(p,.9999,1.);}`,`in vec2 v;out vec4 o;uniform vec3 uR,uU,uF,uSun;uniform float uTan,uAsp,uT;
float h3(vec3 p){p=fract(p*vec3(.1031,.1030,.0973));p+=dot(p,p.yxz+33.33);return fract((p.x+p.y)*p.z);}
float n3(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1,1,1)),f.x),f.y),f.z);}
float fb(vec3 p){float a=0.,w=.5;for(int i=0;i<5;i++){a+=w*n3(p);p*=2.03;w*=.5;}return a;}
float st(vec3 d,float s,float th){vec3 p=d*s,i=floor(p),f=fract(p)-.5;float h=h3(i);vec3 c=vec3(h3(i+11.),h3(i+23.),h3(i+37.))-.5;float r=length(f-c*.7);return step(th,h)*smoothstep(.16,0.,r)*(.6+.4*sin(uT*2.+h*60.));}
void main(){vec3 d=normalize(uF+v.x*uTan*uAsp*uR+v.y*uTan*uU);
 float n=fb(d*2.2+vec3(3,1,7)),m=fb(d*3.7+vec3(9,4,2));
 vec3 c=vec3(.012,.014,.05)+vec3(.012,.02,.05)*(d.y*.5+.5);
 c+=vec3(.24,.06,.32)*pow(smoothstep(.45,.9,n),1.6)*.85+vec3(.03,.16,.3)*pow(smoothstep(.5,.92,m),1.5)*.8+vec3(.32,.1,.12)*pow(smoothstep(.58,.95,n*m*1.8),2.)*.6;
 c+=vec3(1.,.95,.85)*st(d,150.,.965)*1.1+vec3(.8,.9,1.)*st(d,320.,.975)*.8+vec3(1.,.9,.8)*st(d,70.,.985)*1.6;
 float s=max(dot(d,uSun),0.);c+=vec3(1.,.75,.4)*(pow(s,40.)*.5+pow(s,6.)*.12);
 o=vec4(pow(c,vec3(1./2.2)),1.);}`);
    this.pOcean = prog(`out vec2 v;void main(){vec2 p=vec2(gl_VertexID==1?3.:-1.,gl_VertexID==2?3.:-1.);v=p;gl_Position=vec4(p,.9999,1.);}`,`in vec2 v;out vec4 o;uniform vec3 uR,uU,uF,uTop,uDeep,uUpv;uniform float uTan,uAsp,uT,uLit;
float h3(vec3 p){p=fract(p*vec3(.1031,.1030,.0973));p+=dot(p,p.yxz+33.33);return fract((p.x+p.y)*p.z);}
float n3(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1,1,1)),f.x),f.y),f.z);}
void main(){vec3 d=normalize(uF+v.x*uTan*uAsp*uR+v.y*uTan*uU);float y=dot(d,uUpv);vec3 tA=normalize(cross(uUpv,abs(uUpv.y)<.9?vec3(0,1,0):vec3(1,0,0))),tB=cross(uUpv,tA);vec2 hz=vec2(dot(d,tA),dot(d,tB));
 vec3 c=mix(uDeep,uTop,smoothstep(-.75,.85,y));
 float up=max(y,0.);c+=uTop*.55*pow(up,4.)*uLit;
 float a=atan(hz.x,hz.y);float ray=n3(vec3(a*7.,0.,uT*.12))*n3(vec3(a*15.+2.,1.,uT*.09+3.));
 c+=vec3(.45,.75,.85)*pow(ray,2.2)*smoothstep(-.1,.75,y)*.42*uLit;
 float sh=n3(vec3(hz/(y+.08)*3.,uT*.4));c+=vec3(.6,.9,1.)*pow(sh,6.)*smoothstep(.55,.95,y)*.9*uLit;
 o=vec4(pow(c,vec3(1./2.2)),1.);}`);
    this.sky = gl.createVertexArray();
    this.shadowSize = 2048; this.makeShadow();
    gl.enable(gl.DEPTH_TEST); gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);
    this.white = this.texture((()=>{const c=document.createElement('canvas');c.width=c.height=2;const x=c.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,2,2);return c;})());
    return true;
  },
  makeShadow() {
    const gl=this.gl,s=this.shadowSize; if(this.sTex){gl.deleteTexture(this.sTex);gl.deleteFramebuffer(this.sFb);}
    this.sTex=gl.createTexture(); gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D,this.sTex);
    gl.texStorage2D(gl.TEXTURE_2D,1,gl.DEPTH_COMPONENT24,s,s);
    for(const[k,v]of[[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR],[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE],[gl.TEXTURE_COMPARE_MODE,gl.COMPARE_REF_TO_TEXTURE],[gl.TEXTURE_COMPARE_FUNC,gl.LEQUAL]])gl.texParameteri(gl.TEXTURE_2D,k,v);
    this.sFb=gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER,this.sFb); gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.TEXTURE_2D,this.sTex,0); gl.drawBuffers([gl.NONE]); gl.readBuffer(gl.NONE); gl.bindFramebuffer(gl.FRAMEBUFFER,null);
  },
  mesh(v,i) {
    const gl=this.gl, vao=gl.createVertexArray(); gl.bindVertexArray(vao);
    const vb=gl.createBuffer(), ib=gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER,vb); gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(v),gl.STATIC_DRAW);
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,ib); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,new Uint32Array(i),gl.STATIC_DRAW);
    [[0,3,0],[1,3,12],[2,3,24],[3,1,36],[4,2,40]].forEach(([l,n,o])=>{gl.enableVertexAttribArray(l);gl.vertexAttribPointer(l,n,gl.FLOAT,false,48,o);});
    gl.bindVertexArray(null);
    return {vao,n:i.length,free(){gl.deleteVertexArray(vao);gl.deleteBuffer(vb);gl.deleteBuffer(ib);}};
  },
  texture(src) {
    const gl=this.gl,t=gl.createTexture(); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D,t);
    gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,src); gl.generateMipmap(gl.TEXTURE_2D);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);
    const ext=gl.getExtension('EXT_texture_filter_anisotropic'); if(ext)gl.texParameterf(gl.TEXTURE_2D,ext.TEXTURE_MAX_ANISOTROPY_EXT,4);
    return t;
  },
  draw(mesh, m, o) { this.list.push({mesh,m,o:o||E.none}); }, none:{},
  resize() {
    const d=Math.min(window.devicePixelRatio||1,2)*this.scale, w=Math.max(1,Math.round(innerWidth*d)), h=Math.max(1,Math.round(innerHeight*d));
    if(this.cv.width!==w||this.cv.height!==h){this.cv.width=w;this.cv.height=h;} this.w=w; this.h=h;
  },
  // cam:{eye,at,fov,shift,focus,size}  env: kleuren
  render(cam, env, time, icon) {
    const gl=this.gl, asp=this.w/this.h, fov=asp<1?2*Math.atan(Math.tan(cam.fov/2)*Math.min(1.45,Math.pow(1/asp,.6))):cam.fov;
    const view=M4.look(cam.eye,cam.at,cam.up||[0,1,0]), P=M4.persp(fov,asp,cam.near||.1,cam.far||120,cam.shift||0), VP=this.VP=M4.mul(P,view);
    const sun=V.norm(env.sun), S=cam.size||14, f=cam.focus||cam.at;
    let LV=M4.look([sun[0]*40,sun[1]*40,sun[2]*40],[0,0,0]); const q=M4.pt(LV,f), tx=2*S/this.shadowSize;
    LV=M4.mul(T(-Math.round(q[0]/tx)*tx,-Math.round(q[1]/tx)*tx,-40-q[2]),LV); const LS=M4.mul(M4.ortho(S,1,90),LV);
    gl.disable(gl.BLEND); gl.depthMask(true);
    gl.bindFramebuffer(gl.FRAMEBUFFER,this.sFb); gl.viewport(0,0,this.shadowSize,this.shadowSize); gl.clear(gl.DEPTH_BUFFER_BIT);
    gl.useProgram(this.pSh.p); gl.uniformMatrix4fv(this.pSh.u.uVP,false,LS); gl.enable(gl.POLYGON_OFFSET_FILL); gl.polygonOffset(2,3);
    for(const d of this.list) if(!d.o.noShadow&&!(d.o.alpha<1)){gl.uniformMatrix4fv(this.pSh.u.uM,false,d.m);gl.bindVertexArray(d.mesh.vao);gl.drawElements(gl.TRIANGLES,d.mesh.n,gl.UNSIGNED_INT,0);}
    gl.disable(gl.POLYGON_OFFSET_FILL);
    gl.bindFramebuffer(gl.FRAMEBUFFER,null); gl.viewport(0,0,this.w,this.h); gl.clearColor(0,0,0,0); gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
    if(!icon&&env.ocean){ const F=V.norm(V.sub(cam.at,cam.eye)),R=V.norm(V.cross(F,cam.up||[0,1,0])),U=V.cross(R,F),a=this.pOcean.u;
      gl.useProgram(this.pOcean.p); gl.uniform3fv(a.uR,R); gl.uniform3fv(a.uU,U); gl.uniform3fv(a.uF,F); gl.uniform3fv(a.uTop,env.top); gl.uniform3fv(a.uDeep,env.deep); gl.uniform1f(a.uTan,Math.tan(fov/2)); gl.uniform1f(a.uAsp,asp); gl.uniform1f(a.uT,time); gl.uniform1f(a.uLit,env.lit); gl.uniform3fv(a.uUpv,env.up||[0,1,0]);
      gl.bindVertexArray(this.sky); gl.depthMask(false); gl.drawArrays(gl.TRIANGLES,0,3); gl.depthMask(true);
    } else if(!icon&&env.space){ const F=V.norm(V.sub(cam.at,cam.eye)),R=V.norm(V.cross(F,cam.up||[0,1,0])),U=V.cross(R,F),a=this.pSpace.u;
      gl.useProgram(this.pSpace.p); gl.uniform3fv(a.uR,R); gl.uniform3fv(a.uU,U); gl.uniform3fv(a.uF,F); gl.uniform3fv(a.uSun,sun); gl.uniform1f(a.uTan,Math.tan(fov/2)); gl.uniform1f(a.uAsp,asp); gl.uniform1f(a.uT,time);
      gl.bindVertexArray(this.sky); gl.depthMask(false); gl.drawArrays(gl.TRIANGLES,0,3); gl.depthMask(true);
    } else if(!icon){ // lucht
      const dir=V.sub(cam.at,cam.eye), hp=M4.pt(VP,[cam.eye[0]+dir[0]*1000,cam.eye[1],cam.eye[2]+dir[2]*1000]);
      gl.useProgram(this.pSky.p); gl.uniform3fv(this.pSky.u.uTop,env.top); gl.uniform3fv(this.pSky.u.uHor,env.fog); gl.uniform1f(this.pSky.u.uY,hp[1]/hp[3]); gl.bindVertexArray(this.sky); gl.depthMask(false); gl.drawArrays(gl.TRIANGLES,0,3); gl.depthMask(true);
    }
    const u=this.pMain.u; gl.useProgram(this.pMain.p);
    gl.uniformMatrix4fv(u.uVP,false,VP); gl.uniformMatrix4fv(u.uLS,false,LS); gl.uniform3fv(u.uSun,sun); gl.uniform3fv(u.uSunC,env.sunC); gl.uniform3fv(u.uSky,env.sky); gl.uniform3fv(u.uGnd,env.gnd); gl.uniform3fv(u.uFog,env.fog); gl.uniform3fv(u.uEye,cam.eye); gl.uniform3fv(u.uUp,env.up||[0,1,0]);
    gl.uniform1f(u.uFogD,icon?0:env.fogD); gl.uniform1f(u.uCau,icon?0:(env.cau||0)); gl.uniform1f(u.uSea,env.ocean&&!icon?1:0); if(env.ocean){gl.uniform3fv(u.uSeaTop,env.top); gl.uniform3fv(u.uSeaDeep,env.deep);} gl.uniform1f(u.uWet,env.wet||0); gl.uniform1f(u.uTime,time); gl.uniform1f(u.uSoft,1.3); gl.uniform1i(u.uTex,0); gl.uniform1i(u.uSh,1);
    gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D,this.sTex); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D,this.white);
    const one=d=>{const o=d.o,t=o.tint;gl.uniformMatrix4fv(u.uM,false,d.m);gl.bindVertexArray(d.mesh.vao);
      if(o.lijn){gl.uniform1f(u.uFlat,1);gl.uniform1f(u.uPush,o.lijn);gl.uniform4f(u.uTint,o.lijnKl[0],o.lijnKl[1],o.lijnKl[2],1);gl.depthMask(false);gl.drawElements(gl.TRIANGLES,d.mesh.n,gl.UNSIGNED_INT,0);gl.depthMask(!(o.alpha<1||o.blend));gl.uniform1f(u.uFlat,0);gl.uniform1f(u.uPush,0);}
      gl.uniform4f(u.uTint,t?t[0]:1,t?t[1]:1,t?t[2]:1,o.alpha??1);gl.uniform1f(u.uTexOn,o.tex?1:0);if(o.tex)gl.bindTexture(gl.TEXTURE_2D,o.tex);gl.drawElements(gl.TRIANGLES,d.mesh.n,gl.UNSIGNED_INT,0);};
    gl.uniform1f(u.uFlat,0);gl.uniform1f(u.uPush,0);
    for(const d of this.list) if(!(d.o.alpha<1)&&!d.o.blend) one(d);
    gl.enable(gl.BLEND); gl.depthMask(false);
    for(const d of this.list) if(d.o.alpha<1||d.o.blend) one(d);
    gl.depthMask(true); this.list.length=0;
  },
  project(p) { const r=M4.pt(this.VP,p); return {x:(r[0]/r[3]*.5+.5)*innerWidth, y:(.5-r[1]/r[3]*.5)*innerHeight, ok:r[3]>0}; },
  // 3D-voorwerp als plaatje (voor knoppen)
  icon(fn, cam, env, size=180) {
    const w=this.w,h=this.h,cw=this.cv.width,ch=this.cv.height; this.cv.width=this.cv.height=this.w=this.h=size;
    this.list.length=0; fn(); this.render(cam,env,0,true);
    const c=document.createElement('canvas'); c.width=c.height=size; c.getContext('2d').drawImage(this.cv,0,0); const url=c.toDataURL('image/png');
    this.cv.width=cw; this.cv.height=ch; this.w=w; this.h=h; return url;
  }
};
