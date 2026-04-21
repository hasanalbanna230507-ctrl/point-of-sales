<?php
include 'koneksi.php';

$jenis = isset($_GET['jenis']) ? $_GET['jenis'] : '';
$search = isset($_GET['search']) ? $_GET['search'] : '';

$query = "SELECT * FROM barang WHERE 1=1";

if($jenis != '') {
    $query .= " AND jenis_barang = '$jenis'";
}

if($search != '') {
    $query .= " AND (nama_barang LIKE '%$search%' OR kode_barang LIKE '%$search%')";
}

$query .= " ORDER BY nama_barang";

$result = mysqli_query($koneksi, $query);
$barang = array();

while($row = mysqli_fetch_assoc($result)) {
    $barang[] = $row;
}

echo json_encode($barang);
?>