-- =====================================================================
-- Database HeseaMart (Supabase / PostgreSQL)
-- Dibuat dari laporan Kelompok 1 + struktur data di frontend & backend repo.
--
-- Cara pakai:
--   Supabase Dashboard > SQL Editor > New query > tempel isi file ini > Run.
--   File ini aman dijalankan ulang (DROP dulu, lalu buat ulang + isi data contoh).
--
-- PENTING: nama kolom memakai camelCase dan WAJIB diberi tanda kutip ganda
-- ("hargaBeli", dst) karena frontend mengirim/membaca nama itu persis apa adanya
-- lewat backend Express -> Supabase. Kalau tanpa kutip, Postgres mengubahnya
-- jadi huruf kecil semua dan backend akan error "column not found".
-- =====================================================================

DROP TABLE IF EXISTS damaged_items, sales, orders, debts, products CASCADE;

-- 1) PRODUK (katalog + stok + harga) -----------------------------------
CREATE TABLE products (
  id          BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  nama        TEXT    NOT NULL,
  kategori    TEXT    NOT NULL DEFAULT 'Perlengkapan Lainnya'
              CHECK (kategori IN ('Sembako','Minuman','Makanan',
                                  'Kebutuhan Rumah Tangga','Gas dan Air Galon',
                                  'Perlengkapan Lainnya')),
  "hargaBeli" INTEGER NOT NULL DEFAULT 0 CHECK ("hargaBeli" >= 0),
  "hargaJual" INTEGER NOT NULL DEFAULT 0 CHECK ("hargaJual" >= 0),
  stok        INTEGER NOT NULL DEFAULT 0 CHECK (stok >= 0),
  deskripsi   TEXT,
  gambar      TEXT,                      -- boleh kosong, frontend punya gambar cadangan
  created_at  TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 2) PESANAN ONLINE (ambil di toko) ------------------------------------
CREATE TABLE orders (
  id                  BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  tanggal             TIMESTAMPTZ NOT NULL DEFAULT now(),
  "namaPelanggan"     TEXT    NOT NULL,
  "noWhatsapp"        TEXT    NOT NULL,
  "metodePembayaran"  TEXT    NOT NULL DEFAULT 'Tunai'
                      CHECK ("metodePembayaran" IN ('Tunai','QRIS')),
  status              TEXT    NOT NULL DEFAULT 'Baru'
                      CHECK (status IN ('Baru','Diproses','Siap Diambil','Selesai','Dibatalkan')),
  "stokSudahDipotong" BOOLEAN NOT NULL DEFAULT FALSE,
  items               JSONB   NOT NULL DEFAULT '[]'::jsonb,  -- [{productId,nama,qty,hargaJual}]
  total               INTEGER NOT NULL DEFAULT 0 CHECK (total >= 0)
);

-- 3) PENJUALAN (transaksi kasir) ---------------------------------------
CREATE TABLE sales (
  id           BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  tanggal      DATE    NOT NULL DEFAULT CURRENT_DATE,
  metode       TEXT    NOT NULL DEFAULT 'Tunai',
  items        JSONB   NOT NULL DEFAULT '[]'::jsonb,        -- [{productId,nama,qty,hargaJual,hargaBeli}]
  total        INTEGER NOT NULL DEFAULT 0 CHECK (total >= 0),
  "totalModal" INTEGER NOT NULL DEFAULT 0 CHECK ("totalModal" >= 0)
);

-- 4) UTANG PELANGGAN ---------------------------------------------------
CREATE TABLE debts (
  id              BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  "namaPelanggan" TEXT    NOT NULL,
  kontak          TEXT    NOT NULL DEFAULT '-',
  keterangan      TEXT    NOT NULL DEFAULT 'Belanja kebutuhan harian',
  tanggal         DATE    NOT NULL DEFAULT CURRENT_DATE,
  "totalUtang"    INTEGER NOT NULL CHECK ("totalUtang" > 0),
  "sudahDibayar"  INTEGER NOT NULL DEFAULT 0 CHECK ("sudahDibayar" >= 0),
  "riwayatBayar"  JSONB   NOT NULL DEFAULT '[]'::jsonb,     -- [{tanggal,nominal,catatan}]
  CONSTRAINT utang_tidak_lebih CHECK ("sudahDibayar" <= "totalUtang")
);

-- 5) BARANG RUSAK / KEDALUWARSA ----------------------------------------
CREATE TABLE damaged_items (
  id                 BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  tanggal            DATE    NOT NULL DEFAULT CURRENT_DATE,
  "productId"        TEXT    NOT NULL,   -- frontend mengirim id produk sebagai teks
  "namaProduk"       TEXT    NOT NULL,
  jumlah             INTEGER NOT NULL CHECK (jumlah > 0),
  alasan             TEXT    NOT NULL,
  "estimasiKerugian" INTEGER NOT NULL DEFAULT 0 CHECK ("estimasiKerugian" >= 0)
);

-- Index untuk query yang sering dipakai dashboard/laporan
CREATE INDEX idx_products_kategori ON products (kategori);
CREATE INDEX idx_orders_status     ON orders (status);
CREATE INDEX idx_sales_tanggal     ON sales (tanggal);
CREATE INDEX idx_debts_nama        ON debts ("namaPelanggan");
CREATE INDEX idx_damaged_tanggal   ON damaged_items (tanggal);

-- Row Level Security --------------------------------------------------
-- Backend memakai publishable (anon) key, jadi anon harus boleh akses tabel.
-- Ini cukup untuk tugas/demo. Untuk produksi sungguhan, pindahkan ke service
-- role key di backend dan batasi policy ini.
DO $$
DECLARE t TEXT;
BEGIN
  FOREACH t IN ARRAY ARRAY['products','orders','sales','debts','damaged_items'] LOOP
    EXECUTE format('ALTER TABLE %I ENABLE ROW LEVEL SECURITY', t);
    EXECUTE format('CREATE POLICY %I ON %I FOR ALL TO anon, authenticated USING (true) WITH CHECK (true)', 'akses_' || t, t);
  END LOOP;
END $$;

-- Data contoh produk -------------------------------------------------
-- Harga & stok di bawah hanya perkiraan untuk demo. Sesuaikan dengan harga
-- asli Hesea Mart (atau ubah lewat halaman admin / impor CSV).
INSERT INTO products (nama, kategori, "hargaBeli", "hargaJual", stok, deskripsi, gambar) VALUES
  ('Beras Ramos 5 kg', 'Sembako', 62000, 67000, 20, 'Kebutuhan sehari-hari tersedia di Hesea Mart.', '/assets/products/beras-ramos-5kg.jpg'),
  ('Beras Pandan Wangi 5 kg', 'Sembako', 70000, 76000, 15, 'Kebutuhan sehari-hari tersedia di Hesea Mart.', '/assets/products/beras-pandan-wangi-5kg.jpg'),
  ('Minyak Goreng 1 Liter', 'Sembako', 17500, 19000, 30, 'Kebutuhan sehari-hari tersedia di Hesea Mart.', '/assets/products/minyak-goreng-1l.jpg'),
  ('Minyak Goreng 2 Liter', 'Sembako', 34000, 37000, 18, 'Kebutuhan sehari-hari tersedia di Hesea Mart.', '/assets/products/minyak-goreng-2l.jpg'),
  ('Telur Ayam 1 kg', 'Sembako', 26000, 29000, 25, 'Kebutuhan sehari-hari tersedia di Hesea Mart.', '/assets/products/telur-ayam-1kg.jpg'),
  ('Gula Pasir 500 g', 'Sembako', 8000, 9000, 30, 'Kebutuhan sehari-hari tersedia di Hesea Mart.', '/assets/products/gula-pasir-500g.jpg'),
  ('Gula Pasir 1 kg', 'Sembako', 16000, 18000, 30, 'Kebutuhan sehari-hari tersedia di Hesea Mart.', '/assets/products/gula-pasir-1kg.jpg'),
  ('Tepung Terigu 1 kg', 'Sembako', 11000, 12500, 20, 'Kebutuhan sehari-hari tersedia di Hesea Mart.', '/assets/products/tepung-terigu-1kg.jpg'),
  ('Garam Dapur 500 g', 'Sembako', 3000, 4000, 25, 'Kebutuhan sehari-hari tersedia di Hesea Mart.', '/assets/products/garam-dapur-500g.jpg'),
  ('Bawang Merah 250 g', 'Sembako', 12000, 14000, 15, 'Kebutuhan sehari-hari tersedia di Hesea Mart.', '/assets/products/bawang-merah-250g.jpg'),
  ('Bawang Putih 250 g', 'Sembako', 10000, 12000, 15, 'Kebutuhan sehari-hari tersedia di Hesea Mart.', '/assets/products/bawang-putih-250g.jpg'),
  ('Margarin 200 g', 'Sembako', 9000, 10500, 20, 'Kebutuhan sehari-hari tersedia di Hesea Mart.', '/assets/products/margarin-200g.jpg'),
  ('Susu Kental Manis Putih Kaleng', 'Sembako', 11000, 12500, 24, 'Kebutuhan sehari-hari tersedia di Hesea Mart.', '/assets/products/skm-putih-kaleng.jpg'),
  ('Susu Kental Manis Cokelat Kaleng', 'Sembako', 11000, 12500, 24, 'Kebutuhan sehari-hari tersedia di Hesea Mart.', '/assets/products/skm-cokelat-kaleng.jpg'),
  ('Air Mineral Gelas 220 ml', 'Minuman', 800, 1000, 100, 'Kebutuhan sehari-hari tersedia di Hesea Mart.', '/assets/products/air-mineral-220ml.jpg'),
  ('Air Mineral 600 ml', 'Minuman', 2800, 3500, 60, 'Kebutuhan sehari-hari tersedia di Hesea Mart.', '/assets/products/air-mineral-600ml.jpg'),
  ('Teh Botol 300 ml', 'Minuman', 3800, 5000, 36, 'Kebutuhan sehari-hari tersedia di Hesea Mart.', '/assets/products/teh-botol-300ml.jpg'),
  ('Teh Celup isi 25', 'Minuman', 5500, 7000, 20, 'Kebutuhan sehari-hari tersedia di Hesea Mart.', '/assets/products/teh-celup-25.jpg'),
  ('Kopi Sachet Renteng', 'Minuman', 11000, 13000, 30, 'Kebutuhan sehari-hari tersedia di Hesea Mart.', '/assets/products/kopi-sachet-renteng.jpg'),
  ('Kopi Robusta Bubuk 165 g', 'Minuman', 17000, 20000, 12, 'Kebutuhan sehari-hari tersedia di Hesea Mart.', '/assets/products/kopi-robusta-165g.jpg'),
  ('Minuman Serbuk Jeruk', 'Minuman', 6000, 7500, 25, 'Kebutuhan sehari-hari tersedia di Hesea Mart.', '/assets/products/minuman-serbuk-jeruk.jpg'),
  ('Susu UHT Cokelat 250 ml', 'Minuman', 5000, 6000, 24, 'Kebutuhan sehari-hari tersedia di Hesea Mart.', '/assets/products/susu-uht-cokelat-250ml.jpg'),
  ('Susu UHT Full Cream 1 Liter', 'Minuman', 17000, 19500, 12, 'Kebutuhan sehari-hari tersedia di Hesea Mart.', '/assets/products/susu-uht-full-cream-1l.jpg'),
  ('Indomie Goreng', 'Makanan', 2900, 3500, 80, 'Kebutuhan sehari-hari tersedia di Hesea Mart.', '/assets/products/indomie-goreng.jpg'),
  ('Indomie Ayam Bawang', 'Makanan', 2800, 3500, 60, 'Kebutuhan sehari-hari tersedia di Hesea Mart.', '/assets/products/indomie-ayam-bawang.jpg'),
  ('Indomie Soto', 'Makanan', 2800, 3500, 50, 'Kebutuhan sehari-hari tersedia di Hesea Mart.', '/assets/products/indomie-soto.jpg'),
  ('Mie Sedaap Goreng', 'Makanan', 2800, 3500, 50, 'Kebutuhan sehari-hari tersedia di Hesea Mart.', '/assets/products/mie-sedaap-goreng.jpg'),
  ('Sarden Kaleng 155 g', 'Makanan', 10000, 12000, 18, 'Kebutuhan sehari-hari tersedia di Hesea Mart.', '/assets/products/sarden-kaleng-155g.jpg'),
  ('Kornet Sapi 198 g', 'Makanan', 22000, 26000, 10, 'Kebutuhan sehari-hari tersedia di Hesea Mart.', '/assets/products/kornet-sapi-198g.jpg'),
  ('Bumbu Nasi Goreng', 'Makanan', 2000, 3000, 40, 'Kebutuhan sehari-hari tersedia di Hesea Mart.', '/assets/products/bumbu-nasi-goreng.jpg'),
  ('Kaldu Sapi Bubuk', 'Makanan', 6000, 7500, 20, 'Kebutuhan sehari-hari tersedia di Hesea Mart.', '/assets/products/kaldu-sapi-pack.jpg'),
  ('Kecap Manis Sachet', 'Makanan', 6500, 8000, 30, 'Kebutuhan sehari-hari tersedia di Hesea Mart.', '/assets/products/kecap-manis-sachet.jpg'),
  ('Saus Sambal 335 ml', 'Makanan', 11000, 13000, 15, 'Kebutuhan sehari-hari tersedia di Hesea Mart.', '/assets/products/saus-sambal-335ml.jpg'),
  ('Saus Tiram 135 ml', 'Makanan', 8000, 10000, 12, 'Kebutuhan sehari-hari tersedia di Hesea Mart.', '/assets/products/saus-tiram-135ml.jpg'),
  ('Roti Tawar Kupas', 'Makanan', 13000, 16000, 8, 'Kebutuhan sehari-hari tersedia di Hesea Mart.', '/assets/products/roti-tawar-kupas.jpg'),
  ('Biskuit Kelapa', 'Makanan', 7500, 9000, 24, 'Kebutuhan sehari-hari tersedia di Hesea Mart.', '/assets/products/biskuit-kelapa.jpg'),
  ('Wafer Cokelat', 'Makanan', 8500, 10000, 24, 'Kebutuhan sehari-hari tersedia di Hesea Mart.', '/assets/products/wafer-cokelat.jpg'),
  ('Pilus Gurih', 'Makanan', 1700, 2000, 60, 'Kebutuhan sehari-hari tersedia di Hesea Mart.', '/assets/products/pilus-gurih.jpg'),
  ('Keripik Kentang 68 g', 'Makanan', 9000, 11000, 24, 'Kebutuhan sehari-hari tersedia di Hesea Mart.', '/assets/products/keripik-kentang-68g.jpg'),
  ('Chitato Sapi Panggang', 'Makanan', 9500, 11500, 24, 'Kebutuhan sehari-hari tersedia di Hesea Mart.', '/assets/products/chitato-sapi-panggang.jpg'),
  ('Deterjen Bubuk 800 g', 'Kebutuhan Rumah Tangga', 17000, 20000, 15, 'Kebutuhan sehari-hari tersedia di Hesea Mart.', '/assets/products/deterjen-bubuk-800g.jpg'),
  ('Deterjen Cair 750 ml', 'Kebutuhan Rumah Tangga', 17500, 21000, 12, 'Kebutuhan sehari-hari tersedia di Hesea Mart.', '/assets/products/deterjen-cair-750ml.jpg'),
  ('Pewangi Pakaian 800 ml', 'Kebutuhan Rumah Tangga', 14000, 17000, 12, 'Kebutuhan sehari-hari tersedia di Hesea Mart.', '/assets/products/pewangi-pakaian-800ml.jpg'),
  ('Sabun Cuci Piring 400 ml', 'Kebutuhan Rumah Tangga', 8000, 10000, 20, 'Kebutuhan sehari-hari tersedia di Hesea Mart.', '/assets/products/sabun-cuci-piring-400ml.jpg'),
  ('Sabun Cuci Piring 750 ml', 'Kebutuhan Rumah Tangga', 13000, 16000, 12, 'Kebutuhan sehari-hari tersedia di Hesea Mart.', '/assets/products/sabun-cuci-piring-750ml.jpg'),
  ('Pembersih Lantai 780 ml', 'Kebutuhan Rumah Tangga', 13000, 16000, 10, 'Kebutuhan sehari-hari tersedia di Hesea Mart.', '/assets/products/pembersih-lantai-780ml.jpg'),
  ('Obat Nyamuk Bakar', 'Kebutuhan Rumah Tangga', 6500, 8000, 25, 'Kebutuhan sehari-hari tersedia di Hesea Mart.', '/assets/products/obat-nyamuk.jpg'),
  ('Tisu Wajah 200 lembar', 'Kebutuhan Rumah Tangga', 9000, 11000, 20, 'Kebutuhan sehari-hari tersedia di Hesea Mart.', '/assets/products/tisu-wajah-200.jpg'),
  ('Sabun Mandi 80 g', 'Perlengkapan Lainnya', 3000, 4000, 40, 'Kebutuhan sehari-hari tersedia di Hesea Mart.', '/assets/products/sabun-mandi-80g.jpg'),
  ('Shampo Botol 170 ml', 'Perlengkapan Lainnya', 17000, 20000, 12, 'Kebutuhan sehari-hari tersedia di Hesea Mart.', '/assets/products/shampo-botol-170ml.jpg'),
  ('Shampo Sachet Renteng', 'Perlengkapan Lainnya', 10000, 12000, 30, 'Kebutuhan sehari-hari tersedia di Hesea Mart.', '/assets/products/shampo-sachet-renteng.jpg'),
  ('Pasta Gigi 120 g', 'Perlengkapan Lainnya', 9500, 12000, 20, 'Kebutuhan sehari-hari tersedia di Hesea Mart.', '/assets/products/pasta-gigi-120g.jpg'),
  ('Sikat Gigi Dewasa', 'Perlengkapan Lainnya', 4500, 6000, 20, 'Kebutuhan sehari-hari tersedia di Hesea Mart.', '/assets/products/sikat-gigi-dewasa.jpg'),
  ('Baterai AA isi 2', 'Perlengkapan Lainnya', 8000, 10000, 15, 'Kebutuhan sehari-hari tersedia di Hesea Mart.', '/assets/products/baterai-aa-isi2.jpg'),
  ('Korek Api Gas', 'Perlengkapan Lainnya', 2000, 3000, 40, 'Kebutuhan sehari-hari tersedia di Hesea Mart.', '/assets/products/korek-api-gas.jpg'),
  ('Kacang Atom 150 g', 'Makanan', 8000, 10000, 20, 'Kebutuhan sehari-hari tersedia di Hesea Mart.', '/assets/products/kacang-atom-150g.jpg'),
  ('Kaldu Ayam Bubuk', 'Makanan', 6000, 7500, 20, 'Kebutuhan sehari-hari tersedia di Hesea Mart.', '/assets/products/kaldu-ayam-pack.jpg'),
  ('Kantong Plastik Kresek', 'Perlengkapan Lainnya', 6000, 8000, 20, 'Kebutuhan sehari-hari tersedia di Hesea Mart.', '/assets/products/kantong-plastik-kresek.jpg'),
  ('Kecap Manis 520 ml', 'Makanan', 17000, 20000, 10, 'Kebutuhan sehari-hari tersedia di Hesea Mart.', '/assets/products/kecap-manis-520ml.jpg'),
  ('Spons Cuci Piring', 'Kebutuhan Rumah Tangga', 2500, 4000, 25, 'Kebutuhan sehari-hari tersedia di Hesea Mart.', '/assets/products/spons-cuci-piring.jpg'),
  ('Gas LPG 3 kg', 'Gas dan Air Galon', 20000, 22000, 10, 'Kebutuhan sehari-hari tersedia di Hesea Mart.', NULL),
  ('Air Galon Isi Ulang 19 Liter', 'Gas dan Air Galon', 5500, 7000, 15, 'Kebutuhan sehari-hari tersedia di Hesea Mart.', NULL),
  ('Buku Tulis 38 Lembar', 'Perlengkapan Lainnya', 3500, 5000, 30, 'Kebutuhan sehari-hari tersedia di Hesea Mart.', NULL),
  ('Pulpen Hitam', 'Perlengkapan Lainnya', 1500, 2500, 50, 'Kebutuhan sehari-hari tersedia di Hesea Mart.', NULL),
  ('Rokok Filter 12 Batang', 'Perlengkapan Lainnya', 25000, 27000, 30, 'Kebutuhan sehari-hari tersedia di Hesea Mart.', NULL);