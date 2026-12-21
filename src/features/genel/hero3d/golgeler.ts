// WebGL2 gölgelendiricileri. Renkler globals.css'teki ProofCV renklerinden gelir (uniform olarak).

export const TAM_EKRAN = `#version 300 es
void main(){ vec2 p=vec2((gl_VertexID<<1)&2,gl_VertexID&2); gl_Position=vec4(p*2.-1.,0.,1.); }`;

/** Gök, güneş, yıldızlar ve Blender'da render edilen bulut denizi */
export const GOK = `#version 300 es
precision highp float;
uniform vec2 boyut;      // piksel
uniform vec4 kadraj;     // sahne x = (x - .5) * kadraj.x + kadraj.y ; sahne y = (y - .5) * kadraj.z + kadraj.w
uniform float saat;      // saniye
uniform float gun;       // 0 gece, 1 gün doğumu, 2 sabah
uniform float itis;      // kameranın ileri gidişi
uniform vec2 kayma;      // fare ve kaydırma ile paralaks
uniform float metin;     // yazının arkasını koyult
uniform float kaydir;    // telefonda koyuluk yazıyla birlikte kayar
uniform float yaziUst;   // telefonda yazının başladığı yer
uniform float dikey;     // 1: telefon düzeni
uniform vec2 gunes;      // sahne koordinatı
uniform sampler2D bulut; // üst üste üç gri resim: güneş, ortam, saydamlık
uniform vec3 murekkep, petrol, acik, kagit;
out vec4 cikti;

float karma(vec2 p){ p=fract(p*vec2(123.34,456.21)); p+=dot(p,p+45.32); return fract(p.x*p.y); }
float gurultu(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f);
  return mix(mix(karma(i),karma(i+vec2(1,0)),f.x),mix(karma(i+vec2(0,1)),karma(i+vec2(1,1)),f.x),f.y); }

const float UFUK=.62;
float oku(vec2 d,float kat){ d.y=clamp(d.y,.004,.996); return texture(bulut,vec2(clamp(d.x,.001,.999),(d.y+kat)/3.)).r; }

void main(){
  vec2 ekran=vec2(gl_FragCoord.x,boyut.y-gl_FragCoord.y)/boyut;
  vec2 s=vec2((ekran.x-.5)*kadraj.x+kadraj.y,(ekran.y-.5)*kadraj.z+kadraj.w);
  float oran=16./9.;
  float dogus=clamp(gun,0.,1.), sabah=clamp(gun-1.,0.,1.);

  // --- gök
  float k=clamp(s.y/UFUK,0.,1.);
  vec3 ust=mix(murekkep*.62,mix(murekkep,petrol,.35),dogus); ust=mix(ust,petrol*1.25,sabah);
  vec3 alt=mix(petrol*.80,mix(petrol,acik,.62),dogus); alt=mix(alt,mix(acik,kagit,.55),sabah);
  vec3 gok=mix(ust,alt,pow(k,mix(2.3,1.55,dogus)));
  float u=length(vec2((s.x-gunes.x)*oran,s.y-gunes.y));
  float guc=mix(1.,.62,dikey);   // dar ekranda parlama ekranı yıkamasın
  vec3 isikRengi=guc*mix(vec3(.55,.78,.88),mix(vec3(1.,.91,.77),vec3(1.,.97,.92),sabah),dogus);
  gok+=isikRengi*(exp(-u*mix(7.,4.4,dogus))*mix(.10,.46-.16*sabah,dogus)+exp(-u*u*70.)*.24*dogus);
  // ince yüksek bulutlar
  vec2 q=vec2(s.x*2.6+s.y*1.4-saat*.004,s.y*13.);
  float tul=gurultu(q)*.55+gurultu(q*2.1+7.)*.3+gurultu(q*4.3+3.)*.15;
  tul=smoothstep(.50,.92,tul)*smoothstep(.02,.22,s.y)*(1.-smoothstep(.40,.60,s.y));
  gok+=isikRengi*tul*mix(.03,.16,dogus)*(.45+exp(-u*2.2));
  // yıldızlar
  vec2 h=s*vec2(oran,1.)*38.; vec2 hi=floor(h); float r=karma(hi);
  vec2 yer=vec2(karma(hi+3.1),karma(hi+7.7))*.7+.15;
  float yildiz=(1.-smoothstep(.0,.075,length(fract(h)-yer)))*step(.80,r)*(.55+.45*sin(saat*(1.+r*2.)+r*40.));
  gok+=vec3(.86,.94,1.)*yildiz*(1.-smoothstep(.15,.52,s.y))*(1.-dogus*.80)*(1.-sabah)*.85;
  // güneş diski
  float disk=1.-smoothstep(.0415,.0445,u*mix(1.,1.35,dikey));
  gok=mix(gok,vec3(1.,.992,.965),disk*smoothstep(.25,.9,dogus));

  // --- bulut denizi: yakın bulut uzaktakinden hızlı kayar
  float yakin=max(0.,s.y-UFUK+.015);
  vec2 b=s;
  b.x+=kayma.x*yakin*.9+sin(saat*.045)*yakin*.30;
  b=mix(vec2(gunes.x,UFUK),b,1./(1.+itis*(.35+yakin*2.2)));
  b.y-=kayma.y;
  vec2 d=vec2((b.x+.06)/1.12,(b.y-.28)/.78);   // resim sahnenin y=.28 … 1.06 bandını, iki yandan %6 payla kaplar
  vec3 renk=gok;
  if(d.y>.004){
    float a=oku(d,2.), g=oku(d,0.), o=oku(d,1.);
    a=smoothstep(.02,.98,a);
    // gölge petrol, ışık alan yerler kâğıt beyazı; güneşe yakın kenarlar hafif sıcak
    vec3 golge=mix(petrol*.50,petrol*.86+murekkep*.18,dogus); golge=mix(golge,mix(petrol,acik,.66),sabah);
    float kenar=exp(-abs(s.x-gunes.x)*1.9);
    vec3 parlak=mix(vec3(.30,.47,.56)*.62,mix(vec3(.90,.945,.95),vec3(1.,.93,.80),kenar),dogus); parlak=mix(parlak,vec3(1.),sabah*.7);
    float isikli=1.-exp(-g*mix(1.1,1.35+1.1*kenar,dogus));
    vec3 bl=mix(golge*(.16+1.12*o*o+.25*o),parlak,isikli*mix(.55,.94,dogus));
    float sis=exp(-max(0.,b.y-UFUK)*mix(7.,10.,dogus))*.62;       // uzak bulutlar göğe karışır
    bl=mix(bl,alt*.92+isikRengi*exp(-u*4.2)*.34*dogus,sis);
    renk=mix(gok,bl,a);
  }
  renk+=isikRengi*(exp(-u*8.5)*.20+exp(-u*3.1)*.08)*dogus*(1.-.45*sabah);          // ışığın kameraya taşması
  // yazının arkası
  float koyu=mix(1.-smoothstep(.12,.58,ekran.x),smoothstep(yaziUst-.105,yaziUst+.03,ekran.y+kaydir),dikey)*metin;
  renk=mix(renk,renk*.24+murekkep*.40,koyu*.90);
  renk*=1.-.20*metin*smoothstep(.72,1.,ekran.y);
  renk+=(karma(gl_FragCoord.xy+fract(saat)*61.)-.5)/160.;             // renk basamaklarını gizler
  cikti=vec4(renk,1.);
}`;

export const KAGIT_NOKTA = `#version 300 es
precision highp float;
in vec3 nokta; in vec2 doku;
uniform mat4 kamera, nesne;
uniform sampler2D isik;   // Blender'da hesaplanan ışık: her karo bir kare
uniform vec3 kare;        // önceki kare, sonraki kare, karışım
out vec2 vDoku; out vec4 vIsik;
const int EN=92, BOY=29, YAN=14;
float al(int k){ ivec2 p=ivec2(gl_VertexID/BOY,gl_VertexID%BOY); return texelFetch(isik,p+ivec2((k%YAN)*EN,(k/YAN)*BOY),0).r; }
void main(){
  int a=int(kare.x)*4,b=int(kare.y)*4;
  vIsik=mix(vec4(al(a),al(a+1),al(a+2),al(a+3)),vec4(al(b),al(b+1),al(b+2),al(b+3)),kare.z); vIsik*=vIsik*1.25;   // resimde karekökü saklanır
  vDoku=doku; gl_Position=kamera*nesne*vec4(nokta,1.);
}`;

export const KAGIT = `#version 300 es
precision highp float;
in vec2 vDoku; in vec4 vIsik;
uniform sampler2D cv;
uniform vec4 serit[2]; uniform float dolu;   // fosfor kalemin ilerleyişi 0…1
uniform vec3 ortamRengi, gunesRengi, sisRengi, fosfor;
uniform float iz, sis, kapali, gorunur;
out vec4 cikti;
float kutu(vec4 k,float p){
  float sag=mix(k.x,k.y,p), e=.0016;
  return p<=0.?0.:smoothstep(k.x-e,k.x+e,vDoku.x)*(1.-smoothstep(sag-e,sag+e,vDoku.x))*smoothstep(k.z-e,k.z+e,vDoku.y)*(1.-smoothstep(k.w-e,k.w+e,vDoku.y));
}
void main(){
  vec3 k=texture(cv,vDoku).rgb;
  float f=max(kutu(serit[0],clamp(dolu*2.,0.,1.)),kutu(serit[1],clamp(dolu*2.-1.,0.,1.)));
  vec3 yazi=k*mix(vec3(1.),fosfor,f);
  bool on=gl_FrontFacing;
  yazi=mix(yazi,vec3(1.),kapali*(1.-smoothstep(.022,.034,abs(vDoku.x-.5)))*step(vDoku.y,.55));   // burnun içindeki dar aralık
  vec3 taban=on?yazi:mix(vec3(1.),yazi,.14);
  vec2 L=on?vIsik.xy:vIsik.zw;
  // kat izleri: burundan çıkan çizgiler
  vec2 p=vec2(abs(vDoku.x-.5)*2.1,vDoku.y*2.97); float r=length(p), a=degrees(atan(p.x,p.y));
  float c=1e3; ${[7.4, 22.5, 37.6, 45, 52.4, 67.5, 82.6].map((x) => `c=min(c,abs(a-${x.toFixed(1)}));`).join(" ")} c=min(c,a);
  float cizgi=(1.-smoothstep(.0,.011,radians(c)*r))*iz;
  taban=pow(taban,vec3(2.2));
  vec3 renk=taban*(L.x*ortamRengi+L.y*gunesRengi);
  renk*=1.-.16*cizgi;
  renk=renk/(1.+max(vec3(0.),renk-.72)*.62);
  renk=pow(max(renk,0.),vec3(1./2.2));
  cikti=vec4(mix(renk,sisRengi,sis),gorunur);
}`;
