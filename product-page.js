(() => {
  const q = new URLSearchParams(location.search), id = q.get('id');
  const all = Array.isArray(window.MNL_PRODUCTS) ? window.MNL_PRODUCTS : [];
  const p = all.find(x => x.id === id);
  const $ = x => document.getElementById(x);
  if (!p) {
    $('name').textContent = 'Concept introuvable';
    $('description').textContent = 'Cette référence est absente du catalogue. Retournez à la collection.';
    return;
  }
  document.title = p.name + ' | MNL Industrie';
  $('name').textContent = p.name;
  $('type').textContent = p.division + ' · ' + p.type;
  const visual = $('visual');
  const fallback = p.imageFallback || p.image;
  visual.dataset.fallback = fallback;
  if (p.imageRoot) visual.dataset.rootSrc = p.imageRoot;
  visual.onerror = function () { this.onerror = null; this.src = this.dataset.fallback; };
  /* Vraie image à la racine en priorité, image SVG du dépôt en repli. */
  visual.src = p.imageRoot || p.image;
  visual.hidden = false;
  visual.alt = 'Étude visuelle du concept ' + p.name;
  $('description').textContent = p.description;
  const waBtn = $('product-whatsapp');
  if (waBtn) waBtn.href = 'https://wa.me/243846464895?text=' + encodeURIComponent('Bonjour MNL INDUSTRIE, je souhaite des renseignements sur le concept ' + p.name + '.');
  $('specs').innerHTML = (p.specs || []).map(x => '<div><span>' + x[0] + '</span><b>' + x[1] + '</b></div>').join('');
  $('related').innerHTML = all.filter(x => x.division === p.division && x.id !== p.id).slice(0, 4)
    .map(x => '<a href="product.html?id=' + encodeURIComponent(x.id) + '">' + x.name + ' ↗</a>').join('')
    || '<a href="products.html">Explorer le catalogue ↗</a>';
  document.querySelector('.hamb')?.addEventListener('click', () => document.querySelector('.navlinks')?.classList.toggle('open'));
})();
