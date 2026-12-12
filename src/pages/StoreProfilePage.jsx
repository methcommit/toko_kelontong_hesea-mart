import CustomerNavbar from "../components/CustomerNavbar";
import CustomerFooter from "../components/CustomerFooter";

export default function StoreProfilePage() {
  return (
    <>
      <CustomerNavbar />
      <section className="page-banner">
        <div className="container">
          <h1>Profil &amp; Informasi Hesea Mart</h1>
          <p>
            Mengenal lebih dekat toko kelontong kebutuhan sehari-hari di kawasan Padang Bulan,
            Medan.
          </p>
        </div>
      </section>

      <main className="section">
        <div className="container">
          <div className="panel-card" style={{ marginBottom: "24px" }}>
            <h2>Tentang Hesea Mart</h2>
            <p style={{ color: "var(--text-muted)", marginBottom: "12px" }}>
              <strong>Hesea Mart</strong> adalah usaha mikro (UMKM) perdagangan eceran kebutuhan
              sehari-hari yang telah beroperasi sekitar 10 tahun dan dikelola langsung oleh Bapak
              Hotma Hutapea bersama keluarga. Kami melayani ibu rumah tangga di sekitar perumahan
              serta mahasiswa kos di Padang Bulan, Medan Baru.
            </p>
            <p style={{ color: "var(--text-muted)" }}>
              Melalui website katalog ini, pelanggan dapat melihat daftar produk seperti beras,
              minyak goreng, telur, gula, mi instan, gas LPG 3 kg, air galon, makanan ringan,
              hingga alat tulis beserta status ketersediaannya secara mudah sebelum berkunjung ke
              toko.
            </p>
          </div>

          <div className="info-grid">
            <div className="info-box">
              <h3>Alamat Lengkap Toko</h3>
              <p style={{ color: "var(--text-muted)" }}>
                Komp. Griya Kampus, Gg. Susuk II Blok A7,
                <br />
                Kel. Padang Bulan, Kec. Medan Baru,
                <br />
                Kota Medan, Sumatera Utara 20155
              </p>
            </div>

            <div className="info-box">
              <h3>Jam Operasional</h3>
              <p style={{ color: "var(--text-muted)" }}>
                <strong>Buka Setiap Hari</strong>
                <br />
                Pukul 08.00 – 23.00 WIB
              </p>
            </div>

            <div className="info-box">
              <h3>Kontak WhatsApp Toko</h3>
              <p style={{ color: "var(--text-muted)", marginBottom: "12px" }}>
                Nomor WhatsApp: <strong>0812-0000-0000</strong>
                <br />
                <small>
                  <em>(Nomor placeholder &mdash; dapat diganti pada konfigurasi toko)</em>
                </small>
              </p>
              <a
                href="https://wa.me/6281200000000?text=Halo%20Hesea%20Mart,%20saya%20ingin%20bertanya%20ketersediaan%20barang."
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn-primary btn-sm"
              >
                Hubungi via WhatsApp
              </a>
            </div>

            <div className="info-box">
              <h3>Metode Pembayaran</h3>
              <ul style={{ paddingLeft: "18px", color: "var(--text-muted)" }}>
                <li>
                  <strong>Tunai (Cash)</strong> langsung di kasir toko.
                </li>
                <li>
                  <strong>QRIS Hesea Mart</strong> saat pengambilan pesanan di toko.
                </li>
              </ul>
            </div>

            <div
              className="info-box"
              style={{
                gridColumn: "1 / -1",
                backgroundColor: "var(--green-50)",
                borderColor: "var(--border-strong)",
              }}
            >
              <h3>Ketentuan Pengambilan Pesanan (Self-Pickup)</h3>
              <p style={{ color: "var(--green-900)" }}>
                Seluruh pemesanan melalui website Hesea Mart menggunakan sistem{" "}
                <strong>ambil langsung di toko (Self-Pickup)</strong>. Hesea Mart{" "}
                <strong>tidak menyediakan layanan pesan antar</strong>. Untuk pembelian isi ulang{" "}
                <strong>Gas LPG 3 kg</strong> maupun <strong>Air Galon 19 Liter</strong>, pelanggan
                wajib membawa tabung/galon kosong saat pengambilan di toko.
              </p>
            </div>
          </div>
        </div>
      </main>
      <CustomerFooter />
    </>
  );
}
