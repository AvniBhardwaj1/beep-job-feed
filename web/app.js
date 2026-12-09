const jobsElement = document.querySelector('#jobs');
const chipsElement = document.querySelector('#city-chips');
const countElement = document.querySelector('#job-count');
const statusElement = document.querySelector('#status');
const searchElement = document.querySelector('#search');
let jobs = [];
let city = 'All';
let timer;

const text = (tag, value, className) => {
  const element = document.createElement(tag);
  element.textContent = value;
  if (className) element.className = className;
  return element;
};

const relativeDate = value => {
  const posted = new Date(`${value}T00:00:00`);
  if (Number.isNaN(posted)) return value || '';
  const days = Math.max(0, Math.floor((Date.now() - posted) / 86400000));
  return days === 0 ? 'Today' : `${days} day${days === 1 ? '' : 's'} ago`;
};

const safeLink = value => {
  try {
    const url = new URL(value);
    return url.protocol === 'https:' || url.protocol === 'http:' ? url.href : null;
  } catch { return null; }
};

function filteredJobs() {
  const query = searchElement.value.trim().toLocaleLowerCase();
  return jobs.filter(job => (city === 'All' || job.city === city) && (!query || `${job.title} ${job.company}`.toLocaleLowerCase().includes(query)));
}

function renderChips() {
  chipsElement.replaceChildren();
  ['All', ...[...new Set(jobs.map(job => job.city))].sort((a, b) => a.localeCompare(b))].forEach(name => {
    const chip = text('button', name, 'chip');
    chip.type = 'button';
    chip.setAttribute('aria-pressed', String(name === city));
    chip.addEventListener('click', () => { city = name; render(); });
    chipsElement.append(chip);
  });
}

function render() {
  const visible = filteredJobs();
  countElement.textContent = `${visible.length} fresher job${visible.length === 1 ? '' : 's'}`;
  jobsElement.replaceChildren();
  statusElement.hidden = true;
  jobsElement.hidden = false;
  if (!visible.length) {
    const empty = document.querySelector('#empty-state').content.cloneNode(true);
    empty.querySelector('.clear-button').addEventListener('click', clearFilters);
    jobsElement.append(empty);
    return;
  }
  visible.forEach(job => {
    const card = document.createElement('article');
    card.className = 'job-card';
    card.append(text('h2', job.title || 'Untitled role'));
    card.append(text('p', job.company || 'Company not listed', 'company'));
    const badges = document.createElement('div');
    badges.className = 'badges';
    [job.city, job.experience, job.salary].filter(Boolean).forEach(value => badges.append(text('span', value, 'badge')));
    card.append(badges);
    card.append(text('p', relativeDate(job.posted_on), 'posted'));
    const href = safeLink(job.url);
    if (href) {
      const apply = text('a', 'Apply', 'apply-button');
      apply.href = href;
      apply.target = '_blank';
      apply.rel = 'noopener';
      card.append(apply);
    }
    jobsElement.append(card);
  });
}

function clearFilters() {
  city = 'All';
  searchElement.value = '';
  renderChips();
  render();
}

searchElement.addEventListener('input', () => {
  clearTimeout(timer);
  timer = setTimeout(render, 150);
});

fetch('jobs.json')
  .then(response => response.ok ? response.json() : Promise.reject(new Error(`HTTP ${response.status}`)))
  .then(data => {
    jobs = Array.isArray(data) ? data : [];
    renderChips();
    render();
  })
  .catch(() => {
    statusElement.textContent = 'Jobs could not load. Please try again.';
    countElement.textContent = 'Jobs unavailable';
  });
