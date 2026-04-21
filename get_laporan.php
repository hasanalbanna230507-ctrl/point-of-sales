<?php
include 'koneksi.php';

$tgl_awal = $_GET['tgl_awal'];
$tgl_akhir = $_GET['tgl_akhir'];

$query = "SELECT * FROM transaksi";
if($tgl_awal != '' && $tgl_akhir != '') {
    $query .= " WHERE DATE(tanggal) BETWEEN '$tgl_awal' AND '$tgl_akhir'";
}
$query .= " ORDER BY tanggal DESC";

$result = mysqli_query($koneksi, $query);
$transaksi = array();

while($row = mysqli_fetch_assoc($result)) {
    $transaksi[] = $row;
}

echo json_encode($transaksi);
?>