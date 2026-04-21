-- Tambah field minimal_stok untuk alert
ALTER TABLE barang ADD COLUMN minimal_stok INT DEFAULT 5;
ALTER TABLE barang ADD COLUMN created_at DATETIME DEFAULT CURRENT_TIMESTAMP;

-- Sample data tambahan
INSERT INTO barang (kode_barang, nama_barang, jenis_barang, harga_jual, stok, minimal_stok) VALUES
('BRG007', 'Teh Pucuk 350ml', 'display', 4000, 30, 5),
('BRG008', 'Beras 5kg', 'simpanan', 65000, 15, 3),
('BRG009', 'Sabun Cuci Piring', 'display', 8000, 25, 5),
('BRG010', 'Mie Sedap Goreng', 'display', 3200, 45, 5);