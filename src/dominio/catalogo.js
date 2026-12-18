const catalogo = {
  nombre: "Patitas",
  servicios: [],
  subcategorias: [
    {
      nombre: "Consultas",
      servicios: [
        { nombre: "Consulta general", precio: 60000 },
        { nombre: "Consulta a domicilio", precio: 90000 }
      ],
      subcategorias: [
        {
          nombre: "Especializada",
          servicios: [
            { nombre: "Dermatología", precio: 110000 },
            { nombre: "Cardiología", precio: 130000 }
          ],
          subcategorias: []
        }
      ]
    },
    {
      nombre: "Cirugías",
      servicios: [],
      subcategorias: [
        {
          nombre: "Esterilización",
          servicios: [
            { nombre: "Gata", precio: 280000 },
            { nombre: "Perra", precio: 350000 }
          ],
          subcategorias: []
        },
        {
          nombre: "Limpieza dental",
          servicios: [
            { nombre: "Con anestesia", precio: 150000 }
          ],
          subcategorias: []
        }
      ]
    },
    {
      nombre: "Vacunas",
      servicios: [
        { nombre: "Rabia", precio: 45000 },
        { nombre: "Triple felina", precio: 85000 }
      ],
      subcategorias: []
    }
  ]
};


function contarServicios(categoria) {
  let total = categoria.servicios.length;

  for (const subcategoria of categoria.subcategorias) {
    total += contarServicios(subcategoria);
  }

  return total;
}


function listarCatalogo(categoria, nivel = 0) {
  const sangria = " ".repeat(nivel * 2);
  console.log(`${sangria}${categoria.nombre}`);

  for (const servicio of categoria.servicios) {
    console.log(`${sangria}  - ${servicio.nombre} ($${servicio.precio})`);
  }

  for (const subcategoria of categoria.subcategorias) {
    listarCatalogo(subcategoria, nivel + 1);
  }
}


function profundidad(categoria) {
  let maximoDeHijas = 0;

  for (const subcategoria of categoria.subcategorias) {
    maximoDeHijas = Math.max(maximoDeHijas, profundidad(subcategoria));
  }

  return 1 + maximoDeHijas;
}


function buscarServicio(categoria, nombre) {
  for (const servicio of categoria.servicios) {
    if (servicio.nombre === nombre) {
      return servicio;
    }
  }

  for (const subcategoria of categoria.subcategorias) {
    const encontrado = buscarServicio(subcategoria, nombre);
    if (encontrado !== null) {
      return encontrado;
    }
  }

  return null;
}


function buscarRuta(categoria, nombre, rutaHastaAqui) {
  const rutaActual = [...rutaHastaAqui, categoria.nombre];

  for (const servicio of categoria.servicios) {
    if (servicio.nombre === nombre) {
      return [...rutaActual, servicio.nombre];
    }
  }

  for (const subcategoria of categoria.subcategorias) {
    const ruta = buscarRuta(subcategoria, nombre, rutaActual);
    if (ruta !== null) {
      return ruta;
    }
  }

  return null;
}


function rutaDeServicio(categoria, nombre) {
  return buscarRuta(categoria, nombre, []);
}


function sumarPrecios(categoria) {
  let total = 0;

  for (const servicio of categoria.servicios) {
    total += servicio.precio;
  }

  for (const subcategoria of categoria.subcategorias) {
    total += sumarPrecios(subcategoria);
  }

  return total;
}


function precioPaquete(categoria) {
  const suma = sumarPrecios(categoria);
  return suma * 90 / 100;
}


function serviciosEnRango(categoria, min, max) {
  let resultado = [];

  for (const servicio of categoria.servicios) {
    if (servicio.precio >= min && servicio.precio <= max) {
      resultado.push(servicio);
    }
  }

  for (const subcategoria of categoria.subcategorias) {
    resultado = resultado.concat(serviciosEnRango(subcategoria, min, max));
  }

  return resultado;
}

module.exports = {
  catalogo,
  contarServicios,
  listarCatalogo,
  profundidad,
  buscarServicio,
  rutaDeServicio,
  precioPaquete,
  serviciosEnRango
};
