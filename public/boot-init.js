// Boot initialization & Chromium WebGPU diagnostic suppression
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
    if (localStorage.getItem('cf_tos_agreed') === 'true') {
      const _tc = document.getElementById('tos-agree-container');
      if (_tc) _tc.remove();
      const _tb = document.getElementById('tos-agreed-badge');
      if (_tb) _tb.style.display = 'inline-flex';
    }
  } catch (_) {}
});
