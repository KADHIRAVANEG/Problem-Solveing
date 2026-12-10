/* ==========================================================================
   KADHIRAVANEG — Problem Solving Portfolio
   ========================================================================== */

const state = {
  meta: null,
  problems: [],
  filtered: [],
  search: '',
  difficulty: 'ALL',
  topic: 'ALL',
  language: 'ALL',
  reviewOnly: false,
  reviewed: new Set(JSON.parse(localStorage.getItem('ps-review') || '[]')),
  notes: JSON.parse(localStorage.getItem('ps-notes') || '{}'),
  activeProblem: null,
  activeSolutionIdx: 0,
  theme: localStorage.getItem('ps-theme') || 'light',
};

const el = {
  statTotal: document.getElementById('stat-total'),
  statEasy: document.getElementById('stat-easy'),
  statMedium: document.getElementById('stat-medium'),
  statHard: document.getElementById('stat-hard'),
  statTopics: document.getElementById('stat-topics'),
  statLangs: document.getElementById('stat-langs'),
  footerCount: document.getElementById('footer-count'),
  resultsCount: document.getElementById('results-count'),
  reviewFilter: document.getElementById('review-filter'),
  reviewCount: document.getElementById('review-count'),

  searchInput: document.getElementById('search-input'),
  diffFilter: document.getElementById('difficulty-filter'),
  topicFilter: document.getElementById('topic-filter'),
  langFilter: document.getElementById('language-filter'),
  table: document.getElementById('problems-table'),
  tbody: document.getElementById('problems-tbody'),
  emptyState: document.getElementById('empty-state'),
  resetBtn: document.getElementById('reset-btn'),
  themeToggle: document.getElementById('theme-toggle'),
  brandReset: document.getElementById('brand-reset'),

  // Modal
  backdrop: document.getElementById('modal-backdrop'),
  modal: document.getElementById('problem-modal'),
  modalNum: document.getElementById('modal-num'),
  modalTitle: document.getElementById('modal-title'),
  modalDiff: document.getElementById('modal-diff'),
  modalLcLink: document.getElementById('modal-lc-link'),
  modalGhLink: document.getElementById('modal-gh-link'),
  modalTopics: document.getElementById('modal-topics'),
  modalStatement: document.getElementById('modal-statement'),
  modalCodeTabs: document.getElementById('modal-code-tabs'),
  modalLines: document.getElementById('modal-lines'),
  modalCode: document.getElementById('modal-code'),
  copyBtn: document.getElementById('copy-btn'),
  prevBtn: document.getElementById('prev-btn'),
  nextBtn: document.getElementById('next-btn'),
  closeBtn: document.getElementById('modal-close'),
  modalReview: document.getElementById('modal-review'),
  studyNote: document.getElementById('study-note'),

  hljsLight: document.getElementById('hljs-theme-light'),
  hljsDark: document.getElementById('hljs-theme-dark'),
};

function escapeHtml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function applyTheme(theme) {
  state.theme = theme;
  document.documentElement.setAttribute('data-theme', theme);
  localStorage.setItem('ps-theme', theme);
  const nextTheme = theme === 'light' ? 'dark' : 'light';
  el.themeToggle.setAttribute('aria-label', `Switch to ${nextTheme} theme`);
  el.themeToggle.title = `Switch to ${nextTheme} theme`;
  if (el.hljsLight && el.hljsDark) {
    el.hljsLight.disabled = theme !== 'light';
    el.hljsDark.disabled = theme !== 'dark';
  }
}

function populateMetricsAndFilters() {
  const { meta } = state;
  const topics = Object.entries(meta.topics || {});
  const langs = Object.entries(meta.languages || {});

  el.statTotal.textContent = meta.total || 0;
  el.statEasy.textContent = meta.difficulties?.Easy || 0;
  el.statMedium.textContent = meta.difficulties?.Medium || 0;
  el.statHard.textContent = meta.difficulties?.Hard || 0;
  el.statTopics.textContent = topics.length;
  el.statLangs.textContent = langs.map(([l]) => l).join(', ') || '—';
  el.footerCount.textContent = `${meta.total || 0} problems indexed`;

  el.topicFilter.innerHTML =
    '<option value="ALL">All topics</option>' +
    topics.map(([t, c]) => `<option value="${escapeHtml(t)}">${escapeHtml(t)} (${c})</option>`).join('');

  el.langFilter.innerHTML =
    '<option value="ALL">All languages</option>' +
    langs.map(([l, c]) => `<option value="${escapeHtml(l)}">${escapeHtml(l)} (${c})</option>`).join('');
}

function applyFilters() {
  const q = state.search.trim().toLowerCase();
  el.reviewCount.textContent = state.reviewed.size;
  el.reviewFilter.setAttribute('aria-pressed', String(state.reviewOnly));

  state.filtered = state.problems.filter((p) => {
    if (state.difficulty !== 'ALL' && p.difficulty !== state.difficulty) return false;
    if (state.topic !== 'ALL' && !p.topics.includes(state.topic)) return false;
    if (state.language !== 'ALL' && !p.languages.includes(state.language)) return false;
    if (state.reviewOnly && !state.reviewed.has(p.slug)) return false;

    if (q) {
      const inId = String(p.id).includes(q) || p.paddedId.includes(q);
      const inTitle = p.title.toLowerCase().includes(q) || p.slug.toLowerCase().includes(q);
      const inTopics = p.topics.some((t) => t.toLowerCase().includes(q));
      const inCode = p.solutions.some((s) => s.code.toLowerCase().includes(q));
      if (!inId && !inTitle && !inTopics && !inCode) return false;
    }
    return true;
  });

  renderTable();
}

function renderTable() {
  el.resultsCount.textContent = `${state.filtered.length} of ${state.problems.length} solutions`;
  if (state.filtered.length === 0) {
    el.table.hidden = true;
    el.emptyState.hidden = false;
    el.emptyState.querySelector('p').textContent = state.reviewOnly && state.reviewed.size === 0
      ? 'Your review list is empty. Star a problem to add it here.'
      : 'No problems match your current filters.';
    return;
  }

  el.table.hidden = false;
  el.emptyState.hidden = true;

  el.tbody.innerHTML = state.filtered
    .map((p) => {
      const diffCls = p.difficulty.toLowerCase();
      const visibleTopics = p.topics.slice(0, 3);
      const extra = p.topics.length - visibleTopics.length;
      return `
        <tr data-slug="${escapeHtml(p.slug)}" tabindex="0">
          <td class="col-star"><button type="button" class="star-btn ${state.reviewed.has(p.slug) ? 'is-starred' : ''}" data-star="${escapeHtml(p.slug)}" aria-label="${state.reviewed.has(p.slug) ? 'Remove' : 'Add'} ${escapeHtml(p.title)} ${state.reviewed.has(p.slug) ? 'from' : 'to'} review list" aria-pressed="${state.reviewed.has(p.slug)}">${state.reviewed.has(p.slug) ? '★' : '☆'}</button></td>
          <td class="col-num">${p.id}</td>
          <td class="col-name">${escapeHtml(p.title)}</td>
          <td class="col-topics">
            <div class="topics-cell">
              ${visibleTopics.map((t) => `<span class="tag">${escapeHtml(t)}</span>`).join('')}
              ${extra > 0 ? `<span class="tag">+${extra}</span>` : ''}
            </div>
          </td>
          <td class="col-lang">${escapeHtml(p.languages.join(', '))}</td>
          <td class="col-diff"><span class="diff-text ${diffCls}">${escapeHtml(p.difficulty)}</span></td>
        </tr>
      `;
    })
    .join('');
}

function openProblem(slug, updateHash = true) {
  const problem = state.problems.find((p) => p.slug === slug);
  if (!problem) return;

  state.activeProblem = problem;
  state.activeSolutionIdx = 0;
  updateModalReview();
  el.studyNote.value = state.notes[slug] || '';

  el.modalNum.textContent = `#${problem.id}`;
  el.modalTitle.textContent = problem.title;
  el.modalDiff.textContent = problem.difficulty;
  el.modalDiff.className = `diff-text ${problem.difficulty.toLowerCase()}`;
  el.modalLcLink.href = problem.leetcodeUrl;
  el.modalGhLink.href = problem.githubUrl;

  el.modalTopics.innerHTML = problem.topics
    .map((t) => `<span class="tag">${escapeHtml(t)}</span>`)
    .join('');

  el.modalStatement.innerHTML = problem.statementHtml;
  el.modalStatement.parentElement.scrollTop = 0;

  renderCodeTabs();
  renderSolutionCode();

  const idx = state.filtered.findIndex((p) => p.slug === slug);
  el.prevBtn.disabled = idx <= 0;
  el.nextBtn.disabled = idx === -1 || idx >= state.filtered.length - 1;

  el.backdrop.hidden = false;
  el.modal.hidden = false;
  document.body.style.overflow = 'hidden';

  if (updateHash) {
    history.replaceState(null, '', `#problem/${problem.slug}`);
  }
}

function updateModalReview() {
  const marked = state.reviewed.has(state.activeProblem.slug);
  el.modalReview.textContent = marked ? '★ In review list' : '☆ Add to review';
  el.modalReview.setAttribute('aria-pressed', String(marked));
}

function toggleReview(slug) {
  if (state.reviewed.has(slug)) state.reviewed.delete(slug);
  else state.reviewed.add(slug);
  localStorage.setItem('ps-review', JSON.stringify([...state.reviewed]));
  applyFilters();
  if (state.activeProblem?.slug === slug) updateModalReview();
}

function renderCodeTabs() {
  const sols = state.activeProblem?.solutions || [];
  el.modalCodeTabs.innerHTML = sols
    .map(
      (s, i) =>
        `<button type="button" class="code-tab ${i === state.activeSolutionIdx ? 'active' : ''}" data-sol-idx="${i}">${escapeHtml(s.filename)}</button>`
    )
    .join('');
}

function renderSolutionCode() {
  const sol = state.activeProblem?.solutions?.[state.activeSolutionIdx];
  if (!sol) {
    el.modalLines.textContent = '0 lines';
    el.modalCode.textContent = '// No solution file found.';
    return;
  }

  el.modalLines.textContent = `${sol.lines} lines`;
  el.modalCode.className = `hljs language-${sol.highlightLang}`;
  el.modalCode.textContent = sol.code;

  if (window.hljs) {
    delete el.modalCode.dataset.highlighted;
    window.hljs.highlightElement(el.modalCode);
  }
}

function closeModal(updateHash = true) {
  if (el.modal.hidden) return;
  el.modal.hidden = true;
  el.backdrop.hidden = true;
  document.body.style.overflow = '';
  state.activeProblem = null;
  if (updateHash && location.hash.startsWith('#problem/')) {
    history.replaceState(null, '', location.pathname + location.search);
  }
}

function stepModal(delta) {
  if (!state.activeProblem) return;
  const idx = state.filtered.findIndex((p) => p.slug === state.activeProblem.slug);
  const next = state.filtered[idx + delta];
  if (next) openProblem(next.slug);
}

function resetFilters() {
  state.search = '';
  state.difficulty = 'ALL';
  state.topic = 'ALL';
  state.language = 'ALL';
  state.reviewOnly = false;

  el.searchInput.value = '';
  el.diffFilter.value = 'ALL';
  el.topicFilter.value = 'ALL';
  el.langFilter.value = 'ALL';
  applyFilters();
}

function bindEvents() {
  el.studyNote.addEventListener('input', () => {
    const slug = state.activeProblem?.slug;
    if (!slug) return;
    if (el.studyNote.value.trim()) state.notes[slug] = el.studyNote.value;
    else delete state.notes[slug];
    localStorage.setItem('ps-notes', JSON.stringify(state.notes));
  });
  el.reviewFilter.addEventListener('click', () => {
    state.reviewOnly = !state.reviewOnly;
    applyFilters();
  });
  el.modalReview.addEventListener('click', () => toggleReview(state.activeProblem.slug));
  el.themeToggle.addEventListener('click', () => {
    applyTheme(state.theme === 'light' ? 'dark' : 'light');
  });

  el.searchInput.addEventListener('input', (e) => {
    state.search = e.target.value;
    applyFilters();
  });

  el.diffFilter.addEventListener('change', (e) => {
    state.difficulty = e.target.value;
    applyFilters();
  });

  el.topicFilter.addEventListener('change', (e) => {
    state.topic = e.target.value;
    applyFilters();
  });

  el.langFilter.addEventListener('change', (e) => {
    state.language = e.target.value;
    applyFilters();
  });

  el.resetBtn.addEventListener('click', resetFilters);
  el.brandReset.addEventListener('click', (e) => {
    e.preventDefault();
    closeModal();
    resetFilters();
  });

  el.tbody.addEventListener('click', (e) => {
    const star = e.target.closest('[data-star]');
    if (star) {
      toggleReview(star.dataset.star);
      return;
    }
    const row = e.target.closest('tr[data-slug]');
    if (row) openProblem(row.dataset.slug);
  });

  el.tbody.addEventListener('keydown', (e) => {
    if (e.target.closest('[data-star]')) return;
    if (e.key === 'Enter' || e.key === ' ') {
      const row = e.target.closest('tr[data-slug]');
      if (row) {
        e.preventDefault();
        openProblem(row.dataset.slug);
      }
    }
  });

  el.modalCodeTabs.addEventListener('click', (e) => {
    const tab = e.target.closest('.code-tab');
    if (!tab) return;
    state.activeSolutionIdx = Number(tab.dataset.solIdx);
    renderCodeTabs();
    renderSolutionCode();
  });

  el.copyBtn.addEventListener('click', async () => {
    const sol = state.activeProblem?.solutions?.[state.activeSolutionIdx];
    if (!sol) return;
    try {
      await navigator.clipboard.writeText(sol.code);
      el.copyBtn.classList.add('copied');
      el.copyBtn.textContent = 'Copied';
      setTimeout(() => {
        el.copyBtn.classList.remove('copied');
        el.copyBtn.textContent = 'Copy code';
      }, 1500);
    } catch {
      el.copyBtn.textContent = 'Copy failed';
    }
  });

  el.prevBtn.addEventListener('click', () => stepModal(-1));
  el.nextBtn.addEventListener('click', () => stepModal(1));
  el.closeBtn.addEventListener('click', () => closeModal());
  el.backdrop.addEventListener('click', () => closeModal());

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && !el.modal.hidden) {
      closeModal();
      return;
    }

    if (!el.modal.hidden) {
      if (e.key === 'ArrowLeft') stepModal(-1);
      if (e.key === 'ArrowRight') stepModal(1);
      return;
    }

    const tag = document.activeElement?.tagName;
    if (e.key === '/' && tag !== 'INPUT' && tag !== 'SELECT') {
      e.preventDefault();
      el.searchInput.focus();
    }
  });

  window.addEventListener('hashchange', () => {
    if (location.hash.startsWith('#problem/')) {
      openProblem(location.hash.slice('#problem/'.length), false);
    } else {
      closeModal(false);
    }
  });
}

async function init() {
  applyTheme(state.theme);
  bindEvents();

  try {
    const res = await fetch('./data/problems.json');
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const data = await res.json();
    state.meta = data.meta;
    state.problems = data.problems || [];

    populateMetricsAndFilters();
    applyFilters();

    if (location.hash.startsWith('#problem/')) {
      openProblem(location.hash.slice('#problem/'.length), false);
    }
  } catch (err) {
    console.error('Failed to load problems.json:', err);
    el.table.hidden = true;
    el.emptyState.hidden = false;
    el.emptyState.querySelector('p').textContent =
      'Could not load problems.json. Serve docs/ over HTTP or GitHub Pages.';
  }
}

init();
