const Recepcion = require("./dominio/Recepcion");
const Editor = require("./dominio/Editor");

const llegadas = [
  { mascota: "Toby", 
    tipo: "General", 
    horaLlegada: "08:00", 
    minutoLlegada: 0, 
    motivo: "Control de vacunas" },

  { mascota: "Max", 
    tipo: "General", 
    horaLlegada: "08:05", 
    minutoLlegada: 5, 
    motivo: "Revisión de piel" },

  { mascota: "Luna", 
    tipo: "Urgencia", 
    horaLlegada: "08:10", 
    minutoLlegada: 10, 
    motivo: "Intoxicación" },

  { mascota: "Simón", 
    tipo: "General", 
    horaLlegada: "08:20", 
    minutoLlegada: 20, 
    motivo: "Corte de uñas" },

  { mascota: "Kira", 
    tipo: "Urgencia", 
    horaLlegada: "08:25", 
    minutoLlegada: 25, 
    motivo: "Herida en pata" },

  { mascota: "Nala", 
    tipo: "General", 
    horaLlegada: "08:40", 
    minutoLlegada: 40, 
    motivo: "Desparasitación" },

  { mascota: "Rocky", 
    tipo: "Urgencia", 
    horaLlegada: "09:00", 
    minutoLlegada: 60, 
    motivo: "Dificultad para respirar" },
];

const DURACION_CONSULTA = 20;


const erroresDeRecepcion = { Luna: "Toby" };

function formatearHora(minutos) {
    const horas = 8 + Math.floor(minutos / 60);
    const mins = minutos % 60;
    return `${horas.toString().padStart(2, '0')}:${mins.toString().padStart(2, '0')}`;
}


function llamarSiguienteSeguro(recepcion) {
    if (!recepcion.hayPacientes()) {
        console.log("Aviso: la sala de espera está vacía, no hay a quién llamar.");
        return null;
    }
    return recepcion.llamarSiguiente();
}


function registrarAtencionTerminada(editor, atendido, atencion, minutoActual, correcciones) {
    const hora = formatearHora(minutoActual);
    const mascotaDigitada = erroresDeRecepcion[atendido.mascota] || atendido.mascota;

    editor.agregar(mascotaDigitada, atencion);

    const ultimaAccion = editor.pilaDeshacer.verTope();
    if (ultimaAccion.mascota !== atendido.mascota) {
        console.log(`[${hora}] ERROR de recepción: la atención de ${atendido.mascota} quedó en el historial de ${ultimaAccion.mascota}`);
        editor.deshacer();
        const historialEquivocado = editor.registro.obtenerHistorial(ultimaAccion.mascota);
        console.log(`[${hora}] Se corrige con deshacer(): el historial de ${ultimaAccion.mascota} vuelve a ${historialEquivocado.obtenerTamanio()} atención(es)`);
        editor.agregar(atendido.mascota, atencion);
        correcciones.push({ atendida: atendido.mascota, digitada: ultimaAccion.mascota, hora });
    }

    console.log(`[${hora}] Atención de ${atendido.mascota} registrada en su historial`);
}

function simularManana() {
    const recepcion = new Recepcion();
    const editor = new Editor();
    let minutoActual = 0;
    let consultorioLibreEn = 0;
    let indiceLlegadas = 0;
    let enConsulta = null;
    let atencionEnCurso = null;
    const orden = [];
    const correcciones = [];
    const esperasUrgencias = [];
    const esperasGenerales = [];

    while (indiceLlegadas < llegadas.length || recepcion.hayPacientes() || enConsulta !== null) {

        while (indiceLlegadas < llegadas.length && llegadas[indiceLlegadas].minutoLlegada === minutoActual) {
            const paciente = llegadas[indiceLlegadas];
            recepcion.registrarLlegada(paciente);
            console.log(`[${formatearHora(minutoActual)}] Llega: ${paciente.mascota} (${paciente.tipo})`);
            indiceLlegadas++;
        }

        if (enConsulta !== null && minutoActual >= consultorioLibreEn) {
            registrarAtencionTerminada(editor, enConsulta, atencionEnCurso, minutoActual, correcciones);
            enConsulta = null;
            atencionEnCurso = null;
        }

        if (enConsulta === null && recepcion.hayPacientes()) {
            const atendido = llamarSiguienteSeguro(recepcion);
            const espera = minutoActual - atendido.minutoLlegada;
            const minutoSalida = minutoActual + DURACION_CONSULTA;

            if (atendido.tipo === "Urgencia") {
                esperasUrgencias.push(espera);
            } else {
                esperasGenerales.push(espera);
            }

            console.log(`[${formatearHora(minutoActual)}] Entra a consulta: ${atendido.mascota} (${atendido.tipo}) | Espera: ${espera} min | Sale: ${formatearHora(minutoSalida)}`);

            orden.push({
                mascota: atendido.mascota,
                tipo: atendido.tipo,
                llegada: formatearHora(atendido.minutoLlegada),
                entrada: formatearHora(minutoActual),
                salida: formatearHora(minutoSalida),
                espera: espera,
            });

            atencionEnCurso = {
                hora: formatearHora(minutoActual),
                motivo: atendido.motivo,
                tipo: atendido.tipo,
                espera: espera,
            };
            enConsulta = atendido;
            consultorioLibreEn = minutoSalida;
        }
        minutoActual++;
    }

    console.log(`[${formatearHora(minutoActual - 1)}] Fin de la mañana.`);
    console.log("\nPrueba de seguridad (sala vacía):");
    llamarSiguienteSeguro(recepcion);

    return { registro: editor.registro, editor, orden, correcciones, esperasUrgencias, esperasGenerales };
}

const calcularPromedio = (lista) => lista.reduce((acum, val) => acum + val, 0) / lista.length;

function mostrarReporteOrden(resultado) {
    console.log("\n--- REPORTE DE ATENCIÓN DE LA MAÑANA ---");
    resultado.orden.forEach((turno, i) => {
        console.log(`${i + 1}. ${turno.mascota} (${turno.tipo}) | Llegó: ${turno.llegada} | Entró: ${turno.entrada} | Salió: ${turno.salida} | Espera: ${turno.espera} min`);
    });

    console.log("\n--- RESUMEN DE TIEMPOS DE ESPERA ---");
    console.log(`Promedio Urgencias: ${calcularPromedio(resultado.esperasUrgencias).toFixed(2)} min`);
    console.log(`Promedio Generales: ${calcularPromedio(resultado.esperasGenerales).toFixed(2)} min`);
}

function mostrarHistoriales(registro) {
    console.log("\n--- HISTORIAL ACTUALIZADO DE LAS MASCOTAS ATENDIDAS ---");
    let total = 0;

    for (const mascota of Object.keys(registro.historiales)) {
        const historial = registro.obtenerHistorial(mascota);
        total += historial.obtenerTamanio();
        console.log(`${mascota} (${historial.obtenerTamanio()} atención):`);
        historial.recorrer((atencion) => {
            console.log(`  - [${atencion.hora}] ${atencion.motivo} (${atencion.tipo}) | Espera: ${atencion.espera} min`);
        });
    }

    console.log(`Total de atenciones registradas: ${total}`);
}

module.exports = { simularManana, mostrarReporteOrden, mostrarHistoriales, llamarSiguienteSeguro };

if (require.main === module) {
    const resultado = simularManana();
    mostrarReporteOrden(resultado);
    mostrarHistoriales(resultado.registro);
}
