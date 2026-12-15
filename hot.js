'use strict';
const aveHot=window.AVE_UPDATES.hot;
const hotClock=t=>String(t).slice(5,16).replace('-','/').replace('T',' ');
const hotSet=[aveHot.featured,...aveHot.topics.filter(t=>t.id!==aveHot.featured.id).sort((a,b)=>b.updated.localeCompare(a.updated))];
const hotIcon=t=>{
 const token=t.tokens?.find(c=>tokenUrl(c,t.id,'topic'));
 return token?tokIcon(enrichedToken(token),32):`<span class="hotGlyph">${ico('hot',21)}</span>`
};
function hotLine(){
 const fresh=hotSet.filter(t=>t.updated.slice(0,10)===aveHot.asOf.slice(0,10)).slice(0,2);
 return `<section class="card currentTopics"><div class="sec-h"><h2>${ico('hot',20)}当下热点</h2><a href="#/topics">全部专题 ${ico('right',14)}</a></div>
 <div class="hotLinks">${(fresh.length?fresh:[hotSet[0]]).map(t=>`<a href="#/hot/${t.id}">${hotIcon(t)}<span><b>${esc(t.symbols.slice(0,3).join(' · ')||t.category)}</b><small>${esc(t.events[0].title)}</small></span></a>`).join('')}</div></section>`
}
function pageHotIndex(){
 const fresh=hotSet.filter(t=>t.updated.slice(0,10)===aveHot.asOf.slice(0,10)||t.id===aveHot.featured.id);
 const earlier=hotSet.filter(t=>!fresh.includes(t));
 const grid=(list,css='')=>`<div class="hotDirectory ${css}">${list.map(t=>`<a href="#/hot/${t.id}" class="card hotTile">
 <div class="hotTop">${hotIcon(t)}<b>${esc(t.category)}</b><span>${hotClock(t.updated)}</span></div>
 <h3>${esc(t.title)}</h3><p>${esc(t.summary)}</p><div class="hotEnd">${t.events.length} 条进展 · ${esc(t.chains.join(' / '))} ${ico('right',14)}</div></a>`).join('')}</div>`;
 return intro('当下热点',hotClock(aveHot.asOf)+' 更新 · '+fresh.length+' 个专题')+grid(fresh,fresh.length<=2?'hotFocus':'')+
 (earlier.length?'<div class="hotDivider"></div>'+intro('过往专题',earlier.length+' 个专题')+grid(earlier):'')+
 '<div class="hotDivider"></div>'+archiveTopics()
}
function pageHot(key){
 const t=hotSet.find(v=>v.id===key);
 if(!t)return empty('未找到这个专题','#/topics','查看所有专题');
 const issues=t.issues.filter(k=>D.some(d=>d.key===k)||originalIssues.includes(k)).sort().reverse();
 const recent=issues.find(k=>D.some(d=>d.key===k));
 const quickRead=recent?`<a class="btn" href="#/issue/${recent}">阅读 ${stamp(recent)} ${ico('right',14)}</a>`:'';
 const heat=hotClock(aveHot.heatAsOf);
 return `<div class="grid"><article class="card reading hotStory">${crumb('#/topics','当下热点',t.category)}
 <h1>${esc(t.title)}</h1><div class="byline">${hotClock(t.updated)} 更新 · ${esc(t.chains.join(' / '))}</div>
 <p>${esc(t.summary)}</p><div class="acts">${quickRead}${outbound(t.url,'查看 Ave 专题','btn p')}${t.symbols.length>1?outbound(t.compareUrl,'对比相关代币','btn'):''}</div>
 ${publicationCards(t.tokens,t.id,'topic',hotClock(t.updated))}
 <h2>进展与出处</h2><div class="wire hotWire">${t.events.map(e=>`<section class="wireitem"><div class="sigmeta"><time>${hotClock(e.time)}</time>${e.delta!=null?`<span class="hotDelta">原帖互动 +${Number(e.delta).toLocaleString('en-US')}</span>`:''}</div>
 <h3>${esc(e.title)}</h3><div class="wirefoot">${outbound(e.url,e.source)}${e.postUrl&&e.postUrl!==e.url?outbound(e.postUrl,'互动原帖'):''}</div></section>`).join('')}</div>
 <div class="disc">时间为北京时间。互动增量采样于 ${heat}，来自 Ave 当期统计。</div>
 ${issues.length?`<h3>关联日报</h3><div class="acts">${issues.map(k=>D.some(d=>d.key===k)?`<a class="btn" href="#/issue/${k}">${stamp(k)}</a>`:outbound(originalUrl(k),stamp(k),'btn')).join('')}</div>`:''}</article>
 <aside>${timeline()}${joinCard()}</aside></div>`
}

