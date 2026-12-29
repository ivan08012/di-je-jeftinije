// Radi u pozadini: ucitava cijene, trazi, racuna kosaricu.
'use strict';
let SVE=true,SL,M,N,K,NI,BR,QV,QU,EX,BLOB,OFF,L=[],HI={},KEY,VOC=null;
const td=new TextDecoder();
// Na Androidu zahtjevi iz radnika ne dolaze do aplikacije nego idu na internet, pa datoteke umjesto njega dohvaća stranica.
let brD=0;const cekD=new Map(),dohvati=(u,o)=>MR?izMreze(u):typeof location==='undefined'||location.hostname!=='app.local'?fetch(u,o):new Promise((da,ne)=>{cekD.set(++brD,[da,ne]);postMessage({daj:brD,u})});
function evo(d){const[da,ne]=cekD.get(d.evo);cekD.delete(d.evo);d.b?da(new Response(d.b,{status:d.s})):ne(Error(d.g))}
// Stranica na internetu: cijene su u mapi s oznakom. Preuzete ostaju spremljene u pregledniku, pa se sljedeći put otvore odmah i rade i bez interneta.
let MR=null;const CK='cijene-',G='podaci/gotovo',NEMA='Ne mogu do interneta. Provjeri vezu i pokušaj ponovno.';
async function izMreze(u){
  const c=MR.c,h=c&&await c.match(u).catch(()=>null);if(h)return h;
  let r;try{r=await fetch(u)}catch{throw Error(NEMA)}if(!r.ok||!c)return r;
  const b=await r.arrayBuffer();try{await c.put(u,new Response(b))}catch{MR.c=null}return new Response(b)}
const otvori=async k=>{try{return await caches.open(CK+k)}catch{return null}},obrisi=async f=>{try{for(const k of await caches.keys())if(k.startsWith(CK)&&f(k.slice(CK.length)))await caches.delete(k)}catch{}};
// Samo potpuno preuzete verzije, od najnovije. Oznaka se upisuje zadnja.
async function spremljene(){const o=[];try{for(const k of await caches.keys())if(k.startsWith(CK)){const g=await(await caches.open(k)).match(G);if(g)o.push(await g.json())}}catch{}return o.sort((a,b)=>a.oz<b.oz?1:-1)}
async function zadnje(){let r;try{r=await fetch('podaci/zadnje.json',{cache:'no-store'})}catch{throw Error(NEMA)}if(!r.ok)throw Error('Ne mogu učitati cijene ('+r.status+'). Pokušaj ponovno za nekoliko minuta.');const j=await r.json();if(j.v!==1)throw Error('Ne mogu pročitati nove cijene. Osvježi stranicu da dobiješ novu verziju.');return{oz:j.oz,datum:j.datum,vel:j.vel,baza:/^https:/.test(j.baza)?j.baza:'podaci/'+j.baza}}
const dijelovi=m=>['proizvodi.bin','slike.bin',...m.lanci.flatMap(l=>['c_'+l.id+'.bin','h_'+l.id+'.bin'])];
// Preuzme cijelu verziju u spremnik preglednika. Vraća false ako preglednik ne da spremati.
async function preuzmi(j){const c=await otvori(j.oz);if(!c)return false;const uz=async u=>{let r=await c.match(u);if(!r){for(let i=0;;i++)try{r=await fetch(u);break}catch(e){if(i>1)throw e;await new Promise(g=>setTimeout(g,1500*(i+1)))}if(!r.ok)throw Error('Ne mogu učitati '+u+' ('+r.status+')');const b=await r.arrayBuffer();await c.put(u,new Response(b));r=new Response(b)}return r};
  const m=await(await uz(j.baza+'meta.json')).json(),red=dijelovi(m);await Promise.all([0,1,2,3].map(async()=>{while(red.length)await uz(j.baza+red.shift()+'?v='+m.oz)}));await c.put(G,new Response(JSON.stringify(j)));return true}
// ceka = oznaka verzije zbog koje je stranica osvježena. Privatni način zna izbaciti upravo preuzeto; tada ne vraćaj stare cijene nego uzmi nove s interneta.
async function izInterneta(ceka){
  const sve=await spremljene();if(ceka&&!(sve[0]?.oz>=ceka))try{return await sMreze()}catch(e){console.warn(e);L=[];HI={}}
  for(const j of sve)try{MR={c:await otvori(j.oz)};await ucitaj(j.baza);M.spremljeno=true;obrisi(k=>k<j.oz);return}catch(e){console.warn('spremljene cijene su oštećene',e);L=[];HI={};await obrisi(k=>k===j.oz)}
  return sMreze()}
async function sMreze(){
  const j=await zadnje();MR={c:await otvori(j.oz)};await ucitaj(j.baza);const c=MR.c;if(c)preuzmi(j).then(()=>obrisi(k=>k!==j.oz)).catch(()=>{})}
// Ima li novijih cijena od učitanih; uz daj=true ih odmah i preuzme.
async function nove(daj){const j=await zadnje();if(!M||j.oz<=(M.oz||''))return{ima:false};if(!daj)return{ima:true,...j};const s=await preuzmi(j).catch(e=>{throw/quota/i.test(e.name)?Error('Na uređaju nema mjesta za nove cijene.'):Error(NEMA)});return{ima:true,preuzeto:s,...j}}
async function raspakiraj(u){
  const r=await dohvati(u); if(r.status===409){typeof postMessage==='function'&&postMessage({staro:1});throw Error('Ne mogu učitati cijene jer su se upravo osvježile')} if(!r.ok) throw Error('Ne mogu učitati '+u+' ('+r.status+')');
  let b=new Uint8Array(await r.arrayBuffer());
  if(b[0]===31&&b[1]===139&&typeof DecompressionStream==='undefined')throw Error(typeof location!=='undefined'&&location.hostname==='app.local'?'Preglednik je prestar. U Trgovini Play ažuriraj „Android System WebView”.':'Preglednik je prestar. Ažuriraj ga, a na iPhoneu ažuriraj iOS barem na 16.4.');
  if(b[0]===31&&b[1]===139) b=new Uint8Array(await new Response(new Blob([b]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer());
  return b;
}
const ZN={'č':'c','ć':'c','š':'s','ž':'z','đ':'d','ä':'a','ö':'o','ü':'u','é':'e','è':'e','á':'a','ñ':'n','ß':'ss','ô':'o','ê':'e','à':'a','ó':'o','í':'i','ç':'c','â':'a','î':'i','ë':'e'};
const norm=s=>s.toLowerCase().replace(/[^\x00-\x7f]/g,c=>ZN[c]||' ').replace(/[^a-z0-9]+/g,' ').trim();
function vi(b,o,n,T){const a=new (T||Uint32Array)(n);let v=0,m=1,j=0;for(;j<n;o++){const c=b[o];v+=(c&127)*m;if(c&128)m*=128;else{a[j++]=v;v=0;m=1}}return a}
function lanac(b,i){
  const h=b[0]|b[1]<<8|b[2]<<16|b[3]<<24,H=JSON.parse(td.decode(b.subarray(4,4+h)));let o=4+h;const p=H.d.map(x=>{const q=o;o+=x;return q});
  const g=vi(b,p[0],H.n);for(let j=1;j<H.n;j++)g[j]+=g[j-1];
  const f=vi(b,p[1],H.n),st=new Uint32Array(H.n+1),sum=new Uint8Array(H.n);for(let j=0;j<H.n;j++){sum[j]=f[j]&1;st[j+1]=st[j]+(f[j]>>1)}
  const cj=vi(b,p[2],H.g),rg=vi(b,p[3],H.g);for(let j=0;j<H.g;j++)if(rg[j])rg[j]+=cj[j]; // u datoteci je razlika do redovne cijene
  return{i,n:H.n,S:H.S,w:(H.S+7)>>3,g,st,sum,c:cj,r:rg,s:vi(b,p[4],H.g),sets:b.slice(p[5],p[5]+H.d[5]),ns:H.sets,on:true};
}
async function ucitaj(baza){
  M=await(await dohvati(baza+'meta.json',{cache:'no-store'})).json(); const v='?v='+(M.oz||M.datum); let n=0; const uk=M.lanci.length+1,kr=()=>postMessage({napredak:++n/uk});
  const [t]=await Promise.all([raspakiraj(baza+'proizvodi.bin'+v).then(b=>{kr();return td.decode(b)}),(async()=>{const red=M.lanci.map((_,i)=>i);await Promise.all([0,1,2,3].map(async()=>{while(red.length){const i=red.shift();L[i]=lanac(await raspakiraj(baza+'c_'+M.lanci[i].id+'.bin'+v),i);kr()}}))})()]);
  const l=t.split('\n');N=l.length;KEY=new Array(N);NI=new Array(N);BR=new Array(N);QV=new Float32Array(N);QU=new Uint8Array(N);OFF=new Uint32Array(N+1);K=new Map();const d=new Array(N);let o=0;
  for(let i=0;i<N;i++){const r=l[i].split('\t');KEY[i]=r[0];K.set(r[0],i);NI[i]=r[1];BR[i]=r[2];const q=/^([\d.e-]+)(kg|l|kom)$/.exec(r[3]);if(q){QV[i]=+q[1];QU[i]={kg:1,l:2,kom:3}[q[2]]}d[i]=' '+norm(r[1]+' '+r[2])+' |'+(r[4]?' '+r[4]:'')+' \n';OFF[i]=o;o+=d[i].length}
  OFF[N]=o;BLOB=d.join('');M.baza=baza;SL=new Map();
  try{const B={f:'openfoodfacts',b:'openbeautyfacts',p:'openproductsfacts',a:'openpetfoodfacts'};for(const r of td.decode(await raspakiraj(baza+'slike.bin'+v)).split('\n')){const[g,s,d]=r.split('\t');if(s)SL.set(+g,(d?'~':'')+'https://images.'+B[s[0]]+'.org/images/products/'+s.slice(1))}}catch(e){}
}
const red=(c,g)=>{let a=0,b=c.n-1;while(a<=b){const m=(a+b)>>1,x=c.g[m];if(x===g)return m;x<g?a=m+1:b=m-1}return -1};
const km=(a,b)=>{const r=Math.PI/180,x=Math.sin((b[1]-a[1])*r/2)**2+Math.cos(a[1]*r)*Math.cos(b[1]*r)*Math.sin((b[2]-a[2])*r/2)**2;return 12742*Math.asin(Math.sqrt(x))};
const KRUG=[0,5,10,20,40];
function podrucje({grad,km:rad,iskljuceni}){
  SVE=!grad;const gi=grad?M.gradovi.findIndex(g=>g[0]===grad):-1,G=M.gradovi[gi],br=KRUG.map(()=>0),poL=[];let n=0;
  for(const c of L){const z=M.lanci[c.i];c.on=!(iskljuceni||[]).includes(z.id);c.svugdje=z.id==='dm'||z.ducani.filter(d=>M.gradovi[d[1]][0]==='Nepoznato').length>z.ducani.length/2;c.mask=new Uint8Array(c.w);c.lok=[];
    let m=0;
    // Radijus 0 je samo odabrano mjesto; drugo mjesto nikad nije na udaljenosti 0. Nepoznato mjesto ne daje nijedan dućan, a ne cijelu zemlju.
    z.ducani.forEach((d,s)=>{let u=SVE||c.svugdje?0:1e9;if(G&&!c.svugdje){const D=M.gradovi[d[1]];if(d[1]===gi)u=0;else if(G.length>1&&D.length>1)u=Math.max(.1,km(G,D));if(c.on)KRUG.forEach((r,i)=>{if(u<=r)br[i]++})}if(u<=(rad||0)){m++;if(c.on){c.mask[s>>3]|=1<<(s&7);c.lok.push([s,u])}}});
    poL[c.i]=c.svugdje?-1:m;if(c.on&&(SVE||!c.svugdje))n+=m;c.on=c.lok.length>0;c.sve=c.lok.length===c.S;c.ima=new Uint8Array(c.ns+1);c.ima[0]=1;
    if(c.on)for(let k=0;k<c.ns;k++){if(c.sve){c.ima[k+1]=1;continue}for(let w=0,o=k*c.w;w<c.w;w++)if(c.sets[o+w]&c.mask[w]){c.ima[k+1]=1;break}}}
  return{ducana:n,lanaca:L.filter(c=>c.on&&(SVE||!c.svugdje)).length,br,poL};
}
const uSetu=(c,k,s)=>k===0||(c.sets[(k-1)*c.w+(s>>3)]>>(s&7)&1)===1;
// broj ducana u podrucju s tom cijenom
function brDuc(c,k){if(c.bd===undefined||c.bdm!==c.mask){c.bd=new Int32Array(c.ns+1).fill(-1);c.bdm=c.mask}if(c.bd[k]<0){let n=0;if(!k)n=c.lok.length;else for(let w=0,o=(k-1)*c.w;w<c.w;w++){let x=c.sets[o+w]&c.mask[w];while(x){n++;x&=x-1}}c.bd[k]=n}return c.bd[k]}
// za cijelu Hrvatsku ne isticemo lokalne lance ni cijenu iz jednog-dva ducana
const siroko=(c,j)=>!SVE||c.S>=20&&brDuc(c,c.s[j])>=Math.min(5,c.S*.05)||c.svugdje;
function najLanac(c,g){if(!c.on)return -1;const r=red(c,g);if(r<0)return -1;let b=-1;for(let j=c.st[r];j<c.st[r+1];j++)if(c.ima[c.s[j]]&&(b<0||c.c[j]<c.c[b]))b=j;return b}
function sazetak(g){let b=null,n=0;for(const x of L){if(!x.on)continue;const r=red(x,g);if(r<0)continue;let a=-1,f=0;for(let j=x.st[r];j<x.st[r+1];j++){if(!x.ima[x.s[j]])continue;const q=siroko(x,j)?1:0;if(a<0||q>f||q===f&&x.c[j]<x.c[a]){a=j;f=q}}if(a<0)continue;n++;const s=x.sum[r],o=(s?0:2)+f,p=x.c[a];if(!b||o>b.o||o===b.o&&p<b.p)b={o,l:x.i,p,r:x.r[a],sum:s,bd:brDuc(x,x.s[a])}}
  return b&&{sl:SL.get(g),g,k:KEY[g],ime:NI[g],marka:BR[g],q:QV[g],u:QU[g],n,...b,jm:QV[g]?b.p/QV[g]:0}}
const OPIS=new Set('kom kg rfz rinf rinfuza pak pvc pet lim razred klasa svjeze svjeza svjezi domace domaca domaci hrvatska trajno trajna obicno obican extra konzum spar plodine kaufland lidl tommy'.split(' '));
// rijeci koje znace da to nije sama namirnica nego ukras, posuda, igracka ili okus
const NIJE=/ (stiropor\w*|ukras\w*|dekor\w*|igrack\w*|kalup\w*|stalak|stalci|privjes\w*|bojank\w*|magnet\w*|naljepnic\w*|slagalic\w*|puzzle|plis\w*|kostim|posud\w*|kutij\w*|zdjel\w*|pisanic\w*|uskrs\w*|bozicn\w*|svijec\w*|sampon|sapun|gel|miris\w*|osvjeziv\w*|cetk\w*|rezac|drzac|otvarac|cjedilo|zlic\w*|salica|solja|casa|case|boca prazna|hrana za pse|hrana za macke|za pse|za macke|macke|pse|jastuk|carape|majica|pokrivac|krema za|mlijeko za tijelo|losion|maska) /g;
// sto covjek obicno NE misli kad napise samo ime namirnice
const OSIM={kav:'divka|cikorij|kneipp|inst |3u1|3in1|2u1|2in1|3 u 1|2 u 1|to go|leden|instant|kapsul|cappuc|bijel|zamjen|bezkof|protein|latte|napitak|mocha',jaj:'kuhan|prepeli|plasti|cokol|kinder|bjelan|prah|pasterizir|tekuc|drven',mlijek:'prah|kondenz|zgusnut|cokol|cok |tijelo|kokos|badem|soj|zoben|rizin|kozje|ovcje|jagod|vanil|cisc|lice|kakao|banan|krem',pile:'zele|umak|mlinc|pommes|poriluk|povrc|riz|curry|rucak|salat|sal |juh|paste|pasti|kasic|hran|nudl|whisk|felix|maggi|podravk|mortad|hreno|paris|pariz|kobas|nagg|nugg|medalj|pohan|panir|pecen|kocka|kock|sunk|dimlj|burg|cevap|snac|namaz|narez|slanin|dime|posebn|gril|temelj|pahulj|u |sa ',jogurt:'voc|vanil|jagod|visnj|breskv|cokol|grck|malin|borov|limun|kokos|kozji|muesli|musli|preljev|smrznut',secer:'prah|vanil|smed|trs|kokos|breza|tekuc|kandis|dekor|kock',brasn:'kukuruz|heljd|razen|kokos|badem|zoben|integr|pirov|rizin|soj|bezglut|slanut|crn',maslac:'kikirik|zacin|bilje|badem|kakao|cesnj|karite|body|shea',banan:'cips|susen|baby|kas|sok|sljez',krumpir:'slatki|pire|cips|pommes|smrz|salat|kroket|pahulj|stapic|skrob|w[ei]dg|przen|blanjal|gulic',voda:'toalet|micel|destil|kolonj|usta|kokos|ruz|glac|vitamin',sol:'kup|perilic|stopal|himal|aromat|zacin|cesnj|bilj',sir:'namaz|topljen|desert|parmez|plav|kozji|ovcj|snack|grill|dimljen|feta|mozz|vegan',ulj:'motor|semi|sae|10w|5w|15w|hidraul|eter|kupanj|tijel|masaz|lanc|kos|bucin|sezam|lanen|kokos|badem|ricin|sprej|bebe|beb',riz:'napit|keks|vaf|krek|mlijec|pahulj|puding|kasic|salat|gotov',kruh:'mrvic|cips|toster|krusne|bezglut|prepec|hamburg',rajcic:'susen|pelat|sok|koncentr|umak|pire|pasir|kecap|sjem|konz|sjeck'};
for(const k in OSIM)OSIM[k]=RegExp(' ('+OSIM[k]+')\\w*','g');
const nije=(red,upit,t0)=>{const m=[...(red.match(NIJE)||[]),...(OSIM[t0]&&red.match(OSIM[t0])||[])];return m.some(x=>!upit.includes(x.trim().slice(0,4)))};
const PRED=/^( (svjez\w*|domac\w*|hrvatsk\w*|bijel\w*|bio|eko|extra|k|s|classic|plus|budget))+$/;
const NAST=/^(|[aeiou]|om|em|og|ih|im|oj|ama|ima|ov[aei]|ev[aei]|ne|na|ni|ci|ce|ca)$/;
const korijen=w=>w.length>=4&&/[aeiou]$/.test(w)&&!/^\d/.test(w)?w.slice(0,-1):w;
function rasclani(q){
  let v=0,u=0;q=q.toLowerCase().replace(/(\d+(?:[.,]\d+)?)\s*(kg|dag|dkg|g|gr|ml|dl|cl|litra|litre|litara|lit|l|kom|komada)(?![a-zčćšžđ])/g,(_,n,j)=>{const T={kg:[1,1],dag:[1,.01],dkg:[1,.01],g:[1,.001],gr:[1,.001],ml:[2,.001],cl:[2,.01],dl:[2,.1],kom:[3,1],komada:[3,1]}[j]||[2,1];u=T[0];v=parseFloat(n.replace(',','.'))*T[1];return' '});
  const w=norm(q).split(' ').filter(x=>x&&!['i','u','za','s','sa','od','na'].includes(x)).slice(0,8);if(w[0]==='piletina'){w[0]='pile';return{w,t:['pile',...w.slice(1).map(korijen)],v,u}}return{w,t:w.map(korijen),v,u};
}
function pogodi(R,strogo){ // [gid, bodovi]
  const o=[],t=R.t,upit=' '+R.w.join(' ')+' ';if(!t.length)return o;let gl=0;t.forEach((x,i)=>{if(x.length>t[gl].length)gl=i});const tr=' '+t[gl];let p=BLOB.indexOf(tr),g=0;
  while(p>=0){let a=g,b=N-1;while(a<b){const m=(a+b+1)>>1;OFF[m]<=p?a=m:b=m-1}g=a;const e=OFF[g+1],red=BLOB.slice(OFF[g],e),cr=red.indexOf('|');
    if(!R.v||(QU[g]===R.u&&Math.abs(QV[g]-R.v)<=R.v*.02)){let s=0,ok=true;
      for(let i=0;i<t.length&&ok;i++){const x=red.indexOf(' '+t[i]);if(x<0||(strogo&&x>cr)){ok=false;break}
        if(x>cr){s+=.2;continue}const kraj=red.indexOf(' ',x+1),rij=red.slice(x+1,kraj);if(strogo&&rij!==R.w[i]&&(!NAST.test(rij.slice(t[i].length))||t[i]==='sir'&&rij==='sirni')){ok=false;break}s+=1.5;if(rij===R.w[i])s+=2.5;else if(rij.length-t[i].length<=2)s+=1.6;
        if(i===0){if(x===0||PRED.test(red.slice(0,x)))s+=3;else s-=Math.min(2,x/18);if(red.startsWith(' za ',kraj))s-=3}}
      if(ok){const im=red.slice(1,cr).split(' ').filter(x=>x.length>2&&!/\d/.test(x)&&!OPIS.has(x)).length;const pk=Math.min(1,t.length/Math.max(1,im));if(red.startsWith(' display'))s-=6;if(nije(red.slice(0,cr)+' ',upit,t[0])){if(strogo)s=-99;else s-=2.5}if(s>-90)o.push([g,s+2.4*pk+(pk===1?1.5:0),s,pk])}}
    p=BLOB.indexOf(tr,e-1)}
  return o;
}
function razmak(a,b){ // broj tipfelera (umetnuto, izostavljeno, krivo ili zamijenjeno slovo)
  let p=null,r=[...Array(b.length+1).keys()];for(let i=1;i<=a.length;i++){const n=[i];for(let j=1;j<=b.length;j++){n[j]=Math.min(r[j]+1,n[j-1]+1,r[j-1]+(a[i-1]!==b[j-1]));if(p&&j>1&&a[i-1]===b[j-2]&&a[i-2]===b[j-1])n[j]=Math.min(n[j],p[j-2]+1)}p=r;r=n}return r[b.length]}
const cesto=x=>{let n=0,p=-1;const s=' '+korijen(x);while(n<400&&(p=BLOB.indexOf(s,p+1))>=0)n++;return n};
const ISTO={mljeko:'mlijeko',mlijko:'mlijeko',mleko:'mlijeko',hljeb:'kruh',kokakola:'coca cola',koka:'coca',vegete:'vegeta',tojletni:'toaletni'};
function slicno(w){if(!VOC){const m=new Map();for(let g=0;g<N;g++)for(const x of BLOB.slice(OFF[g],OFF[g+1]).split('|')[0].split(' '))if(x.length>3&&!/\d/.test(x))m.set(x,(m.get(x)||0)+1);VOC=[...m].filter(x=>x[1]>4)}
  let b=null,bs=9;for(const[x,n]of VOC){if(x===w||Math.abs(x.length-w.length)>2)continue;const s0=razmak(w,x),s=s0-Math.min(.9,Math.log10(n)/4)-(x[0]===w[0]?.3:0);if(s0<=(w.length>6?2:1)&&s<bs){bs=s;b=x}}return b}
function trazi({q,red:sort='bitno',od=0,do:kol=40}){
  const cif=q.replace(/\s/g,'');if(/^\d{8,14}$/.test(cif)){const z=cif.replace(/^0+/,''),k=[cif,z.padStart(8,'0'),z.padStart(13,'0')].find(x=>K.has(x));const s=k&&sazetak(K.get(k));return{ukupno:s?1:0,r:s?[s]:[],barkod:true,poznat:!!k}}
  let R=rasclani(q),h=pogodi(R),isp=null;
  if(h.length<60&&R.w.length){
    const probaj=(w,ko,bar)=>{if(w.join()===R.w.join()&&ko===korijen)return false;const r2={...R,w,t:w.map(ko)},h2=pogodi(r2);if(h2.length<bar)return false;h=h2;R=r2;return true};
    const w=R.w.flatMap(x=>{if(ISTO[x])return ISTO[x].split(' ');if(x.length<4||/\d/.test(x))return[x];const n=cesto(x);if(n>=60)return[x];const s=slicno(x);return[s&&s!==x&&cesto(s)>=Math.max(8,n*12)?s:x]});
    if(probaj(w,korijen,h.length*5+3))isp=w.join(' ');
    else if(!h.length)probaj(R.w,x=>x.length>4&&!/\d/.test(x)?x.slice(0,-2):x,1); // padezi i mnozina: bataci, batak
  }
  h.sort((a,b)=>b[1]-a[1]);const o=[];for(const[g,s]of h.slice(0,6000)){const x=sazetak(g);if(x){x.s=s+Math.min(x.n,8)*.4+(x.u&&x.q>=.2&&x.q<=3||x.u===3&&x.q>=6?.6:0)-(x.sum?2:0);o.push(x)}}
  // cijena po kg ili l jako iznad uobicajene obicno je veliko pakiranje za ugostitelje ili kriva kolicina
  {const v=[[],[],[],[]],T=[...o].sort((a,b)=>b.s-a.s).slice(0,60);for(const x of T)if(x.jm)v[x.u].push(x.jm);const m=v.map(a=>a.length>5?a.sort((x,y)=>x-y)[a.length>>1]:0);for(const x of o)if(x.jm&&m[x.u]){const k=x.jm/m[x.u];if(k>3||k<.2)x.s-=2.5;else if(k>2)x.s-=1}}
  if(sort==='cijena'||sort==='jm'){const mx=o.reduce((a,x)=>Math.max(a,x.s),0);const f=o.filter(x=>x.s>=mx-5&&!x.sum&&(sort==='cijena'||x.jm));if(sort==='cijena')f.sort((a,b)=>a.p-b.p);else{const n=[0,0,0,0];f.forEach(x=>n[x.u]++);const u=n.indexOf(Math.max(...n));f.sort((a,b)=>(a.u!==u)-(b.u!==u)||a.jm-b.jm)}return{ukupno:f.length,r:f.slice(od,od+kol),isp,R}}
  o.sort((a,b)=>b.s-a.s||a.p-b.p);return{ukupno:o.length,r:o.slice(od,od+kol),isp,R};
}
function ducani(c,k,max=60){const o=[];for(const[s,d]of c.lok)if(uSetu(c,k,s)){const D=M.lanci[c.i].ducani[s];o.push([D[0],M.gradovi[D[1]][0],Math.round(d)])}o.sort((a,b)=>a[2]-b[2]||a[1].localeCompare(b[1],'hr'));return{n:o.length,p:o.slice(0,max)}}
// Iz povijesti lanca procita samo jedan proizvod; cijela tablica bi u memoriji zauzela visestruko vise.
function stupac(b,n,D,r){const o=[];let p=0,k=0;for(let d=0;d<D;d++){for(const t=d*n+r;k<t;k++)while(b[p++]>127);let x=0,m=1,y;do{y=b[p++];x+=(y&127)*m;m*=128}while(y>127);k++;if(!(x>=0))throw Error('povijest');o.push(x)}return o}
async function detalj(k){
  const g=K.get(k);if(g===undefined)return null;const z={g,k,sl:SL.get(g),ime:NI[g],marka:BR[g],q:QV[g],u:QU[g],l:[],dani:[...M.dani,M.datum]};
  for(const c of L){const j=najLanac(c,g);if(j<0)continue;const r=red(c,g);let mx=0;for(let i=c.st[r];i<c.st[r+1];i++)if(c.ima[c.s[i]])mx=Math.max(mx,c.c[i]);
    let po=null;if(M.dani.length)try{const id=M.lanci[c.i].id;HI[id]=HI[id]||raspakiraj(M.baza+'h_'+id+'.bin?v='+(M.oz||M.datum));const h=stupac(await HI[id],c.n,M.dani.length,r);let nb=-1,bn=-1;for(let i=c.st[r];i<c.st[r+1];i++){let n=0;if(!c.s[i])n=c.S;else for(let w=0,o=(c.s[i]-1)*c.w;w<c.w;w++){let x=c.sets[o+w];while(x){n++;x&=x-1}}if(n>nb||n===nb&&c.c[i]<bn){nb=n;bn=c.c[i]}}
      po=h.map(x=>{return x===1?null:x===0?bn:bn+((x-1)&1?-(x>>1):(x-1)/2)});po.push(bn)}catch(e){HI={}}
    z.l.push({l:c.i,p:c.c[j],r:c.r[j],mx,sum:c.sum[r],d:ducani(c,c.s[j]),po,nep:c.svugdje})}
  z.l.sort((a,b)=>a.sum-b.sum||a.p-b.p);if(SVE){const v=x=>M.lanci[x.l].ducani.length>=20&&x.d.n>=3||x.nep;z.naj=z.l.find(x=>!x.sum&&v(x))?.l}else z.naj=z.l.find(x=>!x.sum)?.l;0;return z;
}
function bilo(s){ // svi proizvodi koji razumno odgovaraju opisu
  const R=rasclani(s.q);let h=pogodi(R,true).filter(a=>!(s.x||[]).includes(KEY[a[0]]));if(!h.length)return[];const mx=h.reduce((a,x)=>Math.max(a,x[2]),0);h=h.filter(a=>a[2]>=mx-1.3);
  if(!R.v&&h.length){const lanaca=l=>L.filter(c=>c.on&&l.some(a=>red(c,a[0])>=0)).length,svi=lanaca(h);for(const p of[1,.5,.33]){const f=h.filter(a=>a[3]>=p);if(f.length&&lanaca(f)>=Math.max(3,svi*.6)){const ne=L.filter(c=>c.on&&!f.some(a=>red(c,a[0])>=0));h=f.concat(h.filter(a=>a[3]<p&&a[3]>=.15&&ne.some(c=>red(c,a[0])>=0)));break}}
    const n=[0,0,0,0];h.forEach(a=>n[QV[a[0]]?QU[a[0]]:0]++);const u=n.indexOf(Math.max(...n)); // najcesca mjera; ostalo se ne moze usporediti
    if(h.length>4&&n[u]>h.length*.6){h=h.filter(a=>(QV[a[0]]?QU[a[0]]:0)===u||u!==3&&!QV[a[0]]);if(u){const v=h.map(a=>QV[a[0]]).sort((a,b)=>a-b),m=v[v.length>>1]*.6;h=h.filter(a=>!QV[a[0]]||QV[a[0]]>=m)}}}
  if(h.length>6){const c=h.slice(0,1500).map(a=>[a,sazetak(a[0])]),v=c.filter(x=>x[1]?.jm).map(x=>x[1].jm).sort((a,b)=>a-b);if(v.length>5){const m=v[v.length>>1];h=c.filter(x=>!x[1]?.jm||x[1].jm>m*.13&&x[1].jm<m*3.5).map(x=>x[0])}}
  return h.map(a=>a[0]);
}
function kosarica(st){
  // stavka: {k,n} odredeni proizvod ili {q,n,x:[izuzeti]} bilo koji koji odgovara upitu
  const kand=st.map(s=>{if(s.k)return K.has(s.k)?[K.get(s.k)]:[];return bilo(s)});
  const sve=[];
  for(const c of L){if(!c.on||SVE&&c.S<20)continue;const rd=kand.map(a=>a.map(g=>red(c,g)).filter(r=>r>=0&&!(c.sum[r]&&a.length>1)));if(!rd.some(a=>a.length))continue;
    for(const[s,d]of c.lok){let uk=0,ima=0;const p=rd.map((a,i)=>{let b=0,bg=-1;for(const r of a)for(let j=c.st[r];j<c.st[r+1];j++)if((!b||c.c[j]<b)&&(c.c[j]>5||a.length<2)&&uSetu(c,c.s[j],s)){b=c.c[j];bg=c.g[r]}if(b){ima++;uk+=b*st[i].n}return b?[b,bg]:null});if(ima)sve.push({l:c.i,s,d,uk,ima,p})}}
  const cmp=(a,b)=>b.ima-a.ima||a.uk-b.uk||a.d-b.d;sve.sort(cmp);
  const op=x=>{const D=M.lanci[x.l].ducani[x.s];return{l:x.l,adr:D[0],grad:M.gradovi[D[1]][0],d:Math.round(x.d),nep:L[x.l].svugdje,uk:x.uk,ima:x.ima,p:x.p.map(y=>y&&{c:y[0],k:KEY[y[1]],ime:NI[y[1]]})}};
  const vid=new Set(),naj=[];for(const x of sve)if(!vid.has(x.l)){vid.add(x.l);naj.push(x)}
  const T=[...new Set([...naj,...sve.slice(0,40)])].slice(0,70);let par=null;
  for(let i=0;i<T.length;i++)for(let j=i+1;j<T.length;j++){if(T[i].l===T[j].l)continue;let uk=0,ima=0;for(let k=0;k<st.length;k++){const a=T[i].p[k],b=T[j].p[k],m=a&&b?Math.min(a[0],b[0]):a?a[0]:b?b[0]:0;if(m){ima++;uk+=m*st[k].n}}if(!par||ima>par.ima||ima===par.ima&&uk<par.uk)par={ima,uk,i,j}}
  let P=null;if(par&&naj[0]&&(par.ima>naj[0].ima||par.uk<naj[0].uk)){const a=op(T[par.i]),b=op(T[par.j]);P={uk:par.uk,ima:par.ima,a,b,kod:st.map((_,k)=>{const x=a.p[k],y=b.p[k];return x&&(!y||x.c<=y.c)?0:y?1:-1})}}
  return{ukupno:st.length,l:naj.slice(0,20).map(op),par:P,nema:kand.map(a=>!a.some(g=>L.some(c=>najLanac(c,g)>=0)))};
}
function akcije({l=-1,od=0,po=0}){
  const br={};
  const o=[];for(const c of L){if(!c.on||l>=0&&c.i!==l)continue;for(let r=0;r<c.n;r++){if(c.sum[r])continue;let b=-1;for(let j=c.st[r];j<c.st[r+1];j++)if(c.r[j]&&c.ima[c.s[j]]&&siroko(c,j)&&(b<0||c.c[j]<c.c[b]))b=j;if(b<0)continue;const p=1-c.c[b]/c.r[b];if(p<.15||p>.8)continue;o.push([c.g[r],p,c.i,c.c[b],c.r[b]])}}
  const vid=new Set(),f=[];o.sort((a,b)=>a[0]-b[0]);const bd=x=>x[1]*4-Math.log10(x[0]+300);o.sort((a,b)=>bd(b)-bd(a));
  for(const x of o){if(vid.has(x[0])||po&&br[x[2]]>=po)continue;const s=sazetak(x[0]);if(!s||s.p<x[3])continue;vid.add(x[0]);br[x[2]]=(br[x[2]]||0)+1;f.push({...s,p:x[3],r:x[4],l:x[2],post:Math.round(x[1]*100)});if(f.length>=(po?12:od+40))break}
  return{r:f.slice(od),jos:f.length>=od+40};
}
const F={nove,ucitaj:async b=>{for(let i=0;;i++)try{await(b.net?izInterneta(b.ceka):ucitaj(b));break}catch(e){if(i<4&&/osvježile$/.test(e.message)){L=[];HI={};await new Promise(r=>setTimeout(r,700));continue}console.error(e);throw/^(Ne mogu|Preglednik)/.test(e.message||'')?e:Error('Datoteka s cijenama je oštećena. Pokušaj ponovno'+(b.net?'.':', a ako ne pomogne, ponovno instaliraj aplikaciju.'))}return M},podrucje,trazi,detalj,kosarica,akcije,sazetci:k=>k.map(x=>K.has(x)?sazetak(K.get(x))||{k:x,ime:NI[K.get(x)],nema:1}:{k:x,nema:2})};
if(typeof postMessage==='function'&&typeof importScripts==='function')onmessage=async e=>{if(e.data.evo)return evo(e.data);const{id,f,a}=e.data;try{postMessage({id,r:await F[f](a)})}catch(x){postMessage({id,g:x.message||String(x)})}};
if(typeof module!=='undefined')module.exports=F;
