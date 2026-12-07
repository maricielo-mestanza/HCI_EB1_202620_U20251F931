/**
 * CIUDAD EN MOVIMIENTO - Datos iniciales de demostración
 * Incluye destinos, rutas recomendadas, historial de rutas pasadas (con incidentes,
 * tarifas y paraderos), alertas viales y estado de mantenimiento para la Gerencia.
 */

const INITIAL_DATA = {
  user: {
    name: "Maricielo",
    defaultOrigin: "Surco - Av. Primavera (Ubicación actual)",
    trustedContact: "Mamá (+51 987 654 321)"
  },

  places: [
    { name: "Campus UPC Monterrico", district: "Santiago de Surco", tag: "Estudio" },
    { name: "San Isidro Centro Financiero", district: "San Isidro", tag: "Trabajo" },
    { name: "Parque Kennedy - Miraflores", district: "Miraflores", tag: "Comercio / Ocio" },
    { name: "Estación Central Metropolitano", district: "Cercado de Lima", tag: "Conexión" },
    { name: "Hospital Edgardo Rebagliati", district: "Jesús María", tag: "Salud" },
    { name: "Plaza San Miguel", district: "San Miguel", tag: "Comercio" },
    { name: "Barranco - Estación Balta", district: "Barranco", tag: "Cultura" },
    { name: "Campus UPC San Miguel", district: "San Miguel", tag: "Estudio" }
  ],

  routes: [
    {
      id: "R-101",
      destination: "Campus UPC Monterrico",
      line: "Corredor Rojo 201 + Alimentador Primavera",
      mode: "Bus Urbano Integrado",
      durationMin: 22,
      distanceKm: 5.4,
      fareAdult: 2.35,
      fareStudent: 1.17,
      transfers: 0,
      accessible: true,
      accessibilityDetail: "Bus piso bajo con rampa hidráulica y espacio reservado.",
      safetyScore: "Alta (96%)",
      comfort: "Asientos disponibles · Paradero iluminado",
      segmentFocus: ["joven", "adulto"],
      stops: [
        { name: "Paradero Caminos del Inca", time: "+0 min", access: "Rampa y señalética táctil" },
        { name: "Paradero Encalada", time: "+7 min", access: "Iluminación LED y banca" },
        { name: "Paradero El Polo", time: "+14 min", access: "Cruce semafórico sonoro" },
        { name: "Puerta Principal UPC Monterrico", time: "+22 min", access: "Acceso a nivel" }
      ],
      incidentRef: "INC-01"
    },
    {
      id: "R-102",
      destination: "San Isidro Centro Financiero",
      line: "Expreso 5 Metropolitano + Corredor Azul",
      mode: "BRT + Corredor",
      durationMin: 31,
      distanceKm: 9.8,
      fareAdult: 3.20,
      fareStudent: 1.60,
      transfers: 0,
      accessible: true,
      accessibilityDetail: "Estaciones con ascensor operativo, piso nivelado y audio-guía.",
      safetyScore: "Muy Alta (98%)",
      comfort: "Ruta laboral directa · Sin transbordos",
      segmentFocus: ["adulto", "joven"],
      stops: [
        { name: "Estación Benavides", time: "+0 min", access: "Ascensor operativo" },
        { name: "Estación Ricardo Palma", time: "+11 min", access: "Rampa de ingreso" },
        { name: "Estación Canaval y Moreyra", time: "+23 min", access: "Ascensor y personal de apoyo" },
        { name: "Centro Financiero Av. Rivera Navarrete", time: "+31 min", access: "Vereda podotáctil" }
      ],
      incidentRef: null
    },
    {
      id: "R-103",
      destination: "Parque Kennedy - Miraflores",
      line: "Corredor Azul 301 (Directo)",
      mode: "Bus Corredor",
      durationMin: 26,
      distanceKm: 7.1,
      fareAdult: 2.35,
      fareStudent: 1.17,
      transfers: 0,
      accessible: true,
      accessibilityDetail: "Unidad inclusiva con rampa manual y pantalla informativa.",
      safetyScore: "Alta (95%)",
      comfort: "Paraderos techados y vigilancia municipal",
      segmentFocus: ["joven", "adulto"],
      stops: [
        { name: "Paradero Óvalo Higuereta", time: "+0 min", access: "Rampa accesible" },
        { name: "Paradero República de Panamá", time: "+9 min", access: "Paradero techado" },
        { name: "Paradero Larco", time: "+19 min", access: "Cruce peatonal accesible" },
        { name: "Parque Kennedy - Miraflores", time: "+26 min", access: "Zona peatonal segura" }
      ],
      incidentRef: "INC-02"
    },
    {
      id: "R-104",
      destination: "Estación Central Metropolitano",
      line: "Expreso 1 Metropolitano",
      mode: "Metropolitano BRT",
      durationMin: 35,
      distanceKm: 13.2,
      fareAdult: 3.20,
      fareStudent: 1.60,
      transfers: 0,
      accessible: true,
      accessibilityDetail: "Carril exclusivo, ascensores y embarque preferencial.",
      safetyScore: "Muy Alta (97%)",
      comfort: "Vía exclusiva sin congestión mixta",
      segmentFocus: ["adulto", "joven"],
      stops: [
        { name: "Estación Benavides", time: "+0 min", access: "Ascensor operativo" },
        { name: "Estación Angamos", time: "+10 min", access: "Rampa lateral" },
        { name: "Estación Javier Prado", time: "+21 min", access: "Ascensor y señalética braille" },
        { name: "Estación Central", time: "+35 min", access: "Ascensores y tópico de ayuda" }
      ],
      incidentRef: null
    },
    {
      id: "R-105",
      destination: "Hospital Edgardo Rebagliati",
      line: "Corredor Rojo 204 + Alimentador Salaverry",
      mode: "Bus Accesible Preferencial",
      durationMin: 38,
      distanceKm: 10.6,
      fareAdult: 2.35,
      fareStudent: 1.17,
      transfers: 1,
      accessible: true,
      accessibilityDetail: "Transbordo a nivel sin escaleras. Asientos preferenciales garantizados.",
      safetyScore: "Alta (94%)",
      comfort: "Baja vibración y paradas señalizadas",
      segmentFocus: ["adulto"],
      stops: [
        { name: "Paradero Primavera", time: "+0 min", access: "Rampa accesible" },
        { name: "Paradero Aviación (Transbordo)", time: "+14 min", access: "Cruce a nivel" },
        { name: "Paradero Salaverry", time: "+29 min", access: "Paradero con bancas" },
        { name: "Ingreso Principal Hospital Rebagliati", time: "+38 min", access: "Rampa hospitalaria directa" }
      ],
      incidentRef: "INC-03"
    },
    {
      id: "R-106",
      destination: "Plaza San Miguel",
      line: "Corredor Rojo 209 (Av. La Marina)",
      mode: "Bus Corredor",
      durationMin: 42,
      distanceKm: 12.9,
      fareAdult: 2.35,
      fareStudent: 1.17,
      transfers: 0,
      accessible: false,
      accessibilityDetail: "Unidad estándar con escalón bajo; paradero destino con rampa.",
      safetyScore: "Media-Alta (90%)",
      comfort: "Alta frecuencia en hora punta",
      segmentFocus: ["joven"],
      stops: [
        { name: "Paradero Primavera", time: "+0 min", access: "Señalética clara" },
        { name: "Paradero Pershing", time: "+20 min", access: "Iluminación nocturna" },
        { name: "Paradero Universitaria", time: "+34 min", access: "Cruce semafórico" },
        { name: "Plaza San Miguel", time: "+42 min", access: "Acceso peatonal amplio" }
      ],
      incidentRef: "INC-01"
    }
  ],

  pastRoutes: [
    {
      id: "HIST-01",
      date: "06 Dic 2026 · 07:45 a.m.",
      origin: "Surco - Av. Primavera",
      destination: "Campus UPC Monterrico",
      line: "Corredor Rojo 201",
      durationMin: 24,
      fareType: "Universitaria",
      fareAmount: 1.17,
      paymentMethod: "Tarjeta Lima Pass (Medio Pasaje)",
      stops: [
        "Subida: Paradero Caminos del Inca (Rampa operativa)",
        "Paso: Paradero Encalada",
        "Paso: Paradero El Polo",
        "Bajada: Puerta Principal UPC Monterrico"
      ],
      incidents: [
        {
          type: "Congestión vehicular",
          severity: "Media",
          location: "Cruce Av. Primavera con Encalada",
          detail: "Demora de +6 minutos por mantenimiento semafórico temporal."
        }
      ],
      rating: "😊 Excelente y seguro",
      co2SavedKg: 0.9
    },
    {
      id: "HIST-02",
      date: "04 Dic 2026 · 08:10 a.m.",
      origin: "Surco - Estación Benavides",
      destination: "San Isidro Centro Financiero",
      line: "Expreso 5 Metropolitano",
      durationMin: 29,
      fareType: "Adulto",
      fareAmount: 3.20,
      paymentMethod: "Tarjeta Metropolitano",
      stops: [
        "Subida: Estación Benavides (Ascensor operativo)",
        "Paso: Estación Ricardo Palma",
        "Bajada: Estación Canaval y Moreyra (Salida Rivera Navarrete)"
      ],
      incidents: [],
      rating: "😊 Excelente y seguro",
      co2SavedKg: 1.6
    },
    {
      id: "HIST-03",
      date: "02 Dic 2026 · 06:30 p.m.",
      origin: "Parque Kennedy - Miraflores",
      destination: "Surco - Óvalo Higuereta",
      line: "Corredor Azul 301",
      durationMin: 33,
      fareType: "Universitaria",
      fareAmount: 1.17,
      paymentMethod: "Tarjeta Lima Pass",
      stops: [
        "Subida: Paradero Larco",
        "Paso: Paradero Benavides con República de Panamá",
        "Bajada: Paradero Óvalo Higuereta"
      ],
      incidents: [
        {
          type: "Desvío por obras",
          severity: "Alta",
          location: "Av. Larco cuadra 6",
          detail: "Reubicación temporal del paradero 120 metros hacia Av. Shell con orientadores municipales."
        }
      ],
      rating: "😐 Regular",
      co2SavedKg: 1.1
    },
    {
      id: "HIST-04",
      date: "29 Nov 2026 · 09:15 a.m.",
      origin: "Surco - Av. Primavera",
      destination: "Hospital Edgardo Rebagliati",
      line: "Corredor Rojo 204 + Alimentador Salaverry",
      durationMin: 41,
      fareType: "Adulto",
      fareAmount: 2.35,
      paymentMethod: "Tarjeta Integrada (Transbordo sin costo extra)",
      stops: [
        "Subida: Paradero Primavera",
        "Transbordo: Paradero Aviación (Cruce a nivel)",
        "Bajada: Ingreso Principal Hospital Rebagliati"
      ],
      incidents: [
        {
          type: "Rampa/Ascensor inoperativo",
          severity: "Baja",
          location: "Paradero Aviación lado sur",
          detail: "Personal de la Gerencia asistió el embarque por puerta alternativa."
        }
      ],
      rating: "😊 Excelente y seguro",
      co2SavedKg: 1.8
    }
  ],

  incidents: [
    {
      id: "INC-01",
      via: "Av. Primavera - Cruce Encalada",
      type: "Congestión vehicular",
      severity: "Media",
      status: "En atención",
      reportedAt: "Hace 12 min",
      detail: "Carga vehicular moderada (+6 min). Inspectores de tránsito regulan el cruce."
    },
    {
      id: "INC-02",
      via: "Av. Larco cdra. 6 - Miraflores",
      type: "Desvío por obras",
      severity: "Baja",
      status: "Activo",
      reportedAt: "Hace 28 min",
      detail: "Paradero desplazado 80 m hacia el sur con señalética visible y rampa portátil."
    },
    {
      id: "INC-03",
      via: "Paradero Aviación - San Borja",
      type: "Paradero con mantenimiento",
      severity: "Alta",
      status: "En atención",
      reportedAt: "Hace 45 min",
      detail: "Mantenimiento preventivo de rampa lateral; embarque habilitado en módulo B."
    }
  ],

  maintenanceStops: [
    { id: "STP-01", name: "Estación Benavides (Ascensor Norte)", status: "Operativo", accessibility: "100% Accesible" },
    { id: "STP-02", name: "Paradero Aviación (Rampa lateral)", status: "En mantenimiento", accessibility: "Módulo alterno activo" },
    { id: "STP-03", name: "Paradero UPC Monterrico (Señalética LED)", status: "Operativo", accessibility: "100% Accesible" },
    { id: "STP-04", name: "Estación Central (Tópico y elevadores)", status: "Operativo", accessibility: "100% Accesible" }
  ]
};
