<?php
include 'koneksi.php';

$search = isset($_GET['search']) ? $_GET['search'] : '';

$query = "SELECT * FROM barang";
if($search != '') {
    $query .= " WHERE nama_barang LIKE '%$search%' OR kode_barang LIKE '%$search%'";
}
$query .= " ORDER BY nama_barang";

$result = mysqli_query($koneksi, $query);
$barang = array();

while($row = mysqli_fetch_assoc($result)) {
    $barang[] = $row;
}

echo json_encode($barang);
?>