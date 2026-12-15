'use strict';
// Cards share the verified public URL and optional in-app handoff.
function renderDaily(key) {
  const d = D.find(row=>row.key===key);
  if(!d)return legacyIssue(key);
  const items = ITEMS.filter(it=>it.issue===key);
  const total = items.reduce((n,it)=>n+it.tokens.filter(t=>tokenUrl(t,it.id)).length,0);
  const ts = Date.parse(d.market_cutoff);
  const at = Number.isFinite(ts)?' · 行情截于 '+new Date(ts+28800000).toISOString().slice(11,16)+' 北京时间':'';
  const compact = matchMedia('(max-width:720px)').matches;
  const original = d.canonical;
  function quote(t,ref){
    const url=tokenUrl(t,ref),notes=(t.notes||[]).filter(Boolean);
    const risky=riskyCoin(t);
    if(!url)return `<div class="dv-note">${esc(t.symbol)} · ${esc(notes.join('，')||'仅供观察，未核实合约')}</div>`;
    return `<div class="dv-quote" ${cardData(t)}>
      <div class="dv-pair"><a class="aveTrade" href="${esc(url)}" rel="noopener noreferrer" target="_blank" aria-label="查看 ${esc(t.symbol)} 行情">${tokIcon(t,30)}<b>${esc(t.symbol)}</b><small>${esc(chainName(t.chain))}</small>${ico('up',12)}</a>${copyBtn(t.ca,'复制 CA')}</div>
      <code class="dv-ca">${esc(t.ca)}</code>
      ${notes.length?`<div class="dv-note${risky?' dv-risk':''}">${esc(notes.join(' · '))}</div>`:''}
      <div class="dv-stats">${(t.stats||[]).map(v=>`<span>${esc(v)}</span>`).join('')}</div>
      <div class="dv-ops">${t.pool_address?`<details class="dv-pool"><summary>主池地址</summary><code class="dv-ca">${esc(t.pool_address)}</code><div class="acts">${outbound(t.pool,'查看主池','btn')}${copyBtn(t.pool_address,'复制池地址')}</div></details>`:outbound(t.pool,'查看主池','dv-link')}${tradeLink(t,url)}</div>
    </div>`;
  }
  function section(it){
    const short=brief(it);
    const rest=it.paras.filter((p,i)=>i!==0||p!==short);
    return `<section id="s${it.idx}">
      <div class="dv-head"><h2><a href="#/item/${esc(it.id)}">${esc(it.title)} ${ico('right',15)}</a></h2>${saveBtn(it.id)}</div>
      <p class="dv-short">${esc(short)}</p>
      ${it.tokens.length?`<div class="dv-pairs">${it.tokens.map(t=>quote(t,it.id)).join('')}</div>`:''}
      <details class="dv-detail" ${compact?'':'open'}><summary>详情与来源 · ${it.sources.length}</summary>
        ${rest.map(p=>`<p>${esc(p)}</p>`).join('')}${sources(it.sources)}
        ${it.brief_en?`<details class="english"><summary>英文摘要 · English</summary><p lang="en">${esc(it.brief_en)}</p></details>`:''}
      </details>
    </section>`;
  }
  return `<div class="grid"><div><article class="card reading dv-reader" data-dv-mode="${compact?'brief':'full'}">
    ${crumb('#/brief','日报归档',stamp(key))}<h1>${esc(d.title)}</h1>
    <div class="muted">${items.length} 条叙事 · ${total} 张代币卡${at}</div>
    <div class="dv-tools"><div class="acts">${outbound(original,'原版日报','btn')}${outbound(d.canonical_en,'English','btn')}</div>
      <div class="dv-switch" role="group" aria-label="阅读模式"><button data-dv="brief" aria-pressed="${compact}">精简</button><button data-dv="full" aria-pressed="${!compact}">详细</button></div>
    </div>
    <details class="dv-market" ${compact?'':'open'}><summary>市场概览</summary>
      <div class="tick4">${d.market.map(m=>`<div><small>${coinIcon(m.sym,16)} ${esc(m.sym)}</small><b>${esc(m.price)}</b>${chg(m.chg)}</div>`).join('')}</div>
      ${d.summary&&d.summary!==items[0]?.brief?`<p>${esc(d.summary)}</p>${sources(d.summary_sources)}`:''}
    </details>
    <div class="issue-list">${items.map(section).join('')}</div>
    <div class="disc">行情和风险提示为当期快照，仅供参考。${esc(d.metric_note||'')}</div>
  </article></div><aside>${dexCard(d)}
    <section class="card side">${sectionHead('切换期次','#/brief')}<div class="sideList">${D.map(row=>`<a class="${row.key===key?'current':''}" href="#/issue/${row.key}">${stamp(row.key)}<span>${row.sections.length} 条</span></a>`).join('')}</div></section>
  </aside></div>`;
}
document.addEventListener('click', event=>{
  const button=event.target.closest?.('.dv-reader button[data-dv]');
  if(!button)return;
  const reader=button.closest('.dv-reader');
  reader.dataset.dvMode=button.dataset.dv;
  reader.querySelectorAll('[data-dv]').forEach(el=>el.setAttribute('aria-pressed',String(el===button)));
  reader.querySelectorAll('.dv-detail,.dv-market').forEach(el=>{el.open=button.dataset.dv==='full'});
});
