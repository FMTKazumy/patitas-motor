# Documentacion de Estudio: Nodos y Listas Enlazadas en JavaScript

## 1. Conceptos Basicos

### Nodo (`class Nodo`)
* **Que es:** Es la pieza minima o "vagon" de la lista. Es un molde que guarda un dato y una flecha hacia el siguiente elemento.
* **Para que sirve:** Para guardar informacion en cualquier lugar de la memoria RAM sin necesitar espacios seguidos (a diferencia de los arreglos).
* **Codigo:**
  ```javascript
  class Nodo {
    constructor(dato) {
      this.dato = dato;       // La informacion que guardamos
      this.siguiente = null;  // La flecha al proximo nodo (empieza vacia)
    }
  }
  module.exports = Nodo;
  ```

### Punteros de la Lista (`cabeza`, `cola` y `null`)
* **Cabeza (`this.cabeza`):** Es la referencia al primer nodo del tren. Es la puerta de entrada obligatoria; si la pierdes o la mueves sin cuidado, pierdes toda la lista.
* **Cola (`this.cola`):** Es la referencia directa al ultimo nodo del tren. Sirve para agregar elementos al final de inmediato sin tener que caminar por toda la lista.
* **Nulo (`null`):** Es un valor vacio que va al final del ultimo nodo para avisarle al programa que el tren se acabo.
* **Caso especial (1 solo nodo):** Si la lista esta vacia y metes un dato, tanto `cabeza` como `cola` apuntan a ese mismo unico nodo (`cabeza -> [A] <- cola`).

---

## 2. El Motor de Recorrido (`while` y `actual`)

### Puntero Auxiliar (`let actual`)
* **Para que sirve:** Es un "dedo viajero" que usamos para caminar por los nodos **sin mover `this.cabeza`**. Si movieras `this.cabeza` directamente dentro de un ciclo, al terminar quedaria en `null` y perderias el inicio de la lista.

### Operador `!==`
* Significa **"estrictamente diferente de"**. `actual !== null` se lee: *"Mientras actual no sea null..."*.

### Regla de oro de las llaves `{ }` en el `while`
* **Adentro del `while`:** Va lo que se repite en cada nodo (leer, sumar, comparar) y la linea obligatoria para avanzar (`actual = actual.siguiente`). Si olvidas avanzar, creas un bucle infinito y se traba la terminal.
* **Afuera del `while`:** Va lo que se hace una sola vez al terminar todo el viaje (imprimir un total final o retornar un arreglo).

### Variantes del `while`
1. `while (actual !== null)` -> Visita todos los nodos hasta salirse de la lista (sirve para imprimir, sumar o buscar).
2. `while (actual.siguiente !== null)` -> Se detiene parado **encima del ultimo nodo** sin salirse (sirve si quieres enganchar algo al final cuando no tienes `cola`).
3. `while (actual !== null && condicion)` -> Avanza mientras no se acabe la lista y no hayas encontrado lo que buscas.

---

## 3. La Clase `ListaEnlazada` (El Jefe de Estacion)

En lugar de conectar nodos a mano uno por uno, encapsulamos toda la logica dentro de una clase que administra `cabeza`, `cola` y `tamanio`:

```javascript
const Nodo = require("./Nodo");

class ListaEnlazada {
  constructor() {
    this.cabeza = null;
    this.cola = null;
    this.tamanio = 0;
  }

  estaVacia() {
    return this.tamanio === 0;
  }

  obtenerTamanio() {
    return this.tamanio;
  }

  // Insertar al inicio: O(1)
  agregarAlInicio(dato) {
    const nuevo = new Nodo(dato);
    if (this.estaVacia()) {
      this.cabeza = nuevo;
      this.cola = nuevo;
    } else {
      nuevo.siguiente = this.cabeza; // 1. Conectar antes de soltar
      this.cabeza = nuevo;           // 2. Mover la cabeza al nuevo inicio
    }
    this.tamanio++;
  }

  // Insertar al final: O(1)
  agregarAlFinal(dato) {
    const nuevo = new Nodo(dato);
    if (this.estaVacia()) {
      this.cabeza = nuevo;
      this.cola = nuevo;
    } else {
      this.cola.siguiente = nuevo;   // 1. Enganchar detras del ultimo
      this.cola = nuevo;             // 2. Mover la cola al nuevo final
    }
    this.tamanio++;
  }

  // Recorrer ejecutando una accion (callback): O(n)
  recorrer(callback) {
    let actual = this.cabeza;
    while (actual !== null) {
      callback(actual.dato);
      actual = actual.siguiente;
    }
  }

  // Convertir la lista a un arreglo normal: O(n)
  aArreglo() {
    const resultado = [];
    let actual = this.cabeza;
    while (actual !== null) {
      resultado.push(actual.dato);
      actual = actual.siguiente;
    }
    return resultado;
  }
}

module.exports = ListaEnlazada;
```

---

## 4. Logica de Insercion en Medio y Eliminacion

### Regla critica al insertar (Al inicio o en medio)
* **Conecta antes de soltar.** Siempre apunta primero la flecha `.siguiente` del nodo nuevo hacia el resto del tren, y **despues** redirige la flecha del nodo anterior (o de `cabeza`) hacia el nodo nuevo. Si lo haces al reves, sueltas el resto de la lista y la pierdes.

### Como funciona la eliminacion y que pasa con el nodo
* **Como se borra:** Te paras en el nodo **anterior** al que quieres eliminar y haces que su flecha `.siguiente` salte directo al nodo que esta despues (`anterior.siguiente = anterior.siguiente.siguiente`).
* **Casos borde a cuidar:**
  * Si borras el unico nodo que habia, tanto `cabeza` como `cola` deben volver a quedar en `null` y `tamanio` en `0`.
  * Si borras el ultimo nodo (`cola`), debes actualizar `this.cola` para que apunte al penultimo nodo.
* **Que pasa con el nodo borrado:** Al quedarse sin nadie que lo apunte, queda huerfano en la memoria. El **Recolector de Basura (Garbage Collector)** de JavaScript lo elimina automaticamente. Si no lo guardaste en una variable antes de desconectarlo, no se puede recuperar.

---

## 5. Eficiencia (Notacion Big O) y Comparacion con Arreglos

* **O(1) - Tiempo constante:** La operacion tarda lo mismo sin importar si hay 5 datos o 5 millones (ej. `agregarAlInicio` y `agregarAlFinal` usando `cola`).
* **O(n) - Tiempo lineal:** El tiempo crece segun la cantidad de datos porque toca recorrer nodo por nodo (ej. `recorrer`, `aArreglo`, `buscar`, `eliminar`).

| Caracteristica | Lista Enlazada | Arreglo (`[ ]`) |
| :--- | :--- | :--- |
| **Tamano** | Dinamico (crece o baja sin limite fijo). | Fijo o costoso de redimensionar. |
| **Memoria** | Dispersa (en cualquier lugar de la RAM). | Contigua (un dato pegado al otro). |
| **Buscar por posicion** | Lento O(n) (hay que caminar desde cabeza). | Rapido O(1) (acceso directo con `lista[i]`). |
| **Insertar al inicio** | Rapido O(1) (solo cambias flechas). | Lento O(n) (toca correr todos los elementos). |

---

## 6. Conexion de Archivos en Node.js y Git

* **Exportar una clase:** `module.exports = NombreClase;` (al final del archivo).
* **Importar una clase:** `const NombreClase = require('./ruta/Archivo');` (al inicio del archivo).

# Apuntes de Estudio - MiniReto 3: Buscar, Insertar en Medio y Eliminar

## 1. Funciones Condicion (Callbacks)
* En los metodos `buscar`, `insertarDespuesDe` y `eliminar`, en vez de pasar un texto fijo, pasamos una **funcion condicion** (ejemplo: `x => x === "Lola"` o `atencion => atencion.motivo === "Control"`).
* Dentro del ciclo `while`, usamos `if (condicion(actual.dato))` para preguntarle a cada nodo si cumple lo que estamos buscando. Si cumple da `true`, si no da `false`.

---

## 2. Metodo `buscar(condicion)` - Complejidad O(n)
* **Para que sirve:** Encontrar un dato dentro de la lista sin importar en que posicion este.
* **Como funciona:** Caminas desde `this.cabeza` con `actual`. Si `condicion(actual.dato)` es verdadero, retornas `actual.dato` de inmediato. Si sales del `while` y llegaste a `null`, retornas `null`.
* **Codigo:**
  ```javascript
  buscar(condicion) {
    let actual = this.cabeza;

    while (actual !== null) {
      if (condicion(actual.dato)) {
        return actual.dato;
      }
      actual = actual.siguiente;
    }

    return null;
  }
  ```

---

## 3. Metodo `insertarDespuesDe(condicion, dato)` - Complejidad O(n)
* **Para que sirve:** Meter un nodo nuevo en medio de la lista (justo despues de un nodo especifico).
* **Regla critica (Conecta antes de soltar):**
  1. Primero enganchas el nuevo nodo al resto del tren (`nuevo.siguiente = actual.siguiente`).
  2. Despues rediriges la flecha del nodo donde estas parado hacia el nuevo (`actual.siguiente = nuevo`). Si lo haces al reves, sueltas el resto de la lista y la pierdes.
  3. **Caso borde de la cola:** Si insertaste justo despues de `this.cola`, actualizas `this.cola = nuevo`.
* **Codigo:**
  ```javascript
  insertarDespuesDe(condicion, dato) {
    let actual = this.cabeza;

    while (actual !== null) {
      if (condicion(actual.dato)) {
        const nuevo = new Nodo(dato);
        nuevo.siguiente = actual.siguiente;
        actual.siguiente = nuevo;

        if (actual === this.cola) {
          this.cola = nuevo;
        }

        this.tamanio++;
        return true;
      }
      actual = actual.siguiente;
    }

    return false;
  }
  ```

---

## 4. Metodo `eliminar(condicion)` con Dos Punteros - Complejidad O(n)
* **Por que dos punteros:** Como en una lista simple las flechas solo miran hacia adelante, para borrar un nodo necesitas estar parado en el de atras. Por eso caminas con dos variables: `anterior` (empieza en `null`) y `actual` (empieza en `this.cabeza`).
* **Los casos borde que debes controlar:**
  1. **Lista vacia:** Si `this.estaVacia()`, retornas `null` de una vez.
  2. **Borrar la cabeza (`anterior === null`):** Mueves `this.cabeza = actual.siguiente`. Si era el unico nodo que habia (`this.cabeza === null`), tambien pones `this.cola = null` para que no quede apuntando a un fantasma.
  3. **Borrar en medio:** Haces un puente saltandote el nodo (`anterior.siguiente = actual.siguiente`).
  4. **Borrar la cola (`actual === this.cola`):** Haces el puente hacia `null` y mueves `this.cola = anterior`.
  5. **Tamaño:** Siempre restas `this.tamanio--` antes de retornar `actual.dato`.
* **Que pasa con el nodo borrado:** Al quedarse sin nadie que lo apunte, el **Recolector de Basura (Garbage Collector)** de JavaScript lo limpia solo de la memoria. Si no lo retornas o guardas antes, no se puede recuperar.
* **Codigo:**
  ```javascript
  eliminar(condicion) {
    if (this.estaVacia()) {
      return null;
    }

    let anterior = null;
    let actual = this.cabeza;

    while (actual !== null) {
      if (condicion(actual.dato)) {
        if (anterior === null) {
          this.cabeza = actual.siguiente;
          if (this.cabeza === null) {
            this.cola = null;
          }
        } else {
          anterior.siguiente = actual.siguiente;
          if (actual === this.cola) {
            this.cola = anterior;
          }
        }

        this.tamanio--;
        return actual.dato;
      }

      anterior = actual;
      actual = actual.siguiente;
    }

    return null;
  }
  ```

---

## 5. Errores comunes que ya aprendiste a evitar
* **Nunca pongas `;` despues de un `if (...)` o `while (...)`:** Corta la instruccion antes de entrar a las llaves `{ }` y hace que el codigo de abajo se ejecute siempre.
* **Verifica siempre que `this.estaVacia()` lleve parentesis `()`:** Sin parentesis estas preguntando si la funcion existe, no ejecutandola.


# Apuntes de Estudio - MiniReto 4: RegistroClinico y Reporte Final

## 1. Como funciona `RegistroClinico` (El Archivador de Carpetas)
* **Que es:** Es la clase que conecta tu estructura de datos (`ListaEnlazada`) con el problema real de la veterinaria.
* **Como guarda los datos (`this.historiales = {}`):** Usamos un objeto de JavaScript como un archivador. La clave (etiqueta de la carpeta) es el nombre de la mascota (`"Lola (Gata)"`) y el valor guardado adentro es una `ListaEnlazada` completa con todas sus consultas.
* **Como agrega una atencion (`registrarAtencion`):**
  1. Primero revisa si la mascota **no** tiene carpeta todavia usando `if (!this.historiales[mascota])`. El signo `!` significa "no".
  2. Si no existe, le fabrica una carpeta nueva con una lista vacia (`this.historiales[mascota] = new ListaEnlazada()`).
  3. Luego mete la consulta al final de su lista (`this.historiales[mascota].agregarAlFinal(atencion)`).
* **Codigo:**
  ```javascript
  const ListaEnlazada = require('./ListaEnlazada');

  class RegistroClinico {
    constructor() {
      this.historiales = {};
    }

    registrarAtencion(mascota, atencion) {
      if (!this.historiales[mascota]) {
        this.historiales[mascota] = new ListaEnlazada();
      }
      this.historiales[mascota].agregarAlFinal(atencion);
    }

    obtenerHistorial(mascota) {
      return this.historiales[mascota] || null;
    }
  }

  module.exports = RegistroClinico;
  ```

---

## 2. Herramientas de JavaScript que usaste en `reporte.js`

### `Object.keys(objeto)`
* **Para que sirve:** Toma un objeto y te devuelve un arreglo normal con los nombres de todas sus claves (las etiquetas de las carpetas).
* **Ejemplo:** `Object.keys(registro.historiales)` devuelve `["Lola (Gata)", "Toby (Perro)", "Mía (Gata)"]`.

### Ciclo `for (const elemento of arreglo)`
* **Para que sirve:** Sirve para recorrer un arreglo elemento por elemento de forma limpia sin tener que usar contadores (`i = 0`). En tu reporte, repite todo el bloque una vez por cada mascota.

### Comillas invertidas (`` ` ``) y `${ }` (Template Literals)
* **Diferencia entre comillas:**
  * Las comillas normales (`"..."` y `'...'`) sirven solo para texto fijo.
  * Las comillas invertidas (`` `...` ``) permiten meter variables o calculos adentro del texto.
* **Para que sirve `${ }`:** Es el hueco donde metes una variable adentro de unas comillas invertidas para que JavaScript imprima su valor.
* **Por que viste dos `$` (`$${costoTotal}`):** El primer `$` esta afuera y es solo el simbolo de pesos en texto normal; el segundo viene pegado a `{costoTotal}` para insertar el numero.

### Operador Ternario (`condicion ? valorSiVerdadero : valorSiFalso`)
* **Para que sirve:** Es una forma corta de escribir un `if / else` en una sola linea para asignar un valor.
* **Como leerlo en tu codigo:**
  ```javascript
  const infoVacuna = vacuna ? `${vacuna.fecha} (${vacuna.veterinario})` : "sin registro";
  ```
  Se lee: *"¿La variable `vacuna` tiene datos? Si si tiene, arma el texto con la fecha y el doctor; si es `null` (como paso con Mia), pon el texto 'sin registro'"*.

---

## 3. Como se conectaron todas las piezas en el Reporte
1. `registro.obtenerHistorial(mascota)` saca la `ListaEnlazada` de esa mascota.
2. `historial.obtenerTamanio()` entrega cuantas citas tuvo en total (tiempo O(1)).
3. `historial.recorrer(...)` camina por todas las citas en orden cronologico para imprimirlas e ir sumando `costoTotal += atencion.costo` (tiempo O(n)).
4. `historial.buscar(...)` busca especificamente la cita cuyo motivo sea `"Vacunación anual"` y devuelve el objeto de la cita o `null` si nunca se la pusieron (tiempo O(n)).

---

## 4. Errores de sintaxis que aprendiste a detectar
* **Comas vs. Puntos:** Un punto (`.`) conecta un objeto con sus metodos o rutas (`./RegistroClinico`, `lista.agregarAlFinal`). Si pones una coma (`,`), JavaScript se confunde.
* **Mayusculas y minusculas:** En Linux y Node.js los nombres de archivos y clases distinguen estrictamente entre mayusculas y minusculas (`ListaEnlazada` no es lo mismo que `listaEnlazada`).
* **Texto exacto en busquedas:** Si buscas `"Vacunación anual"` con tilde, el dato guardado tambien debe tener la tilde o la comparacion (`===`) dara falso.



# Documentacion de Estudio: Colas, Prioridades y Simulación en JavaScript

## 1. Estructura de Datos: Cola (`class Cola`)

### Cola FIFO (`First In, First Out`)
* **Que es:** Una estructura de datos lineal donde el primer elemento en entrar es el primero en salir (como una fila en la recepcion).
* **Para que sirve:** Para gestionar turnos, pedidos o procesos respetando estrictamente su orden de llegada en tiempo constante **O(1)**.
* **Codigo:**
  ```javascript
  class Cola {
      constructor() {
          this.frente = null;   // Puntero al primero en ser atendido
          this.final = null;    // Puntero al ultimo que llego a la fila
          this.longitud = 0;    // Contador para saber el tamaño en O(1)
      }
  }
  ```

### Punteros y Operaciones de la Cola (`encolar` y `desencolar`)
* **Frente (`this.frente`):** Apunta al nodo mas antiguo de la fila. Al llamar a `desencolar()`, solo movemos este puntero hacia `this.frente.siguiente` sin mover los demas elementos en memoria (**O(1)**).
* **Final (`this.final`):** Apunta al ultimo nodo. Permite enganchar turnos nuevos (`this.final.siguiente = nuevoNodo`) sin recorrer toda la fila. Si al desencolar la cola queda vacia, `this.final` debe volver a `null`.
* **Complejidad vs Arreglo:** Usar `shift()` en un arreglo tarda **O(n)** porque obliga a reindexar y correr todos los elementos hacia la izquierda cada vez que sale el primero.

---

## 2. Gestion de Prioridades (`class Recepcion`)

### Doble Cola con Prioridad
* **Que es:** Una clase administradora que contiene dos instancias independientes de `Cola` (`this.urgencias` y `this.generales`).
* **Para que sirve:** Para atender casos criticos antes que consultas normales, manteniendo el orden de llegada interno (**FIFO**) dentro de cada categoria.
* **Codigo:**
  ```javascript
  llamarSiguiente() {
      if (!this.urgencias.estaVacia()) {
          return this.urgencias.desencolar();   // Prioridad absoluta a urgencias
      } else if (!this.generales.estaVacia()) {
          return this.generales.desencolar();   // Si no hay urgencias, pasan generales
      }
      return null;
  }
  ```

---

## 3. Herramientas de Simulacion y Metodos de JavaScript

### Calculo del Reloj (`Math.floor` y `%`)
* **Que es:** Operaciones matematicas para convertir minutos acumulados (ej. `85`) a formato de hora reloj (`"09:25"`).
* **Para que sirve:** Evita errores al sumar horas y minutos como texto durante una simulacion minuto a minuto.
* **Codigo:**
  ```javascript
  function formatearHora(minutos) {
      const horas = 8 + Math.floor(minutos / 60); // Division entera: saca las horas completas
      const mins = minutos % 60;                  // Modulo (%): saca los minutos que sobran
      return `${horas.toString().padStart(2, '0')}:${mins.toString().padStart(2, '0')}`;
  }
  ```

### Formateo de Texto (`.toString()` y `.padStart()`)
* **`.toString()`:** Convierte un numero en cadena de texto para poder manipular sus caracteres.
* **`.padStart(2, '0')`:** Rellena el texto por la izquierda con ceros hasta completar 2 caracteres (convierte `"5"` en `"05"`).

### Arreglos y Funciones Flecha (`.reduce()`, `=>` y `.toFixed()`)
* **Funcion Flecha (`=>`):** Forma corta de escribir funciones en JavaScript.
* **`.reduce((acum, val) => acum + val, 0)`:** Recorre un arreglo de numeros y los suma todos en una sola variable acumuladora (`acum`) que inicia en `0`.
* **`.toFixed(2)`:** Corta y redondea un numero decimal a exactamente 2 decimales (ej. `8.3333` pasa a `"8.33"`).
* **Codigo:**
  ```javascript
  // Suma todos los tiempos de espera y los divide entre la cantidad de pacientes
  const calcularPromedio = (lista) => lista.reduce((acum, val) => acum + val, 0) / lista.length;
  console.log(calcularPromedio(esperasUrgencias).toFixed(2));
  ```

### Medicion de Rendimiento (`console.time` y `console.timeEnd`)
* **Que es:** Un cronometro nativo de Node.js para medir cuanto tarda en ejecutarse un bloque de codigo en milisegundos.
* **Para que sirve:** Para comprobar en la practica la diferencia de velocidad entre una estructura **O(1)** (Cola con nodos) y una **O(n)** (Arreglo con `shift()`).









--------------------------------------------------






BITACORA Mini reto 1 |Semana 2| día 1 | 17/11/2026
cabeza -> [02/02 Vacunación | $85.000] -> [15/03 Control de peso | $40.000] -> [20/05 Limpieza dental | $150.000] -> null

BITACORA Mini reto 2 |Semana 2| día 1 | 17/11/2026
• Lista vacía (cabeza: null, cola: null): Al agregar el nodo A, tanto cabeza como cola pasan a apuntar a A (cabeza -> [A] <- cola).
• Lista con un nodo ([A]):
	• Al inicio (B): B.siguiente apunta a A, y cabeza se mueve a B (cola se queda en A).
	• Al final (B): cola.siguiente (que es A.siguiente) apunta a B, y cola se mueve a B (cabeza se queda en A).
• Lista con varios nodos ([A] -> [B]): Funciona exactamente igual que con un nodo: solo tocas un extremo sin recorrer nada.


Como se mueven cabeza y cola al insertar:

Al inicio (agregarAlInicio):
- Lista vacia: cabeza -> [A] <- cola (los dos apuntan al mismo porque es el unico)
- Con 1 nodo: cabeza -> [B] -> [A] <- cola (B apunta a A y cabeza pasa a ser B, la cola no se mueve)
- Con varios: cabeza -> [C] -> [B] -> [A] <- cola (C se engancha antes de B y cabeza sube a C)

Al final (agregarAlFinal):
- Lista vacia: cabeza -> [A] <- cola (igual, los dos apuntan al unico nodo)
- Con 1 nodo: cabeza -> [A] -> [B] <- cola (el siguiente de la cola apunta a B y cola pasa a ser B)
- Con varios: cabeza -> [A] -> [B] -> [C] <- cola (se engancha detras de la cola actual y cola baja a C)

Complejidad (Big O):
- agregarAlInicio y agregarAlFinal: O(1) porque van directo a la cabeza o a la cola sin recorrer nada.
- estaVacia y obtenerTamanio: O(1) porque solo miran las variables que ya tenemos guardadas.
- recorrer y aArreglo: O(n) porque les toca caminar por toda la lista desde la cabeza hasta null.

BITACORA Mini reto 1 |Semana 2| día 1 | 17/11/2026

1. buscar:
Voy pasando nodo por nodo desde la cabeza con un while. Si encuentro lo que busco lo devuelvo de una, y si llego a null sin encontrar nada devuelvo null.

2. insertarDespuesDe:
Busco el nodo donde quiero meter el dato nuevo. Cuando lo encuentro, primero conecto el nodo nuevo al que seguia para no soltar el resto de la lista, y ya despues si conecto el actual al nuevo. Si lo meti despues de la cola, actualizo la cola.

3. eliminar (con anterior y actual):
Como las flechas solo van para adelante, me toca caminar con dos variables: actual que va mirando el nodo y anterior que viene un paso atras.
- Si la lista esta vacia devuelve null.
- Si solo habia un nodo, borro la cabeza y tambien dejo la cola en null para que no quede apuntando a nada.
- Si borro la cabeza (cuando anterior es null), solo muevo la cabeza al siguiente.
- Si borro uno del medio, salto el nodo conectando el anterior con el que sigue (anterior.siguiente = actual.siguiente) y el nodo suelto se borra solo de la memoria.
- Si borro la cola, hago lo mismo y muevo la cola al anterior.
- Si no existe el dato, llega a null y devuelve null.

**Big O:**
Los tres metodos son O(n) porque en el peor caso toca recorrer toda la lista para encontrar el nodo.

BITACORA Mini reto 4 |Semana 2| día 1 | 17/11/2026

**Por que use una lista enlazada y un objeto para las mascotas:**
- Use un objeto normal para guardar cada mascota con su nombre y encontrar su carpeta al instante.
- Adentro de cada mascota use una lista enlazada porque las consultas medicas van aumentando sin un limite fijo y se van leyendo en orden desde la primera hasta la ultima.

**Que pasaria si tuviera que buscar entre 10.000 citas:**
- Encontrar la carpeta de la mascota por su nombre seguiria siendo inmediato (O(1)).
- Pero buscar una cita especifica dentro de un historial tan largo se pondria lento (O(n)), porque tocaria ir revisando cita por cita desde la primera hasta dar con ella.

BITACORA Mini reto 5 |Semana 2| día 2 | 18/11/2026

Me piden antes de tocar el código, dibujar el estado de una cola con referencias "frente" y "final" despues de encolar a Lola, Toby y Mía y desencolar de una vez.

Bajo el principio de FIFO:

frente --> [Lola] --> [Toby] --> [Mía] --> null

                                   ^
                                  final 

como sale Lola, el puntero frente apunta a Toby y el final sigue igual a Mía.
frente --> [Toby] --> [Mía] --> null

                        ^
                      final 

PRUEBAS DE TIEMPO

Cola con Nodos:  9.34 ms
Arreglo tradicional (push/shift): 673.05 ms

En cola con nodos tardó menos tiempo porque el codigo va directo a la dirreción de memoria que necesita (O(1)).

Por el contrario, el arreglo con shift lo que hace es recorrer todo el codigo, es decir, si sale alguno de la lista lo que sucede es que todos los demás se corren un espacio a la izquierda, lo que sería O(n), esto le toma más tiempo al programa y por lo tanto tarda más en ejecutarse.

BITACORA Mini reto 6 |Semana 2| día 2 | 18/11/2026

08:00 Toby -- General

1. El consultorio está libre, Toby entra de inmediato a las 08:00 y termina a las 08:20

2. 08:20 Toby -- Sale de consulta
    2.1 Mientras Toby consultaba, llegaron dos mascotas: Max a las 08:05 (general), Luna 08:10 URGENCIA y Simón 08:20 (General)
    2.2 Como Luna es ugencia, se salta a Max e ingresa inmediatamente a consulta 08:20 y términa 8:40
    2.3 Espera de luna: 10 min (08:10-08:20)

3. 08:40 Luna -- Sale de consulta
    3.1 Mientras se atendía la urgencia de Luna, llegaron: Kira 08:25 URGENCIA y Nala 08:40 general
    3.2 En sala de espera tenemos: Max general 08:05, Simón general 08:20, Kira URGENCIA 08:25 y Nala general 08:40
        3.3 Como Kira es URGENCIA, se salta a Max, Simón y Nala, e ingresa a consulta a las 08:40 y termina a las 09:00
    3.4 Espera de Kira: 15 min (08:25-08:40)

4. 09:00 Kira -- Sale de consulta
    4.1 Justo a las 09:00 llega Rocky URGENCIA
    4.2 En sala de espera tenemos: Max general 08:05, Simón general 08:20, Nala general 08:40 y Rocky URGENCIA 09:00
    4.3 Como Rocky es URGENCIA, tiene prioridad e ingresa inmediatamente a las 09:00 y termina a las 09:20
    4.4 Espera de Rocky: 0 min (09:00-09:00)

5. 09:20 Rocky -- Sale de consulta
    5.1 Ya no quedan urgencias en espera, así que se atienden las generales en orden de llegada (FIFO)
    5.2 Ingresa Max general (llegó 08:05) a las 09:20 y termina a las 09:40
    5.3 Espera de Max: 75 min (08:05-09:20)

6. 09:40 Max -- Sale de consulta
    6.1 Ingresa Simón general (llegó 08:20) a las 09:40 y termina a las 10:00
    6.2 Espera de Simón: 80 min (08:20-09:40)

7. 10:00 Simón -- Sale de consulta
    7.1 Ingresa la última paciente, Nala general (llegó 08:40) a las 10:00 y termina a las 10:20
    7.2 Espera de Nala: 80 min (08:40-10:00)

--- RESUMEN DE PROMEDIOS ---
- Promedio espera Urgencias: (10 + 15 + 0) / 3 = 8.33 min
- Promedio espera Generales: (0 + 75 + 80 + 80) / 4 = 58.75 min


8. Verificación contra la simulación (node src/simulacion.js)
    8.1 Al ejecutar el código, el orden de atención coincidió exactamente con el cálculo manual: Toby -> Luna -> Kira -> Rocky -> Max -> Simón -> Nala
    8.2 Los promedios reales fueron: 8.33 min para Urgencias y 58.75 min para Generales (100% iguales a la traza a mano)
    8.3 Conclusión: El uso de dos colas FIFO independientes prioriza las urgencias sin alterar el orden de llegada interno de cada fila

BITACORA Mini reto 7 |Semana 2| día 2 | 20/11/2026

DECISIÓN DE DISEÑO DE LA PILA (LIFO)

Construí la clase Pila usando nodos enlazados (reutilizando Nodo.js) con un puntero "tope" y un contador "longitud".

Bajo el principio LIFO (el último en entrar es el primero en salir):

tope --> [accion B] --> [accion A] --> null

Todas las operaciones (apilar, desapilar, verTope, estaVacia y tamanio) son O(1) porque el código va directo a la referencia de memoria del "tope" sin tener que recorrer toda la estructura ni correr elementos de posición.

TRAZA DE LOS 8 PASOS (node pruebas/editor.js)

1. Paso 1: agregar A
    1.1 Se registra A en el historial clínico: ["A"]
    1.2 Pila Deshacer (tope -> base): [agregar(A)]
    1.3 Pila Rehacer (tope -> base): [] (vacía)

2. Paso 2: agregar B
    2.1 Se registra B en el historial clínico: ["A", "B"]
    2.2 Pila Deshacer (tope -> base): [agregar(B) -> agregar(A)]
    2.3 Pila Rehacer (tope -> base): [] (vacía)

3. Paso 3: eliminar A
    3.1 Se elimina A del historial clínico: ["B"]
    3.2 Pila Deshacer (tope -> base): [eliminar(A) -> agregar(B) -> agregar(A)]
    3.3 Pila Rehacer (tope -> base): [] (vacía)

4. Paso 4: deshacer
    4.1 Saca eliminar(A) de Pila Deshacer, revierte el borrado y lo pasa a Pila Rehacer
    4.2 Historial clínico resultante: ["A", "B"] (A vuelve a su posición original, porque la acción guarda el índice donde estaba)
    4.3 Pila Deshacer (tope -> base): [agregar(B) -> agregar(A)]
    4.4 Pila Rehacer (tope -> base): [eliminar(A)]

5. Paso 5: deshacer
    5.1 Saca agregar(B) de Pila Deshacer, elimina B del historial y lo pasa a Pila Rehacer
    5.2 Historial clínico resultante: ["A"]
    5.3 Pila Deshacer (tope -> base): [agregar(A)]
    5.4 Pila Rehacer (tope -> base): [agregar(B) -> eliminar(A)]

6. Paso 6: rehacer
    6.1 Saca agregar(B) de Pila Rehacer, vuelve a registrar B y lo devuelve a Pila Deshacer
    6.2 Historial clínico resultante: ["A", "B"]
    6.3 Pila Deshacer (tope -> base): [agregar(B) -> agregar(A)]
    6.4 Pila Rehacer (tope -> base): [eliminar(A)]

7. Paso 7: agregar C
    7.1 Se registra C en el historial clínico: ["A", "B", "C"]
    7.2 Regla de editor: al hacer una acción nueva después de deshacer, Pila Rehacer se vacía por completo
    7.3 Pila Deshacer (tope -> base): [agregar(C) -> agregar(B) -> agregar(A)]
    7.4 Pila Rehacer (tope -> base): [] (vacía)

8. Paso 8: rehacer
    8.1 Como Pila Rehacer está vacía, rehacer() retorna null y no modifica nada
    8.2 Historial clínico final: ["A", "B", "C"]
    8.3 Pila Deshacer (tope -> base): [agregar(C) -> agregar(B) -> agregar(A)]
    8.4 Pila Rehacer (tope -> base): [] (vacía)

--- CONCLUSIÓN ---
- El uso de dos pilas LIFO independientes permite viajar hacia atrás (deshacer) y hacia adelante (rehacer), manteniendo el historial clínico sincronizado en cada paso y sin lanzar errores cuando alguna pila queda vacía.
- Las operaciones de la Pila (apilar, desapilar, verTope) son O(1). Deshacer y rehacer completos son O(n) porque además modifican la lista enlazada del historial (buscar el nodo o insertarlo en su posición).

CORRECCIÓN DEL MINIRETO 7 

1. Fallo encontrado: en el paso 4, deshacer "eliminar(A)" dejaba el historial en ["B", "A"] en vez de ["A", "B"], porque reinsertaba la atención con registrarAtencion (siempre al final). Eso no cumple "deshacer revierte exactamente la última acción".
2. Solución:
    2.1 ListaEnlazada.indiceDe(condicion): devuelve la posición del nodo (o -1).
    2.2 ListaEnlazada.insertarEn(indice, dato): inserta en esa posición (al inicio, en medio o al final).
    2.3 Editor.eliminar guarda el índice dentro de la acción y Editor.deshacer reinserta la atención con insertarEn.
3. Prueba extra: eliminar la primera, la del medio y la última de [A, B, C] y deshacer deja siempre ["A", "B", "C"]; rehacer vuelve a quitarla.


BITACORA Mini reto 8 |Semana 2| día 2 | 

1. Integración de la recepción con el editor (src/simulacion.js)
    1.1 simularManana() usa Recepcion (dos colas) para llamar a los pacientes y Editor (dos pilas) para registrar las atenciones.
    1.2 Cuando una mascota termina su consulta (20 min después de entrar), se llama a editor.agregar(mascota, atencion), así la atención queda en su historial y en la pila de deshacer.
    1.3 La atención guarda: hora de entrada, motivo, tipo (General/Urgencia) y minutos de espera.

2. Error de recepción simulado y su corrección
    2.1 A las 08:40 termina Luna (urgencia). La recepcionista escribe por error el nombre de Toby.
    2.2 Estado después del error: Pila Deshacer (tope -> base): [agregar(Luna en Toby) -> agregar(Toby)]. El historial de Toby tiene 2 atenciones.
    2.3 Detección: se mira editor.pilaDeshacer.verTope() y la mascota de esa acción (Toby) no coincide con la mascota atendida (Luna).
    2.4 Corrección con deshacer(): Pila Deshacer: [agregar(Toby)] | Pila Rehacer: [agregar(Luna en Toby)]. El historial de Toby vuelve a 1 atención (la suya).
    2.5 Se registra la atención correcta con editor.agregar("Luna", atencion): Pila Deshacer: [agregar(Luna) -> agregar(Toby)] | Pila Rehacer: [] (vacía, porque una acción nueva la limpia).

3. Validación de seguridad
    3.1 llamarSiguienteSeguro(recepcion) pregunta primero recepcion.hayPacientes(). Si la sala está vacía muestra "Aviso: la sala de espera está vacía, no hay a quién llamar." y devuelve null, sin error.
    3.2 Se probó al final de la mañana, cuando ya no quedaba nadie en las colas.

4. Tabla de estructuras del motor

| Estructura | Principio | Uso en Patitas | Complejidad de sus operaciones principales |
| :--- | :--- | :--- | :--- |
| Nodo | Pieza base | Guarda un dato y la flecha al siguiente | Crear un nodo: O(1) |
| ListaEnlazada | Secuencial | Historial de atenciones de una mascota | agregarAlInicio / agregarAlFinal: O(1). buscar, eliminar, insertarDespuesDe, recorrer, aArreglo: O(n) |
| Cola | FIFO | Sala de espera (una fila por tipo) | encolar, desencolar, verFrente: O(1) |
| Pila | LIFO | Acciones para deshacer y rehacer | apilar, desapilar, verTope: O(1) |
| RegistroClinico | Secuencial (objeto + lista) | Un historial por mascota | registrarAtencion: O(1). obtenerHistorial: O(1) |
| Recepcion | FIFO con prioridad (dos colas) | Decide quién entra a consulta | registrarLlegada: O(1). llamarSiguiente: O(1) |
| Editor | LIFO (dos pilas) | Corregir errores del registro | agregar: O(1). eliminar, deshacer y rehacer: O(n) por modificar la lista (las pilas son O(1)) |

5. Verificación (node src/simulacion.js)
    5.1 Orden de atención: Toby -> Luna -> Kira -> Rocky -> Max -> Simón -> Nala (igual al del MiniReto 6).
    5.2 Promedios: 8.33 min para Urgencias y 58.75 min para Generales (iguales a la traza a mano del MiniReto 6).
    5.3 Las 7 atenciones quedaron cada una en el historial de su mascota (1 por mascota, total 7), y el historial de Toby no se quedó con la atención de Luna.
    5.4 El programa termina sin errores.


BITACORA Mini reto 9 |Semana 2| día 3 | 

DISEÑO DE CADA FUNCIÓN (escrito antes de programar)

Todas reciben una categoría con la forma { nombre, servicios: [...], subcategorias: [...] }. El caso base es implícito: una categoría sin subcategorías hace que el for...of no itere ninguna vez y la recursión se detiene sola.

1. contarServicios(categoria)
    1.1 Caso base: categoría sin subcategorías. Devuelve solo la cantidad de sus servicios.
    1.2 Reducción: pasar de la categoría a cada una de sus subcategorías (un nivel más abajo).
    1.3 Combinación: servicios propios + suma de lo que devuelve contarServicios en cada subcategoría.

2. listarCatalogo(categoria, nivel)
    2.1 Caso base: categoría sin subcategorías. Imprime su nombre y sus servicios y termina.
    2.2 Reducción: llamar a listarCatalogo(subcategoria, nivel + 1).
    2.3 Combinación: no devuelve nada, el resultado es el orden de impresión: primero la categoría y sus servicios, después lo de sus subcategorías. La sangría es " ".repeat(nivel * 2).

3. profundidad(categoria)
    3.1 Caso base: categoría sin subcategorías. Tiene 1 nivel (1 + 0).
    3.2 Reducción: pedir la profundidad de cada subcategoría.
    3.3 Combinación: 1 + el máximo de las profundidades de las subcategorías (no la suma).

TRAZA DE LA PILA DE LLAMADAS: contarServicios sobre "Cirugías" (tope a la derecha)

1. Se llama contarServicios(Cirugías)
    1.1 Pila: [Cirugías]
    1.2 total = 0 (Cirugías no tiene servicios propios). Subcategorías: Esterilización y Limpieza dental.
2. El for...of llama contarServicios(Esterilización)
    2.1 Pila: [Cirugías, Esterilización]
    2.2 total = 2 (Gata y Perra). No tiene subcategorías, el for no itera (caso base). Retorna 2.
3. Esterilización sale de la pila. Pila: [Cirugías]. En Cirugías: total = 0 + 2 = 2.
4. El for...of llama contarServicios(Limpieza dental)
    4.1 Pila: [Cirugías, Limpieza dental]
    4.2 total = 1 (Con anestesia). Caso base. Retorna 1.
5. Limpieza dental sale de la pila. Pila: [Cirugías]. En Cirugías: total = 2 + 1 = 3.
6. Cirugías retorna 3 y la pila queda vacía.
    6.1 Máximo de la pila: 2 llamadas al mismo tiempo (Cirugías y una subcategoría). Coincide con la profundidad de Cirugías: 2 niveles.

VERIFICACIÓN (node pruebas/catalogo.js)

1. Catálogo original: contarServicios(catalogo) = 9 y profundidad(catalogo) = 3 (Patitas > Consultas > Especializada).
2. contarServicios(Cirugías) = 3, igual que la traza a mano.
3. listarCatalogo muestra la jerarquía completa con sangría y el precio de cada servicio.
4. Agregué la subcategoría "Oftalmología" (con el servicio "Examen de retina") dentro de "Especializada" sobre una copia del catálogo, sin cambiar el código de las funciones:
    4.1 contarServicios pasó de 9 a 10.
    4.2 profundidad pasó de 3 a 4.
    4.3 listarCatalogo mostró la subcategoría nueva con su sangría.
5. Ninguna función usa ciclos anidados de profundidad fija: el único ciclo es el for...of sobre las subcategorías y la recursión recorre los niveles.


BITACORA Mini reto 10 |Semana 2| día 3 | 

DISEÑO DE LAS FUNCIONES (src/catalogo.js)

1. buscarServicio(categoria, nombre)
    1.1 Primero revisa los servicios propios de la categoría. Si encuentra el nombre, retorna ese servicio de una vez.
    1.2 Si no, recorre las subcategorías con for...of y guarda lo que devuelve la llamada recursiva. Solo si no es null lo retorna (retorno temprano); si es null sigue con la siguiente subcategoría.
    1.3 Caso base: sin subcategorías y sin coincidencia, retorna null.
    1.4 Comprobación del retorno temprano (categorías visitadas de las 7 que tiene el catálogo): "Consulta general" visitó 2, "Gata" visitó 5 (no pasó por Limpieza dental ni Vacunas) y "Peluquería", que no existe, visitó las 7.

2. rutaDeServicio(categoria, nombre)
    2.1 Función principal: solo llama a la auxiliar buscarRuta(categoria, nombre, []).
    2.2 Auxiliar buscarRuta: arma la ruta con arreglos. En cada categoría crea rutaActual = [...rutaHastaAqui, categoria.nombre], así cada rama tiene su propia copia y no se ensucia con las ramas que no sirvieron.
    2.3 Si encuentra el servicio retorna [...rutaActual, servicio.nombre]; si no, retorna null.

3. precioPaquete(categoria)
    3.1 Función principal: suma = sumarPrecios(categoria) y retorna suma * 90 / 100 (el descuento se aplica una sola vez, al final).
    3.2 Auxiliar sumarPrecios: suma los precios sin descuento de los servicios propios + sumarPrecios de cada subcategoría.

4. serviciosEnRango(categoria, min, max)
    4.1 Va guardando en un arreglo los servicios propios con precio entre min y max (ambos incluidos) y le une con concat el arreglo que devuelve la recursión de cada subcategoría.
    4.2 Categoría vacía: devuelve [] sin error.

PRUEBAS (node pruebas/catalogo.js)

1. buscarServicio: "Consulta general" (primer nivel) lo encuentra, "Gata" (nivel más profundo) lo encuentra y "Peluquería" retorna null.
2. rutaDeServicio:
    2.1 "Gata" -> ["Patitas", "Cirugías", "Esterilización", "Gata"]
    2.2 "Consulta general" -> ["Patitas", "Consultas", "Consulta general"]
    2.3 "Peluquería" -> null
3. precioPaquete de Cirugías: 280000 + 350000 + 150000 = 780000, menos el 10 % = 702000. Categoría vacía: 0.
4. serviciosEnRango(catalogo, 80000, 150000) devuelve 5 servicios: Consulta a domicilio (90000), Dermatología (110000), Cardiología (130000), Con anestesia (150000) y Triple felina (85000). Categoría vacía: [].

ERROR MÁS COMÚN: APLICAR EL DESCUENTO EN CADA LLAMADA RECURSIVA

1. Versión incorrecta: cada llamada suma sus servicios y las subcategorías y luego multiplica por 0.9 antes de retornar.
2. Con Cirugías, las llamadas darían:
    2.1 Esterilización: 280000 + 350000 = 630000 -> con 10 % queda 567000
    2.2 Limpieza dental: 150000 -> con 10 % queda 135000
    2.3 Cirugías: 0 + 567000 + 135000 = 702000 -> con 10 % queda 631800
3. Resultado incorrecto: 631800. El correcto es 702000.
4. Por qué está mal: los servicios de Esterilización y Limpieza dental recibieron el descuento dos veces (en su propia llamada y otra vez en la de Cirugías), o sea 0.9 x 0.9 = 0.81 en vez de 0.9. Comprobación: 780000 x 0.81 = 631800. El cliente pagaría 70200 menos de lo que corresponde (un 19 % de descuento en vez de 10 %).
5. Con más niveles sería peor: en un servicio a 3 niveles de profundidad el descuento se repetiría 3 veces (0.9 x 0.9 x 0.9 = 0.729).
6. Solución: separar la suma (recursiva, sin descuento) del descuento (una sola vez, en la función principal). Por eso existe sumarPrecios.


BITACORA Mini reto 11 |Semana 2| día 3 | 

1. Métodos recursivos de ListaEnlazada
    1.1 tamanioRecursivo(), costoTotalRecursivo() y buscarRecursivo(condicion) llaman cada uno a una función auxiliar (tamanioDesde, costoTotalDesde, buscarDesde) que recibe un nodo en vez de la lista.
    1.2 Caso base de todas: nodo === null (se llegó al final de la lista).
    1.3 Reducción: la llamada siguiente se hace con nodo.siguiente (un nodo menos por recorrer).
    1.4 Combinación: tamaño = 1 + lo que devuelve el resto; costo = costo del nodo + costo del resto; buscar devuelve el dato si cumple la condición y si no, lo que devuelva el resto.

2. imprimirAlReves() sin arreglos ni pilas explícitas
    2.1 Se llama a imprimirAlRevesDesde(nodo): primero llama a la recursión con nodo.siguiente y solo después imprime el dato del nodo actual.
    2.2 Por qué funciona: una lista simple solo tiene flechas hacia adelante, no se puede caminar hacia atrás. Pero cada llamada que queda esperando en la pila de llamadas "recuerda" su nodo. Se baja hasta null apilando una llamada por nodo y, al volver, las llamadas salen en orden inverso (la última que entró es la primera que sale, LIFO), así que se imprime del más reciente al más antiguo.
    2.3 O sea que la pila de llamadas hace el trabajo de la pila que no escribí.
    2.4 Resultado para Lola: [20/05] Limpieza dental -> [15/03] Control de peso -> [02/02] Vacunación anual. Con una lista vacía no imprime nada y no falla.

3. Verificación contra las versiones iterativas (Lola, Toby y Mía)
    3.1 Tamaño: 3, 3 y 2 en ambas versiones (IGUAL).
    3.2 Costo total: 275000, 265000 y 280000 en ambas versiones (IGUAL).
    3.3 Buscar "Vacunación anual": Lola 02/02, Toby 05/04 y Mía null en ambas versiones (IGUAL).

4. Lista con 100000 atenciones (node pruebas/historial-recursivo.js)
    4.1 Las versiones iterativas funcionan: aArreglo().length y obtenerTamanio() dan 100000.
    4.2 tamanioRecursivo() y costoTotalRecursivo() fallan con RangeError: Maximum call stack size exceeded. imprimirAlReves() también.
    4.3 Causa: cada llamada recursiva que queda esperando ocupa un marco en la pila de llamadas, y esa pila tiene un tamaño máximo. Con 100000 nodos se necesitan 100000 marcos al mismo tiempo y el límite de Node es mucho menor: una función recursiva simple aguantó 12554 marcos, y tamanioRecursivo funcionó con 15000 nodos pero falló con 20000 (valores de mi ejecución; cambian según el equipo y la versión de Node).
    4.4 Relación con la memoria: la recursión sobre una lista de n nodos usa O(n) de memoria en la pila de llamadas, mientras que el ciclo usa O(1). Además la pila de llamadas es mucho más pequeña que el heap, por eso se rompe antes de quedarnos sin memoria.
    4.5 buscarRecursivo no siempre falla: si el dato está cerca de la cabeza retorna antes de apilar muchas llamadas (con el dato en la cabeza de una lista de 100001 nodos funcionó). Falla cuando el dato está muy lejos o no existe.

5. Tabla por operación (tiempo medido con 5000 nodos, promedio de 2000 repeticiones)

| Operación | Versión | Complejidad de tiempo | Complejidad de memoria | Con 100000 nodos | Tiempo medido |
| :--- | :--- | :--- | :--- | :--- | :--- |
| Tamaño | Iterativa (recorrer) | O(n) | O(1) | Funciona | 11.47 microseg |
| Tamaño | Recursiva | O(n) | O(n) en la pila de llamadas | RangeError | 40.59 microseg |
| Tamaño | Contador (obtenerTamanio) | O(1) | O(1) | Funciona | no aplica |
| Costo total | Iterativa (recorrer) | O(n) | O(1) | Funciona | 29.47 microseg |
| Costo total | Recursiva | O(n) | O(n) en la pila de llamadas | RangeError | 40.37 microseg |
| Buscar | Iterativa (buscar) | O(n) | O(1) | Funciona | 10.35 microseg |
| Buscar | Recursiva | O(n) | O(n) en la pila de llamadas | RangeError si el dato está lejos | 44.47 microseg |
| Imprimir al revés | Recursiva | O(n) | O(n) en la pila de llamadas | RangeError | no medido |
| Imprimir al revés | Iterativa (aArreglo y recorrer al revés) | O(n) | O(n) en el heap (el arreglo) | Funciona | no medido |

    5.1 Las dos versiones tienen el mismo tiempo asintótico O(n), pero la recursiva fue entre 1.4 y 4.3 veces más lenta en la medición porque cada llamada tiene su propio costo de crear un marco.
    5.2 La diferencia real está en la memoria: O(n) en la pila de llamadas (con límite bajo) contra O(1).

6. Decisión: versión oficial de cada operación en el motor
    6.1 Tamaño: obtenerTamanio() (el contador). Es O(1) y no recorre nada. tamanioRecursivo queda solo como ejercicio.
    6.2 Costo total: la iterativa (recorrer). Un historial largo no debe poder romper el reporte con un RangeError y no se pierde nada por no usar recursión.
    6.3 Buscar: la iterativa (buscar). Mismo motivo: es más rápida y usa memoria constante.
    6.4 Imprimir al revés: la recursiva. Una lista simple no puede ir hacia atrás y la alternativa iterativa necesita un arreglo o una pila extra. El historial de una mascota tiene decenas de atenciones, muy lejos de los miles de marcos que aguanta la pila. Queda la limitación anotada: con más de unos 10000 atenciones habría que usar la versión con arreglo.


BITACORA Mini reto 12 |Semana 2| día 3 | 

1. Organización de src/
    1.1 src/estructuras/: Nodo, ListaEnlazada, Cola y Pila (las estructuras genéricas, no saben nada de veterinaria).
    1.2 src/dominio/: RegistroClinico, Recepcion, Editor y catalogo (usan las estructuras para resolver los problemas de la clínica).
    1.3 simulacion.js y reporte.js quedan en src/ porque son programas que usan todo lo anterior.
    1.4 Se actualizaron las rutas de require en los archivos de src/ y de pruebas/.
    1.5 pruebas/nodos.js tenía una línea sobrante (const { act } = require('react')) que no se usaba y habría fallado en un computador sin react instalado. La borré.

2. demo.js (cinco secciones numeradas)
    2.1 Catálogo con su jerarquía (9 servicios, 3 niveles).
    2.2 Simulación de la mañana con urgencias y reporte de orden, horas y esperas.
    2.3 Corrección con deshacer y rehacer: muestra el error de Luna corregido en la mañana y luego deshace y rehace la última atención de Nala.
    2.4 Historiales finales de las 7 mascotas.
    2.5 Búsqueda de "Gata": su ruta (Patitas > Cirugías > Esterilización > Gata) y el precio del paquete de Cirugías ($702000).
    2.6 Para poder reutilizar la simulación, simulacion.js exporta simularManana, mostrarReporteOrden y mostrarHistoriales y solo se ejecuta sola con require.main === module.

3. Pruebas finales (node pruebas/todo.js)
    3.1 Cada estructura tiene al menos un caso normal y un caso borde y se imprime OK o FALLA:
        - Nodo: dato y siguiente | dato null
        - ListaEnlazada: inserciones | eliminar el único nodo, lista vacía, dato inexistente y cola
        - Cola: orden FIFO | vaciar la cola
        - Pila: orden LIFO | pila vacía
        - RegistroClinico: historial en orden | mascota sin historial
        - Recepcion: urgencia primero | sala vacía
        - Editor: deshacer y rehacer | eliminación deshecha en su posición, rehacer vacío, pilas vacías
        - Catálogo: conteo, profundidad, ruta, paquete y rango | categoría vacía y servicio inexistente
        - Recursión de la lista: igualan a las iterativas | lista vacía
    3.2 Resultado: todas OK (29 comprobaciones).
    3.3 Comprobé que las pruebas detectan errores: al quitar a propósito la corrección del MiniReto 7 (deshacer volvía a agregar al final), la prueba del Editor mostró FALLA. Luego la restauré.

4. README convertido en documentación del producto
    4.1 Descripción de Patitas, cómo ejecutar la demo y las pruebas, tabla de estructuras con su uso en Patitas, tabla de complejidad de cada operación, estructura de carpetas y límites conocidos.

5. Verificación desde cero
    5.1 Clon limpio del repositorio en otra carpeta y ejecución de node demo.js y node pruebas/todo.js: las cinco secciones salen sin errores y las pruebas dan OK.

RESUMEN DE LA SEMANA: QUÉ CONSTRUÍ EN CADA MINIRETO Y QUÉ ESTRUCTURA ELEGÍ

| MiniReto | Qué construí | Estructura elegida | Por qué |
| :--- | :--- | :--- | :--- |
| 1. La consulta cero | Nodo y recorrido de una cadena de atenciones | Nodos enlazados | Es la pieza base: un dato y una flecha al siguiente, sin necesitar memoria contigua |
| 2. El historial clínico como lista | ListaEnlazada con inserción al inicio y al final | Lista con punteros cabeza y cola | Con cola, agregar al final es O(1) y las consultas crecen sin límite fijo |
| 3. Corregir el historial | buscar, insertarDespuesDe y eliminar | Lista con dos punteros (anterior y actual) | En una lista simple solo se puede borrar parándose en el nodo anterior |
| 4. Patitas v0.1 | RegistroClinico y reporte | Objeto con una lista por mascota | El objeto encuentra la carpeta de la mascota al instante (O(1)) y la lista guarda sus consultas en orden |
| 5. La sala de espera | Cola con frente y final | Cola FIFO con nodos | Atender por orden de llegada es O(1); con un arreglo y shift era mucho más lento (9.34 ms contra 673.05 ms) |
| 6. Urgencias primero | Recepcion y simulación por minuto | Dos colas FIFO, una por tipo | Las urgencias pasan primero y dentro de cada fila se respeta el orden de llegada |
| 7. Deshacer y rehacer | Pila y Editor (corregido el 18/12/2026) | Dos pilas LIFO | La última acción hecha es la primera en deshacerse y la última deshecha es la primera en rehacerse |
| 8. Patitas v0.2 | Simulación completa con editor, error y corrección | Cola + Pila + Lista trabajando juntas | Cada estructura resuelve su parte y se reutilizan las mismas clases |
| 9. El catálogo anidado | contarServicios, listarCatalogo y profundidad | Recursión sobre objetos anidados | La jerarquía no tiene profundidad fija, así que un ciclo con niveles fijos no sirve |
| 10. Rutas y paquetes | buscarServicio, rutaDeServicio, precioPaquete y serviciosEnRango | Recursión con retorno temprano y función auxiliar | Detiene la búsqueda al encontrar; separa la suma recursiva del descuento para no aplicarlo varias veces |
| 11. El historial recursivo | Versiones recursivas de la lista y comparación | Iterativa para el motor; recursiva solo para imprimirAlReves | La recursión usa O(n) de pila y se rompe con 100000 nodos; la pila de llamadas sirve para recorrer al revés |
| 12. Patitas v1.0 | demo.js, pruebas finales, README y organización en carpetas | Estructuras en estructuras/ y problemas en dominio/ | Separar lo genérico de lo propio de la clínica deja el proyecto listo para que otra persona lo continúe |

