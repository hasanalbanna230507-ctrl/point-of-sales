<?php
include 'koneksi.php';

$id_barang = $_POST['id_barang'];
$kode_barang = $_POST['kode_barang'];
$nama_barang = $_POST['nama_barang'];
$jenis_barang = $_POST['jenis_barang'];
$harga_jual = $_POST['harga_jual'];
$stok = $_POST['stok'];
$minimal_stok = $_POST['minimal_stok'];

$success = true;
$message = "";

if($id_barang == '') {
    // Insert baru
    $query = "INSERT INTO barang (kode_barang, nama_barang, jenis_barang, harga_jual, stok, minimal_stok) 
              VALUES ('$kode_barang', '$nama_barang', '$jenis_barang', $harga_jual, $stok, $minimal_stok)";
    if(mysqli_query($koneksi, $query)) {
        $success = true;
        $message = "Barang berhasil ditambahkan";
    } else {
        $success = false;
        $message = "Gagal menambahkan: " . mysqli_error($koneksi);
    }
} else {
    // Update
    $query = "UPDATE barang SET 
              kode_barang = '$kode_barang',
              nama_barang = '$nama_barang',
              jenis_barang = '$jenis_barang',
              harga_jual = $harga_jual,
              stok = $stok,
              minimal_stok = $minimal_stok
              WHERE id_barang = $id_barang";
    if(mysqli_query($koneksi, $query)) {
        $success = true;
        $message = "Barang berhasil diupdate";
    } else {
        $success = false;
        $message = "Gagal mengupdate: " . mysqli_error($koneksi);
    }
}

echo json_encode(['success' => $success, 'message' => $message]);
?>