/* ---- Mind: study screen (red), then the White Room (black) ---- */

/* ---- Shadow: fight, status, body, army ---- */
const HRANK='EDCBAS';
function shS(){const o=S.sh&&S.sh.v?S.sh:{rank:'E',stats:{},arise:{},names:{},gates:{},vols:[],chapters:0,elixirs:0},L=linkedRank();return Object.assign({},o,{hunter:L.h,mindR:L.m,rank:L.e})}
function pst(){S.ps=S.ps&&typeof S.ps==='object'?S.ps:{};return S.ps}
function bodyStreak(){const RS=RC().start,RD={};for(const d of rust().days)RD[d.k]=d;
  const cv=k=>{const d=RD[k];if(k>=RS&&d)return rCovered(d,'body');const L=logOf(k);return((L.lv||{}).body||0)>=1||!!(L.skip||{}).body};
  let n=0,k=todayKey(),prev=false;const sw={};if(!cv(k))k=add(k,-1);
  while(k>=cfg().start){if(cv(k)){n++;prev=false}else{if(k<RS||prev)break;const w=monday(k);if(sw[w])break;sw[w]=1;prev=true}k=add(k,-1)}return n}
function shWin(title,inner,cls,id){return `<div class="sys ${cls||''}"${id?` id="${id}"`:''}><div class="syh">[ ${title} ]</div>${inner}</div>`}
