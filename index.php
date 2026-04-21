<?php include 'koneksi.php'; ?>
<!DOCTYPE html>
<html lang="id">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Sistem POS - Toko Serba Ada</title>
    <link rel="stylesheet" href="style.css">
</head>
<body>
    <div class="container">
        <header>
            <h1>Toko Serba Ada</h1>
            <h3>Point of Sales System</h3>
        </header>

        <!-- Menu Navigasi -->
        <div class="nav-menu">
            <button class="nav-btn active" data-menu="pos">🛒 POS Transaksi</button>
            <button class="nav-btn" data-menu="barang">📦 Manajemen Barang</button>
            <button class="nav-btn" data-menu="laporan">📊 Laporan</button>
        </div>

        <!-- Menu POS Transaksi -->
        <div id="menuPos" class="menu-content active">
            <div class="pos-container">
                <!-- Panel Kiri: Daftar Barang -->
                <div class="barang-panel">
                    <h3>Daftar Barang</h3>
                    <div class="search-box">
                        <input type="text" id="searchBarang" placeholder="Cari barang...">
                    </div>
                    <div class="filter-barang">
                        <button class="btn-filter active" data-jenis="all">Semua</button>
                        <button class="btn-filter" data-jenis="display">Display</button>
                        <button class="btn-filter" data-jenis="simpanan">Simpanan</button>
                    </div>
                    <div class="barang-grid" id="barangGrid"></div>
                </div>

                <!-- Panel Kanan: Keranjang Belanja -->
                <div class="keranjang-panel">
                    <h3>Keranjang Belanja</h3>
                    <div class="cart-info">
                        <span>No. Invoice: <strong id="invoice"><?php echo "INV-" . date("YmdHis"); ?></strong></span>
                        <button id="resetCartBtn" class="btn-reset">Reset Keranjang</button>
                    </div>
                    <div class="cart-items">
                        <table class="cart-table">
                            <thead>
                                <tr><th>Barang</th><th>Qty</th><th>Harga</th><th>Subtotal</th><th>Aksi</th></tr>
                            </thead>
                            <tbody id="cartBody"></tbody>
                        </table>
                    </div>
                    <div class="cart-total">
                        <h3>Total: Rp <span id="totalHarga">0</span></h3>
                    </div>
                    <div class="payment-section">
                        <input type="number" id="uangBayar" placeholder="Uang Bayar" class="uang-bayar">
                        <button id="prosesBayar" class="btn-bayar">Proses Pembayaran</button>
                    </div>
                </div>
            </div>
        </div>

        <!-- Menu Manajemen Barang -->
        <div id="menuBarang" class="menu-content">
            <div class="barang-management">
                <div class="form-barang">
                    <h3>Tambah/Edit Barang</h3>
                    <form id="formBarang">
                        <input type="hidden" id="id_barang" value="">
                        <div class="form-group">
                            <label>Kode Barang</label>
                            <input type="text" id="kode_barang" required>
                        </div>
                        <div class="form-group">
                            <label>Nama Barang</label>
                            <input type="text" id="nama_barang" required>
                        </div>
                        <div class="form-group">
                            <label>Jenis Barang</label>
                            <select id="jenis_barang" required>
                                <option value="display">Display</option>
                                <option value="simpanan">Simpanan</option>
                            </select>
                        </div>
                        <div class="form-group">
                            <label>Harga Jual</label>
                            <input type="number" id="harga_jual" required>
                        </div>
                        <div class="form-group">
                            <label>Stok Awal</label>
                            <input type="number" id="stok" required>
                        </div>
                        <div class="form-group">
                            <label>Minimal Stok</label>
                            <input type="number" id="minimal_stok" value="5" required>
                        </div>
                        <div class="form-buttons">
                            <button type="submit" class="btn-simpan">Simpan</button>
                            <button type="button" id="btnResetForm" class="btn-reset">Reset</button>
                        </div>
                    </form>
                </div>
                
                <div class="list-barang">
                    <h3>Daftar Barang</h3>
                    <div class="search-box">
                        <input type="text" id="searchManajemen" placeholder="Cari barang...">
                    </div>
                    <div class="table-responsive">
                        <table class="barang-table">
                            <thead>
                                <tr><th>Kode</th><th>Nama</th><th>Jenis</th><th>Harga</th><th>Stok</th><th>Min Stok</th><th>Aksi</th></tr>
                            </thead>
                            <tbody id="barangListBody"></tbody>
                        </table>
                    </div>
                </div>
            </div>
        </div>

        <!-- Menu Laporan -->
        <div id="menuLaporan" class="menu-content">
            <div class="laporan-container">
                <h3>Laporan Transaksi</h3>
                <div class="filter-laporan">
                    <label>Dari Tanggal: <input type="date" id="tglAwal"></label>
                    <label>Sampai Tanggal: <input type="date" id="tglAkhir"></label>
                    <button id="filterLaporan" class="btn-filter-laporan">Tampilkan</button>
                    <button id="cetakLaporan" class="btn-cetak">Cetak Laporan</button>
                </div>
                <div class="table-responsive">
                    <table class="laporan-table">
                        <thead>
                            <tr><th>No Invoice</th><th>Tanggal</th><th>Total Bayar</th><th>Uang Bayar</th><th>Kembali</th><th>Detail</th></tr>
                        </thead>
                        <tbody id="laporanBody"></tbody>
                    </table>
                </div>
            </div>
        </div>

        <!-- Modal Transaksi -->
        <div id="modalTransaksi" class="modal">
            <div class="modal-content">
                <span class="close">&times;</span>
                <h2>Struk Pembayaran</h2>
                <div id="strukContent"></div>
                <button onclick="cetakStruk()">Cetak Struk</button>
                <button onclick="tutupModal()">Tutup</button>
            </div>
        </div>

        <!-- Modal Detail Transaksi -->
        <div id="modalDetail" class="modal">
            <div class="modal-content">
                <span class="close-detail">&times;</span>
                <h2>Detail Transaksi</h2>
                <div id="detailContent"></div>
            </div>
        </div>
    </div>

    <script src="script.js"></script>
</body>
</html>