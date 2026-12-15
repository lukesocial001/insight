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
 if(key==='read')return centerReader(locale);
 if(key&&key!=='en')return lessonPage(key,lang);
 const videos=courses[lang];
 return `<div class="pageHeading eduTop"><h1>Ave 学院</h1><div class="centerTopLinks">${outbound(learningHome,'课程原站','eduSource')}${outbound(courses.home,'官方文档','eduSource')}</div></div>
 ${centerPanel()}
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

// The lesson directory is a dated snapshot. Original articles load only on request.
const learningHome='https://ave-center.github.io/';
const centerLessons=[
 {"id":7,"title":"钱包安全入门：助记词与交易风险","group":"钱包安全","level":"","keys":"新手 安全 助记词 防骗"},
 {"id":87,"title":"Ave 社交功能与社群操作","group":"产品教程","level":"图文与视频","keys":"社群 直播 好友 聊天"},
 {"id":30,"title":"Ave Wallet 安卓版下载与注册","group":"产品教程","level":"视频","keys":"Android 钱包"},
 {"id":8,"title":"Ave Wallet iOS 版下载与注册","group":"产品教程","level":"视频","keys":"苹果 iPhone 钱包"},
 {"id":33,"title":"Ave Perp DEX 合约交易指南","group":"产品教程","level":"","keys":""},
 {"id":31,"title":"Robinhood Chain 链上交易教程","group":"产品教程","level":"","keys":"Robinhood Chain"},
 {"id":83,"title":"如何使用 Ave 跨链功能","group":"产品教程","level":"","keys":""},
 {"id":35,"title":"Ave 链上交易速度与费率","group":"产品教程","level":"","keys":"费率"},
 {"id":32,"title":"Stable 链 Meme 币交易入门","group":"产品教程","level":"","keys":""},
 {"id":25,"title":"访谈｜四次归零后，如何留住利润","group":"实战经验","level":"访谈特辑","keys":"52Hz_eth 人物访谈"},
 {"id":9,"title":"复盘｜经历五次归零之后","group":"实战经验","level":"访谈特辑","keys":""},
 {"id":11,"title":"从池子变化识别拉升与抛售","group":"实战经验","level":"经验分享","keys":""},
 {"id":12,"title":"早期代币交易的策略探索","group":"实战经验","level":"经验分享","keys":""},
 {"id":13,"title":"一个交易者的三年回顾","group":"实战经验","level":"经验分享","keys":""},
 {"id":14,"title":"麦总谈二段交易与做市","group":"实战经验","level":"经验分享","keys":""},
 {"id":15,"title":"麦总谈 Meme 项目方","group":"实战经验","level":"经验分享","keys":""},
 {"id":16,"title":"一个 Meme 币能活多久","group":"实战经验","level":"经验分享","keys":""},
 {"id":17,"title":"一级市场的二段交易","group":"实战经验","level":"经验分享","keys":""},
 {"id":18,"title":"Meme 短线博弈心得","group":"实战经验","level":"经验分享","keys":""},
 {"id":19,"title":"如何给 Meme 叙事分类","group":"实战经验","level":"经验分享","keys":""},
 {"id":20,"title":"交易时怎样识别自己的 FOMO","group":"实战经验","level":"经验分享","keys":""},
 {"id":21,"title":"玩 Meme 的几次反思","group":"实战经验","level":"经验分享","keys":""},
 {"id":22,"title":"一位交易者的 Meme 市场经历","group":"实战经验","level":"经验分享","keys":""},
 {"id":24,"title":"从六个 Meme 项目看市场变化","group":"实战经验","level":"经验分享","keys":""},
 {"id":23,"title":"短期抄底实战复盘","group":"实战经验","level":"经验分享","keys":""},
 {"id":38,"title":"从交易所提币到第一笔链上交易","group":"Meme 现货","level":"初级课程","keys":"新手 首笔交易 提币转账"},
 {"id":39,"title":"进阶自动交易策略设置","group":"Meme 现货","level":"初级课程","keys":"自动交易策略"},
 {"id":40,"title":"扫链入门：从哪里开始","group":"Meme 现货","level":"初级课程","keys":""},
 {"id":41,"title":"如何看 Ave 行情榜单","group":"Meme 现货","level":"初级课程","keys":""},
 {"id":42,"title":"从社群查到发币信息","group":"Meme 现货","level":"初级课程","keys":""},
 {"id":43,"title":"AI Agent 与 Meme 叙事","group":"Meme 现货","level":"初级课程","keys":""},
 {"id":44,"title":"预测市场如何实现代币化","group":"Meme 现货","level":"初级课程","keys":""},
 {"id":45,"title":"现实世界资产与 RWA 叙事","group":"Meme 现货","level":"初级课程","keys":"RWA 现实世界资产"},
 {"id":46,"title":"发射平台与新币首发","group":"Meme 现货","level":"初级课程","keys":""},
 {"id":47,"title":"建立自己的链上地址库","group":"Meme 现货","level":"中级课程","keys":"P小将 扫链 钱包地址 监控地址"},
 {"id":48,"title":"从筹码结构辨别地址类型","group":"Meme 现货","level":"中级课程","keys":""},
 {"id":49,"title":"如何读懂地址气泡图","group":"Meme 现货","level":"中级课程","keys":"高阶地址识别 bubble map"},
 {"id":50,"title":"流动性与交易对怎么读","group":"Meme 现货","level":"中级课程","keys":"高阶地址识别 LP 流动性池 池子配对"},
 {"id":51,"title":"如何识别聪明钱地址","group":"Meme 现货","level":"中级课程","keys":""},
 {"id":52,"title":"KOL 榜单上的地址线索","group":"Meme 现货","level":"中级课程","keys":""},
 {"id":53,"title":"聪明钱跟单入门","group":"Meme 现货","level":"中级课程","keys":""},
 {"id":54,"title":"Ave 信号广场入门","group":"Meme 现货","level":"中级课程","keys":""},
 {"id":55,"title":"信号广场进阶案例","group":"Meme 现货","level":"中级课程","keys":""},
 {"id":56,"title":"内盘交易案例","group":"Meme 现货","level":"高级课程","keys":""},
 {"id":57,"title":"外盘一段与短线博弈","group":"Meme 现货","level":"高级课程","keys":""},
 {"id":58,"title":"外盘二段与回调交易","group":"Meme 现货","level":"高级课程","keys":""},
 {"id":59,"title":"交易所上市预期与市场策略","group":"Meme 现货","level":"高级课程","keys":""},
 {"id":60,"title":"什么是永续合约","group":"永续合约","level":"初级课程","keys":"Perp 合约 Perp DEX Perp 合约 Crypto"},
 {"id":61,"title":"永续合约如何上链","group":"永续合约","level":"初级课程","keys":"Perp 合约 Perp DEX"},
 {"id":62,"title":"链上永续合约交易所入门","group":"永续合约","level":"初级课程","keys":"Perp 合约 Perp DEX"},
 {"id":63,"title":"看懂合约市场的实时数据","group":"永续合约","level":"中级课程","keys":"Perp 合约 Perp DEX"},
 {"id":64,"title":"如何使用 K 线图表","group":"永续合约","level":"中级课程","keys":"Perp 合约 Perp DEX"},
 {"id":65,"title":"订单簿与市场结构","group":"永续合约","level":"中级课程","keys":"Perp 合约 Perp DEX"},
 {"id":66,"title":"合约账户与开仓设置","group":"永续合约","level":"中级课程","keys":"Perp 合约 Perp DEX"},
 {"id":67,"title":"账户资产、盈亏与风险指标","group":"永续合约","level":"中级课程","keys":"Perp 合约 Perp DEX 保证金 盈亏"},
 {"id":68,"title":"管理仓位与订单","group":"永续合约","level":"中级课程","keys":"Perp 合约 Perp DEX"},
 {"id":69,"title":"Ave 永续合约交易流程","group":"永续合约","level":"高级课程","keys":"Perp 合约 Perp DEX"},
 {"id":70,"title":"合约策略实战案例","group":"永续合约","level":"高级课程","keys":"Perp 合约 Perp DEX"},
 {"id":72,"title":"美股入门：全球投资者在关注什么","group":"链上美股","level":"初级课程","keys":""},
 {"id":73,"title":"传统美股交易的限制","group":"链上美股","level":"初级课程","keys":""},
 {"id":74,"title":"从股票到链上代币","group":"链上美股","level":"初级课程","keys":""},
 {"id":75,"title":"Ave 的链上美股布局","group":"链上美股","level":"初级课程","keys":""},
 {"id":76,"title":"认识 Ondo 和 xStock","group":"链上美股","level":"初级课程","keys":"Ondo xStock 美股"},
 {"id":77,"title":"链上美股的企业和产业分布","group":"链上美股","level":"中级课程","keys":""},
 {"id":78,"title":"读懂 Ave 链上美股页面","group":"链上美股","level":"中级课程","keys":""},
 {"id":79,"title":"美股现货与合约有什么区别","group":"链上美股","level":"中级课程","keys":""},
 {"id":80,"title":"链上美股现货交易入门","group":"链上美股","level":"中级课程","keys":""},
 {"id":81,"title":"美股合约与风险管理","group":"链上美股","level":"中级课程","keys":""},
 {"id":86,"title":"Perp DEX 如何衡量真实用户","group":"热门内容","level":"","keys":""},
 {"id":85,"title":"Meme 币的跨链趋势","group":"热门内容","level":"行业热点","keys":""},
 {"id":84,"title":"Base、Robinhood 与 BSC 生态观察","group":"热门内容","level":"","keys":""},
 {"id":82,"title":"Robinhood Chain 与股票代币化","group":"热门内容","level":"热门话题","keys":""},
 {"id":71,"title":"比特币、Solana 与永续合约市场","group":"热门内容","level":"行业热点","keys":""},
 {"id":37,"title":"StableChain 的 Meme 生态","group":"热门内容","level":"资金跟踪","keys":""},
 {"id":36,"title":"从黄金电子盘到去中心化交易所","group":"热门内容","level":"科普","keys":""}
];
const centerByID=new Map(centerLessons.map(row=>[row.id,row]));
const centerRoute=id=>'#/academy/read/'+id;
const centerTopics=['Meme 现货','永续合约','链上美股'];
const centerPicks=[87,47,45,39,38,7];
const centerBasics=[7,30,8,38,40,60,72];
const centerCategories=['精选','新手入门','产品教程','实战经验','专题课程','热门内容','全部'];
const centerIcons={'产品教程':'mobile','实战经验':'users','热门内容':'pulse','Meme 现货':'compass','永续合约':'chart','链上美股':'pie','钱包安全':'shield'};
const centerState={group:'精选',topic:'全部',limit:6,query:''};
const centerLessonIcons={87:'users',47:'wallet',45:'pie',39:'settings',38:'target',7:'shield'};
const centerTag=row=>[row.group,row.level].filter(Boolean).join(' · ');
const centerSearch=row=>[row.title,row.group,row.level,row.keys,centerTopics.includes(row.group)?'专题课程':'',centerBasics.includes(row.id)?'新手入门':''].join(' ');
educationSearch.push(...centerLessons.map(row=>[centerRoute(row.id),'学院 · '+row.group,row.title,'Ave 学院 学习中心 '+centerSearch(row)]));
function centerChoices(){
 const {group,topic,query}=centerState;
 const words=query.trim().toLowerCase().split(/\s+/).filter(Boolean);
 if(words.length)return centerLessons.filter(row=>words.every(q=>centerSearch(row).toLowerCase().includes(q)));
 if(group==='精选')return centerPicks.map(id=>centerByID.get(id));
 if(group==='新手入门')return centerBasics.map(id=>centerByID.get(id));
 if(group==='专题课程')return centerLessons.filter(row=>centerTopics.includes(row.group)&&(topic==='全部'||row.group===topic));
 return centerLessons.filter(row=>group==='全部'||row.group===group);
}
function centerRows(){
 const all=centerChoices(),rows=all.slice(0,centerState.limit);
 const more=all.length-rows.length;
 return '<div class="centerRows">'+rows.map(row=>
   `<a href="${centerRoute(row.id)}" class="centerEntry"><span class="eduIcon">${eduIcon(centerLessonIcons[row.id]||centerIcons[row.group]||'book')}</span><span><strong>${esc(row.title)}</strong><small>${esc(centerTag(row))}</small></span>${ico('right',15)}</a>`
 ).join('')+'</div>'+
 (rows.length?'':'<p class="centerEmpty">没有找到相关课程。<button data-center-reset>清空搜索</button></p>')+
 `<div class="centerBottom"><small role="status">${all.length?(all.length===rows.length?(centerState.query?'找到 ':centerState.group==='精选'?'精选 ':'共 ')+rows.length+' 篇':'已显示 '+rows.length+' / '+all.length+' 篇'):'0 篇'}</small>
 ${more?'<button data-center-more>加载更多</button>':centerState.group==='精选'&&!centerState.query?'<button data-center-all>全部课程 '+ico('right',14)+'</button>':''}</div>`;
}
function centerTabs(){
 const buttons=(names,key,active)=>names.map(name=>`<button type="button" data-${key}="${name}" aria-pressed="${active===name}">${name}</button>`).join('');
 return `<div class="filters centerGroups" aria-label="学习中心分类">${buttons(centerCategories,'center-group',centerState.query?'全部':centerState.group)}</div>`+
 (centerState.group==='专题课程'&&!centerState.query?`<div class="filters centerTopics" aria-label="课程专题">${buttons(['全部',...centerTopics],'center-topic',centerState.topic)}</div>`:'');
}
function centerPanel(){
 return `<section class="card eduPanel centerPanel" aria-labelledby="centerHeading">
   <div class="eduHead"><h2 id="centerHeading">学习中心 <small>${centerLessons.length} 篇</small></h2>
   <label class="centerInput"><svg aria-hidden="true" width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="10" cy="10" r="7"/><path d="m15 15 6 6"/></svg><input type="search" maxlength="60" aria-label="搜索学习中心课程" placeholder="搜索课程、话题" value="${esc(centerState.query)}" id="centerFind"></label></div>
   <div id="centerTabs">${centerTabs()}</div><div id="centerResults">${centerRows()}</div>
 </section>`;
}
function centerReader(key){
 const row=centerByID.get(Number(key));
 if(!row||String(row.id)!==key)return empty('未找到这篇课程','#/academy','返回学院');
 const link=learningHome+'article/'+row.id;
 const mode=document.documentElement.dataset.theme==='dark'?'?mode=dark':'';
 return `<section class="centerReading"><div class="eduHead eduBack"><a href="#/academy">${ico('left',16)} 返回学院</a>
 ${outbound(link,'打开原文','eduSource')}</div>
 <h1 class="centerTitle">${esc(row.title)}</h1>
 <iframe class="centerReader" title="${esc(row.title)}" src="${link+mode}" sandbox="allow-scripts allow-same-origin allow-popups allow-popups-to-escape-sandbox" referrerpolicy="no-referrer" allow="fullscreen" allowfullscreen></iframe>
 <div class="centerCredits">来源 ${outbound(learningHome,'Ave 学习中心','eduSource')}</div></section>`;
}
document.addEventListener('input',e=>{
 if(e.target.id!=='centerFind')return;
 centerState.query=e.target.value;
 centerState.limit=6;
 $('#centerTabs').innerHTML=centerTabs();
 $('#centerResults').innerHTML=centerRows();
});
document.addEventListener('click',e=>{
 const b=e.target.closest('.centerPanel button');if(!b)return;
 const d=b.dataset;
 if(d.centerMore!==undefined){
   const old=centerState.limit;
   centerState.limit+=12;
   $('#centerResults').innerHTML=centerRows();
   if(e.detail===0)document.querySelectorAll('.centerEntry')[old]?.focus();
   return;
 }
 if(d.centerReset!==undefined)centerState.group='精选';
 else if(d.centerAll!==undefined)centerState.group='全部';
 else if(d.centerGroup)centerState.group=d.centerGroup;
 else if(!d.centerTopic)return;
 centerState.limit=6;centerState.topic=d.centerTopic||'全部';
 centerState.query='';$('#centerFind').value='';
 $('#centerTabs').innerHTML=centerTabs();
 $('#centerResults').innerHTML=centerRows();
 if(d.centerReset!==undefined)$('#centerFind').focus();
 else if(e.detail===0)document.querySelector((d.centerTopic?'.centerTopics':'.centerGroups')+' [aria-pressed=true]')?.focus();
});
