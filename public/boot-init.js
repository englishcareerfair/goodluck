// Boot initialization & Chromium WebGPU diagnostic suppression
(function() {
  let useHub = true;
  let siteYear = '2026';
  try {
    const rawFlags = localStorage.getItem('cf_feature_flags');
    if (rawFlags) {
      const parsed = JSON.parse(rawFlags);
      if (parsed && parsed.career_only_mode === false) useHub = false;
    }
    const savedYr = (localStorage.getItem('cf_site_year') || '').trim();
    if (savedYr) siteYear = savedYr;
  } catch (_) {}

  if (useHub) {
    document.documentElement.classList.add('career-only-mode');
  }
  window.__INITIAL_BRAND_YEAR__ = siteYear;
  const applyQuickBrand = (str) => {
    let s = String(str || '').replace(/\b2026\b/g, siteYear);
    if (!useHub) {
      s = s.replace(/Career Hub/gi, 'Career Fair').replace(/\bHUB\b/g, 'FAIR').replace(/\bHub\b/g, 'Fair').replace(/\bhub\b/g, 'fair');
    }
    return s;
  };
  document.title = applyQuickBrand(document.title);

  document.addEventListener('DOMContentLoaded', () => {
    try {
      const loaderHeading = document.querySelector('#site-loader .loader-heading');
      if (loaderHeading) {
        loaderHeading.innerHTML = applyQuickBrand(loaderHeading.innerHTML);
      }
      const loaderSub = document.querySelector('#site-loader .loader-sub');
      if (loaderSub) {
        loaderSub.textContent = applyQuickBrand(loaderSub.textContent);
      }
      if (localStorage.getItem('cf_tos_agreed') === 'true') {
        const _tc = document.getElementById('tos-agree-container');
        if (_tc) _tc.remove();
        const _tb = document.getElementById('tos-agreed-badge');
        if (_tb) _tb.style.display = 'inline-flex';
      }
    } catch (_) {}
  });
})();

if (typeof navigator !== 'undefined' && navigator.gpu && typeof navigator.gpu.requestAdapter === 'function') {
  try {
    const _origGpuReq = navigator.gpu.requestAdapter.bind(navigator.gpu);
    navigator.gpu.requestAdapter = function(options) {
      if (options && typeof options === 'object' && 'powerPreference' in options) {
        const clean = Object.assign({}, options);
        delete clean.powerPreference;
        return _origGpuReq(clean);
      }
      return _origGpuReq(options);
    };
  } catch (_) {}
}

if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('/sw.js').catch(() => {});
  });
}
