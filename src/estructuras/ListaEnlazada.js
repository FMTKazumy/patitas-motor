const Nodo = require("./Nodo");




function tamanioDesde(nodo) {
  if (nodo === null) {
    return 0;
  }
  return 1 + tamanioDesde(nodo.siguiente);
}

function costoTotalDesde(nodo) {
  if (nodo === null) {
    return 0;
  }
  return nodo.dato.costo + costoTotalDesde(nodo.siguiente);
}

function buscarDesde(nodo, condicion) {
  if (nodo === null) {
    return null;
  }
  if (condicion(nodo.dato)) {
    return nodo.dato;
  }
  return buscarDesde(nodo.siguiente, condicion);
}


function imprimirAlRevesDesde(nodo, formatear) {
  if (nodo === null) {
    return;
  }
  imprimirAlRevesDesde(nodo.siguiente, formatear);
  console.log(formatear(nodo.dato));
}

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

  agregarAlInicio(dato) {
    const nuevo = new Nodo(dato);

    if (this.estaVacia()) {
      this.cabeza = nuevo;
      this.cola = nuevo;
    } else {
      nuevo.siguiente = this.cabeza;
      this.cabeza = nuevo;
    }

    this.tamanio++;
  }

  agregarAlFinal(dato) {
    const nuevo = new Nodo(dato);

    if (this.estaVacia()) {
      this.cabeza = nuevo;
      this.cola = nuevo;
    } else {
      this.cola.siguiente = nuevo;
      this.cola = nuevo;
    }

    this.tamanio++;
  }

  recorrer(callback) {
    let actual = this.cabeza;

    while (actual !== null) {
      callback(actual.dato);
      actual = actual.siguiente;
    }
  }

  aArreglo() {
    const resultado = [];
    let actual = this.cabeza;

    while (actual !== null) {
      resultado.push(actual.dato);
      actual = actual.siguiente;
    }

    return resultado;
  }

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

  indiceDe(condicion) {
    let actual = this.cabeza;
    let indice = 0;

    while (actual !== null) {
      if (condicion(actual.dato)) {
        return indice;
      }
      actual = actual.siguiente;
      indice++;
    }

    return -1;
  }

  insertarEn(indice, dato) {
    if (indice <= 0 || this.estaVacia()) {
      this.agregarAlInicio(dato);
      return;
    }

    if (indice >= this.tamanio) {
      this.agregarAlFinal(dato);
      return;
    }

    let anterior = this.cabeza;
    for (let i = 1; i < indice; i++) {
      anterior = anterior.siguiente;
    }

    const nuevo = new Nodo(dato);
    nuevo.siguiente = anterior.siguiente;
    anterior.siguiente = nuevo;
    this.tamanio++;
  }

  tamanioRecursivo() {
    return tamanioDesde(this.cabeza);
  }

  costoTotalRecursivo() {
    return costoTotalDesde(this.cabeza);
  }

  buscarRecursivo(condicion) {
    return buscarDesde(this.cabeza, condicion);
  }

  imprimirAlReves(formatear = (dato) => dato) {
    imprimirAlRevesDesde(this.cabeza, formatear);
  }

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
}

module.exports = ListaEnlazada;
