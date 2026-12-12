import { useEffect, useState } from "react";
import { StorageService } from "../../../services/storageService";
import { formatRupiah, formatTanggal, hariIniISO } from "../../../utils/formatters";
import { useToast } from "../../../context/ToastContext";

export default function DamagedModule({ products, damagedItems, onRefresh }) {
  const { showToast } = useToast();
  const [productId, setProductId] = useState("");
  const [jumlah, setJumlah] = useState(1);
  const [tanggal, setTanggal] = useState(hariIniISO);
  const [alasan, setAlasan] = useState("Kedaluwarsa");

  useEffect(() => {
    if (!productId && products.length > 0) {
      setProductId(String(products[0].id));
    }
  }, [products, productId]);

  const selectedProduct = products.find((p) => String(p.id) === String(productId));
  const previewLoss = selectedProduct
    ? (Number(selectedProduct.hargaBeli) || 0) * Math.max(0, Number(jumlah) || 0)
    : 0;
  const totalLoss = damagedItems.reduce(
    (sum, d) => sum + (Number(d.estimasiKerugian) || 0),
    0
  );

  const handleSubmit = async (e) => {
    e.preventDefault();
    const res = await StorageService.recordDamagedItem({
      productId,
      jumlah: Number(jumlah),
      alasan,
      tanggal: tanggal || hariIniISO(),
    });

    if (!res.ok) {
      showToast(res.message, true);
      return;
    }

    setJumlah(1);
    setTanggal(hariIniISO());
    const rugi = Number(res.record?.estimasiKerugian) || 0;
    showToast(
      `Barang rusak dicatat. Stok berkurang ${jumlah} & kerugian ${formatRupiah(rugi)}.`
    );
    await onRefresh();
  };

  return (
    <section className="admin-section active">
      <div className="admin-grid-2">
        <div className="card-box">
          <div className="card-box-header">
            <h3>Catat Barang Rusak atau Kedaluwarsa</h3>
          </div>
          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label htmlFor="damaged-product-select">Pilih Produk</label>
              <select
                id="damaged-product-select"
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
                <label htmlFor="damaged-qty">Jumlah Barang Rusak</label>
                <input
                  type="number"
                  id="damaged-qty"
                  className="form-control"
                  min={1}
                  required
                  value={jumlah}
                  onChange={(e) => setJumlah(e.target.value)}
                />
              </div>
              <div className="form-group">
                <label htmlFor="damaged-date">Tanggal Pencatatan</label>
                <input
                  type="date"
                  id="damaged-date"
                  className="form-control"
                  required
                  value={tanggal}
                  onChange={(e) => setTanggal(e.target.value)}
                />
              </div>
            </div>
            <div className="form-group">
              <label htmlFor="damaged-reason">Alasan Pembuangan / Kerusakan</label>
              <select
                id="damaged-reason"
                className="form-control"
                value={alasan}
                onChange={(e) => setAlasan(e.target.value)}
              >
                <option value="Kedaluwarsa">Kedaluwarsa (Expired)</option>
                <option value="Kemasan Rusak / Bocor">Kemasan Rusak / Bocor</option>
                <option value="Busuk / Tidak Layak Jual">Busuk / Tidak Layak Jual</option>
                <option value="Lainnya">Lainnya</option>
              </select>
            </div>
            <div className="alert alert-danger" style={{ fontSize: "0.88rem" }}>
              Estimasi Kerugian Modal: <strong>{formatRupiah(previewLoss)}</strong>
            </div>
            <button type="submit" className="btn btn-primary" style={{ width: "100%" }}>
              Simpan Catatan &amp; Kurangi Stok
            </button>
          </form>
        </div>

        <div className="card-box">
          <div className="card-box-header">
            <h3>Riwayat Barang Rusak / Kedaluwarsa</h3>
            <span className="badge badge-danger">
              Total Rugi: {formatRupiah(totalLoss)}
            </span>
          </div>
          <div className="table-responsive">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Tanggal</th>
                  <th>Produk</th>
                  <th>Jumlah</th>
                  <th>Alasan</th>
                  <th>Estimasi Kerugian</th>
                </tr>
              </thead>
              <tbody>
                {damagedItems.length === 0 ? (
                  <tr>
                    <td colSpan={5} style={{ textAlign: "center" }}>
                      Belum ada catatan barang rusak/kedaluwarsa.
                    </td>
                  </tr>
                ) : (
                  damagedItems.map((d, idx) => (
                    <tr key={d.id || idx}>
                      <td>{formatTanggal(d.tanggal)}</td>
                      <td>
                        <strong>{d.namaProduk}</strong>
                      </td>
                      <td>{d.jumlah} unit</td>
                      <td>
                        <span className="badge badge-warning">{d.alasan}</span>
                      </td>
                      <td>
                        <strong style={{ color: "var(--red-700)" }}>
                          {formatRupiah(d.estimasiKerugian)}
                        </strong>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </section>
  );
}
