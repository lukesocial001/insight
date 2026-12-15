'use strict';
// User-provided art, rendered locally. The mascot is independent of all trade links.
const aveMotion=(()=>{
 const art={hello:"assets/aiwuwu/hello.webp",run:"assets/aiwuwu/run.webp",gift:"assets/aiwuwu/gift.webp",explore:"assets/aiwuwu/explore.webp"};
 const root=document.documentElement,dialog=document.getElementById('wooBrief');
 const pref=matchMedia('(prefers-reduced-motion: reduce)');
 const key='ave-insight-motion-v1';
 let muted=false,welcomed=false;
 try{muted=localStorage.getItem(key)==='off'}catch{}
 const enabled=()=>!muted&&!pref.matches;
 const active=()=>enabled()&&!document.hidden&&!document.querySelector('dialog[open]');
 function reflect(){
   root.dataset.motion=enabled()?'on':'off';
   if(!enabled())document.querySelector('.heroVoice')?.getAnimations?.().forEach(a=>a.cancel());
   document.querySelectorAll('[data-woo-motion]').forEach(b=>{
     b.checked=enabled();b.disabled=pref.matches
   });
   document.querySelectorAll('[data-woo-setting]').forEach(n=>n.textContent=pref.matches?'已跟随系统减少动态效果':'页面动效');
 }
 reflect();pref.addEventListener('change',reflect);
 function stars(){
   const star='<svg viewBox="0 0 18 18" aria-hidden="true"><path d="M9 0Q10 8 18 9Q10 10 9 18Q8 10 0 9Q8 8 9 0" fill="currentColor"/></svg>';
   return `<span class="wooStars" aria-hidden="true">${star}${star}${star}</span>`
 }
 function face(){
   return `<button class="wooFace" type="button" data-woo-open aria-haspopup="dialog" aria-controls="wooBrief" aria-label="爱呜呜，打开内容速览" title="爱呜呜 · 内容速览">
     <span class="wooOrbit" aria-hidden="true"></span>
     <span class="wooPeek"><img class="wooHero" src="${art.hello}" width="2048" height="2048" alt="" decoding="async"><span class="wooLens"></span></span>
     ${stars()}<span class="wooTab">速览 ${ico('right',12)}</span></button>`
 }
 function emptyImage(kind){
   return `<img src="${kind==='search'?art.explore:art.gift}" class="wooEmpty" width="88" height="88" alt="">`
 }
 function show(){
   if(dialog.open||document.querySelector('#lookup')?.open)return;
   const fresh=hotSet.find(t=>t.updated.slice(0,10)===aveHot.asOf.slice(0,10))||hotSet[0];
   const top=sig.find(s=>s.kind!=='social');
   const card=(icon,id,label,title,sub)=>`<a href="${esc(id)}"><span class="wooIcon">${ico(icon,20)}</span><span><small>${esc(label)} · ${esc(sub)}</small><b>${esc(title)}</b></span>${ico('right',17)}</a>`;
   dialog.innerHTML=`<div class="wooCover">
     <div><span>Ave Insight</span><h2 id="wooTitle">爱呜呜速览</h2></div>
     <img src="${art.run}" width="2048" height="2048" alt="">${stars()}
     <button id="wooClose" type="button" aria-label="关闭速览" autofocus><svg width="18" height="18" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-linecap="round" stroke-width="1.7" aria-hidden="true"><path d="m5 5 10 10M5 15 15 5"/></svg></button></div>
     <div class="wooLinks">${card('grid','#/issue/'+latest.key,'最新日报',latest.sections[0].title,stamp(latest.key))}
     ${fresh?card('hot','#/hot/'+fresh.id,'热点专题',fresh.title,hotClock(fresh.updated)):''}
     ${top?card('bolt','#/signal/'+top.no,'精选快讯',sigName(top),hotClock(top.date)):''}</div>
     <div class="wooOptions"><a href="#/saved">${ico('save',16)} 我的收藏</a><label><span data-woo-setting></span><input type="checkbox" role="switch" data-woo-motion></label></div>`;
   reflect();dialog.showModal()
 }
 function once(node,cls){
   if(!node||!enabled()||document.hidden)return;
   node.classList.add(cls);
   const clear=()=>node.classList.remove(cls);
   setTimeout(clear,1250)
 }
 function visible(node){
   if(!node)return false;
   const pos=node.getBoundingClientRect();
   return pos.width>0&&pos.height>0&&pos.top<innerHeight-12&&pos.bottom>document.querySelector('header').getBoundingClientRect().bottom+8
 }
 function fresh(ids){
   if(!active()||!ids.length)return;
   const list=document.querySelector('.timeline .wire,.feed>.wire.full');
   if(!list||!visible(list))return;
   const hits=[];
   for(const n of list.children){
     const id=n.dataset.wireId;
     if(ids.includes(id)&&visible(n)){hits.push(id);once(n,'newSignal')}
   }
   if(!hits.length)return;
   const pet=document.querySelector('.wooFace');
   if(visible(pet))once(pet,'wooWave');
   document.dispatchEvent(new CustomEvent('ave:fresh',{detail:{ids:hits}}))
 }
 // Greet once, when the reader first sees the news header. Repaints stay still.
 const observer='IntersectionObserver' in window?new IntersectionObserver(entries=>{
   for(const e of entries){
     if(!e.isIntersecting||welcomed||!active())continue;
     welcomed=true;observer.disconnect();once(e.target,'wooWave')
   }
 },{threshold:0.55}):null;
 function ready(){
   if(!observer||welcomed)return;
   observer.disconnect();const pet=document.querySelector('.wooFace');
   if(!pet)return;
   const greet=()=>{if(pet.isConnected&&!welcomed)observer.observe(pet)};
   const img=pet.querySelector('img');
   if(img.complete)greet();else img.addEventListener('load',greet,{once:true})
 }
 function savedButton(button){
   const toast=document.getElementById('toast');
   if(!active()||!toast.classList.contains('on'))return;
   once(button,'wooSaved');
   const icon=document.createElement('img');icon.width=42;icon.height=42;icon.alt='';icon.src=art.gift;
   toast.prepend(icon);
   // Keep the confirmation clear of any visible trading control.
   const rect=toast.getBoundingClientRect();
   let y=rect.top;
   const targets=[...document.querySelectorAll('.aveTrade')].map(el=>el.getBoundingClientRect())
    .filter(r=>r.width&&r.left<rect.right&&r.right>rect.left).sort((a,b)=>b.top-a.top);
   for(const r of targets)if(r.bottom>y-4&&r.top<y+rect.height+4)y=r.top-rect.height-8;
   if(y<rect.top&&y>document.querySelector('header').getBoundingClientRect().bottom)toast.style.setProperty('--woo-lift',Math.ceil(rect.top-y)+'px');
   once(toast,'wooThanks')
 }
 function focusChange(direction){
   const voice=document.querySelector('.heroVoice');
   if(!active()||!voice?.animate)return;
   voice.getAnimations().forEach(a=>a.cancel());
   voice.animate([{opacity:.48,transform:'translateX('+direction*7+'px)'},{opacity:1,transform:'none'}],{duration:185,easing:'ease-out'})
 }
 document.addEventListener('click',e=>{
   if(e.target.closest('[data-woo-open]'))show();
   if(e.target===dialog||e.target.closest('#wooClose,#wooBrief a'))dialog.close()
 });
 document.addEventListener('change',e=>{
   if(!e.target.matches('[data-woo-motion]'))return;
   muted=!e.target.checked;
   try{localStorage.setItem(key,muted?'off':'on')}catch{}
   reflect()
 });
 window.addEventListener('hashchange',()=>{if(dialog.open)dialog.close()});
 return {face,emptyImage,ready,fresh,savedButton,focusChange}
})();

