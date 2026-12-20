const fragment = `
precision highp float;
varying vec2 uv;
uniform float time, scale, fold, intensity;
uniform vec3 core, light, tint;

mat2 twist(float a){
 float c=cos(a), s=sin(a);
 return mat2(c,s,-s,c);
}
float glow(float d,float k){return exp(-abs(d)*k);}
void main(){
 vec2 p=uv*1.41/scale;
 float t=time,r=length(p);
 float s=sin(t), c=cos(.81*t);
 float R=r+.014*sin(p.x*6.+t)*cos(p.y*5.-t)*fold;
 float edge=1.-R;
 vec3 col=tint*(.21*glow(edge,8.)+.22*glow(edge,37.));
 if(R<1.005){
  // The interior bends more than the perimeter, opening the four folds.
  vec2 q=twist(.33+.26*c+(1.45+.76*s)*(1.-r)*(1.-r))*p;
  q+=.062*fold*vec2(sin(4.*q.y+t),cos(3.*q.x-t));
  vec3 body=core*.38+tint*(.12+pow(r,4.)*.52);
  for(int i=0;i<4;i++){
   float h=float(i)*1.57;
   float a=sin(.94*t+h);
   vec2 v=q-vec2(.412+.054*a,.42+.035*cos(t+h));
   vec2 b=v*vec2(1.+.11*a,1.-.12*a);
   float d=length(b)-(.52+.06*s+.026*cos(h+t));
   float side=dot(normalize(b+.0001),vec2(.76,.64));
   float f=smoothstep(-.86,.94,side+.52*r-.12);
   float m=glow(d,5.);
   vec3 film=mix(core*.42,tint*1.23,f);
   film=mix(film,light,.87*pow(f,2.4));
   film*=.57+.43*glow(d+.12,3.);
   float lit=.52+.48*sin(6.*v.x-3.*v.y+t+h);
   float bands=cos(d*175.+3.*sin(v.x*8.+t));
   film+=light*(.045*bands+.15)*m*lit;
   body=mix(body,film,.86*(1.-smoothstep(-.11,.04,d)));
   body+=lit*(light*(.77*glow(d,160.)+.24*glow(d,26.))+
    tint*.42*glow(d+.044,66.)+vec3(.5,.23,.55)*glow(d-.01,160.));
   body+=light*.22*glow(length(v*vec2(.8,1.14))-.54,90.)*f;
   q=vec2(q.y,-q.x);
  }
  float shine=.55+.45*cos(9.*p.x+4.*p.y+t);
  body+=light*(.49*glow(edge,12.)+.32*glow(edge-.03,64.))*shine;
  body+=tint*.34*glow(edge-.08,14.);
  col+=body*(1.-smoothstep(.988,1.005,R));
 }
 col+=(light+.26)*(.74*glow(edge,200.)+.15*glow(edge,54.));
 col+=vec3(.61,.32,.54)*glow(edge+.009,200.);
 gl_FragColor=vec4(col*intensity,1.);
}`
