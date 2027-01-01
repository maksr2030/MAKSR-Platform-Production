(() => {
  const v = document.getElementById('v'), ol = document.querySelector('#list ol');
  const items = [...ol.querySelectorAll('a')], pv = document.getElementById('pv'), nx = document.getElementById('nx');
  const lang = ol.dataset.lang, pad = n => String(n).padStart(2, '0');
  let current = 1;
  const store = n => { try { localStorage.setItem('smart-camel-chapter', n); } catch {} };
  function load(n, play) {
    current = n;
    v.poster = `/media/smart-camel/img/${pad(n)}.jpg`;
    v.src = `/media/smart-camel/${lang}/${pad(n)}.mp4`;
    document.getElementById('nt').textContent = `${ol.dataset.chapter} ${n}: ${items[n - 1].dataset.title}`;
    pv.disabled = n < 2; nx.disabled = n >= items.length;
    items.forEach((a, i) => a.setAttribute('aria-current', i + 1 === n ? 'true' : 'false'));
    ol.scrollTop = items[n - 1].offsetTop - 60;
    store(n);
    if (play) v.play().catch(() => {});
  }
  document.addEventListener('click', e => {
    const a = e.target.closest('a[data-c]');
    if (!a || e.metaKey || e.ctrlKey || e.shiftKey) return;
    e.preventDefault();
    load(+a.dataset.c, true);
    if (!ol.contains(a)) document.getElementById('film').scrollIntoView();
  });
  pv.addEventListener('click', () => load(current - 1, true));
  nx.addEventListener('click', () => load(current + 1, true));
  v.addEventListener('ended', () => { if (current < items.length) load(current + 1, true); });
  let saved = 1;
  try { saved = +localStorage.getItem('smart-camel-chapter') || 1; } catch {}
  if (saved > 1 && saved <= items.length) load(saved, false);
})();
