import { Link } from "react-router-dom";
import CustomerNavbar from "../components/CustomerNavbar";
import CustomerFooter from "../components/CustomerFooter";

export default function NotFoundPage() {
  return (
    <div className="error-page-wrap">
      <CustomerNavbar />
      <main className="error-main">
        <section className="error-card" aria-labelledby="error-heading">
          <svg
            className="error-illustration"
            viewBox="0 0 180 180"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            role="img"
            aria-label="Ilustrasi halaman tidak ditemukan"
          >
            <circle cx="90" cy="90" r="78" fill="#DCFCE7" />
            <rect
              x="44"
              y="76"
              width="92"
              height="58"
              rx="12"
              fill="#FFFFFF"
              stroke="#16A34A"
              strokeWidth="4"
            />
            <path
              d="M62 76L75 48M118 76L105 48"
              stroke="#16A34A"
              strokeWidth="4"
              strokeLinecap="round"
            />
            <line
              x1="66"
              y1="94"
              x2="66"
              y2="116"
              stroke="#86EFAC"
              strokeWidth="4"
              strokeLinecap="round"
            />
            <line
              x1="90"
              y1="94"
              x2="90"
              y2="116"
              stroke="#86EFAC"
              strokeWidth="4"
              strokeLinecap="round"
            />
            <line
              x1="114"
              y1="94"
              x2="114"
              y2="116"
              stroke="#86EFAC"
              strokeWidth="4"
              strokeLinecap="round"
            />
            <circle
              cx="126"
              cy="122"
              r="22"
              fill="#FEF3C7"
              stroke="#D97706"
              strokeWidth="4"
            />
            <line
              x1="142"
              y1="138"
              x2="156"
              y2="152"
              stroke="#D97706"
              strokeWidth="5"
              strokeLinecap="round"
            />
            <text
              x="126"
              y="128"
              textAnchor="middle"
              fontFamily="sans-serif"
              fontSize="18"
              fontWeight="bold"
              fill="#B45309"
            >
              ?
            </text>
          </svg>

          <span className="error-code">ERROR 404</span>
          <h1 id="error-heading" className="error-title">
            Rak atau Halaman Tidak Ditemukan
          </h1>
          <p className="error-desc">
            Maaf, halaman yang kamu tuju tidak tersedia atau alamat tautannya sudah berubah.
            Silakan kembali ke beranda atau telusuri katalog kebutuhan harian Hesea Mart.
          </p>

          <div className="error-actions">
            <Link to="/" className="btn-hm btn-hm-primary">
              Kembali ke Beranda
            </Link>
            <Link to="/katalog" className="btn-hm btn-hm-outline">
              Lihat Katalog Barang
            </Link>
          </div>

          <div className="quick-links">
            Pintasan:
            <Link to="/keranjang">Keranjang Belanja</Link> &bull;
            <Link to="/profil-toko">Lokasi &amp; Jam Buka Toko</Link>
          </div>
        </section>
      </main>
      <CustomerFooter />
    </div>
  );
}
