/* ============================================================
   EduTech — App Data Store
============================================================ */

window.EduTechData = {

  // ===== Courses =====
  courses: [
    { id:'c1', name:'Cálculo Diferencial',   code:'MAT-301', teacher:'Carlos Martínez', color:'#6366F1', students:28, icon:'📐' },
    { id:'c2', name:'Inglés Técnico',         code:'ING-201', teacher:'Carlos Martínez', color:'#06B6D4', students:32, icon:'📖' },
    { id:'c3', name:'Programación Web',       code:'SIS-401', teacher:'Diana Rojas',     color:'#22C55E', students:25, icon:'💻' },
    { id:'c4', name:'Estadística Aplicada',   code:'MAT-402', teacher:'Luis Parra',      color:'#F59E0B', students:30, icon:'📊' },
  ],

  // ===== Tasks =====
  tasks: [
    { id:'t1', title:'Taller de límites y continuidad', course:'c1', courseCode:'MAT-301',
      desc:'Resolver los 20 ejercicios del capítulo 3 sobre límites, incluyendo ejercicios de evaluación directa, forma indeterminada y límites al infinito.',
      due:'2026-06-10', status:'pending', priority:'urgent', points:50,
      attachments:[], assignedTo:'all', createdBy:'u2', submissions:12 },
    { id:'t2', title:'Redacción técnica — Cover letter', course:'c2', courseCode:'ING-201',
      desc:'Escribir una carta de presentación profesional en inglés para una empresa de tecnología de mínimo 300 palabras.',
      due:'2026-06-14', status:'submitted', priority:'soon', points:30,
      attachments:[], assignedTo:'all', createdBy:'u2', submissions:28 },
    { id:'t3', title:'Proyecto final: App de tareas', course:'c3', courseCode:'SIS-401',
      desc:'Desarrollar una aplicación web de gestión de tareas con HTML, CSS y JavaScript. Incluir CRUD completo y diseño responsivo.',
      due:'2026-06-22', status:'pending', priority:'ok', points:100,
      attachments:[], assignedTo:'all', createdBy:'u3', submissions:5 },
    { id:'t4', title:'Quiz estadística descriptiva', course:'c4', courseCode:'MAT-402',
      desc:'Cuestionario de 15 preguntas sobre medidas de tendencia central y dispersión.',
      due:'2026-06-08', status:'overdue', priority:'urgent', points:20,
      attachments:[], assignedTo:'all', createdBy:'u3', submissions:18 },
    { id:'t5', title:'Derivadas e integrales — Taller 2', course:'c1', courseCode:'MAT-301',
      desc:'Ejercicios prácticos sobre derivación implícita, regla de la cadena y aplicaciones.',
      due:'2026-06-28', status:'pending', priority:'ok', points:40,
      attachments:[], assignedTo:'all', createdBy:'u2', submissions:0 },
    { id:'t6', title:'Presentación oral técnica', course:'c2', courseCode:'ING-201',
      desc:'Exposición de 5 minutos sobre un tema tecnológico de interés. Se evaluará pronunciación, fluidez y contenido.',
      due:'2026-06-18', status:'graded', grade:'4.5', priority:'soon', points:30,
      attachments:[], assignedTo:'all', createdBy:'u2', submissions:28 },
  ],

  // ===== Conversations =====
  conversations: [
    { id:'conv1', participants:['u1','u2'], name:'Carlos Martínez', role:'Docente · Cálculo',
      avatar:'CM', avatarColor:'secondary', unread:2,
      messages:[
        { id:'m1', sender:'u2', text:'Buenos días Laura, ¿tuviste alguna dificultad con el taller de límites?', time:'10:32', date:'Hoy' },
        { id:'m2', sender:'u1', text:'¡Buenos días profe! Sí, me costó un poco el ejercicio 15, el de la forma indeterminada 0/0.', time:'10:45', date:'Hoy' },
        { id:'m3', sender:'u2', text:'Claro, ese requiere aplicar L\'Hôpital. Te recomiendo revisar el video de la clase 8 donde lo explicamos paso a paso.', time:'10:47', date:'Hoy' },
        { id:'m4', sender:'u1', text:'Gracias profe, ya lo revisé y pude resolverlo. ¿Puedo enviar el taller mañana?', time:'11:02', date:'Hoy' },
        { id:'m5', sender:'u2', text:'Claro que sí, tienen hasta el jueves.', time:'11:05', date:'Hoy' },
      ]
    },
    { id:'conv2', participants:['u1','u3'], name:'Diana Rojas', role:'Docente · Prog. Web',
      avatar:'DR', avatarColor:'success', unread:0,
      messages:[
        { id:'m6', sender:'u3', text:'Hola, ¿ya empezaron el proyecto final?', time:'9:00', date:'Ayer' },
        { id:'m7', sender:'u1', text:'Sí profe, ya tenemos el diseño de la interfaz. Esta semana empezamos a codear.', time:'14:20', date:'Ayer' },
        { id:'m8', sender:'u3', text:'Perfecto, recuerden que deben usar al menos 3 funciones reutilizables.', time:'14:30', date:'Ayer' },
      ]
    },
    { id:'conv3', participants:['u1','u4'], name:'Grupo MAT-301', role:'Grupo · 28 estudiantes',
      avatar:'G', avatarColor:'warning', unread:5,
      messages:[
        { id:'m9',  sender:'u2',  text:'Recordatorio: mañana quiz de derivadas a las 7am. Prepárense bien!', time:'18:00', date:'Ayer' },
        { id:'m10', sender:'u1',  text:'Profe, ¿el quiz es con libro abierto?', time:'18:15', date:'Ayer' },
        { id:'m11', sender:'u2',  text:'No, es con libreta cerrada. Solo necesitan calculadora científica.', time:'18:20', date:'Ayer' },
        { id:'m12', sender:'otros', text:'¿Alguien tiene los ejercicios de la página 45?', time:'19:00', date:'Ayer' },
        { id:'m13', sender:'otros', text:'Yo los tengo, te los paso por acá.', time:'19:05', date:'Ayer' },
      ]
    },
  ],

  // ===== Notifications =====
  notifications: [
    { id:'n1', type:'task',    icon:'📚', iconBg:'#EEF2FF', title:'Nueva tarea publicada',    desc:'Carlos Martínez publicó "Derivadas e integrales — Taller 2" en Cálculo Diferencial', time:'hace 5 min',  unread:true },
    { id:'n2', type:'grade',   icon:'⭐', iconBg:'#ECFDF5', title:'Calificación recibida',    desc:'Obtuviste 4.5/5.0 en "Presentación oral técnica" de Inglés Técnico', time:'hace 1 hora', unread:true },
    { id:'n3', type:'msg',     icon:'💬', iconBg:'#ECFEFF', title:'Nuevo mensaje',             desc:'Carlos Martínez te envió un mensaje sobre el taller de límites', time:'hace 2 horas', unread:false },
    { id:'n4', type:'due',     icon:'⏰', iconBg:'#FFFBEB', title:'Tarea próxima a vencer',   desc:'"Quiz estadística descriptiva" vence en 2 días', time:'hace 3 horas',  unread:false },
    { id:'n5', type:'task',    icon:'📋', iconBg:'#EEF2FF', title:'Tarea entregada',           desc:'Tu entrega de "Redacción técnica — Cover letter" fue recibida exitosamente', time:'Ayer', unread:false },
    { id:'n6', type:'system',  icon:'🔔', iconBg:'#F8FAFC', title:'Bienvenido a EduTech',      desc:'Tu cuenta ha sido configurada correctamente. ¡Explora la plataforma!', time:'Hace 3 días', unread:false },
  ],

  // ===== Students (for teacher view) =====
  students: [
    { id:'u1', name:'Laura Gómez',     email:'laura@ibero.edu.co',  avatar:'LG', avg:4.2, delivered:5, pending:1, courses:['c1','c2'] },
    { id:'s2', name:'Miguel Torres',   email:'miguel@ibero.edu.co', avatar:'MT', avg:3.8, delivered:4, pending:2, courses:['c1','c2'] },
    { id:'s3', name:'Sofía Ruiz',      email:'sofia@ibero.edu.co',  avatar:'SR', avg:4.7, delivered:6, pending:0, courses:['c1','c2'] },
    { id:'s4', name:'Andrés Pérez',    email:'andres@ibero.edu.co', avatar:'AP', avg:3.5, delivered:3, pending:3, courses:['c1'] },
    { id:'s5', name:'Valentina Luna',  email:'vale@ibero.edu.co',   avatar:'VL', avg:4.9, delivered:6, pending:0, courses:['c2'] },
    { id:'s6', name:'Diego Morales',   email:'diego@ibero.edu.co',  avatar:'DM', avg:4.1, delivered:5, pending:1, courses:['c1','c2'] },
  ],
};

// ===== Session helpers =====
window.EduTechAuth = {
  getUser() {
    try {
      const raw = sessionStorage.getItem('edutech_user') || localStorage.getItem('edutech_user');
      return raw ? JSON.parse(raw) : null;
    } catch { return null; }
  },
  logout() {
    sessionStorage.removeItem('edutech_user');
    localStorage.removeItem('edutech_user');
    window.location.href = '../index.html';
  },
  requireAuth() {
    const user = this.getUser();
    if (!user) { window.location.href = '../index.html'; return null; }
    return user;
  }
};
