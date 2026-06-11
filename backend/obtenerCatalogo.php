<?php

header("Content-Type: application/json; charset=utf-8");

require __DIR__ . '/../vendor/autoload.php';

$dotenv  = Dotenv\Dotenv::createImmutable(__DIR__ . "/..");
$dotenv->load();

try {
    $mongoUri  = $_ENV["mongoUri"] ?? "";

    if ($mongoUri === "") {
        throw new Exception("No se encontro la variable mongoUri");
    }

    $client  = new MongoDB\Client($mongoUri);
    $db = $client->videoClub;

    echo json_encode([
        "estado" => "correcto",
        "peliculas" => obtenerDocumentos($db, ["peliculas", "Peliculas"], "pelicula"),
        "series" => obtenerDocumentos($db, ["series", "Series"], "serie")
    ], JSON_UNESCAPED_UNICODE);
} catch (Exception $e) {
    http_response_code(500);

    echo json_encode([
        "estado" => "error",
        "mensaje" => "No se pudo cargar el catalogo",
        "detalle" => $e->getMessage()
    ], JSON_UNESCAPED_UNICODE);
}

function obtenerDocumentos($db, $nombresColecciones, $tipo)
{
    foreach ($nombresColecciones as $nombreColeccion) {
        $coleccion  = $db->selectCollection($nombreColeccion);
        $documentos = [];

        foreach ($coleccion->find() as $documento) {
            $item  = normalizarDocumento($documento);
            $item["tipo"] = $item["tipo"] ?? $tipo;
            $item["id"] = $item["id"] ?? (string) ($item["_id"] ?? "");
            $item = adaptarItemCatalogo($item);
            $documentos[] = $item;
        }

        if (count($documentos) > 0) {
            return $documentos;
        }
    }

    return [];
}

function adaptarItemCatalogo($item)
{
    if (!isset($item["precioCompra"]) && isset($item["precio_compra"])) {
        $item["precioCompra"] = $item["precio_compra"];
    }

    if (!isset($item["precioAlquiler"]) && isset($item["precio_alquiler"])) {
        $item["precioAlquiler"] = $item["precio_alquiler"];
    }

    if (!isset($item["generos"]) && isset($item["genero"])) {
        $item["generos"] = is_array($item["genero"]) ? $item["genero"] : [$item["genero"]];
    }

    return $item;
}

function normalizarDocumento($valor)
{
    if ($valor instanceof MongoDB\Model\BSONDocument || $valor instanceof MongoDB\Model\BSONArray) {
        $valor = $valor->getArrayCopy();
    }

    if ($valor instanceof MongoDB\BSON\ObjectId) {
        return (string) $valor;
    }

    if (is_array($valor)) {
        $resultado = [];

        foreach ($valor as $clave => $contenido) {
            $resultado[$clave] = normalizarDocumento($contenido);
        }

        return $resultado;
    }

    return $valor;
}
?>
