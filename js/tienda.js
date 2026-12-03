
// Recupera los productos guardados en el carrito.
function leerCarrito() {
  try {
    var datos = localStorage.getItem("adnovaCarrito");
    return datos ? JSON.parse(datos) : [];
  } catch (error) {
    // Si hay algún error, devuelve un carrito vacío.
    return [];
  }
}

// Guarda el carrito actualizado en el navegador.
function guardarCarrito(carrito) {
  localStorage.setItem("adnovaCarrito", JSON.stringify(carrito));
}

// Convierte una cantidad en un precio con formato de euros.
function formatearEuros(cantidad) {
  return cantidad.toLocaleString("es-ES", { useGrouping: "always", minimumFractionDigits: 0, maximumFractionDigits: 2 }) + " €";
}

// Actualiza el número de productos que aparece en el icono del carrito.
function actualizarContador() {
  var numero = document.getElementById("numero-carrito");
  if (numero) {
    var cantidad = leerCarrito().length;
    // Si no hay productos, el número del carrito se oculta.
    if (cantidad > 0) {
      numero.textContent = cantidad;
    } else {
      numero.textContent = "";
    }
  }
}

// Calcula el precio según los meses de permanencia (descuentos progresivos).
function calcularPrecioPlazo(precioBase, meses) {
  var porcentajeDescuento = 0;
  if (meses === 3) {
    porcentajeDescuento = 0.1;
  } else if (meses === 12) {
    porcentajeDescuento = 0.2;
  }

  var precioMensual = Math.round(precioBase * (1 - porcentajeDescuento) * 100) / 100;
  var totalPeriodo = Math.round(precioMensual * meses * 100) / 100;
  var totalSinDescuento = Math.round(precioBase * meses * 100) / 100;
  var ahorro = Math.round((totalSinDescuento - totalPeriodo) * 100) / 100;

  return {
    meses: meses,
    porcentaje: Math.round(porcentajeDescuento * 100),
    precioMensual: precioMensual,
    totalPeriodo: totalPeriodo,
    ahorro: ahorro
  };
}

// Devuelve los meses elegidos en el selector de permanencia de un servicio.
function mesesElegidos(boton) {
  var grupo = boton.getAttribute("data-plazo");
  if (!grupo) {
    return 0; // Pago único: no tiene permanencia.
  }
  var marcado = document.querySelector('input[name="plazo-' + grupo + '"]:checked');
  if (marcado) {
    return Number(marcado.value);
  }
  return 1;
}

// Cambia el precio, el detalle y el ahorro que se ven en la tarjeta del pack.
function actualizarVistaPack(boton) {
  var tarjeta = boton.closest(".caja-pack");
  var meses = mesesElegidos(boton);
  if (!tarjeta || meses === 0) {
    return;
  }

  var precioBase = Number(boton.getAttribute("data-precio"));
  var calculo = calcularPrecioPlazo(precioBase, meses);
  var precioEl = tarjeta.querySelector(".precio-pack");
  var detalleEl = tarjeta.querySelector(".detalle-precio");
  var insigniaEl = tarjeta.querySelector(".insignia-ahorro");

  // Precio al mes y, si hay descuento, el precio anterior tachado.
  precioEl.textContent = formatearEuros(calculo.precioMensual) + " ";
  var mes = document.createElement("small");
  mes.textContent = "/ mes";
  precioEl.appendChild(mes);
  if (calculo.ahorro > 0) {
    var antes = document.createElement("s");
    antes.textContent = formatearEuros(precioBase);
    precioEl.appendChild(antes);
  }

  if (calculo.meses === 1) {
    detalleEl.textContent = "Sin permanencia";
    insigniaEl.textContent = "";
  } else {
    detalleEl.textContent = "Total " + formatearEuros(calculo.totalPeriodo) + " por " + calculo.meses + " meses";
    insigniaEl.textContent = "Ahorras " + formatearEuros(calculo.ahorro);
  }
}

// Crea la fila de un producto para la lista del carrito o del pedido.
function crearFila(producto) {
  var fila = document.createElement("div");
  fila.className = "producto-carrito";

  var info = document.createElement("div");
  var titulo = document.createElement("strong");
  titulo.textContent = producto.servicio + " · " + producto.nombre;
  var detalle = document.createElement("p");
  detalle.textContent = producto.detalle;
  info.appendChild(titulo);
  info.appendChild(detalle);

  var precio = document.createElement("span");
  precio.className = "precio-producto";
  precio.textContent = formatearEuros(producto.precio);

  fila.appendChild(info);
  fila.appendChild(precio);
  return fila;
}

// Calcula subtotal, IVA, total y ahorro, y los muestra en pantalla.
function mostrarImportes(carrito, idBase, idIva, idTotal, idLineaAhorro, idAhorro) {
  var sumaBase = 0;
  var sumaAhorro = 0;
  carrito.forEach(function (producto) {
    sumaBase += producto.precio;
    if (producto.ahorro) {
      sumaAhorro += producto.ahorro;
    }
  });

  // Calcula el IVA del 21 % y el importe total.
  var importeIva = Math.round(sumaBase * 0.21 * 100) / 100;
  var importeTotal = Math.round((sumaBase + importeIva) * 100) / 100;

  document.getElementById(idBase).textContent = formatearEuros(sumaBase);
  document.getElementById(idIva).textContent = formatearEuros(importeIva);
  document.getElementById(idTotal).textContent = formatearEuros(importeTotal);

  // La línea de ahorro solo aparece si hay algún descuento.
  var lineaAhorro = document.getElementById(idLineaAhorro);
  if (sumaAhorro > 0) {
    lineaAhorro.style.display = "flex";
    document.getElementById(idAhorro).textContent = "-" + formatearEuros(sumaAhorro);
  } else {
    lineaAhorro.style.display = "none";
  }
}

// Muestra los productos del carrito en la tienda.
function actualizarCarrito() {
  var lista = document.getElementById("lista-productos");
  if (!lista) {
    return;
  }

  var carrito = leerCarrito();
  lista.innerHTML = "";

  // Si no hay productos, muestra el mensaje de carrito vacío.
  if (carrito.length === 0) {
    document.getElementById("sin-productos").style.display = "block";
    document.getElementById("con-productos").style.display = "none";
    return;
  }

  document.getElementById("sin-productos").style.display = "none";
  document.getElementById("con-productos").style.display = "block";
  document.getElementById("aviso-sin-packs").style.display = "none";

  carrito.forEach(function (producto) {
    var fila = crearFila(producto);

    // Botón para quitar el producto del carrito.
    var quitar = document.createElement("button");
    quitar.type = "button";
    quitar.className = "quitar-producto";
    quitar.textContent = "Quitar";
    quitar.addEventListener("click", function () {
      var nuevoCarrito = leerCarrito().filter(function (entrada) {
        return entrada.servicio !== producto.servicio;
      });
      guardarCarrito(nuevoCarrito);
      actualizarCarrito();
      actualizarContador();
    });
    fila.firstChild.appendChild(quitar);

    lista.appendChild(fila);
  });

  mostrarImportes(carrito, "importe-base", "importe-iva", "importe-total", "linea-ahorro", "importe-ahorro");
}

// Muestra los productos en el resumen de finalizar compra.
function actualizarResumenCompra() {
  var lista = document.getElementById("productos-pedido");
  if (!lista) {
    return;
  }

  var carrito = leerCarrito();
  lista.innerHTML = "";

  if (carrito.length === 0) {
    document.getElementById("pedido-sin-productos").style.display = "block";
    document.getElementById("pedido-con-productos").style.display = "none";
    return;
  }

  document.getElementById("pedido-sin-productos").style.display = "none";
  document.getElementById("pedido-con-productos").style.display = "block";

  carrito.forEach(function (producto) {
    lista.appendChild(crearFila(producto));
  });

  mostrarImportes(carrito, "pedido-base", "pedido-iva", "pedido-total", "pedido-linea-ahorro", "pedido-ahorro");
}

// Prepara los botones para añadir productos al carrito.
function inicializarTienda() {
  var botones = document.querySelectorAll(".anadir-pack");

  // Si se llega desde la portada con un servicio (tienda.html#seo), se filtra ese servicio.
  var filtro = document.getElementById("filtro-" + location.hash.slice(1));
  if (filtro && filtro.classList.contains("elegir-servicio")) {
    filtro.checked = true;
  }

  // Al cambiar la permanencia, se actualizan los tres packs del servicio.
  document.querySelectorAll(".plazos input").forEach(function (opcion) {
    opcion.addEventListener("change", function () {
      document.querySelectorAll('.anadir-pack[data-plazo="' + opcion.name.replace("plazo-", "") + '"]').forEach(actualizarVistaPack);
    });
  });

  botones.forEach(function (boton) {
    actualizarVistaPack(boton);

    boton.addEventListener("click", function () {
      // Recoge los datos del producto seleccionado.
      var servicio = boton.getAttribute("data-servicio");
      var nombre = boton.getAttribute("data-nombre");
      var precioBase = Number(boton.getAttribute("data-precio"));
      var meses = mesesElegidos(boton);
      var precioFinal = precioBase;
      var ahorro = 0;
      var detalle = "Pago único";

      // Si es un servicio mensual, aplica el descuento por permanencia.
      if (meses > 0) {
        var calculo = calcularPrecioPlazo(precioBase, meses);
        precioFinal = calculo.totalPeriodo;
        ahorro = calculo.ahorro;
        if (meses === 12) {
          detalle = "Anual · 12 meses · -20 %";
        } else if (meses === 3) {
          detalle = "Trimestral · 3 meses · -10 %";
        } else {
          detalle = "Mensual · sin permanencia";
        }
      }

      // Evita que se añada dos veces el mismo servicio.
      var carrito = leerCarrito().filter(function (producto) {
        return producto.servicio !== servicio;
      });

      carrito.push({
        servicio: servicio,
        nombre: nombre,
        detalle: detalle,
        precio: precioFinal,
        ahorro: ahorro
      });

      guardarCarrito(carrito);
      actualizarCarrito();
      actualizarContador();

      // Confirma visualmente que el pack se ha añadido.
      boton.textContent = "Añadido al carrito";
      boton.classList.add("anadido");
      setTimeout(function () {
        boton.textContent = "Añadir al carrito";
        boton.classList.remove("anadido");
      }, 1600);
    });
  });

  // Comprueba que haya productos antes de continuar al pago.
  var irAPagar = document.getElementById("ir-a-pagar");
  var aviso = document.getElementById("aviso-sin-packs");
  if (irAPagar) {
    irAPagar.addEventListener("click", function (evento) {
      if (leerCarrito().length === 0) {
        evento.preventDefault();
        if (aviso) {
          aviso.style.display = "block";
        }
      }
    });
  }

  actualizarCarrito();
}

// Se encarga de preparar el formulario para finalizar la compra.
function inicializarFinalizarCompra() {
  var formulario = document.getElementById("datos-pedido");
  var confirmacion = document.getElementById("aviso-pedido-listo");

  actualizarResumenCompra();

  if (formulario) {
    formulario.addEventListener("submit", function (evento) {
      // Evita que la página se recargue al enviar el formulario.
      evento.preventDefault();

      // Vacía el carrito después de completar el pedido.
      localStorage.removeItem("adnovaCarrito");
      actualizarContador();
      actualizarResumenCompra();

      formulario.reset();
      if (confirmacion) {
        confirmacion.style.display = "block";
      }
    });
  }
}

// Espera a que cargue el HTML para poner en marcha las funciones.
document.addEventListener("DOMContentLoaded", function () {
  actualizarContador();
  inicializarTienda();
  inicializarFinalizarCompra();
});
