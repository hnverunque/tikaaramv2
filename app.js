/* =============================================
   TIKAARAM — CORE APPLICATION LOGIC
   v2.0 — Rebuilt for Learning Center System
============================================= */

// ──────────────────────────────────────────
// STORAGE KEYS
// ──────────────────────────────────────────
const KEYS = {
  STUDENTS:  'tkr_students',
  SESSIONS:  'tkr_sessions',
  SETTINGS:  'tkr_settings',
};

// ──────────────────────────────────────────
// STORAGE HELPERS
// ──────────────────────────────────────────
function getData(key) {
  try { return JSON.parse(localStorage.getItem(key)) || []; }
  catch { return []; }
}

function setData(key, value) {
  localStorage.setItem(key, JSON.stringify(value));
}

function getObj(key, fallback = {}) {
  try { return JSON.parse(localStorage.getItem(key)) || fallback; }
  catch { return fallback; }
}

// ──────────────────────────────────────────
// STUDENTS CRUD
// ──────────────────────────────────────────
function getAllStudents() {
  return getData(KEYS.STUDENTS);
}

function getStudentById(id) {
  return getAllStudents().find(s => String(s.id) === String(id)) || null;
}

function saveStudent(data) {
  const students = getAllStudents();
  const student = {
    id: data.id || Date.now(),
    name: data.name || 'Unknown',
    grade: data.grade || '',
    section: data.section || '',
    parentCode: data.parentCode || String(Date.now()).slice(-4),
    createdAt: data.createdAt || new Date().toISOString(),
    sessions: data.sessions || [],
  };
  const idx = students.findIndex(s => String(s.id) === String(student.id));
  if (idx >= 0) students[idx] = student;
  else students.push(student);
  setData(KEYS.STUDENTS, students);
  return student;
}

function deleteStudent(id) {
  const students = getAllStudents().filter(s => String(s.id) !== String(id));
  setData(KEYS.STUDENTS, students);
}

function addSessionToStudent(studentId, session) {
  const students = getAllStudents();
  const idx = students.findIndex(s => String(s.id) === String(studentId));
  if (idx < 0) return;
  if (!students[idx].sessions) students[idx].sessions = [];
  students[idx].sessions.push({
    id: Date.now(),
    subject: session.subject,
    score: session.score,
    total: session.total,
    answers: session.answers,
    key: session.key,
    date: new Date().toISOString(),
  });
  setData(KEYS.STUDENTS, students);
}

// ──────────────────────────────────────────
// SCORE CALCULATIONS
// ──────────────────────────────────────────
function calcAvg(sessions) {
  if (!sessions || sessions.length === 0) return 0;
  const sum = sessions.reduce((a, s) => a + ((s.score / s.total) * 100), 0);
  return +(sum / sessions.length).toFixed(1);
}

function getGrade(pct) {
  if (pct >= 90) return { label: 'Outstanding',  badge: 'badge-green' };
  if (pct >= 75) return { label: 'Proficient',   badge: 'badge-blue'  };
  if (pct >= 60) return { label: 'Approaching',  badge: 'badge-amber' };
  return          { label: 'Needs Support', badge: 'badge-red'   };
}

function getScoreClass(pct) {
  if (pct >= 75) return '';       // green (default)
  if (pct >= 50) return 'medium'; // amber
  return 'low';                   // red
}

// ──────────────────────────────────────────
// GLOBAL STATS
// ──────────────────────────────────────────
function getStats() {
  const students = getAllStudents();
  let totalSessions = 0;
  let totalPct = 0;
  let validCount = 0;

  students.forEach(s => {
    if (s.sessions && s.sessions.length > 0) {
      totalSessions += s.sessions.length;
      totalPct += calcAvg(s.sessions);
      validCount++;
    }
  });

  const mathStudents = students.filter(s =>
    s.sessions && s.sessions.some(x => x.subject === 'Math')
  ).length;

  const litStudents = students.filter(s =>
    s.sessions && s.sessions.some(x => x.subject === 'Literacy')
  ).length;

  return {
    total: students.length,
    sessions: totalSessions,
    avg: validCount ? +(totalPct / validCount).toFixed(1) : 0,
    math: mathStudents,
    literacy: litStudents,
  };
}

// ──────────────────────────────────────────
// SETTINGS
// ──────────────────────────────────────────
function getSettings() {
  return getObj(KEYS.SETTINGS, {
    centerName: 'Tikaaram Learning Center',
    adminName: 'Administrator',
    defaultAnswerKey: 'B,D,A,C,B',
    questionsPerSheet: 5,
  });
}

function saveSettings(data) {
  setData(KEYS.SETTINGS, data);
}

// ──────────────────────────────────────────
// TOAST NOTIFICATIONS
// ──────────────────────────────────────────
function toast(message, type = 'success', duration = 3000) {
  let container = document.getElementById('toastContainer');
  if (!container) {
    container = document.createElement('div');
    container.id = 'toastContainer';
    container.className = 'toast-container';
    document.body.appendChild(container);
  }

  const icons = { success: '✅', error: '❌', info: 'ℹ️' };
  const el = document.createElement('div');
  el.className = `toast ${type}`;
  el.innerHTML = `<span>${icons[type] || '✅'}</span><span>${message}</span>`;
  container.appendChild(el);

  setTimeout(() => {
    el.style.opacity = '0';
    el.style.transition = 'opacity .3s';
    setTimeout(() => el.remove(), 300);
  }, duration);
}

// ──────────────────────────────────────────
// TOPBAR CLOCK
// ──────────────────────────────────────────
function startClock(elId) {
  const el = document.getElementById(elId);
  if (!el) return;
  const update = () => {
    el.textContent = new Date().toLocaleString('en-PH', {
      weekday: 'short', month: 'short', day: 'numeric',
      hour: '2-digit', minute: '2-digit',
    });
  };
  update();
  setInterval(update, 60000);
}

// ──────────────────────────────────────────
// SIDEBAR TOGGLE (mobile)
// ──────────────────────────────────────────
function initSidebar() {
  const btn     = document.getElementById('hamburger');
  const sidebar = document.getElementById('sidebar');
  const overlay = document.getElementById('sidebarOverlay');

  if (!btn || !sidebar) return;

  btn.addEventListener('click', () => {
    sidebar.classList.toggle('open');
    overlay.classList.toggle('open');
  });

  if (overlay) {
    overlay.addEventListener('click', () => {
      sidebar.classList.remove('open');
      overlay.classList.remove('open');
    });
  }
}

// ──────────────────────────────────────────
// MODAL HELPERS
// ──────────────────────────────────────────
function openModal(id)  { document.getElementById(id).classList.add('open'); }
function closeModal(id) { document.getElementById(id).classList.remove('open'); }

// ──────────────────────────────────────────
// RESET ALL
// ──────────────────────────────────────────
function resetAll() {
  if (confirm('⚠️ Reset ALL data? This cannot be undone.')) {
    localStorage.clear();
    toast('All data has been reset.', 'info');
    setTimeout(() => location.reload(), 1200);
  }
}

// ──────────────────────────────────────────
// FORMAT DATE
// ──────────────────────────────────────────
function fmtDate(iso) {
  if (!iso) return '—';
  return new Date(iso).toLocaleString('en-PH', {
    month: 'short', day: 'numeric', year: 'numeric',
    hour: '2-digit', minute: '2-digit',
  });
}

// ──────────────────────────────────────────
// INIT (call on every admin page)
// ──────────────────────────────────────────
document.addEventListener('DOMContentLoaded', () => {
  initSidebar();
  startClock('topbarClock');
});
