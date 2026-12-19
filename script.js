const menuButton = document.querySelector('#menu-toggle');
const nav = document.querySelector('#main-nav');
const themeButton = document.querySelector('#theme-toggle');
const searchDialog = document.querySelector('#search-dialog');
const searchInput = document.querySelector('#search-input');
const searchOpen = document.querySelector('#search-open');
const resultLinks = [...document.querySelectorAll('#search-results a')];

if (menuButton && nav) {
  menuButton.addEventListener('click', () => {
    const open = menuButton.getAttribute('aria-expanded') === 'true';
    menuButton.setAttribute('aria-expanded', String(!open));
    menuButton.setAttribute('aria-label', open ? 'Open navigation' : 'Close navigation');
    nav.classList.toggle('is-open', !open);
  });
  nav.querySelectorAll('a').forEach((link) => link.addEventListener('click', () => {
    nav.classList.remove('is-open');
    menuButton.setAttribute('aria-expanded', 'false');
    menuButton.setAttribute('aria-label', 'Open navigation');
  }));
}

if (themeButton) {
  window.symbiote(themeButton, {
    storageKey: 'shivam-theme',
    createWash: preservePortfolioArtwork,
    onApply(dark) {
      document.documentElement.classList.remove('switching-theme');
      const icon = themeButton.querySelector('.theme-icon');
      if (icon) icon.textContent = dark ? '☼' : '◐';
      const root = document.documentElement;
      if (root.classList.contains('theme-instant')) return;
      root.classList.add('theme-instant');
      void root.offsetWidth;
      root.classList.remove('theme-instant');
    },
  });
}

function preservePortfolioArtwork(canvas, spreading, width, height) {
  document.documentElement.classList.add('switching-theme');
  const context = canvas.getContext('2d', { willReadFrequently: true });
  if (!context) return null;
  context.scale(canvas.width / width, canvas.height / height);
  const protectedAreas = [];
  const panels = [];
  for (const element of document.querySelectorAll('.shader-surface, img, video, canvas, [data-symbiote-ignore]')) {
    if (element.closest('.shader-surface') && !element.matches('.shader-surface')) continue;
    const rect = element.getBoundingClientRect();
    if (rect.bottom <= 0 || rect.top >= height || rect.right <= 0 || rect.left >= width) continue;
    if (element.matches('.shader-surface')) {
      const image = document.createElement('canvas');
      image.width = Math.max(1, Math.round(rect.width));
      image.height = Math.max(1, Math.round(rect.height));
      const brush = image.getContext('2d', { willReadFrequently: true });
      if (!brush) return null;
      element.dispatchEvent(new CustomEvent('inkpreview', { detail: { brush, dark: spreading } }));
      const paper = spreading ? '#0a0a0a' : '#ffffff';
      brush.globalCompositeOperation = 'destination-over';
      brush.fillStyle = paper;
      brush.fillRect(0, 0, image.width, image.height);
      brush.globalCompositeOperation = 'source-over';
      const fade = brush.createLinearGradient(0, 0, 0, image.height);
      fade.addColorStop(0, `${paper}00`);
      fade.addColorStop(0.6, `${paper}00`);
      fade.addColorStop(1, paper);
      brush.fillStyle = fade;
      brush.fillRect(0, 0, image.width, image.height);
      panels.push([image, 0, 0, image.width, image.height, rect.left, rect.top, rect.width, rect.height]);
    } else {
      protectedAreas.push([rect.left, rect.top, rect.width, rect.height]);
    }
  }

  return (boundary, edge) => {
    context.clearRect(0, 0, width, height);
    context.save();
    if (!spreading) boundary.rect(0, 0, width, height);
    context.clip(boundary, 'evenodd');
    context.fillStyle = spreading ? '#f5f5f5' : '#ffffff';
    context.fillRect(0, 0, width, height);
    protectedAreas.forEach((area) => context.clearRect(...area));
    context.restore();
    edge.save();
    edge.clip(boundary, 'evenodd');
    panels.forEach((panel) => edge.drawImage(...panel));
    edge.restore();
  };
}

function openSearch() {
  if (!searchDialog) return;
  searchDialog.showModal();
  searchInput?.focus();
}
searchOpen?.addEventListener('click', openSearch);
document.addEventListener('keydown', (event) => {
  if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k') {
    event.preventDefault();
    openSearch();
  }
});
searchInput?.addEventListener('input', () => {
  const query = searchInput.value.trim().toLowerCase();
  resultLinks.forEach((link) => { link.hidden = query && !link.textContent.toLowerCase().includes(query); });
});
resultLinks.forEach((link) => link.addEventListener('click', () => searchDialog.close()));
