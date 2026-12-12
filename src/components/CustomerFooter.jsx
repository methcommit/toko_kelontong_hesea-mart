import { Link } from "react-router-dom";

export default function CustomerFooter() {
  return (
    <footer className="footer">
      <div className="container">
        <div className="footer-grid">
          <div>
            <h4>Hesea Mart</h4>
            <p>
              Toko kelontong kebutuhan sehari-hari warga perumahan dan mahasiswa kos di
              Padang Bulan, Medan. Belanja praktis, cek ketersediaan barang kapan saja,
              dan ambil langsung di toko.
            </p>
          </div>
          <div>
            <h4>Jam Operasional &amp; Layanan</h4>
            <ul>
              <li>Buka Setiap Hari: 08.00–23.00 WIB</li>
              <li>Pengambilan: Langsung di Toko (Self-Pickup)</li>
              <li>Pembayaran: Tunai &amp; QRIS di Toko</li>
            </ul>
          </div>
          <div>
            <h4>Alamat &amp; Akses</h4>
            <ul>
              <li>
                Komp. Griya Kampus, Gg. Susuk II Blok A7, Padang Bulan, Medan Baru, Kota
                Medan 20155
              </li>
              <li>
                <Link to="/katalog">Lihat Semua Katalog Produk</Link>
              </li>
              <li>
                <Link to="/admin-login">Masuk Portal Pemilik (Admin)</Link>
              </li>
            </ul>
          </div>
        </div>
        <div className="footer-bottom">
          <span>&copy; 2026 Hesea Mart &mdash; Proyek Kelompok 1 Fasilkom-TI USU</span>
          <span>React Web Application</span>
        </div>
      </div>
    </footer>
  );
}
