$(function () {

  $("#formularioRegistro").on("submit", function (evento) {
    evento.preventDefault();
    registrarUsuario();
  });

  $("#botonVerContrasena").on("click", function () {
    mostrarOcultarContrasena("#contrasena", "#botonVerContrasena");
  });

  $("#botonVerConfirmar").on("click", function () {
    mostrarOcultarContrasena("#confirmarContrasena", "#botonVerConfirmar");
  });

});

function registrarUsuario() {
  const nombre  = $("#nombre").val().trim();
  const usuario = $("#usuario").val().trim();
  const email  = $("#email").val().trim();
  const contrasena = $("#contrasena").val().trim();
  const confirmarContrasena = $("#confirmarContrasena").val().trim();

  if (nombre === "" || usuario === "" || email === "" || contrasena === "" || confirmarContrasena === "") {
    mostrarMensaje("Todos los campos son obligatorios", "error");
    return;
  }

  if (contrasena.length < 6) {
    mostrarMensaje("La contrasena debe tener al menos 6 caracteres", "error");
    return;
  }

  if (contrasena !== confirmarContrasena) {
    mostrarMensaje("Las contrasenas no coinciden", "error");
    return;
  }

  const nuevoUsuario  = {
    nombre: nombre,
    usuario: usuario,
    email: email,
    contrasena: contrasena,
    rol: "cliente"
  };

  $.ajax({
    url: "../../backend/registrarSesion.php",
    method: "POST",
    contentType: "application/json; charset=utf-8",
    data: JSON.stringify(nuevoUsuario),
    success: function (respuesta) {
      mostrarMensaje(respuesta.mensaje, respuesta.estado === "correcto" ? "correcto" : "error");

      if (respuesta.estado === "correcto") {
        $("#formularioRegistro")[0].reset();

        setTimeout(function () {
          window.location.href = "sesion.html";
        }, 1500);
      }
    },
    error: function () {
      mostrarMensaje("No se pudo registrar el usuario", "error");
    }
  });
}

function mostrarOcultarContrasena(input, boton) {
  const campo  = $(input);

  if (campo.attr("type") === "password") {
    campo.attr("type", "text");
    $(boton).text("ver");
  } else {
    campo.attr("type", "password");
    $(boton).text("ojo");
  }
}

function mostrarMensaje(texto, tipo) {
  $("#mensaje")
    .text(texto)
    .removeClass("correcto error")
    .addClass(tipo);

  setTimeout(function () {
    $("#mensaje")
      .text("")
      .removeClass("correcto error");
  }, 3500);
}
