let keranjang = [];
let currentFilter = 'all';
let currentMenu = 'pos';

// ========== FUNGSI POS ==========
function loadBarang() {
    let search = document.getElementById('searchBarang') ? document.getElementById('searchBarang').value : '';
    let jenis = currentFilter === 'all' ? '' : currentFilter;
    fetch(`get_barang.php?jenis=${jenis}&search=${search}`)
        .then(response => response.json())
        .then(data => {
            const grid = document.getElementById('barangGrid');
            if(grid) {
                grid.innerHTML = '';
                data.forEach(barang => {
                    let stokClass = barang.stok <= barang.minimal_stok ? 'stok-render' : '';
                    grid.innerHTML += `
                        <div class="barang-card" onclick="tambahKeKeranjang(${barang.id_barang}, '${barang.nama_barang}', ${barang.harga_jual}, ${barang.stok})">
                            <h4>${barang.nama_barang}</h4>
                            <div class="harga">Rp ${formatRupiah(barang.harga_jual)}</div>
                            <div class="stok ${stokClass}">Stok: ${barang.stok}</div>
                            <small>${barang.jenis_barang === 'display' ? '📦 Display' : '📦 Simpanan'}</small>
                        </div>
                    `;
                });
            }
        });
}

function formatRupiah(angka) {
    return new Intl.NumberFormat('id-ID').format(angka);
}

function tambahKeKeranjang(id, nama, harga, stok) {
    let existing = keranjang.find(item => item.id === id);
    
    if(existing) {
        if(existing.qty + 1 > stok) {
            alert('Stok tidak mencukupi!');
            return;
        }
        existing.qty++;
        existing.subtotal = existing.qty * existing.harga;
    } else {
        if(1 > stok) {
            alert('Stok tidak mencukupi!');
            return;
        }
        keranjang.push({
            id: id,
            nama: nama,
            harga: harga,
            qty: 1,
            subtotal: harga
        });
    }
    updateKeranjang();
}

function updateKeranjang() {
    const cartBody = document.getElementById('cartBody');
    const totalHarga = document.getElementById('totalHarga');
    
    if(!cartBody) return;
    
    cartBody.innerHTML = '';
    let total = 0;
    
    keranjang.forEach((item, index) => {
        total += item.subtotal;
        cartBody.innerHTML += `
            <tr>
                <td>${item.nama}</td>
                <td>
                    <input type="number" class="qty-input" value="${item.qty}" 
                           onchange="updateQty(${index}, this.value)" min="1">
                 </td>
                <td>Rp ${formatRupiah(item.harga)}</td>
                <td>Rp ${formatRupiah(item.subtotal)}</td>
                <td><button class="btn-hapus" onclick="hapusItem(${index})">Hapus</button></td>
            </tr>
        `;
    });
    
    totalHarga.innerText = formatRupiah(total);
}

function updateQty(index, qtyBaru) {
    qtyBaru = parseInt(qtyBaru);
    if(qtyBaru < 1) qtyBaru = 1;
    
    fetch(`get_stok.php?id=${keranjang[index].id}`)
        .then(response => response.json())
        .then(data => {
            if(qtyBaru > data.stok) {
                alert('Stok tidak mencukupi!');
                return;
            }
            keranjang[index].qty = qtyBaru;
            keranjang[index].subtotal = keranjang[index].qty * keranjang[index].harga;
            updateKeranjang();
        });
}

function hapusItem(index) {
    keranjang.splice(index, 1);
    updateKeranjang();
}

document.getElementById('prosesBayar') && (document.getElementById('prosesBayar').onclick = function() {
    if(keranjang.length === 0) {
        alert('Keranjang masih kosong!');
        return;
    }
    
    const uangBayar = parseInt(document.getElementById('uangBayar').value);
    const total = parseInt(document.getElementById('totalHarga').innerText.replace(/\./g, ''));
    
    if(!uangBayar || uangBayar < total) {
        alert('Uang bayar kurang!');
        return;
    }
    
    const invoice = document.getElementById('invoice').innerText;
    
    fetch('proses_transaksi.php', {
        method: 'POST',
        headers: {'Content-Type': 'application/x-www-form-urlencoded'},
        body: `invoice=${invoice}&total=${total}&bayar=${uangBayar}&kembali=${uangBayar - total}&cart=${JSON.stringify(keranjang)}`
    })
    .then(response => response.json())
    .then(data => {
        if(data.success) {
            tampilkanStruk(invoice, total, uangBayar, uangBayar - total);
            keranjang = [];
            updateKeranjang();
            document.getElementById('uangBayar').value = '';
            loadBarang();
            generateNewInvoice();
        } else {
            alert('Transaksi gagal: ' + data.message);
        }
    });
});

function generateNewInvoice() {
    const now = new Date();
    const invoice = `INV-${now.getFullYear()}${(now.getMonth()+1).toString().padStart(2,'0')}${now.getDate().toString().padStart(2,'0')}${now.getHours().toString().padStart(2,'0')}${now.getMinutes().toString().padStart(2,'0')}${now.getSeconds().toString().padStart(2,'0')}`;
    document.getElementById('invoice').innerText = invoice;
}

document.getElementById('resetCartBtn') && (document.getElementById('resetCartBtn').onclick = function() {
    if(confirm('Yakin ingin mereset keranjang?')) {
        keranjang = [];
        updateKeranjang();
    }
});

// ========== FUNGSI MANAJEMEN BARANG ==========
function loadBarangManajemen() {
    let search = document.getElementById('searchManajemen') ? document.getElementById('searchManajemen').value : '';
    fetch(`get_all_barang.php?search=${search}`)
        .then(response => response.json())
        .then(data => {
            const tbody = document.getElementById('barangListBody');
            if(tbody) {
                tbody.innerHTML = '';
                data.forEach(barang => {
                    let stokWarning = barang.stok <= barang.minimal_stok ? '<span class="stok-render">⚠️ Stok Menipis</span>' : '';
                    tbody.innerHTML += `
                        <tr>
                            <td>${barang.kode_barang}</td>
                            <td>${barang.nama_barang}</td>
                            <td>${barang.jenis_barang === 'display' ? 'Display' : 'Simpanan'}</td>
                            <td>Rp ${formatRupiah(barang.harga_jual)}</td>
                            <td>${barang.stok} ${stokWarning}</td>
                            <td>${barang.minimal_stok}</td>
                            <td>
                                <button class="btn-edit" onclick="editBarang(${barang.id_barang})">Edit</button>
                                <button class="btn-hapus" onclick="hapusBarang(${barang.id_barang})">Hapus</button>
                             </td>
                        </tr>
                    `;
                });
            }
        });
}

function editBarang(id) {
    fetch(`get_barang_by_id.php?id=${id}`)
        .then(response => response.json())
        .then(data => {
            document.getElementById('id_barang').value = data.id_barang;
            document.getElementById('kode_barang').value = data.kode_barang;
            document.getElementById('nama_barang').value = data.nama_barang;
            document.getElementById('jenis_barang').value = data.jenis_barang;
            document.getElementById('harga_jual').value = data.harga_jual;
            document.getElementById('stok').value = data.stok;
            document.getElementById('minimal_stok').value = data.minimal_stok;
        });
}

function hapusBarang(id) {
    if(confirm('Yakin ingin menghapus barang ini?')) {
        fetch(`hapus_barang.php?id=${id}`)
            .then(response => response.json())
            .then(data => {
                if(data.success) {
                    alert('Barang berhasil dihapus');
                    loadBarangManajemen();
                    loadBarang();
                } else {
                    alert('Gagal menghapus barang: ' + data.message);
                }
            });
    }
}

document.getElementById('formBarang') && (document.getElementById('formBarang').onsubmit = function(e) {
    e.preventDefault();
    
    const formData = new FormData();
    formData.append('id_barang', document.getElementById('id_barang').value);
    formData.append('kode_barang', document.getElementById('kode_barang').value);
    formData.append('nama_barang', document.getElementById('nama_barang').value);
    formData.append('jenis_barang', document.getElementById('jenis_barang').value);
    formData.append('harga_jual', document.getElementById('harga_jual').value);
    formData.append('stok', document.getElementById('stok').value);
    formData.append('minimal_stok', document.getElementById('minimal_stok').value);
    
    fetch('simpan_barang.php', {
        method: 'POST',
        body: formData
    })
    .then(response => response.json())
    .then(data => {
        if(data.success) {
            alert('Barang berhasil disimpan');
            document.getElementById('formBarang').reset();
            document.getElementById('id_barang').value = '';
            loadBarangManajemen();
            loadBarang();
        } else {
            alert('Gagal menyimpan barang: ' + data.message);
        }
    });
});

document.getElementById('btnResetForm') && (document.getElementById('btnResetForm').onclick = function() {
    document.getElementById('formBarang').reset();
    document.getElementById('id_barang').value = '';
});

// ========== FUNGSI LAPORAN ==========
function loadLaporan() {
    let tglAwal = document.getElementById('tglAwal').value;
    let tglAkhir = document.getElementById('tglAkhir').value;
    
    fetch(`get_laporan.php?tgl_awal=${tglAwal}&tgl_akhir=${tglAkhir}`)
        .then(response => response.json())
        .then(data => {
            const tbody = document.getElementById('laporanBody');
            if(tbody) {
                tbody.innerHTML = '';
                if(data.length === 0) {
                    tbody.innerHTML = '<tr><td colspan="6" style="text-align:center">Tidak ada data</td></tr>';
                } else {
                    data.forEach(trans => {
                        tbody.innerHTML += `
                            <tr>
                                <td>${trans.no_invoice}</td>
                                <td>${trans.tanggal}</td>
                                <td>Rp ${formatRupiah(trans.total_bayar)}</td>
                                <td>Rp ${formatRupiah(trans.uang_bayar)}</td>
                                <td>Rp ${formatRupiah(trans.uang_kembali)}</td>
                                <td><button class="btn-edit" onclick="lihatDetail('${trans.no_invoice}')">Detail</button></td>
                            </tr>
                        `;
                    });
                }
            }
        });
}

function lihatDetail(invoice) {
    fetch(`get_detail_transaksi.php?invoice=${invoice}`)
        .then(response => response.json())
        .then(data => {
            let html = `
                <h3>Detail Transaksi: ${invoice}</h3>
                <table class="barang-table">
                    <thead>
                        <tr><th>Barang</th><th>Qty</th><th>Harga</th><th>Subtotal</th></tr>
                    </thead>
                    <tbody>
            `;
            data.forEach(item => {
                html += `
                    <tr>
                        <td>${item.nama_barang}</td>
                        <td>${item.qty}</td>
                        <td>Rp ${formatRupiah(item.harga)}</td>
                        <td>Rp ${formatRupiah(item.subtotal)}</td>
                    </tr>
                `;
            });
            html += `</tbody></table>`;
            document.getElementById('detailContent').innerHTML = html;
            document.getElementById('modalDetail').style.display = 'block';
        });
}

// ========== NAVIGASI MENU ==========
function switchMenu(menu) {
    currentMenu = menu;
    
    document.querySelectorAll('.menu-content').forEach(content => {
        content.classList.remove('active');
    });
    
    document.getElementById(`menu${menu.charAt(0).toUpperCase() + menu.slice(1)}`).classList.add('active');
    
    document.querySelectorAll('.nav-btn').forEach(btn => {
        btn.classList.remove('active');
    });
    
    document.querySelector(`.nav-btn[data-menu="${menu}"]`).classList.add('active');
    
    if(menu === 'pos') {
        loadBarang();
        generateNewInvoice();
    } else if(menu === 'barang') {
        loadBarangManajemen();
    } else if(menu === 'laporan') {
        // Set default tanggal
        const today = new Date();
        const firstDay = new Date(today.getFullYear(), today.getMonth(), 1);
        document.getElementById('tglAwal').value = firstDay.toISOString().split('T')[0];
        document.getElementById('tglAkhir').value = today.toISOString().split('T')[0];
        loadLaporan();
    }
}

document.querySelectorAll('.nav-btn').forEach(btn => {
    btn.onclick = function() {
        switchMenu(this.dataset.menu);
    };
});

// Event listeners untuk filter dan search
document.getElementById('filterLaporan') && (document.getElementById('filterLaporan').onclick = loadLaporan);
document.getElementById('cetakLaporan') && (document.getElementById('cetakLaporan').onclick = function() {
    window.print();
});

document.getElementById('searchBarang') && (document.getElementById('searchBarang').onkeyup = loadBarang);
document.getElementById('searchManajemen') && (document.getElementById('searchManajemen').onkeyup = loadBarangManajemen);

document.querySelectorAll('.btn-filter').forEach(btn => {
    btn.onclick = function() {
        document.querySelectorAll('.btn-filter').forEach(b => b.classList.remove('active'));
        this.classList.add('active');
        currentFilter = this.dataset.jenis;
        loadBarang();
    };
});

// Modal functions
function tutupModal() {
    document.getElementById('modalTransaksi').style.display = 'none';
}

function cetakStruk() {
    window.print();
}

document.querySelector('.close') && (document.querySelector('.close').onclick = tutupModal);
document.querySelector('.close-detail') && (document.querySelector('.close-detail').onclick = function() {
    document.getElementById('modalDetail').style.display = 'none';
});

window.onclick = function(event) {
    if(event.target === document.getElementById('modalTransaksi')) {
        tutupModal();
    }
    if(event.target === document.getElementById('modalDetail')) {
        document.getElementById('modalDetail').style.display = 'none';
    }
};

// Initial load
switchMenu('pos');