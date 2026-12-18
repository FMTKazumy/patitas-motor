const {
  catalogo,
  contarServicios,
  listarCatalogo,
  profundidad,
  buscarServicio,
  rutaDeServicio,
  precioPaquete,
  serviciosEnRango
} = require("../src/dominio/catalogo");



console.log("Total de servicios del catálogo:", contarServicios(catalogo));
console.log("Profundidad del catálogo:", profundidad(catalogo));
console.log("");
listarCatalogo(catalogo);

const cirugias = catalogo.subcategorias.find((c) => c.nombre === "Cirugías");
console.log("\nServicios en Cirugías:", contarServicios(cirugias));


const ampliado = JSON.parse(JSON.stringify(catalogo));
const especializada = ampliado.subcategorias[0].subcategorias[0];
especializada.subcategorias.push({
  nombre: "Oftalmología",
  servicios: [{ nombre: "Examen de retina", precio: 120000 }],
  subcategorias: []
});

console.log("\nDespués de agregar Oftalmología dentro de Especializada:");
console.log("Total de servicios:", contarServicios(ampliado));
console.log("Profundidad:", profundidad(ampliado));
console.log("");
listarCatalogo(ampliado);


console.log("\n=== buscarServicio ===");
console.log("Primer nivel (Consulta general):", buscarServicio(catalogo, "Consulta general"));
console.log("Nivel más profundo (Gata):", buscarServicio(catalogo, "Gata"));
console.log("Inexistente (Peluquería):", buscarServicio(catalogo, "Peluquería"));

console.log("\n=== rutaDeServicio ===");
console.log("Consulta general:", rutaDeServicio(catalogo, "Consulta general"));
console.log("Gata:", rutaDeServicio(catalogo, "Gata"));
console.log("Peluquería:", rutaDeServicio(catalogo, "Peluquería"));

console.log("\n=== precioPaquete ===");
console.log("Cirugías (780000 con 10 % de descuento):", precioPaquete(cirugias));
const categoriaVacia = { nombre: "Vacía", servicios: [], subcategorias: [] };
console.log("Categoría vacía:", precioPaquete(categoriaVacia));

console.log("\n=== serviciosEnRango (80000 a 150000) ===");
const enRango = serviciosEnRango(catalogo, 80000, 150000);
console.log("Cantidad:", enRango.length);
for (const servicio of enRango) {
  console.log(`  - ${servicio.nombre} ($${servicio.precio})`);
}
console.log("Categoría vacía:", serviciosEnRango(categoriaVacia, 0, 999999));
