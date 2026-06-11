<?php

header("Content-Type: application/json; charset=utf-8");
require_once "conexion.php";

$json  = file_get_contents("php://input");
$datos = json_decode($json, true);
$respuesta = [];

if (!$datos) {
    echo json_encode([
        "estado" => "error",
        "mensaje" => "Datos invalidos"
    ]);
    exit;
}

$accion  = $datos["accion"] ?? "";
$usuario = trim($datos["usuario"]  ?? "");

if ($usuario === "") {
    echo json_encode([
        "estado" => "error",
        "mensaje" => "Debes iniciar sesion"
    ]);
    exit;
}

$coleccion = $db->selectCollection("Carritos");

if ($accion === "listar") {
    $items = iterator_to_array($coleccion->find(["usuario" => $usuario]));

    echo json_encode([
        "estado" => "correcto",
        "items" => limpiarItems($items)
    ]);
    exit;
}

if ($accion === "agregar") {
    $producto = [
        "usuario" => $usuario,
        "nombre" => trim($datos["nombre"] ?? ""),
        "precio" => (float) ($datos["precio"] ?? 0),
        "servicio" => trim($datos["servicio"] ?? "")
    ];

    if ($producto["nombre"] === "" || $producto["servicio"] === "") {
        echo json_encode([
            "estado" => "error",
            "mensaje" => "Producto incompleto"
        ]);
        exit;
    }

    $coleccion->insertOne($producto);

    echo json_encode([
        "estado" => "correcto",
        "mensaje" => "Producto agregado al carrito"
    ]);
    exit;
}

if ($accion === "eliminar") {
    $id = $datos["id"] ?? "";
    $coleccion->deleteOne([
        "_id" => new MongoDB\BSON\ObjectId($id),
        "usuario" => $usuario
    ]);

    echo json_encode([
        "estado" => "correcto",
        "mensaje" => "Producto eliminado"
    ]);
    exit;
}

if ($accion === "comprar") {
    $coleccion->deleteMany(["usuario" => $usuario]);

    echo json_encode([
        "estado" => "correcto",
        "mensaje" => "Compra realizada correctamente"
    ]);
    exit;
}

echo json_encode([
    "estado" => "error",
    "mensaje" => "Accion no valida"
]);

function limpiarItems($items)
{
    $resultado = [];

    foreach ($items as $item) {
        $resultado[] = [
            "id" => (string) $item["_id"],
            "nombre" => $item["nombre"] ?? "",
            "precio" => (float) ($item["precio"] ?? 0),
            "servicio" => $item["servicio"] ?? ""
        ];
    }

    return $resultado;
}
?>
