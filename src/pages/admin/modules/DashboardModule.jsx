import { STORE_CONFIG } from "../../../data/storeConfig";
import { formatRupiah, formatTanggal } from "../../../utils/formatters";

export default function DashboardModule({ products, sales, debts, orders }) {
  const totalProduk = products.length;
  const totalUnitStok = products.reduce((sum, p) => sum + (Number(p.stok) || 0), 0);
  const stokMenipisCount = products.filter(
    (p) =>
      (Number(p.stok) || 0) > 0 &&
      (Number(p.stok) || 0) <= STORE_CONFIG.batasStokMenipis
  ).length;
  const stokHabisCount = products.filter((p) => (Number(p.stok) || 0) <= 0).length;

  const jumlahTransaksi = sales.length;
  const totalPenjualan = sales.reduce((sum, s) => sum + (Number(s.total) || 0), 0);

  const totalUtangAktif = debts.reduce(
    (sum, d) =>
      sum + Math.max(0, (Number(d.totalUtang) || 0) - (Number(d.sudahDibayar) || 0)),
    0
  );

  const pesananBelumSelesai = orders.filter((o) => o.status !== "Selesai").length;

  const grouped = {};
  sales.forEach((s) => {
    if (!s.tanggal) return;
    grouped[s.tanggal] = (grouped[s.tanggal] || 0) + (Number(s.total) || 0);
  });
  const dates = Object.keys(grouped).sort().slice(-6);
  const maxVal = Math.max(...dates.map((d) => grouped[d]), 1);

  const activities = [];
  orders.slice(0, 3).forEach((o) => {
    activities.push({
      waktu: formatTanggal(o.tanggal),
      jenis: "Pesanan Online",
      keterangan: `${o.id} oleh ${o.namaPelanggan} (${formatRupiah(o.total)})`,
      status: o.status,
    });
  });
  sales.slice(0, 3).forEach((s) => {
    const itemsCount = Array.isArray(s.items) ? s.items.length : 0;
    activities.push({
      waktu: formatTanggal(s.tanggal),
      jenis: "Penjualan Kasir",
      keterangan: `${s.id} (${itemsCount} item) - ${formatRupiah(s.total)}`,
      status: s.metode,
    });
  });

  return (
    <section className="admin-section active">
      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-label">Jumlah Jenis Produk</div>
          <div className="stat-value">{totalProduk} Produk</div>
          <div className="stat-sub">Terdaftar di katalog toko</div>
        </div>
        <div className="stat-card">
          <div className="stat-label">Total Stok Tersedia</div>
          <div className="stat-value">{totalUnitStok} Unit</div>
          <div className="stat-sub">{stokHabisCount} produk stok habis</div>
        </div>
        <div className="stat-card stat-warning">
          <div className="stat-label">Produk Stok Menipis</div>
          <div className="stat-value">{stokMenipisCount} Produk</div>
          <div className="stat-sub">
            Batas peringatan &le; {STORE_CONFIG.batasStokMenipis} unit
          </div>
        </div>
        <div className="stat-card stat-info">
          <div className="stat-label">Pesanan Online Aktif</div>
          <div className="stat-value">{pesananBelumSelesai} Pesanan</div>
          <div className="stat-sub">Perlu diproses / diambil</div>
        </div>
        <div className="stat-card">
          <div className="stat-label">Jumlah Transaksi Kasir</div>
          <div className="stat-value">{jumlahTransaksi} Transaksi</div>
          <div className="stat-sub">Tercatat di sistem</div>
        </div>
        <div className="stat-card">
          <div className="stat-label">Total Penjualan</div>
          <div className="stat-value">{formatRupiah(totalPenjualan)}</div>
          <div className="stat-sub">Akumulasi omzet kasir</div>
        </div>
        <div className="stat-card stat-danger">
          <div className="stat-label">Total Utang Pelanggan</div>
          <div className="stat-value">{formatRupiah(totalUtangAktif)}</div>
          <div className="stat-sub">Sisa piutang belum lunas</div>
        </div>
      </div>

      <div className="admin-grid-2">
        <div className="card-box">
          <div className="card-box-header">
            <h3>Grafik Penjualan Harian</h3>
            <span className="badge badge-success">Data Real-time</span>
          </div>
          {dates.length === 0 ? (
            <p style={{ color: "var(--text-muted)" }}>Belum ada data penjualan.</p>
          ) : (
            <div className="bar-chart">
              {dates.map((tgl) => {
                const val = grouped[tgl];
                const pct = Math.max(8, Math.round((val / maxVal) * 100));
                return (
                  <div className="bar-col" key={tgl}>
                    <span className="bar-val">
                      {formatRupiah(val).replace("Rp ", "")}
                    </span>
                    <div
                      className="bar-fill"
                      style={{ height: `${pct}%` }}
                      title={`${formatTanggal(tgl)}: ${formatRupiah(val)}`}
                    />
                    <span className="bar-label">{formatTanggal(tgl)}</span>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        <div className="card-box">
          <div className="card-box-header">
            <h3>Aktivitas Terbaru Toko</h3>
          </div>
          <div className="table-responsive">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Tanggal</th>
                  <th>Jenis</th>
                  <th>Keterangan</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {activities.slice(0, 7).map((a, idx) => (
                  <tr key={idx}>
                    <td>{a.waktu}</td>
                    <td>
                      <strong>{a.jenis}</strong>
                    </td>
                    <td>{a.keterangan}</td>
                    <td>
                      <span className="badge badge-success">{a.status}</span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </section>
  );
}
