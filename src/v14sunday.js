/* ===================== v14 Sunday: sharpening day =====================
   The Progress sword lies across the top and stays there while the check is on screen. Eight things make the check: three measurements, five ticks. Each one done polishes an
   eighth of the blade, guard to tip. It only draws what the form holds: nothing here saves, scores or changes a number. */
const X14SF=['s-w','s-waist','s-chest','s-photos','s-shave','s-nails','s-hair','s-dental'];
const x14SunN=()=>X14SF.filter(i=>{const e=document.getElementById(i);return e&&(e.type==='checkbox'?e.checked:parseFloat(e.value)>0)}).length;
let x14sn=0;
function x14SunB(n){return n>=8?-120:550-n*63}
function x14Sun(){const o=$('#v-sunday'),w=$('#s-w');if(!o||!w||o.querySelector('.s-cnt'))return;
  const rh=o.querySelector('.syh');if(rh)rh.textContent=rh.textContent.replace(/^\[ | \]$/g,'');
  const chk=w.closest('.box'),h=chk.querySelector('h2');chk.classList.add('s-chk');o.prepend(chk);
  const p=h.textContent.split(' · ');h.innerHTML=`${esc(p[0])}<span>${esc(p[1]||'')}</span>`;
  chk.insertAdjacentHTML('afterbegin',`<div class="s-top"><div class="s-bl">${x14BladeH()}</div><p class="s-cnt" aria-live="polite"><b></b> of 8 done</p></div>`);
  const v=chk.querySelector('.vt');v.insertAdjacentHTML('afterbegin','<svg class="s-v" viewBox="0 0 120 92" aria-hidden="true"><path class="g"/><path class="m"/></svg>');
  o.oninput=o.onchange=()=>x14SunDraw(true);x14SunDraw(false)}
function x14SunDraw(live){const n=x14SunN(),c=$('#v-sunday .s-cnt b');if(!c)return;c.textContent=n;const was=x14sn;x14sn=n;
  const g=$('#v-sunday .s-bl'),ru=g.querySelector('.b14ru');if(ru){ru.style.setProperty('--b',x14SunB(n)+'px');g.classList.toggle('clean',n>=8);
    if(live&&n>was&&!PCALM()){let s=g.querySelector('.b14wh');if(!s){s=document.createElement('div');s.className='b14wh';g.firstElementChild.appendChild(s)}
      s.style.setProperty('--y0',Math.min(550,x14SunB(was)+20)+'px');s.style.setProperty('--y1',Math.max(20,x14SunB(n)-20)+'px');s.classList.remove('go');void s.offsetWidth;s.classList.add('go')}}
  /* the V: shoulders fixed, waist drawn at his own ratio over the 0.70 outline */
  const wa=parseFloat($('#s-waist').value),ch=parseFloat($('#s-chest').value),r=wa>0&&ch>0?Math.max(.5,Math.min(1.1,wa/ch)):null,V=q=>`M4 4H116L${(60+56*q).toFixed(1)} 88H${(60-56*q).toFixed(1)}Z`;
  $('#v-sunday .s-v .g').setAttribute('d',V(.7));$('#v-sunday .s-v .m').setAttribute('d',r?V(r):'')}
/* rank up: the blade cuts the letter you had, and the new one stands behind it */
function x14Cut(n){const j=RANKS.findIndex(r=>r[0]===n),old=j>0?RANKS[j-1][0]:'',b=$('#pr-badge');b.innerHTML=`${old?`<i class="a" aria-hidden="true">${old}</i><i class="b" aria-hidden="true">${old}</i>`:''}<b>${esc(n)}</b><s aria-hidden="true"></s>`}
