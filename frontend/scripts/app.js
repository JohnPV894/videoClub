"use strict";

const CATALOGO_URL  = "../../backend/obtenerCatalogo.php";
const CARRITO_URL = "../../backend/carrito.php";

let peliculas = [];
let series    = [];
let carrito = [];
let usuarioActual = localStorage.getItem("usuarioCineNova") || "";

$(function () {
  actualizarContadorCarrito();

  if ($("#listaCarrito").length) {
    cargarCarrito();
  } else {
    cargarDatos();
    cargarCarrito(false);
  }

  $("#searchForm").submit(function (evento) {
    evento.preventDefault();
    buscarContenido();
  });

  $(".menu-principal a[data-filter]").click(function (evento) {
    evento.preventDefault();

    $(".menu-principal a").removeClass("activo");
    $(this).addClass("activo");

    const filtro = $(this).data("filter");

    if (filtro === "todos") {
      pintarInicio();
    } else if (filtro === "pelicula") {
      pintarTarjetas("#populares", peliculas);
      limpiarFilas();
    } else if (filtro === "serie") {
      pintarTarjetas("#populares", series);
      limpiarFilas();
    }
  });

  $("#languageBtn").click(function (evento) {
    evento.stopPropagation();
    $("#languageList").toggleClass("visible");
  });

  $("#languageList li").click(function () {
    $("#selectedLanguage").text($(this).data("lang"));
    $("#languageList").removeClass("visible");
  });

  $("body").click(function () {
    $("#languageList").removeClass("visible");
  });

  $("body").on("click", ".boton-carrito", function () {
    const tipo  = $(this).data("tipo");
    const id    = String($(this).data("id"));
    const operacion = $(this).data("operacion");

    agregarAlCarrito(tipo, id, operacion);
  });

  $("#botonComprarCarrito").on("click", function () {
    comprarItemsCarrito();
  });
});

function cargarDatos() {
  $.ajax({
    url: CATALOGO_URL,
    method: "GET",
    dataType: "json",
    success: function (respuesta) {
      if (respuesta.estado !== "correcto") {
        alert(respuesta.mensaje || "No se pudo cargar el catalogo.");
        return;
      }

      peliculas = respuesta.peliculas || [];
      series = respuesta.series || [];

      pintarPaginaActual();
    },
    error: function () {
      alert("No se pudo conectar con el backend.");
    }
  });
}

function pintarInicio() {
  const catalogo = peliculas.concat(series);

  pintarPortadaDune();

  if ($("#populares").length) {
    pintarTarjetas("#populares", obtenerPopulares(catalogo).slice(0, 6));
  }

  if ($("#peliculas").length) {
    const listaPeliculas = $("#populares").length ? peliculas.slice(0, 6) : peliculas;
    pintarTarjetas("#peliculas", listaPeliculas);
  }

  if ($("#series").length) {
    const listaSeries = $("#populares").length ? series.slice(0, 6) : series;
    pintarTarjetas("#series", listaSeries);
  }

  if ($("#recomendadas").length) {
    pintarTarjetas("#recomendadas", catalogo.slice(0, 6));
  }
}

function pintarPortadaDune() {
  if (!$("#portadaTitulo").length) {
    return;
  }

  const dune = peliculas.find(function (item) {
    return (item.titulo || "").toLowerCase() === "dune";
  });

  if (!dune) {
    return;
  }

  $("#portadaTitulo").text("DUNE");
  $("#portadaSubtitulo").text("PARTE II");
  $("#portadaDescripcion").text(dune.descripcion || "La guerra por Arrakis ha comenzado. El destino del universo esta en juego.");
  $("#portadaDatos").text(
    obtenerAnio(dune) + " - " +
    obtenerGeneros(dune) + " - " +
    (dune.director || "")
  );

  $("#portadaAlquilar")
    .attr("data-tipo", dune.tipo)
    .attr("data-id", dune.id)
    .attr("data-operacion", "alquiler")
    .text("Alquilar ahora - " + Number(dune.precioAlquiler || 0).toFixed(2) + " EUR");

  $("#portadaComprar")
    .attr("data-tipo", dune.tipo)
    .attr("data-id", dune.id)
    .attr("data-operacion", "compra")
    .text("Comprar - " + Number(dune.precioCompra || 0).toFixed(2) + " EUR");
}

function pintarPaginaActual() {
  if ($("#listaCarrito").length) {
    pintarCarrito();
    return;
  }

  pintarInicio();
}

function pintarTarjetas(caja, lista) {
  $(caja).html("");

  if (lista.length === 0) {
    $(caja).html("<p>No hay contenido disponible.</p>");
    return;
  }

  $.each(lista, function (i, item) {
    const autor = item.tipo === "serie" ? item.creador : item.director;
    const titulo = item.titulo || "Contenido";
    const poster = obtenerPosterHtml(item.poster, titulo);

    const tarjeta = `
      <article class="tarjeta-pelicula">
        ${poster}

        <div class="informacion-pelicula">
          <h4>${escaparHtml(item.titulo || "Sin titulo")}</h4>

          <p class="datos">
            ${escaparHtml(obtenerAnio(item))} - ${escaparHtml(obtenerGeneros(item))}
          </p>

          <p class="datos">${escaparHtml(autor || "")}</p>

          <div class="fila-precios">
            <span>Alq. ${item.precioAlquiler || 0} EUR</span>
            <span>Compra ${item.precioCompra || 0} EUR</span>
          </div>

          <div class="botones-tarjeta">
            <button class="boton-alquilar boton-carrito" data-tipo="${item.tipo}" data-id="${item.id}" data-operacion="alquiler">
              Alquilar
            </button>

            <button class="boton-comprar boton-carrito" data-tipo="${item.tipo}" data-id="${item.id}" data-operacion="compra">
              Comprar
            </button>
          </div>
        </div>
      </article>
    `;

    $(caja).append(tarjeta);
  });
}

function buscarContenido() {
  const texto = $("#searchInput").val().trim().toLowerCase();

  if (texto === "") {
    pintarPaginaActual();
    return;
  }

  let listaBase = peliculas.concat(series);

  if ($("#peliculas").length && !$("#series").length) {
    listaBase = peliculas;
  } else if ($("#series").length && !$("#peliculas").length) {
    listaBase = series;
  }

  const resultados = listaBase.filter(function (item) {
    return (item.titulo || "").toLowerCase().includes(texto);
  });

  if ($("#populares").length) {
    pintarTarjetas("#populares", resultados);
    limpiarFilas();
  } else if ($("#peliculas").length) {
    pintarTarjetas("#peliculas", resultados);
  } else if ($("#series").length) {
    pintarTarjetas("#series", resultados);
  }
}

function limpiarFilas() {
  $("#peliculas").html("");
  $("#series").html("");
  $("#recomendadas").html("");
}

function agregarAlCarrito(tipo, id, operacion) {
  if (usuarioActual === "") {
    alert("Debes iniciar sesion para usar el carrito.");
    window.location.href = "sesion.html";
    return;
  }

  const lista = tipo === "serie" ? series : peliculas;
  let item = null;

  $.each(lista, function (i, contenido) {
    if (String(contenido.id) === id) {
      item = contenido;
    }
  });

  if (item === null) {
    return;
  }

  const precio = operacion === "compra" ? item.precioCompra : item.precioAlquiler;

  $.ajax({
    url: CARRITO_URL,
    method: "POST",
    contentType: "application/json; charset=utf-8",
    dataType: "json",
    data: JSON.stringify({
      accion: "agregar",
      usuario: usuarioActual,
      nombre: item.titulo,
      precio: precio,
      servicio: operacion
    }),
    success: function (respuesta) {
      alert(respuesta.mensaje || "Producto agregado al carrito");
      cargarCarrito(false);
    },
    error: function () {
      alert("No se pudo agregar el producto al carrito.");
    }
  });
}

function cargarCarrito(pintar) {
  if (usuarioActual === "") {
    carrito = [];
    actualizarContadorCarrito();

    if (pintar !== false && $("#listaCarrito").length) {
      pintarCarrito();
    }

    return;
  }

  $.ajax({
    url: CARRITO_URL,
    method: "POST",
    contentType: "application/json; charset=utf-8",
    dataType: "json",
    data: JSON.stringify({
      accion: "listar",
      usuario: usuarioActual
    }),
    success: function (respuesta) {
      carrito = respuesta.items || [];
      actualizarContadorCarrito();

      if (pintar !== false && $("#listaCarrito").length) {
        pintarCarrito();
      }
    },
    error: function () {
      if ($("#listaCarrito").length) {
        alert("No se pudo cargar el carrito.");
      }
    }
  });
}

function actualizarContadorCarrito() {
  $("#cartCount").text(carrito.length);
}

function pintarCarrito() {
  const caja = $("#listaCarrito");
  const totalCaja = $("#totalCarrito");

  caja.html("");

  if (carrito.length === 0) {
    caja.html("<p>No hay elementos en el carrito.</p>");
    totalCaja.text("");
    $("#botonComprarCarrito").hide();
    return;
  }

  $("#botonComprarCarrito").show();

  let total = 0;
  let filas = "";

  $.each(carrito, function (i, item) {
    const producto = obtenerProductoCarrito(item);
    total += producto.precio;

    filas += `
      <tr>
        <td>${escaparHtml(producto.nombre)}</td>
        <td>${escaparHtml(item.servicio || item.operacion || "")}</td>
        <td>${producto.precio.toFixed(2)} EUR</td>
        <td>
          <button class="boton-eliminar-carrito" data-id="${item.id}" type="button">Eliminar</button>
        </td>
      </tr>
    `;
  });

  caja.html(`
    <div class="tabla-carrito-contenedor">
      <table class="tabla-carrito">
        <thead>
          <tr>
            <th>Nombre</th>
            <th>Servicio</th>
            <th>Precio</th>
            <th>Accion</th>
          </tr>
        </thead>
        <tbody>
          ${filas}
        </tbody>
      </table>
    </div>
  `);

  totalCaja.text("Total: " + total.toFixed(2) + " EUR");

  $(".boton-eliminar-carrito").off("click").on("click", function () {
    const id = String($(this).data("id"));
    eliminarItemCarrito(id);
  });
}

function eliminarItemCarrito(id) {
  $.ajax({
    url: CARRITO_URL,
    method: "POST",
    contentType: "application/json; charset=utf-8",
    dataType: "json",
    data: JSON.stringify({
      accion: "eliminar",
      usuario: usuarioActual,
      id: id
    }),
    success: function () {
      cargarCarrito(true);
    },
    error: function () {
      alert("No se pudo eliminar el producto.");
    }
  });
}

function comprarItemsCarrito() {
  if (carrito.length === 0) {
    alert("No hay items para comprar.");
    return;
  }

  const total = carrito.reduce(function (suma, item) {
    return suma + obtenerProductoCarrito(item).precio;
  }, 0);

  const confirmar = confirm("Confirmar compra por " + total.toFixed(2) + " EUR?");

  if (!confirmar) {
    return;
  }

  $.ajax({
    url: CARRITO_URL,
    method: "POST",
    contentType: "application/json; charset=utf-8",
    dataType: "json",
    data: JSON.stringify({
      accion: "comprar",
      usuario: usuarioActual
    }),
    success: function (respuesta) {
      carrito = [];
      actualizarContadorCarrito();
      pintarCarrito();
      alert(respuesta.mensaje || "Compra realizada correctamente.");
    },
    error: function () {
      alert("No se pudo finalizar la compra.");
    }
  });
}

function obtenerProductoCarrito(item) {
  return {
    nombre: item.producto || item.nombre || item.titulo || "Producto",
    precio: Number(item.precio || 0)
  };
}

function obtenerPopulares(lista) {
  return lista.slice().sort(function (a, b) {
    return Number(b.valoracion || 0) - Number(a.valoracion || 0);
  });
}

function obtenerAnio(item) {
  return item.anio || item.year || item["año"] || item["aÃ±o"] || "";
}

function obtenerGeneros(item) {
  if ($.isArray(item.generos)) {
    return item.generos.join(", ");
  }

  return item.generos || "";
}

function obtenerPosterHtml(poster, titulo) {
  const url = poster || "";
  const tituloSeguro = escaparHtml(titulo);
  const urlSegura = escaparAtributo(url);

  if (url === "") {
    return `
      <div class="cartel" style="display:flex;align-items:center;justify-content:center;padding:12px;text-align:center;">
        ${tituloSeguro}
      </div>
    `;
  }

  if (esUrlGoogleImagenes(url)) {
    return `
      <a class="cartel" href="${urlSegura}" target="_blank" rel="noopener noreferrer" style="display:flex;align-items:center;justify-content:center;padding:12px;text-align:center;color:white;text-decoration:none;">
        Ver poster
      </a>
    `;
  }

  return `<img src="${urlSegura}" alt="${tituloSeguro}" class="cartel" loading="lazy" onerror="this.style.display='none'; this.insertAdjacentHTML('afterend', '<div class=&quot;cartel cartel-fallback&quot;>${tituloSeguro}</div>');">`;
}

function esUrlGoogleImagenes(url) {
  return url.includes("google.com/search") || url.includes("tbm=isch");
}

function escaparHtml(texto) {
  return String(texto)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

function escaparAtributo(texto) {
  return escaparHtml(texto);
}
