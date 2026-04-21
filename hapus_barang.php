<?php
include 'koneksi.php';

$id = $_GET['id'];

$query = "DELETE FROM barang WHERE id_barang = $id";
if(mysqli_query($koneksi, $query)) {
    echo json_encode(['success' => true, 'message' => 'Barang berhasil dihapus']);
} else {
    echo json_encode(['success' => false, 'message' => mysqli_error($koneksi)]);
}
?>