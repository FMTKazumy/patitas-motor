const ListaEnlazada = require("../src/estructuras/ListaEnlazada");
const RegistroClinico = require("../src/dominio/RegistroClinico");


const registro = new RegistroClinico();
registro.registrarAtencion("Lola (Gata)", { fecha: "02/02", motivo: "Vacunación anual", veterinario: "Dra. Ríos", costo: 85000 });
registro.registrarAtencion("Lola (Gata)", { fecha: "15/03", motivo: "Control de peso", veterinario: "Dr. Gómez", costo: 40000 });
registro.registrarAtencion("Lola (Gata)", { fecha: "20/05", motivo: "Limpieza dental", veterinario: "Dra. Ríos", costo: 150000 });
registro.registrarAtencion("Toby (Perro)", { fecha: "10/01", motivo: "Consulta por cojera", veterinario: "Dr. Gómez", costo: 60000 });
registro.registrarAtencion("Toby (Perro)", { fecha: "12/01", motivo: "Radiografía de pata", veterinario: "Dr. Gómez", costo: 120000 });
registro.registrarAtencion("Toby (Perro)", { fecha: "05/04", motivo: "Vacunación anual", veterinario: "Dra. Ríos", costo: 85000 });
registro.registrarAtencion("Mía (Gata)", { fecha: "18/02", motivo: "Esterilización", veterinario: "Dra. Ríos", costo: 280000 });
registro.registrarAtencion("Mía (Gata)", { fecha: "25/02", motivo: "Control posquirúrgico", veterinario: "Dra. Ríos", costo: 0 });

const esVacuna = (atencion) => atencion.motivo === "Vacunación anual";


console.log("=== Recursiva vs iterativa ===");
for (const mascota of Object.keys(registro.historiales)) {
  const historial = registro.obtenerHistorial(mascota);

  let tamanioIterativo = 0;
  let costoIterativo = 0;
  historial.recorrer((atencion) => {
    tamanioIterativo++;
    costoIterativo += atencion.costo;
  });

  const vacunaIterativa = historial.buscar(esVacuna);
  const vacunaRecursiva = historial.buscarRecursivo(esVacuna);

  console.log(mascota);
  console.log(`  tamaño:      recursivo ${historial.tamanioRecursivo()} | iterativo ${tamanioIterativo} -> ${historial.tamanioRecursivo() === tamanioIterativo ? "IGUAL" : "DIFERENTE"}`);
  console.log(`  costo total: recursivo ${historial.costoTotalRecursivo()} | iterativo ${costoIterativo} -> ${historial.costoTotalRecursivo() === costoIterativo ? "IGUAL" : "DIFERENTE"}`);
  console.log(`  vacuna:      recursivo ${vacunaRecursiva ? vacunaRecursiva.fecha : null} | iterativo ${vacunaIterativa ? vacunaIterativa.fecha : null} -> ${vacunaRecursiva === vacunaIterativa ? "IGUAL" : "DIFERENTE"}`);
}

console.log("\n=== imprimirAlReves: historial de Lola (de la más reciente a la más antigua) ===");
registro.obtenerHistorial("Lola (Gata)").imprimirAlReves((a) => `  [${a.fecha}] ${a.motivo}`);

console.log("\nLista vacía:");
new ListaEnlazada().imprimirAlReves();
console.log("  (no imprime nada y no falla)");

function crearLista(n) {
  const lista = new ListaEnlazada();
  for (let i = 0; i < n; i++) {
    lista.agregarAlFinal({ fecha: "01/01", motivo: "Control", veterinario: "Dra. Ríos", costo: 1 });
  }
  return lista;
}

console.log("\n=== Lista con 100000 atenciones ===");
const grande = crearLista(100000);
console.log("tamaño iterativo (aArreglo):", grande.aArreglo().length);
console.log("obtenerTamanio():", grande.obtenerTamanio());
try {
  console.log("tamanioRecursivo():", grande.tamanioRecursivo());
} catch (error) {
  console.log(`tamanioRecursivo() falló -> ${error.name}: ${error.message}`);
}
try {
  console.log("costoTotalRecursivo():", grande.costoTotalRecursivo());
} catch (error) {
  console.log(`costoTotalRecursivo() falló -> ${error.name}: ${error.message}`);
}


let funciona = 0;
for (const n of [1000, 2000, 5000, 8000, 10000, 12000, 15000, 20000, 50000]) {
  try {
    crearLista(n).tamanioRecursivo();
    funciona = n;
  } catch (error) {
    console.log(`Con ${n} nodos ya falla; el último tamaño que funcionó fue ${funciona}.`);
    break;
  }
}

function medirMarcos() {
  let marcos = 0;
  function bajar() {
    marcos++;
    bajar();
  }
  try {
    bajar();
  } catch (error) {
    return marcos;
  }
}
console.log("Marcos de pila que aguanta una función recursiva simple:", medirMarcos());

console.log("\n=== Tiempo con 5000 nodos (promedio de 2000 repeticiones) ===");
const media = crearLista(5000);
const REPETICIONES = 2000;

function medir(nombre, funcion) {
  funcion();
  const inicio = process.hrtime.bigint();
  for (let i = 0; i < REPETICIONES; i++) {
    funcion();
  }
  const fin = process.hrtime.bigint();
  const microsegundos = Number(fin - inicio) / 1000 / REPETICIONES;
  console.log(`${nombre}: ${microsegundos.toFixed(2)} microsegundos`);
}

medir("tamaño iterativo (recorrer)     ", () => { let c = 0; media.recorrer(() => { c++; }); return c; });
medir("tamaño recursivo                ", () => media.tamanioRecursivo());
medir("costo total iterativo (recorrer)", () => { let t = 0; media.recorrer((a) => { t += a.costo; }); return t; });
medir("costo total recursivo           ", () => media.costoTotalRecursivo());
medir("buscar iterativo (no existe)    ", () => media.buscar((a) => a.motivo === "Cirugía"));
medir("buscar recursivo (no existe)    ", () => media.buscarRecursivo((a) => a.motivo === "Cirugía"));
