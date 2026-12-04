/**
 * Career Hub 2026 - Interactive Platform Tutorial Loader
 * Provides an active animated progress bar (0% -> 100%), smooth automated dismissal,
 * interactive hub tips, and smooth automated entry into the hub.
 */
(function() {
  // Suppress Chromium Windows WebGPU powerPreference diagnostic warning (crbug.com/369219127)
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

  let isDismissed = false;
  let currentTipIndex = 0;
  let userInteracted = false;
  let currentProgress = 15;
  let progressTimer = null;
  let tipCycleTimer = null;

  const TUTORIAL_TIPS = [
    {
      badge: 'CAREERS',
      text: 'Explore 32+ Global Careers with AI-verified eligibility, top colleges, and admission pathways.'
    },
    {
      badge: 'SPEECH LAB',
      text: 'Practice 6D Voice Articulation with instant acoustic feedback, phoneme radar, and AI pronunciation coaching.'
    },
    {
      badge: 'TELEPROMPTER',
      text: 'Live Studio News Anchor teleprompter rehearsals with camera mirror and private local device video recordings.'
    },
    {
      badge: 'LANGUAGE ARCADE',
      text: 'Compete in 8 interactive Gemini quests, vocabulary, spelling, and word arcade games with OCR verification on Cloudflare D1.'
    },
    {
      badge: 'YOUR BOOKLET',
      text: 'Generate and print an official 2-Page Career Booklet featuring your tailored roadmap and cut-out business card.'
    },
    {
      badge: 'AI GUIDE AVATAR',
      text: 'Interactive holographic avatar speaks 6 studio voices and navigates every exhibition zone at your own pace.'
    }
  ];

  function showTip(idx) {
    if (idx < 0) idx = TUTORIAL_TIPS.length - 1;
    if (idx >= TUTORIAL_TIPS.length) idx = 0;
    currentTipIndex = idx;

    const textEl = document.getElementById('loader-tutorial-text');
    if (textEl) {
      textEl.style.opacity = '0';
      textEl.style.transform = 'translateY(4px)';
      setTimeout(() => {
        textEl.textContent = TUTORIAL_TIPS[idx].text;
        textEl.style.transition = 'opacity 0.2s ease, transform 0.2s ease';
        textEl.style.opacity = '1';
        textEl.style.transform = 'translateY(0)';
      }, 100);
    }

    const dots = document.querySelectorAll('.loader-dot');
    dots.forEach((dot, i) => {
      dot.classList.toggle('active', i === idx);
    });
  }

  function nextTip() {
    userInteracted = true;
    showTip(currentTipIndex + 1);
  }

  function prevTip() {
    userInteracted = true;
    showTip(currentTipIndex - 1);
  }

  const getBootBrandPrefs = () => {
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
    return { useHub, siteYear };
  };

  const formatLoaderText = (message) => {
    const { useHub, siteYear } = getBootBrandPrefs();
    let out = String(message || '').replace(/\b2026\b/g, siteYear);
    if (!useHub) {
      out = out
        .replace(/Career Hub/gi, 'Career Fair')
        .replace(/\bHUB\b/g, 'FAIR')
        .replace(/\bHub\b/g, 'Fair')
        .replace(/\bhub\b/g, 'fair');
    }
    return out;
  };

  const setProgress = (val, message) => {
    currentProgress = Math.max(currentProgress, Math.min(100, Math.round(val)));
    const pBar = document.getElementById('loader-progress-bar');
    const pPct = document.getElementById('loader-status-pct');
    const pMsg = document.getElementById('loader-status-msg');
    if (pBar) pBar.style.width = `${currentProgress}%`;
    if (pPct) pPct.textContent = `${currentProgress}%`;
    if (pMsg && message) {
      pMsg.textContent = formatLoaderText(message);
    }

    if (currentProgress >= 100) {
      dismissLoader();
    }
  };

  const dismissLoader = () => {
    if (isDismissed) return;
    isDismissed = true;

    if (progressTimer) clearInterval(progressTimer);
    if (tipCycleTimer) clearInterval(tipCycleTimer);
    if (window._siteLoaderFallbackTimer) clearTimeout(window._siteLoaderFallbackTimer);

    const loader = document.getElementById('site-loader');
    if (loader) {
      loader.classList.add('loader-hidden');
      loader.style.setProperty('transition', 'opacity 0.18s ease, transform 0.18s ease');
      loader.style.setProperty('opacity', '0', 'important');
      loader.style.setProperty('pointer-events', 'none', 'important');
      setTimeout(() => {
        try { loader.remove(); } catch (_) {}
      }, 200);
    }

    // Ensure hero live stream is rendered and playing when entering fair
    if (typeof window.renderHeroStream === 'function') {
      window.renderHeroStream();
    }
    window.dispatchEvent(new CustomEvent('siteloader:dismissed'));
  };

  function startProgressTicker() {
    const statusMessages = [
      { at: 25, msg: 'Calibrating 6D Spoken Articulation Radar...' },
      { at: 50, msg: 'Loading 32+ Global Careers & College Pathways...' },
      { at: 75, msg: 'Connecting Cloudflare D1 Intelligence...' },
      { at: 90, msg: 'Synchronizing Auditorium Live Feed...' },
      { at: 100, msg: 'Ready! Entering Career Hub 2026...' }
    ];

    setProgress(currentProgress, 'Initializing Career Intelligence Matrix...');

    progressTimer = setInterval(() => {
      if (isDismissed) {
        clearInterval(progressTimer);
        return;
      }
      if (currentProgress < 95) {
        const increment = Math.floor(Math.random() * 8) + 6; // 6-13%
        const nextVal = Math.min(95, currentProgress + increment);
        const match = statusMessages.find(m => nextVal >= m.at);
        setProgress(nextVal, match ? match.msg : null);
      }
    }, 70);
  }

  function initLoaderUI() {
    const nextBtn = document.getElementById('btn-loader-next-tip');
    const prevBtn = document.getElementById('btn-loader-prev-tip');
    const panel = document.getElementById('loader-tips-panel');

    if (nextBtn) {
      nextBtn.addEventListener('click', (e) => {
        e.preventDefault();
        e.stopPropagation();
        nextTip();
      });
    }

    if (prevBtn) {
      prevBtn.addEventListener('click', (e) => {
        e.preventDefault();
        e.stopPropagation();
        prevTip();
      });
    }

    const dots = document.querySelectorAll('.loader-dot');
    dots.forEach((dot, i) => {
      dot.addEventListener('click', (e) => {
        e.preventDefault();
        e.stopPropagation();
        userInteracted = true;
        showTip(i);
      });
    });

    // Touch swipe support for mobile
    if (panel) {
      let touchStartX = 0;
      panel.addEventListener('touchstart', (e) => {
        if (e.touches && e.touches[0]) {
          touchStartX = e.touches[0].clientX;
        }
      }, { passive: true });

      panel.addEventListener('touchend', (e) => {
        if (e.changedTouches && e.changedTouches[0]) {
          const deltaX = e.changedTouches[0].clientX - touchStartX;
          if (Math.abs(deltaX) > 40) {
            userInteracted = true;
            if (deltaX < 0) nextTip();
            else prevTip();
          }
        }
      }, { passive: true });
    }

    showTip(0);
    startProgressTicker();

    // Auto-cycle tips unless user interacted
    tipCycleTimer = setInterval(() => {
      if (!userInteracted && !isDismissed) {
        showTip(currentTipIndex + 1);
      }
    }, 3200);

    // App initialization in app.js explicitly calls window.SiteLoader.setProgress(100) and dismiss()
    // once all bootstrap, config, and interactive rendering are 100% complete.
    // A safety fallback guarantees dismissal after 8s in case of unforeseen external asset stall.
    if (window._siteLoaderFallbackTimer) clearTimeout(window._siteLoaderFallbackTimer);
    window._siteLoaderFallbackTimer = setTimeout(() => {
      if (!isDismissed) {
        setProgress(100, 'Ready! Entering Career Hub 2026...');
        dismissLoader();
      }
    }, 8000);
  }

  window.SiteLoader = {
    setProgress,
    nextTip,
    prevTip,
    dismiss: dismissLoader
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initLoaderUI);
  } else {
    initLoaderUI();
  }
})();
