// Only enhance validated Ave Insight token cards. The original HTTPS href is always usable.
(function () {
  'use strict';
  if (window.top !== window.self || !/Ave\.ai|ChainPulse\.ai/i.test(navigator.userAgent)) return;

  const handlers = window.webkit && window.webkit.messageHandlers;
  let iosBridge = window.WKWebViewJavascriptBridge;
  const inject = handlers && handlers.iOS_Native_InjectJavascript;
  // Warm up at page load. A late callback may enable the next tap, never replay one.
  if (!iosBridge && inject && typeof inject.postMessage === 'function') {
    const ready = bridge => { iosBridge = bridge; };
    try {
      if (window.WKWVJBCallbacks) {
        window.WKWVJBCallbacks.push(ready);
      } else {
        window.WKWVJBCallbacks = [ready];
        inject.postMessage(null);
      }
    } catch (_) {
      // Some WebViews expose the handler but disable the bridge on this host.
    }
  }

  function route(query) {
    const android = [window._tw_, window.main].find(api => api && typeof api.openAppPage === 'function');
    if (android) {
      // openAppPage expects a DeepLink. Keep the article open underneath the chart.
      return android.openAppPage('ave://openapp/kline?' + query, false) !== false;
    }
    const payload = {method: 'routeTo', data: ['native://m.ave.ai/kline/index?' + query]};
    const bridge = window.WKWebViewJavascriptBridge || iosBridge;
    if (bridge && typeof bridge.callHandler === 'function') {
      return bridge.callHandler('iosJSAPI', payload, function () {}) !== false;
    }
    if (handlers && handlers.iosJSAPI && typeof handlers.iosJSAPI.postMessage === 'function') {
      return handlers.iosJSAPI.postMessage(payload) !== false;
    }
    return false;
  }

  // Accept only the canonical HTTPS token URL, optionally with Insight's
  // three attribution parameters. No query values enter the native route.
  function verifiedCard(link) {
    const card = link.closest('[data-token-card]');
    if (!card) return;
    const {ca: token, chainKey: chain} = card.dataset;
    if (!token || !/^(solana|bsc|eth|base|robinhood|elysium|xlayer)$/.test(chain)) return;
    const valid = chain === 'solana' ? /^[1-9A-HJ-NP-Za-km-z]{32,44}$/ : /^0x[0-9a-fA-F]{40}$/;
    if (!valid.test(token)) return;

    const href = link.getAttribute('href');
    const canonical = 'https://ave.ai/token/' + token + '-' + chain;
    if (href === canonical) return {token, chain, href};
    if (!href || !href.startsWith(canonical + '?') || /[\s#]/.test(href)) return;
    const query = href.slice(canonical.length + 1);
    if (query.split('&').length !== 3) return;
    const params = new URLSearchParams(query);
    if (params.get('utm_source') !== 'ave_insight' ||
        !/^[a-zA-Z0-9_-]{1,48}$/.test(params.get('utm_medium') || '') ||
        !/^[a-zA-Z0-9_-][a-zA-Z0-9_.:/-]{0,159}$/.test(params.get('utm_campaign') || '')) return;
    return {token, chain, href};
  }

  // routeTo and openAppPage can return void. Never navigate twice on a timer.
  let timer, backup;
  function clearBackup() {
    clearTimeout(timer);
    if (backup) backup.remove();
    backup = null;
  }
  function offerWebLink(href) {
    timer = setTimeout(function () {
      if (document.hidden) return;
      backup = document.createElement('a');
      backup.href = href;
      backup.textContent = document.documentElement.lang === 'en'
        ? 'Didn’t open? View on web ↗' : '未跳转？打开网页版 ↗';
      backup.style.cssText = 'position:fixed;z-index:9999;left:50%;transform:translateX(-50%);' +
        'bottom:calc(16px + env(safe-area-inset-bottom, 0px));background:#143569;color:#fff;' +
        'border-radius:24px;padding:12px 20px;font-size:14px;white-space:nowrap';
      document.body.appendChild(backup);
      timer = setTimeout(clearBackup, 7000);
    }, 1600);
  }
  window.addEventListener('pagehide', clearBackup);
  window.addEventListener('blur', clearBackup);
  document.addEventListener('visibilitychange', clearBackup);

  document.addEventListener('click', function (event) {
    if (!event.isTrusted || event.defaultPrevented || event.button !== 0 ||
        event.metaKey || event.ctrlKey || event.altKey || event.shiftKey) return;
    const link = event.target.closest('a.aveTrade');
    if (!link || link.hasAttribute('download') ||
        (link.target && link.target !== '_self' && link.target !== '_blank')) return;
    const asset = verifiedCard(link);
    if (!asset) return;
    const {token, chain, href} = asset;

    clearBackup();
    try {
      if (!route('token=' + token + '&chain=' + chain)) return;
    } catch (_) {
      return;
    }
    event.preventDefault();
    offerWebLink(href);
  });
})();
