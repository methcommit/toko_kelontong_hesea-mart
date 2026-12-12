import { useState } from "react";
import { Link, NavLink } from "react-router-dom";
import { useCart } from "../context/CartContext";

export default function CustomerNavbar() {
  const [menuOpen, setMenuOpen] = useState(false);
  const { cartCount } = useCart();

  const closeMenu = () => setMenuOpen(false);

  return (
    <header className="navbar">
      <div className="container navbar-inner">
        <Link to="/" className="brand" onClick={closeMenu}>
          <div className="brand-logo">HM</div>
          <div className="brand-text">
            <span className="brand-name">Hesea Mart</span>
            <small>Katalog &amp; Layanan Pelanggan</small>
          </div>
        </Link>

        <button
          type="button"
          id="nav-toggle-btn"
          className="nav-toggle"
          aria-label="Buka Menu"
          onClick={() => setMenuOpen((prev) => !prev)}
        >
          Menu &#9776;
        </button>

        <ul
          id="customer-nav-links"
          className={`nav-links${menuOpen ? " open" : ""}`}
        >
          <li>
            <NavLink to="/" end onClick={closeMenu}>
              Beranda
            </NavLink>
          </li>
          <li>
            <NavLink to="/katalog" onClick={closeMenu}>
              Katalog Produk
            </NavLink>
          </li>
          <li>
            <NavLink to="/keranjang" onClick={closeMenu}>
              Keranjang &amp; Pesan{" "}
              <span className="cart-badge js-cart-count">{cartCount}</span>
            </NavLink>
          </li>
          <li>
            <NavLink to="/pesanan-saya" onClick={closeMenu}>
              Pesanan Saya
            </NavLink>
          </li>
          <li>
            <NavLink to="/cek-kasbon" onClick={closeMenu}>
              Cek Kasbon
            </NavLink>
          </li>
          <li>
            <NavLink to="/profil-toko" onClick={closeMenu}>
              Profil Toko
            </NavLink>
          </li>
        </ul>
      </div>
    </header>
  );
}
