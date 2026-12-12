import { useState } from "react";
import { STORE_CONFIG } from "../../../data/storeConfig";
import { formatRupiah } from "../../../utils/formatters";

export default function ReportsModule({ products, sales, damagedItems }) {
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [appliedStart, setAppliedStart] = useState("");
  const [appliedEnd, setAppliedEnd] = useState("");

  const filteredSales = sales.filter((s) => {
    const tgl = s.tanggal || "";
    if (appliedStart && tgl < appliedStart) return false;
    if (appliedEnd && tgl > appliedEnd) return false;
    return true;
  });

  const filteredDamaged = damagedItems.filter((d) => {
    const tgl = d.tanggal || "";
    if (appliedStart && tgl < appliedStart) return false;
    if (appliedEnd && tgl > appliedEnd) return false;
    return true;
  });

  const totalOmzet = filteredSales.reduce((sum, s) => sum + (Number(s.total) || 0), 0);
  const totalModal = filteredSales.reduce(
    (sum, s) => sum + (Number(s.totalModal) || 0),
    0
  );
  const totalRugiRusak = filteredDamaged.reduce(
    (sum, d) => sum + (Number(d.estimasiKerugian) || 0),
    0
  );
  const estimasiLabaBersih = totalOmzet - totalModal - totalRugiRusak;

  const monthlyMap = {};
  filteredSales.forEach((s) => {
    const ym = String(s.tanggal || "").slice(0, 7) || "Lainnya";
    const total = Number(s.total) || 0;
    const modal = Number(s.totalModal) || 0;
    if (!monthlyMap[ym]) monthlyMap[ym] = { omzet: 0, transaksi: 0, laba: 0 };
    monthlyMap[ym].omzet += total;
    monthlyMap[ym].transaksi += 1;
    monthlyMap[ym].laba += total - modal;
  });
  const months = Object.keys(monthlyMap).sort().reverse();

  const productCountMap = {};
  filteredSales.forEach((s) => {
    const items = Array.isArray(s.items) ? s.items : [];
    items.forEach((item) => {
      const nama = item.nama || "Produk";
      const qty = Number(item.qty) || 0;
      const hargaJual = Number(item.hargaJual) || 0;
      if (!productCountMap[nama]) productCountMap[nama] = { qty: 0, revenue: 0 };
      productCountMap[nama].qty += qty;
      productCountMap[nama].revenue += qty * hargaJual;
    });
  });
  const bestSellers = Object.entries(productCountMap)
    .sort((a, b) => b[1].qty - a[1].qty)
    .slice(0, 5);

  const kritisProducts = products.filter(
    (p) => (Number(p.stok) || 0) <= STORE_CONFIG.batasStokMenipis
  );

  return (
    <section className="admin-section active">
      <div className="card-box">
        <div className="card-box-header">
          <h3>Filter Periode Laporan</h3>
        </div>
        <div
          style={{
            display: "flex",
            flexWrap: "wrap",
            gap: "12px",
            alignItems: "end",
          }}
        >
          <div className="form-group" style={{ marginBottom: 0 }}>
            <label htmlFor="report-start-date">Dari Tanggal</label>
            <input
              type="date"
              id="report-start-date"
              className="form-control"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
            />
          </div>
          <div className="form-group" style={{ marginBottom: 0 }}>
            <label htmlFor="report-end-date">Sampai Tanggal</label>
            <input
              type="date"
              id="report-end-date"
              className="form-control"
              value={endDate}
              onChange={(e) => setEndDate(e.target.value)}
            />
          </div>
          <button
            type="button"
            className="btn btn-primary"
            onClick={() => {
              setAppliedStart(startDate);
              setAppliedEnd(endDate);
            }}
          >
            Terapkan Filter
          </button>
          <button
            type="button"
            className="btn btn-secondary"
            onClick={() => {
              setStartDate("");
              setEndDate("");
              setAppliedStart("");
              setAppliedEnd("");
            }}
          >
            Semua Periode
          </button>
        </div>
      </div>

      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-label">Total Pendapatan Penjualan</div>
          <div className="stat-value">{formatRupiah(totalOmzet)}</div>
          <div className="stat-sub">{filteredSales.length} transaksi pada periode ini</div>
        </div>
        <div className="stat-card stat-danger">
          <div className="stat-label">Kerugian Barang Rusak/Kedaluwarsa</div>
          <div className="stat-value">{formatRupiah(totalRugiRusak)}</div>
          <div className="stat-sub">{filteredDamaged.length} catatan barang dibuang</div>
        </div>
        <div className="stat-card">
          <div className="stat-label">Estimasi Keuntungan Bersih</div>
          <div className="stat-value" style={{ color: "var(--green-800)" }}>
            {formatRupiah(estimasiLabaBersih)}
          </div>
          <div className="stat-sub">Omzet - Modal HPP - Kerugian Rusak</div>
        </div>
      </div>

      <div className="card-box">
        <div className="card-box-header">
          <h3>Rekap Penjualan Bulanan &amp; Estimasi Keuntungan</h3>
        </div>
        <div className="table-responsive">
          <table className="data-table">
            <thead>
              <tr>
                <th>Bulan (YYYY-MM)</th>
                <th>Jumlah Transaksi</th>
                <th>Total Omzet Penjualan</th>
                <th>Estimasi Laba Kotor</th>
              </tr>
            </thead>
            <tbody>
              {months.length === 0 ? (
                <tr>
                  <td colSpan={4} style={{ textAlign: "center" }}>
                    Tidak ada data pada rentang tanggal ini.
                  </td>
                </tr>
              ) : (
                months.map((m) => (
                  <tr key={m}>
                    <td>
                      <strong>{m}</strong>
                    </td>
                    <td>{monthlyMap[m].transaksi} transaksi</td>
                    <td>{formatRupiah(monthlyMap[m].omzet)}</td>
                    <td>
                      <strong style={{ color: "var(--green-800)" }}>
                        {formatRupiah(monthlyMap[m].laba)}
                      </strong>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      <div className="admin-grid-2">
        <div className="card-box">
          <div className="card-box-header">
            <h3>5 Produk Terlaris</h3>
          </div>
          <div className="table-responsive">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Nama Produk</th>
                  <th>Terjual</th>
                  <th>Total Pendapatan</th>
                </tr>
              </thead>
              <tbody>
                {bestSellers.length === 0 ? (
                  <tr>
                    <td colSpan={3} style={{ textAlign: "center" }}>
                      Belum ada data penjualan produk.
                    </td>
                  </tr>
                ) : (
                  bestSellers.map(([nama, stat]) => (
                    <tr key={nama}>
                      <td>
                        <strong>{nama}</strong>
                      </td>
                      <td>{stat.qty} unit terjual</td>
                      <td>{formatRupiah(stat.revenue)}</td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>

        <div className="card-box">
          <div className="card-box-header">
            <h3>Produk dengan Stok Kritis</h3>
          </div>
          <div className="table-responsive">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Nama Produk</th>
                  <th>Kategori</th>
                  <th>Status Stok</th>
                </tr>
              </thead>
              <tbody>
                {kritisProducts.length === 0 ? (
                  <tr>
                    <td colSpan={3} style={{ textAlign: "center" }}>
                      Semua stok dalam kondisi aman.
                    </td>
                  </tr>
                ) : (
                  kritisProducts.map((p) => {
                    const stok = Number(p.stok) || 0;
                    return (
                      <tr key={p.id}>
                        <td>
                          <strong>{p.nama}</strong>
                        </td>
                        <td>{p.kategori}</td>
                        <td>
                          <span
                            className={`badge ${stok === 0 ? "badge-danger" : "badge-warning"}`}
                          >
                            {stok === 0 ? "Habis (0)" : `Menipis (${stok})`}
                          </span>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </section>
  );
}
