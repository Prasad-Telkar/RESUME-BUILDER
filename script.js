// ============================================================
// STATE
// ============================================================
const state = {
  name: '',
  email: '',
  phone: '',
  location: '',
  summary: '',
  skills: [],
  education: [],
  experience: []
};

let eduCounter = 0;
let expCounter = 0;

// ============================================================
// DOM REFS
// ============================================================
const $ = (id) => document.getElementById(id);

const nameInput = $('name');
const emailInput = $('email');
const phoneInput = $('phone');
const locationInput = $('location');
const summaryInput = $('summary');
const skillInput = $('skillInput');
const tagList = $('tagList');
const eduList = $('eduList');
const expList = $('expList');

const rName = $('rName');
const rContact = $('rContact');
const rSummary = $('rSummary');
const rSkills = $('rSkills');
const rEdu = $('rEdu');
const rExp = $('rExp');
const resumeContent = $('resumeContent');
const emptyState = $('emptyState');

const buildFill = $('buildFill');
const buildPct = $('buildPct');

// ============================================================
// EDUCATION / EXPERIENCE ROW TEMPLATES
// ============================================================
function addEducationRow(data = {}) {
  const id = 'edu' + (eduCounter++);
  const row = document.createElement('div');
  row.className = 'dyn-row';
  row.dataset.id = id;
  row.innerHTML = `
    <button type="button" class="remove-row" aria-label="Remove education entry">&times;</button>
    <label class="field">
      <span class="field-label">Institution</span>
      <input type="text" class="edu-school" placeholder="Institution Name" value="${data.school || ''}">
    </label>
    <div class="field-row">
      <label class="field">
        <span class="field-label">Degree</span>
        <input type="text" class="edu-degree" placeholder="B.E. Electronics &amp; Telecommunication" value="${data.degree || ''}">
      </label>
      <label class="field">
        <span class="field-label">Year</span>
        <input type="text" class="edu-year" placeholder="2023 – 2027" value="${data.year || ''}">
      </label>
    </div>
  `;
  eduList.appendChild(row);
  row.querySelector('.remove-row').addEventListener('click', () => {
    row.remove();
    syncAndRender();
  });
  row.querySelectorAll('input').forEach(inp => inp.addEventListener('input', syncAndRender));
}

function addExperienceRow(data = {}) {
  const id = 'exp' + (expCounter++);
  const row = document.createElement('div');
  row.className = 'dyn-row';
  row.dataset.id = id;
  row.innerHTML = `
    <button type="button" class="remove-row" aria-label="Remove experience entry">&times;</button>
    <label class="field">
      <span class="field-label">Role</span>
      <input type="text" class="exp-role" placeholder="Python Intern" value="${data.role || ''}">
    </label>
    <div class="field-row">
      <label class="field">
        <span class="field-label">Organization</span>
        <input type="text" class="exp-org" placeholder="Organization Name" value="${data.org || ''}">
      </label>
      <label class="field">
        <span class="field-label">Duration</span>
        <input type="text" class="exp-duration" placeholder="Jun 2025 – Jul 2025" value="${data.duration || ''}">
      </label>
    </div>
    <label class="field">
      <span class="field-label">Description</span>
      <textarea class="exp-desc" rows="2" placeholder="What did you build or improve?">${data.desc || ''}</textarea>
    </label>
  `;
  expList.appendChild(row);
  row.querySelector('.remove-row').addEventListener('click', () => {
    row.remove();
    syncAndRender();
  });
  row.querySelectorAll('input, textarea').forEach(inp => inp.addEventListener('input', syncAndRender));
}

// ============================================================
// SKILLS TAGGING
// ============================================================
skillInput.addEventListener('keydown', (e) => {
  if (e.key === 'Enter') {
    e.preventDefault();
    const val = skillInput.value.trim();
    if (val && !state.skills.includes(val)) {
      state.skills.push(val);
      renderTags();
      renderResume();
      updateProgress();
    }
    skillInput.value = '';
  }
});

function renderTags() {
  tagList.innerHTML = '';
  state.skills.forEach((skill, i) => {
    const tag = document.createElement('span');
    tag.className = 'tag';
    tag.innerHTML = `${escapeHtml(skill)} <button type="button" aria-label="Remove ${escapeHtml(skill)}">&times;</button>`;
    tag.querySelector('button').addEventListener('click', () => {
      state.skills.splice(i, 1);
      renderTags();
      renderResume();
      updateProgress();
    });
    tagList.appendChild(tag);
  });
}

// ============================================================
// SYNC FORM -> STATE -> PREVIEW
// ============================================================
function syncState() {
  state.name = nameInput.value.trim();
  state.email = emailInput.value.trim();
  state.phone = phoneInput.value.trim();
  state.location = locationInput.value.trim();
  state.summary = summaryInput.value.trim();

  state.education = Array.from(eduList.querySelectorAll('.dyn-row')).map(row => ({
    school: row.querySelector('.edu-school').value.trim(),
    degree: row.querySelector('.edu-degree').value.trim(),
    year: row.querySelector('.edu-year').value.trim()
  })).filter(e => e.school || e.degree || e.year);

  state.experience = Array.from(expList.querySelectorAll('.dyn-row')).map(row => ({
    role: row.querySelector('.exp-role').value.trim(),
    org: row.querySelector('.exp-org').value.trim(),
    duration: row.querySelector('.exp-duration').value.trim(),
    desc: row.querySelector('.exp-desc').value.trim()
  })).filter(e => e.role || e.org || e.desc);
}

function escapeHtml(str) {
  const div = document.createElement('div');
  div.textContent = str;
  return div.innerHTML;
}

function renderResume() {
  const hasAnyContent = state.name || state.email || state.phone || state.summary ||
    state.skills.length || state.education.length || state.experience.length;

  if (!hasAnyContent) {
    emptyState.style.display = 'flex';
    resumeContent.classList.remove('visible');
    return;
  }
  emptyState.style.display = 'none';
  resumeContent.classList.add('visible');

  rName.textContent = state.name || 'Your Name';

  const contactParts = [state.email, state.phone, state.location].filter(Boolean);
  rContact.innerHTML = contactParts.map(p => `<span>${escapeHtml(p)}</span>`).join('');

  $('rSummarySection').style.display = state.summary ? 'block' : 'none';
  rSummary.textContent = state.summary;

  $('rSkillsSection').style.display = state.skills.length ? 'block' : 'none';
  rSkills.innerHTML = state.skills.map(s => `<span class="rtag">${escapeHtml(s)}</span>`).join('');

  $('rEduSection').style.display = state.education.length ? 'block' : 'none';
  rEdu.innerHTML = state.education.map(e => `
    <div class="r-entry">
      <div class="r-entry-top">
        <span class="r-entry-title">${escapeHtml(e.school || 'Institution')}</span>
        <span class="r-entry-date">${escapeHtml(e.year)}</span>
      </div>
      <div class="r-entry-sub">${escapeHtml(e.degree)}</div>
    </div>
  `).join('');

  $('rExpSection').style.display = state.experience.length ? 'block' : 'none';
  rExp.innerHTML = state.experience.map(e => `
    <div class="r-entry">
      <div class="r-entry-top">
        <span class="r-entry-title">${escapeHtml(e.role || 'Role')}</span>
        <span class="r-entry-date">${escapeHtml(e.duration)}</span>
      </div>
      <div class="r-entry-sub">${escapeHtml(e.org)}</div>
      <p class="r-entry-desc">${escapeHtml(e.desc)}</p>
    </div>
  `).join('');
}

function updateProgress() {
  const checks = [
    !!state.name,
    !!state.email,
    !!state.phone,
    !!state.summary,
    state.skills.length > 0,
    state.education.length > 0,
    state.experience.length > 0
  ];
  const done = checks.filter(Boolean).length;
  const pct = Math.round((done / checks.length) * 100);
  buildFill.style.width = pct + '%';
  buildPct.textContent = pct + '%';
}

function syncAndRender() {
  syncState();
  renderResume();
  updateProgress();
}

// ============================================================
// EVENT WIRING
// ============================================================
[nameInput, emailInput, phoneInput, locationInput, summaryInput].forEach(inp => {
  inp.addEventListener('input', syncAndRender);
});

$('addEdu').addEventListener('click', () => {
  addEducationRow();
  syncAndRender();
});

$('addExp').addEventListener('click', () => {
  addExperienceRow();
  syncAndRender();
});

$('clearForm').addEventListener('click', () => {
  if (!confirm('Clear the entire form? This cannot be undone.')) return;
  $('resumeForm').reset();
  state.skills = [];
  eduList.innerHTML = '';
  expList.innerHTML = '';
  eduCounter = 0;
  expCounter = 0;
  renderTags();
  syncAndRender();
});

$('printResume').addEventListener('click', () => {
  window.print();
});

// ============================================================
// INIT — seed one empty row each so the form feels alive
// ============================================================
addEducationRow();
addExperienceRow();
renderTags();
syncAndRender();