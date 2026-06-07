/* ============================================================
   EduTech — Auth Logic
============================================================ */

// ===== Demo users database =====
const USERS_DB = {
  'estudiante@edutech.edu.co': {
    id: 'u1', name: 'Laura Gómez', email: 'estudiante@edutech.edu.co',
    password: 'estudiante123', role: 'estudiante',
    avatar: 'LG', avatarColor: 'primary',
    courses: ['c1','c2','c3'],
    joined: '2024-01-15'
  },
  'docente@edutech.edu.co': {
    id: 'u2', name: 'Carlos Martínez', email: 'docente@edutech.edu.co',
    password: 'docente123', role: 'docente',
    avatar: 'CM', avatarColor: 'secondary',
    courses: ['c1','c2'],
    joined: '2022-08-01'
  },
  'admin@edutech.edu.co': {
    id: 'u3', name: 'Ana López', email: 'admin@edutech.edu.co',
    password: 'admin123', role: 'admin',
    avatar: 'AL', avatarColor: 'success',
    courses: [],
    joined: '2021-03-10'
  }
};

// ===== Switch form =====
function switchForm(target) {
  document.querySelectorAll('.auth-form').forEach(f => f.classList.remove('active'));
  const map = { login: 'loginForm', register: 'registerForm', forgot: 'forgotForm' };
  const el = document.getElementById(map[target]);
  if (el) el.classList.add('active');
}

function showForgot() { switchForm('forgot'); }

// ===== Demo fill =====
function fillDemo(role) {
  const map = {
    estudiante: ['estudiante@edutech.edu.co', 'estudiante123'],
    docente:    ['docente@edutech.edu.co',    'docente123'],
    admin:      ['admin@edutech.edu.co',      'admin123'],
  };
  const [email, pass] = map[role] || [];
  if (email) {
    document.getElementById('loginEmail').value = email;
    document.getElementById('loginPass').value  = pass;
  }
}

// ===== Toggle password =====
function togglePass(inputId, btn) {
  const input = document.getElementById(inputId);
  if (!input) return;
  const isPassword = input.type === 'password';
  input.type = isPassword ? 'text' : 'password';
  btn.textContent = isPassword ? '🙈' : '👁';
}

// ===== Password strength =====
document.addEventListener('DOMContentLoaded', () => {
  const regPass = document.getElementById('regPass');
  const strength = document.getElementById('passStrength');
  if (regPass && strength) {
    regPass.addEventListener('input', () => {
      const v = regPass.value;
      if (v.length === 0) { strength.className = 'pass-strength'; return; }
      if (v.length < 6) { strength.className = 'pass-strength weak'; return; }
      if (v.length < 10 || !/[0-9]/.test(v)) { strength.className = 'pass-strength medium'; return; }
      strength.className = 'pass-strength strong';
    });
  }
});

// ===== Handle login =====
function handleLogin() {
  const email = document.getElementById('loginEmail').value.trim();
  const pass  = document.getElementById('loginPass').value;
  const errEl = document.getElementById('loginError');

  // Basic validation
  if (!email || !pass) {
    showError(errEl, 'Por favor completa todos los campos.');
    return;
  }

  const user = USERS_DB[email];
  if (!user || user.password !== pass) {
    showError(errEl, 'Correo o contraseña incorrectos. Intenta de nuevo.');
    return;
  }

  // Save session
  const remember = document.getElementById('rememberMe')?.checked;
  const storage = remember ? localStorage : sessionStorage;
  storage.setItem('edutech_user', JSON.stringify({ ...user, password: undefined }));

  errEl && errEl.classList.add('hidden');
  showLoginBtn('Iniciando sesión...', true);

  setTimeout(() => {
    window.location.href = 'pages/dashboard.html';
  }, 700);
}

// ===== Handle register =====
function handleRegister() {
  const name  = document.getElementById('regName').value.trim();
  const role  = document.getElementById('regRole').value;
  const email = document.getElementById('regEmail').value.trim();
  const pass  = document.getElementById('regPass').value;
  const pass2 = document.getElementById('regPass2').value;
  const terms = document.getElementById('termsCheck').checked;

  if (!name || !email || !pass || !pass2) { showToast('Completa todos los campos.', 'error'); return; }
  if (!email.includes('@')) { showToast('Correo inválido.', 'error'); return; }
  if (pass.length < 8) { showToast('La contraseña debe tener al menos 8 caracteres.', 'error'); return; }
  if (pass !== pass2)  { showToast('Las contraseñas no coinciden.', 'error'); return; }
  if (!terms)          { showToast('Acepta los términos y condiciones.', 'error'); return; }

  // Create user in memory
  const initials = name.split(' ').slice(0,2).map(w => w[0].toUpperCase()).join('');
  const newUser = {
    id: 'u' + Date.now(), name, email, password: pass,
    role, avatar: initials, avatarColor: 'primary',
    courses: [], joined: new Date().toISOString().split('T')[0]
  };
  USERS_DB[email] = newUser;
  sessionStorage.setItem('edutech_user', JSON.stringify({ ...newUser, password: undefined }));

  showToast('¡Cuenta creada! Redirigiendo...', 'success');
  setTimeout(() => { window.location.href = 'pages/dashboard.html'; }, 1000);
}

// ===== Handle forgot =====
function handleForgot() {
  const email = document.getElementById('forgotEmail').value.trim();
  const successEl = document.getElementById('forgotSuccess');
  if (!email || !email.includes('@')) { showToast('Ingresa un correo válido.', 'error'); return; }
  successEl && successEl.classList.remove('hidden');
  showToast('Enlace enviado a ' + email, 'success');
}

// ===== Helpers =====
function showError(el, msg) {
  if (!el) return;
  el.textContent = msg;
  el.classList.remove('hidden');
  setTimeout(() => el.classList.add('hidden'), 4000);
}

function showLoginBtn(msg, loading) {
  const btn = document.querySelector('#loginForm .btn-primary');
  if (!btn) return;
  btn.innerHTML = loading
    ? `<span style="width:16px;height:16px;border:2px solid rgba(255,255,255,.4);border-top-color:white;border-radius:50%;animation:spin .7s linear infinite;display:inline-block"></span> ${msg}`
    : `<span>${msg}</span>`;
  btn.disabled = loading;
}

function showToast(msg, type = '') {
  let container = document.querySelector('.toast-container');
  if (!container) {
    container = document.createElement('div');
    container.className = 'toast-container';
    document.body.appendChild(container);
  }
  const toast = document.createElement('div');
  toast.className = `toast ${type}`;
  const icons = { success: '✓', error: '✕', warning: '⚠' };
  toast.innerHTML = `<span>${icons[type] || 'ℹ'}</span> ${msg}`;
  container.appendChild(toast);
  setTimeout(() => toast.remove(), 3100);
}

// ===== Check if already logged in =====
(function() {
  const user = sessionStorage.getItem('edutech_user') || localStorage.getItem('edutech_user');
  if (user) window.location.href = 'pages/dashboard.html';
})();
