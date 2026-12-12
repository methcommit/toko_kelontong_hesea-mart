import { useEffect, useState } from "react";
import { formatRupiah, normalizeProductData } from "../utils/formatters";
import { STORE_CONFIG } from "../data/storeConfig";
import ProductImage from "./ProductImage";

export default function ProductDetailModal({ product, onClose, onAddToCart }) {
  const [qty, setQty] = useState(1);

  useEffect(() => {
    setQty(1);
  }, [product]);

  if (!product) return null;
  const p = normalizeProductData(product);
  const habis = p.stok <= 0;

  let stockBadge = <span className="badge badge-success">Tersedia ({p.stok})</span>;
  if (habis) {
    stockBadge = <span className="badge badge-danger">Stok Habis</span>;
  } else if (p.stok <= STORE_CONFIG.batasStokMenipis) {
    stockBadge = <span className="badge badge-warning">Stok Menipis ({p.stok})</span>;
  }

  return (
    <div
      id="product-detail-modal"
      className="modal-backdrop active"
      role="dialog"
      aria-modal="true"
      aria-labelledby="detail-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="modal-box">
        <div className="modal-header">
          <h3 id="detail-modal-title">Detail Produk</h3>
          <button
            type="button"
            className="modal-close"
            onClick={onClose}
            aria-label="Tutup"
          >
            &times;
          </button>
        </div>
        <div className="modal-body">
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "1fr 1.2fr",
              gap: "18px",
              alignItems: "start",
            }}
          >
            <div
              style={{
                background: "#ffffff",
                border: "1px solid var(--border-color)",
                borderRadius: "12px",
                padding: "14px",
                textAlign: "center",
              }}
            >
              <ProductImage
                product={p}
                style={{ width: "100%", maxHeight: "190px" }}
              />
            </div>
            <div>
              <div
                style={{
                  marginBottom: "8px",
                  display: "flex",
                  gap: "8px",
                  flexWrap: "wrap",
                  alignItems: "center",
                }}
              >
                <span className="product-category">{p.kategori}</span>
                {stockBadge}
              </div>
              <h2
                style={{
                  fontSize: "1.25rem",
                  color: "var(--text-main)",
                  marginBottom: "6px",
                }}
              >
                {p.nama}
              </h2>
              <div
                style={{
                  fontSize: "1.4rem",
                  fontWeight: 800,
                  color: "var(--green-900)",
                  marginBottom: "10px",
                }}
              >
                {formatRupiah(p.hargaJual)}
              </div>
              <p
                style={{
                  fontSize: "0.92rem",
                  color: "var(--text-muted)",
                  marginBottom: "14px",
                }}
              >
                {p.deskripsi}
              </p>
              <div
                className="alert alert-info"
                style={{ fontSize: "0.82rem", padding: "9px 12px" }}
              >
                <strong>Info Pengambilan:</strong> Pesanan diambil langsung di Hesea
                Mart (08.00–23.00 WIB).
              </div>
              {habis ? (
                <button
                  type="button"
                  className="btn btn-danger"
                  style={{ width: "100%" }}
                  disabled
                >
                  Stok Habis - Tidak Dapat Dipesan
                </button>
              ) : (
                <div
                  style={{
                    display: "flex",
                    gap: "10px",
                    alignItems: "center",
                    marginTop: "12px",
                  }}
                >
                  <input
                    type="number"
                    className="form-control"
                    value={qty}
                    min={1}
                    max={p.stok}
                    onChange={(e) =>
                      setQty(
                        Math.min(p.stok, Math.max(1, Number(e.target.value) || 1))
                      )
                    }
                    style={{ width: "90px" }}
                  />
                  <button
                    type="button"
                    className="btn btn-primary"
                    style={{ flex: 1 }}
                    onClick={() => {
                      onAddToCart(p, qty);
                      onClose();
                    }}
                  >
                    + Tambah ke Daftar Pesanan
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
