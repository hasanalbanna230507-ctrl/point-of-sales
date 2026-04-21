<?php
include 'koneksi.php';

$invoice = $_GET['invoice'];

$query = "SELECT * FROM detail_transaksi WHERE no_invoice = '$invoice'";
$result = mysqli_query($koneksi, $query);
$detail = array();

while($row = mysqli_fetch_assoc($result)) {
    $detail[] = $row;
}

echo json_encode($detail);
?>