'use strict';
// The publisher supplies the address, chain and official token URL as one record.
// No trade URL is inferred from a symbol, ticker price, pool or news text.
const tokenNetworks=new Map(Object.entries({
 sol:'solana',solana:'solana',bsc:'bsc',bnb:'bsc',eth:'eth',ethereum:'eth',
 base:'base',ely:'elysium',elysium:'elysium',robin:'robinhood',robinhood:'robinhood',xlayer:'xlayer','x layer':'xlayer'
}));
function tokenNetwork(t){return tokenNetworks.get(String(t.chain||'').trim().toLowerCase())}
function tokenUrl(t,ref,medium='daily'){
 const net=tokenNetwork(t);
 if(!net||!t.symbol||typeof t.ca!=='string'||typeof t.ave!=='string')return '';
 if(t.chain_id&&tokenNetworks.get(String(t.chain_id).toLowerCase())!==net)return '';
 const valid=net==='solana'?/^[1-9A-HJ-NP-Za-km-z]{32,44}$/:/^0x[0-9a-fA-F]{40}$/;
 if(!valid.test(t.ca)||t.ave!=='https://ave.ai/token/'+t.ca+'-'+net)return '';
 return utm(t.ave,medium,ref);
}
function cardData(t){
 return `data-token-card data-ca="${esc(t.ca)}" data-chain-key="${tokenNetwork(t)}"`
}
function tradeLink(t,url,mode='full'){
 if(!url)return '';
 const label=mode==='mini'?'交易':riskyCoin(t)?'查看交易页':'去 Ave 交易';
 const desc=`在 Ave 查看并交易 ${t.symbol} · ${chainName(t.chain)} · ${t.ca}`;
 return `<a class="aveTrade ${mode==='mini'?'miniTrade':'btn p'}" href="${esc(url)}" aria-label="${esc(desc)}" title="${esc(desc)}" target="_blank" rel="noopener noreferrer">${label} ${ico('up',mode==='mini'?12:14)}</a>`
}
function riskyCoin(t){return t.security_status==='flagged'||(t.notes||[]).some(x=>/高风险|高危/.test(x))}
function miniCoins(it,medium='feed'){
 const parts=it.tokens.map(t=>{
   const url=tokenUrl(t,it.id,medium);if(!url)return '';
   const title=`${t.symbol} · ${chainName(t.chain)} · ${t.ca}`;
   const short=t.ca.slice(0,t.ca.startsWith('0x')?6:3)+'…'+t.ca.slice(-4);
   const net=({solana:'SOL',bsc:'BSC',base:'Base',eth:'ETH',elysium:'ELY',robinhood:'RH'})[tokenNetwork(t)]||chainName(t.chain);
   // Some launchpads reuse the same vanity suffix on every address.
   const shared=medium==='focus'&&it.tokens.some(other=>other.ca&&other.ca!==t.ca&&tokenNetwork(other)===tokenNetwork(t)&&other.ca.endsWith(t.ca.slice(-4)));
   const hint=shared?t.ca.replace(/^0x/,'').slice(0,3)+'…':t.ca.slice(-4);
   const detail=medium==='focus'?`${esc(net)}<span class="caEnd${shared?' caPrefix':''}">${esc(hint)}</span>`:`${esc(chainName(t.chain))} · ${short}`;
   return `<span class="miniCoin" ${cardData(t)}>
    <a class="miniInfo" href="#/item/${it.id}/${t.ca}" aria-label="查看币卡 ${esc(title)}" title="${esc(title)}">${tokIcon(t,24)}
    <span><b>${esc(t.symbol)}</b><small>${detail}</small></span></a>
    ${riskyCoin(t)?'<span class="miniWarning">风险提示</span>':''}${tradeLink(t,url,'mini')}</span>`
 }).join('');
 return parts?`<div class="miniCoins">${parts}</div>`:''
}
function weeklyAssets(w){
 return (window.WEEKLY_TOKENS?.[w.key]||[]).filter(t=>t.source===w.url&&tokenUrl(t,w.key,'weekly'))
}
let cardIcons;
function enrichedToken(t){
 if(!cardIcons){
   cardIcons=new Map();
   for(const it of ITEMS)for(const item of it.tokens){
     const key=assetKey(item);
     if(item.icon&&tokenUrl(item,it.id)&&!cardIcons.has(key))cardIcons.set(key,item.icon)
   }
 }
 if(t.notes?.some(n=>n.includes('头像待核')))return {symbol:t.symbol,chain:t.chain};
 return {...t,icon:cardIcons.get(assetKey(t))||''}
}
function publicationResults(){
 const rows=[];
 function add(kind,id,name,label,tokens){
   for(const t of tokens||[]){
     if(!tokenUrl(t,id,kind))continue;
     const href=`#/${kind}/${id}/${t.ca}/${tokenNetwork(t)}`;
     rows.push([href,label+' · '+chainName(t.chain),t.symbol+' · '+name,[t.symbol,t.ca,t.role,chainName(t.chain)].join(' '),t.ca])
   }
 }
 for(const t of hotSet)add('hot',t.id,t.title,'专题',t.tokens);
 for(const w of W)add('weekly',w.key,w.headline,'周报 '+w.issue,weeklyAssets(w));
 return rows
}
function publicationCards(tokens,ref,medium,stampLabel){
 const valid=(tokens||[]).filter(t=>tokenUrl(t,ref,medium));
 if(!valid.length)return '';
 function render(t){
   const url=tokenUrl(t,ref,medium);
   const time=t.asOf?hotClock(t.asOf):stampLabel;
   const liquidity=(t.stats||[]).find(x=>x.includes('流动性'));
   const info=[t.relation,...(t.stats||[]).filter(x=>x!==liquidity)].filter(Boolean);
   return `<section class="pubCoin" ${cardData(t)} tabindex="-1">
    <div class="pubHead">${tokIcon(enrichedToken(t),30)}<b>${esc(t.symbol)}</b><small>${esc(chainName(t.chain))}</small></div>
    ${t.role?`<div class="coinRole">${esc(t.role)}</div>`:''}
    <code class="pubCA">${esc(t.ca)}</code>
    ${liquidity?`<div class="poolAtIssue">${esc(time)} · ${esc(liquidity)}</div>`:''}
    ${t.notes?.length?`<div class="risk-box${riskyCoin(t)?' coinRisk':''}">${esc(t.notes.join(' · '))}</div>`:''}
    ${info.length?`<details class="coinMetrics"><summary>${liquidity?'快照与说明':esc(time)+' 快照与说明'}</summary>${info.map(line=>`<div>${esc(line)}</div>`).join('')}</details>`:`<small class="muted">${esc(time)} 收录</small>`}
    <div class="coinOps">${tradeLink(t,url)}${copyBtn(t.ca,'复制 CA')}</div></section>`
 }
 const visible=medium==='weekly'?2:4;
 const grid=rows=>`<div class="pubGrid">${rows.map(render).join('')}</div>`;
 return `<div class="pubCoins ${medium==='weekly'?'weeklyCoins':'topicCoins'}">
   <div class="pubTitle"><h2>${medium==='weekly'?'本期代币':'专题代币'}</h2><small>${valid.length} 张币卡</small></div>
   ${grid(valid.slice(0,visible))}
   ${valid.length>visible?`<details class="moreCoins"><summary>其余 ${valid.length-visible} 张币卡</summary>${grid(valid.slice(visible))}</details>`:''}
   <div class="coinNotice">数据为当期快照。请在 Ave 核对链和合约，确认交易。</div></div>`
}
