/**
 * KasiSiap — MiniDash Study Plan Controller
 * Full CRUD (Add, Edit Modal, Toggle Complete, Delete) with
 * toggleable Filter Chips, Course dropdown, Search, and MiniDash Toasts.
 */

let studyTasks = [];
let statusFilter = 'all';
let courseFilter = 'all';
let searchQuery = '';
let editModal = null;

document.addEventListener('DOMContentLoaded', () => {
  if (!requireAuth('study-plan')) return;

  studyTasks = getStudyTasks();
  editModal = new bootstrap.Modal(document.getElementById('editTaskModal'));

  const dateInput = document.getElementById('task-date');
  if (dateInput && !dateInput.value) {
    dateInput.value = new Date().toISOString().split('T')[0];
  }

  // Add Task
  document.getElementById('study-form').addEventListener('submit', (e) => {
    e.preventDefault();
    const title = document.getElementById('task-title').value.trim();
    const course = document.getElementById('task-course').value.trim().toUpperCase();
    const date = dateInput.value;
    const duration = document.getElementById('task-duration').value;

    if (!title || !course) {
      showToast('Please enter both a task title and course code.', 'danger');
      return;
    }

    studyTasks.unshift({
      id: generateId('st'),
      title,
      course,
      date,
      duration,
      completed: false,
    });
    saveStudyTasks(studyTasks);
    e.target.reset();
    dateInput.value = new Date().toISOString().split('T')[0];
    populateCourseFilter();
    renderStudyTasks();
    showToast('Study task added.', 'success');
  });

  // Edit Task Submit
  document.getElementById('edit-task-form').addEventListener('submit', (e) => {
    e.preventDefault();
    const id = document.getElementById('edit-task-id').value;
    const title = document.getElementById('edit-task-title').value.trim();
    const course = document.getElementById('edit-task-course').value.trim().toUpperCase();
    const date = document.getElementById('edit-task-date').value;
    const duration = document.getElementById('edit-task-duration').value;

    if (!title || !course) {
      showToast('Title and course cannot be empty.', 'danger');
      return;
    }

    studyTasks = studyTasks.map((t) =>
      t.id === id ? { ...t, title, course, date, duration } : t
    );
    saveStudyTasks(studyTasks);
    editModal.hide();
    populateCourseFilter();
    renderStudyTasks();
    showToast('Study task updated.', 'success');
  });

  // Status Filter Chips
  document.querySelectorAll('.md-chip-filter').forEach((chip) => {
    chip.addEventListener('click', () => {
      statusFilter = chip.dataset.filter;
      document.querySelectorAll('.md-chip-filter').forEach((c) => c.classList.remove('is-active'));
      chip.classList.add('is-active');
      renderStudyTasks();
    });
  });

  // Course Dropdown
  document.getElementById('course-filter').addEventListener('change', (e) => {
    courseFilter = e.target.value;
    renderStudyTasks();
  });

  // Search Input
  document.getElementById('study-search').addEventListener('input', (e) => {
    searchQuery = e.target.value.trim().toLowerCase();
    renderStudyTasks();
  });

  // Reset Filters
  document.getElementById('reset-filters-btn').addEventListener('click', () => {
    statusFilter = 'all';
    courseFilter = 'all';
    searchQuery = '';
    document.getElementById('course-filter').value = 'all';
    document.getElementById('study-search').value = '';
    document.querySelectorAll('.md-chip-filter').forEach((c) => {
      c.classList.toggle('is-active', c.dataset.filter === 'all');
    });
    renderStudyTasks();
  });

  populateCourseFilter();
  renderStudyTasks();
});

function populateCourseFilter() {
  const select = document.getElementById('course-filter');
  const courses = extractCourses(studyTasks);
  const previous = courseFilter;

  select.innerHTML = '<option value="all">All Courses</option>';
  courses.forEach((code) => {
    const opt = document.createElement('option');
    opt.value = code;
    opt.textContent = code;
    select.appendChild(opt);
  });

  if (courses.includes(previous)) {
    select.value = previous;
  } else {
    courseFilter = 'all';
    select.value = 'all';
  }
}

function openEditTask(task) {
  document.getElementById('edit-task-id').value = task.id;
  document.getElementById('edit-task-title').value = task.title;
  document.getElementById('edit-task-course').value = task.course;
  document.getElementById('edit-task-date').value = task.date || '';
  document.getElementById('edit-task-duration').value = task.duration || '1 hr';
  editModal.show();
}

function toggleStudyTask(id) {
  let newState = false;
  studyTasks = studyTasks.map((t) => {
    if (t.id === id) {
      newState = !t.completed;
      return { ...t, completed: newState };
    }
    return t;
  });
  saveStudyTasks(studyTasks);
  renderStudyTasks();
  showToast(newState ? 'Marked study task complete.' : 'Marked study task pending.', 'info');
}

function deleteStudyTask(id) {
  if (!confirm('Delete this study task?')) return;
  studyTasks = studyTasks.filter((t) => t.id !== id);
  saveStudyTasks(studyTasks);
  populateCourseFilter();
  renderStudyTasks();
  showToast('Study task deleted.', 'warning');
}

function renderStudyTasks() {
  const listEl = document.getElementById('study-list');
  const emptyEl = document.getElementById('study-empty');
  const summaryEl = document.getElementById('study-summary');
  const resetBtn = document.getElementById('reset-filters-btn');

  const remaining = studyTasks.filter((t) => !t.completed).length;
  summaryEl.textContent = `${remaining} remaining of ${studyTasks.length}`;

  const isFiltered = statusFilter !== 'all' || courseFilter !== 'all' || searchQuery !== '';
  resetBtn.classList.toggle('d-none', !isFiltered);

  const filtered = studyTasks.filter((task) => {
    if (statusFilter === 'active' && task.completed) return false;
    if (statusFilter === 'completed' && !task.completed) return false;
    if (courseFilter !== 'all' && task.course !== courseFilter) return false;
    if (searchQuery) {
      const hay = `${task.title} ${task.course}`.toLowerCase();
      if (!hay.includes(searchQuery)) return false;
    }
    return true;
  });

  listEl.innerHTML = '';

  if (filtered.length === 0) {
    emptyEl.classList.remove('d-none');
    return;
  }

  emptyEl.classList.add('d-none');

  filtered.forEach((task) => {
    const row = document.createElement('div');
    row.className = `md-list-row ${task.completed ? 'is-completed' : ''}`;

    row.innerHTML = `
      <div class="d-flex align-items-center gap-2 min-w-0 flex-grow-1">
        <label class="md-checkbox-wrap">
          <input
            type="checkbox"
            class="md-checkbox"
            ${task.completed ? 'checked' : ''}
            aria-label="Mark ${escapeHtml(task.title)} as ${task.completed ? 'incomplete' : 'complete'}"
          />
        </label>
        <div class="min-w-0">
          <div class="md-row-title fw-medium text-truncate">${escapeHtml(task.title)}</div>
          <div class="d-flex flex-wrap align-items-center gap-2 md-caption">
            <span class="md-chip-status md-chip-primary md-mono" style="font-size: 10px;">${escapeHtml(task.course)}</span>
            <span>${formatDate(task.date)}</span>
            <span>&middot; ${escapeHtml(task.duration)}</span>
          </div>
        </div>
      </div>

      <div class="d-flex align-items-center gap-1 flex-shrink-0">
        <button type="button" class="btn-md-ghost btn-md-sm edit-btn" title="Edit task" aria-label="Edit ${escapeHtml(task.title)}">
          <i class="bi bi-pencil"></i>
        </button>
        <button type="button" class="btn-md-danger-ghost delete-btn" title="Delete task" aria-label="Delete ${escapeHtml(task.title)}">
          <i class="bi bi-trash"></i>
        </button>
      </div>
    `;

    row.querySelector('.md-checkbox').addEventListener('change', () => toggleStudyTask(task.id));
    row.querySelector('.edit-btn').addEventListener('click', () => openEditTask(task));
    row.querySelector('.delete-btn').addEventListener('click', () => deleteStudyTask(task.id));

    listEl.appendChild(row);
  });
}
