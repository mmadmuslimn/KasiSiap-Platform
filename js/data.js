/**
 * KasiSiap — Client-Side Data Store & Analytics Helper (HTML/CSS/JS)
 * Seeded with UiTM uFuture Session 20264I data for MUHAMMADIA BIN MUSLIMIN (2023674252).
 */

const DATA_VERSION = '20264I-v1';

const STORAGE_KEYS = {
  USERS: 'kasisiap_md_users',
  SESSION: 'kasisiap_md_session',
  STUDY_TASKS: 'kasisiap_md_study_tasks',
  ASSIGNMENTS: 'kasisiap_md_assignments',
  WIDGET_ORDER: 'kasisiap_md_widget_order',
  FLASH: 'kasisiap_md_flash',
  VERSION: 'kasisiap_md_data_version',
};

const DEFAULT_STUDY_TASKS = [
  // Week 11 (7–13 Dec 2026)
  {
    id: 'st-1',
    title: 'Confirm group members, topic & Case Study deadline with lecturer',
    course: 'IMR531',
    date: '2026-12-07',
    duration: '30 mins',
    completed: false,
  },
  {
    id: 'st-2',
    title: 'Review Weeks 1–10 lecture slides for Term Test (40%)',
    course: 'IMR531',
    date: '2026-12-08',
    duration: '2 hrs',
    completed: false,
  },
  {
    id: 'st-3',
    title: 'Post replies to 12 pending i-Discuss questions (Ch 1, 5, 6, 7)',
    course: 'IMS565',
    date: '2026-12-09',
    duration: '1.5 hrs',
    completed: false,
  },
  {
    id: 'st-4',
    title: 'Finalize ERD, migrations, GitHub repo & auth layout',
    course: 'IMS566',
    date: '2026-12-10',
    duration: '2 hrs',
    completed: false,
  },
  {
    id: 'st-5',
    title: 'Form group & plan 10-page WordPress Local Guide sitemap',
    course: 'IMS561',
    date: '2026-12-11',
    duration: '1 hr',
    completed: false,
  },
  // Week 12 (14–20 Dec 2026)
  {
    id: 'st-6',
    title: 'Intensive revision & sit for Term Test (40%)',
    course: 'IMR531',
    date: '2026-12-14',
    duration: '2 hrs',
    completed: false,
  },
  {
    id: 'st-7',
    title: 'Build core CRUD operations & server-side validation',
    course: 'IMS566',
    date: '2026-12-16',
    duration: '2 hrs',
    completed: false,
  },
  {
    id: 'st-8',
    title: 'Draft 70% of Final Group Project Report (Charter, WBS, Gantt)',
    course: 'IMS565',
    date: '2026-12-18',
    duration: '2 hrs',
    completed: false,
  },
  {
    id: 'st-9',
    title: 'Draft content & build first 5 WordPress Local Guide pages',
    course: 'IMS561',
    date: '2026-12-19',
    duration: '1.5 hrs',
    completed: false,
  },
  // Mid-Sem Break (21–27 Dec 2026)
  {
    id: 'st-10',
    title: 'Finalize Group Project Report (40%) & Presentation slides (10%)',
    course: 'IMS565',
    date: '2026-12-22',
    duration: '2 hrs',
    completed: false,
  },
  {
    id: 'st-11',
    title: 'Implement search/filter, PDF export & User Manual',
    course: 'IMS566',
    date: '2026-12-24',
    duration: '2 hrs',
    completed: false,
  },
  {
    id: 'st-12',
    title: 'Write assigned Case Study draft (~1,500 words)',
    course: 'IMR531',
    date: '2026-12-26',
    duration: '2 hrs',
    completed: false,
  },
  // Week 13–14 (28 Dec 2026 – 10 Jan 2027)
  {
    id: 'st-13',
    title: 'Merge Case Study, run Turnitin (<30%) & rehearse presentation',
    course: 'IMR531',
    date: '2027-01-02',
    duration: '1.5 hrs',
    completed: false,
  },
  {
    id: 'st-14',
    title: 'Practice PERT, Critical Path & EVM calculations for Final Test',
    course: 'IMS565',
    date: '2027-01-05',
    duration: '2 hrs',
    completed: false,
  },
  {
    id: 'st-15',
    title: 'End-to-end CRUD testing, clean README & presentation prep',
    course: 'IMS566',
    date: '2027-01-06',
    duration: '1.5 hrs',
    completed: false,
  },
  // Completed Milestones
  {
    id: 'st-16',
    title: 'Submitted Individual Proposal PDF & Wix Hobby Website',
    course: 'IMS561',
    date: '2026-12-05',
    duration: '2 hrs',
    completed: true,
  },
  {
    id: 'st-17',
    title: 'Completed 10 i-Discuss Topics (Ch 1.5, 2.1–2.2, 3.1–3.3, 4.1–4.3)',
    course: 'IMS565',
    date: '2026-11-02',
    duration: '1.5 hrs',
    completed: true,
  },
  {
    id: 'st-18',
    title: 'Completed 5/8 Weekend Seminar Sessions',
    course: 'IMS566',
    date: '2026-11-29',
    duration: '2 hrs',
    completed: true,
  },
];

const DEFAULT_ASSIGNMENTS = [
  {
    id: 'as-1',
    title: 'Register Group Members & Case Study Topic (Verify w/ Lecturer)',
    course: 'IMR531',
    dueDate: '2026-12-07',
    priority: 'High',
    status: 'Pending',
  },
  {
    id: 'as-2',
    title: 'Case Study (30% — verify Week 11 vs 8 Jan 2027)',
    course: 'IMR531',
    dueDate: '2026-12-13',
    priority: 'High',
    status: 'Pending',
  },
  {
    id: 'as-3',
    title: 'Term Test (40%)',
    course: 'IMR531',
    dueDate: '2026-12-14',
    priority: 'High',
    status: 'Pending',
  },
  {
    id: 'as-4',
    title: 'Complete 12 Unanswered i-Discuss Questions (Ch 1, 5, 6, 7)',
    course: 'IMS565',
    dueDate: '2026-12-13',
    priority: 'Medium',
    status: 'In Progress',
  },
  {
    id: 'as-5',
    title: 'Final Group Project Report (40%)',
    course: 'IMS565',
    dueDate: '2026-12-28',
    priority: 'High',
    status: 'Pending',
  },
  {
    id: 'as-6',
    title: 'Final Group Project Presentation (10%)',
    course: 'IMS565',
    dueDate: '2026-12-28',
    priority: 'High',
    status: 'Pending',
  },
  {
    id: 'as-7',
    title: 'Group Project Presentation (PHP 8.3+ CRUD Web App)',
    course: 'IMS566',
    dueDate: '2026-12-28',
    priority: 'High',
    status: 'In Progress',
  },
  {
    id: 'as-8',
    title: 'Group Project Full Submission (50% — CRUD App + Repo + Manual PDF)',
    course: 'IMS566',
    dueDate: '2027-01-04',
    priority: 'High',
    status: 'In Progress',
  },
  {
    id: 'as-9',
    title: 'Final Test (30%)',
    course: 'IMS565',
    dueDate: '2027-01-04',
    priority: 'High',
    status: 'Pending',
  },
  {
    id: 'as-10',
    title: 'Case Study Presentation (10%, 10–15 mins/group)',
    course: 'IMR531',
    dueDate: '2027-01-07',
    priority: 'Medium',
    status: 'Pending',
  },
  {
    id: 'as-11',
    title: 'Case Study Final Report (30%, 4,000–4,500 words, Turnitin <30%)',
    course: 'IMR531',
    dueDate: '2027-01-08',
    priority: 'High',
    status: 'Pending',
  },
  {
    id: 'as-12',
    title: 'Group Assignment: "A Local Guide" WordPress Site (30%, 10+ pages)',
    course: 'IMS561',
    dueDate: '2027-01-10',
    priority: 'Medium',
    status: 'Pending',
  },
  {
    id: 'as-13',
    title: 'Individual Assignment (Proposal PDF + Wix Website, 7+ pages)',
    course: 'IMS561',
    dueDate: '2026-12-06',
    priority: 'Low',
    status: 'Completed',
  },
  {
    id: 'as-14',
    title: 'Completed i-Discuss Topics (10/22 Topics Posted)',
    course: 'IMS565',
    dueDate: '2026-11-02',
    priority: 'Low',
    status: 'Completed',
  },
  {
    id: 'as-15',
    title: 'Individual Assignment / Essay (20% — Verify Recorded)',
    course: 'IMR531',
    dueDate: '2026-11-08',
    priority: 'Low',
    status: 'Completed',
  },
  {
    id: 'as-16',
    title: 'Individual Assignment (20% — Verify Recorded)',
    course: 'IMS565',
    dueDate: '2026-11-08',
    priority: 'Low',
    status: 'Completed',
  },
  {
    id: 'as-17',
    title: 'Individual Project Prototype on GitHub Pages (20%)',
    course: 'IMS566',
    dueDate: '2026-11-15',
    priority: 'Low',
    status: 'Completed',
  },
  {
    id: 'as-18',
    title: 'Final Assessment / Examination Period (30%–40%)',
    course: 'ALL',
    dueDate: '2027-01-18',
    priority: 'High',
    status: 'Pending',
  },
];

/**
 * Ensures localStorage updates cleanly when the seed dataset version changes.
 */
function ensureSeedVersion() {
  if (localStorage.getItem(STORAGE_KEYS.VERSION) !== DATA_VERSION) {
    localStorage.setItem(STORAGE_KEYS.STUDY_TASKS, JSON.stringify(DEFAULT_STUDY_TASKS));
    localStorage.setItem(STORAGE_KEYS.ASSIGNMENTS, JSON.stringify(DEFAULT_ASSIGNMENTS));
    localStorage.setItem(STORAGE_KEYS.VERSION, DATA_VERSION);
  }
}

function generateId(prefix) {
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
}

function getStudyTasks() {
  ensureSeedVersion();
  const raw = localStorage.getItem(STORAGE_KEYS.STUDY_TASKS);
  if (!raw) {
    localStorage.setItem(STORAGE_KEYS.STUDY_TASKS, JSON.stringify(DEFAULT_STUDY_TASKS));
    return [...DEFAULT_STUDY_TASKS];
  }
  try {
    return JSON.parse(raw);
  } catch {
    return [...DEFAULT_STUDY_TASKS];
  }
}

function saveStudyTasks(tasks) {
  localStorage.setItem(STORAGE_KEYS.STUDY_TASKS, JSON.stringify(tasks));
}

function getAssignments() {
  ensureSeedVersion();
  const raw = localStorage.getItem(STORAGE_KEYS.ASSIGNMENTS);
  if (!raw) {
    localStorage.setItem(STORAGE_KEYS.ASSIGNMENTS, JSON.stringify(DEFAULT_ASSIGNMENTS));
    return [...DEFAULT_ASSIGNMENTS];
  }
  try {
    return JSON.parse(raw);
  } catch {
    return [...DEFAULT_ASSIGNMENTS];
  }
}

function saveAssignments(assignments) {
  localStorage.setItem(STORAGE_KEYS.ASSIGNMENTS, JSON.stringify(assignments));
}

function extractCourses(items) {
  const set = new Set();
  items.forEach((item) => {
    const code = (item.course || '').trim();
    if (code) set.add(code);
  });
  return Array.from(set).sort();
}

function formatDate(dateStr) {
  if (!dateStr) return 'No date';
  const [y, m, d] = dateStr.split('-').map(Number);
  if (!y || !m || !d) return dateStr;
  return new Date(y, m - 1, d).toLocaleDateString('en-MY', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}

function escapeHtml(text) {
  const div = document.createElement('div');
  div.textContent = String(text ?? '');
  return div.innerHTML;
}

/**
 * Computes aggregated dashboard analytics asynchronously (clean API-style helper).
 */
async function fetchDashboardStats() {
  const studyTasks = getStudyTasks();
  const assignments = getAssignments();

  const statusCounts = { Completed: 0, 'In Progress': 0, Pending: 0 };
  assignments.forEach((a) => {
    if (statusCounts[a.status] !== undefined) {
      statusCounts[a.status]++;
    }
  });

  const coursesMap = {};
  studyTasks.forEach((t) => {
    const c = (t.course || 'General').trim();
    if (!coursesMap[c]) coursesMap[c] = { tasks: 0, assignments: 0 };
    coursesMap[c].tasks++;
  });
  assignments.forEach((a) => {
    const c = (a.course || 'General').trim();
    if (!coursesMap[c]) coursesMap[c] = { tasks: 0, assignments: 0 };
    coursesMap[c].assignments++;
  });

  const sortedCourses = Object.keys(coursesMap).sort();

  return {
    studyTasks,
    assignments,
    assignmentStatus: {
      labels: Object.keys(statusCounts),
      data: Object.values(statusCounts),
    },
    courseWorkload: {
      labels: sortedCourses,
      studyTasks: sortedCourses.map((c) => coursesMap[c].tasks),
      assignments: sortedCourses.map((c) => coursesMap[c].assignments),
    },
  };
}
