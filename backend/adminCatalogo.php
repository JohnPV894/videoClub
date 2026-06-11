<?php

header("Content-Type: application/json; charset=utf-8");
require_once "conexion.php";

$datos  = json_decode(file_get_contents("php://input"), true);

if (!$datos) {
    echo json_encode([
        "estado" => "error",
        "mensaje" => "Datos invalidos"
    ]);
    exit;
}

$accion  = $datos["accion"] ?? "";
$tipo = $datos["tipo"]  ?? "";
$id = $datos["id"] ?? "";

if ($tipo === "pelicula") {
    $coleccion  = $db->selectCollection("Peliculas");
} elseif ($tipo === "serie") {
    $coleccion  = $db->selectCollection("Series");
} else {
    echo json_encode([
        "estado" => "error",
        "mensaje" => "Tipo no valido"
    ]);
    exit;
}

if ($accion === "agregar") {
    $titulo = trim($datos["titulo"] ?? "");
    $descripcion = trim($datos["descripcion"] ?? "");
    $poster = trim($datos["poster"] ?? "");

    $nuevoContenido = [
        "id" => time(),
        "titulo" => $titulo,
        "descripcion" => $descripcion,
        "actores" => $datos["actores"] ?? [],
        "anio" => $datos["anio"] ?? 0,
        "genero" => trim($datos["genero"] ?? ""),
        "precio_compra" => $datos["precioCompra"] ?? 0,
        "precio_alquiler" => $datos["precioAlquiler"] ?? 0,
        "stock" => $datos["stock"] ?? 0,
        "valoracion" => $datos["valoracion"] ?? 0,
        "poster" => $poster,
        "tipo" => $tipo
    ];

    if ($tipo === "pelicula") {
        $nuevoContenido["director"] = trim($datos["autor"] ?? "");
    } else {
        $nuevoContenido["creador"] = trim($datos["autor"] ?? "");
    }

    if ($titulo === "" || $descripcion === "" || $poster === "") {
        echo json_encode([
            "estado" => "error",
            "mensaje" => "Faltan datos obligatorios"
        ]);
        exit;
    }

    $coleccion->insertOne($nuevoContenido);

    echo json_encode([
        "estado" => "correcto",
        "mensaje" => "Contenido agregado correctamente"
    ]);
    exit;
}

if ($accion !== "eliminar" || $id === "") {
    echo json_encode([
        "estado" => "error",
        "mensaje" => "Accion no valida"
    ]);
    exit;
}

try {
    $resultado  = $coleccion->deleteOne(["_id" => new MongoDB\BSON\ObjectId($id)]);

    echo json_encode([
        "estado" => "correcto",
        "mensaje" => "Contenido eliminado correctamente",
        "eliminados" => $resultado->getDeletedCount()
    ]);
} catch (Exception $e) {
    echo json_encode([
        "estado" => "error",
        "mensaje" => "No se pudo eliminar el contenido"
    ]);
}
?>
