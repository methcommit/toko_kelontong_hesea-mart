import { useEffect, useState } from "react";
import { StorageService } from "../../../services/storageService";
import { formatRupiah, formatTanggal, hariIniISO } from "../../../utils/formatters";
import { useToast } from "../../../context/ToastContext";

export default function SalesModule({ products, sales, onRefresh }) {
  const { showToast } = useToast();
  const [tanggal, setTanggal] = useState(hariIniISO);
  const [metode, setMetode] = useState("Tunai");
  const [selectedProdId, setSelectedProdId] = useState("");
  const [qty, setQty] = useState(1);
  const [draftItems, setDraftItems] = useState([]);

  useEffect(() => {
    if (!selectedProdId && products.length > 0) {
      const available = products.find((p) => p.stok > 0) || products[0];
      setSelectedProdId(String(available.id));
    }
  }, [products, selectedProdId]);

  const handleAddItem = () => {
    const product = products.find((p) => String(p.id) === String(selectedProdId));
    if (!product) return;
    if (product.stok <= 0) {
      showToast("Stok produk ini habis, tidak dapat dijual.", true);
      return;
    }

    const amount = Math.max(1, Number(qty) || 1);
    const existing = draftItems.find((i) => String(i.productId) === String(product.id));
    const nextQty = (existing ? existing.qty : 0) + amount;

    if (nextQty > product.stok) {
      showToast(`Stok ${product.nama} hanya tersisa ${product.stok}.`, true);
      return;
    }

    if (existing) {
      setDraftItems((prev) =>
        prev.map((i) =>
          String(i.productId) === String(product.id) ? { ...i, qty: nextQty } : i
        )
      );
    } else {
      setDraftItems((prev) => [
        ...prev,
        {
          productId: product.id,
          nama: product.nama,
          qty: amount,
          hargaJual: Number(product.hargaJual) || 0,
        },
      ]);
    }
  };

  const handleRemoveDraftItem = (idx) => {
    setDraftItems((prev) => prev.filter((_, i) => i !== idx));
  };

  const draftTotal = draftItems.reduce(
    (sum, item) => sum + (Number(item.hargaJual) || 0) * Number(item.qty),
    0
  );

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (draftItems.length === 0) {
      showToast("Tambahkan minimal 1 barang ke daftar transaksi.", true);
      return;
    }

    const res = await StorageService.recordSale({
      tanggal: tanggal || hariIniISO(),
      metode,
      items: draftItems,
    });

    if (!res.ok) {
      showToast(res.message, true);
      return;
    }

    const saleId = res.sale?.id || "baru";
    setDraftItems([]);
    showToast(`Transaksi ${saleId} berhasil dicatat! Stok otomatis berkurang.`);
    await onRefresh();
  };

  return (
    <section className="admin-section active">
      <div className="card-box">
        <div className="card-box-header">
          <h3>Catat Transaksi Penjualan Kasir</h3>
        </div>
        <form onSubmit={handleSubmit}>
          <div className="form-row">
            <div className="form-group">
              <label htmlFor="sale-date">Tanggal Transaksi</label>
              <input
                type="date"
                id="sale-date"
                className="form-control"
                required
                value={tanggal}
                onChange={(e) => setTanggal(e.target.value)}
              />
            </div>
            <div className="form-group">
              <label htmlFor="sale-payment-method">Metode Pembayaran</label>
              <select
                id="sale-payment-method"
                className="form-control"
                value={metode}
                onChange={(e) => setMetode(e.target.value)}
              >
                <option value="Tunai">Tunai</option>
                <option value="QRIS">QRIS</option>
              </select>
            </div>
          </div>

          <div
            style={{
              display: "grid",
              gridTemplateColumns: "2fr 1fr auto",
              gap: "10px",
              alignItems: "end",
              marginBottom: "16px",
            }}
          >
            <div className="form-group" style={{ marginBottom: 0 }}>
              <label htmlFor="sale-product-select">Pilih Produk Terjual</label>
              <select
                id="sale-product-select"
                className="form-control"
                value={selectedProdId}
                onChange={(e) => setSelectedProdId(e.target.value)}
              >
                {products.map((p) => (
                  <option key={p.id} value={p.id} disabled={p.stok <= 0}>
                    {p.nama} - {formatRupiah(p.hargaJual)} (Stok: {p.stok})
                  </option>
                ))}
              </select>
            </div>
            <div className="form-group" style={{ marginBottom: 0 }}>
              <label htmlFor="sale-item-qty">Jumlah</label>
              <input
                type="number"
                id="sale-item-qty"
                className="form-control"
                min={1}
                value={qty}
                onChange={(e) => setQty(e.target.value)}
              />
            </div>
            <button
              type="button"
              className="btn btn-secondary"
              onClick={handleAddItem}
            >
              + Tambah Item
            </button>
          </div>

          <div className="table-responsive" style={{ marginBottom: "14px" }}>
            <table className="data-table">
              <thead>
                <tr>
                  <th>Produk</th>
                  <th>Harga Satuan</th>
                  <th>Qty</th>
                  <th>Subtotal</th>
                  <th>Aksi</th>
                </tr>
              </thead>
              <tbody>
                {draftItems.length === 0 ? (
                  <tr>
                    <td colSpan={5} style={{ textAlign: "center", color: "var(--text-muted)" }}>
                      Belum ada barang dipilih untuk transaksi ini.
                    </td>
                  </tr>
                ) : (
                  draftItems.map((item, idx) => (
                    <tr key={item.productId}>
                      <td>{item.nama}</td>
                      <td>{formatRupiah(item.hargaJual)}</td>
                      <td>{item.qty}</td>
                      <td>
                        <strong>{formatRupiah(item.hargaJual * item.qty)}</strong>
                      </td>
                      <td>
                        <button
                          type="button"
                          className="btn btn-danger btn-sm"
                          onClick={() => handleRemoveDraftItem(idx)}
                        >
                          Hapus
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              flexWrap: "wrap",
              gap: "12px",
            }}
          >
            <div style={{ fontSize: "1.15rem" }}>
              Total Transaksi:{" "}
              <strong style={{ color: "var(--green-900)" }}>
                {formatRupiah(draftTotal)}
              </strong>
            </div>
            <button type="submit" className="btn btn-primary">
              Simpan Transaksi Penjualan
            </button>
          </div>
        </form>
      </div>

      <div className="card-box">
        <div className="card-box-header">
          <h3>Riwayat Transaksi Penjualan</h3>
        </div>
        <div className="table-responsive">
          <table className="data-table">
            <thead>
              <tr>
                <th>No. Transaksi</th>
                <th>Tanggal</th>
                <th>Daftar Produk</th>
                <th>Metode</th>
                <th>Total Harga</th>
              </tr>
            </thead>
            <tbody>
              {sales.length === 0 ? (
                <tr>
                  <td colSpan={5} style={{ textAlign: "center" }}>
                    Belum ada riwayat transaksi penjualan.
                  </td>
                </tr>
              ) : (
                sales.map((s) => {
                  const items = Array.isArray(s.items) ? s.items : [];
                  return (
                    <tr key={s.id}>
                      <td>
                        <strong>{s.id}</strong>
                      </td>
                      <td>{formatTanggal(s.tanggal)}</td>
                      <td>{items.map((i) => `${i.nama} (${i.qty}x)`).join(", ")}</td>
                      <td>
                        <span className="badge badge-info">{s.metode}</span>
                      </td>
                      <td>
                        <strong style={{ color: "var(--green-900)" }}>
                          {formatRupiah(s.total)}
                        </strong>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  );
}
