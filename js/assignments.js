/**
 * KasiSiap — MiniDash Assignment Tracker Controller
 * Full CRUD (Add, Edit Modal, Inline Status Update, Delete) with
 * Status + Priority + Course filters, Search, and MiniDash Toasts.
 */

let assignments = [];
let statusFilter = 'all';
let priorityFilter = 'all';
let courseFilter = 'all';
let searchTerm = '';
let editModal = null;

document.addEventListener('DOMContentLoaded', () => {
  if (!requireAuth('assignments')) return;

  assignments = getAssignments();
  editModal = new bootstrap.Modal(document.getElementById('editAssignmentModal'));

  const dueInput = document.getElementById('as-due');
  const setDefaultDueDate = () => {
    const nextWeek = new Date();
    nextWeek.setDate(nextWeek.getDate() + 7);
    dueInput.value = nextWeek.toISOString().split('T')[0];
  };
  setDefaultDueDate();

  // Add Assignment
  document.getElementById('assignment-form').addEventListener('submit', (e) => {
    e.preventDefault();
    const title = document.getElementById('as-title').value.trim();
    const course = document.getElementById('as-course').value.trim().toUpperCase();
    const dueDate = dueInput.value;
    const priority = document.getElementById('as-priority').value;

    if (!title || !course) {
      showToast('Please enter both an assignment title and course code.', 'danger');
      return;
    }

    assignments.unshift({
      id: generateId('as'),
      title,
      course,
      dueDate,
      priority,
      status: 'Pending',
    });
    saveAssignments(assignments);
    e.target.reset();
    setDefaultDueDate();
    populateCourseFilter();
    renderAssignments();
    showToast('Assignment added.', 'success');
  });

  // Edit Assignment Submit
  document.getElementById('edit-assignment-form').addEventListener('submit', (e) => {
    e.preventDefault();
    const id = document.getElementById('edit-as-id').value;
    const title = document.getElementById('edit-as-title').value.trim();
    const course = document.getElementById('edit-as-course').value.trim().toUpperCase();
    const dueDate = document.getElementById('edit-as-due').value;
    const priority = document.getElementById('edit-as-priority').value;
    const status = document.getElementById('edit-as-status').value;

    if (!title || !course) {
      showToast('Title and course cannot be empty.', 'danger');
      return;
    }

    assignments = assignments.map((item) =>
      item.id === id ? { ...item, title, course, dueDate, priority, status } : item
    );
    saveAssignments(assignments);
    editModal.hide();
    populateCourseFilter();
    renderAssignments();
    showToast('Assignment updated.', 'success');
  });

  // Filters & Search
  document.getElementById('filter-status').addEventListener('change', (e) => {
    statusFilter = e.target.value;
    renderAssignments();
  });

  document.getElementById('filter-priority').addEventListener('change', (e) => {
    priorityFilter = e.target.value;
    renderAssignments();
  });

  document.getElementById('filter-course').addEventListener('change', (e) => {
    courseFilter = e.target.value;
    renderAssignments();
  });

  document.getElementById('assignment-search').addEventListener('input', (e) => {
    searchTerm = e.target.value.trim().toLowerCase();
    renderAssignments();
  });

  document.getElementById('reset-as-filters-btn').addEventListener('click', () => {
    statusFilter = 'all';
    priorityFilter = 'all';
    courseFilter = 'all';
    searchTerm = '';
    document.getElementById('filter-status').value = 'all';
    document.getElementById('filter-priority').value = 'all';
    document.getElementById('filter-course').value = 'all';
    document.getElementById('assignment-search').value = '';
    renderAssignments();
  });

  populateCourseFilter();
  renderAssignments();
});

function populateCourseFilter() {
  const select = document.getElementById('filter-course');
  const courses = extractCourses(assignments);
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

function openEditAssignment(item) {
  document.getElementById('edit-as-id').value = item.id;
  document.getElementById('edit-as-title').value = item.title;
  document.getElementById('edit-as-course').value = item.course;
  document.getElementById('edit-as-due').value = item.dueDate || '';
  document.getElementById('edit-as-priority').value = item.priority || 'Medium';
  document.getElementById('edit-as-status').value = item.status || 'Pending';
  editModal.show();
}

function updateAssignmentStatus(id, newStatus) {
  assignments = assignments.map((a) => (a.id === id ? { ...a, status: newStatus } : a));
  saveAssignments(assignments);
  renderAssignments();
  showToast(`Status updated to ${newStatus}.`, 'info');
}

function deleteAssignment(id) {
  if (!confirm('Delete this assignment?')) return;
  assignments = assignments.filter((a) => a.id !== id);
  saveAssignments(assignments);
  populateCourseFilter();
  renderAssignments();
  showToast('Assignment deleted.', 'warning');
}

function getPriorityChip(priority) {
  if (priority === 'High') return 'md-chip-error';
  if (priority === 'Medium') return 'md-chip-warning';
  return 'md-chip-neutral';
}

function renderAssignments() {
  const tbody = document.getElementById('assignments-tbody');
  const emptyEl = document.getElementById('assignments-empty');
  const summaryEl = document.getElementById('assignment-summary');
  const resetBtn = document.getElementById('reset-as-filters-btn');

  const activeCount = assignments.filter((a) => a.status !== 'Completed').length;
  summaryEl.textContent = `${activeCount} active of ${assignments.length}`;

  const isFiltered =
    statusFilter !== 'all' ||
    priorityFilter !== 'all' ||
    courseFilter !== 'all' ||
    searchTerm !== '';
  resetBtn.classList.toggle('d-none', !isFiltered);

  const filtered = assignments
    .filter((item) => {
      if (statusFilter !== 'all' && item.status !== statusFilter) return false;
      if (priorityFilter !== 'all' && item.priority !== priorityFilter) return false;
      if (courseFilter !== 'all' && item.course !== courseFilter) return false;
      if (searchTerm) {
        const hay = `${item.title} ${item.course}`.toLowerCase();
        if (!hay.includes(searchTerm)) return false;
      }
      return true;
    })
    .sort((a, b) => (a.dueDate || '').localeCompare(b.dueDate || ''));

  tbody.innerHTML = '';

  if (filtered.length === 0) {
    emptyEl.classList.remove('d-none');
    return;
  }

  emptyEl.classList.add('d-none');

  filtered.forEach((item) => {
    const tr = document.createElement('tr');
    const isCompleted = item.status === 'Completed';

    tr.innerHTML = `
      <td>
        <span class="fw-medium ${isCompleted ? 'text-decoration-line-through' : ''}" style="${isCompleted ? 'color: var(--md-text-tertiary);' : ''}">
          ${escapeHtml(item.title)}
        </span>
      </td>
      <td>
        <span class="md-chip-status md-chip-primary md-mono" style="font-size: 10px;">${escapeHtml(item.course)}</span>
      </td>
      <td class="md-caption text-nowrap">${formatDate(item.dueDate)}</td>
      <td>
        <span class="md-chip-status ${getPriorityChip(item.priority)}">${escapeHtml(item.priority)}</span>
      </td>
      <td>
        <select class="md-select status-select" style="height: 28px; padding: 2px 6px; font-size: 12px; min-width: 112px;" aria-label="Update status for ${escapeHtml(item.title)}">
          <option value="Pending" ${item.status === 'Pending' ? 'selected' : ''}>Pending</option>
          <option value="In Progress" ${item.status === 'In Progress' ? 'selected' : ''}>In Progress</option>
          <option value="Completed" ${item.status === 'Completed' ? 'selected' : ''}>Completed</option>
        </select>
      </td>
      <td class="text-end text-nowrap">
        <button type="button" class="btn-md-ghost btn-md-sm edit-btn" title="Edit assignment" aria-label="Edit ${escapeHtml(item.title)}">
          <i class="bi bi-pencil"></i>
        </button>
        <button type="button" class="btn-md-danger-ghost delete-btn" title="Delete assignment" aria-label="Delete ${escapeHtml(item.title)}">
          <i class="bi bi-trash"></i>
        </button>
      </td>
    `;

    tr.querySelector('.status-select').addEventListener('change', (e) => {
      updateAssignmentStatus(item.id, e.target.value);
    });
    tr.querySelector('.edit-btn').addEventListener('click', () => openEditAssignment(item));
    tr.querySelector('.delete-btn').addEventListener('click', () => deleteAssignment(item.id));

    tbody.appendChild(tr);
  });
}
