// Lógica de la Pokédex. Depende de API, STATS y TABLA definidos en data.js

const $ = (id) => document.getElementById(id);
const $buscar = $("buscar"), $est = $("est");
const $grid = $("grid"), $count = $("count"), $status = $("status");
const $btnOrden = $("btnOrden"), $panel = $("panelOrden");
const $etiqueta = $("etiquetaOrden"), $checks = $("checks"), $jerarquia = $("jerarquia");

let personajes = [];
let criterio = "id";   // "id" | "nombre" | "promedio" | "estadistica"
let prioridad = [];    // índices de STATS en orden de jerarquía
const direccion = Object.fromEntries(STATS.map((_, i) => [i, "desc"])); // "desc" = mayor a menor, "asc" = menor a mayor

// ----- Datos -----

// Valor fijo por nombre para los personajes sin ficha
function hash(texto) {
  let h = 2166136261;
  for (const c of texto) {
    h ^= c.charCodeAt(0);
    h = Math.imul(h, 16777619) >>> 0;
  }
  return h;
}

function statsDe(nombre) {
  if (TABLA[nombre]) return TABLA[nombre];
  let h = hash(nombre);
  return STATS.map((_, i) => {
    h = Math.imul(h ^ (i + 7), 2654435761) >>> 0;
    return 30 + (h % 61);
  });
}

function esc(texto) {
  return String(texto).replace(/[&<>"']/g, (c) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
  }[c]));
}

async function cargarTodo() {
  const primera = await (await fetch(API)).json();
  const peticiones = [];
  for (let p = 2; p <= primera.info.pages; p++) {
    peticiones.push(fetch(`${API}?page=${p}`).then((r) => r.json()));
  }
  const resto = await Promise.all(peticiones);
  return [...primera.results, ...resto.flatMap((pg) => pg.results || [])];
}

// ----- Imágenes -----

// Si la imagen no carga directo, la pide con fetch y la convierte en blob.
// Reintenta hasta 3 veces con espera creciente (el servidor puede limitar peticiones seguidas).
// Se llama desde el atributo onerror de cada imagen.
async function imagenAlternativa(img) {
  const intentos = Number(img.dataset.intentos || 0);
  if (intentos >= 3) {
    img.classList.add("roto");
    img.onclick = () => reintentar(img);
    return;
  }
  img.dataset.intentos = intentos + 1;
  await new Promise((r) => setTimeout(r, 700 * (intentos + 1)));
  try {
    const r = await fetch(img.dataset.src, { referrerPolicy: "no-referrer", cache: "reload" });
    if (!r.ok) throw new Error("HTTP " + r.status);
    img.classList.remove("roto");
    img.src = URL.createObjectURL(await r.blob());
  } catch (err) {
    imagenAlternativa(img);
  }
}

// Clic en un recuadro roto: vuelve a intentar cargar esa imagen
function reintentar(img) {
  img.onclick = null;
  img.dataset.intentos = 0;
  img.classList.remove("roto");
  img.src = img.dataset.src;
}

// ----- Tarjetas -----

function tarjeta(p) {
  const estadoTexto = { Alive: "Vivo", Dead: "Muerto", unknown: "Desconocido" }[p.status] || p.status;
  const estadoClase = { Alive: "vivo", Dead: "muerto" }[p.status] || "";
  const barras = STATS.map((nombre, i) => `
    <div class="stat">
      <span>${nombre}</span>
      <div class="bar"><div class="fill" data-v="${p._s[i]}"></div></div>
      <span class="val">${p._s[i]}</span>
    </div>`).join("");

  return `
  <article class="card">
    <img src="${esc(p.image)}" data-src="${esc(p.image)}" alt="${esc(p.name)}" loading="lazy" decoding="async" referrerpolicy="no-referrer" onerror="imagenAlternativa(this)">
    <div class="body">
      <div class="head">
        <h2 class="name">${esc(p.name)}</h2>
        <span class="id">#${String(p.id).padStart(3, "0")}</span>
      </div>
      <div class="meta">
        <span class="tag dot ${estadoClase}">${estadoTexto}</span>
        <span class="tag">${esc(p.species)}</span>
        ${p.type ? `<span class="tag">${esc(p.type)}</span>` : ""}
      </div>
      <div class="meta">Origen: ${esc(p.origin.name)}, ${p.episode.length} episodios</div>
      <div class="stats">${barras}</div>
    </div>
  </article>`;
}

// ----- Render -----

function render() {
  const q = $buscar.value.trim().toLowerCase();
  const est = $est.value;

  let lista = personajes.filter((p) =>
    p.name.toLowerCase().includes(q) && (!est || p.status === est)
  );

  const promedio = (p) => p._s.reduce((a, b) => a + b, 0) / p._s.length;

  if (criterio === "nombre") {
    lista.sort((a, b) => a.name.localeCompare(b.name, "es"));
  } else if (criterio === "promedio") {
    lista.sort((a, b) => promedio(b) - promedio(a));
  } else if (criterio === "estadistica" && prioridad.length) {
    lista.sort((a, b) => {
      for (const i of prioridad) {
        const d = direccion[i] === "asc" ? a._s[i] - b._s[i] : b._s[i] - a._s[i];
        if (d) return d;
      }
      return a.id - b.id;
    });
  } else {
    lista.sort((a, b) => a.id - b.id);
  }

  $grid.innerHTML = lista.map(tarjeta).join("");
  $count.textContent = `${lista.length} de ${personajes.length} personajes`;

  requestAnimationFrame(() => {
    document.querySelectorAll(".fill").forEach((f) => {
      f.style.width = f.dataset.v + "%";
    });
  });
}

// ----- Menú Ordenar por -----

function actualizarEtiqueta() {
  const nombres = { id: "Número", nombre: "Nombre", promedio: "Promedio de stats" };
  if (criterio === "estadistica") {
    $etiqueta.textContent = prioridad.length
      ? prioridad.map((i) => STATS[i] + (direccion[i] === "asc" ? " ↑" : " ↓")).join(" > ")
      : "Estadísticas";
  } else {
    $etiqueta.textContent = nombres[criterio];
  }
}

function dibujarJerarquia(enfocarPos = null, enfocarAccion = null) {
  $jerarquia.innerHTML = prioridad.map((i, pos) => `
    <li>
      <span><span class="pos">${pos + 1}.</span>${STATS[i]}</span>
      <span class="flechas">
        <button type="button" data-accion="subir" data-pos="${pos}" aria-label="Subir ${STATS[i]}" ${pos === 0 ? "disabled" : ""}>↑</button>
        <button type="button" data-accion="bajar" data-pos="${pos}" aria-label="Bajar ${STATS[i]}" ${pos === prioridad.length - 1 ? "disabled" : ""}>↓</button>
        <button type="button" class="dir" data-accion="dir" data-pos="${pos}" aria-label="Cambiar sentido de ${STATS[i]}">${direccion[i] === "asc" ? "Menor a mayor" : "Mayor a menor"}</button>
      </span>
    </li>`).join("");

  if (enfocarPos !== null) {
    const btn = $jerarquia.querySelector(`[data-pos="${enfocarPos}"][data-accion="${enfocarAccion}"]:not(:disabled)`);
    if (btn) btn.focus();
  }
}

function dibujarChecks() {
  $checks.innerHTML = STATS.map((nombre, i) => `
    <label class="check">
      <input type="checkbox" data-i="${i}" ${prioridad.includes(i) ? "checked" : ""}>
      ${nombre}
    </label>`).join("");
}

function cambiarCriterio(valor) {
  criterio = valor;
  actualizarEtiqueta();
  render();
}

// Radios de criterio
document.querySelectorAll('input[name="criterio"]').forEach((r) => {
  r.addEventListener("change", () => cambiarCriterio(r.value));
});

// Checkbox de estadística: agrega o quita de la jerarquía y activa el orden por estadística
$checks.addEventListener("change", (e) => {
  const cb = e.target;
  if (cb.type !== "checkbox") return;
  const i = Number(cb.dataset.i);
  const pos = prioridad.indexOf(i);
  if (cb.checked && pos < 0) prioridad.push(i);
  if (!cb.checked && pos >= 0) prioridad.splice(pos, 1);

  criterio = "estadistica";
  document.querySelectorAll('input[name="criterio"]').forEach((r) => (r.checked = false));
  dibujarJerarquia();
  actualizarEtiqueta();
  render();
});

// Subir, bajar o cambiar el sentido de una estadística de la jerarquía
$jerarquia.addEventListener("click", (e) => {
  const btn = e.target.closest("button[data-accion]");
  if (!btn) return;
  const pos = Number(btn.dataset.pos);
  const accion = btn.dataset.accion;

  if (accion === "dir") {
    const i = prioridad[pos];
    direccion[i] = direccion[i] === "asc" ? "desc" : "asc";
    dibujarJerarquia(pos, "dir");
    actualizarEtiqueta();
    render();
    return;
  }

  const destino = accion === "subir" ? pos - 1 : pos + 1;
  if (destino < 0 || destino >= prioridad.length) return;

  [prioridad[pos], prioridad[destino]] = [prioridad[destino], prioridad[pos]];
  dibujarJerarquia(destino, accion);
  actualizarEtiqueta();
  render();
});

// Abrir y cerrar el panel
$btnOrden.addEventListener("click", () => {
  const abrir = $panel.hidden;
  $panel.hidden = !abrir;
  $btnOrden.setAttribute("aria-expanded", String(abrir));
});

document.addEventListener("click", (e) => {
  if (!$("menu").contains(e.target) && !$panel.hidden) {
    $panel.hidden = true;
    $btnOrden.setAttribute("aria-expanded", "false");
  }
});

document.addEventListener("keydown", (e) => {
  if (e.key === "Escape" && !$panel.hidden) {
    $panel.hidden = true;
    $btnOrden.setAttribute("aria-expanded", "false");
    $btnOrden.focus();
  }
});

$buscar.addEventListener("input", render);
$est.addEventListener("change", render);

// ----- Carga inicial -----

dibujarChecks();
dibujarJerarquia();
actualizarEtiqueta();

(async () => {
  try {
    personajes = (await cargarTodo()).map((p) => ({ ...p, _s: statsDe(p.name) }));
    $status.hidden = true;
    render();
  } catch (err) {
    $status.textContent = "No pude cargar los personajes. Revisa tu conexión a internet y recarga la página.";
    console.error(err);
  }
})();
