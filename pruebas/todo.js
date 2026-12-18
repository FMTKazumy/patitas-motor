
const Nodo = require("../src/estructuras/Nodo");
const ListaEnlazada = require("../src/estructuras/ListaEnlazada");
const Cola = require("../src/estructuras/Cola");
const Pila = require("../src/estructuras/Pila");
const RegistroClinico = require("../src/dominio/RegistroClinico");
const Recepcion = require("../src/dominio/Recepcion");
const Editor = require("../src/dominio/Editor");
const {
  catalogo,
  contarServicios,
  profundidad,
  buscarServicio,
  rutaDeServicio,
  precioPaquete,
  serviciosEnRango
} = require("../src/dominio/catalogo");

let fallas = 0;

function verificar(nombre, condicion) {
  if (condicion) {
    console.log(`OK     ${nombre}`);
  } else {
    console.log(`FALLA  ${nombre}`);
    fallas++;
  }
}

const mismos = (a, b) => JSON.stringify(a) === JSON.stringify(b);

console.log("=== Nodo ===");
const nodo = new Nodo("A");
verificar("normal: guarda el dato y siguiente empieza en null", nodo.dato === "A" && nodo.siguiente === null);
verificar("borde: acepta un dato null", new Nodo(null).dato === null);

console.log("\n=== ListaEnlazada ===");
const lista = new ListaEnlazada();
lista.agregarAlFinal("B");
lista.agregarAlInicio("A");
lista.agregarAlFinal("C");
verificar("normal: inicio y final dejan [A, B, C]", mismos(lista.aArreglo(), ["A", "B", "C"]) && lista.obtenerTamanio() === 3);
verificar("normal: insertarEn(1, X) deja [A, X, B, C]", (lista.insertarEn(1, "X"), mismos(lista.aArreglo(), ["A", "X", "B", "C"])));
const unica = new ListaEnlazada();
unica.agregarAlFinal("Lola");
verificar("borde: eliminar el único nodo deja la lista vacía con cola null", unica.eliminar((x) => x === "Lola") === "Lola" && unica.estaVacia() && unica.cola === null);
verificar("borde: eliminar en lista vacía o un dato inexistente devuelve null", new ListaEnlazada().eliminar(() => true) === null && lista.eliminar((x) => x === "Z") === null);
verificar("borde: eliminar la cola mueve la cola al penúltimo", (lista.eliminar((x) => x === "C"), lista.cola.dato === "B"));

console.log("\n=== Cola (FIFO) ===");
const cola = new Cola();
cola.encolar(1);
cola.encolar(2);
cola.encolar(3);
verificar("normal: sale primero el que llegó primero", cola.verFrente() === 1 && cola.desencolar() === 1 && cola.desencolar() === 2 && cola.tamanio() === 1);
cola.desencolar();
verificar("borde: al vaciarse, final queda en null y desencolar devuelve null", cola.estaVacia() && cola.final === null && cola.desencolar() === null);

console.log("\n=== Pila (LIFO) ===");
const pila = new Pila();
pila.apilar("a");
pila.apilar("b");
verificar("normal: sale primero el último que entró", pila.verTope() === "b" && pila.desapilar() === "b" && pila.tamanio() === 1);
pila.desapilar();
verificar("borde: pila vacía devuelve null en desapilar y verTope", pila.estaVacia() && pila.desapilar() === null && pila.verTope() === null);

console.log("\n=== RegistroClinico ===");
const registro = new RegistroClinico();
registro.registrarAtencion("Lola", { motivo: "Vacuna" });
registro.registrarAtencion("Lola", { motivo: "Control" });
verificar("normal: las atenciones quedan en orden en el historial de la mascota", mismos(registro.obtenerHistorial("Lola").aArreglo().map((a) => a.motivo), ["Vacuna", "Control"]));
verificar("borde: una mascota sin historial devuelve null", registro.obtenerHistorial("Fantasma") === null);

console.log("\n=== Recepcion (dos colas) ===");
const recepcion = new Recepcion();
recepcion.registrarLlegada({ mascota: "Max", tipo: "General" });
recepcion.registrarLlegada({ mascota: "Luna", tipo: "Urgencia" });
recepcion.registrarLlegada({ mascota: "Simón", tipo: "General" });
verificar("normal: la urgencia pasa primero y los generales siguen en orden de llegada", recepcion.llamarSiguiente().mascota === "Luna" && recepcion.llamarSiguiente().mascota === "Max" && recepcion.llamarSiguiente().mascota === "Simón");
verificar("borde: con la sala vacía hayPacientes es false y llamarSiguiente devuelve null", !recepcion.hayPacientes() && recepcion.llamarSiguiente() === null);

console.log("\n=== Editor (dos pilas) ===");
const editor = new Editor();
const historialDe = () => editor.registro.obtenerHistorial("Max").aArreglo().map((a) => a.id);
for (const id of ["A", "B", "C"]) {
  editor.agregar("Max", { id });
}
verificar("normal: agregar y deshacer quitan la última atención", (editor.deshacer(), mismos(historialDe(), ["A", "B"])));
verificar("normal: rehacer la vuelve a poner", (editor.rehacer(), mismos(historialDe(), ["A", "B", "C"])));
editor.eliminar("Max", (a) => a.id === "A");
editor.deshacer();
verificar("borde: deshacer una eliminación la deja en su posición original", mismos(historialDe(), ["A", "B", "C"]));
editor.deshacer();
editor.agregar("Max", { id: "D" });
verificar("borde: una acción nueva vacía la pila de rehacer", editor.rehacer() === null);
verificar("borde: deshacer y rehacer con las pilas vacías devuelven null", new Editor().deshacer() === null && new Editor().rehacer() === null);

console.log("\n=== Catálogo recursivo ===");
verificar("normal: contarServicios del catálogo original es 9", contarServicios(catalogo) === 9);
verificar("normal: profundidad del catálogo es 3", profundidad(catalogo) === 3);
verificar("normal: ruta de Gata", mismos(rutaDeServicio(catalogo, "Gata"), ["Patitas", "Cirugías", "Esterilización", "Gata"]));
const cirugias = catalogo.subcategorias.find((c) => c.nombre === "Cirugías");
verificar("normal: precioPaquete de Cirugías es 702000 (descuento una sola vez)", precioPaquete(cirugias) === 702000);
verificar("normal: serviciosEnRango(80000, 150000) devuelve 5 servicios", serviciosEnRango(catalogo, 80000, 150000).length === 5);
const vacia = { nombre: "Vacía", servicios: [], subcategorias: [] };
verificar("borde: categoría vacía (0 servicios, 1 nivel, paquete 0, rango [])", contarServicios(vacia) === 0 && profundidad(vacia) === 1 && precioPaquete(vacia) === 0 && serviciosEnRango(vacia, 0, 999999).length === 0);
verificar("borde: un servicio inexistente devuelve null en buscarServicio y rutaDeServicio", buscarServicio(catalogo, "Peluquería") === null && rutaDeServicio(catalogo, "Peluquería") === null);

console.log("\n=== Recursión sobre la lista ===");
const historial = new ListaEnlazada();
historial.agregarAlFinal({ motivo: "Vacuna", costo: 85000 });
historial.agregarAlFinal({ motivo: "Control", costo: 40000 });
verificar("normal: tamaño, costo total y búsqueda recursivos igualan a los iterativos", historial.tamanioRecursivo() === historial.obtenerTamanio() && historial.costoTotalRecursivo() === 125000 && historial.buscarRecursivo((a) => a.motivo === "Control") === historial.buscar((a) => a.motivo === "Control"));
const sinDatos = new ListaEnlazada();
verificar("borde: lista vacía da 0, 0 y null", sinDatos.tamanioRecursivo() === 0 && sinDatos.costoTotalRecursivo() === 0 && sinDatos.buscarRecursivo(() => true) === null);

console.log("");
if (fallas === 0) {
  console.log("RESULTADO: todas las pruebas están OK");
} else {
  console.log(`RESULTADO: ${fallas} prueba(s) con FALLA`);
  process.exitCode = 1;
}
