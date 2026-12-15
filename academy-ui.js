'use strict';
const courses=window.AVE_ACADEMY;
const eduPaths={
 book:'M12 6C9 4 6 4 2 5v14c4-1 7-1 10 1 3-2 6-2 10-1V5c-4-1-7-1-10 1v14',
 compass:'M12 2a10 10 0 1 0 0 20 10 10 0 1 0 0-20M16 8l-2.4 5.6L8 16l2.4-5.6z',
 bell:'M6 10a6 6 0 0 1 12 0c0 6 2 5 2 7H4c0-2 2-1 2-7M10 20q2 3 4 0M12 2v2',
 chart:'M3 3v17h18M8 8v7M13 3v10M18 7v9M6.5 10h3v3h-3zM11.5 6h3v4h-3zM16.5 10h3v3h-3z',
 shield:'M12 2l8 3v6c0 6-8 11-8 11s-8-5-8-11V5zM8.5 11l2.5 2.5 5-5',
 pulse:'M2 12h5l3-8 4 16 3-8h5',
 star:'M12 2l3 6.4 7 .9-5.1 4.9 1.3 7L12 18l-6.2 3.2 1.3-7L2 9.3l7-.9z',
 mobile:'M7 2h10q2 0 2 2v16q0 2-2 2H7q-2 0-2-2V4q0-2 2-2zM10 5h4M11 19h2',
 users:'M9 12a4 4 0 1 1 0-8 4 4 0 1 1 0 8zM2 21v-1a6 5 0 0 1 6-5h2a6 5 0 0 1 6 5v1M16 4a4 4 0 0 1 0 8M18 15q4 1 4 6',
 wallet:'M20 9V7H5a2 2 0 0 1 0-4h12v4M3 5v13q0 2 2 2h15v-4M21 11h-4a2.5 2.5 0 0 0 0 5h4z',
 pie:'M10 3a9 9 0 1 0 11 11H10zM14 2v8h8a9 9 0 0 0-8-8z',
 copy:'M9 8h12v13H9zM5 16H3V3h12v2M12 12h6m-6 4h4',
 target:'M12 3a9 9 0 1 0 9 9M12 7a5 5 0 1 0 5 5M12 12l9-9M16 3h5v5',
 settings:'M3 6h3m5 0h10M3 18h10m5 0h3M8.5 3.5a2.5 2.5 0 1 0 0 5 2.5 2.5 0 1 0 0-5m7 12a2.5 2.5 0 1 0 0 5 2.5 2.5 0 1 0 0-5',
 lock:'M4 10h16v11H4zM7 10V7a5 5 0 0 1 10 0v3M12 14v3'
};
const eduIcon=k=>`<svg viewBox="0 0 24 24" width="22" height="22" stroke="currentColor" stroke-width="1.7" fill="none" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${eduPaths[k]}"/></svg>`;
const educationSearch=[
 ...courses.zh.map((v,i)=>['#/academy/'+v.id,'视频教程',v.title,['Ave 学院 社群 直播 视频教程',v.title,courses.en[i].title,...v.steps.flat(3)].join(' ')]),
 ...courses.docs.map(d=>[d.url,'官方教程 ↗',d.name,['Ave 学院 教程',d.level,d.name,d.official,d.device,d.keys].join(' ')])
];
const eduClock=n=>Math.floor(n/60)+':'+String(n%60).padStart(2,'0');
const playGlyph=`<svg width="12" height="12" viewBox="0 0 12 12" aria-hidden="true"><path fill="currentColor" d="M2 1v10l9-5z"/></svg>`;
const eduRoute=(key,lang)=>'#/academy'+(key?'/'+key:'')+(lang==='en'?'/en':'');
const langSwitch=(lang,id='')=>`<div class="eduLang" aria-label="视频语言">${[['zh','中文'],['en','EN']].map(([l,name])=>`<a href="${eduRoute(id,l)}" lang="${l}" aria-label="${l==='en'?'English videos':'中文视频'}" ${lang===l?'aria-current="true"':''}>${name}</a>`).join('')}</div>`;
let courseGroup='全部';
function guideList(){
 return `<div class="docGrid">${courses.docs.filter(d=>courseGroup==='全部'||d.level===courseGroup||d.device===courseGroup).map(d=>`<a class="docCard" target="_blank" rel="noopener noreferrer" href="${esc(d.url)}" title="${esc(d.official)} · Ave 官方文档"><span class="eduIcon">${eduIcon(d.icon)}</span><span><strong>${esc(d.name)}</strong><small>${d.device} · ${d.level}</small></span>${ico('up',15)}</a>`).join('')}</div>`
}
function pageAcademy(key,locale){
 const lang=key==='en'||locale==='en'?'en':'zh',en=lang==='en';
 if(key&&key!=='en')return lessonPage(key,lang);
 const videos=courses[lang];
 return `<div class="pageHeading eduTop"><h1>Ave 学院</h1>${outbound(courses.home,'官方文档','eduSource')}</div>
 <section class="card eduPanel"><div class="eduHead"><h2>${en?'Communities & Livestreams':'社群与直播'}</h2>${langSwitch(lang)}</div>
 <div class="videoStrip filters" lang="${lang}">${videos.map((v,i)=>`<a href="${eduRoute(v.id,lang)}" class="videoCard">
 <div class="filmStill still${i}"><img src="${v.poster}" alt=""><span>${playGlyph} ${eduClock(v.duration)}</span></div>
 <strong>${esc(v.title)}</strong></a>`).join('')}</div>
 <div class="eduBottom">${outbound(courses.guide+(en?'en/':''),en?'View the full Ave Wallet guide':'查看完整图文教程','eduSource')}<div class="filmNav"><button data-shift="-1" aria-label="上一组视频">${ico('left',16)}</button><button data-shift="1" aria-label="下一组视频">${ico('right',16)}</button></div></div></section>
 <section class="card eduPanel eduDocs"><div class="eduHead"><h2>产品使用指南</h2><div class="filters" aria-label="筛选教程">${['全部','入门','进阶','工具','PC 端','App 端'].map(t=>`<button data-guide="${t}" aria-pressed="${courseGroup===t}">${t}</button>`).join('')}</div></div>
 <div id="academyDocs">${guideList()}</div></section>`
}
function lessonPage(key,lang){
 const set=courses[lang],en=lang==='en',v=set.find(x=>x.id===key);
 if(!v)return empty('未找到该教程','#/academy','返回学院');
 const txt=v.steps.map(([tag,t])=>tag==='ol'?`<ol>${t.map(line=>`<li>${esc(line)}</li>`).join('')}</ol>`:tag==='h3'?`<h3>${esc(t)}</h3>`:`<p>${esc(t)}</p>`).join('');
 return `<div class="eduHead eduBack"><a href="${eduRoute('',lang)}">${ico('left',16)} Ave 学院</a>${langSwitch(lang,key)}</div>
 <section class="card learnView" lang="${lang}"><div class="learnMedia"><video controls playsinline preload="metadata" poster="${v.poster}" src="${v.src}" aria-label="${esc(v.title)}"></video></div>
 <div class="learnBody"><div class="eduMeta">Ave Wallet · ${en?'Video guide':'视频教程'} · ${eduClock(v.duration)}</div>
 <h1>${esc(v.title)}</h1>${txt}
 <div class="acts">${outbound(v.source,en?'Open official guide':'打开官方原文','btn p')}<a href="${v.src}" target="_blank" rel="noopener" class="btn">${en?'Open video':'单独打开视频'} ${ico('up',13)}</a></div>
 <div class="nextLessons"><h2>${en?'More in this series':'同系列教程'}</h2>${set.filter(x=>x.id!==key).map(x=>`<a href="${eduRoute(x.id,lang)}">${playGlyph}<span>${esc(x.title)}</span><small>${eduClock(x.duration)}</small></a>`).join('')}</div></div></section>`
}
function adjustFilmNav(){
 const rail=document.querySelector('.videoStrip');
 if(!rail)return;
 document.querySelector('[data-shift="-1"]').disabled=rail.scrollLeft<=1;
 document.querySelector('[data-shift="1"]').disabled=rail.scrollLeft+rail.clientWidth>=rail.scrollWidth-1;
}
window.addEventListener('resize',adjustFilmNav);
document.addEventListener('scroll',e=>{if(e.target.classList?.contains('videoStrip'))adjustFilmNav()},true);
document.addEventListener('click',event=>{
 const btn=event.target.closest('button');if(!btn)return;
 if(btn.dataset.guide){
  courseGroup=btn.dataset.guide;
  document.querySelectorAll('[data-guide]').forEach(el=>el.setAttribute('aria-pressed',String(el===btn)));
  $('#academyDocs').innerHTML=guideList();
 }
 if(btn.dataset.shift){
  const strip=$('.videoStrip'),dx=($('.videoCard').offsetWidth+14)*2;
  strip.scrollBy({left:dx*Number(btn.dataset.shift),behavior:document.documentElement.dataset.motion==='on'?'smooth':'instant'});
 }
});
