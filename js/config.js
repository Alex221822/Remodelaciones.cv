/* ==========================================================
   DATOS DEL NEGOCIO  ·  Este es el único archivo que hay que
   editar para poner los datos reales. Lo que quede vacío ("")
   se muestra como "Por confirmar" o no aparece.
   ========================================================== */
const CONFIG = {
  negocio: "CV Pintura y Plomería",
  dueno: "Cesar Vega",

  // WhatsApp con código de país y área, SOLO números.
  // Argentina: 549 + área sin 0 + número sin 15.  Ej: 5493511234567
  // Uruguay: 598 + número.   Brasil: 55 + DDD + número.
  whatsapp: "",
  telefonoVisible: "",   // como se lee: "351 123-4567"
  email: "",
  zona: "",              // "Córdoba capital y alrededores"
  horario: "",           // "Lunes a sábado de 8 a 19 h"
  instagram: "",         // link completo
  facebook: "",

  // Precio de mano de obra por m² (por todas las manos).
  // 0 = la calculadora NO muestra precios.
  precioPinturaM2: 0,
  moneda: "$",

  // Solo opiniones REALES de clientes que hayan dado permiso.
  // Ej: { nombre: "Marta R.", texto: "..." }
  opiniones: []
};
