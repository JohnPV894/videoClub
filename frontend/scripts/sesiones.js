"use strict";

$(function () {
  let inicioSesionEnCurso  = false;

  $("#loginForm").submit(async function (evento) {
    evento.preventDefault();

    if (inicioSesionEnCurso) {
      return;
    }

    const datos  = {
      usuario: $("#usuario").val().trim(),
      contrasena: $("#contrasena").val().trim()
    };

    if (datos.usuario === "" || datos.contrasena === "") {
      alert("Llena usuario y contrasena.");
      return;
    }

    inicioSesionEnCurso = true;
    const botonEnviar  = $(".boton-iniciar-sesion");
    botonEnviar.prop("disabled", true).text("Enviando...");

    try {
      const respuestaTexto  = await $.ajax({
        type: "POST",
        url: "../../backend/validarSesion.php",
        contentType: "application/json; charset=utf-8",
        dataType: "text",
        data: JSON.stringify(datos)
      });

      const respuesta = obtenerRespuestaJson(respuestaTexto);

      if (respuesta.estado === "correcto") {
        const rol  = String(respuesta.rol || "cliente").trim().toLowerCase();

        localStorage.setItem("usuarioCineNova", respuesta.usuario || datos.usuario);
        localStorage.setItem("rolCineNova", rol);

        if (rol === "admin") {
          window.location.href = "admin.html";
        } else {
          window.location.href = "inicio.html";
        }

        return;
      }

      alert(respuesta.mensaje || "No se pudo iniciar sesion.");
    } catch (error) {
      const mensaje  = obtenerMensajeError(error);
      alert(mensaje);
    } finally {
      inicioSesionEnCurso = false;
      botonEnviar.prop("disabled", false).text("Enviar");
    }
  });

  $("#toggleContrasena").click(function () {
    if ($("#contrasena").attr("type") === "password") {
      $("#contrasena").attr("type", "text");
      $("#toggleContrasena").text("ocultar");
    } else {
      $("#contrasena").attr("type", "password");
      $("#toggleContrasena").text("ver");
    }
  });
});

function obtenerRespuestaJson(respuestaTexto) {
  try {
    return JSON.parse(respuestaTexto);
  } catch (error) {
    const inicioJson  = respuestaTexto.lastIndexOf("{");
    const finJson = respuestaTexto.lastIndexOf("}");

    if (inicioJson !== -1 && finJson !== -1 && finJson > inicioJson) {
      return JSON.parse(respuestaTexto.substring(inicioJson, finJson + 1));
    }

    throw error;
  }
}

function obtenerMensajeError(error) {
  if (error.responseText) {
    try {
      return obtenerRespuestaJson(error.responseText).mensaje || "No se pudo iniciar sesion.";
    } catch (parseError) {
      return "La respuesta del servidor no tiene el formato esperado.";
    }
  }

  return "No se pudo iniciar sesion.";
}
