/**
 * KasiSiap — Shared MiniDash Layout & Toast Component
 * Injects the consistent responsive navbar, professional footer,
 * and dark MiniDash toast notifications across all authenticated pages.
 */

/**
 * Queues a flash toast message to be shown after page navigation.
 */
function setFlashToast(message, type = 'success') {
  sessionStorage.setItem(STORAGE_KEYS.FLASH, JSON.stringify({ message, type }));
}

/**
 * Displays a compact MiniDash toast notification immediately.
 */
function showToast(message, type = 'success') {
  let container = document.getElementById('md-toast-container');
  if (!container) {
    container = document.createElement('div');
    container.id = 'md-toast-container';
    container.className = 'toast-container position-fixed bottom-0 end-0 p-3';
    container.style.zIndex = '1080';
    document.body.appendChild(container);
  }

  const dotColors = {
    success: '#10B981',
    info: '#6366F1',
    warning: '#F59E0B',
    danger: '#EF4444',
  };
  const dotColor = dotColors[type] || dotColors.info;

  const toastEl = document.createElement('div');
  toastEl.className = 'toast md-toast align-items-center border-0';
  toastEl.setAttribute('role', 'status');
  toastEl.setAttribute('aria-live', 'polite');
  toastEl.setAttribute('aria-atomic', 'true');
  toastEl.innerHTML = `
    <div class="d-flex align-items-center px-3 py-2 gap-2">
      <span class="md-toast-dot" style="background-color: ${dotColor};"></span>
      <div class="toast-body p-0 flex-grow-1">${escapeHtml(message)}</div>
      <button type="button" class="btn-close btn-close-white ms-2" style="font-size: 10px;" data-bs-dismiss="toast" aria-label="Close"></button>
    </div>
  `;

  container.appendChild(toastEl);
  const toast = new bootstrap.Toast(toastEl, { delay: 2800 });
  toastEl.addEventListener('hidden.bs.toast', () => toastEl.remove());
  toast.show();
}

/**
 * Checks for any queued flash toast from a prior redirect and displays it.
 */
function consumeFlashToast() {
  const raw = sessionStorage.getItem(STORAGE_KEYS.FLASH);
  if (!raw) return;
  sessionStorage.removeItem(STORAGE_KEYS.FLASH);
  try {
    const { message, type } = JSON.parse(raw);
    if (message) showToast(message, type);
  } catch {
    // Ignore malformed flash payload
  }
}

/**
 * Renders the shared responsive MiniDash navbar and footer.
 * @param {'dashboard'|'study-plan'|'assignments'} activePage
 * @param {{ fullName: string, username: string }} session
 */
function renderAppShell(activePage, session) {
  const headerMount = document.getElementById('app-header');
  if (headerMount) {
    headerMount.innerHTML = `
      <nav class="navbar navbar-expand-md md-navbar sticky-top" aria-label="Main Navigation">
        <div class="md-container d-flex flex-wrap align-items-center justify-content-between">
          <a class="md-brand" href="dashboard.html">
            <img src="assets/logo.png" alt="KasiSiap Logo" class="md-brand-logo" />
            <span>KasiSiap</span>
          </a>

          <button
            class="navbar-toggler border-0 p-1"
            type="button"
            data-bs-toggle="collapse"
            data-bs-target="#mdNavbar"
            aria-controls="mdNavbar"
            aria-expanded="false"
            aria-label="Toggle navigation"
          >
            <span class="navbar-toggler-icon" style="width: 1.25em; height: 1.25em;"></span>
          </button>

          <div class="collapse navbar-collapse" id="mdNavbar">
            <ul class="navbar-nav me-auto ms-md-4 my-2 my-md-0 gap-1">
              <li class="nav-item">
                <a class="nav-link ${activePage === 'dashboard' ? 'active' : ''}" ${activePage === 'dashboard' ? 'aria-current="page"' : ''} href="dashboard.html">
                  <i class="bi bi-speedometer2 me-1"></i> Dashboard
                </a>
              </li>
              <li class="nav-item">
                <a class="nav-link ${activePage === 'study-plan' ? 'active' : ''}" ${activePage === 'study-plan' ? 'aria-current="page"' : ''} href="study-plan.html">
                  <i class="bi bi-check2-square me-1"></i> Study Plan
                </a>
              </li>
              <li class="nav-item">
                <a class="nav-link ${activePage === 'assignments' ? 'active' : ''}" ${activePage === 'assignments' ? 'aria-current="page"' : ''} href="assignments.html">
                  <i class="bi bi-clipboard-check me-1"></i> Assignments
                </a>
              </li>
            </ul>

            <div class="d-flex align-items-center justify-content-between gap-2 pt-2 pt-md-0 border-top border-md-0">
              <span class="md-caption d-inline-flex align-items-center gap-1">
                <i class="bi bi-person-circle" style="color: var(--md-primary);"></i>
                <strong style="color: var(--md-text);">${escapeHtml(session.fullName)}</strong>
              </span>
              <button type="button" id="logout-btn" class="btn-md-ghost btn-md-sm">
                <i class="bi bi-box-arrow-right"></i> Logout
              </button>
            </div>
          </div>
        </div>
      </nav>
    `;

    document.getElementById('logout-btn')?.addEventListener('click', () => {
      logout();
    });
  }

  const footerMount = document.getElementById('app-footer');
  if (footerMount) {
    footerMount.innerHTML = `
      <footer class="md-footer py-3 mt-4">
        <div class="md-container d-flex flex-column flex-sm-row justify-content-between align-items-sm-center gap-2">
          <div>
            <strong style="color: var(--md-text);">KasiSiap</strong> &middot; IMS566 Advanced Web Design Development &amp; Content Management
          </div>
          <div class="d-flex align-items-center gap-3">
            <a href="dashboard.html">Dashboard</a>
            <a href="study-plan.html">Study Plan</a>
            <a href="assignments.html">Assignments</a>
          </div>
        </div>
      </footer>
    `;
  }

  consumeFlashToast();
}
