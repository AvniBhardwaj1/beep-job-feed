const $ = selector => document.querySelector(selector);
const elements = { chips: $('#chips'), jobs: $('#jobs'), status: $('#status'), search: $('#search'), location: $('#location'), cities: $('#cities'), sort: $('#sort'), clear: $('.clear-search'), count: $('#result-count'), heroCount: $('#hero-count'), trust: $('#trust-line'), top: $('#back-to-top'), cart: $('.cart-button'), cartCount: $('#cart-count'), panel: $('#filter-panel'), filterButton: $('.filter-button'), theme: $('#theme-toggle'), themeLabel: $('#theme-label') };
const state = { jobs: [], city: 'All', savedOnly: false, saved: readSaved(), filtersOpen: false };
let debounce;

function readTheme() { try { return localStorage.getItem('beep-theme') || 'light'; } catch { return 'light'; } }
function applyTheme(theme) {
  document.documentElement.dataset.theme = theme;
  elements.themeLabel.textContent = theme === 'light' ? 'Dark mode' : 'Light mode';
  try { localStorage.setItem('beep-theme', theme); } catch { /* Theme preference is optional. */ }
}

function readSaved() {
  try { return new Set(JSON.parse(localStorage.getItem('beep-saved') || '[]')); } catch { return new Set(); }
}

function saveJob(id) {
  state.saved.has(id) ? state.saved.delete(id) : state.saved.add(id);
  try { localStorage.setItem('beep-saved', JSON.stringify([...state.saved])); } catch { /* Saving is optional. */ }
}

function text(tag, value, className) {
  const node = document.createElement(tag);
  node.textContent = value;
  if (className) node.className = className;
  return node;
}

function jobId(job) { return String(job.id || `${job.company}:${job.title}:${job.city}`); }
function relativeDate(value) {
  const date = new Date(`${value}T00:00:00`);
  if (Number.isNaN(date)) return value || '';
  const days = Math.max(0, Math.floor((Date.now() - date) / 86400000));
  return days ? `${days} day${days === 1 ? '' : 's'} ago` : 'Today';
}
function safeLink(value) {
  try { const url = new URL(value); return /^https?:$/.test(url.protocol) ? url.href : null; } catch { return null; }
}
function avatarTone(company) {
  const hash = [...String(company || '')].reduce((total, char) => total + char.charCodeAt(0), 0);
  return `rgb(75 99 220 / ${12 + hash % 13}%)`;
}

function applyFilters() {
  const query = elements.search.value.trim().toLocaleLowerCase();
  const location = elements.location.value.trim().toLocaleLowerCase();
  const jobs = state.jobs.filter(job => {
    const matchesText = !query || `${job.title || ''} ${job.company || ''}`.toLocaleLowerCase().includes(query);
    const matchesLocation = !location || String(job.city || '').toLocaleLowerCase().includes(location);
    return matchesText && matchesLocation && (state.city === 'All' || job.city === state.city) && (!state.savedOnly || state.saved.has(jobId(job)));
  });
  return jobs.sort((a, b) => elements.sort.value === 'company'
    ? String(a.company || '').localeCompare(String(b.company || ''))
    : String(b.posted_on || '').localeCompare(String(a.posted_on || '')));
}

function syncUrl() {
  const params = new URLSearchParams();
  if (state.city !== 'All') params.set('city', state.city);
  if (elements.search.value.trim()) params.set('q', elements.search.value.trim());
  if (elements.location.value.trim()) params.set('location', elements.location.value.trim());
  if (state.savedOnly) params.set('saved', '1');
  if (elements.sort.value !== 'newest') params.set('sort', elements.sort.value);
  history.replaceState(null, '', `${location.pathname}${params.size ? `?${params}` : ''}`);
}

function restoreUrl() {
  const params = new URLSearchParams(location.search);
  state.city = params.get('city') || 'All';
  state.savedOnly = params.get('saved') === '1';
  elements.search.value = params.get('q') || '';
  elements.location.value = params.get('location') || '';
  elements.sort.value = params.get('sort') === 'company' ? 'company' : 'newest';
}

function renderChips() {
  const cities = [...new Set(state.jobs.map(job => job.city).filter(Boolean))].sort((a, b) => a.localeCompare(b));
  elements.chips.replaceChildren(...['All', `Saved (${state.saved.size})`, ...cities].map(label => {
    const chip = text('button', label, 'chip');
    const isSaved = label.startsWith('Saved (');
    const selected = isSaved ? state.savedOnly : !state.savedOnly && state.city === label;
    chip.type = 'button'; chip.dataset.city = isSaved ? '__saved' : label;
    chip.setAttribute('aria-pressed', String(selected));
    return chip;
  }));
}

function renderCard(job, index) {
  const card = document.createElement('article');
  const id = jobId(job); const saved = state.saved.has(id);
  card.className = 'job-card'; if (index < 8) card.style.setProperty('--i', index);
  const avatar = text('div', String(job.company || '?').trim().charAt(0).toUpperCase(), 'avatar');
  avatar.style.setProperty('--avatar', avatarTone(job.company));
  const title = text('h2', job.title || 'Untitled role');
  const company = text('p', job.company || 'Company not listed', 'company');
  const heart = text('button', saved ? '♥' : '♡', 'heart');
  heart.type = 'button'; heart.dataset.action = 'save'; heart.dataset.id = id;
  heart.setAttribute('aria-pressed', String(saved)); heart.setAttribute('aria-label', `${saved ? 'Unsave' : 'Save'} ${job.title || 'job'}`);
  const badges = document.createElement('div'); badges.className = 'badges';
  [job.city, job.experience, job.salary].filter(Boolean).forEach(value => badges.append(text('span', value, 'badge')));
  const footer = document.createElement('div'); footer.className = 'job-footer';
  footer.append(text('p', relativeDate(job.posted_on), 'posted'));
  const href = safeLink(job.url);
  if (href) { const apply = text('a', 'View role', 'apply'); apply.href = href; apply.target = '_blank'; apply.rel = 'noopener'; footer.append(apply); }
  card.append(avatar, title, company, heart, badges, footer);
  return card;
}

function renderCards(jobs) {
  elements.jobs.replaceChildren();
  if (!jobs.length) {
    const empty = document.createElement('div'); empty.className = 'empty';
    empty.append(text('span', '🌱', 'emoji'), text('p', 'No jobs match. Try another city or clear the search.'));
    const clear = text('button', 'Clear filters', 'clear-button'); clear.type = 'button'; clear.dataset.action = 'clear'; empty.append(clear);
    elements.jobs.append(empty); return;
  }
  elements.jobs.append(...jobs.map(renderCard));
}

function render() {
  const jobs = applyFilters();
  elements.count.textContent = `${jobs.length} role${jobs.length === 1 ? '' : 's'} shown`;
  elements.clear.hidden = !elements.search.value;
  elements.cartCount.textContent = state.saved.size;
  elements.cart.setAttribute('aria-pressed', String(state.savedOnly));
  elements.panel.hidden = !state.filtersOpen;
  elements.filterButton.setAttribute('aria-expanded', String(state.filtersOpen));
  renderChips(); renderCards(jobs); syncUrl();
}

function renderSkeletons() {
  elements.jobs.replaceChildren(...Array.from({ length: 4 }, () => { const card = document.createElement('div'); card.className = 'skeleton'; return card; }));
}

function animateTotal(total) {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const start = performance.now();
  const paint = now => { const amount = reduce ? total : Math.round(total * Math.min(1, (now - start) / 550)); elements.heroCount.replaceChildren(text('strong', amount), document.createTextNode(' jobs')); if (amount < total) requestAnimationFrame(paint); };
  requestAnimationFrame(paint);
}

function clearFilters() { state.city = 'All'; state.savedOnly = false; elements.search.value = ''; elements.location.value = ''; elements.sort.value = 'newest'; render(); }
function showError() {
  elements.status.replaceChildren(text('p', 'Jobs could not load right now.'));
  const retry = text('button', 'Retry', 'retry-button'); retry.type = 'button'; retry.dataset.action = 'retry'; elements.status.append(retry);
  elements.count.textContent = 'Jobs unavailable';
}
function loadJobs() {
  renderSkeletons(); elements.status.replaceChildren();
  return fetch('jobs.json').then(response => response.ok ? response.json() : Promise.reject()).then(data => {
    state.jobs = Array.isArray(data) ? data : []; restoreUrl();
    elements.cities.replaceChildren(...[...new Set(state.jobs.map(job => job.city).filter(Boolean))].sort().map(city => { const option = document.createElement('option'); option.value = city; return option; }));
    elements.trust.textContent = `${state.jobs.length} jobs across ${new Set(state.jobs.map(job => job.city)).size} cities`;
    animateTotal(state.jobs.length); render();
  }).catch(showError);
}

document.addEventListener('click', event => {
  const target = event.target.closest('button'); if (!target) return;
  if (target.dataset.city) { state.savedOnly = target.dataset.city === '__saved'; state.city = state.savedOnly ? 'All' : target.dataset.city; elements.location.value = state.city === 'All' ? '' : state.city; render(); }
  if (target.dataset.action === 'save') { saveJob(target.dataset.id); render(); }
  if (target.dataset.action === 'clear-search') { elements.search.value = ''; render(); elements.search.focus(); }
  if (target.dataset.action === 'submit-search') render();
  if (target.dataset.action === 'saved-cart') { state.savedOnly = !state.savedOnly; render(); }
  if (target.dataset.action === 'toggle-filters') { state.filtersOpen = !state.filtersOpen; render(); }
  if (target.dataset.action === 'clear') clearFilters();
  if (target.dataset.action === 'retry') loadJobs();
  if (target.dataset.action === 'top') window.scrollTo({ top: 0, behavior: 'smooth' });
  if (target.dataset.action === 'theme') applyTheme(document.documentElement.dataset.theme === 'light' ? 'dark' : 'light');
});
for (const input of [elements.search, elements.location]) input.addEventListener('input', () => { clearTimeout(debounce); debounce = setTimeout(render, 150); });
elements.sort.addEventListener('change', render);
document.addEventListener('keydown', event => { if (event.key === '/' && !/INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName)) { event.preventDefault(); elements.search.focus(); } });
addEventListener('scroll', () => { elements.top.hidden = scrollY < 500; }, { passive: true });
applyTheme(readTheme());
loadJobs();
