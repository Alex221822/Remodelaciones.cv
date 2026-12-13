"use strict";
const $ = s => document.querySelector(s);
let lista = [...TRABAJOS], pendiente = false;

// Recorta a 4:3 y achica la foto para que la página cargue rápido
async function preparar(archivo) {
  const url = URL.createObjectURL(archivo);
  try {
    const img = new Image();
    img.src = url;
    await img.decode();
    let w = img.naturalWidth, h = img.naturalHeight;
    if (w / h > 4 / 3) w = h * 4 / 3; else h = w * 3 / 4;
    const c = document.createElement("canvas");
    c.width = Math.min(1000, Math.round(w)); c.height = Math.round(c.width * 3 / 4);
    c.getContext("2d").drawImage(img, (img.naturalWidth - w) / 2, (img.naturalHeight - h) / 2, w, h, 0, 0, c.width, c.height);
    return c.toDataURL("image/jpeg", 0.75);
  } finally { URL.revokeObjectURL(url); }
}
function pintar() {
  $("#lista").replaceChildren(...lista.map((t, i) => {
    const fila = document.createElement("p"), x = document.createElement("button");
    fila.textContent = `${t.ejemplo ? "(Ejemplo) " : ""}${t.categoria}: ${t.titulo} `;
    x.type = "button"; x.className = "btn-chico"; x.textContent = "Quitar";
    x.onclick = () => { lista.splice(i, 1); pendiente = true; pintar(); };
    fila.append(x);
    return fila;
  }));
}
$("#nuevo").addEventListener("submit", async e => {
  e.preventDefault();
  $("#estado").textContent = "Procesando fotos…";
  try {
    const nuevo = {
      titulo: $("#titulo").value.trim(), categoria: $("#categoria").value, descripcion: $("#descripcion").value.trim(),
      antes: await preparar($("#fAntes").files[0]), despues: await preparar($("#fDespues").files[0])
    };
    lista = [nuevo, ...lista.filter(t => !t.ejemplo)];   // al cargar uno real se van los ejemplos
    pendiente = true; pintar(); e.target.reset();
    $("#estado").textContent = "Agregado. Cuando termines, descargá trabajos.js.";
  } catch {
    $("#estado").textContent = "No se pudo leer una foto. Probá con JPG o PNG.";
  }
});
$("#descargar").addEventListener("click", () => {
  const texto = "const TRABAJOS = " + JSON.stringify(lista, null, 2) + ";\n";
  const a = document.createElement("a");
  a.href = URL.createObjectURL(new Blob([texto], { type: "text/javascript" }));
  a.download = "trabajos.js";
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  pendiente = false;
});
window.addEventListener("beforeunload", e => { if (pendiente) e.preventDefault(); });
pintar();
