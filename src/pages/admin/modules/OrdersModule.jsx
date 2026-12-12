import { StorageService } from "../../../services/storageService";
import { formatRupiah, formatWaktuLengkap } from "../../../utils/formatters";
import { useToast } from "../../../context/ToastContext";

export default function OrdersModule({ orders, onRefresh }) {
  const { showToast } = useToast();
  const statuses = ["Baru", "Diproses", "Siap Diambil", "Selesai"];
  const badgeMap = {
    Baru: "badge-info",
    Diproses: "badge-warning",
    "Siap Diambil": "badge-indigo",
    Selesai: "badge-success",
  };

  const handleStatusChange = async (orderId, newStatus) => {
    const res = await StorageService.updateOrderStatus(orderId, newStatus);
    if (!res.ok) {
      showToast(res.message, true);
      await onRefresh();
      return;
    }
    showToast(`Status pesanan ${orderId} diubah menjadi "${newStatus}".`);
    await onRefresh();
  };

  return (
    <section className="admin-section active">
      <div className="card-box">
        <div className="card-box-header">
          <div>
            <h3>Daftar Pesanan Online Pelanggan (Ambil di Toko)</h3>
            <p style={{ fontSize: "0.86rem", color: "var(--text-muted)" }}>
              Ubah status pesanan sesuai tahapan penyiapan barang. Saat pesanan diproses/selesai,
              stok otomatis berkurang.
            </p>
          </div>
        </div>
        <div className="table-responsive">
          <table className="data-table">
            <thead>
              <tr>
                <th>No. Pesanan &amp; Waktu</th>
                <th>Pelanggan &amp; WhatsApp</th>
                <th>Daftar Produk</th>
                <th>Total &amp; Bayar</th>
                <th>Status Saat Ini</th>
                <th>Ubah Status</th>
              </tr>
            </thead>
            <tbody>
              {orders.length === 0 ? (
                <tr>
                  <td colSpan={6} style={{ textAlign: "center" }}>
                    Belum ada pesanan online dari pelanggan.
                  </td>
                </tr>
              ) : (
                orders.map((o) => {
                  const items = Array.isArray(o.items) ? o.items : [];
                  return (
                    <tr key={o.id}>
                      <td>
                        <strong>{o.id}</strong>
                        <br />
                        <small style={{ color: "var(--text-light)" }}>
                          {formatWaktuLengkap(o.tanggal)}
                        </small>
                      </td>
                      <td>
                        <strong>{o.namaPelanggan}</strong>
                        <br />
                        <small style={{ color: "var(--green-800)" }}>WA: {o.noWhatsapp}</small>
                      </td>
                      <td>
                        {items.map((i, idx) => (
                          <div key={idx}>
                            {i.nama} ({i.qty}x)
                          </div>
                        ))}
                      </td>
                      <td>
                        <strong>{formatRupiah(o.total)}</strong>
                        <br />
                        <small style={{ color: "var(--text-muted)" }}>
                          {o.metodePembayaran}
                        </small>
                      </td>
                      <td>
                        <span className={`badge ${badgeMap[o.status] || "badge-info"}`}>
                          {o.status}
                        </span>
                      </td>
                      <td>
                        <select
                          className="form-control"
                          style={{ minWidth: "145px", padding: "6px 10px" }}
                          value={o.status}
                          onChange={(e) => handleStatusChange(o.id, e.target.value)}
                        >
                          {statuses.map((st) => (
                            <option key={st} value={st}>
                              {st}
                            </option>
                          ))}
                        </select>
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
