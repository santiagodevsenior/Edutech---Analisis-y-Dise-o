/* ============================================================
   EduTech — Dashboard Shell Init
   (lógica inline extraída de dashboard.html)
============================================================ */

document.addEventListener('DOMContentLoaded', () => {
  setTimeout(() => {
    if (!currentUser) return;

    // Saludo dinámico según hora
    const hour = new Date().getHours();
    const greeting = hour < 12 ? 'Buenos días' : hour < 18 ? 'Buenas tardes' : 'Buenas noches';
    const welcome = document.getElementById('dashWelcome');
    if (welcome) welcome.textContent = `${greeting}, ${currentUser.name.split(' ')[0]} 👋`;

    // Botón "Nueva actividad" solo para docente / admin
    const dashActions        = document.getElementById('dashActions');
    const tasksHeaderActions = document.getElementById('tasksHeaderActions');
    if (currentUser.role === 'docente' || currentUser.role === 'admin') {
      if (dashActions)
        dashActions.innerHTML = `<button class="btn-primary sm" onclick="openNewTaskModal()">+ Nueva actividad</button>`;
      if (tasksHeaderActions)
        tasksHeaderActions.innerHTML = `<button class="btn-primary sm" onclick="openNewTaskModal()">+ Nueva actividad</button>`;
    }

    // Avatar en la topbar
    const headerAvatar = document.getElementById('headerAvatar');
    if (headerAvatar) {
      headerAvatar.innerHTML = `<div class="user-avatar ${currentUser.avatarColor}" style="width:32px;height:32px;font-size:.75rem;cursor:pointer">${currentUser.avatar}</div>`;
    }

    updateNavBadges();
  }, 50);
});

/* Búsqueda global — filtra tareas por título o código de curso */
function handleSearch(query) {
  if (!query) return;
  const tasks = EduTechData.tasks.filter(t =>
    t.title.toLowerCase().includes(query.toLowerCase()) ||
    t.courseCode.toLowerCase().includes(query.toLowerCase())
  );
  if (tasks.length > 0) {
    navigate('tasks');
    setTimeout(() => {
      document.getElementById('tasksGrid').innerHTML = tasks.map(t => {
        const c = EduTechData.courses.find(c => c.id === t.course);
        return `<div class="task-card" onclick="openTaskDetail(event,'${t.id}')">
          <div class="task-card-course">${c?.icon} ${t.courseCode}</div>
          <div class="task-card-title">${t.title}</div>
          <div class="task-card-desc">${t.desc.substring(0, 80)}...</div>
          <div class="task-card-footer"><span>📅 ${formatDate(t.due)}</span>${badgeStatus(t.status)}</div>
        </div>`;
      }).join('');
    }, 100);
  }
}
