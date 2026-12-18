
const {
  catalogo,
  listarCatalogo,
  contarServicios,
  profundidad,
  buscarServicio,
  rutaDeServicio,
  precioPaquete
} = require("./src/dominio/catalogo");
const { simularManana, mostrarReporteOrden, mostrarHistoriales } = require("./src/simulacion");

function titulo(numero, texto) {
  console.log(`\n==================== ${numero}. ${texto} ====================\n`);
}


titulo(1, "CATÁLOGO DE SERVICIOS CON SU JERARQUÍA");
listarCatalogo(catalogo);
console.log(`\nServicios en total: ${contarServicios(catalogo)} | Niveles del catálogo: ${profundidad(catalogo)}`);


titulo(2, "SIMULACIÓN DE LA MAÑANA CON URGENCIAS");
const resultado = simularManana();
mostrarReporteOrden(resultado);


titulo(3, "CORRECCIÓN CON DESHACER Y REHACER");
for (const correccion of resultado.correcciones) {
  console.log(`Durante la mañana (${correccion.hora}) la atención de ${correccion.atendida} se registró por error en ${correccion.digitada} y se corrigió con deshacer().`);
}

const editor = resultado.editor;
const historialNala = () => editor.registro.obtenerHistorial("Nala").obtenerTamanio();
console.log(`\nAtenciones de Nala en su historial: ${historialNala()}`);
const deshecha = editor.deshacer();
console.log(`deshacer(): se quita "${deshecha.atencion.motivo}" de ${deshecha.mascota} -> atenciones de Nala: ${historialNala()}`);
editor.rehacer();
console.log(`rehacer():  vuelve la atención -> atenciones de Nala: ${historialNala()}`);


titulo(4, "HISTORIALES FINALES");
mostrarHistoriales(resultado.registro);


titulo(5, "BÚSQUEDA DE UN SERVICIO, SU RUTA Y EL PRECIO DEL PAQUETE");
const nombreServicio = "Gata";
const servicio = buscarServicio(catalogo, nombreServicio);
const ruta = rutaDeServicio(catalogo, nombreServicio);
console.log(`Servicio: ${servicio.nombre} - $${servicio.precio}`);
console.log(`Ruta: ${ruta.join(" > ")}`);

const categoriaDelPaquete = catalogo.subcategorias.find((c) => c.nombre === ruta[1]);
console.log(`Paquete completo de ${categoriaDelPaquete.nombre} (con 10 % de descuento): $${precioPaquete(categoriaDelPaquete)}`);
console.log(`Servicio que no existe (Peluquería): ${rutaDeServicio(catalogo, "Peluquería")}`);
