'use strict';
// Cita EAN-13, UPC-A i EAN-8 iz sive slike, pod bilo kojim kutom. Povrat: brojke ili null.
const ocitaj=(()=>{
  const S=[[3,2,1,1],[2,2,2,1],[2,1,2,2],[1,4,1,1],[1,1,3,2],[1,2,3,1],[1,1,1,4],[1,3,1,2],[1,2,1,3],[3,1,1,2]],G=S.map(a=>[...a].reverse()),PP=['LLLLLL','LLGLGG','LLGGLG','LLGGGL','LGLLGG','LGGLLG','LGGGLL','LGLGLG','LGLGGL','LGGLGL'];
  const zbroj=k=>{let s=0;for(let i=k.length-2,t=3;i>=0;i--,t=4-t)s+=k[i]*t;return(10-s%10)%10===+k[k.length-1]};
  function zn(r,i,g){const u=(r[i]+r[i+1]+r[i+2]+r[i+3])/7;let b=-1,m=1e9,m2=1e9;for(let p=0;p<(g?20:10);p++){const a=p<10?S[p]:G[p-10];let e=0;for(let j=0;j<4;j++){const d=r[i+j]/u-a[j];e+=d*d}if(e<m){m2=m;m=e;b=p}else if(e<m2)m2=e}return m<.75&&m2-m>.12?[b,u,m]:null}
  const cuvar=(r,i,n,u)=>{for(let j=0;j<n;j++)if(r[i+j]<u*.35||r[i+j]>u*1.9)return false;return true};
  function red(r,crno){ // r = sirine pruga; crno = je li prva crna
    for(let i=crno?0:1;i+42<r.length;i+=2)for(const n of i+58<r.length?[6,4]:[4]){
      const duz=n===6?59:43,mod=n===6?95:67;let uk=0;for(let j=0;j<duz;j++)uk+=r[i+j];const u=uk/mod;if(u<.8||!cuvar(r,i,3,u)||!cuvar(r,i+duz-3,3,u)||!cuvar(r,i+3+n*4,5,u))continue;
      if(i>0&&r[i-1]<u*4||i+duz<r.length&&r[i+duz]<u*4)continue;
      let k='',par='',ok=true;for(let d=0;d<n&&ok;d++){const z=zn(r,i+3+d*4,n===6);if(!z||Math.abs(z[1]/u-1)>.28)ok=false;else{k+=z[0]%10;par+=z[0]<10?'L':'G'}}
      for(let d=0;d<n&&ok;d++){const z=zn(r,i+8+n*4+d*4,false);if(!z||Math.abs(z[1]/u-1)>.28)ok=false;else k+=z[0]}
      if(!ok)continue;if(n===6){const p=PP.indexOf(par);if(p<0)continue;k=p+k}if(zbroj(k)&&!/^0+$/.test(k))return k}
    return null}
  const p=new Float32Array(4000),lo=new Float32Array(4000),hi=new Float32Array(4000);
  function pruge(n,W){ // lokalni prag, rubovi s tocnoscu ispod piksela
    for(let i=0;i<n;i+=4){let a=255,b=0;for(let j=Math.max(0,i-W);j<Math.min(n,i+W);j++){if(p[j]<a)a=p[j];if(p[j]>b)b=p[j]}for(let j=i;j<i+4;j++){lo[j]=a;hi[j]=b}}
    const r=[];let c=null,z=0,crno=false;for(let i=0;i<n;i++){const k=hi[i]-lo[i],t=(hi[i]+lo[i])/2,x=k<28?false:c===null?p[i]<t:c?p[i]<t+k*.07:p[i]<t-k*.07;if(c===null){c=crno=x;continue}if(x!==c){const d=p[i-1]-p[i],f=Math.abs(d)>.01?Math.min(1,Math.max(0,(p[i-1]-t)/d)):.5,e=i-1+f;r.push(Math.max(.01,e-z));z=e;c=x}}r.push(n-z);return[r,crno]}
  return(g,w,h,do_=60)=>{const kraj=performance.now()+do_,cx=w/2,cy=h/2,R=Math.hypot(w,h)/2,gl=new Map();
    for(const kut of[0,90,8,-8,16,-16,98,82,25,-25,106,74,35,-35,115,65,45,-45]){const a=kut*Math.PI/180,dx=Math.cos(a),dy=Math.sin(a);
      for(const m of[0,-.12,.12,-.25,.25,-.38,.38,-.06,.06]){if(performance.now()>kraj)return null;const ox=cx-dy*m*Math.min(w,h),oy=cy+dx*m*Math.min(w,h);let n=0;
        for(let t=-R;t<R&&n<3990;t+=.5){const x=ox+dx*t,y=oy+dy*t;if(x<6||y<6||x>w-7||y>h-7)continue;let s=0;for(let q=-4;q<=4;q+=2){const X=x-dy*q,Y=y+dx*q,ix=X|0,iy=Y|0,fx=X-ix,fy=Y-iy,o=iy*w+ix;s+=(g[o]*(1-fx)+g[o+1]*fx)*(1-fy)+(g[o+w]*(1-fx)+g[o+w+1]*fx)*fy}p[n++]=s/5}
        if(n<120)continue;const[r,c]=pruge(n,60);if(r.length<43)continue;let k=red(r,c);if(!k){const o=[...r].reverse();k=red(o,r.length%2?c:!c)}
        if(k){const v=(gl.get(k)||0)+1;if(v>1)return k;gl.set(k,v)}}}
    return null}})();
if(typeof module!=='undefined')module.exports=ocitaj;
