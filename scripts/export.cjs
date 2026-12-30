// Laat de bouwcode van ede-in-3d draaien en schrijf per gebouw de driehoeken weg (modellen.bin + modellen.json), in de maat van die kaart.
const {chromium}=require('playwright');const fs=require('fs');
(async()=>{const b=await chromium.launch({executablePath:process.env.CHROME,args:['--enable-unsafe-webgpu','--use-angle=metal']});const p=await b.newPage();p.on('console',m=>console.log('C',m.text().slice(0,200)));p.on('pageerror',e=>console.log('E',e.message.slice(0,300)));
await p.goto('http://127.0.0.1:8391/leeg.html');
const n=await p.evaluate(async()=>{const THREE=await import('three/webgpu');const L=await import('/js/landmarks.js');const S=await import('/js/ede-landmark-sites.js');
const Te=await import('/js/terrain.js');for(const k of Object.keys(Te))if(/^load/.test(k)){try{await Te[k]();}catch(e){console.log(k,e.message);}}const Gr=await import('/js/ede-grade.js');await Gr.loadEdeGrade();const s=new THREE.Scene();const o=await L.buildLandmarks(s,{});s.updateMatrixWorld(true);
const site=new Map(S.EDE_MODELED_LANDMARKS.map(q=>[q.name,q]));
const gem=new Map();const gemiddeld=t=>{if(!t?.image)return null;if(gem.has(t))return gem.get(t);let c=null;try{const k=document.createElement('canvas');k.width=k.height=16;const x=k.getContext('2d',{willReadFrequently:true});x.drawImage(t.image,0,0,16,16);const d=x.getImageData(0,0,16,16).data;let r=0,g=0,bl=0,a=0;for(let i=0;i<d.length;i+=4){r+=d[i]*d[i+3];g+=d[i+1]*d[i+3];bl+=d[i+2]*d[i+3];a+=d[i+3];}if(a>0){c=new THREE.Color().setRGB(r/a/255,g/a/255,bl/a/255,THREE.SRGBColorSpace);c.dek=a/65280;}}catch(e){}gem.set(t,c);return c;};
const lijst=[],brok=[];const rauw={};
for(const g of o.group.children){const bx=new THREE.Box3().setFromObject(g),c=bx.getCenter(new THREE.Vector3());if(!(c.x>-2080&&c.x<1080&&c.z>-1080&&c.z<3080))continue;
 for(const deel of [0,1]){let zeil=null;g.traverse(m=>{if(m.name==='Windmill sails')zeil=m;});if(deel&&!zeil)continue;const q=site.get(g.name);const P=[],N=[],C=[],R=[],K=[],W=[],F=[];let tris=0,onb=[];
 g.traverse(m=>{if(!m.isMesh)return;let v=m;while(v&&v!==g){if(v.visible===false&&/silhouette|distant/i.test(v.name))return;v=v.parent;}if(/silhouette|distant|water mist|Christmas/i.test(m.name))return;let w=m;while(w&&w!==g&&w.name!=='Windmill sails')w=w.parent;const wiek=w&&w!==g;if(wiek!==!!deel)return;
  const ge=m.geometry,A=ge.attributes,ix=ge.index,mt=[].concat(m.material)[0];const aantal=ix?ix.count:A.position.count;const mas=Object.keys(A).find(k=>/masonry|brick/i.test(k)),fin=Object.keys(A).find(k=>/Finish$/.test(k));
  const kl=mt.color?mt.color.clone():new THREE.Color(1,1,1);const mp=gemiddeld(mt.map);if(mp){kl.multiply(mp);}
  if(!A.color&&!mp&&mt.colorNode)onb.push([m.name,Object.keys(A).join(),kl.getHexString(),mt.roughness]);
  if(mt.transparent&&(mt.opacity<.35||(mp&&mp.dek<.6)))return;
  const inst=m.isInstancedMesh?m.count:1,M=new THREE.Matrix4(),I=new THREE.Matrix4(),NM=new THREE.Matrix3(),v3=new THREE.Vector3(),n3=new THREE.Vector3(),ck=new THREE.Color();
  for(let h=0;h<inst;h++){M.copy(m.matrixWorld);if(m.isInstancedMesh){m.getMatrixAt(h,I);M.multiply(I);}NM.getNormalMatrix(M);const om=M.determinant()<0;
   for(let i=0;i<aantal;i++){let t=i;if(om){const r=i%3;t=r===1?i+1:r===2?i-1:i;}const j=ix?ix.getX(t):t;
    v3.fromBufferAttribute(A.position,j).applyMatrix4(M);P.push(v3.x,v3.y,v3.z);n3.fromBufferAttribute(A.normal,j).applyMatrix3(NM).normalize();N.push(n3.x,n3.y,n3.z);
    ck.copy(kl);if(A.color)ck.multiply(new THREE.Color(A.color.getX(j),A.color.getY(j),A.color.getZ(j)));if(m.isInstancedMesh&&m.instanceColor){const ic=new THREE.Color();m.getColorAt(h,ic);ck.multiply(ic);}
    if(A.glassTint)ck.setRGB(.03,.04,.045);C.push(ck.r,ck.g,ck.b);
    const gl=A.civicGloss?A.civicGloss.getX(j):A.glassTint?1:0;R.push(A.civicGloss?.86+(.26-.86)*gl:(A.glassTint?.2:mt.roughness??.9));
    K.push(A.glassTint||gl>.5?1:(mas&&A[mas].getX(j)>.4)?2:(fin&&A[fin].getX(j)>.4)?3:(mt.metalness>.3?4:0));
    if(A.civicWindow&&A.civicWindowGrid.getX(j)>0){W.push(A.civicWindow.getX(j),A.civicWindow.getY(j),A.civicWindow.getZ(j),A.civicWindow.getW(j),A.civicWindowGrid.getX(j),A.civicWindowGrid.getY(j),A.civicWindowGrid.getZ(j),A.civicWindowGrid.getW(j));F.push(A.civicWindowFrame.getX(j),A.civicWindowFrame.getY(j),A.civicWindowFrame.getZ(j));}
    else{W.push(0,0,0,0,0,0,0,0);F.push(0,0,0);} }
   tris+=aantal/3; }
 });
 const nv=P.length/3;if(!nv)continue;let as=null;if(deel){const pp=new THREE.Vector3().setFromMatrixPosition(zeil.matrixWorld),aa=new THREE.Vector3(0,0,1).transformDirection(zeil.matrixWorld);as=[...pp.toArray(),...aa.toArray()];}const f=new Float32Array(nv*22);for(let i=0;i<nv;i++){f.set([P[i*3],P[i*3+1],P[i*3+2],N[i*3],N[i*3+1],N[i*3+2],C[i*3],C[i*3+1],C[i*3+2],R[i],K[i]],i*22);f.set(W.slice(i*8,i*8+8),i*22+11);f.set(F.slice(i*3,i*3+3),i*22+19);}
 let voet=[];if(q&&!deel)try{voet=S.modeledLandmarkFootprints(q).map(v=>({o:v.outer.map(a=>[a.x,a.z]),h:(v.holes||[]).map(r=>r.map(a=>[a.x,a.z]))}));}catch(e){}
 lijst.push({as,naam:g.name+(deel?' (wieken)':''),id:q?.id||null,wijk:q?.district,weg:q?.road,hoogte:q?.height,bag:q?.bagIds||[],excl:[q?.osmId,...(q?.annexOsmIds??[]),...(q?.excludeOsmIds??[])].filter(Boolean),voet,nv,onb,bx:[bx.min.x,bx.min.y,bx.min.z,bx.max.x,bx.max.y,bx.max.z]});brok.push(f);}}
window.__b=brok;return lijst;});
const fd=fs.openSync('werk/modellen.bin','w');for(let i=0;i<n.length;i++){const s=await p.evaluate(async i=>{const u=new Uint8Array(__b[i].buffer);let r='';for(let k=0;k<u.length;k+=32768)r+=String.fromCharCode.apply(null,u.subarray(k,k+32768));return btoa(r);},i);fs.writeSync(fd,Buffer.from(s,'base64'));}
fs.closeSync(fd);fs.writeFileSync('werk/modellen.json',JSON.stringify(n));console.log(n.length,'modellen',n.reduce((a,m)=>a+m.nv,0)/3,'driehoeken');for(const m of n)if(m.onb.length)console.log(m.naam,JSON.stringify(m.onb).slice(0,300));console.log(n.filter(m=>!m.id).map(m=>m.naam).join(' | '));await b.close();})().catch(e=>{console.log('FOUT',e.stack.slice(0,1500));process.exit(1)});
