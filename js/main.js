"use strict";
const $ = s => document.querySelector(s);
const num = v => Math.max(0, parseFloat(String(v).replace(",", ".")) || 0);
const fmt = n => n.toLocaleString("es-AR", { maximumFractionDigits: 2 });
const crear = (tag, clase, texto) => {
  const e = document.createElement(tag);
  if (clase) e.className = clase;
  if (texto !== undefined) e.textContent = texto;
  return e;
};

/* ---------- WhatsApp ---------- */
function aviso(texto) {
  const a = $("#aviso");
  a.textContent = texto;
  a.classList.add("visible");
  clearTimeout(aviso.t);
  aviso.t = setTimeout(() => a.classList.remove("visible"), 6000);
}
function abrirWhatsApp(mensaje) {
  const n = CONFIG.whatsapp.replace(/\D/g, "");
  if (!n) aviso("Falta cargar el número en js/config.js. Por ahora elegís vos el contacto.");
  window.open(`https://wa.me/${n}?text=${encodeURIComponent(mensaje)}`, "_blank", "noopener");
}
document.querySelectorAll("[data-wa]").forEach(el =>
  el.addEventListener("click", e => { e.preventDefault(); abrirWhatsApp(el.dataset.wa); }));

/* ---------- Menú ---------- */
const menu = $("#menu"), menuBtn = $("#menuBtn");
function ponerMenu(abierto) {
  menu.classList.toggle("abierto", abierto);
  menuBtn.setAttribute("aria-expanded", abierto);
}
menuBtn.addEventListener("click", () => ponerMenu(!menu.classList.contains("abierto")));
menu.addEventListener("click", e => { if (e.target.tagName === "A") ponerMenu(false); });

/* ---------- Antes y después ---------- */
function tarjetaTrabajo(t) {
  const art = crear("article", "trabajo"), comp = crear("div", "comparador");
  for (const [clase, src, alt] of [["despues", t.despues, "Después"], ["antes", t.antes, "Antes"]]) {
    const img = crear("img", clase);
    img.src = src; img.alt = `${alt}: ${t.titulo}`; img.loading = "lazy";
    comp.append(img);
  }
  const eA = crear("span", "etiqueta", "ANTES"), eD = crear("span", "etiqueta", "DESPUÉS");
  eA.style.left = "10px"; eD.style.right = "10px";
  const r = crear("input");
  r.type = "range"; r.min = 0; r.max = 100; r.value = 50;
  r.setAttribute("aria-label", "Comparar antes y después: " + t.titulo);
  r.addEventListener("input", () => comp.style.setProperty("--pos", r.value + "%"));
  comp.append(eA, eD, r);
  const info = crear("div", "trabajo-info");
  info.append(crear("small", "", t.categoria), crear("h3", "", t.titulo), crear("p", "", t.descripcion));
  art.append(comp, info);
  return art;
}
function mostrarTrabajos(cat) {
  $("#galeria").replaceChildren(...TRABAJOS.filter(t => cat === "Todos" || t.categoria === cat).map(tarjetaTrabajo));
  [...$("#filtros").children].forEach(b => b.setAttribute("aria-pressed", b.textContent === cat));
}
for (const c of ["Todos", ...new Set(TRABAJOS.map(t => t.categoria))]) {
  const b = crear("button", "", c);
  b.type = "button";
  b.addEventListener("click", () => mostrarTrabajos(c));
  $("#filtros").append(b);
}
mostrarTrabajos("Todos");

/* ---------- Calculadora ---------- */
function agregarFila(contenedor, nombre, ancho = "", alto = "", cant = 1) {
  const fila = crear("div", "medida");
  fila.dataset.nombre = nombre;
  const esTecho = nombre === "Techo";
  fila.append(crear("strong", "", nombre));
  for (const [campo, texto, valor] of [["ancho", "Ancho", ancho], ["alto", esTecho ? "Largo" : "Alto", alto], ["cant", "Cantidad", cant]]) {
    const l = crear("label", "", texto), i = crear("input");
    i.type = "number"; i.min = 0; i.step = campo === "cant" ? 1 : 0.01;
    i.inputMode = "decimal"; i.dataset.campo = campo; i.value = valor;
    l.append(i); fila.append(l);
  }
  const x = crear("button", "quitar", "×");
  x.type = "button"; x.setAttribute("aria-label", "Quitar " + nombre);
  x.addEventListener("click", () => { fila.remove(); calcular(); });
  fila.append(x);
  $(contenedor).append(fila);
  calcular();
}
function leerFilas(contenedor) {
  return [...$(contenedor).children].map(f => {
    const v = c => num(f.querySelector(`[data-campo=${c}]`).value);
    return { nombre: f.dataset.nombre, ancho: v("ancho"), alto: v("alto"), cant: v("cant") };
  }).filter(f => f.ancho * f.alto * f.cant > 0);
}
// Combinación de latas que cubre los litros con menos envases y sin sobrante extra
function latas(litros) {
  const tam = [20, 10, 4, 1], total = Math.ceil(litros), mejor = [[]];
  for (let i = 1; i <= total; i++) {
    for (const t of tam) {
      if (t <= i && (!mejor[i] || mejor[i - t].length + 1 < mejor[i].length)) mejor[i] = [...mejor[i - t], t];
    }
  }
  return tam.map(t => [mejor[total].filter(x => x === t).length, t])
    .filter(([c]) => c).map(([c, t]) => `${c} de ${t} L`).join(" + ");
}
let resumen = null;
function calcular() {
  const area = f => f.ancho * f.alto * f.cant;
  const sup = leerFilas("#superficies"), ab = leerFilas("#aberturas");
  const bruta = sup.reduce((s, f) => s + area(f), 0);
  const huecos = ab.reduce((s, f) => s + area(f), 0);
  const neta = Math.max(0, bruta - huecos);
  const manos = num($("#manos").value), rinde = num($("#rinde").value) || 10;
  const margen = 1 + num($("#extra").value) / 100;
  const litros = neta * manos / rinde * margen;
  const fijador = $("#fijador").checked ? neta / 12 * margen : 0;

  $("#rBruta").textContent = fmt(bruta) + " m²";
  $("#rAberturas").textContent = "- " + fmt(huecos) + " m²";
  $("#rNeta").textContent = fmt(neta) + " m²";
  $("#rLitros").textContent = fmt(Math.ceil(litros * 10) / 10);
  $("#rLatas").textContent = neta ? "Comprá: " + latas(litros) : "Cargá las medidas para ver el resultado.";
  $("#rFijador").textContent = fijador ? "Fijador: " + latas(fijador) : "";
  const precio = neta * num(CONFIG.precioPinturaM2);
  $("#rPrecio").textContent = precio ? `Mano de obra orientativa: ${CONFIG.moneda} ${fmt(Math.round(precio))}` : "";

  resumen = neta ? [
    "Hola Cesar, quiero un presupuesto de pintura.",
    ...sup.map(f => `- ${f.nombre}: ${fmt(f.ancho)} x ${fmt(f.alto)} m (x${f.cant})`),
    ...ab.map(f => `- Descontar ${f.nombre.toLowerCase()}: ${fmt(f.ancho)} x ${fmt(f.alto)} m (x${f.cant})`),
    `Superficie: ${fmt(neta)} m²`,
    `Pintura: ${$("#tipo").selectedOptions[0].text}, ${manos} mano(s)`,
    `Estimado: ${latas(litros)}`
  ].join("\n") : null;
}
$("#addPared").addEventListener("click", () => agregarFila("#superficies", "Pared"));
$("#addTecho").addEventListener("click", () => agregarFila("#superficies", "Techo"));
$("#addPuerta").addEventListener("click", () => agregarFila("#aberturas", "Puerta", 0.8, 2));
$("#addVentana").addEventListener("click", () => agregarFila("#aberturas", "Ventana", 1.2, 1.1));
$("#addHab").addEventListener("click", () => {
  const l = num($("#hLargo").value), a = num($("#hAncho").value), h = num($("#hAlto").value);
  if (!l || !a || !h) return aviso("Completá largo, ancho y alto de la habitación.");
  [...$("#superficies").children].filter(f => ![...f.querySelectorAll("input")].slice(0, 2).some(i => i.value)).forEach(f => f.remove());
  agregarFila("#superficies", "Pared larga", l, h, 2);
  agregarFila("#superficies", "Pared corta", a, h, 2);
  ["#hLargo", "#hAncho", "#hAlto"].forEach(s => $(s).value = "");
});
$("#tipo").addEventListener("change", () => { $("#rinde").value = $("#tipo").value; calcular(); });
$(".calc").addEventListener("input", calcular);
$("#limpiar").addEventListener("click", () => {
  $("#superficies").replaceChildren(); $("#aberturas").replaceChildren();
  agregarFila("#superficies", "Pared");
});
$("#enviarCalc").addEventListener("click", () =>
  resumen ? abrirWhatsApp(resumen) : aviso("Primero cargá al menos una pared."));
agregarFila("#superficies", "Pared");

for (const [a, b] of [[2.5, 2.5], [3, 3], [3, 4], [4, 4], [4, 5], [5, 6]]) {
  const m2 = 2 * (a + b) * 2.6 - (0.8 * 2 + 1.2 * 1.1);
  const tr = crear("tr");
  tr.append(crear("td", "", `${fmt(a)} x ${fmt(b)} m`), crear("td", "", fmt(Math.round(m2 * 10) / 10)), crear("td", "", `${Math.ceil(m2 * 2 / 10 * 1.1)} L`));
  $("#tablaRef tbody").append(tr);
}

/* ---------- Guía de plomería ---------- */
const PROBLEMAS = {
  "Pérdida de agua": "Cerrá la llave de paso. Si el agua está cerca de enchufes, cortá la luz desde el tablero sin pisar el agua.",
  "Cañería tapada": "Dejá de usar esa canilla o descarga y no mezcles productos químicos para destapar.",
  "Sin agua caliente": "Revisá si hay agua fría y si el equipo tiene suministro. No desarmes un artefacto a gas: tiene que verlo un gasista matriculado.",
  "Inodoro que pierde": "Cerrá la llave del depósito (o la llave de paso) para no desperdiciar agua.",
  "Humedad en la pared": "Cerrá todas las canillas y mirá el medidor: si sigue girando, puede haber una pérdida oculta."
};
for (const [nombre, consejo] of Object.entries(PROBLEMAS)) {
  const b = crear("button", "", nombre);
  b.type = "button"; b.setAttribute("aria-pressed", false);
  b.addEventListener("click", () => {
    [...$("#problemas").children].forEach(x => x.setAttribute("aria-pressed", x === b));
    $("#consejo").hidden = false;
    $("#consejo p").textContent = consejo;
    $("#consejoWa").onclick = e => { e.preventDefault(); abrirWhatsApp(`Hola Cesar, tengo un problema de plomería: ${nombre}. ¿Podés ayudarme?`); };
  });
  $("#problemas").append(b);
}

/* ---------- Formulario ---------- */
const form = $("#form");
function mensajeForm() {
  const d = Object.fromEntries(new FormData(form));
  const faltan = [...form.querySelectorAll("[required]")].filter(c => !c.value.trim());
  const telMal = d.telefono.replace(/\D/g, "").length < 7;
  $("#error").textContent = faltan.length ? "Completá los campos marcados con *." : telMal ? "Revisá el teléfono." : "";
  if (faltan.length || telMal) { (faltan[0] || form.elements.telefono).focus(); return null; }
  return `Hola Cesar, soy ${d.nombre}.\nServicio: ${d.servicio}\nPlazo: ${d.plazo}\nZona: ${d.zona}\nTeléfono: ${d.telefono}\n\n${d.mensaje}`;
}
form.addEventListener("submit", e => {
  e.preventDefault();
  const m = mensajeForm();
  if (m) abrirWhatsApp(m);
});
if (CONFIG.email) {
  $("#porMail").hidden = false;
  $("#porMail").addEventListener("click", () => {
    const m = mensajeForm();
    if (m) location.href = `mailto:${CONFIG.email}?subject=${encodeURIComponent("Consulta desde la web")}&body=${encodeURIComponent(m)}`;
  });
}

/* ---------- Datos del negocio y opiniones ---------- */
$("#dDueno").textContent = CONFIG.dueno;
for (const [id, valor] of [["#dTel", CONFIG.telefonoVisible], ["#dMail", CONFIG.email], ["#dZona", CONFIG.zona], ["#dHora", CONFIG.horario]])
  $(id).textContent = valor || "Por confirmar";
for (const [nombre, url] of [["Instagram", CONFIG.instagram], ["Facebook", CONFIG.facebook]]) {
  if (!url) continue;
  const a = crear("a", "", nombre);
  a.href = url; a.target = "_blank"; a.rel = "noopener";
  $("#redes").append(a);
}
if (CONFIG.opiniones.length) {
  $("#opinionesSec").hidden = false;
  for (const o of CONFIG.opiniones) {
    const t = crear("blockquote", "tarjeta destacada");
    t.append(crear("p", "", `“${o.texto}”`), crear("b", "", o.nombre));
    $("#opiniones").append(t);
  }
}
$("#anio").textContent = new Date().getFullYear();
