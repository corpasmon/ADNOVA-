function leerCarrito() {
  try {
    var datos = localStorage.getItem("adnovaCarrito");
    return datos ? JSON.parse(datos) : [];
  } catch (error) {
    return [];
  }
}

function guardarCarrito(carrito) {
  localStorage.setItem("adnovaCarrito", JSON.stringify(carrito));
}

function formatearEuros(cantidad) {
  return cantidad.toLocaleString("es-ES", { minimumFractionDigits: 0, maximumFractionDigits: 2 }) + " €";
}

function actualizarContador() {
  var numero = document.getElementById("numero-carrito");
  if (numero) {
    numero.textContent = String(leerCarrito().length);
  }
}

function actualizarCarrito() {
  var lista = document.getElementById("lista-productos");
  var vacio = document.getElementById("sin-productos");
  var lleno = document.getElementById("con-productos");
  var base = document.getElementById("importe-base");
  var iva = document.getElementById("importe-iva");
  var total = document.getElementById("importe-total");
  var aviso = document.getElementById("aviso-sin-packs");

  if (!lista || !vacio || !lleno || !base || !iva || !total) {
    return;
  }

  var carrito = leerCarrito();
  lista.innerHTML = "";

  if (carrito.length === 0) {
    vacio.style.display = "block";
    lleno.style.display = "none";
    return;
  }

  vacio.style.display = "none";
  lleno.style.display = "block";
  if (aviso) {
    aviso.style.display = "none";
  }

  var sumaBase = 0;

  carrito.forEach(function (producto) {
    sumaBase += producto.precio;

    var fila = document.createElement("div");
    fila.className = "producto-carrito";

    var info = document.createElement("div");
    var titulo = document.createElement("strong");
    titulo.textContent = producto.servicio + " · " + producto.nombre;
    var detalle = document.createElement("p");
    detalle.textContent = producto.detalle;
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

    info.appendChild(titulo);
    info.appendChild(detalle);
    info.appendChild(quitar);

    var precio = document.createElement("span");
    precio.className = "precio-producto";
    precio.textContent = formatearEuros(producto.precio);

    fila.appendChild(info);
    fila.appendChild(precio);
    lista.appendChild(fila);
  });

  var importeIva = Math.round(sumaBase * 0.21 * 100) / 100;
  var importeTotal = Math.round((sumaBase + importeIva) * 100) / 100;

  base.textContent = formatearEuros(sumaBase);
  iva.textContent = formatearEuros(importeIva);
  total.textContent = formatearEuros(importeTotal);
}

function inicializarTienda() {
  var botones = document.querySelectorAll(".anadir-pack");
  if (botones.length > 0) {
    botones.forEach(function (boton) {
      boton.addEventListener("click", function () {
        var servicio = boton.getAttribute("data-servicio");
        var nombre = boton.getAttribute("data-nombre");
        var precioBase = Number(boton.getAttribute("data-precio"));
        var selectorId = boton.getAttribute("data-duracion-id");
        var precioFinal = precioBase;
        var detalle = "Pago único";

        if (selectorId) {
          var selector = document.getElementById(selectorId);
          var meses = selector ? Number(selector.value) : 1;
          var descuentoAnual = Number(boton.getAttribute("data-descuento-anual")) || 0;
          if (meses === 3) {
            precioFinal = Math.round(precioBase * 3 * 0.9);
            detalle = "3 meses (-10 %)";
          } else if (meses === 6) {
            precioFinal = Math.round(precioBase * 6 * 0.85);
            detalle = "6 meses (-15 %)";
          } else if (meses === 12) {
            precioFinal = Math.round(precioBase * 12 * (1 - descuentoAnual / 100));
            detalle = descuentoAnual > 0 ? "12 meses (-" + descuentoAnual + " %)" : "12 meses";
          } else {
            precioFinal = precioBase;
            detalle = "1 mes";
          }
        }

        var carrito = leerCarrito().filter(function (producto) {
          return producto.servicio !== servicio;
        });

        carrito.push({
          servicio: servicio,
          nombre: nombre,
          detalle: detalle,
          precio: precioFinal
        });

        guardarCarrito(carrito);
        actualizarCarrito();
        actualizarContador();
      });
    });
  }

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

function actualizarResumenCompra() {
  var lista = document.getElementById("productos-pedido");
  var vacio = document.getElementById("pedido-sin-productos");
  var lleno = document.getElementById("pedido-con-productos");
  var base = document.getElementById("pedido-base");
  var iva = document.getElementById("pedido-iva");
  var total = document.getElementById("pedido-total");

  if (!lista || !vacio || !lleno || !base || !iva || !total) {
    return;
  }

  var carrito = leerCarrito();
  lista.innerHTML = "";

  if (carrito.length === 0) {
    vacio.style.display = "block";
    lleno.style.display = "none";
    return;
  }

  vacio.style.display = "none";
  lleno.style.display = "block";

  var sumaBase = 0;

  carrito.forEach(function (producto) {
    sumaBase += producto.precio;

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
    lista.appendChild(fila);
  });

  var importeIva = Math.round(sumaBase * 0.21 * 100) / 100;
  var importeTotal = Math.round((sumaBase + importeIva) * 100) / 100;

  base.textContent = formatearEuros(sumaBase);
  iva.textContent = formatearEuros(importeIva);
  total.textContent = formatearEuros(importeTotal);
}

function inicializarFinalizarCompra() {
  var formulario = document.getElementById("datos-pedido");
  var confirmacion = document.getElementById("aviso-pedido-listo");

  actualizarResumenCompra();

  if (formulario) {
    formulario.addEventListener("submit", function (evento) {
      evento.preventDefault();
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

document.addEventListener("DOMContentLoaded", function () {
  actualizarContador();
  inicializarTienda();
  inicializarFinalizarCompra();
});
