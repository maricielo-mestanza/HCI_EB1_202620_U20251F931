# Ciudad en Movimiento 🚌🌿

Aplicación web interactiva **responsive** orientada a fomentar el uso eficiente, seguro y accesible del transporte urbano, acompañando a las personas **antes de iniciar su trayecto**, **durante su recorrido** y **al llegar a su destino**.

---

## 🎯 Segmentos Objetivo Cubiertos

1. **Jóvenes estudiantes (20 a 30 años):** Vista principal de bienvenida (*"¡Hola, Maricielo!"*), tarifa universitaria (medio pasaje), buscador ágil con autocompletado, destinos frecuentes, alertas en tiempo real y compartir trayecto.
2. **Adultos trabajadores (40 a más años):** Espacio dedicado con **botones amplios para agrandar (`A+`), normalizar (`A`) y achicar (`A-`) el tamaño de letra**, selector de **Modo Claro y Modo Oscuro**, **Alto Contraste**, rutas directas hacia el trabajo sin transbordos y guía por voz.
3. **Administradores de la Gerencia de Transporte y Movilidad Sostenible:** Panel de monitoreo y mantenimiento en tiempo real para gestionar incidentes en vías (sincronizados al instante con los ciudadanos), mantenimiento de paraderos accesibles y diagnóstico de la plataforma.

---

## 🎨 Paleta de Colores — Regla 60-30-10

| Proporción | Color | Uso principal en la interfaz | Variables CSS |
| :--- | :--- | :--- | :--- |
| **60% Dominante** | **Verde Agua** | Fondos suaves, superficies de lectura, tarjetas base e identidad de movilidad sostenible | `--aqua-bg`, `--aqua-surface`, `--aqua-primary` |
| **30% Secundario** | **Azul Marino** | Encabezado global, navegación principal/móvil, tipografía de alto contraste y botones secundarios | `--navy-900`, `--navy-800`, `--navy-700` |
| **10% Acento** | **Tonos Naranjas** | Botones de acción principal (CTA), progreso activo, alertas viales e indicadores clave | `--orange-500`, `--orange-600`, `--orange-100` |

---

## 🧠 Principios HCI / UX Aplicados en Todas las Pantallas

- **Diseño Inclusivo:** Escalado tipográfico (`A-` / `A+`), Modo Claro / Oscuro, Alto Contraste (WCAG AA/AAA), lectura en voz alta mediante `Web Speech API`, enlace *"Saltar al contenido principal"*, atributos `ARIA` y filtros de accesibilidad física (rampa/ascensor).
- **Principios de Usabilidad (Nielsen):** Visibilidad del estado del sistema (*Antes → Durante → Al llegar* y estado de red en vivo), control y libertad del usuario (volver, restablecer filtros, cancelar con confirmación), prevención de errores y ayuda contextual siempre visible.
- **Arquitectura de Información:** Navegación global coherente (escritorio + barra táctil inferior móvil), migas de pan (*breadcrumbs*) dinámicas, buscador central y separación clara por perfil y tarea.
- **Diseño de Interacción (IxD):** Retroalimentación inmediata con notificaciones *toast*, objetivos táctiles generosos (Ley de Fitts ≥ 44 px), progresión controlada de la información (Ley de Hick) y modales cerrables con tecla `ESC`.

---

## 📁 Estructura del Proyecto

```text
ciudad-en-movimiento/
├── index.html          # Estructura semántica HTML5 de las 5 vistas y modales accesibles
├── README.md           # Documentación del proyecto y guía de despliegue
├── css/
│   └── styles.css      # Estilos responsive, regla 60-30-10, modo claro/oscuro y alto contraste
├── js/
│   ├── data.js         # Catálogo de lugares, rutas, historial detallado, incidentes y paraderos
│   └── app.js          # Lógica interactiva, flujo Antes-Durante-Llegada, accesibilidad y Gerencia
└── assets/
    └── logo.svg        # Logotipo vectorial de Ciudad en Movimiento
```

---

## 🚀 Cómo probar localmente

1. Descomprime el archivo `ciudad-en-movimiento.zip`.
2. Abre la carpeta `ciudad-en-movimiento` y haz doble clic en `index.html` para abrirlo en tu navegador (Chrome, Edge, Firefox o Safari).
3. No requiere instalación de dependencias ni servidor backend.

---

## 🌐 Cómo desplegar en GitHub Pages

1. Crea un repositorio **público** en GitHub (por ejemplo: `ciudad-en-movimiento`).
2. Sube a la raíz del repositorio los archivos contenidos dentro de la carpeta `ciudad-en-movimiento/` (`index.html`, `README.md`, `css/`, `js/`, `assets/`).
3. En GitHub, ve a **Settings → Pages**.
4. En **Build and deployment → Source**, elige **Deploy from a branch**, selecciona la rama `main` y la carpeta `/ (root)`, y pulsa **Save**.
5. Espera 1–2 minutos y abre la URL pública generada (`https://<tu-usuario>.github.io/ciudad-en-movimiento/`).
