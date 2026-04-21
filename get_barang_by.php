<?php
include 'koneksi.php';

$id = $_GET['id'];
$query = "SELECT * FROM barang WHERE id_barang = $id";
$result = mysqli_query($koneksi, $query);
$data = mysqli_fetch_assoc($result);

echo json_encode($data);
?>