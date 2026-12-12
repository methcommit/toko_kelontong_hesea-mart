import { useEffect, useState } from "react";
import { StorageService } from "../../../services/storageService";
import { STORE_CONFIG } from "../../../data/storeConfig";
import { useToast } from "../../../context/ToastContext";

export default function StockModule({ products, onRefresh }) {
  const { showToast } = useToast();
  const [productId, setProductId] = useState("");
  const [jenis, setJenis] = useState("Masuk");
  const [jumlah, setJumlah] = useState(1);
  const [note, setNote] = useState("");

  useEffect(() => {
    if (!productId && products.length > 0) {
      setProductId(String(products[0].id));
    }
  }, [products, productId]);

  const kritis = products.filter(
    (p) => (Number(p.stok) || 0) <= STORE_CONFIG.batasStokMenipis
  );

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!productId) return;
    const res = await StorageService.adjustStock(productId, jenis, Number(jumlah));
    if (!res.ok) {
      showToast(res.message, true);
      return;
    }
    setJumlah(1);
    setNote("");
    showToast(`Stok ${res.product.nama} diperbarui (Sisa: ${res.product.stok}).`);
    await onRefresh();
  };

  const handleQuickRestock = async (pid, qty) => {
    const res = await StorageService.adjustStock(pid, "Masuk", qty);
    if (res.ok) {
      showToast(`+${qty} stok ditambahkan ke ${res.product.nama}.`);
      await onRefresh();
    }
  };

  return (
    <section className="admin-section active">
      {kritis.length > 0 && (
        <div className="alert alert-warning">
          <strong>Peringatan Stok Kritis ({kritis.length} Produk):</strong>{" "}
          {kritis
            .map(
              (k) =>
                `${k.nama} (${Number(k.stok) === 0 ? "HABIS" : `sisa ${k.stok}`})`
            )
            .join(", ")}
          . Segera lakukan pembelian ulang ke pemasok.
        </div>
      )}

      <div className="card-box">
        <div className="card-box-header">
          <h3>Catat Stok Masuk / Stok Keluar</h3>
        </div>
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label htmlFor="stock-product-select">Pilih Produk</label>
            <select
              id="stock-product-select"
              className="form-control"
              required
              value={productId}
              onChange={(e) => setProductId(e.target.value)}
            >
              {products.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.nama} (Stok: {p.stok})
                </option>
              ))}
            </select>
          </div>
          <div className="form-row">
            <div className="form-group">
              <label htmlFor="stock-adjust-type">Jenis Mutasi Stok</label>
              <select
                id="stock-adjust-type"
                className="form-control"
                value={jenis}
                onChange={(e) => setJenis(e.target.value)}
              >
                <option value="Masuk">Stok Masuk (Pembelian / Restok)</option>
                <option value="Keluar">Stok Keluar (Penyesuaian / Pemakaian)</option>
              </select>
            </div>
            <div className="form-group">
              <label htmlFor="stock-adjust-qty">Jumlah Unit</label>
              <input
                type="number"
                id="stock-adjust-qty"
                className="form-control"
                min={1}
                required
                value={jumlah}
                onChange={(e) => setJumlah(e.target.value)}
              />
            </div>
          </div>
          <div className="form-group">
            <label htmlFor="stock-adjust-note">Keterangan</label>
            <input
              type="text"
              id="stock-adjust-note"
              className="form-control"
              placeholder="Contoh: Restok dari distributor"
              value={note}
              onChange={(e) => setNote(e.target.value)}
            />
          </div>
          <button type="submit" className="btn btn-primary" style={{ width: "100%" }}>
            Simpan Perubahan Stok
          </button>
        </form>
      </div>

      <div className="card-box">
        <div className="card-box-header">
          <h3>Monitoring Stok Seluruh Produk</h3>
        </div>
        <div className="table-responsive">
          <table className="data-table">
            <thead>
              <tr>
                <th>Nama Produk</th>
                <th>Kategori</th>
                <th>Jumlah Stok</th>
                <th>Status Ketersediaan</th>
                <th>Aksi Cepat</th>
              </tr>
            </thead>
            <tbody>
              {products.map((p) => {
                const stok = Number(p.stok) || 0;
                let status = <span className="badge badge-success">Stok Aman</span>;
                if (stok <= 0) status = <span className="badge badge-danger">Stok Habis</span>;
                else if (stok <= STORE_CONFIG.batasStokMenipis) {
                  status = <span className="badge badge-warning">Stok Menipis</span>;
                }
                return (
                  <tr key={p.id}>
                    <td>
                      <strong>{p.nama}</strong>
                    </td>
                    <td>{p.kategori}</td>
                    <td>
                      <strong>{stok} unit</strong>
                    </td>
                    <td>{status}</td>
                    <td>
                      <button
                        type="button"
                        className="btn btn-primary btn-sm"
                        onClick={() => handleQuickRestock(p.id, 5)}
                      >
                        +5 Restok Cepat
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  );
}
