/**
 * KasiSiap — MiniDash Dashboard Controller
 * Renders 2-column draggable KPI widgets with tap-to-expand details,
 * indigo-teal-amber Chart.js charts, and compact upcoming lists.
 */

const DEFAULT_WIDGET_ORDER = ['study-tasks', 'completion-rate', 'active-assignments', 'high-priority'];
let currentStats = null;
let draggedId = null;

document.addEventListener('DOMContentLoaded', async () => {
  const session = requireAuth('dashboard');
  if (!session) return;

  const greetingEl = document.getElementById('greeting-name');
  if (greetingEl) {
    greetingEl.textContent = session.fullName.split(' ')[0];
  }

  currentStats = await fetchDashboardStats();
  renderKpiWidgets(currentStats);
  renderCharts(currentStats);
  renderUpcomingAssignments(currentStats.assignments);
  renderPendingStudyTasks(currentStats.studyTasks);

  document.getElementById('reset-widgets-btn')?.addEventListener('click', () => {
    localStorage.removeItem(STORAGE_KEYS.WIDGET_ORDER);
    renderKpiWidgets(currentStats);
    showToast('Widget order reset to default.', 'info');
  });
});

function getWidgetOrder() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEYS.WIDGET_ORDER) || 'null');
    if (Array.isArray(saved) && saved.length === DEFAULT_WIDGET_ORDER.length) {
      return saved;
    }
  } catch {
    // fallback to default
  }
  return [...DEFAULT_WIDGET_ORDER];
}

function buildWidgetDefinitions(stats) {
  const { studyTasks, assignments } = stats;
  const completedTasks = studyTasks.filter((t) => t.completed).length;
  const pendingTasks = studyTasks.length - completedTasks;

  const completedAs = assignments.filter((a) => a.status === 'Completed').length;
  const activeAs = assignments.length - completedAs;
  const highPriorityDue = assignments.filter(
    (a) => a.priority === 'High' && a.status !== 'Completed'
  );

  const totalItems = studyTasks.length + assignments.length;
  const totalDone = completedTasks + completedAs;
  const rate = totalItems > 0 ? Math.round((totalDone / totalItems) * 100) : 0;

  return {
    'study-tasks': {
      id: 'study-tasks',
      label: 'Study Tasks',
      value: `${studyTasks.length}`,
      accent: 'md-kpi-accent-primary',
      chipClass: 'md-chip-primary',
      chipText: `${completedTasks} done`,
      link: 'study-plan.html',
      details: [
        ['Total study tasks', studyTasks.length],
        ['Completed', completedTasks],
        ['Remaining', pendingTasks],
      ],
    },
    'completion-rate': {
      id: 'completion-rate',
      label: 'Progress',
      value: `${rate}%`,
      accent: 'md-kpi-accent-secondary',
      chipClass: rate >= 50 ? 'md-chip-success' : 'md-chip-teal',
      chipText: rate >= 50 ? '▲ On track' : '● Building',
      link: 'study-plan.html',
      details: [
        ['Completed items', `${totalDone} / ${totalItems}`],
        ['Study tasks done', `${completedTasks} / ${studyTasks.length}`],
        ['Assignments done', `${completedAs} / ${assignments.length}`],
      ],
    },
    'active-assignments': {
      id: 'active-assignments',
      label: 'Active Due',
      value: `${activeAs}`,
      accent: 'md-kpi-accent-tertiary',
      chipClass: activeAs > 0 ? 'md-chip-warning' : 'md-chip-success',
      chipText: activeAs > 0 ? `${assignments.length} tracked` : '▲ All clear',
      link: 'assignments.html',
      details: [
        ['Total tracked', assignments.length],
        ['In Progress', assignments.filter((a) => a.status === 'In Progress').length],
        ['Pending', assignments.filter((a) => a.status === 'Pending').length],
        ['Completed', completedAs],
      ],
    },
    'high-priority': {
      id: 'high-priority',
      label: 'High Priority',
      value: `${highPriorityDue.length}`,
      accent: highPriorityDue.length > 0 ? 'md-kpi-accent-error' : 'md-kpi-accent-secondary',
      chipClass: highPriorityDue.length > 0 ? 'md-chip-error' : 'md-chip-success',
      chipText: highPriorityDue.length > 0 ? '▼ Attention' : '▲ None urgent',
      link: 'assignments.html',
      details: [
        ['Urgent incomplete', highPriorityDue.length],
        ['Next urgent', highPriorityDue[0]?.title || 'None'],
      ],
    },
  };
}

function renderKpiWidgets(stats) {
  const grid = document.getElementById('kpi-widget-grid');
  const resetBtn = document.getElementById('reset-widgets-btn');
  if (!grid) return;

  const order = getWidgetOrder();
  const isCustom = JSON.stringify(order) !== JSON.stringify(DEFAULT_WIDGET_ORDER);
  resetBtn?.classList.toggle('d-none', !isCustom);

  const defs = buildWidgetDefinitions(stats);
  grid.innerHTML = '';

  order.forEach((id) => {
    const w = defs[id];
    if (!w) return;

    const card = document.createElement('article');
    card.className = `md-card md-kpi-widget ${w.accent}`;
    card.draggable = true;
    card.dataset.widgetId = w.id;
    card.setAttribute('tabindex', '0');
    card.setAttribute('role', 'button');
    card.setAttribute('aria-label', `${w.label}: ${w.value}. Click for details.`);

    card.innerHTML = `
      <div class="d-flex justify-content-between align-items-start mb-1">
        <span class="md-kpi-value">${escapeHtml(w.value)}</span>
        <span class="md-drag-handle" title="Drag to reorder" aria-hidden="true">
          <i class="bi bi-grip-vertical"></i>
        </span>
      </div>
      <div class="md-caption mb-2">${escapeHtml(w.label)}</div>
      <span class="md-chip-status ${w.chipClass}">${escapeHtml(w.chipText)}</span>
    `;

    // Tap / Enter to open Expanded Widget Detail Modal
    card.addEventListener('click', () => openWidgetDetail(w));
    card.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        openWidgetDetail(w);
      }
    });

    // Drag-and-Drop Reordering
    card.addEventListener('dragstart', () => {
      draggedId = w.id;
      card.classList.add('is-dragging');
    });
    card.addEventListener('dragend', () => {
      card.classList.remove('is-dragging');
      grid.querySelectorAll('.drag-over').forEach((el) => el.classList.remove('drag-over'));
    });
    card.addEventListener('dragover', (e) => {
      e.preventDefault();
      if (draggedId && draggedId !== w.id) {
        card.classList.add('drag-over');
      }
    });
    card.addEventListener('dragleave', () => {
      card.classList.remove('drag-over');
    });
    card.addEventListener('drop', (e) => {
      e.preventDefault();
      card.classList.remove('drag-over');
      if (!draggedId || draggedId === w.id) return;

      const nextOrder = getWidgetOrder();
      const fromIdx = nextOrder.indexOf(draggedId);
      const toIdx = nextOrder.indexOf(w.id);
      if (fromIdx === -1 || toIdx === -1) return;

      nextOrder.splice(fromIdx, 1);
      nextOrder.splice(toIdx, 0, draggedId);
      localStorage.setItem(STORAGE_KEYS.WIDGET_ORDER, JSON.stringify(nextOrder));
      renderKpiWidgets(currentStats);
      showToast('Dashboard widget order updated.', 'info');
    });

    grid.appendChild(card);
  });
}

function openWidgetDetail(widget) {
  document.getElementById('widgetDetailTitle').textContent = widget.label;
  document.getElementById('widgetDetailLink').href = widget.link;

  const rowsHtml = widget.details
    .map(
      ([k, v]) => `
        <div class="d-flex justify-content-between align-items-center py-2 border-bottom">
          <span class="md-body-sm" style="color: var(--md-text-secondary);">${escapeHtml(k)}</span>
          <strong class="md-mono">${escapeHtml(v)}</strong>
        </div>
      `
    )
    .join('');

  document.getElementById('widgetDetailBody').innerHTML = `
    <div class="d-flex align-items-baseline justify-content-between mb-3">
      <span class="md-display">${escapeHtml(widget.value)}</span>
      <span class="md-chip-status ${widget.chipClass}">${escapeHtml(widget.chipText)}</span>
    </div>
    <div>${rowsHtml}</div>
  `;

  new bootstrap.Modal(document.getElementById('widgetDetailModal')).show();
}

function renderCharts(stats) {
  // 1. Workload by Course Bar Chart (Indigo + Teal)
  new Chart(document.getElementById('courseWorkloadChart'), {
    type: 'bar',
    data: {
      labels: stats.courseWorkload.labels,
      datasets: [
        {
          label: 'Study Tasks',
          data: stats.courseWorkload.studyTasks,
          backgroundColor: '#6366F1',
          borderRadius: 4,
          barPercentage: 0.7,
        },
        {
          label: 'Assignments',
          data: stats.courseWorkload.assignments,
          backgroundColor: '#14B8A6',
          borderRadius: 4,
          barPercentage: 0.7,
        },
      ],
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      scales: {
        y: {
          beginAtZero: true,
          ticks: { stepSize: 1, precision: 0, font: { family: 'IBM Plex Mono', size: 11 } },
          grid: { color: '#F3F4F6' },
        },
        x: {
          ticks: { font: { family: 'IBM Plex Mono', size: 11 } },
          grid: { display: false },
        },
      },
      plugins: {
        legend: {
          position: 'bottom',
          labels: { padding: 12, usePointStyle: true, pointStyle: 'circle', font: { family: 'DM Sans', size: 11 } },
        },
        tooltip: {
          backgroundColor: '#111827',
          cornerRadius: 8,
          padding: 8,
          titleFont: { family: 'Inter', size: 12 },
          bodyFont: { family: 'DM Sans', size: 11 },
        },
      },
    },
  });

  // 2. Assignment Status Doughnut Chart (Teal + Indigo + Amber)
  new Chart(document.getElementById('assignmentStatusChart'), {
    type: 'doughnut',
    data: {
      labels: stats.assignmentStatus.labels,
      datasets: [
        {
          data: stats.assignmentStatus.data,
          backgroundColor: ['#14B8A6', '#6366F1', '#F59E0B'],
          borderWidth: 2,
          borderColor: '#FFFFFF',
          hoverOffset: 4,
        },
      ],
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      cutout: '66%',
      plugins: {
        legend: {
          position: 'bottom',
          labels: { padding: 12, usePointStyle: true, pointStyle: 'circle', font: { family: 'DM Sans', size: 11 } },
        },
        tooltip: {
          backgroundColor: '#111827',
          cornerRadius: 8,
          padding: 8,
          bodyFont: { family: 'DM Sans', size: 11 },
        },
      },
    },
  });
}

function renderUpcomingAssignments(assignments) {
  const container = document.getElementById('upcoming-assignments-list');
  if (!container) return;

  const upcoming = assignments
    .filter((a) => a.status !== 'Completed')
    .sort((a, b) => (a.dueDate || '').localeCompare(b.dueDate || ''))
    .slice(0, 4);

  if (upcoming.length === 0) {
    container.innerHTML = '<div class="p-3 md-caption text-center">All assignments completed!</div>';
    return;
  }

  container.innerHTML = upcoming
    .map((item) => {
      const chip =
        item.priority === 'High'
          ? 'md-chip-error'
          : item.priority === 'Medium'
            ? 'md-chip-warning'
            : 'md-chip-neutral';
      return `
        <div class="md-list-row">
          <div class="min-w-0">
            <div class="fw-medium text-truncate">${escapeHtml(item.title)}</div>
            <div class="md-caption">
              <span class="md-mono">${escapeHtml(item.course)}</span> &middot; Due ${formatDate(item.dueDate)}
            </div>
          </div>
          <span class="md-chip-status ${chip}">${escapeHtml(item.priority)}</span>
        </div>
      `;
    })
    .join('');
}

function renderPendingStudyTasks(studyTasks) {
  const container = document.getElementById('pending-tasks-list');
  if (!container) return;

  const pending = studyTasks.filter((t) => !t.completed).slice(0, 4);

  if (pending.length === 0) {
    container.innerHTML = '<div class="p-3 md-caption text-center">No pending study tasks.</div>';
    return;
  }

  container.innerHTML = pending
    .map(
      (task) => `
        <div class="md-list-row">
          <div class="min-w-0">
            <div class="fw-medium text-truncate">${escapeHtml(task.title)}</div>
            <div class="md-caption">
              <span class="md-mono">${escapeHtml(task.course)}</span> &middot; ${formatDate(task.date)}
            </div>
          </div>
          <span class="md-chip-status md-chip-primary">${escapeHtml(task.duration || '1 hr')}</span>
        </div>
      `
    )
    .join('');
}
