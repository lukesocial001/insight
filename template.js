// From Alex’s original prototype: chain assets, navigation utilities and interview archive.
const $ = (s) => document.querySelector(s);
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));

// ---- 链图标（内联 SVG）----
const CHAIN = {
  bsc: {n:'BSC', svg:(s)=>`<svg width="${s}" height="${s}" viewBox="0 0 24 24"><circle cx="12" cy="12" r="12" fill="#F3BA2F"/><path fill="#fff" d="M12 5.2l1.9 1.9-4.8 4.8-1.9-1.9zM14.9 8.1l1.9 1.9-6.8 6.8-1.9-1.9zM7 10.2l1.9 1.9-1.9 1.9-1.9-1.9zM17.8 11l1.9 1.9L12 20.6l-1.9-1.9z"/></svg>`},
  sol: {n:'Solana', svg:(s)=>`<svg width="${s}" height="${s}" viewBox="0 0 24 24"><defs><linearGradient id="sg${s}" x1="0" y1="1" x2="1" y2="0"><stop offset="0" stop-color="#9945FF"/><stop offset="1" stop-color="#14F195"/></linearGradient></defs><circle cx="12" cy="12" r="12" fill="#10131c"/><path fill="url(#sg${s})" d="M7.6 15.4h9.3l-1.5 1.6H6.1zM7.6 7h9.3l-1.5 1.6H6.1zM16.4 11.2H7.1l1.5-1.6h9.3z"/></svg>`},
  eth: {n:'Ethereum', svg:(s)=>`<svg width="${s}" height="${s}" viewBox="0 0 24 24"><circle cx="12" cy="12" r="12" fill="#627EEA"/><path fill="#fff" fill-opacity=".85" d="M12 4l-4.6 7.7L12 14.4l4.6-2.7z"/><path fill="#fff" d="M12 15.3l-4.6-2.7L12 19.9l4.6-7.3z"/></svg>`},
  base:{n:'Base', svg:(s)=>`<svg width="${s}" height="${s}" viewBox="0 0 24 24"><circle cx="12" cy="12" r="12" fill="#0052FF"/><path fill="#fff" d="M12 18.6a6.6 6.6 0 1 0-6.57-7.2h8.7v1.2h-8.7A6.6 6.6 0 0 0 12 18.6z"/></svg>`},
  other:{n:'', svg:(s)=>`<svg width="${s}" height="${s}" viewBox="0 0 24 24"><circle cx="12" cy="12" r="12" fill="#8D99AE"/><circle cx="12" cy="12" r="4" fill="#fff"/></svg>`},
};
CHAIN.robin={n:'Robinhood',svg:CHAIN.other.svg}; CHAIN.ely={n:'Elysium',svg:CHAIN.other.svg};
const chainKey = (c) => { c=(c||'').toLowerCase(); if(c.startsWith('bsc')||c==='bnb')return'bsc'; if(c.startsWith('sol'))return'sol'; if(c.startsWith('eth'))return'eth'; if(c==='base')return'base'; if(c.startsWith('robin'))return'robin'; if(c.startsWith('ely'))return'ely'; return'other'; };
const chainIcon = (c, s=16) => CHAIN[chainKey(c)].svg(s);
const chainName = (c) => CHAIN[chainKey(c)].n || c;
const IMG = window.IMG || {tokens:{},news:{},avatars:{},posters:{}};
// 代币真实 logo（DexScreener，已下载到本地）；没有 logo 的用首字母圆 + 链角标
function tokIcon(t, s=20) {
  const src = t.icon || IMG.tokens[t.ca];
  const badge = `<i class="cb">${chainIcon(t.chain, Math.max(10, Math.round(s*0.42)))}</i>`;
  if (src) return `<span class="tlogo" style="width:${s}px;height:${s}px"><img src="${src}" alt="" loading="lazy">${s>=24?badge:''}</span>`;
  const c = (t.symbol||'?').replace(/[^\p{L}\p{N}]/gu,'')[0] || '?';
  return `<span class="tlogo none" style="width:${s}px;height:${s}px;font-size:${Math.round(s*0.45)}px">${esc(c.toUpperCase())}${s>=24?badge:''}</span>`;
}
const COIN = {
  BTC: (s)=>`<svg width="${s}" height="${s}" viewBox="0 0 24 24"><circle cx="12" cy="12" r="12" fill="#F7931A"/><path fill="#fff" d="M16.6 10.4c.2-1.5-.9-2.3-2.5-2.8l.5-2-1.2-.3-.5 2-1-.2.5-2-1.2-.3-.5 2-.8-.2-1.7-.4-.3 1.3s.9.2.9.2c.5.1.6.5.6.7l-.6 2.3v.1-.1l-.8 3.3c-.1.2-.2.4-.6.3l-.9-.2-.6 1.4 1.6.4.9.2-.5 2.1 1.2.3.5-2 1 .2-.5 2 1.2.3.5-2.1c2.1.4 3.7.2 4.4-1.7.5-1.5 0-2.4-1.1-3 .8-.2 1.4-.7 1.5-1.8zm-2.8 3.9c-.4 1.5-2.9.7-3.7.5l.7-2.7c.8.2 3.4.6 3 2.2zm.4-4c-.3 1.4-2.4.7-3.1.5l.6-2.4c.7.2 2.9.5 2.5 1.9z"/></svg>`,
  ETH: (s)=>CHAIN.eth.svg(s), BNB: (s)=>CHAIN.bsc.svg(s), SOL: (s)=>CHAIN.sol.svg(s),
};
const coinIcon = (sym, s=16) => (COIN[sym]||CHAIN.other.svg)(s);
const utm = (url, medium, campaign) => url ? `${url}${url.includes('?')?'&':'?'}utm_source=ave_insight&utm_medium=${medium}&utm_campaign=${encodeURIComponent(campaign)}` : '#';

const issueLabel = (k) => { const [,m,d,p]=k.split('-'); return `${+m}/${+d} ${p==='am'?'早报':p==='pm'?'晚报':'周报'}`; };
const issueDate = (k) => { const [y,m,d]=k.split('-'); return {y, md:`${m}/${d}`, wd:'日一二三四五六'[new Date(`${y}-${m}-${d}T00:00:00Z`).getUTCDay()]}; };
const chg = (v) => `<span class="${String(v).startsWith('-')?'dn':'up'}">${esc(v)}</span>`;
const cleanTitle = (t) => t.replace(/^BSC ?观察[｜|]?/, 'BSC 观察｜').replace(/｜$/, '');
// ---- 访谈 / AMA（数据来自官推历史，interviews.js）----
const IV = window.INTERVIEWS;
const fmtN = (n) => n==null ? '—' : n >= 10000 ? (n/10000).toFixed(1).replace(/\.0$/,'') + ' 万' : n.toLocaleString();
const xUrl = (h) => `https://x.com/${encodeURIComponent(h)}`;
const posterOf = (url) => IMG.posters[(String(url).match(/status\/(\d+)/)||[])[1]];
const poster = (url, cls='poster') => { const p = posterOf(url); return p ? `<span class="${cls}"><img src="${p}" alt="" loading="lazy"></span>` : ''; };
const avatar = (name, h, s=34) => { const img = IMG.avatars[(h||'').toLowerCase()]; if (img) return `<img class="gav" src="${img}" alt="" loading="lazy" style="width:${s}px;height:${s}px">`; const c = ((name||'').replace(/[^\p{L}\p{N}]/gu,'') || (h||'').replace(/^0x/,''))[0] || '?'; const hue = [...(h||name)].reduce((a,ch)=>a+ch.charCodeAt(0),0)%360;
  return `<span class="gav" style="width:${s}px;height:${s}px;background:hsl(${hue} 55% 92%);color:hsl(${hue} 45% 32%)">${esc(c.toUpperCase())}</span>`; };
// 卡片本身是链接时嘉宾只显示不链接（a 里不能再套 a）；详情页 linked=true 才链到 X
const guestRow = (gs, linked=false) => `<div class="guests">${gs.map(([n,h])=> linked
  ? `<a class="guest" href="${xUrl(h)}" target="_blank" rel="noopener" title="@${esc(h)}">${avatar(n,h,26)}<span>${esc(n)}</span></a>`
  : `<span class="guest" title="@${esc(h)}">${avatar(n,h,26)}<span>${esc(n)}</span></span>`).join('')}</div>`;
function profileCard(p) {
  return `<a class="card ivc cover" href="#/iv/${p.id}">${poster(p.url)}
    <div class="iv">${avatar(p.guest,p.handle,64)}<div>
      <span class="chip">${esc(p.series)}</span> <span class="muted">${esc(p.date)} · 收录时浏览 ${fmtN(p.views)}</span>
      <h3>${esc(p.title)}</h3>
      <div class="muted">${esc(p.guest)} @${esc(p.handle)} · ${esc(p.role)}</div></div></div>
    ${p.quote?`<blockquote>“${esc(p.quote)}”</blockquote>`:`<div class="muted" style="margin-top:10px">${esc(p.note)}</div>`}</a>`;
}
function amaCard(a, i) {
  return `<a class="card ivc cover" href="#/ama/${i}">${poster(a.url)}
    <div class="t"><span class="chip">AMA · X Space</span> <span class="tag">#${esc(a.tag)}</span></div>
    <h3>${esc(a.title)}</h3>
    <div class="muted">${esc(a.date)} ${esc(a.time)} · ${a.guests.length} 位嘉宾 · 预告浏览 ${fmtN(a.views)}</div>
    ${guestRow(a.guests.slice(0,4))}${a.guests.length>4?`<span class="muted">+${a.guests.length-4}</span>`:''}</a>`;
}
function pageInterview() {
  const guests = new Set(IV.ama.flatMap((a)=>a.guests.map((g)=>g[1].toLowerCase())));
  const years = [...new Set(IV.ama.map((a)=>a.date.slice(0,4)))];
  return `<div class="sec-h" style="margin-top:0"><h2>访谈</h2><span class="muted">内容来自 @aveai_info 历史推文</span></div>
  <div class="ivstat card">
    <div><b>${IV.profiles.length}</b><span>专访与预告</span></div>
    <div><b>${IV.ama.length}</b><span>场 AMA 预告</span></div>
    <div><b>${guests.size}</b><span>位预告嘉宾</span></div>
    <div><b>${IV.live.length}</b><span>场直播 / 圆桌</span></div>
  </div>
  <div class="sec-h"><h2>人物访谈</h2><span class="muted">#Aveai财富故事 · P 小将访谈</span></div>
  <div class="cols2">${IV.profiles.map(profileCard).join('')}</div>
  ${years.map((y)=>`<div class="sec-h"><h2>AMA · X Space · ${y}</h2><span class="muted">${IV.ama.filter((a)=>a.date.startsWith(y)).length} 场</span></div>
    <div class="cols2">${IV.ama.map((a,i)=>[a,i]).filter(([a])=>a.date.startsWith(y)).map(([a,i])=>amaCard(a,i)).join('')}</div>`).join('')}
  <div class="sec-h"><h2>直播与线下圆桌</h2></div>
  <div class="cols3">${IV.live.map((l)=>`<a class="card ivc cover" href="${esc(l.url)}" target="_blank" rel="noopener">${poster(l.url)}<span class="chip">${esc(l.kind)}</span> <span class="muted">${esc(l.date)}</span>
    <h3>${esc(l.title)}</h3><p class="muted" style="margin:0 0 8px">${esc(l.body)}</p>${guestRow(l.guests.map((h)=>[h,h]).slice(0,5))}</a>`).join('')}</div>

`;
}
function pageProfile(id) {
  const p = IV.profiles.find((x)=>x.id===id); if (!p) return '<div class="card">没有这篇访谈</div>';
  return `<div class="grid"><article class="card">
    <div class="crumb"><a href="#/interview">访谈</a> · ${esc(p.series)}</div>
    <h1>${esc(p.title)}</h1>
    ${poster(p.url,'poster big')}
    <div class="muted" style="margin-bottom:14px">${esc(p.date)} · 原载 @aveai_info · 收录时浏览 ${fmtN(p.views)}</div>
    <p>${esc(p.intro)}</p>
    ${p.quote?`<blockquote style="font-size:17px;margin:4px 0 20px">“${esc(p.quote)}”<div class="muted" style="margin-top:4px">—— ${esc(p.guest)}</div></blockquote>`:''}
    ${p.qa.map(([h,q,a])=>`<h2 style="font-size:18px;color:var(--ink);margin:22px 0 8px">${esc(h)}</h2><p><b style="color:var(--ink)">${esc(q)}</b></p><p>${esc(p.guest)}：${esc(a)}</p>`).join('') || '<p class="muted">本条为访谈预告，完整议题见原帖。</p>'}
    <div class="disc">${esc(p.note)} <a href="${esc(p.url)}" target="_blank" rel="noopener" style="color:var(--blue)">查看原推文</a></div>
  </article><aside style="display:grid;gap:16px;align-content:start">
    <div class="card"><div class="iv">${avatar(p.guest,p.handle,64)}<div><b style="color:var(--ink);font-size:16px">${esc(p.guest)}</b><div class="muted">@${esc(p.handle)}</div><div class="muted">${esc(p.role)}</div></div></div>
      <div class="share"><a class="btn p" href="${xUrl(p.handle)}" target="_blank" rel="noopener">在 X 关注</a></div></div>
    ${joinCard()}</aside></div>`;
}
function pageAma(i) {
  const a = IV.ama[+i]; if (!a) return '<div class="card">没有这场 AMA</div>';
  return `<div class="grid"><article class="card">
    <div class="crumb"><a href="#/interview">访谈</a> · AMA · X Space</div>
    <h1>${esc(a.title)}</h1>
    ${poster(a.url,'poster big')}
    <div class="muted" style="margin-bottom:14px">${esc(a.date)} ${esc(a.time)}（UTC+8） · 预告推文浏览 ${fmtN(a.views)}</div>
    ${a.host?`<div class="muted" style="margin-bottom:6px">主持</div>${guestRow([a.host],true)}`:''}
    <div class="muted" style="margin:10px 0 6px">嘉宾</div>${guestRow(a.guests,true)}
    <h2 style="font-size:18px;color:var(--ink);margin:22px 0 8px">议题</h2>
    <ul style="margin:0;padding-left:20px">${a.topics.map((t)=>`<li style="margin:4px 0">${esc(t)}</li>`).join('')}</ul>
    <h2 style="font-size:18px;color:var(--ink);margin:22px 0 8px">内容整理</h2>
    <p class="muted">本场收录了活动预告与嘉宾名单。请在原帖查看议程与回放信息。</p>
    <div class="share"><a class="btn p" href="${esc(a.url)}" target="_blank" rel="noopener">查看官推预告</a>${a.space?`<a class="btn" href="${esc(a.space)}" target="_blank" rel="noopener">打开 X Space</a>`:''}</div>
  </article><aside style="display:grid;gap:16px;align-content:start">
    <div class="card"><div class="sec-h"><h2>更多 AMA</h2></div>${IV.ama.map((x,j)=>[x,j]).filter(([,j])=>j!==+i).slice(0,6).map(([x,j])=>`<a href="#/ama/${j}" class="mini-ama">${poster(x.url,'poster tiny')}<span>${esc(x.title)}<span class="muted" style="display:block">${esc(x.date)}</span></span></a>`).join('')}</div>
    ${joinCard()}</aside></div>`;
}
function themeIcon() {
  const dark = document.documentElement.dataset.theme ? document.documentElement.dataset.theme==='dark' : matchMedia('(prefers-color-scheme: dark)').matches;
  $('#themeBtn').innerHTML = dark
    ? '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M2 12h2M20 12h2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg>'
    : '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M20 14.5A8 8 0 0 1 9.5 4 8 8 0 1 0 20 14.5z"/></svg>';
  return dark;
}
let toastTimer;
function toast(s){
 const t=$('#toast');clearTimeout(toastTimer);t.style.removeProperty('--woo-lift');t.classList.remove('wooThanks');t.textContent=s;
 t.classList.add('on');toastTimer=setTimeout(()=>t.classList.remove('on'),1500);
}
