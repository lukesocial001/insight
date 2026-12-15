'use strict';
const pulseUI=(()=>{
 const seed=window.AVE_UPDATES;
 const provider='方程式新闻（Equation News）';
 const beijing=ms=>new Date(ms+28800000).toISOString();
 const formatted=ms=>beijing(ms).slice(5,16).replace('-','/').replace('T',' ');
 const today=()=>beijing(Date.now()).slice(0,10);
 const asText=(s,n)=>String(s||'').replace(/\s+/g,' ').trim().slice(0,n);
 const cutoff=()=>Math.max( Date.parse('2026-12-14T00:00:00+08:00'),Date.now()-48*3600000);
 const urlOf=s=>{try{const u=new URL(s);return u.protocol==='https:'&&!u.username&&!u.password?u.href:''}catch{return ''}};
 const rows=new Map();
 let phase='snapshot', checked=0, timer=0, pending=false, failures=0, paused=false, retryAt=0;
 const cache='ave-eqn-local-v1', pinKey='ave-eqn-bookmarks-v1';
 const pins=new Map();
 let oldCache=[], pinsReady=false;
 let historyPage=null, reviewAt=0, established=false;
 const feedURL='https://api.eqn.news/public/v1/news?limit=50';
 const category=ch=>ch.some(i=>['cz','elon'].includes(i))?'social':ch.includes('pricechange')?'price':ch.includes('oi')?'oi':ch.some(i=>['binance','korea','major','tier2','tier3','alpha','earn'].includes(i))?'notice':ch.includes('tradfi')?'finance':'news';
 function parse(x){
   if(!x||!Number.isSafeInteger(x.no)||x.no<1||!Array.isArray(x.channels)||!Array.isArray(x.coins||[]))return;
   const ms=Date.parse(x.time),link=urlOf(x.url);
   if(!Number.isFinite(ms)||ms>Date.now()+120000||!/^https:\/\/eqn\.news\/(?:monitor|main|tradfi)\/\d+$/.test(link)||link.split('/').pop()!==String(x.no))return;
   const zh=asText(x.zh||x.en,126);
   if(!zh)return;
   return {no:x.no,time:new Date(ms).toISOString(),url:link,channels:x.channels.filter(v=>typeof v==='string').slice(0,15),
     zh:zh.length>125?zh.slice(0,125)+'…':zh,source:asText(x.source,65),source_url:urlOf(x.source_url),
     coins:(x.coins||[]).slice(0,12).map(v=>asText(v,30))};
 }
 function merge(all){
   const changed=new Set();
   let pinsChanged=false;
   for(const x of all){
     const obj=parse(x);if(!obj)continue;
     if(JSON.stringify(rows.get(obj.no))===JSON.stringify(obj))continue;
     rows.set(obj.no,obj);
     changed.add('eqn-'+obj.no);
     if(pins.has(obj.no)){pins.set(obj.no,obj);pinsChanged=true}
   }
   if(pinsChanged)writePins();
   return changed;
 }
 merge(seed.flash);
 try{
   const d=JSON.parse(localStorage.getItem(cache)||'{}');
   if(Array.isArray(d.items)&&d.at<=Date.now()){
     if(d.at>Date.parse(seed.flashAt)){merge(d.items);checked=d.at}
     else oldCache=d.items;
   }
 }catch{}
 function writePins(){
   try{localStorage.setItem(pinKey,JSON.stringify([...pins.values()]));return true}catch{return false}
 }
 // The bookmark set is initialized in insight.js, after this script loads.
 function loadPins(){
   if(pinsReady)return;
   pinsReady=true;
   let snapshots=[];
   try{const items=JSON.parse(localStorage.getItem(pinKey));if(Array.isArray(items))snapshots=items}catch{}
   for(const raw of [...oldCache,...snapshots,...rows.values()]){
     const row=parse(raw);
     if(row&&saved.has('sig/eqn-'+row.no))pins.set(row.no,row);
   }
   oldCache=[];
   if(pins.size||snapshots.length)writePins();
 }
 function savedRow(id){
   if(!/^eqn-\d+$/.test(id)||!saved.has('sig/'+id))return;
   loadPins();
   const row=pins.get(Number(id.slice(4)));
   if(row)return entry(row);
 }
 function pin(id,flag){
   if(!/^eqn-\d+$/.test(id))return true;
   loadPins();
   const key=Number(id.slice(4));
   if(flag){
     const row=rows.get(key)||pins.get(key);
     if(!row)return false;
     pins.set(key,row);
   }else pins.delete(key);
   return writePins();
 }
 function entry(x){
     const text=x.zh.replace(/^[🟢🔴⚡️\s]+/u,'');
     const coins=x.coins.length?x.coins:Array.from(text.matchAll(/\b([A-Z0-9]{1,24})USDT\b/g),m=>m[1]);
     return {no:'eqn-'+x.no,id:'sig/eqn-'+x.no,eqn:x.url,kind:category(x.channels),source:x.source||'方程式新闻',
      published_at:x.time,date:beijing(Date.parse(x.time)),source_url:x.source_url,coins_hint:coins,zh_excerpt:text,
      title:text.length<=70?text:text.slice(0,69)+'…'};
 }
 function assemble(archive){return [...Array.from(rows.values(),entry),...archive].sort((a,b)=>b.date.localeCompare(a.date))}
 function status(){
   const ready=phase==='ok'&&Date.now()-checked<24000;
   const label=paused?'已暂停':ready?'同步中':phase==='partial'?'补录待重试':phase==='catchup'?'补录中':phase==='error'?'暂离线':phase==='retry'?'稍后重试':phase==='connecting'?'连接中':'快讯快照';
   const at=checked||Date.parse(seed.flashAt);
   return `<span class="streamStatus ${ready&&!paused?'active':''}"><i></i>${label} · ${ready?beijing(at).slice(11,19):formatted(at)}</span>`
 }
 function setText(node,value){
   if(node.textContent!==value)node.textContent=value
 }
 // Retain links and save buttons even when their headline or source is corrected.
 function updateWire(wire,items,dirty,full){
   const nodes=new Map([...wire.children].map(n=>[n.dataset.wireId,n]));
   const wanted=new Set(items.map(r=>r.no));
   if(!items.length&&full){
     if(!wire.querySelector('.muted'))wire.innerHTML=emptyWire;
     return
   }
   const focused=wire.contains(document.activeElement)?document.activeElement:null;
   for(const [id,n] of nodes)if(!wanted.has(id))n.remove();
   let cursor=wire.firstElementChild;
   const template=document.createElement('template');
   for(const row of items){
     let node=nodes.get(row.no);
     if(!node||dirty.has(row.no)){
       template.innerHTML=full?signalRow(row):timelineRow(row);
       const next=template.content.firstElementChild;
       if(!node)node=next;
       else{
         const meta=node.querySelector('.sigmeta'),replacement=next.querySelector('.sigmeta');
         if(!meta.isEqualNode(replacement))meta.replaceWith(replacement);
         setText(node.querySelector(full?'h3 a':'strong'),sigName(row));
         if(full){
           setText(node.querySelector('.wirefoot span'),row.source);
           const from=node.querySelector('.wirefoot a'),to=next.querySelector('.wirefoot a');
           if(from.href!==to.href)from.href=to.href
         }
       }
     }
     if(node!==cursor)wire.insertBefore(node,cursor);
     cursor=node.nextElementSibling;
   }
   if(focused?.isConnected&&document.activeElement!==focused)focused.focus({preventScroll:true})
 }
 function updateFlash(root,previous,dirty){
   const wire=root.querySelector('.wire.full'),list=flashRows();
   const reading=wire.getBoundingClientRect().top<document.querySelector('header').getBoundingClientRect().bottom;
   let anchor,top;
   if(reading){
     // Preserve the loaded page when a matching story arrives before its last row.
     // Corrections, out-of-filter stories and older backfills do not grow the page.
     const oldIds=new Set(previous.map(r=>r.no));
     const boundary=wire.lastElementChild?.dataset.wireId;
     const end=list.findIndex(r=>r.no===boundary);
     if(end>=flashMax){
       const inserted=list.slice(0,end).filter(r=>!oldIds.has(r.no)).length;
       flashMax=Math.min(end+1,flashMax+inserted)
     }
     const keep=new Set(list.slice(0,flashMax).map(r=>r.no));
     const edge=document.querySelector('header').getBoundingClientRect().bottom;
     anchor=[...wire.children].find(n=>keep.has(n.dataset.wireId)&&n.getBoundingClientRect().top>=edge);
     top=anchor?.getBoundingClientRect().top;
   }
   updateWire(wire,list.slice(0,flashMax),dirty,true);
   setText(root.querySelector('.archiveInfo'),archiveLabel(list.length));
   const more=root.querySelector('[data-act="loadFlash"]');
   if(list.length<=flashMax)more?.remove();
   else if(!more)wire.insertAdjacentHTML('afterend',moreFlash);
   if(anchor){
     const delta=anchor.getBoundingClientRect().top-top;
     if(Math.abs(delta)>=.5)window.scrollBy({top:delta,behavior:'instant'})
   }
 }
 function paint(dirty){
   if(dirty?.size){
     const previous=sig;
     sig=assemble(archiveSignals);
     const root=document.querySelector('#app');
     const [,cur='',id]=location.hash.split('/');
     if(cur==='flash'){
       updateFlash(root,previous,dirty);
     }else if((cur==='signal'&&dirty.has(id))||(cur==='saved'&&[...dirty].some(k=>saved.has('sig/'+k)))){
       route(true);
     }else{
       for(const wire of root.querySelectorAll('.timeline .wire')){
         updateWire(wire,timelineItems(),dirty,false)
       }
     }
     if(document.querySelector('#lookup')?.open)find();
   }
   const label=status();
   document.querySelectorAll('[data-eqn-status]').forEach(t=>{if(t.innerHTML!==label)t.innerHTML=label});
   document.querySelectorAll('[data-feed-toggle]').forEach(t=>{
     setText(t,toggleLabel());
     if(t.getAttribute('aria-pressed')!==String(paused))t.setAttribute('aria-pressed',String(paused))
   });
 }
 function schedule(ms){clearTimeout(timer);if(!paused&&!document.hidden)timer=setTimeout(refresh,ms)}
 async function readPage(cursor=''){
   const res=await fetch(feedURL+(cursor?'&before='+encodeURIComponent(cursor):''),{
     cache:'no-cache',credentials:'omit',referrerPolicy:'no-referrer',signal:AbortSignal.timeout(10000)
   });
   if(!res.ok){
     if(res.status===429){
       const wait=res.headers.get('Retry-After');
       retryAt=Date.now()+Math.max(60000,Number(wait)*1000||Date.parse(wait)-Date.now()||0);
     }
     throw Error('feed');
   }
   const data=await res.json();
   if(!Array.isArray(data.items))throw Error('format');
   const valid=data.items.map(parse).filter(Boolean), from=cutoff();
   const items=valid.filter(row=>Date.parse(row.time)>=from);
   if((!cursor&&!items.length)||(data.items.length&&!valid.length))throw Error('empty');
   return {
     items,overlap:items.some(row=>rows.has(row.no)),
     next:items.length&&items.length===valid.length?String(data.next_cursor||''):''
   };
 }
 function commit(items){
   const dirty=merge(items),from=cutoff();
   const ordered=[...rows.values()].sort((a,b)=>b.time.localeCompare(a.time));
   ordered.forEach((row,i)=>{
     if((i>=500||Date.parse(row.time)<from)&&location.hash!=='#/signal/eqn-'+row.no){
       rows.delete(row.no);dirty.add('eqn-'+row.no);
     }
   });
   if(dirty.size){
     try{localStorage.setItem(cache,JSON.stringify({items:[...rows.values()],at:checked}))}catch{}
   }
   paint(dirty);
 }
 function syncPhase(){
   if(retryAt>Date.now())return 'retry';
   if(historyPage?.failed)return 'partial';
   return historyPage?.urgent?'catchup':'ok';
 }
 // Give the latest page priority. Recover gaps one page at a time, and
 // occasionally revisit older pages for late insertions and corrections.
 async function backfill(){
   const job=historyPage;
   if(!job||job.due>Date.now())return;
   await new Promise(resolve=>setTimeout(resolve,1050));
   if(paused||document.hidden)return;
   try{
     if(!/^\d+-\d+$/.test(job.cursor)||job.seen.has(job.cursor)){
       // A malformed or looping cursor cannot be retried. Rebase on a fresh head.
       historyPage=null;
       reviewAt=0;
       phase='partial';
       paint(false);
       return;
     }
     const page=await readPage(job.cursor);
     if(paused)return;
     job.seen.add(job.cursor);
     if(!page.next||job.seen.size>=11){
       historyPage=null;
       reviewAt=Date.now()+180000;
     }else{
       job.cursor=page.next;
       job.failed=0;
       job.urgent=job.urgent&&!page.overlap;
       job.due=Date.now()+(job.urgent?0:60000);
     }
     phase=syncPhase();
     commit(page.items);
   }catch{
     job.failed++;
     job.due=Date.now()+Math.min(120000,5000*2**job.failed);
     phase=syncPhase();
     paint(false);
   }
 }
 async function refresh(){
   if(paused||pending||document.hidden)return;
   if(Date.now()<retryAt){schedule(retryAt-Date.now());return}
   if(navigator.onLine===false){phase='error';paint(false);schedule(30000);return}
   pending=true;
   const started=Date.now();
   if(!checked||started-checked>=24000){phase='connecting';paint(false)}
   let delay=5000;
   try{
     const head=await readPage();
     if(paused)return;
     failures=0;checked=Date.now();
     if(!head.next)historyPage=null;
     else if(!head.overlap||(!historyPage&&checked>=reviewAt)){
       historyPage={cursor:head.next,due:0,urgent:!head.overlap,failed:0,seen:new Set()};
     }
     phase=syncPhase();
     // Only genuinely newer IDs on the live head can announce an arrival.
     const newest=established?Math.max(...Array.from(rows.values(),row=>Date.parse(row.time))):Infinity;
     const fresh=[...new Set(head.items.filter(row=>!rows.has(row.no)&&Date.parse(row.time)>newest).map(row=>'eqn-'+row.no))];
     established=true;
     commit(head.items);
     if(!paused&&!document.hidden)aveMotion.fresh(fresh);
     await backfill();
     delay=Math.max(1050,5000-(Date.now()-started));
   }catch{
     phase=retryAt>Date.now()?'retry':'error';failures++;
     delay=Math.min(120000,5000*2**Math.min(5,failures));paint(false);
   }finally{
     pending=false;
     schedule(Math.max(retryAt-Date.now(),delay));
   }
 }
 function start(){
   loadPins();
   if(location.protocol==='http:'&&['127.0.0.1','localhost'].includes(location.hostname)){
     let build='';
     const watch=async()=>{
       if(paused||document.hidden||navigator.onLine===false)return;
       try{
         const h=await fetch('./index.html',{method:'HEAD',cache:'no-store',signal:AbortSignal.timeout(6500)});
         const version=h.headers.get('X-Ave-Edition');
         if(!version||paused||document.hidden)return;
         if(build&&version!==build){
           if(document.querySelector('dialog[open]')||[...document.querySelectorAll('video')].some(v=>!v.paused))return;
           if(!location.hash||['#/','#/topics','#/brief'].includes(location.hash)){location.reload();return}
           toast('日报或热点已更新，刷新查看');
         }
         build=version
       }catch{}
     };
     watch();setInterval(watch,30000);document.addEventListener('visibilitychange',watch)
   }
   document.addEventListener('visibilitychange',()=>{clearTimeout(timer);if(!document.hidden&&!paused)refresh()});
   addEventListener('online',refresh);addEventListener('offline',()=>{phase='error';paint(false)});
   document.addEventListener('click',e=>{if(e.target.closest('[data-feed-toggle]')){paused=!paused;clearTimeout(timer);paint(false);if(!paused)refresh()}});
   refresh();
 }
 const toggleLabel=()=>paused?'继续同步':'暂停';
 return {assemble,status,start,today,provider,toggleLabel,pin,savedRow};
})();
function sigMeta(r,withSource=false){
 const when=(r.date.slice(0,10)===pulseUI.today()?'':r.date.slice(5,10).replace('-','/')+' ')+r.date.slice(11,16);
 const source=withSource&&!['price','oi'].includes(r.kind)?Array.from(r.source||''):[];
 const origin=source.length?`<span class="wireOrigin">${esc(source.length>15?source.slice(0,14).join('')+'…':source.join(''))}</span>`:'';
 return `<div class="sigmeta"><time>${when}</time><span class="type ${r.kind}">${labelType[r.kind]}</span>${origin}</div>`
}
function timelineItems(){return sig.filter(i=>i.kind!=='social').slice(0,4)}
function timelineRow(r){
 return `<a class="wireitem" data-wire-id="${esc(r.no)}" href="#/signal/${r.no}">${sigMeta(r,true)}<strong>${esc(sigName(r))}</strong></a>`
}
function timeline(){
 return `<section class="card side timeline"><div class="wooHeader"><div class="wooHeading">${sectionHead(ico('bolt',21)+'精选快讯','#/flash','全部快讯')}
 <div class="sigsDate"><a href="https://eqn.news/" rel="noopener noreferrer" target="_blank">方程式新闻</a><span data-eqn-status>${pulseUI.status()}</span></div>
 </div>${aveMotion.face()}</div><div class="wire">${timelineItems().map(timelineRow).join('')}</div>
 <a href="#/flash" class="allSignals">查看全部快讯 ${ico('right',14)}</a></section>`
}
const emptyWire='<p class="muted">当前时段没有此类消息</p>';
const moreFlash='<button data-act="loadFlash" class="more">加载更多快讯</button>';
const archiveLabel=count=>count+' 条 · 按时间倒序';
function flashRows(){
 return sig.filter(r=>flashType==='all'||(flashType==='focus'?r.kind!=='social':flashType==='news'?['finance','news'].includes(r.kind):r.kind===flashType));
}
function pageFlash(){
 const list=flashRows();
 const tabs=[['focus','精选'],['all','全部'],['news','要闻与财经','要闻'],['notice','交易所公告','公告'],['price','价格异动','价格'],['oi','持仓异动','持仓'],['social','社媒']];
 return `<div class="grid"><section class="card feed"><div class="wooFlash">${intro('市场快讯','北京时间')}${aveMotion.face()}</div>
 <div class="pulseBar"><a href="https://eqn.news/" target="_blank" rel="noopener noreferrer" title="${pulseUI.provider}">方程式新闻<span class="providerEn">（Equation News）</span></a><span data-eqn-status>${pulseUI.status()}</span><button data-feed-toggle>${pulseUI.toggleLabel()}</button></div>
 <div class="filters liveTabs">${tabs.map(([k,t,brief])=>`<button data-flash="${k}" aria-pressed="${flashType===k}" title="${t}" aria-label="${t}">${brief?`<span class="tabLong">${t}</span><span class="tabBrief">${brief}</span>`:t}</button>`).join('')}</div>
 <div class="archiveInfo" title="${flashType==='focus'?'社媒动态单列。':''}前台同步时每 5 秒检查">${archiveLabel(list.length)}</div>
 <div class="wire full">${list.slice(0,flashMax).map(signalRow).join('')||emptyWire}</div>${list.length>flashMax?moreFlash:''}</section>
 <aside>${joinCard()}${rankCard()}${dexCard()}</aside></div>`
}
function signalRow(r){
 return `<div class="wireitem" data-wire-id="${esc(r.no)}">${sigMeta(r)}<h3><a href="#/signal/${r.no}">${esc(sigName(r))}</a></h3>
 <div class="wirefoot"><span>${esc(r.source)}</span>${r.eqn?outbound(r.eqn,'方程式原文'):`<a href="#/signal/${r.no}">查看来源 ${ico('right',14)}</a>`}${saveBtn(r.id)}</div></div>`
}
function flashDetails(r){
 const origin=r.source_url.includes('api.eqn.news/public/archive/')?'公告存档':'上游原文';
 return `${r.title!==r.zh_excerpt?`<p>${esc(r.zh_excerpt)}</p>`:''}
 <h3>消息来源</h3><div class="references">${outbound(r.eqn,pulseUI.provider)}${outbound(r.source_url,origin)}</div>
 <div class="disc">${esc(r.source)} · 此处展示消息摘录，详情与后续修订请查阅原文。相关币种仅作检索线索。</div>`
}

