<?php

header("Content-Type: application/json; charset=utf-8");
require_once "conexion.php";

$json_recibido_sesiones  = file_get_contents("php://input");
$datos = json_decode($json_recibido_sesiones, true);//para poder utilizar los datos con corchetes se agrega el true

$respuesta = [];
if ($datos) {
      //$respuesta["estado"]="correcto";
      //$respuesta["usuario"]=$datos["usuario"];
      //$respuesta["contrasena"]=$datos["contrasena"];
      $nombre  = trim($datos['nombre']);
      $usuario = trim($datos['usuario']);
      $email = trim($datos['email' ]);
      $contrasena = trim( $datos['contrasena']);

      $coleccion  = $db->selectCollection("Sesiones");
      $sesionEncontrada = $coleccion ->findOne(["usuario"=>$usuario]);
      if (  $sesionEncontrada ) {
            $respuesta["estado"] = "error";
            $respuesta["mensaje"] = "Ese usuario ya existe";
            $respuesta["usuario"] = $datos['usuario'];
      }else {
            $coleccion ->insertOne([
                  "nombre"=>$nombre,
                  "usuario"=>$usuario,
                  "email"=>$email,
                  "contrasena"=>$contrasena,
                  "rol"=>"cliente"
            ]);

            $respuesta["estado"] = "correcto";
            $respuesta["mensaje"] = "Usuario registrado correctamente";
      }
}
else{
      $respuesta["estado"]="error";
      $respuesta["mensaje"] = "datos de json invalidos";
}
echo json_encode($respuesta);
?>
