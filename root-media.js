/* MNL INDUSTRIE — vraies images et vidéos à la racine du dépôt.
   Manassé dépose les fichiers WebP/MP4 à la racine : dès qu'ils existent,
   ils remplacent automatiquement les visuels de repli déjà dans le dépôt.
   Tant qu'ils ne sont pas encore là, aucune image ni vidéo cassée. */
(() => {
  'use strict';
  const stamp = 'MNL INDUSTRIE — CONCEPT NON VENDU';

  function probeImage(src, ok, fail) {
    if (!src) { fail && fail(); return; }
    const probe = new Image();
    probe.onload = () => ok(src);
    probe.onerror = () => fail && fail();
    probe.src = src;
  }

  function upgradeImages(scope) {
    (scope || document).querySelectorAll('img[data-root-src]').forEach((img) => {
      if (img.dataset.rootChecked) return;
      img.dataset.rootChecked = '1';
      const fallback = img.dataset.fallback || img.getAttribute('src') || '';
      img.onerror = () => { img.onerror = null; if (fallback && img.src !== fallback) img.src = fallback; };
      probeImage(img.dataset.rootSrc, (src) => {
        img.src = src;
        img.classList.add('root-media-ready');
        img.closest('.root-media-frame,.product-image,.editorial-tile,.modal-img,.detail-visual')?.classList.add('has-root-media');
      }, () => { if (fallback) img.src = fallback; });
    });
  }

  function upgradeBackgrounds() {
    document.querySelectorAll('[data-root-bg]').forEach((el) => {
      probeImage(el.dataset.rootBg, () => el.classList.add('has-root-media'), () => el.classList.remove('has-root-media'));
    });
  }

  function upgradeVideos() {
    document.querySelectorAll('.root-video-frame').forEach((frame) => {
      const video = frame.querySelector('video[data-root-video]');
      const fallback = frame.querySelector('.root-video-fallback');
      const waiting = frame.querySelector('.root-video-waiting');
      if (!video) return;
      const src = video.dataset.rootVideo;
      const posterRoot = video.dataset.rootPoster;
      const posterFallback = video.dataset.fallbackPoster || '';
      video.poster = posterFallback;
      probeImage(posterRoot, (poster) => { video.poster = poster; }, () => { video.poster = posterFallback; });
      let settled = false;
      const showFallback = () => {
        if (settled) return; settled = true;
        video.hidden = true;
        if (fallback) fallback.hidden = false;
        if (waiting) waiting.hidden = false;
        frame.classList.remove('has-root-media');
      };
      const showVideo = () => {
        if (settled) return; settled = true;
        video.hidden = false;
        if (fallback) fallback.hidden = true;
        if (waiting) waiting.hidden = true;
        frame.classList.add('has-root-media');
      };
      const probe = document.createElement('video');
      probe.preload = 'metadata';
      probe.muted = true;
      probe.playsInline = true;
      const timer = setTimeout(showFallback, 7000);
      probe.addEventListener('loadedmetadata', () => {
        clearTimeout(timer);
        video.src = src;
        video.load();
        showVideo();
      }, { once: true });
      probe.addEventListener('error', () => { clearTimeout(timer); showFallback(); }, { once: true });
      video.addEventListener('error', showFallback, true);
      probe.src = src;
    });
  }

  function init() {
    upgradeImages(document);
    upgradeBackgrounds();
    upgradeVideos();
    /* Les cartes produits sont rendues par app.js : on surveille les ajouts. */
    if ('MutationObserver' in window) {
      new MutationObserver((records) => {
        records.forEach((r) => r.addedNodes.forEach((node) => {
          if (node.nodeType === 1) upgradeImages(node.parentNode || document);
        }));
      }).observe(document.body, { childList: true, subtree: true });
    }
  }
  window.MNLRootMedia = { upgradeImages, stamp };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
