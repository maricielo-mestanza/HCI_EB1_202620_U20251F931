/**
 * CIUDAD EN MOVIMIENTO - Lógica de Interacción y Accesibilidad
 * Maneja:
 *  - Flujo integral: Antes (Planificar) -> Durante (En recorrido) -> Al llegar (Confirmación)
 *  - Buscador de lugares con autocompletado y filtros inclusivos
 *  - Apartado de Rutas Pasadas con información completa (incidentes, tarifas, paraderos)
 *  - Segmento Adultos 40+ con controles A-/A+, Modo Claro/Oscuro y Alto Contraste
 *  - Panel de Administradores (Gerencia de Transporte y Movilidad Sostenible)
 *  - Lectura en voz alta (Web Speech API) y persistencia en localStorage
 */

(function () {
  "use strict";

  const STORAGE_KEY = "ciudadEnMovimiento_state_v1";

  const state = {
    currentView: "inicio",
    segment: "joven", // 'joven' | 'adulto' | 'admin'
    theme: "light",   // 'light' | 'dark'
    contrast: "normal", // 'normal' | 'high'
    fontScale: 1,     // 0.85 a 1.35
    searchQuery: "",
    activeFilter: "todas",
    activeTrip: null, // { route, stopIndex, completed, rating, safeNotified }
    routes: structuredClone(INITIAL_DATA.routes),
    pastRoutes: structuredClone(INITIAL_DATA.pastRoutes),
    incidents: structuredClone(INITIAL_DATA.incidents),
    maintenanceStops: structuredClone(INITIAL_DATA.maintenanceStops),
    selectedPastRouteId: null
  };

  /* --------------------------------------------------------------------------
     PERSISTENCIA Y ACCESIBILIDAD VISUAL
     -------------------------------------------------------------------------- */
  function loadPreferences() {
    try {
      const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || "null");
      if (!saved) return;
      if (saved.theme) state.theme = saved.theme;
      if (saved.contrast) state.contrast = saved.contrast;
      if (typeof saved.fontScale === "number") state.fontScale = saved.fontScale;
      if (Array.isArray(saved.pastRoutes)) state.pastRoutes = saved.pastRoutes;
      if (Array.isArray(saved.incidents)) state.incidents = saved.incidents;
    } catch (_) {
      // Ignorar si localStorage no está disponible
    }
  }

  function savePreferences() {
    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({
          theme: state.theme,
          contrast: state.contrast,
          fontScale: state.fontScale,
          pastRoutes: state.pastRoutes,
          incidents: state.incidents
        })
      );
    } catch (_) {
      // Ignorar si almacenamiento está lleno o bloqueado
    }
  }

  function applyVisualSettings() {
    document.documentElement.setAttribute("data-theme", state.theme);
    document.documentElement.setAttribute("data-contrast", state.contrast);
    document.documentElement.style.setProperty("--font-scale", String(state.fontScale));

    const themeIcon = document.getElementById("theme-icon");
    if (themeIcon) themeIcon.textContent = state.theme === "dark" ? "☀️" : "🌙";

    const scaleDisplay = document.getElementById("font-scale-display");
    if (scaleDisplay) scaleDisplay.textContent = `${Math.round(state.fontScale * 100)}%`;

    const btnLight = document.getElementById("btn-adult-light");
    const btnDark = document.getElementById("btn-adult-dark");
    if (btnLight && btnDark) {
      btnLight.classList.toggle("active", state.theme === "light");
      btnLight.setAttribute("aria-pressed", String(state.theme === "light"));
      btnDark.classList.toggle("active", state.theme === "dark");
      btnDark.setAttribute("aria-pressed", String(state.theme === "dark"));
    }

    const contrastButtons = [
      document.getElementById("btn-global-contrast"),
      document.getElementById("btn-adult-contrast")
    ];
    contrastButtons.forEach((btn) => {
      if (btn) btn.setAttribute("aria-pressed", String(state.contrast === "high"));
    });
  }

  function changeFontScale(delta, reset = false) {
    if (reset) {
      state.fontScale = 1;
    } else {
      state.fontScale = Math.min(1.35, Math.max(0.85, +(state.fontScale + delta).toFixed(2)));
    }
    applyVisualSettings();
    savePreferences();
    const pct = Math.round(state.fontScale * 100);
    showToast(`Tamaño de texto ajustado al ${pct}%.`);
  }

  function setTheme(theme) {
    state.theme = theme;
    applyVisualSettings();
    savePreferences();
    showToast(theme === "dark" ? "Modo Oscuro activado para mayor descanso visual." : "Modo Claro activado.");
  }

  function toggleContrast() {
    state.contrast = state.contrast === "high" ? "normal" : "high";
    applyVisualSettings();
    savePreferences();
    showToast(state.contrast === "high" ? "Modo Alto Contraste activado." : "Contraste estándar restablecido.");
  }

  /* --------------------------------------------------------------------------
     NOTIFICACIONES TOAST & LECTURA POR VOZ (Web Speech API)
     -------------------------------------------------------------------------- */
  function announceSR(message) {
    const sr = document.getElementById("sr-announcer");
    if (sr) sr.textContent = message;
  }

  function showToast(message) {
    announceSR(message);
    const container = document.getElementById("toast-container");
    if (!container) return;
    const toast = document.createElement("div");
    toast.className = "toast";
    toast.textContent = message;
    container.appendChild(toast);
    setTimeout(() => {
      toast.remove();
    }, 3600);
  }

  function speakText(text) {
    if (!("speechSynthesis" in window)) {
      showToast("Tu navegador no soporta lectura por voz.");
      return;
    }
    window.speechSynthesis.cancel();
    const utter = new SpeechSynthesisUtterance(text);
    utter.lang = "es-PE";
    utter.rate = state.segment === "adulto" ? 0.95 : 1.02;
    window.speechSynthesis.speak(utter);
    showToast("🔊 Reproduciendo guía en voz alta...");
  }

  /* --------------------------------------------------------------------------
     NAVEGACIÓN Y SEGMENTOS OBJETIVO
     -------------------------------------------------------------------------- */
  const VIEW_LABELS = {
    inicio: "Inicio (Antes del trayecto)",
    viaje: "Mi Trayecto (Durante y Al llegar)",
    pasadas: "Rutas Pasadas (Historial detallado)",
    adultos: "Espacio Adultos 40+ (Accesibilidad y Trabajo)",
    gerencia: "Panel Gerencia de Transporte y Movilidad Sostenible"
  };

  function navigateTo(viewId) {
    state.currentView = viewId;

    document.querySelectorAll(".view").forEach((sec) => {
      const isTarget = sec.id === `view-${viewId}`;
      sec.classList.toggle("hidden", !isTarget);
      sec.classList.toggle("active", isTarget);
    });

    document.querySelectorAll("[data-nav]").forEach((btn) => {
      const isTarget = btn.dataset.nav === viewId;
      if (btn.classList.contains("nav-link") || btn.classList.contains("mnav-btn")) {
        btn.classList.toggle("active", isTarget);
        if (isTarget) btn.setAttribute("aria-current", "page");
        else btn.removeAttribute("aria-current");
      }
    });

    const bc = document.getElementById("breadcrumb-current");
    if (bc) bc.textContent = VIEW_LABELS[viewId] || viewId;

    if (viewId === "pasadas") renderPastRoutes();
    if (viewId === "viaje") renderActiveTrip();
    if (viewId === "adultos") renderAdultWorkRoutes();
    if (viewId === "gerencia") renderAdminDashboard();

    window.scrollTo({ top: 0, behavior: "smooth" });
    announceSR(`Sección abierta: ${VIEW_LABELS[viewId] || viewId}`);
  }

  function setSegment(segment) {
    state.segment = segment;
    document.querySelectorAll(".seg-btn").forEach((btn) => {
      const active = btn.dataset.segment === segment;
      btn.classList.toggle("active", active);
      btn.setAttribute("aria-pressed", String(active));
    });

    const tag = document.getElementById("hero-segment-tag");
    const subtitle = document.getElementById("hero-subtitle");

    if (segment === "joven") {
      if (tag) tag.textContent = "🎓 Perfil Joven Estudiante (20-30 años) · Medio pasaje universitario activo";
      if (subtitle) {
        subtitle.innerHTML =
          "Te acompañamos <strong>antes</strong> de salir, <strong>durante</strong> tu recorrido y <strong>al llegar</strong> a tus clases o actividades de forma rápida y segura.";
      }
      navigateTo("inicio");
    } else if (segment === "adulto") {
      if (tag) tag.textContent = "💼 Perfil Adultos (40+ años) · Rutas directas al trabajo y lectura ampliada";
      if (subtitle) {
        subtitle.innerHTML =
          "Planifica tus rutas hacia el trabajo con <strong>letras ajustables</strong>, <strong>modo claro/oscuro</strong> y paraderos accesibles sin estrés.";
      }
      if (state.fontScale < 1.1) {
        state.fontScale = 1.1;
        applyVisualSettings();
      }
      navigateTo("adultos");
    } else if (segment === "admin") {
      if (tag) tag.textContent = "🛡️ Perfil Gerencia de Transporte y Movilidad Sostenible";
      navigateTo("gerencia");
    }

    renderRoutes();
    showToast(`Perfil cambiado a: ${segment === "joven" ? "Jóvenes (20-30)" : segment === "adulto" ? "Adultos (40+)" : "Gerencia de Transporte"}.`);
  }

  /* --------------------------------------------------------------------------
     PANTALLA 1: BUSCADOR, ALERTAS EN VÍAS Y RUTAS RECOMENDADAS
     -------------------------------------------------------------------------- */
  function updateSystemStatusBanner() {
    const activeCount = state.incidents.filter((i) => i.status !== "Resuelto").length;
    const text = document.getElementById("system-status-text");
    const dot = document.getElementById("system-dot");
    if (text) {
      text.textContent =
        activeCount > 0
          ? `Red de transporte operativa · ${activeCount} alerta(s) activa(s) en vías`
          : "Red de transporte 100% fluida · Sin incidentes activos";
    }
    if (dot) {
      dot.style.background = activeCount > 0 ? "#F26B1D" : "#1FA396";
    }
  }

  function renderLiveAlerts() {
    const grid = document.getElementById("live-alerts-grid");
    if (!grid) return;

    const visibleIncidents = state.incidents.slice(0, 6);
    grid.innerHTML = visibleIncidents
      .map((inc) => {
        const badgeClass =
          inc.status === "Resuelto"
            ? "badge-pill--ok"
            : inc.severity === "Alta"
            ? "badge-pill--danger"
            : inc.severity === "Media"
            ? "badge-pill--warn"
            : "badge-pill--navy";

        return `
          <article class="alert-card ${inc.status === "Resuelto" ? "resolved" : ""}">
            <div class="alert-head">
              <strong>${escapeHTML(inc.type)}</strong>
              <span class="badge-pill ${badgeClass}">${escapeHTML(inc.status)} · ${escapeHTML(inc.severity)}</span>
            </div>
            <p class="mb-sm"><strong>Vía:</strong> ${escapeHTML(inc.via)}</p>
            <p class="muted-text" style="margin-bottom:6px;">${escapeHTML(inc.detail)}</p>
            <small class="muted-text">Actualizado: ${escapeHTML(inc.reportedAt)}</small>
          </article>
        `;
      })
      .join("");

    updateSystemStatusBanner();
  }

  function getIncidentById(refId) {
    if (!refId) return null;
    const inc = state.incidents.find((i) => i.id === refId && i.status !== "Resuelto");
    return inc || null;
  }

  function getFilteredRoutes() {
    const q = state.searchQuery.trim().toLowerCase();
    return state.routes.filter((r) => {
      const matchesQuery =
        !q ||
        r.destination.toLowerCase().includes(q) ||
        r.line.toLowerCase().includes(q) ||
        r.stops.some((s) => s.name.toLowerCase().includes(q));

      if (!matchesQuery) return false;

      if (state.activeFilter === "accesible") return r.accessible;
      if (state.activeFilter === "economica") return r.fareAdult <= 2.4;
      if (state.activeFilter === "segura") return !getIncidentById(r.incidentRef);
      if (state.activeFilter === "directa") return r.transfers === 0;
      return true;
    });
  }

  function renderRouteCardHTML(route) {
    const isStudent = state.segment === "joven";
    const fare = isStudent ? route.fareStudent : route.fareAdult;
    const fareLabel = isStudent ? "Tarifa Universitaria" : "Tarifa Adulto";
    const activeInc = getIncidentById(route.incidentRef);

    return `
      <article class="route-card">
        <div>
          <div class="route-top">
            <div>
              <span class="badge-pill badge-pill--navy">${escapeHTML(route.mode)}</span>
              <h3 class="route-line mt-xs">${escapeHTML(route.destination)}</h3>
              <p class="muted-text" style="margin-bottom:8px;">${escapeHTML(route.line)}</p>
            </div>
            <div class="route-fare">
              S/ ${fare.toFixed(2)}
              <small>${fareLabel}</small>
            </div>
          </div>

          <div class="route-meta-row">
            <span class="meta-tag">⏱️ ${route.durationMin} min</span>
            <span class="meta-tag">📏 ${route.distanceKm} km</span>
            <span class="meta-tag">${route.transfers === 0 ? "⚡ Directo" : `🔄 ${route.transfers} transbordo`}</span>
            <span class="meta-tag">${route.accessible ? "♿ Accesible" : "🚶 Estándar"}</span>
            <span class="meta-tag">🛡️ ${escapeHTML(route.safetyScore)}</span>
          </div>

          <div class="route-stops-preview mt-sm">
            <strong>Paraderos (${route.stops.length}):</strong>
            ${route.stops.map((s) => escapeHTML(s.name)).join(" → ")}
          </div>

          <p class="muted-text mt-xs" style="font-size:0.84rem; margin-bottom:6px;">
            <strong>Accesibilidad y confort:</strong> ${escapeHTML(route.accessibilityDetail)} (${escapeHTML(route.comfort)}).
          </p>

          ${
            activeInc
              ? `<div class="route-incident-note">⚠️ Incidente activo: ${escapeHTML(activeInc.type)} en ${escapeHTML(activeInc.via)} (${escapeHTML(activeInc.severity)}).</div>`
              : `<div class="badge-pill badge-pill--ok mt-xs">✅ Vía despejada sin incidentes reportados</div>`
          }
        </div>

        <div class="route-actions">
          <button type="button" class="btn btn-cta flex-1" data-start-route="${route.id}">
            <span aria-hidden="true">🚀</span> Iniciar trayecto
          </button>
          <button type="button" class="btn btn-outline btn-sm" data-speak-route="${route.id}" aria-label="Escuchar detalles de la ruta hacia ${escapeHTML(route.destination)}">
            <span aria-hidden="true">🔊</span> Escuchar
          </button>
        </div>
      </article>
    `;
  }

  function renderRoutes() {
    const container = document.getElementById("routes-container");
    const meta = document.getElementById("routes-results-meta");
    if (!container) return;

    const list = getFilteredRoutes();
    if (meta) {
      meta.textContent = state.searchQuery
        ? `Se encontraron ${list.length} ruta(s) para "${state.searchQuery}".`
        : `Mostrando ${list.length} ruta(s) disponibles desde tu punto de partida.`;
    }

    if (list.length === 0) {
      container.innerHTML = `
        <div class="card empty-state" style="grid-column: 1 / -1;">
          <h3>No encontramos rutas con esos filtros</h3>
          <p class="muted-text">Prueba quitando algún filtro o seleccionando uno de los destinos frecuentes.</p>
          <button type="button" class="btn btn-secondary" id="btn-inline-reset">Ver todas las rutas</button>
        </div>
      `;
      const inlineReset = document.getElementById("btn-inline-reset");
      if (inlineReset) inlineReset.addEventListener("click", resetSearchFilters);
      return;
    }

    container.innerHTML = list.map(renderRouteCardHTML).join("");
  }

  function renderAdultWorkRoutes() {
    const container = document.getElementById("adult-work-routes");
    if (!container) return;
    const workRoutes = state.routes.filter((r) => r.segmentFocus.includes("adulto") && r.accessible);
    container.innerHTML = workRoutes.map(renderRouteCardHTML).join("");
  }

  function renderSuggestions(query) {
    const listEl = document.getElementById("destination-suggestions");
    if (!listEl) return;
    const q = query.trim().toLowerCase();
    if (!q) {
      listEl.classList.add("hidden");
      return;
    }

    const matches = INITIAL_DATA.places.filter(
      (p) => p.name.toLowerCase().includes(q) || p.district.toLowerCase().includes(q) || p.tag.toLowerCase().includes(q)
    );

    if (matches.length === 0) {
      listEl.classList.add("hidden");
      return;
    }

    listEl.innerHTML = matches
      .map(
        (p) => `
        <li role="option">
          <button type="button" data-pick-place="${escapeHTML(p.name)}">
            <span><strong>${escapeHTML(p.name)}</strong> · ${escapeHTML(p.district)}</span>
            <span class="badge-pill badge-pill--navy">${escapeHTML(p.tag)}</span>
          </button>
        </li>
      `
      )
      .join("");
    listEl.classList.remove("hidden");
  }

  function resetSearchFilters() {
    state.searchQuery = "";
    state.activeFilter = "todas";
    const destInput = document.getElementById("destination-input");
    if (destInput) destInput.value = "";
    document.querySelectorAll(".chip").forEach((c) => {
      const isAll = c.dataset.filter === "todas";
      c.classList.toggle("active", isAll);
      c.setAttribute("aria-pressed", String(isAll));
    });
    renderRoutes();
    showToast("Filtros restablecidos.");
  }

  /* --------------------------------------------------------------------------
     PANTALLA 2: FLUJO DURANTE EL RECORRIDO Y AL LLEGAR AL DESTINO
     -------------------------------------------------------------------------- */
  function updateStepperUI(stage) {
    document.querySelectorAll(".step-item").forEach((el) => {
      el.classList.toggle("active", el.dataset.step === stage);
    });
  }

  function startTrip(routeId) {
    const route = state.routes.find((r) => r.id === routeId);
    if (!route) return;

    const originInput = document.getElementById("origin-input");
    state.activeTrip = {
      route,
      origin: originInput ? originInput.value.trim() || INITIAL_DATA.user.defaultOrigin : INITIAL_DATA.user.defaultOrigin,
      stopIndex: 0,
      completed: false,
      rating: "😊 Excelente y seguro",
      safeNotified: false,
      startedAt: new Date()
    };

    const badge = document.getElementById("nav-trip-badge");
    if (badge) badge.classList.remove("hidden");
    updateStepperUI("durante");
    navigateTo("viaje");
    showToast(`Trayecto iniciado hacia ${route.destination}. Te acompañamos en vivo.`);
  }

  function renderActiveTrip() {
    const emptyEl = document.getElementById("trip-empty-state");
    const activeEl = document.getElementById("trip-active-panel");
    const arrivalEl = document.getElementById("trip-arrival-panel");

    if (!state.activeTrip) {
      emptyEl.classList.remove("hidden");
      activeEl.classList.add("hidden");
      arrivalEl.classList.add("hidden");
      updateStepperUI("antes");
      return;
    }

    emptyEl.classList.add("hidden");

    const { route, stopIndex, completed, origin } = state.activeTrip;
    const isStudent = state.segment === "joven";
    const fare = isStudent ? route.fareStudent : route.fareAdult;

    if (completed) {
      activeEl.classList.add("hidden");
      arrivalEl.classList.remove("hidden");
      updateStepperUI("llegada");

      document.getElementById("arrival-title").textContent = `¡Has llegado a ${route.destination}, ${INITIAL_DATA.user.name}!`;
      document.getElementById("arrival-summary").textContent =
        `Recorrido completado en ${route.line} desde ${origin}.`;

      const co2 = +(route.distanceKm * 0.16).toFixed(1);
      document.getElementById("arrival-metrics").innerHTML = `
        <div class="metric-box"><span>Tiempo total</span><strong>${route.durationMin} min</strong></div>
        <div class="metric-box"><span>Tarifa pagada</span><strong>S/ ${fare.toFixed(2)}</strong></div>
        <div class="metric-box"><span>Paraderos recorridos</span><strong>${route.stops.length}</strong></div>
        <div class="metric-box"><span>CO₂ ahorrado</span><strong>${co2} kg 🌿</strong></div>
      `;
      return;
    }

    arrivalEl.classList.add("hidden");
    activeEl.classList.remove("hidden");
    updateStepperUI("durante");

    const totalStops = route.stops.length;
    const pct = Math.round(((stopIndex + 1) / totalStops) * 100);
    const remainingMin = Math.max(2, Math.round(route.durationMin * (1 - stopIndex / totalStops)));

    document.getElementById("active-route-title").textContent = `${route.destination} (${route.line})`;
    document.getElementById("active-route-meta").textContent = `Origen: ${origin} · Modo: ${route.mode}`;
    document.getElementById("active-eta-min").textContent = `${remainingMin} min`;
    document.getElementById("progress-stop-label").textContent = `Paradero ${stopIndex + 1} de ${totalStops}: ${route.stops[stopIndex].name}`;
    document.getElementById("progress-percent").textContent = `${pct}%`;

    const bar = document.getElementById("trip-progressbar");
    const fill = document.getElementById("trip-progress-fill");
    if (bar) bar.setAttribute("aria-valuenow", String(pct));
    if (fill) fill.style.width = `${pct}%`;

    const btnNext = document.getElementById("btn-next-stop");
    if (btnNext) {
      btnNext.innerHTML =
        stopIndex >= totalStops - 1
          ? `<span aria-hidden="true">🏁</span> Confirmar llegada al destino`
          : `<span aria-hidden="true">➡️</span> Avanzar al siguiente paradero`;
    }

    document.getElementById("active-stops-list").innerHTML = route.stops
      .map((stop, idx) => {
        const cls = idx < stopIndex ? "done" : idx === stopIndex ? "current" : "";
        const statusLabel = idx < stopIndex ? "✅ Pasado" : idx === stopIndex ? "📍 Aquí estás" : "⏳ Próximo";
        return `
          <li class="stop-node ${cls}">
            <div>
              <strong>${idx + 1}. ${escapeHTML(stop.name)}</strong>
              <div class="muted-text" style="font-size:0.84rem;">♿ ${escapeHTML(stop.access)}</div>
            </div>
            <div style="text-align:right;">
              <span class="badge-pill ${idx === stopIndex ? "badge-pill--orange" : "badge-pill--navy"}">${statusLabel}</span>
              <div class="muted-text" style="font-size:0.8rem;">${escapeHTML(stop.time)}</div>
            </div>
          </li>
        `;
      })
      .join("");

    document.getElementById("active-trip-details").innerHTML = `
      <dt>Tarifa:</dt><dd>S/ ${fare.toFixed(2)} (${isStudent ? "Universitaria" : "Adulto"})</dd>
      <dt>Distancia:</dt><dd>${route.distanceKm} km</dd>
      <dt>Accesibilidad:</dt><dd>${escapeHTML(route.accessibilityDetail)}</dd>
      <dt>Seguridad:</dt><dd>${escapeHTML(route.safetyScore)}</dd>
    `;

    const activeInc = getIncidentById(route.incidentRef);
    document.getElementById("active-trip-incidents").innerHTML = activeInc
      ? `<div class="route-incident-note">⚠️ <strong>${escapeHTML(activeInc.type)}</strong> en ${escapeHTML(activeInc.via)}: ${escapeHTML(activeInc.detail)}</div>`
      : `<div class="badge-pill badge-pill--ok">✅ Tu recorrido avanza sin incidentes en la vía.</div>`;
  }

  function advanceTripStop() {
    if (!state.activeTrip) return;
    const total = state.activeTrip.route.stops.length;
    if (state.activeTrip.stopIndex < total - 1) {
      state.activeTrip.stopIndex += 1;
      const currentStop = state.activeTrip.route.stops[state.activeTrip.stopIndex];
      showToast(`Siguiente paradero: ${currentStop.name}`);
      const prefVoice = document.getElementById("pref-voice-stops");
      if (state.segment === "adulto" && prefVoice && prefVoice.checked) {
        speakText(`Atención, te acercas a ${currentStop.name}. ${currentStop.access}`);
      }
    } else {
      state.activeTrip.completed = true;
      showToast("🎉 ¡Llegaste a tu destino! Confirma tu llegada segura.");
    }
    renderActiveTrip();
  }

  function saveCompletedTripToHistory() {
    if (!state.activeTrip) return;
    const { route, origin, rating } = state.activeTrip;
    const isStudent = state.segment === "joven";
    const activeInc = getIncidentById(route.incidentRef);

    const newRecord = {
      id: `HIST-${Date.now().toString().slice(-4)}`,
      date: "Hoy · Recién finalizado",
      origin,
      destination: route.destination,
      line: route.line,
      durationMin: route.durationMin,
      fareType: isStudent ? "Universitaria" : "Adulto",
      fareAmount: isStudent ? route.fareStudent : route.fareAdult,
      paymentMethod: isStudent ? "Tarjeta Lima Pass (Medio Pasaje)" : "Tarjeta Integrada",
      stops: route.stops.map((s, idx) =>
        idx === 0 ? `Subida: ${s.name} (${s.access})` : idx === route.stops.length - 1 ? `Bajada: ${s.name}` : `Paso: ${s.name}`
      ),
      incidents: activeInc
        ? [
            {
              type: activeInc.type,
              severity: activeInc.severity,
              location: activeInc.via,
              detail: activeInc.detail
            }
          ]
        : [],
      rating,
      co2SavedKg: +(route.distanceKm * 0.16).toFixed(1)
    };

    state.pastRoutes.unshift(newRecord);
    state.activeTrip = null;
    savePreferences();

    const badge = document.getElementById("nav-trip-badge");
    if (badge) badge.classList.add("hidden");

    showToast("Trayecto guardado en tu historial de Rutas Pasadas.");
    navigateTo("pasadas");
  }

  /* --------------------------------------------------------------------------
     PANTALLA 3: RUTAS PASADAS (HISTORIAL DETALLADO)
     -------------------------------------------------------------------------- */
  function renderPastRoutes() {
    const kpisEl = document.getElementById("history-kpis");
    const listEl = document.getElementById("past-routes-list");
    if (!kpisEl || !listEl) return;

    const totalTrips = state.pastRoutes.length;
    const totalSpent = state.pastRoutes.reduce((acc, r) => acc + r.fareAmount, 0);
    const totalIncidents = state.pastRoutes.reduce((acc, r) => acc + r.incidents.length, 0);
    const totalCo2 = state.pastRoutes.reduce((acc, r) => acc + r.co2SavedKg, 0);

    kpisEl.innerHTML = `
      <div class="kpi-card"><span class="kpi-label">Trayectos realizados</span><strong class="kpi-value">${totalTrips}</strong></div>
      <div class="kpi-card kpi-card--navy"><span class="kpi-label">Gasto total en tarifas</span><strong class="kpi-value">S/ ${totalSpent.toFixed(2)}</strong></div>
      <div class="kpi-card kpi-card--orange"><span class="kpi-label">Incidentes registrados</span><strong class="kpi-value">${totalIncidents}</strong></div>
      <div class="kpi-card"><span class="kpi-label">CO₂ ahorrado</span><strong class="kpi-value">${totalCo2.toFixed(1)} kg 🌿</strong></div>
    `;

    const search = (document.getElementById("history-search")?.value || "").trim().toLowerCase();
    const incFilter = document.getElementById("history-incident-filter")?.value || "todos";
    const modeFilter = document.getElementById("history-mode-filter")?.value || "todos";

    const filtered = state.pastRoutes.filter((r) => {
      const matchText =
        !search ||
        r.destination.toLowerCase().includes(search) ||
        r.origin.toLowerCase().includes(search) ||
        r.line.toLowerCase().includes(search) ||
        r.stops.some((s) => s.toLowerCase().includes(search)) ||
        r.incidents.some((i) => i.type.toLowerCase().includes(search) || i.location.toLowerCase().includes(search));

      const matchInc =
        incFilter === "todos" ||
        (incFilter === "con-incidentes" && r.incidents.length > 0) ||
        (incFilter === "sin-incidentes" && r.incidents.length === 0);

      const matchMode = modeFilter === "todos" || r.fareType === modeFilter;
      return matchText && matchInc && matchMode;
    });

    if (filtered.length === 0) {
      listEl.innerHTML = `<div class="card empty-state"><p>No hay rutas pasadas que coincidan con tu búsqueda.</p></div>`;
      return;
    }

    listEl.innerHTML = filtered
      .map((r) => {
        const hasInc = r.incidents.length > 0;
        return `
          <article class="past-card">
            <div class="past-card-head">
              <div>
                <span class="muted-text" style="font-size:0.84rem;">📅 ${escapeHTML(r.date)}</span>
                <h2 style="font-size:1.15rem; margin:4px 0;">${escapeHTML(r.origin)} → ${escapeHTML(r.destination)}</h2>
                <span class="badge-pill badge-pill--navy">${escapeHTML(r.line)}</span>
                <span class="badge-pill ${hasInc ? "badge-pill--warn" : "badge-pill--ok"}">
                  ${hasInc ? `⚠️ ${r.incidents.length} incidente(s) en vía` : "✅ Sin incidentes"}
                </span>
              </div>
              <div class="route-fare">
                S/ ${r.fareAmount.toFixed(2)}
                <small>${escapeHTML(r.fareType)}</small>
              </div>
            </div>

            <div class="past-info-grid">
              <div>
                <strong>💳 Tarifa y pago</strong><br />
                S/ ${r.fareAmount.toFixed(2)} · ${escapeHTML(r.paymentMethod)}
              </div>
              <div>
                <strong>🚏 Paraderos (${r.stops.length})</strong><br />
                ${escapeHTML(r.stops[0])} → ${escapeHTML(r.stops[r.stops.length - 1])}
              </div>
              <div>
                <strong>⚠️ Incidentes en vías</strong><br />
                ${
                  hasInc
                    ? `${escapeHTML(r.incidents[0].type)} (${escapeHTML(r.incidents[0].severity)}) en ${escapeHTML(r.incidents[0].location)}`
                    : "Vía despejada durante todo el trayecto"
                }
              </div>
              <div>
                <strong>⏱️ Duración y valoración</strong><br />
                ${r.durationMin} min · ${escapeHTML(r.rating)}
              </div>
            </div>

            <div class="past-card-actions">
              <button type="button" class="btn btn-secondary btn-sm" data-open-past="${r.id}">
                <span aria-hidden="true">📋</span> Ver ficha completa
              </button>
              <button type="button" class="btn btn-cta btn-sm" data-repeat-dest="${escapeHTML(r.destination)}">
                <span aria-hidden="true">🔁</span> Repetir trayecto
              </button>
            </div>
          </article>
        `;
      })
      .join("");
  }

  function openPastDetailModal(recordId) {
    const rec = state.pastRoutes.find((r) => r.id === recordId);
    if (!rec) return;
    state.selectedPastRouteId = recordId;

    document.getElementById("modal-past-title").textContent = `Ficha de ruta: ${rec.destination}`;
    document.getElementById("modal-past-body").innerHTML = `
      <p><strong>Fecha:</strong> ${escapeHTML(rec.date)} | <strong>Línea:</strong> ${escapeHTML(rec.line)}</p>
      <p><strong>Origen:</strong> ${escapeHTML(rec.origin)}<br/><strong>Destino:</strong> ${escapeHTML(rec.destination)}</p>
      <hr class="divider" />
      <h3>💳 Desglose de Tarifa</h3>
      <p>Monto: <strong>S/ ${rec.fareAmount.toFixed(2)}</strong> (${escapeHTML(rec.fareType)}) · Método: ${escapeHTML(rec.paymentMethod)}</p>
      <h3>🚏 Paraderos recorridos</h3>
      <ol>${rec.stops.map((s) => `<li>${escapeHTML(s)}</li>`).join("")}</ol>
      <h3>⚠️ Incidentes en vías registrados</h3>
      ${
        rec.incidents.length > 0
          ? rec.incidents
              .map(
                (i) =>
                  `<div class="route-incident-note" style="margin-bottom:8px;"><strong>${escapeHTML(i.type)} (${escapeHTML(i.severity)}):</strong> ${escapeHTML(i.location)} — ${escapeHTML(i.detail)}</div>`
              )
              .join("")
          : `<p class="badge-pill badge-pill--ok">No se registraron incidentes en este trayecto.</p>`
      }
      <p class="mt-sm"><strong>Impacto sostenible:</strong> Ahorraste ${rec.co2SavedKg} kg de CO₂ frente al auto particular.</p>
    `;
    openModal("modal-past-detail");
  }

  function exportHistoryTxt() {
    const lines = [
      "CIUDAD EN MOVIMIENTO - RESUMEN DE RUTAS PASADAS",
      `Usuario: ${INITIAL_DATA.user.name}`,
      "============================================================",
      ""
    ];
    state.pastRoutes.forEach((r, idx) => {
      lines.push(`${idx + 1}. [${r.date}] ${r.origin} -> ${r.destination}`);
      lines.push(`   Línea: ${r.line} | Duración: ${r.durationMin} min`);
      lines.push(`   Tarifa: S/ ${r.fareAmount.toFixed(2)} (${r.fareType} - ${r.paymentMethod})`);
      lines.push(`   Paraderos: ${r.stops.join(" | ")}`);
      lines.push(
        `   Incidentes: ${
          r.incidents.length > 0
            ? r.incidents.map((i) => `${i.type} (${i.severity}) en ${i.location}: ${i.detail}`).join("; ")
            : "Ninguno"
        }`
      );
      lines.push("");
    });

    const blob = new Blob([lines.join("\n")], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "ciudad-en-movimiento-rutas-pasadas.txt";
    a.click();
    URL.revokeObjectURL(url);
    showToast("Resumen de rutas pasadas descargado.");
  }

  /* --------------------------------------------------------------------------
     PANTALLA 5: PANEL DE ADMINISTRADORES (GERENCIA DE TRANSPORTE)
     -------------------------------------------------------------------------- */
  function renderAdminDashboard() {
    const kpis = document.getElementById("admin-kpis");
    const tbody = document.getElementById("admin-incidents-tbody");
    const countBadge = document.getElementById("admin-incident-count");
    const maintEl = document.getElementById("admin-stops-maintenance");
    if (!kpis || !tbody || !maintEl) return;

    const activeInc = state.incidents.filter((i) => i.status !== "Resuelto").length;
    const operativeStops = state.maintenanceStops.filter((s) => s.status === "Operativo").length;

    kpis.innerHTML = `
      <div class="kpi-card"><span class="kpi-label">Ciudadanos activos hoy</span><strong class="kpi-value">14,820</strong></div>
      <div class="kpi-card kpi-card--orange"><span class="kpi-label">Incidentes viales activos</span><strong class="kpi-value">${activeInc}</strong></div>
      <div class="kpi-card kpi-card--navy"><span class="kpi-label">Paraderos accesibles OK</span><strong class="kpi-value">${operativeStops}/${state.maintenanceStops.length}</strong></div>
      <div class="kpi-card"><span class="kpi-label">Disponibilidad plataforma</span><strong class="kpi-value">99.8%</strong></div>
    `;

    if (countBadge) countBadge.textContent = `${activeInc} activos`;

    tbody.innerHTML = state.incidents
      .map((inc) => {
        const nextStatus = inc.status === "Activo" ? "En atención" : inc.status === "En atención" ? "Resuelto" : "Activo";
        const badgeCls =
          inc.status === "Resuelto" ? "badge-pill--ok" : inc.severity === "Alta" ? "badge-pill--danger" : "badge-pill--warn";

        return `
          <tr>
            <td><strong>${escapeHTML(inc.via)}</strong><br/><small class="muted-text">${escapeHTML(inc.detail)}</small></td>
            <td>${escapeHTML(inc.type)}</td>
            <td>${escapeHTML(inc.severity)}</td>
            <td><span class="badge-pill ${badgeCls}">${escapeHTML(inc.status)}</span></td>
            <td>
              <button type="button" class="btn btn-outline btn-sm" data-cycle-incident="${inc.id}">
                Cambiar a "${nextStatus}"
              </button>
            </td>
          </tr>
        `;
      })
      .join("");

    maintEl.innerHTML = state.maintenanceStops
      .map((s) => {
        const isOk = s.status === "Operativo";
        return `
          <div class="maint-item">
            <div>
              <strong>${escapeHTML(s.name)}</strong>
              <div class="muted-text" style="font-size:0.84rem;">♿ ${escapeHTML(s.accessibility)}</div>
            </div>
            <div style="display:flex; align-items:center; gap:8px;">
              <span class="badge-pill ${isOk ? "badge-pill--ok" : "badge-pill--warn"}">${escapeHTML(s.status)}</span>
              <button type="button" class="btn btn-secondary btn-sm" data-toggle-stop="${s.id}">
                ${isOk ? "Poner en mant." : "Marcar operativo"}
              </button>
            </div>
          </div>
        `;
      })
      .join("");
  }

  /* --------------------------------------------------------------------------
     MODALES ACCESIBLES
     -------------------------------------------------------------------------- */
  function openModal(id) {
    const m = document.getElementById(id);
    if (!m) return;
    m.classList.remove("hidden");
    const firstFocusable = m.querySelector("button, input, select, textarea");
    if (firstFocusable) firstFocusable.focus();
  }

  function closeAllModals() {
    document.querySelectorAll(".modal").forEach((m) => m.classList.add("hidden"));
  }

  function escapeHTML(str) {
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  /* --------------------------------------------------------------------------
     EVENTOS E INICIALIZACIÓN
     -------------------------------------------------------------------------- */
  function bindEvents() {
    // Navegación por vistas
    document.addEventListener("click", (e) => {
      const navBtn = e.target.closest("[data-nav]");
      if (navBtn) {
        e.preventDefault();
        navigateTo(navBtn.dataset.nav);
        return;
      }

      const segBtn = e.target.closest("[data-segment]");
      if (segBtn) {
        setSegment(segBtn.dataset.segment);
        return;
      }

      const filterBtn = e.target.closest("[data-filter]");
      if (filterBtn) {
        state.activeFilter = filterBtn.dataset.filter;
        document.querySelectorAll(".chip").forEach((c) => {
          const active = c.dataset.filter === state.activeFilter;
          c.classList.toggle("active", active);
          c.setAttribute("aria-pressed", String(active));
        });
        renderRoutes();
        return;
      }

      const placeBtn = e.target.closest("[data-place], [data-pick-place]");
      if (placeBtn) {
        const place = placeBtn.dataset.place || placeBtn.dataset.pickPlace;
        const input = document.getElementById("destination-input");
        if (input) input.value = place;
        state.searchQuery = place;
        document.getElementById("destination-suggestions")?.classList.add("hidden");
        renderRoutes();
        showToast(`Buscando rutas hacia ${place}.`);
        return;
      }

      const startBtn = e.target.closest("[data-start-route]");
      if (startBtn) {
        startTrip(startBtn.dataset.startRoute);
        return;
      }

      const speakBtn = e.target.closest("[data-speak-route]");
      if (speakBtn) {
        const r = state.routes.find((x) => x.id === speakBtn.dataset.speakRoute);
        if (r) {
          const fare = state.segment === "joven" ? r.fareStudent : r.fareAdult;
          speakText(
            `Ruta hacia ${r.destination} en ${r.line}. Duración estimada ${r.durationMin} minutos. Tarifa ${fare.toFixed(
              2
            )} soles. ${r.accessibilityDetail}`
          );
        }
        return;
      }

      const openPastBtn = e.target.closest("[data-open-past]");
      if (openPastBtn) {
        openPastDetailModal(openPastBtn.dataset.openPast);
        return;
      }

      const repeatDestBtn = e.target.closest("[data-repeat-dest]");
      if (repeatDestBtn) {
        const dest = repeatDestBtn.dataset.repeatDest;
        const found = state.routes.find((r) => r.destination.toLowerCase().includes(dest.toLowerCase()));
        if (found) {
          startTrip(found.id);
        } else {
          state.searchQuery = dest;
          const inp = document.getElementById("destination-input");
          if (inp) inp.value = dest;
          navigateTo("inicio");
          renderRoutes();
        }
        return;
      }

      const cycleIncBtn = e.target.closest("[data-cycle-incident]");
      if (cycleIncBtn) {
        const inc = state.incidents.find((i) => i.id === cycleIncBtn.dataset.cycleIncident);
        if (inc) {
          inc.status = inc.status === "Activo" ? "En atención" : inc.status === "En atención" ? "Resuelto" : "Activo";
          inc.reportedAt = "Hace un momento";
          savePreferences();
          renderAdminDashboard();
          renderLiveAlerts();
          renderRoutes();
          showToast(`Estado actualizado a "${inc.status}" para ${inc.via}.`);
        }
        return;
      }

      const toggleStopBtn = e.target.closest("[data-toggle-stop]");
      if (toggleStopBtn) {
        const stop = state.maintenanceStops.find((s) => s.id === toggleStopBtn.dataset.toggleStop);
        if (stop) {
          stop.status = stop.status === "Operativo" ? "En mantenimiento" : "Operativo";
          stop.accessibility = stop.status === "Operativo" ? "100% Accesible" : "Módulo alterno activo";
          renderAdminDashboard();
          showToast(`Paradero "${stop.name}" marcado como ${stop.status}.`);
        }
        return;
      }

      if (e.target.closest("[data-close-modal]")) {
        closeAllModals();
        return;
      }

      const rateBtn = e.target.closest(".rate-btn");
      if (rateBtn && state.activeTrip) {
        document.querySelectorAll(".rate-btn").forEach((b) => b.classList.remove("active"));
        rateBtn.classList.add("active");
        state.activeTrip.rating = rateBtn.textContent.trim();
      }
    });

    // Cerrar modales con ESC
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape") closeAllModals();
    });

    // Buscador principal
    const searchForm = document.getElementById("search-form");
    const destInput = document.getElementById("destination-input");
    if (searchForm && destInput) {
      searchForm.addEventListener("submit", (e) => {
        e.preventDefault();
        state.searchQuery = destInput.value;
        document.getElementById("destination-suggestions")?.classList.add("hidden");
        renderRoutes();
        showToast(state.searchQuery ? `Mostrando rutas hacia ${state.searchQuery}.` : "Mostrando todas las rutas disponibles.");
      });

      destInput.addEventListener("input", () => {
        state.searchQuery = destInput.value;
        renderSuggestions(destInput.value);
        renderRoutes();
      });
    }

    document.getElementById("btn-clear-search")?.addEventListener("click", resetSearchFilters);
    document.getElementById("btn-reset-filters")?.addEventListener("click", resetSearchFilters);
    document.getElementById("btn-use-gps")?.addEventListener("click", () => {
      const origin = document.getElementById("origin-input");
      if (origin) origin.value = INITIAL_DATA.user.defaultOrigin;
      showToast("📍 Ubicación actual actualizada con precisión.");
    });

    document.getElementById("btn-refresh-alerts")?.addEventListener("click", () => {
      renderLiveAlerts();
      showToast("Alertas en vías sincronizadas con la Gerencia de Transporte.");
    });

    // Accesibilidad global + Segmento Adultos 40+
    document.getElementById("btn-global-font-inc")?.addEventListener("click", () => changeFontScale(0.1));
    document.getElementById("btn-global-font-dec")?.addEventListener("click", () => changeFontScale(-0.1));
    document.getElementById("btn-adult-font-inc")?.addEventListener("click", () => changeFontScale(0.1));
    document.getElementById("btn-adult-font-dec")?.addEventListener("click", () => changeFontScale(-0.1));
    document.getElementById("btn-adult-font-reset")?.addEventListener("click", () => changeFontScale(0, true));

    document.getElementById("btn-global-theme")?.addEventListener("click", () => {
      setTheme(state.theme === "dark" ? "light" : "dark");
    });
    document.getElementById("btn-adult-light")?.addEventListener("click", () => setTheme("light"));
    document.getElementById("btn-adult-dark")?.addEventListener("click", () => setTheme("dark"));

    document.getElementById("btn-global-contrast")?.addEventListener("click", toggleContrast);
    document.getElementById("btn-adult-contrast")?.addEventListener("click", toggleContrast);

    document.getElementById("btn-global-speak")?.addEventListener("click", () => {
      const label = VIEW_LABELS[state.currentView] || "Ciudad en Movimiento";
      speakText(`Hola Maricielo. Estás en la pantalla ${label}. Hay ${state.incidents.filter((i) => i.status !== "Resuelto").length} alertas activas en las vías.`);
    });

    document.getElementById("btn-read-welcome")?.addEventListener("click", () => {
      speakText(
        `Hola Maricielo, bienvenida a Ciudad en Movimiento. Actualmente hay ${state.routes.length} rutas recomendadas y ${state.incidents.filter((i) => i.status !== "Resuelto").length} alertas viales activas.`
      );
    });

    document.getElementById("btn-read-adult-routes")?.addEventListener("click", () => {
      speakText(
        "Espacio accesible para adultos hacia el trabajo. Recomendamos Expreso 5 hacia San Isidro Centro Financiero, sin transbordos y con ascensor operativo."
      );
    });

    // Modales de ayuda y principios UX/HCI
    document.getElementById("btn-hci-guide")?.addEventListener("click", () => openModal("modal-hci"));
    document.getElementById("btn-footer-hci")?.addEventListener("click", () => openModal("modal-hci"));
    document.getElementById("btn-global-help")?.addEventListener("click", () => openModal("modal-help"));

    // Acciones de Mi Trayecto
    document.getElementById("btn-demo-trip")?.addEventListener("click", () => startTrip("R-101"));
    document.getElementById("btn-next-stop")?.addEventListener("click", advanceTripStop);
    document.getElementById("btn-audio-guide")?.addEventListener("click", () => {
      if (!state.activeTrip) return;
      const stop = state.activeTrip.route.stops[state.activeTrip.stopIndex];
      speakText(`Vas camino a ${state.activeTrip.route.destination}. Paradero actual: ${stop.name}. ${stop.access}`);
    });
    document.getElementById("btn-share-trip")?.addEventListener("click", () => {
      showToast(`📤 Enlace de recorrido en vivo compartido con ${INITIAL_DATA.user.trustedContact}.`);
    });
    document.getElementById("btn-sos-alert")?.addEventListener("click", () => {
      showToast("🚨 Alerta preventiva enviada a la Central de Seguridad y a tu contacto de confianza.");
      openModal("modal-help");
    });
    document.getElementById("btn-cancel-trip")?.addEventListener("click", () => {
      if (window.confirm("¿Deseas cancelar el trayecto en curso y volver al planificador?")) {
        state.activeTrip = null;
        document.getElementById("nav-trip-badge")?.classList.add("hidden");
        renderActiveTrip();
        showToast("Trayecto cancelado. Puedes elegir otra ruta cuando desees.");
      }
    });
    document.getElementById("btn-notify-safe")?.addEventListener("click", () => {
      if (state.activeTrip) state.activeTrip.safeNotified = true;
      showToast(`✅ Aviso "Llegué bien" enviado a ${INITIAL_DATA.user.trustedContact}.`);
    });
    document.getElementById("btn-save-history")?.addEventListener("click", saveCompletedTripToHistory);

    // Reporte / publicación de incidentes (desde Trayecto o Gerencia)
    document.getElementById("btn-report-incident-trip")?.addEventListener("click", () => openModal("modal-incident"));
    document.getElementById("btn-open-new-incident")?.addEventListener("click", () => openModal("modal-incident"));

    document.getElementById("incident-form")?.addEventListener("submit", (e) => {
      e.preventDefault();
      const via = document.getElementById("inc-via").value.trim();
      const type = document.getElementById("inc-type").value;
      const severity = document.getElementById("inc-severity").value;
      const detail = document.getElementById("inc-detail").value.trim();
      if (!via || !detail) return;

      state.incidents.unshift({
        id: `INC-${Date.now().toString().slice(-3)}`,
        via,
        type,
        severity,
        status: "Activo",
        reportedAt: "Recién publicado",
        detail
      });

      savePreferences();
      renderLiveAlerts();
      renderAdminDashboard();
      renderRoutes();
      e.target.reset();
      closeAllModals();
      showToast(`⚠️ Alerta publicada en ${via} y visible para todos los usuarios.`);
    });

    // Filtros y exportación de Rutas Pasadas
    ["history-search", "history-incident-filter", "history-mode-filter"].forEach((id) => {
      document.getElementById(id)?.addEventListener("input", renderPastRoutes);
      document.getElementById(id)?.addEventListener("change", renderPastRoutes);
    });
    document.getElementById("btn-clear-history-filters")?.addEventListener("click", () => {
      document.getElementById("history-search").value = "";
      document.getElementById("history-incident-filter").value = "todos";
      document.getElementById("history-mode-filter").value = "todos";
      renderPastRoutes();
    });
    document.getElementById("btn-export-history")?.addEventListener("click", exportHistoryTxt);

    document.getElementById("btn-repeat-past-route")?.addEventListener("click", () => {
      const rec = state.pastRoutes.find((r) => r.id === state.selectedPastRouteId);
      closeAllModals();
      if (!rec) return;
      const found = state.routes.find((r) => r.destination.toLowerCase().includes(rec.destination.toLowerCase()));
      if (found) startTrip(found.id);
      else navigateTo("inicio");
    });

    // Diagnóstico de plataforma (Gerencia)
    document.getElementById("btn-run-diagnostic")?.addEventListener("click", () => {
      showToast("⚙️ Diagnóstico completado: GPS, alertas, tarifas y accesibilidad operativos (99.8%).");
    });
  }

  function init() {
    loadPreferences();
    applyVisualSettings();
    renderLiveAlerts();
    renderRoutes();
    renderPastRoutes();
    renderAdultWorkRoutes();
    renderAdminDashboard();
    bindEvents();
  }

  document.addEventListener("DOMContentLoaded", init);
})();
