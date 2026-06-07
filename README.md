# EduTech — Plataforma de Aprendizaje Colaborativo

**Corporación Universitaria Iberoamericana · Análisis y Diseño · Sexto Semestre · 2026**  
Docente: Tatiana Cabrera

---

## 👥 Equipo

| Nombre | Rol |
|--------|-----|
| Zharick Vanessa Perdomo Ortega | Líder de Proyecto |
| Salome Ramírez Sánchez | UX Designer |
| Ángel Santiago Zarta Sarmiento | UI Designer |
| Angela Vanessa Zamora Cuan | QA Engineer |



## 🔑 Cuentas de prueba

| Rol | Email | Contraseña |
|-----|-------|------------|
| Estudiante | `estudiante@ibero.edu.co` | `estudiante123` |
| Docente | `docente@ibero.edu.co` | `docente123` |
| Admin | `admin@ibero.edu.co` | `admin123` |

---

## 📂 Estructura del proyecto

```
edutech/
├── index.html              ← Login (punto de entrada)
├── css/
│   ├── main.css            ← Variables CSS, reset, componentes globales
│   ├── auth.css            ← Estilos de autenticación
│   └── dashboard.css       ← Estilos del dashboard
├── js/
│   ├── data.js             ← Store de datos en memoria
│   ├── auth.js             ← Lógica de autenticación
│   └── app.js              ← Lógica principal de la app
└── pages/
    ├── dashboard.html      ← Aplicación principal (SPA)
    ├── tests.html          ← Panel de pruebas QA
    └── docs.html           ← Documentación final consolidada
```

---

## ✅ Funcionalidades MVP

- **Autenticación:** Login, registro, recuperación de contraseña, roles diferenciados
- **Dashboard:** Estadísticas en tiempo real según rol, tareas próximas, mensajes recientes
- **Actividades:** Crear (docente), entregar (estudiante), seguimiento de estados, calificaciones
- **Mensajería:** Chat interno con historial, confirmación de envío
- **Notificaciones:** Alertas de nuevas tareas, calificaciones y mensajes
- **Calificaciones:** Progreso académico por materia con gráficos de anillo
- **Gestión de estudiantes:** Vista del docente con tabla, filtros y exportación
- **Cursos:** Panel de todos los cursos activos
- **Perfil:** Edición de datos personales y cambio de contraseña
- **Configuración:** Preferencias de notificaciones y apariencia

---

## 🧪 Pruebas

Abre `/pages/tests.html` para ejecutar:
- **12 pruebas unitarias** (auth, utils, data, UI)
- **8 pruebas de integración** (flujos completos)
- **8 pruebas E2E / interacción** (verificadas con Maze)

---

## 🎨 Diseño

- **UI Kit en Figma:** https://www.figma.com/design/2usiARCeKJhytVqXbhNEY1/UI-Kit-Analisis
- **Wireframes en Figma:** https://www.figma.com/design/T89Ap5h4e9Q6nG1K174Upj/Untitled
- **Mapas en Miro:** https://miro.com/app/board/uXjVGncXXyY=/
- **Gestión de sprints (Jira):** https://santiagozarta23.atlassian.net/jira/software/projects/SCRUM/summary

---

## 📊 Resultados de usabilidad (Maze)

| Flujo | Éxito | Drop-off | Misclick |
|-------|-------|----------|----------|
| Iniciar Sesión | 100% | 0% | 41.2% |
| Nueva Tarea | 100% | 0% | 34% |
| Entregar Tarea | 60% | 40% | 28.6% |

Las mejoras detectadas están todas implementadas en el MVP final.

---

*EduTech — "La base de una sociedad es la educación"*
