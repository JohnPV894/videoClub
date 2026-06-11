<?php
require '../vendor/autoload.php';

// carga .env en el sistema
$dotenv  = Dotenv\Dotenv::createImmutable(__DIR__."/..");
$dotenv->load();

$mongoUri  = $_ENV['mongoUri'];

try {
    // Crear el cliente de conexión a MongoDB
    $client  = new MongoDB\Client($mongoUri);
    
    $db  = $client->videoClub; 
    
} catch (Exception $e) {
    die("Error al conectar con la base de datos: " . $e->getMessage());
}
?>
