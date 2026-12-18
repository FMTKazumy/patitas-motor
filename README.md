# Patitas - Motor de la clínica veterinaria (v1.0)

Patitas es el motor de software de una clínica veterinaria, escrito en JavaScript (Node.js) sin librerías externas. Organiza la atención del día: guarda el historial clínico de cada mascota, ordena la sala de espera dando prioridad a las urgencias, permite corregir errores de registro con deshacer y rehacer, y maneja el catálogo de servicios con sus categorías y subcategorías. Todas las estructuras de datos están construidas a mano a partir de nodos.

## Cómo ejecutar

Solo se necesita Node.js. Desde la carpeta del proyecto:

```
node demo.js           # demostración completa en 5 secciones
node pruebas/todo.js   # pruebas finales, cada una muestra OK o FALLA
```

La demostración muestra, en orden:

1. El catálogo de servicios con su jerarquía.
2. La simulación de la mañana con urgencias.
3. La corrección de errores con deshacer y rehacer.
4. Los historiales finales de las mascotas atendidas.
5. La búsqueda de un servicio con su ruta y el precio de su paquete.

Otros scripts que se pueden ejecutar por separado:

```
node src/simulacion.js                    # solo la simulación de la mañana
node src/reporte.js                       # reporte clínico de Lola, Toby y Mía
node pruebas/editor.js                    # traza de deshacer y rehacer
node pruebas/catalogo.js                  # catálogo y funciones recursivas
node pruebas/historial-recursivo.js       # recursión sobre la lista y desbordamiento de pila
node pruebas/cola.js                      # cola contra arreglo con shift
node pruebas/lista.js                     # lista enlazada y casos borde
node pruebas/nodos.js                     # recorrido de nodos enlazados a mano
```

## Estructuras implementadas y su uso en Patitas

| Estructura | Dónde está | Uso en Patitas |
| :--- | :--- | :--- |
| Nodo | `src/estructuras/Nodo.js` | Pieza base de la lista, la cola y la pila |
| ListaEnlazada | `src/estructuras/ListaEnlazada.js` | Historial de atenciones de cada mascota |
| Cola (FIFO) | `src/estructuras/Cola.js` | Fila de la sala de espera |
| Pila (LIFO) | `src/estructuras/Pila.js` | Acciones para deshacer y rehacer |
| RegistroClinico | `src/dominio/RegistroClinico.js` | Un historial (lista enlazada) por mascota |
| Recepcion | `src/dominio/Recepcion.js` | Dos colas (urgencias y generales): las urgencias se llaman primero |
| Editor | `src/dominio/Editor.js` | Agregar y eliminar atenciones con dos pilas (deshacer y rehacer) |
| Catálogo | `src/dominio/catalogo.js` | Servicios en categorías anidadas, recorridas con recursión |

## Complejidad de las operaciones

n es la cantidad de elementos de la estructura.

| Estructura | Operación | Complejidad |
| :--- | :--- | :--- |
| ListaEnlazada | agregarAlInicio, agregarAlFinal, estaVacia, obtenerTamanio | O(1) |
| ListaEnlazada | recorrer, aArreglo, buscar, eliminar, indiceDe, insertarDespuesDe, insertarEn | O(n) |
| ListaEnlazada | tamanioRecursivo, costoTotalRecursivo, buscarRecursivo, imprimirAlReves | O(n) de tiempo y O(n) de pila de llamadas |
| Cola | encolar, desencolar, verFrente, estaVacia, tamanio | O(1) |
| Pila | apilar, desapilar, verTope, estaVacia, tamanio | O(1) |
| RegistroClinico | registrarAtencion, obtenerHistorial | O(1) |
| Recepcion | registrarLlegada, llamarSiguiente, hayPacientes | O(1) |
| Editor | agregar | O(1) |
| Editor | eliminar, deshacer, rehacer | O(n), porque modifican la lista del historial (las pilas son O(1)) |
| Catálogo | contarServicios, listarCatalogo, profundidad, buscarServicio, rutaDeServicio, precioPaquete, serviciosEnRango | O(s), con s = categorías y servicios del catálogo |

## Estructura del proyecto

```
demo.js                    demostración completa
src/
  estructuras/             Nodo, ListaEnlazada, Cola, Pila
  dominio/                 RegistroClinico, Recepcion, Editor, catalogo
  simulacion.js            simulación de la mañana
  reporte.js               reporte clínico
pruebas/                   scripts de prueba (todo.js son las pruebas finales)
bitacora.md                bitácora de estudio y de los 12 MiniRetos
```

## Límites conocidos

- Las versiones recursivas sobre la lista enlazada fallan con `RangeError: Maximum call stack size exceeded` con listas de más de unos 15000 nodos. Para el motor se usan las versiones iterativas (ver la bitácora del MiniReto 11).
