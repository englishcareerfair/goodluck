// Boot initialization & Chromium WebGPU diagnostic suppression
try {
  const _rawFlags = localStorage.getItem('cf_feature_flags');
  if (_rawFlags && JSON.parse(_rawFlags)?.career_only_mode) {
    document.documentElement.classList.add('career-only-mode');
    document.title = document.title.replace(/Career Fair\s*2026/gi, 'Career Hub').replace(/Career Fair/gi, 'Career Hub').replace(/\bFair\b/gi, 'Hub');
  }
} catch (_) {}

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

document.addEventListener('DOMContentLoaded', () => {
  try {
    if (document.documentElement.classList.contains('career-only-mode')) {
      const loaderHeading = document.querySelector('#site-loader .loader-heading');
      if (loaderHeading) {
        loaderHeading.innerHTML = 'Career <span class="loader-year">Hub</span>';
      }
      const loaderSub = document.querySelector('#site-loader .loader-sub');
      if (loaderSub) {
        loaderSub.textContent = loaderSub.textContent.replace(/Career Fair\s*2026/gi, 'Career Hub').replace(/\bfair\b/gi, 'hub');
      }
    }
    if (localStorage.getItem('cf_tos_agreed') === 'true') {
      const _tc = document.getElementById('tos-agree-container');
      if (_tc) _tc.remove();
      const _tb = document.getElementById('tos-agreed-badge');
      if (_tb) _tb.style.display = 'inline-flex';
    }
  } catch (_) {}
});
