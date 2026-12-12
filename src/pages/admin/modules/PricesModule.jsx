import { useState } from "react";
import { StorageService } from "../../../services/storageService";
import { STORE_CONFIG } from "../../../data/storeConfig";
import { formatRupiah } from "../../../utils/formatters";
import { useToast } from "../../../context/ToastContext";

export default function PricesModule({ products, onRefresh }) {
  const { showToast } = useToast();
  const [editingProduct, setEditingProduct] = useState(null);
  const [hargaBeli, setHargaBeli] = useState(0);
  const [hargaJual, setHargaJual] = useState(0);
  const [catatan, setCatatan] = useState("");

  const openModal = (p) => {
    setEditingProduct(p);
    setHargaBeli(p.hargaBeli);
    setHargaJual(p.hargaJual);
    setCatatan("");
  };

  const handleSave = async (e) => {
    e.preventDefault();
    if (!editingProduct) return;
    await StorageService.updateProduct(editingProduct.id, {
      hargaBeli: Number(hargaBeli),
      hargaJual: Number(hargaJual),
      catatanHarga: catatan.trim() || "Penyesuaian harga jual/beli",
    });
    setEditingProduct(null);
    showToast("Harga produk diperbarui & langsung tampil di katalog pelanggan.");
    await onRefresh();
  };

  return (
    <section className="admin-section active">
      <div className="card-box">
        <div className="card-box-header">
          <div>
            <h3>Analisis Harga Beli, Harga Jual &amp; Margin Keuntungan</h3>
            <p style={{ fontSize: "0.85rem", color: "var(--text-muted)" }}>
              Rumus: <strong>Keuntungan per Produk = Harga Jual - Harga Beli</strong>. Sistem
              memberi peringatan jika margin di bawah 10%.
            </p>
          </div>
        </div>
        <div className="table-responsive">
          <table className="data-table">
            <thead>
              <tr>
                <th>Nama Produk</th>
                <th>Harga Beli (Modal)</th>
                <th>Harga Jual</th>
                <th>Keuntungan / Unit</th>
                <th>Status Margin</th>
                <th>Aksi</th>
              </tr>
            </thead>
            <tbody>
              {products.map((p) => {
                const beli = Number(p.hargaBeli) || 0;
                const jual = Number(p.hargaJual) || 0;
                const untung = jual - beli;
                const marginPersen = beli > 0 ? ((untung / beli) * 100).toFixed(1) : "0.0";

                let statusBadge = (
                  <span className="badge badge-success">Margin Sehat ({marginPersen}%)</span>
                );
                if (untung <= 0) {
                  statusBadge = (
                    <span className="badge badge-danger">Rugi / Impas ({marginPersen}%)</span>
                  );
                } else if (Number(marginPersen) < STORE_CONFIG.batasMarginTipisPersen) {
                  statusBadge = (
                    <span className="badge badge-warning">Margin Tipis ({marginPersen}%)</span>
                  );
                }

                return (
                  <tr key={p.id}>
                    <td>
                      <strong>{p.nama}</strong>
                    </td>
                    <td>{formatRupiah(beli)}</td>
                    <td>
                      <strong>{formatRupiah(jual)}</strong>
                    </td>
                    <td
                      style={{
                        color: untung >= 0 ? "var(--green-800)" : "var(--red-700)",
                        fontWeight: 700,
                      }}
                    >
                      {formatRupiah(untung)}
                    </td>
                    <td>{statusBadge}</td>
                    <td>
                      <button
                        type="button"
                        className="btn btn-outline btn-sm"
                        onClick={() => openModal(p)}
                      >
                        Ubah Harga
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {editingProduct && (
        <div
          className="modal-backdrop active"
          onClick={(e) => {
            if (e.target === e.currentTarget) setEditingProduct(null);
          }}
        >
          <div className="modal-box">
            <div className="modal-header">
              <h3>Perbarui Harga Produk</h3>
              <button
                type="button"
                className="modal-close"
                onClick={() => setEditingProduct(null)}
              >
                &times;
              </button>
            </div>
            <div className="modal-body">
              <p style={{ marginBottom: "12px" }}>
                Produk: <strong>{editingProduct.nama}</strong>
              </p>
              <form onSubmit={handleSave}>
                <div className="form-row">
                  <div className="form-group">
                    <label>Harga Beli Baru (Rp)</label>
                    <input
                      type="number"
                      className="form-control"
                      min={0}
                      required
                      value={hargaBeli}
                      onChange={(e) => setHargaBeli(e.target.value)}
                    />
                  </div>
                  <div className="form-group">
                    <label>Harga Jual Baru (Rp)</label>
                    <input
                      type="number"
                      className="form-control"
                      min={0}
                      required
                      value={hargaJual}
                      onChange={(e) => setHargaJual(e.target.value)}
                    />
                  </div>
                </div>
                <div className="form-group">
                  <label>Catatan Perubahan Harga</label>
                  <input
                    type="text"
                    className="form-control"
                    placeholder="Contoh: Kenaikan harga dari agen"
                    value={catatan}
                    onChange={(e) => setCatatan(e.target.value)}
                  />
                </div>
                <div style={{ display: "flex", justifyContent: "flex-end", gap: "10px" }}>
                  <button
                    type="button"
                    className="btn btn-secondary"
                    onClick={() => setEditingProduct(null)}
                  >
                    Batal
                  </button>
                  <button type="submit" className="btn btn-primary">
                    Simpan Harga Baru
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
