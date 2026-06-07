/* ============================================================
   EduTech — Main Application Logic
============================================================ */

let currentUser = null;
let currentPage = 'dashboard';
let currentConv  = null;
let notifOpen    = false;

// ===== Init =====
document.addEventListener('DOMContentLoaded', () => {
  currentUser = EduTechAuth.requireAuth();
  if (!currentUser) return;
  initApp();
});

function initApp() {
  renderSidebarUser();
  updateNavBadges();
  navigate('dashboard');

  // Global keyboard shortcuts
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape') closeAllDropdowns();
  });
}

// ===== Sidebar user =====
function renderSidebarUser() {
  const el = document.getElementById('sidebarUser');
  if (!el) return;
  el.innerHTML = `
    <div class="user-avatar ${currentUser.avatarColor || 'primary'}">${currentUser.avatar || '?'}</div>
    <div class="user-info">
      <div class="user-name">${currentUser.name}</div>
      <div class="user-role">${capitalize(currentUser.role)}</div>
    </div>
  `;
  el.onclick = () => navigate('profile');

  // Role-based nav visibility
  const docenteOnly = document.querySelectorAll('[data-role="docente"]');
  const estudianteOnly = document.querySelectorAll('[data-role="estudiante"]');
  docenteOnly.forEach(el => el.style.display = currentUser.role === 'docente' ? '' : 'none');
  estudianteOnly.forEach(el => el.style.display = currentUser.role === 'estudiante' ? '' : 'none');
}

// ===== Navigation =====
function navigate(page) {
  currentPage = page;

  // Update page views
  document.querySelectorAll('.page-view').forEach(v => v.classList.remove('active'));
  const view = document.getElementById('page-' + page);
  if (view) view.classList.add('active');

  // Update sidebar active
  document.querySelectorAll('.sidebar-nav a, .sidebar-nav button').forEach(a => {
    a.classList.toggle('active', a.dataset.page === page);
  });

  // Update topbar title
  const titles = {
    dashboard: 'Dashboard',
    tasks:     'Actividades',
    messages:  'Mensajería',
    grades:    'Calificaciones',
    students:  'Estudiantes',
    courses:   'Mis Cursos',
    profile:   'Mi Perfil',
    settings:  'Configuración',
  };
  const titleEl = document.getElementById('topbarTitle');
  if (titleEl) titleEl.textContent = titles[page] || 'EduTech';

  // Render page
  const renderers = {
    dashboard: renderDashboard,
    tasks:     renderTasks,
    messages:  renderMessages,
    grades:    renderGrades,
    students:  renderStudents,
    courses:   renderCourses,
    profile:   renderProfile,
    settings:  renderSettings,
  };
  if (renderers[page]) renderers[page]();

  closeAllDropdowns();
}

// ===== Dashboard =====
function renderDashboard() {
  const data = EduTechData;
  const user = currentUser;

  const tasks    = data.tasks;
  const pending  = tasks.filter(t => t.status === 'pending').length;
  const submitted= tasks.filter(t => t.status === 'submitted').length;
  const graded   = tasks.filter(t => t.status === 'graded').length;
  const overdue  = tasks.filter(t => t.status === 'overdue').length;
  const unreadN  = data.notifications.filter(n => n.unread).length;
  const unreadM  = data.conversations.reduce((s,c) => s + c.unread, 0);

  // Stat cards
  if (user.role === 'docente') {
    document.getElementById('dashStats').innerHTML = `
      <div class="stat-card"><div class="stat-icon purple">👥</div><div class="stat-label">Estudiantes</div><div class="stat-value">28</div><div class="stat-sub">en tus cursos</div></div>
      <div class="stat-card"><div class="stat-icon cyan">📋</div><div class="stat-label">Tareas activas</div><div class="stat-value">${tasks.length}</div><div class="stat-sub">publicadas</div></div>
      <div class="stat-card"><div class="stat-icon green">✅</div><div class="stat-label">Entregas hoy</div><div class="stat-value">${submitted + graded}</div><div class="stat-sub">por revisar: ${submitted}</div></div>
      <div class="stat-card"><div class="stat-icon orange">⏰</div><div class="stat-label">Mensajes</div><div class="stat-value">${unreadM}</div><div class="stat-sub">sin responder</div></div>
    `;
  } else {
    document.getElementById('dashStats').innerHTML = `
      <div class="stat-card"><div class="stat-icon purple">📚</div><div class="stat-label">Tareas pendientes</div><div class="stat-value">${pending}</div><div class="stat-sub trend-down">⚠ ${overdue} vencidas</div></div>
      <div class="stat-card"><div class="stat-icon cyan">📤</div><div class="stat-label">Entregadas</div><div class="stat-value">${submitted}</div><div class="stat-sub">este mes</div></div>
      <div class="stat-card"><div class="stat-icon green">⭐</div><div class="stat-label">Calificadas</div><div class="stat-value">${graded}</div><div class="stat-sub trend-up">↑ promedio 4.3</div></div>
      <div class="stat-card"><div class="stat-icon orange">🔔</div><div class="stat-label">Notificaciones</div><div class="stat-value">${unreadN}</div><div class="stat-sub">${unreadM} mensajes nuevos</div></div>
    `;
  }

  // Upcoming tasks
  const upcoming = tasks.filter(t => t.status !== 'graded').slice(0,5);
  document.getElementById('dashTasks').innerHTML = upcoming.map(t => `
    <div class="task-item ${t.priority}" onclick="navigate('tasks')">
      <div class="task-checkbox ${t.status === 'submitted' || t.status === 'graded' ? 'done' : ''}" onclick="toggleTaskCheck(event,'${t.id}')">
        ${t.status === 'submitted' || t.status === 'graded' ? '✓' : ''}
      </div>
      <div class="task-info">
        <div class="task-name ${t.status === 'submitted' ? 'done-text' : ''}">${t.title}</div>
        <div class="task-meta">
          <span>${t.courseCode}</span>
          <span>📅 ${formatDate(t.due)}</span>
          <span>${badgeStatus(t.status)}</span>
        </div>
      </div>
      <div class="task-actions">
        <button class="btn-ghost sm" onclick="openTaskDetail(event,'${t.id}')">Ver</button>
      </div>
    </div>
  `).join('') || '<div class="empty-state"><div class="empty-icon">🎉</div><div class="empty-title">¡Sin tareas pendientes!</div></div>';

  // Recent messages
  document.getElementById('dashMessages').innerHTML = data.conversations.map(c => `
    <div class="msg-item ${c.unread > 0 ? 'unread' : ''}" onclick="openConversation('${c.id}')">
      <div class="user-avatar ${c.avatarColor}" style="width:38px;height:38px;font-size:.8rem">${c.avatar}</div>
      <div class="msg-body">
        <div class="msg-name">${c.name}</div>
        <div class="msg-preview">${c.messages.at(-1)?.text || ''}</div>
      </div>
      <div style="display:flex;flex-direction:column;align-items:flex-end;gap:4px">
        <div class="msg-time">${c.messages.at(-1)?.time || ''}</div>
        ${c.unread > 0 ? `<span class="unread-count">${c.unread}</span>` : ''}
      </div>
    </div>
  `).join('');
}

// ===== Tasks page =====
let taskFilter = 'all';

function renderTasks() {
  const data  = EduTechData;
  const isDoc = currentUser.role === 'docente';

  let tasks = data.tasks;
  if (taskFilter !== 'all') tasks = tasks.filter(t => t.status === taskFilter || t.priority === taskFilter);

  document.getElementById('tasksGrid').innerHTML = tasks.map(t => {
    const course = data.courses.find(c => c.id === t.course);
    return `
      <div class="task-card" onclick="openTaskDetail(event,'${t.id}')">
        <div class="task-card-header">
          <div>
            <div class="task-card-course">${course?.icon || '📚'} ${t.courseCode}</div>
            <div class="task-card-title">${t.title}</div>
          </div>
          ${badgeStatus(t.status)}
        </div>
        <div class="task-card-desc">${t.desc.substring(0,100)}...</div>
        <div style="display:flex;gap:8px;flex-wrap:wrap">
          ${badgePriority(t.priority)}
          <span class="badge badge-gray">🏆 ${t.points} pts</span>
          ${isDoc ? `<span class="badge badge-secondary">👥 ${t.submissions} entregas</span>` : ''}
        </div>
        <div class="task-card-footer">
          <span>📅 ${formatDate(t.due)}</span>
          ${isDoc
            ? `<button class="btn-ghost sm" onclick="event.stopPropagation();editTask('${t.id}')">✏️ Editar</button>`
            : `<button class="btn-primary sm" onclick="event.stopPropagation();openSubmitModal('${t.id}')">📤 Entregar</button>`
          }
        </div>
      </div>
    `;
  }).join('') || `<div class="empty-state" style="grid-column:1/-1"><div class="empty-icon">📭</div><div class="empty-title">No hay tareas en esta categoría</div></div>`;
}

function setTaskFilter(filter, btn) {
  taskFilter = filter;
  document.querySelectorAll('.filter-tab').forEach(t => t.classList.remove('active'));
  btn.classList.add('active');
  renderTasks();
}

// ===== Messages page =====
function renderMessages() {
  const data = EduTechData;
  // Render conversation list
  document.getElementById('convList').innerHTML = data.conversations.map(c => `
    <div class="conv-item ${c.id === currentConv ? 'active' : ''}" onclick="openConversation('${c.id}')">
      <div class="user-avatar ${c.avatarColor}" style="width:40px;height:40px;font-size:.85rem;flex-shrink:0">${c.avatar}</div>
      <div class="conv-meta">
        <div class="conv-name">${c.name}</div>
        <div class="conv-last">${c.messages.at(-1)?.text?.substring(0,35) || ''}...</div>
      </div>
      <div style="display:flex;flex-direction:column;align-items:flex-end;gap:4px">
        <span class="conv-time">${c.messages.at(-1)?.time}</span>
        ${c.unread > 0 ? `<span class="unread-count">${c.unread}</span>` : ''}
      </div>
    </div>
  `).join('');

  if (!currentConv) openConversation(data.conversations[0].id);
}

function openConversation(id) {
  const data = EduTechData;
  const conv = data.conversations.find(c => c.id === id);
  if (!conv) return;

  // Mark as read
  conv.unread = 0;
  currentConv = id;

  // Update active state
  document.querySelectorAll('.conv-item').forEach(el => el.classList.toggle('active', el.onclick?.toString().includes(id)));

  // Render chat header
  document.getElementById('chatHeader').innerHTML = `
    <div class="user-avatar ${conv.avatarColor}" style="width:38px;height:38px;font-size:.82rem">${conv.avatar}</div>
    <div>
      <div class="chat-title">${conv.name}</div>
      <div style="font-size:.75rem;color:var(--text-muted)">${conv.role}</div>
    </div>
    <div style="margin-left:auto;display:flex;gap:6px">
      <button class="btn-ghost sm">📞 Llamar</button>
      <button class="btn-ghost sm">📎 Archivos</button>
    </div>
  `;

  // Render messages
  let lastDate = '';
  const msgsHtml = conv.messages.map(m => {
    const isMine = m.sender === currentUser.id;
    let dateDiv = '';
    if (m.date !== lastDate) {
      lastDate = m.date;
      dateDiv = `<div style="text-align:center;font-size:.72rem;color:var(--text-light);margin:8px 0">${m.date}</div>`;
    }
    return `
      ${dateDiv}
      <div class="msg-bubble-group ${isMine ? 'mine' : ''}">
        ${!isMine ? `<div class="msg-sender">${conv.name.split(' ')[0]}</div>` : ''}
        <div class="msg-bubble ${isMine ? 'mine' : 'theirs'}">${m.text}</div>
        <div class="msg-bubble-time">${m.time}</div>
      </div>
    `;
  }).join('');

  document.getElementById('chatMessages').innerHTML = msgsHtml;
  const chatMsgs = document.getElementById('chatMessages');
  if (chatMsgs) chatMsgs.scrollTop = chatMsgs.scrollHeight;

  updateNavBadges();
}

function sendMessage() {
  const input = document.getElementById('msgInput');
  if (!input) return;
  const text = input.value.trim();
  if (!text) return;

  const data = EduTechData;
  const conv = data.conversations.find(c => c.id === currentConv);
  if (!conv) return;

  const now = new Date();
  const time = now.toTimeString().slice(0,5);
  conv.messages.push({
    id: 'm' + Date.now(), sender: currentUser.id,
    text, time, date: 'Hoy'
  });
  input.value = '';
  input.style.height = 'auto';
  openConversation(currentConv);
  showToast('Mensaje enviado', 'success');
}

// ===== Grades page =====
function renderGrades() {
  const data = EduTechData;
  const graded = data.tasks.filter(t => t.status === 'graded');

  document.getElementById('gradesContent').innerHTML = `
    <div style="display:grid;grid-template-columns:1fr 1fr;gap:20px;margin-bottom:24px">
      <div class="profile-section">
        <h3>Progreso general</h3>
        <div class="ring-container">
          ${makeRing(85, '#6366F1', 'Entregas')}
          ${makeRing(72, '#06B6D4', 'Promedio')}
          ${makeRing(91, '#22C55E', 'Asistencia')}
          ${makeRing(60, '#F59E0B', 'Participación')}
        </div>
      </div>
      <div class="profile-section">
        <h3>Resumen por materia</h3>
        ${data.courses.slice(0,4).map(c => `
          <div style="margin-bottom:14px">
            <div style="display:flex;justify-content:space-between;font-size:.85rem;margin-bottom:4px">
              <span style="font-weight:600">${c.icon} ${c.name}</span>
              <span style="font-weight:700;color:var(--primary)">4.${Math.floor(Math.random()*5)+1}</span>
            </div>
            <div class="task-progress"><div class="task-progress-bar" style="width:${60+Math.random()*35}%"></div></div>
          </div>
        `).join('')}
      </div>
    </div>
    <div class="profile-section">
      <h3>Calificaciones detalladas</h3>
      <table style="width:100%;border-collapse:collapse;font-size:.87rem">
        <thead>
          <tr style="border-bottom:2px solid var(--border)">
            <th style="text-align:left;padding:10px;color:var(--text-muted);font-weight:600">Actividad</th>
            <th style="text-align:left;padding:10px;color:var(--text-muted);font-weight:600">Materia</th>
            <th style="text-align:center;padding:10px;color:var(--text-muted);font-weight:600">Nota</th>
            <th style="text-align:center;padding:10px;color:var(--text-muted);font-weight:600">Puntos</th>
            <th style="text-align:center;padding:10px;color:var(--text-muted);font-weight:600">Estado</th>
          </tr>
        </thead>
        <tbody>
          ${data.tasks.map(t => {
            const c = data.courses.find(c => c.id === t.course);
            const grade = t.grade || (t.status === 'submitted' ? 'Pendiente' : t.status === 'pending' ? '—' : t.status === 'overdue' ? 'No entregado' : '—');
            const gradeColor = t.grade ? 'var(--success)' : t.status === 'overdue' ? 'var(--error)' : 'var(--text-muted)';
            return `
              <tr style="border-bottom:1px solid var(--border)">
                <td style="padding:10px;font-weight:500">${t.title}</td>
                <td style="padding:10px;color:var(--text-muted)">${c?.icon} ${t.courseCode}</td>
                <td style="padding:10px;text-align:center;font-weight:700;color:${gradeColor}">${grade}</td>
                <td style="padding:10px;text-align:center">${t.points}</td>
                <td style="padding:10px;text-align:center">${badgeStatus(t.status)}</td>
              </tr>
            `;
          }).join('')}
        </tbody>
      </table>
    </div>
  `;
}

// ===== Students page (docente only) =====
function renderStudents() {
  const data = EduTechData;
  document.getElementById('studentsContent').innerHTML = `
    <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:20px">
      <div class="filter-tabs">
        <button class="filter-tab active">Todos</button>
        <button class="filter-tab">En riesgo</button>
        <button class="filter-tab">Destacados</button>
      </div>
      <button class="btn-primary sm" onclick="showToast('Exportar reporte generado','success')">📊 Exportar reporte</button>
    </div>
    <div style="background:white;border:1px solid var(--border);border-radius:var(--r-md);overflow:hidden">
      <table style="width:100%;border-collapse:collapse;font-size:.87rem">
        <thead style="background:var(--gray-50)">
          <tr>
            <th style="text-align:left;padding:14px 16px;font-weight:700;color:var(--gray-700)">Estudiante</th>
            <th style="text-align:center;padding:14px;font-weight:700;color:var(--gray-700)">Promedio</th>
            <th style="text-align:center;padding:14px;font-weight:700;color:var(--gray-700)">Entregadas</th>
            <th style="text-align:center;padding:14px;font-weight:700;color:var(--gray-700)">Pendientes</th>
            <th style="text-align:center;padding:14px;font-weight:700;color:var(--gray-700)">Estado</th>
            <th style="text-align:center;padding:14px;font-weight:700;color:var(--gray-700)">Acción</th>
          </tr>
        </thead>
        <tbody>
          ${data.students.map(s => {
            const status = s.avg >= 4.0 ? {label:'Destacado', cls:'badge-success'} : s.avg >= 3.0 ? {label:'Regular', cls:'badge-warning'} : {label:'En riesgo', cls:'badge-error'};
            return `
              <tr style="border-bottom:1px solid var(--border)">
                <td style="padding:14px 16px">
                  <div style="display:flex;align-items:center;gap:10px">
                    <div class="user-avatar primary" style="width:34px;height:34px;font-size:.75rem;flex-shrink:0">${s.avatar}</div>
                    <div>
                      <div style="font-weight:600;color:var(--gray-800)">${s.name}</div>
                      <div style="font-size:.75rem;color:var(--text-muted)">${s.email}</div>
                    </div>
                  </div>
                </td>
                <td style="text-align:center;font-weight:700;font-size:1rem;color:${s.avg>=4?'var(--success)':'var(--warning)'}">${s.avg.toFixed(1)}</td>
                <td style="text-align:center"><span class="badge badge-success">${s.delivered}</span></td>
                <td style="text-align:center"><span class="badge ${s.pending>2?'badge-error':'badge-warning'}">${s.pending}</span></td>
                <td style="text-align:center"><span class="badge ${status.cls}">${status.label}</span></td>
                <td style="text-align:center">
                  <button class="btn-ghost sm" onclick="openStudentConv('${s.id}','${s.name}')">💬 Mensaje</button>
                </td>
              </tr>
            `;
          }).join('')}
        </tbody>
      </table>
    </div>
  `;
}

// ===== Courses page =====
function renderCourses() {
  const data = EduTechData;
  document.getElementById('coursesContent').innerHTML = `
    <div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(280px,1fr));gap:20px">
      ${data.courses.map(c => `
        <div class="card card-hover" style="padding:22px;cursor:pointer" onclick="showToast('Abriendo ${c.name}...','')">
          <div style="display:flex;align-items:center;gap:14px;margin-bottom:16px">
            <div style="width:52px;height:52px;background:${c.color}22;border-radius:14px;display:flex;align-items:center;justify-content:center;font-size:1.6rem">${c.icon}</div>
            <div>
              <div style="font-weight:700;font-size:.97rem;color:var(--gray-800)">${c.name}</div>
              <div style="font-size:.78rem;color:var(--text-muted)">${c.code}</div>
            </div>
          </div>
          <div style="font-size:.83rem;color:var(--text-muted);margin-bottom:14px">👨‍🏫 ${c.teacher}</div>
          <div style="display:flex;gap:12px;margin-bottom:14px">
            <div style="text-align:center;flex:1;background:var(--gray-50);border-radius:var(--r);padding:8px">
              <div style="font-weight:700;font-size:1rem;color:var(--gray-800)">${c.students}</div>
              <div style="font-size:.72rem;color:var(--text-muted)">Estudiantes</div>
            </div>
            <div style="text-align:center;flex:1;background:var(--gray-50);border-radius:var(--r);padding:8px">
              <div style="font-weight:700;font-size:1rem;color:var(--gray-800)">${EduTechData.tasks.filter(t=>t.course===c.id).length}</div>
              <div style="font-size:.72rem;color:var(--text-muted)">Tareas</div>
            </div>
          </div>
          <div style="height:4px;background:var(--gray-100);border-radius:99px;overflow:hidden">
            <div style="height:100%;width:${50+Math.random()*45}%;background:${c.color};border-radius:99px"></div>
          </div>
        </div>
      `).join('')}
    </div>
  `;
}

// ===== Profile page =====
function renderProfile() {
  const u = currentUser;
  document.getElementById('profileContent').innerHTML = `
    <div class="profile-header">
      <div class="profile-avatar-large">${u.avatar}</div>
      <div class="profile-info">
        <h2>${u.name}</h2>
        <p>${capitalize(u.role)} · Corporación Universitaria Iberoamericana</p>
        <p style="margin-top:4px;opacity:.7">📧 ${u.email}</p>
      </div>
      <div class="profile-stats">
        <div class="profile-stat"><div class="profile-stat-num">${EduTechData.tasks.length}</div><div class="profile-stat-label">Actividades</div></div>
        <div class="profile-stat"><div class="profile-stat-num">${EduTechData.courses.length}</div><div class="profile-stat-label">Cursos</div></div>
        <div class="profile-stat"><div class="profile-stat-num">4.3</div><div class="profile-stat-label">Promedio</div></div>
      </div>
    </div>
    <div class="profile-grid">
      <div class="profile-section">
        <h3>Información personal</h3>
        <div style="display:flex;flex-direction:column;gap:14px">
          <div class="field-group"><label>Nombre completo</label><input type="text" value="${u.name}" /></div>
          <div class="field-group"><label>Correo institucional</label><input type="email" value="${u.email}" /></div>
          <div class="field-group"><label>Rol</label><input type="text" value="${capitalize(u.role)}" disabled style="background:var(--gray-50)" /></div>
          <button class="btn-primary sm" onclick="showToast('Perfil actualizado','success')">Guardar cambios</button>
        </div>
      </div>
      <div class="profile-section">
        <h3>Estadísticas académicas</h3>
        <div class="ring-container">
          ${makeRing(85,'#6366F1','Completado')}
          ${makeRing(73,'#06B6D4','Promedio')}
          ${makeRing(95,'#22C55E','Puntualidad')}
        </div>
        <div style="margin-top:20px">
          <h3 style="font-size:.9rem;margin-bottom:10px">Cambiar contraseña</h3>
          <div style="display:flex;flex-direction:column;gap:10px">
            <div class="field-group"><label>Contraseña actual</label><input type="password" placeholder="••••••••" /></div>
            <div class="field-group"><label>Nueva contraseña</label><input type="password" placeholder="••••••••" /></div>
            <button class="btn-secondary sm" onclick="showToast('Contraseña actualizada','success')">Actualizar contraseña</button>
          </div>
        </div>
      </div>
    </div>
  `;
}

// ===== Settings page =====
function renderSettings() {
  document.getElementById('settingsContent').innerHTML = `
    <div style="max-width:600px;display:flex;flex-direction:column;gap:20px">
      <div class="profile-section">
        <h3>Notificaciones</h3>
        <div style="display:flex;flex-direction:column;gap:14px">
          ${[
            ['Nuevas tareas publicadas','Recibe alertas cuando se publique una actividad',true],
            ['Calificaciones','Notificar cuando una actividad sea calificada',true],
            ['Mensajes directos','Alertas de mensajes nuevos',true],
            ['Recordatorios de entrega','Alertas 24h antes de que venza una tarea',false],
            ['Anuncios del sistema','Actualizaciones de la plataforma',false],
          ].map(([title,desc,checked]) => `
            <div style="display:flex;justify-content:space-between;align-items:center;padding:12px 0;border-bottom:1px solid var(--border)">
              <div>
                <div style="font-weight:600;font-size:.9rem">${title}</div>
                <div style="font-size:.78rem;color:var(--text-muted)">${desc}</div>
              </div>
              <div class="toggle-wrap" onclick="toggleSwitch(this)">
                <div class="toggle ${checked?'on':''}"></div>
              </div>
            </div>
          `).join('')}
        </div>
      </div>
      <div class="profile-section">
        <h3>Apariencia</h3>
        <div style="display:flex;gap:12px;flex-wrap:wrap">
          ${['Claro','Oscuro','Sistema'].map((t,i) => `
            <button onclick="showToast('Tema ${t} aplicado','success')" style="padding:10px 20px;border-radius:var(--r);border:1.5px solid ${i===0?'var(--primary)':'var(--gray-200)'};background:${i===0?'var(--primary-bg)':'white'};color:${i===0?'var(--primary)':'var(--gray-600)'};font-family:var(--font-body);font-size:.87rem;font-weight:600;cursor:pointer">${t}</button>
          `).join('')}
        </div>
      </div>
      <div class="profile-section">
        <h3>Cuenta</h3>
        <button class="btn-ghost danger" onclick="EduTechAuth.logout()" style="color:var(--error)">🚪 Cerrar sesión</button>
      </div>
    </div>
    <style>
      .toggle-wrap{cursor:pointer;padding:4px}
      .toggle{width:44px;height:24px;background:var(--gray-200);border-radius:99px;position:relative;transition:background .2s}
      .toggle::after{content:'';position:absolute;width:18px;height:18px;background:white;border-radius:50%;top:3px;left:3px;transition:transform .2s;box-shadow:0 1px 3px rgba(0,0,0,.2)}
      .toggle.on{background:var(--primary)}
      .toggle.on::after{transform:translateX(20px)}
    </style>
  `;
}

function toggleSwitch(wrap) {
  const toggle = wrap.querySelector('.toggle');
  toggle.classList.toggle('on');
  showToast('Preferencia guardada', 'success');
}

// ===== Notifications dropdown =====
function toggleNotifications() {
  const panel = document.getElementById('notifPanel');
  if (!panel) return;
  notifOpen = !notifOpen;
  panel.style.display = notifOpen ? 'block' : 'none';
  if (notifOpen) renderNotifications();
}

function renderNotifications() {
  const data = EduTechData;
  const panel = document.getElementById('notifPanel');
  if (!panel) return;
  const unread = data.notifications.filter(n => n.unread).length;
  panel.innerHTML = `
    <div class="notif-header">
      <h4>Notificaciones ${unread > 0 ? `<span class="badge badge-error">${unread}</span>` : ''}</h4>
      <button class="btn-ghost sm" onclick="markAllRead()">Marcar todo como leído</button>
    </div>
    <div class="notif-list">
      ${data.notifications.map(n => `
        <div class="notif-item ${n.unread ? 'unread' : ''}" onclick="markRead('${n.id}')">
          <div class="notif-icon" style="background:${n.iconBg}">${n.icon}</div>
          <div class="notif-content">
            <div class="notif-title">${n.title}</div>
            <div class="notif-desc">${n.desc}</div>
            <div class="notif-time">${n.time}</div>
          </div>
        </div>
      `).join('')}
    </div>
  `;
}

function markRead(id) {
  const n = EduTechData.notifications.find(n => n.id === id);
  if (n) { n.unread = false; updateNavBadges(); renderNotifications(); }
}

function markAllRead() {
  EduTechData.notifications.forEach(n => n.unread = false);
  updateNavBadges(); renderNotifications();
  showToast('Todo marcado como leído', 'success');
}

function updateNavBadges() {
  const unreadN = EduTechData.notifications.filter(n => n.unread).length;
  const unreadM = EduTechData.conversations.reduce((s,c) => s + c.unread, 0);
  const dot = document.getElementById('notifDot');
  if (dot) dot.style.display = unreadN > 0 ? 'block' : 'none';
  document.querySelectorAll('[data-badge="messages"]').forEach(el => {
    el.textContent = unreadM > 0 ? unreadM : '';
    el.style.display = unreadM > 0 ? 'block' : 'none';
  });
  document.querySelectorAll('[data-badge="notifs"]').forEach(el => {
    el.textContent = unreadN > 0 ? unreadN : '';
    el.style.display = unreadN > 0 ? 'block' : 'none';
  });
}

// ===== Task modals =====
function openTaskDetail(e, id) {
  e.stopPropagation();
  const t = EduTechData.tasks.find(t => t.id === id);
  const c = EduTechData.courses.find(c => c.id === t?.course);
  if (!t) return;
  const modal = document.getElementById('taskModal');
  const body  = document.getElementById('taskModalBody');
  if (!modal || !body) return;
  document.getElementById('taskModalTitle').textContent = t.title;
  body.innerHTML = `
    <div style="display:flex;gap:8px;flex-wrap:wrap;margin-bottom:4px">
      ${badgeStatus(t.status)} ${badgePriority(t.priority)}
      <span class="badge badge-gray">${c?.icon} ${t.courseCode}</span>
      <span class="badge badge-gray">🏆 ${t.points} pts</span>
    </div>
    <div style="background:var(--gray-50);border-radius:var(--r);padding:14px;font-size:.88rem;line-height:1.6;color:var(--gray-700)">${t.desc}</div>
    <div style="display:flex;gap:16px;font-size:.85rem;color:var(--text-muted)">
      <span>📅 Fecha de entrega: <strong style="color:var(--gray-800)">${formatDate(t.due)}</strong></span>
      <span>👨‍🏫 ${c?.teacher || 'Docente'}</span>
    </div>
    ${currentUser.role === 'docente' ? `
      <div style="background:var(--primary-bg);border-radius:var(--r);padding:14px">
        <div style="font-weight:700;margin-bottom:8px;font-size:.9rem">📊 Entregas recibidas: ${t.submissions}/${EduTechData.students.length}</div>
        <div class="task-progress"><div class="task-progress-bar" style="width:${(t.submissions/EduTechData.students.length*100).toFixed(0)}%"></div></div>
      </div>
    ` : `
      <div style="padding:14px;border:1px dashed var(--gray-300);border-radius:var(--r);text-align:center;color:var(--text-muted)">
        📎 Arrastra archivos aquí o <a href="#" onclick="openSubmitModal(event,'${t.id}'); return false;">haz clic para entregar</a>
      </div>
    `}
  `;
  modal.classList.add('open');
}

function openSubmitModal(e, id) {
  if (e && e.stopPropagation) e.stopPropagation();
  const t = EduTechData.tasks.find(t => t.id === id);
  if (!t) return;
  const modal = document.getElementById('submitModal');
  const body  = document.getElementById('submitModalBody');
  if (!modal || !body) return;
  document.getElementById('submitModalTitle').textContent = 'Entregar: ' + t.title;
  body.innerHTML = `
    <div class="field-group">
      <label>Comentario (opcional)</label>
      <textarea id="submitComment" placeholder="Escribe un comentario para tu docente..." style="min-height:80px"></textarea>
    </div>
    <div style="border:2px dashed var(--gray-300);border-radius:var(--r-md);padding:30px;text-align:center;cursor:pointer;transition:all .2s" onclick="simulateFileUpload(this)">
      <div style="font-size:2.5rem;margin-bottom:8px">📁</div>
      <div style="font-weight:600;color:var(--gray-700)">Adjuntar archivo</div>
      <div style="font-size:.8rem;color:var(--text-muted)">PDF, Word, imágenes — máx. 10MB</div>
    </div>
    <div id="uploadedFiles" style="display:flex;flex-direction:column;gap:6px"></div>
  `;
  modal.dataset.taskId = id;
  modal.classList.add('open');
}

function simulateFileUpload(el) {
  el.innerHTML = `<div style="font-size:2rem">⏳</div><div style="color:var(--primary);font-weight:600">Subiendo...</div>`;
  setTimeout(() => {
    el.innerHTML = `<div style="font-size:2rem">✅</div><div style="color:var(--success);font-weight:600">tarea_final.pdf</div>`;
    el.style.borderColor = 'var(--success)';
    el.style.background = 'var(--success-bg)';
  }, 1200);
}

function confirmSubmit() {
  const modal = document.getElementById('submitModal');
  const id = modal?.dataset.taskId;
  const t = EduTechData.tasks.find(t => t.id === id);
  if (t) {
    t.status = 'submitted';
    t.submissions = (t.submissions || 0) + 1;
  }
  closeModal('submitModal');
  showToast('¡Tarea entregada exitosamente! 🎉', 'success');
  if (currentPage === 'tasks') renderTasks();
  if (currentPage === 'dashboard') renderDashboard();
}

function editTask(id) {
  showToast('Editor de tarea abierto', '');
  openTaskDetail({ stopPropagation: () => {} }, id);
}

function openNewTaskModal() {
  const modal = document.getElementById('newTaskModal');
  if (modal) modal.classList.add('open');
}

function createTask() {
  const title   = document.getElementById('ntTitle')?.value.trim();
  const courseId= document.getElementById('ntCourse')?.value;
  const due     = document.getElementById('ntDue')?.value;
  const desc    = document.getElementById('ntDesc')?.value.trim();
  const points  = parseInt(document.getElementById('ntPoints')?.value) || 10;

  if (!title || !courseId || !due || !desc) {
    showToast('Completa todos los campos obligatorios.', 'error'); return;
  }

  const c = EduTechData.courses.find(c => c.id === courseId);
  EduTechData.tasks.push({
    id: 't' + Date.now(), title, course: courseId, courseCode: c?.code || '',
    desc, due, status: 'pending', priority: 'ok', points,
    attachments: [], assignedTo: 'all', createdBy: currentUser.id, submissions: 0
  });

  closeModal('newTaskModal');
  showToast('Tarea publicada correctamente 📚', 'success');
  renderTasks();
}

// ===== Helpers =====
function closeModal(id) {
  const el = document.getElementById(id);
  if (el) el.classList.remove('open');
}

function closeAllDropdowns() {
  notifOpen = false;
  const panel = document.getElementById('notifPanel');
  if (panel) panel.style.display = 'none';
}

function openStudentConv(studentId, name) {
  navigate('messages');
  setTimeout(() => {
    const existing = EduTechData.conversations.find(c => c.participants.includes(studentId));
    if (existing) openConversation(existing.id);
    else showToast(`Iniciando conversación con ${name}...`, '');
  }, 200);
}

function formatDate(str) {
  if (!str) return '—';
  const d = new Date(str);
  return d.toLocaleDateString('es-CO', { day: 'numeric', month: 'short', year: 'numeric' });
}

function capitalize(str) {
  return str ? str[0].toUpperCase() + str.slice(1) : '';
}

function badgeStatus(status) {
  const map = {
    pending:   ['badge-warning', '⏳ Pendiente'],
    submitted: ['badge-secondary', '📤 Entregada'],
    graded:    ['badge-success', '⭐ Calificada'],
    overdue:   ['badge-error', '❌ Vencida'],
  };
  const [cls, label] = map[status] || ['badge-gray', status];
  return `<span class="badge ${cls}">${label}</span>`;
}

function badgePriority(priority) {
  const map = {
    urgent: ['badge-error',   '🔴 Urgente'],
    soon:   ['badge-warning', '🟡 Próxima'],
    ok:     ['badge-success', '🟢 Con tiempo'],
  };
  const [cls, label] = map[priority] || ['badge-gray', priority];
  return `<span class="badge ${cls}">${label}</span>`;
}

function makeRing(pct, color, label) {
  const r = 34; const circ = 2 * Math.PI * r;
  const offset = circ - (pct / 100) * circ;
  return `
    <div class="ring-item">
      <div class="ring">
        <svg width="80" height="80" viewBox="0 0 80 80">
          <circle class="ring-track" cx="40" cy="40" r="${r}" stroke-width="8"/>
          <circle class="ring-fill" cx="40" cy="40" r="${r}" stroke-width="8" stroke="${color}"
            stroke-dasharray="${circ}" stroke-dashoffset="${offset}"/>
        </svg>
        <div class="ring-text">${pct}%</div>
      </div>
      <div class="ring-label">${label}</div>
    </div>
  `;
}

function toggleTaskCheck(e, id) {
  e.stopPropagation();
  const t = EduTechData.tasks.find(t => t.id === id);
  if (!t) return;
  if (t.status === 'pending') {
    openSubmitModal(e, id);
  } else {
    showToast('Esta tarea ya fue entregada', '');
  }
}

// ===== Global toast =====
window.showToast = function(msg, type = '') {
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
};
