'use strict';
// Ave Insight. All data sources are read from packaged scripts.
const D=[...window.EDITIONS,...window.DAILY],W=window.WEEKLIES,IVS=window.INTERVIEWS,X=window.EXTRA,latest=D[0];
const ICONS={
  save:'<path d="M6 4a1 1 0 0 1 1-1h10a1 1 0 0 1 1 1v17l-6-4-6 4z"/>',
  arrow:'<path d="M4 12h16m-6-6 6 6-6 6"/>', left:'<path d="m15 6-6 6 6 6"/>',right:'<path d="m9 6 6 6-6 6"/>',
  x:'<path fill="currentColor" stroke="none" d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231 5.451-6.231Zm-1.161 17.52h1.833L7.084 4.126H5.117L17.083 19.77Z"/>',
  bolt:'<path fill="currentColor" stroke="none" d="M14 1 3 14h7l-1 9 12-14h-8z"/>',
  clock:'<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  up:'<path d="M5 19 19 5m-12 0h12v12"/>',copy:'<rect x="8" y="8" width="12" height="13" rx="2"/><path d="M15 5V4a1 1 0 0 0-1-1H5a2 2 0 0 0-2 2v9a1 1 0 0 0 1 1h1"/>',
  pulse:'<path d="M2 12h5l3-8 4 16 3-8h5"/>',hot:'<path d="M13 2S6 9 6 14a6 6 0 0 0 12 0c0-2-1-5-2-6l-2 4c1-4-1-10-1-10Z"/>',
  grid:'<rect x="4" y="4" width="6" height="6" rx="1"/><rect x="14" y="4" width="6" height="6" rx="1"/><rect x="4" y="14" width="6" height="6" rx="1"/><rect x="14" y="14" width="6" height="6" rx="1"/>',
  focus:'<path d="M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h6v6h-6z"/>'
};
const ico=(key,size=17)=>`<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICONS[key]}</svg>`;
const TOPICS=[
 {id:'brok',name:'Brok 与链上 AI',re:/\bBROK\b/i},
 {id:'ai',name:'AI 与 Agent', re:/\bAI\b|Agent|Anthropic|Neurabook|StarsAI|OpenAI|机器人|智能体/i},
 {id:'launch',name:'发行与预售', re:/预售|发射台|拍卖|首发|发行平台|铸造|发射平台/},
 {id:'cards',name:'卡牌与收藏',re:/卡牌|收藏品|集换|卡包|宝可梦|抽卡|卡盒/},
 {id:'supply',name:'回购与销毁',re:/回购|销毁|通缩/},
 {id:'market',name:'股票与现实资产',re:/美股|股票|股价|证券|代币化|纳斯达克|股东/},
 {id:'nvda',name:'黄仁勋与英伟达',re:/黄仁勋|英伟达|JACKET|BJB/i},
 {id:'gta',name:'GTA VI 题材',re:/GTA|BAWSAQ|Vice City|GATO|DacityCoin|Macca/},
 {id:'gang',name:'GANG 发射平台',re:/GANG|游戏人生/},
 {id:'bscobs',name:'BSC 盘面观察',re:/^BSC ?(观察|盘面)/},
 {id:'solplat',name:'Solana 平台动态',re:/Jupiter|Pump\.fun|Kamino|Socks|Utila/i}
];
const ITEMS=[];
D.forEach(iss=>iss.sections.forEach((s,i)=>{
 const text=s.title+' '+s.paras.join(' ')+' '+s.tokens.map(t=>t.symbol).join(' ');
 const topics=TOPICS.filter(t=>t.re.test(t.id==='bscobs'?s.title:text)).map(t=>t.id);
 const chains=[...new Set(s.tokens.map(t=>chainKey(t.chain)).filter(k=>k!=='other'))];
 ITEMS.push({...s,issue:iss.key,idx:i,id:iss.key+'/'+(s.link_id??i),topics,chains,imp:i===0});
}));
const byTopic=id=>ITEMS.filter(i=>i.topics.includes(id));
const SHOWTOPICS=TOPICS.filter(t=>byTopic(t.id).length);
const archiveSignals=window.MARKET_ARCHIVE.rows.map(row=>({...row,id:'sig/'+row.no,date:new Date(Date.parse(row.published_at)+8*3600000).toISOString()}));
let sig=pulseUI.assemble(archiveSignals);
const labelType={finance:'财经',news:'要闻',social:'社媒',notice:'交易所公告',price:'价格异动',oi:'持仓异动'};
const sigName=r=>r.title;
const stamp=k=>k.slice(5,10).replace('-','/')+(k.endsWith('am')?' 早报':' 晚报');
const brief=it=>{
 const text=it.brief||it.paras[0]||'';
 const chars=Array.from(text);if(chars.length<=140)return text;
 const short=chars.slice(0,139).join(''),stop=short.lastIndexOf('。');
 return stop>35?short.slice(0,stop+1):short+'…'
};
const assetKey=t=>chainKey(t.chain)+':'+(t.ca&&/^0x/i.test(t.ca)?t.ca.toLowerCase():t.ca||t.symbol);
const outbound=(url,label,cls='')=>/^https?:\/\//i.test(url||'')?`<a href="${esc(url)}" class="${cls}" target="_blank" rel="noopener noreferrer">${esc(label)} ${ico('up',13)}</a>`:'';
const nav=[['','首页'],['flash','快讯'],['brief','日报'],['research','投研'],['topics','专题'],['interview','访谈'],['news','喜讯'],['academy','学院']];
const sectionHead=(a,url,b='查看全部')=>`<div class="sec-h"><h2>${a}</h2>${url?`<a href="${url}">${b} ${ico('right',14)}</a>`:''}</div>`;
const crumb=(url,label,tail)=>`<div class="crumb"><a href="${url}">${label}</a> ${ico('right',13)} ${esc(tail)}</div>`;
const empty=(message='暂无符合条件的内容',link='#/',text='回到首页')=>`<div class="empt"><p>${esc(message)}</p><a href="${link}" class="btn">${text}</a></div>`;
const chips=t=>`<span class="symbol">${tokIcon(t,18)}${esc(t.symbol)}</span>`;
const featured=ITEMS.filter(it=>it.issue===latest.key).slice(0,3);
let slide=0,selectedChain='all',limit=9,flashType='focus',flashMax=18,briefType='all';
const imgMap={'2026-12-14-am/0':'brok.jpg','2026-12-11-am/0':'calypso.webp','2026-12-11-am/1':'bake.svg','2026-12-11-am/2':'gift.svg','2026-12-10-pm/0':'ave-logo.svg'};
const imageCredit=it=>({'brok.jpg':'BROK 字标','ave-logo.svg':'Ave 品牌标志','calypso.webp':'AI 生成题图'})[imgMap[it.id]]||(imgMap[it.id]?'编辑插画':'原帖配图');
const knownPic=it=>imgMap[it.id]?'assets/art/'+imgMap[it.id]:IMG.news[it.id]||'';
function picture(it,cls='photo'){
 const src=knownPic(it);
 const t=it.tokens.find(k=>k.icon||IMG.tokens[k.ca])||it.tokens[0];
 if(src) return `<span class="${cls}"><img src="${esc(src)}" alt="${imageCredit(it)}" ${cls==='featurePhoto'?'fetchpriority="high"':'loading="lazy"'}></span>`;
 return `<span class="${cls} tokenArt c${(it.idx+Number(it.issue.slice(8,10)))%5}">${t?tokIcon(t,60):ico('grid',40)}</span>`
}
const storeKey='ave-insight-bookmarks-1';
let saved;
try{saved=new Set(JSON.parse(localStorage.getItem(storeKey)||'[]'))}catch{saved=new Set()}
const saveBtn=id=>`<button class="save" data-save="${esc(id)}" aria-pressed="${saved.has(id)}" title="${saved.has(id)?'取消收藏':'收藏'}" aria-label="${saved.has(id)?'取消收藏':'收藏'}">${ico('save',18)}</button>`;
const isPreview=location.protocol==='file:'||['127.0.0.1','localhost','[::1]'].includes(location.hostname);
const copyBtn=(value,label)=>`<button class="btn" data-copy="${esc(value)}">${ico('copy',15)} ${label}</button>`;
function save(id){
 const had=saved.has(id);if(had)saved.delete(id);else saved.add(id);
 try{
  localStorage.setItem(storeKey,JSON.stringify([...saved]));
  const stored=!id.startsWith('sig/eqn-')||pulseUI.pin(id.slice(4),!had);
  toast(had?'已取消收藏':stored?'已存入我的收藏':'已收藏，快讯未能离线保存')
 }catch{toast('已更新本次会话的收藏')}
 document.querySelectorAll('[data-save]').forEach(b=>{
  if(b.dataset.save!==id)return;
  b.setAttribute('aria-pressed',String(!had));b.title=had?'收藏':'取消收藏';b.setAttribute('aria-label',b.title)
 });
 if(location.hash==='#/saved')route(true);
 if(!had)aveMotion.savedButton([...document.querySelectorAll('[data-save]')].find(b=>b.dataset.save===id))
}
function renderTicker(){
 const m=latest.market.map(m=>`<span>${coinIcon(m.sym,16)} ${esc(m.sym)}<b>${esc(m.price)}</b>${chg(m.chg)}</span>`);
 const c=latest.chains.slice(0,2).map(t=>`<span>${chainIcon(t.chain,15)} ${esc(t.chain)} DEX<b>${esc(t.vol)}</b>${chg(t.chg)}</span>`);
 $('#ticker').innerHTML=`<span class="when">${ico('clock',14)} ${stamp(latest.key)}快照</span>`+[...m,...c].join('');
}
function renderNav(path){
 const primary={item:'brief',issue:'brief',topic:'topics',hot:'topics',iv:'interview',ama:'interview',weekly:'research',signal:'flash'}[path]??path;
 $('#nav').innerHTML=nav.map(([slug,t])=>`<a href="#/${slug}" ${slug===primary?'class="on" aria-current="page"':''}>${t}</a>`).join('');
 $('#savedLink').innerHTML=ico('save',19);$('#savedLink').classList.toggle('active',path==='saved');
}
const originalIssues=window.ORIGINAL_ISSUES||[];
const originalUrl=key=>'https://daily.aveai.trade/'+key+'/';
const reportDateLabel=key=>key.slice(0,4)+' 年 '+Number(key.slice(5,7))+' 月 '+Number(key.slice(8,10))+' 日'+(key.endsWith('am')?'早报':'晚报');
function featureTitle(it){
 const title=esc(it.title);
 if(['2026-12-11-am/0','2026-12-14-am/0'].includes(it.id))return title.replace('，','，<br>');
 const cut=title.indexOf('，');
 return cut>=4&&cut<=12?`<span class="leadClause">${title.slice(0,cut+1)}</span>${title.slice(cut+1)}`:title
}
function hero(){
 const it=featured[slide],link='#/item/'+it.id;
 return `<div class="feature">
  <div class="art"><a class="heroArt" href="${link}" aria-label="查看${esc(it.title)}">
   ${featured.map((card,i)=>`<span class="heroFrame" aria-hidden="${i!==slide}">${picture(card,'featurePhoto')}</span>`).join('')}
   </a><div class="dots">${featured.map((f,n)=>`<button data-slide="${n}" aria-label="第 ${n+1} 条焦点" aria-pressed="${n===slide}"></button>`).join('')}</div>
   <small class="credit">${heroCredit(it)}</small></div>
  <div class="featureText">
   <div class="featureTag"><span><i></i>焦点叙事</span><time>${stamp(it.issue)}</time></div>
   <div class="heroStage">
    ${featured.map(f=>`<div class="heroMeasure" aria-hidden="true"><div class="fitTitle">${featureTitle(f)}</div><div class="fitIntro">${esc(brief(f))}</div></div>`).join('')}
    <div class="heroVoice" aria-live="polite" aria-atomic="true"><h1><a href="${link}">${featureTitle(it)}</a></h1><p>${esc(brief(it))}</p></div>
   </div>
   <div class="featureLink"><a class="readFocus" href="${link}">阅读全文 ${ico('arrow',16)}</a>
    <div ${featured.length<2?'hidden':''}><button data-slide="${(slide+featured.length-1)%featured.length}" aria-label="上一条焦点">${ico('left')}</button>
    <span class="slideNo" aria-hidden="true">${slide+1} / ${featured.length}</span>
    <button data-slide="${(slide+1)%featured.length}" aria-label="下一条焦点">${ico('right')}</button></div></div>
    ${featured.some(f=>f.tokens.length)?`<div class="heroAssets">${featuredAssets(it)}</div>`:''}
  </div></div>`
}
function heroCredit(it){return knownPic(it)?imageCredit(it):it.tokens.length?'代币图标':'Ave 洞察'}
function featuredAssets(it){
 return miniCoins(it,'focus')||`<a class="sourceN" href="#/item/${it.id}">${it.sources.length} 个报道来源 ${ico('right',14)}</a>`
}
// Avoid rebuilding offscreen stories for intermediate slides in a quick sequence.
let pendingStorySync;
function scheduleStorySync(stream,defer){
 pendingStorySync?.();
 if(!defer){syncFeatureStories();return}
 const finish=()=>{
   if(pendingStorySync!==cancel)return;
   cancel();
   if(stream.isConnected)syncFeatureStories()
 };
 const entering=new IntersectionObserver(entries=>{if(entries.some(e=>e.isIntersecting))finish()});
 const timer=setTimeout(finish,300);
 const cancel=()=>{
   entering.disconnect();clearTimeout(timer);pendingStorySync=null;
 };
 pendingStorySync=cancel;
 entering.observe(stream)
}
const heroChips=new WeakMap();
function showFeature(n,dir){
 if(n===slide||!featured[n])return;
 const stream=$('#stream');
 const defer=stream.getBoundingClientRect().top>innerHeight&&'IntersectionObserver' in window;
 const last=slide;slide=n;
 const it=featured[n],link='#/item/'+it.id;
 const feature=$('.spotlight .feature');
 const frames=feature.querySelectorAll('.heroFrame');
 frames[last].ariaHidden='true';frames[n].ariaHidden='false';
 feature.querySelector('.credit').textContent=heroCredit(it);
 const cover=feature.querySelector('.heroArt');cover.href=link;cover.setAttribute('aria-label','查看'+it.title);
 const headline=feature.querySelector('h1 a');headline.href=link;headline.innerHTML=featureTitle(it);
 feature.querySelector('.heroVoice p').textContent=brief(it);
 feature.querySelector('.readFocus').href=link;
 feature.querySelector('.slideNo').textContent=`${n+1} / ${featured.length}`;
 const arrows=feature.querySelectorAll('.featureLink button');
 arrows[0].dataset.slide=(n+featured.length-1)%featured.length;
 arrows[1].dataset.slide=(n+1)%featured.length;
 feature.querySelectorAll('.dots button').forEach((btn,i)=>btn.setAttribute('aria-pressed',String(i===n)));
 const assets=feature.querySelector('.heroAssets');
 if(assets){
   let chips=heroChips.get(assets);
   if(!chips){chips=new Map();heroChips.set(assets,chips)}
   chips.set(last,assets.firstElementChild);
   if(chips.has(n))assets.replaceChildren(chips.get(n));
   else assets.innerHTML=featuredAssets(it)
 }
 aveMotion.focusChange(dir);
 scheduleStorySync(stream,defer)
}
function visibleStream(){
 return ITEMS.filter(it=>it.id!==featured[slide].id&&(selectedChain==='all'||it.chains.includes(selectedChain)))
}
// Reconcile only the stories that entered or left the stream. Keep filters and scroll position.
function syncFeatureStories(){
 const stream=$('#stream'),all=visibleStream(),rows=all.slice(0,limit);
 if(!rows.length||stream.querySelector('.empt')||!!stream.querySelector('.more')!==(all.length>limit)){refreshStream();return}
 const byId=new Map([...stream.querySelectorAll(':scope > .story')].map(el=>[el.dataset.story,el]));
 const ids=new Set(rows.map(it=>it.id));
 for(const [id,el] of byId)if(!ids.has(id))el.remove();
 let prev=stream.querySelector('.filters');
 for(const it of rows){
   const node=byId.get(it.id);
   if(!node)prev.insertAdjacentHTML('afterend',story(it));
   else if(node!==prev.nextElementSibling)prev.after(node);
   prev=prev.nextElementSibling
 }
}
const chainPill=k=>`<span class="chain">${chainIcon(k,15)} ${esc(CHAIN[k].n)}</span>`;
function story(it,cover=true){
 const url='#/item/'+it.id;
 return `<article class="story ${cover?'':'plain'}" data-story="${esc(it.id)}"><div class="copy">
 <div class="storyTop"><span class="stamp">${stamp(it.issue)}</span>${it.chains.slice(0,2).map(chainPill).join('')}${it.imp?'<span class="tag">头条</span>':''}</div>
 <h3><a href="${url}">${featureTitle(it)}</a></h3><p>${esc(brief(it))}</p>
 ${miniCoins(it)}<div class="storyEnd">
 <a class="sourceN" href="${url}">${it.sources.length} 个来源</a>${saveBtn(it.id)}</div>
 </div>${cover?`<a class="artLink" href="${url}" aria-label="查看${esc(it.title)}">${picture(it)}</a>`:''}</article>`
}
function rankCard(items=ITEMS.filter(it=>D.slice(0,7).some(d=>d.key===it.issue)),title='热议代币',caption='近 7 期提及'){
 const m=new Map();
 items.forEach(it=>it.tokens.forEach(t=>{const k=assetKey(t);if(!m.has(k))m.set(k,{t,id:it.id,n:0});m.get(k).n++}));
 return `<section class="card side"><div class="sec-h"><h2>${ico('hot',21)}${title}</h2><span class="muted">${caption}</span></div><div class="ranks">${[...m.values()].sort((a,b)=>b.n-a.n).slice(0,7).map(({t,id,n},k)=>`<a href="#/item/${id}/${t.ca}" title="查看 ${esc(t.symbol)} 币卡"><em>${k+1}</em>${tokIcon(t,25)}<b>${esc(t.symbol)}</b><small>${esc(chainName(t.chain))}</small><span>${n} 次</span></a>`).join('')}</div></section>`
}
function dexCard(issue=latest){if(!issue.chains?.length)return '';return `<section class="card side"><div class="sec-h"><h2>${ico('pulse',20)}链上温度</h2><span class="muted">${esc((issue.chain_note||'').match(/\d{2}\/\d{2} UTC/)?.[0]||stamp(issue.key))}</span></div>
 <table class="dex"><thead><tr><th>公链</th><th>DEX 成交</th><th>较前日</th></tr></thead><tbody>${issue.chains.map(c=>`<tr><td>${chainIcon(c.chain,15)} ${esc(c.chain)}</td><td>${esc(c.vol)}</td><td>${chg(c.chg)}</td></tr>`).join('')}</tbody></table></section>`}
const joinCard=()=>`<section class="card side">${sectionHead('日报精选','#/brief')}<a href="#/issue/${latest.key}" class="latestIssue"><b>${stamp(latest.key)}</b>${esc(latest.sections[0].title)}</a></section>`;
const shortSignal=sigName;
function homeList(){
 const filters=[['all','全部'],['bsc','BSC'],['sol','Solana'],['base','Base'],['eth','Ethereum'],['robin','Robinhood'],['ely','Elysium']];
 const list=visibleStream();
 return `<div class="streamHead"><h2>链上动态</h2><a href="#/brief">日报归档 ${ico('right',15)}</a></div>
 <div class="filters">${filters.map(([k,name])=>`<button data-chain="${k}" aria-pressed="${selectedChain===k}">${esc(name)}</button>`).join('')}</div>${list.slice(0,limit).map(it=>story(it)).join('')||empty('没有该链的内容','#/brief','查看全部日报')}
 ${list.length>limit?'<button data-act="more" class="more">加载更多动态</button>':''}`
}
function pageHome(){return `<div class="grid homepage"><div class="maincol"><section class="card spotlight" aria-label="焦点报道">${hero()}</section>
 ${hotLine()}
 <section class="card feed" id="stream">${homeList()}</section>
 ${sectionHead('投研周报','#/research')}${weeklyCard(W[0])}
 ${sectionHead('访谈与 AMA','#/interview')}<div class="cols2">${profileCard(IV.profiles[0])}${amaCard(IV.ama[0],0)}</div></div>
 <aside>${timeline()}
 <a class="card side followX" href="https://x.com/AveInsight" target="_blank" rel="noopener noreferrer" aria-label="在 X 上关注 @AveInsight">
  <img src="ave-logo.svg" alt="" width="42" height="42">
  <span><b>@AveInsight</b><small>早晚报精选和当天主线</small></span>
  <span class="followAction">${ico('x',16)}关注</span>
 </a>
 ${rankCard()}${dexCard()}${topicCard()}</aside></div>`}

function tokCard(t,ref){
 const url=tokenUrl(t,ref);if(!url)return '';return `<div class="tcard" tabindex="-1" ${cardData(t)}>
   <div class="cardContext"><span>${stamp(ref.split('/')[0])}快照</span><a href="#/item/${esc(ref)}">阅读报道 ${ico('right',13)}</a></div>
   <div class="top">${tokIcon(t,36)}<b class="sym">${esc(t.symbol)}</b><span class="chip">${esc(chainName(t.chain))}</span></div>
   <div class="ca">${esc(t.ca||'合约未收录')}</div>
   <div class="st">${(t.stats||[]).map(v=>`<span>${esc(v)}</span>`).join('')}</div>
   ${t.notes?.length?`<div class="risk-box">风险与备注 · ${esc(t.notes.join('；'))}</div>`:'<small class="muted">本期未列出风险项，当前状态需另行核实。</small>'}
   <div class="acts">${tradeLink(t,url)}${t.ca?copyBtn(t.ca,'复制 CA'):''}${outbound(t.pool,'主池','btn')}</div>
 </div>`
}
const sources=refs=>refs?.length?`<div class="references">${refs.map(s=>outbound(s.url,s.label||'原文')).join('')}</div>`:'';
const intro=(title,count='')=>`<div class="pageHeading"><h1>${esc(title)}</h1><span>${esc(count)}</span></div>`;
function pageItem(key,idx){
 const it=ITEMS.find(i=>i.id===key+'/'+idx);if(!it)return empty('未找到这条内容');
 const more=ITEMS.filter(i=>it.id!==i.id&&(i.topics.some(t=>it.topics.includes(t))||i.issue===it.issue)).slice(0,3);
 const tokens=it.tokens.filter(t=>tokenUrl(t,it.id));
 return `<div class="grid itemPage"><div><article class="card reading">
 ${crumb('#/issue/'+key,stamp(key),'链上叙事')}<h1>${featureTitle(it)}</h1>
 <div class="byline"><span>Ave Insight</span>${it.chains.map(chainPill).join('')}${tokens.length?`<a class="tokenJump" href="#/item/${it.id}/${tokens[0].ca}">查看 ${tokens.length} 张代币卡 ${ico('right',14)}</a>`:''}${saveBtn(it.id)}</div>
 ${it.paras.length?`<p>${esc(it.paras[0])}</p>`:''}
 ${knownPic(it)?`<figure class="${imgMap[it.id]==='brok.jpg'?'markFigure':''}">${picture(it,'articleImage')}<figcaption>${imageCredit(it)}</figcaption></figure>`:''}
 ${it.paras.slice(1).map(p=>`<p>${esc(p)}</p>`).join('')}
 ${it.original_title&&it.original_title!==it.title?`<details class="reportHeadline"><summary>原刊标题</summary>${esc(it.original_title.replace(/^[①-⑳]\s*/,''))}</details>`:''}
  ${it.brief_en?`<details class="english"><summary>英文摘要 · English</summary><p lang="en">${esc(it.brief_en)}</p></details>`:''}
 <div class="topics">${it.topics.map(id=>`<a href="#/topic/${id}"># ${esc(TOPICS.find(t=>t.id===id).name)}</a>`).join('')}</div>
 ${it.sources.length?`<h3>资料来源</h3>${sources(it.sources)}`:''}
 <div class="share">${copyBtn(isPreview?it.title+' · '+D.find(d=>d.key===key).canonical:location.href,isPreview?'复制日报出处':'复制链接')}<a href="#/issue/${key}" class="btn">阅读完整日报</a></div>
 <div class="disc">历史快照，行情与合约风险状态可能已经变化。仅供参考。</div></article>
 <div class="card feed related">${sectionHead('同日与相关报道')}${more.map(i=>story(i,false)).join('')}</div></div>
 <aside><section class="card side">${sectionHead('文中代币')}<div class="muted">${stamp(key)} · 历史快照</div>${tokens.map(t=>tokCard(t,it.id)).join('')||'<p>本条没有已核实的关联标的。</p>'}</section>${dexCard(D.find(d=>d.key===key))}</aside></div>`;
}
function pageBrief(){
 const filtered=D.filter(d=>briefType==='all'||d.key.endsWith(briefType));
 const older=originalIssues.filter(key=>briefType==='all'||key.endsWith(briefType));
 return `${intro('链上叙事日报',stamp(latest.key)+' 更新 · '+(D.length+originalIssues.length)+' 期')}
 <div class="filters archiveFilters">${[['all','全部'],['am','早报'],['pm','晚报']].map(([k,t])=>`<button data-brief="${k}" aria-pressed="${briefType===k}">${t}</button>`).join('')}</div>
 <div class="cols3">${filtered.map(d=>{
   const it=ITEMS.find(i=>i.issue===d.key);
   return `<a href="#/issue/${d.key}" class="card dailyItem"><div class="dailyHeader"><b>${stamp(d.key)}</b><span>周${issueDate(d.key).wd}</span></div>
    <h3>${esc(it.title)}</h3><div class="cut">${esc(brief(it))}</div>
    <div class="dailyEnd"><div class="coins">${d.sections.flatMap(s=>s.tokens).slice(0,4).map(t=>tokIcon(t,25)).join('')}</div><span>${d.sections.length} 条叙事 ${ico('right',14)}</span></div></a>`
 }).join('')}</div>
 ${older.length?`<details class="card legacyReports"><summary>更多日报原刊 · ${older.length} 期</summary><div>${older.map(k=>outbound(originalUrl(k),reportDateLabel(k))).join('')}</div></details>`:''}`;
}
function pageIssue(key){return renderDaily(key)}
function legacyIssue(key){
 const d=D.find(i=>i.key===key);if(!d)return empty('未找到这期日报','#/brief','所有日报');
 return `<div class="grid"><div><section class="card reading">
 ${crumb('#/brief','日报归档',stamp(d.key))}<h1>${esc(d.title)}</h1>
 <div class="muted">${d.sections.length} 条叙事 · ${d.sections.reduce((n,i)=>n+i.tokens.length,0)} 张代币卡 · 发布时快照</div>
 <div class="tick4">${d.market.map(m=>`<div><small>${coinIcon(m.sym,16)} ${esc(m.sym)}</small><b>${esc(m.price)}</b>${chg(m.chg)}</div>`).join('')}</div>
 ${d.summary?`<p>${esc(d.summary)}</p>${sources(d.summary_sources)}`:''}
 <div class="acts">${outbound(d.canonical,"查看原版日报","btn")}${outbound(d.canonical_en,"English","btn")}</div><div class="issue-list">${ITEMS.filter(it=>it.issue===key).map(it=>`<section id="s${it.idx}">
  <h2><a href="#/item/${it.id}">${esc(it.title)} ${ico('right',19)}</a></h2>
  ${it.paras.map(p=>`<p>${esc(p)}</p>`).join('')}${sources(it.sources)}
  <div class="tokenLine">${it.tokens.map(chips).join('')}<a href="#/item/${it.id}">${it.tokens.length?'查看行情与风险':'查看详情'} ${ico('right',14)}</a>${saveBtn(it.id)}</div>
 </section>`).join('')}</div>
 <div class="disc">数据均为本期历史快照。${esc(d.metric_note||'')}</div>
 </section></div><aside>${dexCard(d)}
 <section class="card side">${sectionHead('切换期次','#/brief')}<div class="sideList">${D.map(t=>`<a class="${t.key===d.key?'current':''}" href="#/issue/${t.key}">${stamp(t.key)}<span>${t.sections.length} 条</span></a>`).join('')}</div></section></aside></div>`
}
function weeklyCard(w){
 return `<a class="card weekly" href="#/weekly/${esc(w.key)}"><span class="weekFolio" aria-hidden="true"><small>WEEKLY</small><strong>${esc(String(w.issue).padStart(2,'0'))}</strong></span>
  <div><div class="featureTag"><span>投研周报 · 第 ${w.issue} 期</span><time>${esc(w.period)}</time></div>
   <h3>${esc(w.headline||w.title)}</h3><p>${esc(w.summary)}</p><span class="go">阅读本期 ${ico('arrow',16)}</span></div></a>`
}
function pageResearch(){return intro('投研周报','共 '+W.length+' 期')+`<div class="weekList">${W.map(weeklyCard).join('')}</div>`}
function pageWeekly(id){
 const w=W.find(i=>i.key===id);if(!w)return empty('未找到这期周报','#/research','全部周报');
 return `<div class="grid"><article class="card reading">${crumb('#/research','周报归档','第 '+w.issue+' 期')}<h1>${esc(w.headline||w.title)}</h1><p class="muted">${esc(w.period)} · ${esc(w.title)}</p>
 <p>${esc(w.summary)}</p>${w.highlights.length?'<h2>本周要点</h2>':''}<ol>${w.highlights.map(v=>`<li>${esc(v)}</li>`).join('')}</ol>${sources(w.refs)}
 ${publicationCards(weeklyAssets(w),w.key,'weekly',w.date+' 周报')}
 <div class="acts"><a class="btn p" href="${esc(w.file)}" target="_blank" rel="noopener">打开完整${w.pdf?' PDF':'长图'} ${ico('up',14)}</a>${outbound(w.url,'查看原刊','btn')}</div></article>
 <aside><a class="card weeklyCover" href="${esc(w.file)}" target="_blank" rel="noopener"><img src="${esc(w.cover)}" alt="第 ${w.issue} 期周报封面"></a>${joinCard()}</aside></div>`
}

function pageSignal(no){
 const r=sig.find(i=>String(i.no)===no)||pulseUI.savedRow(no);if(!r)return empty('没有这条快讯','#/flash','回到快讯');
 const other=sig.filter(i=>i.no!==r.no&&i.coins_hint.some(c=>r.coins_hint.includes(c))).slice(0,4);
 return `<div class="grid"><div><article class="card reading">${crumb('#/flash','快讯',labelType[r.kind])}
 <h1>${esc(shortSignal(r))}</h1><div class="byline">${r.date.slice(0,16).replace('T',' ')} · 北京时间 · ${esc(r.source)} ${saveBtn(r.id)}</div>
 ${r.eqn?flashDetails(r):`<p>${esc(r.zh_excerpt)}</p>
 <details class="english"><summary>English</summary><p lang="en">${esc(r.en_excerpt)}</p></details>
 <h3>消息来源</h3><div class="references">${outbound(r.source_url,r.kind==='notice'?r.source+' 公告':r.source+' · '+(r.kind==='oi'?'持仓量数据':'K 线数据'))}</div>
 <div class="disc">${r.kind==='notice'?'此为历史公告，请以交易所最新说明为准。':'数据仅反映该时段内的市场变化，不能解释涨跌原因。'} 本条未核实对应的链和合约，不提供交易入口。</div>`}
 </article>${other.length?`<section class="card side related">${sectionHead('同币种快讯')}<div class="wire full">${other.map(signalRow).join('')}</div></section>`:''}</div><aside>${timeline()}${dexCard()}</aside></div>`;
}

function topicCard(){return `<section class="card side">${sectionHead('热门专题','#/topics')}<div class="sideList">${SHOWTOPICS.slice(0,6).map(t=>`<a href="#/topic/${t.id}"># ${esc(t.name)}<span>${byTopic(t.id).length} 篇</span></a>`).join('')}</div></section>`}
function pageTopics(){return pageHotIndex()}
function archiveTopics(){return intro('叙事专题','按历史报道聚合')+`<div class="cols3">${SHOWTOPICS.map(t=>{
 const list=byTopic(t.id);return `<a class="card topicTile" href="#/topic/${t.id}">${picture(list.find(i=>knownPic(i))||list[0],'topicArt')}<h3>${esc(t.name)}</h3><small>${list.length} 篇 · 最近更新 ${stamp(list[0].issue)}</small><p>${esc(list[0].title)}</p></a>`
 }).join('')}</div>`}
function pageTopic(id){
 const t=SHOWTOPICS.find(t=>t.id===id);if(!t)return empty('没有该专题','#/topics','查看所有专题');
 const list=byTopic(id);return `<div class="grid"><section class="card feed">${crumb('#/topics','叙事专题',t.name)}${intro(t.name,list.length+' 篇')}${list.map(it=>story(it)).join('')}</section><aside>${rankCard(list,'专题内代币','提及次数')}${topicCard()}</aside></div>`
}
function activityLabel(n,now=Date.now()){
 const start=Date.parse(n.start),end=Date.parse(n.end);
 if(!(end>start))return n.tag;
 return n.tag+' · '+(now<start?'即将开始':now<end?'进行中':'已结束')
}
function pageNews(){
 const all=ITEMS.filter(i=>/\bAve(\.ai)?\b/i.test(i.title));
 return `<div class="grid"><section class="card feed">${intro('Ave 动态','公告与活动')}${X.news.map((n,index)=>`<div class="newsRow" tabindex="-1" data-news="${index}"><small>${esc(n.date)} · ${esc(activityLabel(n))}</small><h3>${esc(n.title)}</h3><p>${esc(n.body)}</p>${outbound(n.link,'查看相关页面','btn')}</div>`).join('')}${all.map(i=>story(i)).join('')}</section><aside>${joinCard()}${topicCard()}</aside></div>`
}
function pageAbout(){return `<article class="card reading about">${intro('数据与版本','Ave Insight')}
 <h2>日报和周报</h2><p>收录 ${D.length} 期早晚报、${ITEMS.length} 条链上叙事及 ${W.length} 期周报。另有 ${originalIssues.length} 期可从日报页直达原刊。归档截至 ${reportDateLabel(latest.key)}，${outbound('https://daily.aveai.trade/latest/','查看最新一期')}。访谈与活动预告来自 Ave 官方账号。</p>
 <h2>快讯与当下热点</h2><p>打开页面并联网时，每 5 秒向 ${outbound('https://eqn.news/','方程式新闻（Equation News）')} 检查新消息。快讯显示来源时间，社媒动态单列，点击可回到来源核实。断网时保留上次快照。12 月 13 日历史行情来自币安公开数据复算，另附两条交易所公告。</p>
 <p>当下热点取自 ${outbound(aveHot.url,'Ave 日报门户')}，本版收录 ${hotSet.length} 个专题。专题更新于 ${hotClock(aveHot.asOf)}，互动数据采样于 ${hotClock(aveHot.heatAsOf)}。</p>
 <h2>Ave 学院</h2><p>产品指南来自 ${outbound(courses.home,'Ave 官方文档')}。社群与直播操作教程可切换${outbound(courses.guide,'中文')}和${outbound(courses.guide+'en/','英文')}。功能以最新版本为准。</p>
 <h2>代币卡与交易入口</h2><p>币卡按公链和完整合约地址对应到 Ave。点击交易按钮会打开该代币的详情页。请核对链、合约、流动性及风险后在 Ave 操作。本站不连接钱包或提交订单。仅凭币种简称无法确认合约时，不展示交易入口。</p>
  <h2>历史快照</h2><p>页面采用北京时间，行情、风险备注与统计数据反映收录时的状态，不实时刷新。搜索和收藏在当前浏览器内运行。</p>
 <p>内容仅供参考，不构成投资建议。</p></article>`}
function pageSaved(){
 const entries=[...saved].reverse().map(id=>{const it=ITEMS.find(x=>x.id===id);if(it)return story(it);const r=sig.find(x=>x.id===id)||(typeof id==='string'&&id.startsWith('sig/')&&pulseUI.savedRow(id.slice(4)));return r?`<div class="wire full">${signalRow(r)}</div>`:''}).join('');
 return `<div class="grid"><section class="card feed">${intro('我的收藏','保存在此浏览器')}${entries||empty('点击报道旁的书签，稍后可在这里继续阅读。','#/','浏览报道').replace('<p>',aveMotion.emptyImage('saved')+'<p>')}</section><aside>${timeline()}${topicCard()}</aside></div>`
}
function signalResult(i){
 const label=labelType[i.kind]+' · '+i.source+' · '+hotClock(i.date);
 return ['#/signal/'+i.no,label,sigName(i),[label,i.title,i.zh_excerpt,...i.coins_hint].join(' ')]
}
// The live feed replaces sig on any insertion, edit, or removal.
let indexedSignals, catalogRows;
function searchCatalog(){
 if(indexedSignals===sig&&catalogRows)return catalogRows;
 const rows=[
 ...ITEMS.map(i=>['#/item/'+i.id,stamp(i.issue),i.title,[i.title,i.original_title,i.title_en,brief(i),...i.tokens.flatMap(t=>[t.symbol,t.ca,t.chain])].join(' ')]),
 ...hotSet.map(t=>['#/hot/'+t.id,'当下热点',t.title,[t.title,t.summary,...t.symbols,...t.events.map(e=>e.title)].join(' ')]),
 ...X.news.map((n,index)=>['#/news/'+index,activityLabel(n),n.title,[n.date,n.tag,n.title,n.body].join(' ')]),
 ...publicationResults(),
 ...sig.map(signalResult),
 ...educationSearch,
 ...originalIssues.map(k=>[originalUrl(k),'日报原刊',reportDateLabel(k),[reportDateLabel(k),stamp(k),k].join(' ')]),
 ...W.map(w=>['#/weekly/'+w.key,'周报 '+w.issue,w.headline,w.title+w.headline+w.summary+w.period]),
 ...SHOWTOPICS.map(t=>['#/topic/'+t.id,'专题',t.name,t.name]),
 ...IV.profiles.map(p=>['#/iv/'+p.id,'访谈',p.title,p.title+p.guest+p.handle]),
 ...IV.ama.map((a,i)=>['#/ama/'+i,'AMA',a.title,a.title+a.guests.flat().join(' ')]),
 ...D.map(d=>['#/issue/'+d.key,'日报',d.title,d.key+d.title+stamp(d.key)])
 ];
 catalogRows=rows.map(([url,label,title,words,ca])=>[url,label,title,words.toLowerCase(),ca]);
 indexedSignals=sig;
 return catalogRows;
}
function searchMatches(raw){
 const value=raw.trim(), query=value.toLowerCase(), evm=/^0x[\da-f]{40}$/.test(query);
 if(evm||/^[a-zA-Z0-9]{32,44}$/.test(value)){
   // Base58 addresses are case-sensitive. Only link verified contract cards.
   return ITEMS.flatMap(i=>i.tokens.filter(t=>t.ca&&(evm?t.ca.toLowerCase()===query:t.ca===value)&&tokenUrl(t,i.id))
     .map(t=>['#/item/'+i.id+'/'+t.ca,stamp(i.issue)+' · '+chainName(t.chain),t.symbol+' · '+i.title]))
     .concat(publicationResults().filter(r=>evm?r[4].toLowerCase()===query:r[4]===value))
 }
 const date=value.replace(/\s/g,'').match(/^(?:(\d{4})[年\/-])?(\d{1,2})[月\/-](\d{1,2})日?(早报|晚报)?$/);
 if(date){
   const [,year,m,d,period]=date;
   const day=[m,d].map(n=>n.padStart(2,'0')).join('-');
   const onDay=k=>(!year||k.startsWith(year+'-'))&&k.slice(5,10)===day&&(!period||stamp(k).endsWith(period));
   return [...D.filter(d=>onDay(d.key)).map(d=>['#/issue/'+d.key,stamp(d.key),d.title]),
    ...originalIssues.filter(onDay).map(k=>[originalUrl(k),'日报原刊',reportDateLabel(k)]),
    ...(!period?sig.filter(r=>onDay(r.date)).map(signalResult):[])]
 }
 const index=searchCatalog();
 return query?index.filter(a=>a[3].includes(query)):
   [...index.slice(0,3),index.find(x=>x[0].startsWith('#/signal/'))].filter(Boolean)
}
// Keep typing responsive even for broad matches across the archive.
let lookupRows=[], lookupShown=0;
const lookupBatch=24;
function moreMatches(limit=lookupBatch){
 const panel=$('#results'),more=$('#moreMatches');
 const rows=lookupRows.slice(lookupShown,lookupShown+limit);
 if(!rows.length||!more)return;
 const keyboard=more===document.activeElement;
 more.insertAdjacentHTML('beforebegin',rows.map(([url,label,title])=>`<a href="${esc(url)}"${url.startsWith('https://')?' target="_blank" rel="noopener noreferrer"':''}><span>${esc(label)}</span>${esc(title)}</a>`).join(''));
 if(keyboard)panel.querySelectorAll('a')[lookupShown].focus({preventScroll:true});
 lookupShown+=rows.length;
 more.hidden=lookupShown>=lookupRows.length;
}
function find(){
 const query=$('#query').value.trim(),panel=$('#results'),same=query===panel.dataset.term;
 const keep=same?panel.scrollTop:0,limit=same?Math.max(lookupBatch,lookupShown):lookupBatch;
 const prior=same&&panel.contains(document.activeElement)?document.activeElement.getAttribute('href'):null;
 lookupRows=searchMatches(query);
 lookupShown=0;panel.dataset.term=query;
 panel.innerHTML=`<div class="muted" role="status">${query?'找到 '+lookupRows.length+' 条结果':'推荐阅读'}</div>`+
 (lookupRows.length?'<button class="btn" id="moreMatches" type="button">加载更多结果</button>':aveMotion.emptyImage('search')+'<button class="btn" data-act="resetSearch">清空搜索</button>');
 if(lookupRows.length){
   $('#moreMatches').onclick=()=>moreMatches();
   moreMatches(limit);
   if(prior)Array.from(panel.querySelectorAll('a')).find(a=>a.getAttribute('href')===prior)?.focus({preventScroll:true});
 }
 panel.scrollTop=keep;
}
$('#results').addEventListener('scroll',e=>{
 const box=e.currentTarget;
 if(box.scrollTop>0&&box.scrollHeight-box.scrollTop-box.clientHeight<120&&document.activeElement!==$('#moreMatches'))moreMatches();
},{passive:true});
function searchOpen(){const dialog=$('#lookup');if(dialog.open)return;$('#query').value='';find();dialog.showModal();$('#query').focus()}
$('#finder').onclick=searchOpen;$('#query').oninput=find;$('#closeSearch').onclick=()=>$('#lookup').close();
$('#query').addEventListener('keydown',e=>{
 if(e.key==='Enter'&&!e.isComposing&&e.keyCode!==229){
   e.preventDefault();$('#results a')?.click()
 }
});
$('#lookup').addEventListener('click',e=>{if(e.target.closest('a')||e.target===$('#lookup'))$('#lookup').close()});
document.addEventListener('keydown',e=>{if(e.key==='/'&&!document.querySelector('dialog[open]')&&!e.metaKey&&!e.ctrlKey&&e.target.tagName!=='INPUT'){e.preventDefault();searchOpen()}});
function route(keep=false){
 pendingStorySync?.();
 const [path='',a,b,address]=(location.hash||'#/').slice(2).split('/');
 const pages=new Map([['',pageHome],['brief',pageBrief],['issue',pageIssue],['item',pageItem],['flash',pageFlash],['signal',pageSignal],['research',pageResearch],['weekly',pageWeekly],['topics',pageTopics],['hot',pageHot],['topic',pageTopic],['interview',pageInterview],['iv',pageProfile],['ama',pageAma],['news',pageNews],['academy',pageAcademy],['about',pageAbout],['saved',pageSaved]]);
 renderNav(path);$('#app').innerHTML=pages.has(path)?pages.get(path)(a,b):empty('没有这个页面');
 document.title=(path?($('#app h1')?.textContent||$('#app h2')?.textContent||'内容')+' · ':'')+'Ave Insight · 洞察';
 const on=$('#nav .on');if(on)$('#nav').scrollLeft=Math.max(0,on.offsetLeft-$('#nav').clientWidth/2+on.clientWidth/2);
 if(path==='academy')adjustFilmNav();
 if(path==='flash'){
   const tabs=$('.liveTabs'),current=tabs.querySelector('[aria-pressed="true"]');
   if(current&&tabs.scrollWidth>tabs.clientWidth)tabs.scrollLeft=current.offsetLeft-tabs.offsetLeft-(tabs.clientWidth-current.offsetWidth)/2;
 }
 aveMotion.ready();
 if(!keep){
   window.scrollTo(0,0);
   const destination=path==='item'&&address?[...document.querySelectorAll('.tcard')].find(c=>c.querySelector('.ca').textContent===address):
     (path==='hot'||path==='weekly')&&b&&address?[...document.querySelectorAll('.pubCoin')].find(c=>c.dataset.ca===b&&c.dataset.chainKey===address):
     path==='news'&&a?[...document.querySelectorAll('.newsRow')].find(c=>c.dataset.news===a):null;
   if(destination){
     const folded=destination.closest('.moreCoins');
     if(folded)folded.open=true;
     destination.classList.add('located');destination.focus({preventScroll:true});
     const align=()=>destination.scrollIntoView({block:'start',behavior:'instant'});
     align();
     const cover=$('.itemPage figure img');
     if(cover&&!cover.complete){
       const y=scrollY;cover.loading='eager';
       cover.addEventListener('load',()=>{if(destination.isConnected&&Math.abs(scrollY-y)<2)align()},{once:true})
     }
   }
 }
}
async function copy(value){
 try{await navigator.clipboard.writeText(value);toast('已复制')}catch{
  const el=document.createElement('textarea');el.value=value;document.body.append(el);el.select();
  const success=document.execCommand('copy');el.remove();if(success)toast('已复制');else window.prompt('请手动复制',value)
 }
}
function refreshStream(){
 pendingStorySync?.();
 const left=$('#stream .filters').scrollLeft;
 $('#stream').innerHTML=homeList();
 $('#stream .filters').scrollLeft=left;
}
document.addEventListener('click',e=>{
 if(e.target.closest('.timeline a[href="#/flash"]')){flashType='all';flashMax=18}
 const anchor=e.target.closest('a[href^="#/"]');
 if(anchor&&anchor.hash===location.hash&&!e.ctrlKey&&!e.metaKey&&!e.shiftKey&&!e.altKey){
   e.preventDefault();route();return
 }
 const c=e.target.closest('button');if(!c)return;
 const d=c.dataset;if(d.copy)return copy(d.copy);if(d.save)return save(d.save);
 if(d.slide!==undefined){
   const n=Number(d.slide);
   const dir=c.closest('.dots')?Math.sign(n-slide):c.getAttribute('aria-label')==='上一条焦点'?-1:1;
   showFeature(n,dir);return
 }
 if(d.chain){
   selectedChain=d.chain;limit=9;refreshStream();
   const selected=$('#stream .filters [aria-pressed="true"]');
   selected.scrollIntoView({block:'nearest',inline:'nearest',behavior:'instant'});
   if(e.detail===0)selected.focus({preventScroll:true});
   return
 }
 if(d.flash){flashType=d.flash;flashMax=18;return route(true)}
 if(d.brief){briefType=d.brief;return route(true)}
 switch(d.act){
  case 'more':limit+=10;refreshStream();break;
  case 'loadFlash':flashMax+=18;route(true);break;
  case 'theme':{const next=themeIcon()?'light':'dark';document.documentElement.dataset.theme=next;try{localStorage.setItem('ai-theme',next)}catch{}themeIcon();break}
  case 'resetSearch':$('#query').value='';find();$('#query').focus();break;
 }
});
window.addEventListener('hashchange',()=>{if($('#lookup').open)$('#lookup').close();document.body.classList.add('navMoved');route();setTimeout(()=>document.body.classList.remove('navMoved'),200)});
renderTicker();themeIcon();route();pulseUI.start();
window.requestIdleCallback?.(deadline=>{if(deadline.timeRemaining()>15)searchCatalog()});

