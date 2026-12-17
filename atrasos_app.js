const CORTE_MAX_FECHA = "2026-11-29";
const KEY_ESTADO_ATRASOS = "contadora_atrasos_46_estado_v1";
const KEY_BRUMA_ATRASOS = "contadora_atrasos_46_bruma_v1";

let nombresMap = {};
let atrasosMap = {}; // id (1..46) -> jornadas sin asistir en turno mañana
let ultimaFechaManana = CORTE_MAX_FECHA;
let totalMananasProcesadas = 0;
let historialBrumaAtrasos = []; // [{ fecha, posiciones: [1..46] }]
let ventanaBruma = 3; // 3, 5 o 0 (todo)
let vistaBruma = "cloud"; // "cloud" o "hbar"
let deferredInstallPrompt = null;

function inicializarAtrasosCero() {
  atrasosMap = {};
  for (let id = 1; id <= 46; id++) atrasosMap[id] = 0;
  ultimaFechaManana = CORTE_MAX_FECHA;
  totalMananasProcesadas = 0;
}

function guardarEstado() {
  try {
    localStorage.setItem(KEY_ESTADO_ATRASOS, JSON.stringify({
      atrasosMap,
      ultimaFechaManana,
      totalMananasProcesadas
    }));
    localStorage.setItem(KEY_BRUMA_ATRASOS, JSON.stringify(historialBrumaAtrasos));
  } catch (_) {}
}

function cargarEstado() {
  inicializarAtrasosCero();
  historialBrumaAtrasos = [];
  try {
    const rawEst = localStorage.getItem(KEY_ESTADO_ATRASOS);
    if (rawEst) {
      const p = JSON.parse(rawEst);
      if (p && p.atrasosMap) {
        for (let id = 1; id <= 46; id++) {
          atrasosMap[id] = Number(p.atrasosMap[id] || 0);
        }
        ultimaFechaManana = p.ultimaFechaManana || CORTE_MAX_FECHA;
        totalMananasProcesadas = Number(p.totalMananasProcesadas || 0);
      }
    }
    const rawBruma = localStorage.getItem(KEY_BRUMA_ATRASOS);
    if (rawBruma) {
      const pb = JSON.parse(rawBruma);
      if (Array.isArray(pb)) historialBrumaAtrasos = pb;
    }
  } catch (_) {}
}

function getNombre(id) {
  return nombresMap[id] || `Amigo #${id}`;
}

function obtenerRankingAtrasos() {
  // Más atrasado arriba (mayor atraso primero), menos atrasado / salió último abajo
  const lista = [];
  for (let id = 1; id <= 46; id++) {
    lista.push({
      id,
      nombre: getNombre(id),
      atraso: Number(atrasosMap[id] || 0)
    });
  }
  lista.sort((a, b) => {
    if (b.atraso !== a.atraso) return b.atraso - a.atraso;
    return a.id - b.id;
  });
  return lista;
}

function aplicarJornadaManana(fechaStr, asistentesIds, registrarEnBruma = true) {
  const rankingPrevio = obtenerRankingAtrasos();
  const posPorId = {};
  rankingPrevio.forEach((item, idx) => {
    posPorId[item.id] = idx + 1; // 1..46
  });

  const asistSet = new Set(
    (asistentesIds || [])
      .map(Number)
      .filter((n) => Number.isInteger(n) && n >= 1 && n <= 46)
  );

  // Posiciones (1..46) del ranking vigente donde cayeron los que asistieron esta mañana
  const posicionesCaidas = [];
  asistSet.forEach((id) => {
    const p = posPorId[id];
    if (p >= 1 && p <= 46) posicionesCaidas.push(p);
  });
  posicionesCaidas.sort((a, b) => a - b);

  // Regla de atraso:
  // - Si asistió en esta mañana: atraso = 0
  // - Si no asistió: atraso + 1
  for (let id = 1; id <= 46; id++) {
    if (asistSet.has(id)) {
      atrasosMap[id] = 0;
    } else {
      atrasosMap[id] = Number(atrasosMap[id] || 0) + 1;
    }
  }

  totalMananasProcesadas += 1;
  if (fechaStr) {
    ultimaFechaManana = fechaStr;
  }

  if (registrarEnBruma) {
    historialBrumaAtrasos.push({
      fecha: fechaStr || ultimaFechaManana,
      posiciones: posicionesCaidas
    });
  }

  return posicionesCaidas;
}

function renderizarListaAtrasos() {
  const cont = document.getElementById("lista-atrasos");
  if (!cont) return;
  const ordenados = obtenerRankingAtrasos();
  const maxAtr = Math.max(...ordenados.map((x) => x.atraso), 1);

  document.getElementById("meta-atrasos").textContent =
    `Solo Mañana · ${totalMananasProcesadas} jornadas · Corte/última: ${ultimaFechaManana}`;
  document.getElementById("lbl-corte-fecha").textContent = ultimaFechaManana;

  cont.innerHTML = ordenados
    .map((it, idx) => {
      const pos = idx + 1;
      const ancho = Math.min(100, Math.round((it.atraso / maxAtr) * 100));
      const tagEstado = it.atraso === 0 ? "Salió último" : `Atraso ${it.atraso}`;
      return `
        <article class="row-item ${pos <= 11 ? "top11" : ""}">
          <div class="pos-num">${pos}°</div>
          <div class="person-main">
            <div class="person-top">
              <span class="person-id">#${it.id}</span>
              <span class="person-name">${it.nombre}</span>
              <span class="tag-bloque">${tagEstado}</span>
            </div>
            <div class="bar-track" style="height:5px; background:rgba(148,163,184,0.14); border-radius:999px; margin-top:4px; overflow:hidden;">
              <div style="width:${ancho}%; height:100%; background:${it.atraso === 0 ? "#38bdf8" : "#fbbf24"};"></div>
            </div>
          </div>
          <div class="person-right">
            <span class="prob-val" style="color:${it.atraso === 0 ? "#7dd3fc" : "#fde047"};">${it.atraso}</span>
          </div>
        </article>
      `;
    })
    .join("");
}

function calcularDensidadGaussiana(arr) {
  const sigma = 2.15;
  const twoSigmaSq = 2 * sigma * sigma;
  const densidad = new Array(46).fill(0);
  for (let x = 0; x < 46; x++) {
    let suma = 0;
    for (let i = 0; i < 46; i++) {
      if (arr[i] > 0) {
        const d = x - i;
        suma += arr[i] * Math.exp(-(d * d) / twoSigmaSq);
      }
    }
    densidad[x] = suma;
  }
  return densidad;
}

function renderizarBrumaAtrasos() {
  const tramo = ventanaBruma > 0 ? historialBrumaAtrasos.slice(-ventanaBruma) : historialBrumaAtrasos;
  const conteoPos = new Array(46).fill(0);
  tramo.forEach((entry) => {
    (entry.posiciones || []).forEach((p) => {
      const idx = Number(p) - 1;
      if (idx >= 0 && idx < 46) conteoPos[idx] += 1;
    });
  });

  const densidad = calcularDensidadGaussiana(conteoPos);
  const totalHits = conteoPos.reduce((a, b) => a + b, 0);
  const maxDens = Math.max(...densidad, 0.001);

  const zonasDef = [
    { nombre: "Z1", rango: "1–11", ini: 0, fin: 10 },
    { nombre: "Z2", rango: "12–22", ini: 11, fin: 21 },
    { nombre: "Z3", rango: "23–33", ini: 22, fin: 32 },
    { nombre: "Z4", rango: "34–44", ini: 33, fin: 43 },
    { nombre: "Z5", rango: "45–46", ini: 44, fin: 45 }
  ];

  const pesosZonas = zonasDef.map((z) => {
    let suma = 0;
    for (let k = z.ini; k <= z.fin; k++) suma += densidad[k];
    return { ...z, peso: suma };
  });
  const totalPeso = pesosZonas.reduce((acc, z) => acc + z.peso, 0) || 1;

  let zonaTxt = "—";
  let picoTxt = "—";
  if (totalHits > 0) {
    const topZ = [...pesosZonas].sort((a, b) => b.peso - a.peso)[0];
    const pct = Math.round((topZ.peso / totalPeso) * 100);
    zonaTxt = `${topZ.nombre} (${pct}%)`;
    const idxPico = densidad.indexOf(Math.max(...densidad));
    const rIni = Math.max(1, idxPico + 1 - 2);
    const rFin = Math.min(46, idxPico + 1 + 2);
    picoTxt = `${rIni}°–${rFin}°`;
  }

  document.getElementById("stat-mananas-win").textContent = `${tramo.length} (${totalHits})`;
  document.getElementById("stat-zona-atrasos").textContent = zonaTxt;
  document.getElementById("stat-pico-atrasos").textContent = picoTxt;

  const winLabel = ventanaBruma === 0 ? "Todo" : `Últ. ${ventanaBruma}`;
  document.getElementById("hint-bruma-atrasos").innerHTML =
    `Posiciones (1° a 46°) en el ranking de atrasos donde cayeron los asistentes de la mañana (<strong>${winLabel}</strong>).`;

  const zonasEl = document.getElementById("zonas-atrasos");
  if (zonasEl) {
    zonasEl.innerHTML = pesosZonas.map((z) => {
      const pct = totalHits > 0 ? Math.round((z.peso / totalPeso) * 100) : 0;
      const alpha = totalHits > 0 ? Math.min(0.45, 0.08 + (pct / 100) * 0.65) : 0.06;
      const borderCol = pct >= 28 ? "rgba(239,68,68,0.65)" : (pct >= 18 ? "rgba(249,115,22,0.45)" : "rgba(148,163,184,0.18)");
      return `
        <div style="background:rgba(249,115,22,${alpha.toFixed(2)}); border:1px solid ${borderCol}; border-radius:8px; padding:6px 4px; text-align:center;">
          <div style="font-size:10px; color:#cbd5e1; font-weight:600;">${z.nombre}</div>
          <div style="font-size:12px; font-weight:700; color:#fff;">${pct}%</div>
          <div style="font-size:9px; color:#94a3b8;">${z.rango}</div>
        </div>
      `;
    }).join("");
  }

  const hbarEl = document.getElementById("hbar-atrasos");
  const canvasWrap = document.getElementById("canvas-wrap-atrasos");

  if (vistaBruma === "hbar") {
    canvasWrap.classList.add("hidden");
    hbarEl.classList.remove("hidden");
    hbarEl.innerHTML = Array.from({ length: 46 }, (_, idx) => {
      const pos = idx + 1;
      const val = conteoPos[idx];
      const wBar = totalHits > 0 ? Math.min(100, Math.round((densidad[idx] / maxDens) * 100)) : 0;
      return `
        <div class="hbar-row">
          <span class="hbar-pos">${pos}°</span>
          <div class="hbar-bars">
            <div class="hbar-track"><div class="hbar-fill-m" style="width:${wBar}%; background: linear-gradient(90deg, #fbbf24, #ef4444);"></div></div>
          </div>
          <div class="hbar-nums"><span class="num-m">${val}</span></div>
        </div>
      `;
    }).join("");
    return;
  }

  hbarEl.classList.add("hidden");
  canvasWrap.classList.remove("hidden");

  const canvas = document.getElementById("canvas-atrasos");
  if (!canvas) return;
  const dpr = window.devicePixelRatio || 1;
  const rect = canvas.getBoundingClientRect();
  const width = Math.max(300, rect.width || 320);
  const height = 230;
  canvas.width = width * dpr;
  canvas.height = height * dpr;
  const ctx = canvas.getContext("2d");
  ctx.scale(dpr, dpr);
  ctx.clearRect(0, 0, width, height);

  const padLeft = 14;
  const padRight = 14;
  const padTop = 18;
  const padBottom = 26;
  const plotW = width - padLeft - padRight;
  const plotH = height - padTop - padBottom;
  const slotW = plotW / 46;

  zonasDef.forEach((z, idxZ) => {
    const x0 = padLeft + z.ini * slotW;
    const wZ = (z.fin - z.ini + 1) * slotW;
    ctx.fillStyle = idxZ % 2 === 0 ? "rgba(15, 23, 42, 0.55)" : "rgba(30, 41, 59, 0.35)";
    ctx.fillRect(x0, padTop, wZ, plotH);
  });

  if (totalHits > 0) {
    ctx.save();
    ctx.globalCompositeOperation = "lighter";
    for (let i = 0; i < 46; i++) {
      const dNorm = densidad[i] / maxDens;
      if (dNorm < 0.08) continue;
      const cx = padLeft + (i + 0.5) * slotW;
      const cy = padTop + plotH * (0.58 - dNorm * 0.22);
      const radius = slotW * (2.6 + dNorm * 3.4);
      const grad = ctx.createRadialGradient(cx, cy, radius * 0.08, cx, cy, radius);
      if (dNorm >= 0.72) {
        grad.addColorStop(0, `rgba(239, 68, 68, ${(0.34 * dNorm).toFixed(3)})`);
        grad.addColorStop(0.45, `rgba(249, 115, 22, ${(0.22 * dNorm).toFixed(3)})`);
        grad.addColorStop(1, "rgba(249, 115, 22, 0)");
      } else if (dNorm >= 0.38) {
        grad.addColorStop(0, `rgba(245, 158, 11, ${(0.26 * dNorm).toFixed(3)})`);
        grad.addColorStop(0.55, `rgba(251, 191, 36, ${(0.12 * dNorm).toFixed(3)})`);
        grad.addColorStop(1, "rgba(251, 191, 36, 0)");
      } else {
        grad.addColorStop(0, `rgba(250, 204, 21, ${(0.16 * dNorm).toFixed(3)})`);
        grad.addColorStop(1, "rgba(250, 204, 21, 0)");
      }
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(cx, cy, radius, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();

    ctx.beginPath();
    for (let i = 0; i < 46; i++) {
      const cx = padLeft + (i + 0.5) * slotW;
      const dNorm = densidad[i] / maxDens;
      const cy = padTop + plotH - dNorm * (plotH * 0.78) - 6;
      if (i === 0) ctx.moveTo(cx, cy);
      else ctx.lineTo(cx, cy);
    }
    ctx.strokeStyle = "rgba(253, 224, 71, 0.75)";
    ctx.lineWidth = 1.8;
    ctx.stroke();
  } else {
    ctx.fillStyle = "#64748b";
    ctx.font = "12px sans-serif";
    ctx.textAlign = "center";
    ctx.fillText("Cargá mañanas o importá historial hasta 29/11", width / 2, padTop + plotH / 2);
  }

  ctx.fillStyle = "#94a3b8";
  ctx.font = "10px sans-serif";
  ctx.textAlign = "center";
  [1, 6, 11, 17, 22, 28, 33, 39, 44, 46].forEach((pos) => {
    const cx = padLeft + (pos - 0.5) * slotW;
    ctx.fillText(String(pos), cx, height - 8);
  });
}

function construirGrillaAtrasos() {
  const grid = document.getElementById("grilla-atrasos");
  if (!grid) return;
  let html = "";
  for (let id = 1; id <= 46; id++) {
    html += `
      <label class="asist-check">
        <input type="checkbox" value="${id}" class="chk-atr" />
        <span><strong>${id}</strong></span>
      </label>
    `;
  }
  grid.innerHTML = html;
}

function manejarSubmitAtrasos(e) {
  e.preventDefault();
  const fechaVal = document.getElementById("inp-fecha-atrasos").value || ultimaFechaManana || CORTE_MAX_FECHA;
  const txtIds = document.getElementById("inp-ids-atrasos").value.trim();
  const checked = Array.from(document.querySelectorAll(".chk-atr:checked")).map((c) => Number(c.value));
  const idsSet = new Set(checked);

  if (txtIds) {
    txtIds.split(/[,;\s]+/).forEach((tok) => {
      const n = Number(tok.replace("#", "").trim());
      if (Number.isInteger(n) && n >= 1 && n <= 46) idsSet.add(n);
    });
  }

  const posiciones = aplicarJornadaManana(fechaVal, Array.from(idsSet), true);
  guardarEstado();
  renderizarListaAtrasos();
  renderizarBrumaAtrasos();

  document.querySelectorAll(".chk-atr").forEach((c) => { c.checked = false; });
  document.getElementById("inp-ids-atrasos").value = "";
  document.getElementById("msg-atrasos").textContent =
    `Mañana ${fechaVal} aplicada (${idsSet.size} pres.). Puestos de atraso marcados: ${posiciones.map((p) => p + "°").join(", ") || "ninguno"}.`;
}

function manejarImportarHistorialJson(e) {
  const file = e.target.files && e.target.files[0];
  if (!file) return;

  const reader = new FileReader();
  reader.onload = (ev) => {
    try {
      const parsed = JSON.parse(String(ev.target.result || "{}"));
      const rawList = Array.isArray(parsed)
        ? parsed
        : (Array.isArray(parsed.jornadas) ? parsed.jornadas : []);

      // Filtrar solo registros hasta el 29 de noviembre (CORTE_MAX_FECHA)
      const filtrados = rawList
        .filter((r) => r && r.fecha && String(r.fecha).slice(0, 10) <= CORTE_MAX_FECHA)
        .sort((a, b) => String(a.fecha).localeCompare(String(b.fecha)));

      if (!filtrados.length) {
        document.getElementById("msg-atrasos").textContent =
          `No se encontraron jornadas hasta ${CORTE_MAX_FECHA} en el JSON.`;
        return;
      }

      inicializarAtrasosCero();
      historialBrumaAtrasos = [];

      filtrados.forEach((rec) => {
        const mananaArr = Array.isArray(rec.manana)
          ? rec.manana
          : (Array.isArray(rec.asistentes) ? rec.asistentes : []);
        aplicarJornadaManana(String(rec.fecha).slice(0, 10), mananaArr, true);
      });

      guardarEstado();
      renderizarListaAtrasos();
      renderizarBrumaAtrasos();
      document.getElementById("msg-atrasos").textContent =
        `Importadas ${filtrados.length} jornadas de mañana hasta ${CORTE_MAX_FECHA}.`;
    } catch (err) {
      document.getElementById("msg-atrasos").textContent = `Error al leer JSON: ${err.message}`;
    } finally {
      e.target.value = "";
    }
  };
  reader.readAsText(file, "utf-8");
}

function reiniciarTodoAtrasos() {
  inicializarAtrasosCero();
  historialBrumaAtrasos = [];
  guardarEstado();
  renderizarListaAtrasos();
  renderizarBrumaAtrasos();
  document.getElementById("msg-atrasos").textContent = "Atrasos y bruma reiniciados.";
}

if ("serviceWorker" in navigator && location.protocol.startsWith("http")) {
  window.addEventListener("load", () => {
    navigator.serviceWorker.register("./sw.js").catch(() => {});
  });
}

window.addEventListener("beforeinstallprompt", (e) => {
  e.preventDefault();
  deferredInstallPrompt = e;
});

function manejarClickInstalar() {
  if (deferredInstallPrompt) {
    deferredInstallPrompt.prompt();
    deferredInstallPrompt.userChoice.finally(() => {
      deferredInstallPrompt = null;
    });
    return;
  }
  const helpBox = document.getElementById("install-help");
  const helpText = document.getElementById("install-help-text");
  const isIOS = /iPad|iPhone|iPod/.test(navigator.userAgent);
  helpText.textContent = isIOS
    ? "En iPhone/iPad: tocá Compartir y elegí 'Agregar a inicio'."
    : "Abrí el menú del navegador (⋮) y tocá 'Instalar aplicación' o 'Agregar a la pantalla principal'.";
  helpBox.classList.remove("hidden");
}

document.getElementById("btn-toggle-carga").addEventListener("click", () => {
  document.getElementById("panel-carga").classList.toggle("hidden");
});
document.getElementById("form-carga-atrasos").addEventListener("submit", manejarSubmitAtrasos);
document.getElementById("inp-json-hist").addEventListener("change", manejarImportarHistorialJson);
document.getElementById("btn-reset-atrasos").addEventListener("click", reiniciarTodoAtrasos);
document.getElementById("btn-instalar").addEventListener("click", manejarClickInstalar);
document.getElementById("btn-cerrar-help").addEventListener("click", () => {
  document.getElementById("install-help").classList.add("hidden");
});

document.getElementById("btn-win-3").addEventListener("click", () => {
  ventanaBruma = 3;
  ["btn-win-3", "btn-win-5", "btn-win-all"].forEach((id, i) => {
    document.getElementById(id).classList.toggle("active", i === 0);
  });
  renderizarBrumaAtrasos();
});
document.getElementById("btn-win-5").addEventListener("click", () => {
  ventanaBruma = 5;
  ["btn-win-3", "btn-win-5", "btn-win-all"].forEach((id, i) => {
    document.getElementById(id).classList.toggle("active", i === 1);
  });
  renderizarBrumaAtrasos();
});
document.getElementById("btn-win-all").addEventListener("click", () => {
  ventanaBruma = 0;
  ["btn-win-3", "btn-win-5", "btn-win-all"].forEach((id, i) => {
    document.getElementById(id).classList.toggle("active", i === 2);
  });
  renderizarBrumaAtrasos();
});

document.getElementById("btn-view-cloud").addEventListener("click", () => {
  vistaBruma = "cloud";
  document.getElementById("btn-view-cloud").classList.add("active");
  document.getElementById("btn-view-hbar").classList.remove("active");
  renderizarBrumaAtrasos();
});
document.getElementById("btn-view-hbar").addEventListener("click", () => {
  vistaBruma = "hbar";
  document.getElementById("btn-view-hbar").classList.add("active");
  document.getElementById("btn-view-cloud").classList.remove("active");
  renderizarBrumaAtrasos();
});

window.addEventListener("resize", () => {
  if (vistaBruma === "cloud") renderizarBrumaAtrasos();
});

async function iniciarAtrasos() {
  try {
    const res = await fetch("nombres_46.json", { cache: "no-store" }).catch(() => null);
    if (res && res.ok) {
      const arr = await res.json();
      arr.forEach((x) => { nombresMap[x.id] = x.nombre; });
    }
  } catch (_) {}

  cargarEstado();
  construirGrillaAtrasos();
  const inpFecha = document.getElementById("inp-fecha-atrasos");
  if (inpFecha) inpFecha.value = ultimaFechaManana || CORTE_MAX_FECHA;
  renderizarListaAtrasos();
  renderizarBrumaAtrasos();
}

iniciarAtrasos();
