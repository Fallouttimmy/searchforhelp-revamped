document.addEventListener('DOMContentLoaded', function () {
  initMobileMenu();
  initPage();
});

/* ─── Mobile menu ─── */
function initMobileMenu() {
  const btn = document.querySelector('.mobile-menu-btn');
  const nav = document.querySelector('.mobile-nav');
  if (btn && nav) {
    btn.addEventListener('click', () => nav.classList.toggle('active'));
    document.addEventListener('click', e => {
      if (!btn.contains(e.target) && !nav.contains(e.target)) nav.classList.remove('active');
    });
  }
}

/* ─── Page router ─── */
function initPage() {
  const path = window.location.pathname.replace(/\/+$/, '') || '/';
  if (path === '/' || path.endsWith('index.html'))       initHomePage();
  else if (path.endsWith('categories.html'))             initCategoriesPage();
  else if (path.endsWith('category.html'))               initCategoryDetailPage();
  else if (path.endsWith('online.html'))                 initOnlinePage();
  // about.html is static — no JS needed
}

/* ─── Home page ─── */
function initHomePage() {
  renderCategories(categories.slice(0, 6), 'categoriesGrid');
  renderOnlineCards(onlineResources.slice(0, 3), 'onlineGrid');
  renderHelplines(helplines.filter(h => h.isFeatured).slice(0, 4), 'featuredHelplines');
  initSearch();
}

/* ─── Categories page ─── */
function initCategoriesPage() {
  renderCategories(categories, 'allCategoriesGrid');
}

/* ─── Category detail page ─── */
function initCategoryDetailPage() {
  const slug = new URLSearchParams(window.location.search).get('slug');
  if (!slug) { showNotFound(); return; }

  const category = categories.find(c => c.slug === slug);
  if (!category) { showNotFound(); return; }

  document.title = `${category.nameNl} - Searchforhelp`;

  // Update breadcrumb + title spans
  document.querySelectorAll('#categoryTitle').forEach(el => el.textContent = category.nameNl);
  const title2 = document.getElementById('categoryTitle2');
  if (title2) title2.textContent = category.nameNl;

  const desc = document.getElementById('categoryDescription');
  if (desc) desc.textContent = category.descriptionNl;

  const iconEl = document.getElementById('categoryIcon');
  if (iconEl) iconEl.innerHTML = iconSVGs[category.icon] || iconSVGs.help;

  const filtered = helplines.filter(h => h.categoryId === category.id);
  const countEl = document.getElementById('helplineCount');
  if (countEl) countEl.textContent = `${filtered.length} hulplijnen gevonden`;

  renderHelplines(filtered, 'categoryHelplines');
}

function showNotFound() {
  ['categoryHeader', 'helplineCount', 'categoryHelplines'].forEach(id => {
    const el = document.getElementById(id);
    if (el) el.style.display = 'none';
  });
  const nf = document.getElementById('notFound');
  if (nf) nf.style.display = 'block';
}

/* ─── Online page ─── */
function initOnlinePage() {
  const types = ['all', 'chat', 'platform'];
  const labels = { all: 'Alles', chat: 'Chat', platform: 'Platform / Forum' };

  const tabContainer = document.getElementById('filterTabs');
  let activeType = 'all';

  if (tabContainer) {
    types.forEach(type => {
      const btn = document.createElement('button');
      btn.className = 'btn ' + (type === 'all' ? 'btn-primary' : 'btn-outline');
      btn.textContent = labels[type];
      btn.style.fontSize = '0.82rem';
      btn.style.padding = '0.45rem 1rem';
      btn.addEventListener('click', () => {
        activeType = type;
        tabContainer.querySelectorAll('button').forEach(b => {
          b.className = 'btn btn-outline';
          b.style.fontSize = '0.82rem';
          b.style.padding = '0.45rem 1rem';
        });
        btn.className = 'btn btn-primary';
        btn.style.fontSize = '0.82rem';
        btn.style.padding = '0.45rem 1rem';
        const filtered = type === 'all' ? onlineResources : onlineResources.filter(r => r.type === type);
        renderOnlineCards(filtered, 'onlineFullGrid');
      });
      tabContainer.appendChild(btn);
    });
  }

  renderOnlineCards(onlineResources, 'onlineFullGrid');
}

/* ─── Renderers ─── */
function renderCategories(list, containerId) {
  const container = document.getElementById(containerId);
  if (!container) return;
  container.innerHTML = list.map(cat => `
    <a href="/category.html?slug=${cat.slug}" class="category-card">
      <div class="category-icon">${iconSVGs[cat.icon] || iconSVGs.help}</div>
      <div class="category-info">
        <h3>${cat.nameNl}</h3>
        <p>${cat.descriptionNl}</p>
      </div>
    </a>
  `).join('');
}

function renderHelplines(list, containerId) {
  const container = document.getElementById(containerId);
  if (!container) return;

  if (!list.length) {
    container.innerHTML = `
      <div class="helpline-card" style="text-align:center; padding:2.5rem;">
        <p style="color:var(--text-soft);">Geen hulplijnen gevonden.</p>
      </div>`;
    return;
  }

  container.innerHTML = list.map(h => `
    <div class="helpline-card">
      <div class="helpline-header">
        <span class="helpline-name">${h.name}</span>
        ${h.isEmergency ? '<span class="badge badge-emergency">Noodlijn</span>' : ''}
        ${h.isFeatured  ? '<span class="badge badge-featured">Aanbevolen</span>' : ''}
      </div>
      <p class="helpline-description">${h.descriptionNl}</p>
      <div class="helpline-meta">
        ${h.hoursNl ? `
          <div class="helpline-meta-item">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>
            <span>${h.hoursNl}</span>
          </div>` : ''}
        ${h.languages && h.languages.length ? `
          <div class="helpline-meta-item">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><line x1="2" y1="12" x2="22" y2="12"/><path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"/></svg>
            <span>${h.languages.join(', ')}</span>
          </div>` : ''}
      </div>
      <div class="helpline-actions">
        ${h.phone ? `
          <a href="tel:${h.phone.replace(/\s/g, '')}" class="btn btn-primary">
            <svg class="btn-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.127.96.361 1.903.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"/></svg>
            <span class="helpline-phone">${h.phone}</span>
          </a>` : ''}
        ${h.website ? `
          <a href="${h.website}" target="_blank" rel="noopener noreferrer" class="btn btn-outline">
            <svg class="btn-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/><polyline points="15 3 21 3 21 9"/><line x1="10" y1="14" x2="21" y2="3"/></svg>
            Website
          </a>` : ''}
      </div>
    </div>
  `).join('');
}

function renderOnlineCards(list, containerId) {
  const container = document.getElementById(containerId);
  if (!container) return;

  if (!list.length) {
    container.innerHTML = `
      <div class="online-card" style="text-align:center; padding:2.5rem; grid-column: 1/-1;">
        <p style="color:var(--text-soft);">Geen online diensten gevonden.</p>
      </div>`;
    return;
  }

  container.innerHTML = list.map(r => `
    <div class="online-card">
      <div class="online-card-icon">${iconSVGs[r.icon] || iconSVGs.chat}</div>
      <div class="online-card-name">
        ${r.name}
        <span class="badge ${r.type === 'chat' ? 'badge-chat' : 'badge-online'}">${r.type === 'chat' ? 'Chat' : 'Platform'}</span>
      </div>
      <p class="online-card-description">${r.description}</p>
      <div class="online-card-tags">
        ${r.tags.map(t => `<span class="tag">${t}</span>`).join('')}
      </div>
      <div class="online-card-footer">
        <span class="availability-badge ${r.available247 ? '' : 'limited'}">
          <span class="mini-dot"></span>
          ${r.availability}
        </span>
        <a href="${r.url}" target="_blank" rel="noopener noreferrer" class="btn btn-chat">
          <svg class="btn-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>
          ${r.type === 'chat' ? 'Start chat' : 'Bezoek site'}
        </a>
      </div>
    </div>
  `).join('');
}

/* ─── Search ─── */
function initSearch() {
  const searchInput   = document.getElementById('searchInput');
  const clearSearch   = document.getElementById('clearSearch');
  const clearSearchBtn = document.getElementById('clearSearchBtn');
  const searchResults = document.getElementById('searchResults');
  const mainContent   = document.getElementById('mainContent');

  if (!searchInput) return;

  let debounceTimer;

  searchInput.addEventListener('input', function () {
    const query = this.value.trim();
    clearTimeout(debounceTimer);
    debounceTimer = setTimeout(() => {
      if (query.length >= 2) {
        performSearch(query);
        clearSearch.style.display = 'block';
      } else {
        hideSearchResults();
        clearSearch.style.display = 'none';
      }
    }, 300);
  });

  clearSearch.addEventListener('click', function () {
    searchInput.value = '';
    hideSearchResults();
    this.style.display = 'none';
    searchInput.focus();
  });

  if (clearSearchBtn) {
    clearSearchBtn.addEventListener('click', function () {
      searchInput.value = '';
      hideSearchResults();
      clearSearch.style.display = 'none';
    });
  }

  // Close on Escape
  searchInput.addEventListener('keydown', e => {
    if (e.key === 'Escape') {
      searchInput.value = '';
      hideSearchResults();
      clearSearch.style.display = 'none';
    }
  });

  function performSearch(query) {
    const q = query.toLowerCase();
    const results = helplines.filter(h =>
      h.name.toLowerCase().includes(q) ||
      h.descriptionNl.toLowerCase().includes(q) ||
      (h.phone && h.phone.includes(query)) ||
      (h.hoursNl && h.hoursNl.toLowerCase().includes(q))
    );

    // Also search online resources and append a section if found
    const onlineResults = onlineResources.filter(r =>
      r.name.toLowerCase().includes(q) ||
      r.description.toLowerCase().includes(q) ||
      r.tags.some(t => t.toLowerCase().includes(q))
    );

    showSearchResults(query, results, onlineResults);
  }

  function showSearchResults(query, results, onlineResults) {
    const titleEl = document.getElementById('searchResultsTitle');
    const listEl  = document.getElementById('searchResultsList');
    if (!titleEl || !listEl) return;

    const total = results.length + onlineResults.length;
    titleEl.textContent = `${total} resultaat${total !== 1 ? 'en' : ''} voor "${query}"`;

    let html = '';

    if (!results.length && !onlineResults.length) {
      html = `
        <div class="helpline-card" style="text-align:center; padding:2.5rem;">
          <p style="margin-bottom:0.5rem; color:var(--text-soft);">Geen hulplijnen gevonden voor "<strong>${query}</strong>"</p>
          <p style="font-size:0.85rem; color:var(--text-muted);">Probeer andere zoektermen of blader door de categorieën.</p>
        </div>`;
    } else {
      // Render helplines inline
      if (results.length) {
        html += results.map(h => `
          <div class="helpline-card">
            <div class="helpline-header">
              <span class="helpline-name">${h.name}</span>
              ${h.isEmergency ? '<span class="badge badge-emergency">Noodlijn</span>' : ''}
              ${h.isFeatured  ? '<span class="badge badge-featured">Aanbevolen</span>' : ''}
            </div>
            <p class="helpline-description">${h.descriptionNl}</p>
            <div class="helpline-meta">
              ${h.hoursNl ? `<div class="helpline-meta-item"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg><span>${h.hoursNl}</span></div>` : ''}
            </div>
            <div class="helpline-actions">
              ${h.phone ? `<a href="tel:${h.phone.replace(/\s/g,'')}" class="btn btn-primary"><svg class="btn-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.127.96.361 1.903.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"/></svg>${h.phone}</a>` : ''}
              ${h.website ? `<a href="${h.website}" target="_blank" rel="noopener noreferrer" class="btn btn-outline">Website</a>` : ''}
            </div>
          </div>`).join('');
      }

      // Online results as a mini block
      if (onlineResults.length) {
        html += `<div style="margin-top: 1.5rem; margin-bottom: 0.75rem;"><h3 class="section-title" style="font-size:1.1rem;">Online hulp</h3></div>`;
        html += `<div class="online-grid">` + onlineResults.map(r => `
          <div class="online-card">
            <div class="online-card-icon">${iconSVGs[r.icon] || iconSVGs.chat}</div>
            <div class="online-card-name">${r.name}<span class="badge ${r.type === 'chat' ? 'badge-chat' : 'badge-online'}">${r.type === 'chat' ? 'Chat' : 'Platform'}</span></div>
            <p class="online-card-description">${r.description}</p>
            <div class="online-card-tags">${r.tags.map(t => `<span class="tag">${t}</span>`).join('')}</div>
            <div class="online-card-footer">
              <span class="availability-badge ${r.available247 ? '' : 'limited'}"><span class="mini-dot"></span>${r.availability}</span>
              <a href="${r.url}" target="_blank" rel="noopener noreferrer" class="btn btn-chat">${r.type === 'chat' ? 'Start chat' : 'Bezoek site'}</a>
            </div>
          </div>`).join('') + `</div>`;
      }
    }

    listEl.innerHTML = html;
    searchResults.style.display = 'block';
    mainContent.style.display   = 'none';
    searchResults.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  function hideSearchResults() {
    if (searchResults) searchResults.style.display = 'none';
    if (mainContent)   mainContent.style.display   = 'block';
  }
}
