<?php

header("Content-Type: application/json; charset=utf-8");
require_once "conexion.php";

$json_recibido_sesiones  = file_get_contents("php://input");
$datos = json_decode($json_recibido_sesiones, true);//para poder utilizar los datos con corchetes se agrega el true

$respuesta  = [];
if ($datos) {
      //$respuesta["estado"]="correcto";
      //$respuesta["usuario"]=$datos["usuario"];
      //$respuesta["contrasena"]=$datos["contrasena"];
      $usuario  = trim($datos['usuario']);
      $contrasena = trim($datos["contrasena"]);

      $coleccion  = $db->selectCollection("Sesiones");
      $sesionEncontrada = $coleccion ->findOne(["usuario"=>$usuario]);
      if (  $sesionEncontrada && $sesionEncontrada["contrasena"]===$contrasena ) {
            $respuesta["estado"] = "correcto";
            $respuesta["mensaje"] = "acceso concedido";
            $respuesta["usuario"] = $usuario;
            $respuesta["rol"] = $sesionEncontrada["rol"] ?? "cliente";
      }else {
            $respuesta["estado"] = "error";
            $respuesta["mensaje"] = "Contrasena incorrecta";
            $respuesta["usuario"] = $datos["usuario"];


      }
}
else{
      $respuesta["estado"]="error";
      $respuesta["mensaje"] = "datos de json invalidos";
}
echo json_encode($respuesta);
?>
