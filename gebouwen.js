// De nagebouwde gebouwen van Ede: molens, kerken, kazernes, ENKA, het station en meer. De vormen komen uit "Ede in 3D" van Roland Smeenk
// (https://github.com/rolandsmeenk/ede-in-3d, MIT); hoe ze zijn omgezet staat in docs/HERKOMST.md van dit pakket. Geen muurschilderingen, foto's of logo's.
// data/gebouwen.bin.gz: 'EDE1', lengte, json, en daarna per stuk kolommen: plek (cm), hoeken, richting, kleur + soort, raam, raster, kozijn + ruwheid.
import * as T from 'three';
import { bytes, opPlek } from 'openworld';
import { U, addSeg, patch } from '../../engine/kern/core.js';
import { inSpiegel, inVerte } from '../../engine/beeld/spiegel.js';

async function haal() {
  let b = await bytes('data/gebouwen.bin.gz');
  if (!b) return null;
  if (b[0] === 0x1f && b[1] === 0x8b)
    b = new Uint8Array(await new Response(new Blob([b]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer());
  const lang = new DataView(b.buffer, b.byteOffset).getUint32(4, true),
    kop = JSON.parse(new TextDecoder().decode(b.subarray(8, 8 + lang)));
  let o = b.byteOffset + 8 + lang;
  const pak = (S, n) => {
      const a = new S(b.buffer.slice(o, o + n * S.BYTES_PER_ELEMENT));
      o += Math.ceil(a.byteLength / 4) * 4;
      return a;
    },
    /** kolommen (alle x, dan alle y …) terug naar rijen */
    rijen = (a, n, k, S, f) => {
      const r = new S(n * k);
      for (let j = 0; j < k; j++) for (let i = 0; i < n; i++) r[i * k + j] = f ? f(a[j * n + i], j) : a[j * n + i];
      return r;
    };
  const vorm = s => {
    const g = new T.BufferGeometry(),
      n = s.n,
      p = pak(Uint16Array, n * 3),
      d = pak(Int32Array, s.i),
      ix = new Uint32Array(s.i);
    for (let i = 0, v = 0; i < s.i; i++) ix[i] = v += d[i];
    const [x, y, z] = s.o,
      [ax, ay, az] = s.as || [0, 0, 0],
      los = [x - ax, y - ay, z - az];
    g.setAttribute('position', new T.BufferAttribute(rijen(p, n, 3, Float32Array, (v, j) => v / 100 + los[j]), 3));
    g.setAttribute('normal', new T.BufferAttribute(rijen(pak(Int8Array, n * 3), n, 3, Float32Array, v => v / 127), 3));
    for (const naam of ['aC', 'aW', 'aG', 'aF']) g.setAttribute(naam, new T.BufferAttribute(rijen(pak(Uint8Array, n * 4), n, 4, Uint8Array), 4, true));
    g.setIndex(new T.BufferAttribute(ix, 1));
    g.computeBoundingSphere();
    return g;
  };
  return { stukken: kop.stukken.map(vorm), wieken: kop.wieken.map(w => ({ geo: vorm(w), as: w.as })), muren: kop.muren };
}
const E = await haal();

/** soort: 1 glas of raam, 2 baksteen, 3 pannen, 4 plat dak, 5 metaal, 0 de rest. Van ver vloeit elk patroon weg zodat het niet flikkert. */
const materiaal = () =>
  patch(new T.MeshStandardMaterial(), {
    key: 'edeGebouw',
    vHead: 'attribute vec4 aC,aW,aG,aF; varying vec3 vL,vLN; varying vec4 vC,vK; varying vec2 vR; flat out vec4 vG; flat out vec2 vB; flat out float vS;',
    vBegin: 'vC=aC; vK=aF; vR=aW.xy; vB=aW.zw*.5; vG=vec4(floor(aG.xy*255.+.5),aG.zw*.5); vS=floor(aC.w*12.75+.5); vL=position; vLN=normal;',
    fHead: `varying vec3 vL,vLN; varying vec4 vC,vK; varying vec2 vR; flat in vec4 vG; flat in vec2 vB; flat in float vS; float gM,gRu,gLi;
float ruit(float p,float rand,float n,float kier){ float h=max(fwidth(p)*.5,.00005),lo=clamp(p-h,rand,1.-rand)*n,hi=clamp(p+h,rand,1.-rand)*n,b=1.-2.*kier; float il=floor(lo)*b+clamp(fract(lo)-kier,0.,b),ih=floor(hi)*b+clamp(fract(hi)-kier,0.,b); return clamp((ih-il)/(2.*h*n),0.,1.); }`,
    fColor: /* glsl */ `gM=0.; gLi=0.; gRu=vK.w; vec3 ek=vC.rgb*vC.rgb; vec3 en=normalize(cross(dFdx(vL),dFdy(vL))+vec3(0.,0.,1e-9)); en.xz=length(en.xz)>.05?floor(normalize(en.xz)*24.+.5)/24.:vec2(0.,1.); vec3 et=normalize(vec3(en.z+1e-5,0.,-en.x)); vec2 ep=vec2(dot(vL,et),vL.y); float ev=smoothstep(60.,14.,length(vW-cameraPosition)),vlek=fbm(ep*.4+vL.xz*.17);
 if(vS>.5&&vS<1.5){ float gl=1.; if(vG.x>.5){ gl=ruit(vR.x,vB.x,vG.x,vG.z)*ruit(vR.y,vB.y,vG.y,vG.w); } vec3 kz=vK.rgb*vK.rgb; vec2 cel=floor(vR*max(vG.xy,vec2(1.)))+floor(vL.xz*.31)+floor(vL.y*.37); gLi=gl*step(.62,h21(cel)); ek=mix(kz,ek*.8,gl); gRu=mix(.6,.12,gl); }
 else if(vS>1.5&&vS<2.5){ vec2 q=ep/vec2(.22,.0625); q.x+=.5*mod(floor(q.y),2.); vec2 f=fract(q); float vg=smoothstep(0.,.06,f.x)*smoothstep(0.,.17,f.y); vec3 st=ek*mix(1.,.78+.44*h21(floor(q)),ev); ek=mix(st,mix(st,vec3(.32,.29,.25),1.-vg),ev*.6)*(.84+.32*vlek); }
 else if(vS>2.5&&vS<3.5){ float r=vL.y/.22,f=fract(r); ek*=mix(1.,(.8+.4*h21(vec2(floor(r),floor(ep.x/.24))))*mix(.55,1.,smoothstep(0.,.18,f)),ev)*(.86+.28*vlek); }
 else if(vS>4.5){ gM=.6; }
 else ek*=.86+.28*fbm(vL.xz*.8+vL.y*.7);
 diffuseColor.rgb=ek;`,
    fRough: 'roughnessFactor=mix(gRu,gRu*.6,uWet);',
    fEmis: 'metalnessFactor=gM; totalEmissiveRadiance+=diffuseColor.rgb*lampLight(vW,.8)+vec3(1.,.72,.40)*gLi*uNight*.55;',
  });

const draai = [];
export function bouwGebouwen(scene) {
  if (!E) return;
  const m = materiaal(),
    zet = (geo, naam) => {
      const q = new T.Mesh(geo, m);
      q.name = naam;
      q.castShadow = q.receiveShadow = true;
      inVerte(inSpiegel(q));
      scene.add(q);
      return q;
    };
  E.stukken.forEach((g, i) => {
    const q = zet(g, 'ede' + i);
    q.updateMatrix();
    q.matrixAutoUpdate = false;
  });
  for (const { geo, as } of E.wieken) {
    const q = zet(geo, 'wieken');
    q.position.set(as[0], as[1], as[2]);
    draai.push([q, new T.Vector3(as[3], as[4], as[5]).normalize()]);
  }
}
/** de wieken draaien op de wind; van voren gezien tegen de klok in */
export const draaiWieken = dt => {
  for (const [q, as] of draai) q.rotateOnAxis(as, dt * (0.22 + 0.6 * U.uWind.value));
};
// waar je tegenaan loopt: de muren horen bij het stuk kaart waar ze staan
for (const s of E?.muren || []) opPlek((s[0] + s[2]) / 2, (s[1] + s[3]) / 2, t => addSeg(s, t.k));
