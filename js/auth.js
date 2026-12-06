/**
 * KasiSiap — Client-Side Authentication & Session Guard
 * Hardcoded demo student credentials: 2023674252 / 2023674252
 * Supports local account registration in localStorage.
 */

const DEMO_USER = {
  username: '2023674252',
  password: '2023674252',
  fullName: 'Muhammadia Bin Muslimin',
};

function getUsers() {
  let users = [];
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.USERS);
    users = raw ? JSON.parse(raw) : [];
  } catch {
    users = [];
  }
  const demoIndex = users.findIndex(
    (u) =>
      u.username.toLowerCase() === DEMO_USER.username ||
      u.username.toLowerCase() === 'student'
  );
  if (demoIndex === -1) {
    users.unshift(DEMO_USER);
    localStorage.setItem(STORAGE_KEYS.USERS, JSON.stringify(users));
  } else if (
    users[demoIndex].username !== DEMO_USER.username ||
    users[demoIndex].password !== DEMO_USER.password ||
    users[demoIndex].fullName !== DEMO_USER.fullName
  ) {
    users[demoIndex] = { ...users[demoIndex], ...DEMO_USER };
    localStorage.setItem(STORAGE_KEYS.USERS, JSON.stringify(users));
  }
  return users;
}

function getSession() {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.SESSION);
    if (!raw) return null;
    const session = JSON.parse(raw);
    if (
      session &&
      (session.username?.toLowerCase() === DEMO_USER.username ||
        session.username?.toLowerCase() === '2023674252') &&
      (session.username !== DEMO_USER.username ||
        session.fullName !== DEMO_USER.fullName)
    ) {
      session.username = DEMO_USER.username;
      session.fullName = DEMO_USER.fullName;
      localStorage.setItem(STORAGE_KEYS.SESSION, JSON.stringify(session));
    }
    return session;
  } catch {
    return null;
  }
}

function setSession(user) {
  localStorage.setItem(
    STORAGE_KEYS.SESSION,
    JSON.stringify({
      username: user.username,
      fullName: user.fullName || user.username,
      loggedInAt: new Date().toISOString(),
    })
  );
}

function logout() {
  localStorage.removeItem(STORAGE_KEYS.SESSION);
  window.location.href = 'index.html';
}

function requireAuth(activePage) {
  const session = getSession();
  if (!session) {
    window.location.href = 'index.html';
    return null;
  }
  renderAppShell(activePage, session);
  return session;
}

function showInlineAlert(elId, message, type = 'error') {
  const el = document.getElementById(elId);
  if (!el) return;
  if (!message) {
    el.classList.add('d-none');
    el.textContent = '';
    return;
  }
  const isSuccess = type === 'success';
  el.className = 'mb-3 px-3 py-2 rounded-2 md-body-sm';
  el.style.backgroundColor = isSuccess ? 'var(--md-success-soft)' : 'var(--md-error-soft)';
  el.style.color = isSuccess ? '#047857' : '#B91C1C';
  el.textContent = message;
}

function initAuthPage() {
  const loginForm = document.getElementById('login-form');
  const registerForm = document.getElementById('register-form');
  if (!loginForm || !registerForm) return;

  if (getSession()) {
    window.location.href = 'dashboard.html';
    return;
  }

  getUsers();

  // Tab switcher
  const loginTabBtn = document.getElementById('tab-login');
  const registerTabBtn = document.getElementById('tab-register');
  const loginPane = document.getElementById('pane-login');
  const registerPane = document.getElementById('pane-register');

  function switchTab(tab) {
    const isLogin = tab === 'login';
    loginTabBtn.classList.toggle('active', isLogin);
    registerTabBtn.classList.toggle('active', !isLogin);
    loginPane.classList.toggle('d-none', !isLogin);
    registerPane.classList.toggle('d-none', isLogin);
  }

  loginTabBtn.addEventListener('click', () => switchTab('login'));
  registerTabBtn.addEventListener('click', () => switchTab('register'));

  // Demo quick-fill
  document.getElementById('fill-demo-btn')?.addEventListener('click', () => {
    document.getElementById('login-username').value = DEMO_USER.username;
    document.getElementById('login-password').value = DEMO_USER.password;
    showInlineAlert('login-alert', '');
  });

  // Login submit
  loginForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const username = document.getElementById('login-username').value.trim();
    const password = document.getElementById('login-password').value;

    if (!username || !password) {
      showInlineAlert('login-alert', 'Please enter both username and password.');
      return;
    }

    const matched = getUsers().find(
      (u) => u.username.toLowerCase() === username.toLowerCase() && u.password === password
    );

    if (!matched) {
      showInlineAlert('login-alert', 'Invalid. Please use the demo credentials');
      return;
    }

    setSession(matched);
    setFlashToast(`Welcome back, ${matched.fullName}!`, 'success');
    window.location.href = 'dashboard.html';
  });

  // Register submit
  registerForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const fullName = document.getElementById('reg-fullname').value.trim();
    const username = document.getElementById('reg-username').value.trim();
    const password = document.getElementById('reg-password').value;
    const confirm = document.getElementById('reg-confirm').value;

    if (!fullName || !username || !password || !confirm) {
      showInlineAlert('register-alert', 'Please fill in all fields.');
      return;
    }
    if (username.length < 3) {
      showInlineAlert('register-alert', 'Username must be at least 3 characters.');
      return;
    }
    if (password.length < 4) {
      showInlineAlert('register-alert', 'Password must be at least 4 characters.');
      return;
    }
    if (password !== confirm) {
      showInlineAlert('register-alert', 'Passwords do not match.');
      return;
    }

    const users = getUsers();
    if (users.some((u) => u.username.toLowerCase() === username.toLowerCase())) {
      showInlineAlert('register-alert', 'That username is already taken.');
      return;
    }

    const newUser = { username, password, fullName };
    users.push(newUser);
    localStorage.setItem(STORAGE_KEYS.USERS, JSON.stringify(users));

    setSession(newUser);
    setFlashToast(`Account created! Welcome, ${fullName}.`, 'success');
    window.location.href = 'dashboard.html';
  });
}

document.addEventListener('DOMContentLoaded', initAuthPage);
