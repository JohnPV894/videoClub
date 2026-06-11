const CATALOGO_URL  = "../../backend/obtenerCatalogo.php";
const ADMIN_CATALOGO_URL = "../../backend/adminCatalogo.php";

let catalogoAdmin   = [];

$(function () {
  if (localStorage.getItem("rolCineNova") !== "admin") {
    alert("No tienes permisos para acceder.");
    window.location.href = "sesion.html";
    return;
  }

  mostrarCampoCorrecto();
  cargarContenido();

  $("#tipo").on("change", mostrarCampoCorrecto);
  $("#filtroTipo").on("change", function () {
    mostrarContenido(filtrarCatalogo());
  });

  $("#formAdmin").on("submit", function (evento) {
    evento.preventDefault();
    agregarContenido();
  });
});

function mostrarCampoCorrecto() {
  const tipo  = $("#tipo").val();

  if (tipo === "pelicula") {
    $("#autorLabel").text("Director");
  } else {
    $("#autorLabel").text("Creador");
  }
}

function cargarContenido() {
  $.ajax({
    url: CATALOGO_URL,
    method: "GET",
    dataType: "json",
    success: function (respuesta) {
      if (respuesta.estado !== "correcto") {
        mostrarMensaje(respuesta.mensaje || "No se pudo cargar el catalogo", "error");
        return;
      }

      catalogoAdmin = (respuesta.peliculas || []).concat(respuesta.series || []);
      mostrarContenido(filtrarCatalogo());
    },
    error: function () {
      mostrarMensaje("Error cargando el contenido", "error");
    }
  });
}

function agregarContenido() {
  const tipoContenido = $("#tipo").val();
  const generos = convertirTextoALista($("#generos").val());

  const nuevoContenido = {
    accion: "agregar",
    tipo: tipoContenido,
    titulo: $("#titulo").val().trim(),
    descripcion: $("#descripcion").val().trim(),
    autor: $("#autor").val().trim(),
    anio: Number($("#anio").val()),
    genero: generos[0] || "",
    actores: convertirTextoALista($("#actores").val()),
    poster: $("#poster").val().trim(),
    precioCompra: Number($("#precioCompra").val()),
    precioAlquiler: Number($("#precioAlquiler").val()),
    stock: Number($("#stock").val()),
    valoracion: Number($("#valoracion").val())
  };

  $.ajax({
    url: ADMIN_CATALOGO_URL,
    method: "POST",
    contentType: "application/json; charset=utf-8",
    dataType: "json",
    data: JSON.stringify(nuevoContenido),
    success: function (respuesta) {
      mostrarMensaje(respuesta.mensaje, respuesta.estado === "correcto" ? "correcto" : "error");

      if (respuesta.estado === "correcto") {
        $("#formAdmin")[0].reset();
        mostrarCampoCorrecto();
        cargarContenido();
      }
    },
    error: function () {
      mostrarMensaje("No se pudo agregar el contenido", "error");
    }
  });
}

function filtrarCatalogo() {
  const filtro  = $("#filtroTipo").val();

  if (filtro === "pelicula") {
    return catalogoAdmin.filter(function (item) {
      return item.tipo === "pelicula";
    });
  }

  if (filtro === "serie") {
    return catalogoAdmin.filter(function (item) {
      return item.tipo === "serie";
    });
  }

  return catalogoAdmin;
}

function mostrarContenido(contenido) {
  $("#listaAdmin").html("");

  if (contenido.length === 0) {
    $("#listaAdmin").html("<p>No hay peliculas o series disponibles.</p>");
    return;
  }

  let filas = "";

  contenido.forEach(function (item) {
    const creadorODirector = item.tipo === "pelicula" ? item.director : item.creador;

    filas += `
      <tr>
        <td>${escaparHtml(item.titulo || "")}</td>
        <td>${escaparHtml(item.tipo || "")}</td>
        <td>${escaparHtml(obtenerAnio(item))}</td>
        <td>${escaparHtml(obtenerGeneros(item))}</td>
        <td>${escaparHtml(creadorODirector || "")}</td>
        <td>${Number(item.precioCompra || 0).toFixed(2)} EUR</td>
        <td>${Number(item.precioAlquiler || 0).toFixed(2)} EUR</td>
        <td>
          <button class="boton-eliminar" data-tipo="${item.tipo}" data-id="${item._id}">
            Eliminar
          </button>
        </td>
      </tr>
    `;
  });

  $("#listaAdmin").html(`
    <div class="tabla-admin-contenedor">
      <table class="tabla-admin">
        <thead>
          <tr>
            <th>Titulo</th>
            <th>Tipo</th>
            <th>Anio</th>
            <th>Genero</th>
            <th>Autor</th>
            <th>Compra</th>
            <th>Alquiler</th>
            <th>Accion</th>
          </tr>
        </thead>
        <tbody>${filas}</tbody>
      </table>
    </div>
  `);

  $(".boton-eliminar").on("click", function () {
    eliminarContenido($(this).data("tipo"), $(this).data("id"));
  });
}

function eliminarContenido(tipoContenido, id) {
  const confirmar = confirm("Seguro que quieres eliminar este contenido?");

  if (!confirmar) {
    return;
  }

  $.ajax({
    url: ADMIN_CATALOGO_URL,
    method: "POST",
    contentType: "application/json; charset=utf-8",
    dataType: "json",
    data: JSON.stringify({
      accion: "eliminar",
      tipo: tipoContenido,
      id: String(id)
    }),
    success: function (respuesta) {
      mostrarMensaje(respuesta.mensaje, respuesta.estado === "correcto" ? "correcto" : "error");
      cargarContenido();
    },
    error: function () {
      mostrarMensaje("No se pudo eliminar el contenido", "error");
    }
  });
}

function obtenerAnio(item) {
  return item.anio || item.year || item["año"] || item["aÃ±o"] || "";
}

function obtenerGeneros(item) {
  if ($.isArray(item.generos)) {
    return item.generos.join(", ");
  }

  return item.genero || item.generos || "";
}

function convertirTextoALista(texto) {
  return texto
    .split(",")
    .map(function (elemento) {
      return elemento.trim();
    })
    .filter(function (elemento) {
      return elemento !== "";
    });
}

function mostrarMensaje(texto, tipoMensaje) {
  $("#mensajeAdmin")
    .text(texto)
    .removeClass("correcto error")
    .addClass(tipoMensaje);

  setTimeout(function () {
    $("#mensajeAdmin")
      .text("")
      .removeClass("correcto error");
  }, 3500);
}

function escaparHtml(texto) {
  return String(texto)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}
