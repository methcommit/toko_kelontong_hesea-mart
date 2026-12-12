import { useState } from "react";
import { StorageService } from "../../../services/storageService";
import { formatRupiah, formatTanggal, hariIniISO } from "../../../utils/formatters";
import { useToast } from "../../../context/ToastContext";

export default function DebtsModule({ debts, onRefresh }) {
  const { showToast } = useToast();
  const [namaPelanggan, setNamaPelanggan] = useState("");
  const [kontak, setKontak] = useState("");
  const [totalUtang, setTotalUtang] = useState("");
  const [tanggal, setTanggal] = useState(hariIniISO);
  const [keterangan, setKeterangan] = useState("");

  const [payingDebt, setPayingDebt] = useState(null);
  const [payAmount, setPayAmount] = useState(0);
  const [payNote, setPayNote] = useState("");

  const handleAddDebt = async (e) => {
    e.preventDefault();
    await StorageService.addDebt({
      namaPelanggan,
      kontak,
      keterangan,
      totalUtang: Number(totalUtang),
      tanggal: tanggal || hariIniISO(),
    });
    showToast(`Catatan utang atas nama ${namaPelanggan} berhasil disimpan.`);
    setNamaPelanggan("");
    setKontak("");
    setTotalUtang("");
    setKeterangan("");
    setTanggal(hariIniISO());
    await onRefresh();
  };

  const openPayModal = (d) => {
    const sisa = Math.max(0, (Number(d.totalUtang) || 0) - (Number(d.sudahDibayar) || 0));
    setPayingDebt({ ...d, sisa });
    setPayAmount(sisa);
    setPayNote("");
  };

  const handlePaySubmit = async (e) => {
    e.preventDefault();
    if (!payingDebt) return;
    const nominal = Number(payAmount);
    const res = await StorageService.payDebt(payingDebt.id, nominal, payNote);
    if (!res.ok) {
      showToast(res.message, true);
      return;
    }
    setPayingDebt(null);
    showToast(`Pembayaran utang sebesar ${formatRupiah(nominal)} berhasil dicatat.`);
    await onRefresh();
  };

  return (
    <section className="admin-section active">
      <div className="card-box">
        <div className="card-box-header">
          <h3>Tambah Catatan Utang Pelanggan</h3>
        </div>
        <form onSubmit={handleAddDebt}>
          <div className="form-row">
            <div className="form-group">
              <label htmlFor="debt-customer-name">Nama Pelanggan *</label>
              <input
                type="text"
                id="debt-customer-name"
                className="form-control"
                placeholder="Contoh: Ibu Ani (Blok B2)"
                required
                value={namaPelanggan}
                onChange={(e) => setNamaPelanggan(e.target.value)}
              />
            </div>
            <div className="form-group">
              <label htmlFor="debt-customer-phone">Nomor HP / Keterangan Alamat</label>
              <input
                type="text"
                id="debt-customer-phone"
                className="form-control"
                placeholder="Contoh: 0812-xxxx-xxxx"
                value={kontak}
                onChange={(e) => setKontak(e.target.value)}
              />
            </div>
          </div>
          <div className="form-row">
            <div className="form-group">
              <label htmlFor="debt-amount">Nominal Utang (Rp) *</label>
              <input
                type="number"
                id="debt-amount"
                className="form-control"
                min={500}
                placeholder="Contoh: 50000"
                required
                value={totalUtang}
                onChange={(e) => setTotalUtang(e.target.value)}
              />
            </div>
            <div className="form-group">
              <label htmlFor="debt-date">Tanggal Utang</label>
              <input
                type="date"
                id="debt-date"
                className="form-control"
                required
                value={tanggal}
                onChange={(e) => setTanggal(e.target.value)}
              />
            </div>
          </div>
          <div className="form-group">
            <label htmlFor="debt-description">Rincian Belanja</label>
            <input
              type="text"
              id="debt-description"
              className="form-control"
              placeholder="Contoh: Beras 5 kg & telur 1 papan"
              value={keterangan}
              onChange={(e) => setKeterangan(e.target.value)}
            />
          </div>
          <button type="submit" className="btn btn-primary">
            Simpan Catatan Utang
          </button>
        </form>
      </div>

      <div className="card-box">
        <div className="card-box-header">
          <h3>Daftar Utang &amp; Pelunasan Pelanggan</h3>
        </div>
        <div className="table-responsive">
          <table className="data-table">
            <thead>
              <tr>
                <th>Pelanggan</th>
                <th>Rincian &amp; Tanggal</th>
                <th>Total Utang</th>
                <th>Sudah Dibayar</th>
                <th>Sisa Utang</th>
                <th>Riwayat Bayar</th>
                <th>Aksi</th>
              </tr>
            </thead>
            <tbody>
              {debts.length === 0 ? (
                <tr>
                  <td colSpan={7} style={{ textAlign: "center" }}>
                    Belum ada catatan utang pelanggan.
                  </td>
                </tr>
              ) : (
                debts.map((d) => {
                  const total = Number(d.totalUtang) || 0;
                  const dibayar = Number(d.sudahDibayar) || 0;
                  const sisa = Math.max(0, total - dibayar);
                  const lunas = sisa === 0;
                  const riwayat = Array.isArray(d.riwayatBayar) ? d.riwayatBayar : [];
                  return (
                    <tr key={d.id}>
                      <td>
                        <strong>{d.namaPelanggan}</strong>
                        <br />
                        <small style={{ color: "var(--text-muted)" }}>{d.kontak || "-"}</small>
                      </td>
                      <td>
                        {d.keterangan || "-"}
                        <br />
                        <small style={{ color: "var(--text-light)" }}>
                          Tgl: {formatTanggal(d.tanggal)}
                        </small>
                      </td>
                      <td>{formatRupiah(total)}</td>
                      <td>{formatRupiah(dibayar)}</td>
                      <td>
                        <strong
                          style={{ color: lunas ? "var(--green-800)" : "var(--red-700)" }}
                        >
                          {formatRupiah(sisa)}
                        </strong>
                      </td>
                      <td>
                        {riwayat.length > 0 ? (
                          riwayat.map((r, idx) => (
                            <div key={idx}>
                              {formatTanggal(r.tanggal)}: {formatRupiah(r.nominal)}
                            </div>
                          ))
                        ) : (
                          <small style={{ color: "var(--text-light)" }}>
                            Belum ada pembayaran
                          </small>
                        )}
                      </td>
                      <td>
                        {lunas ? (
                          <span className="badge badge-success">Lunas</span>
                        ) : (
                          <button
                            type="button"
                            className="btn btn-primary btn-sm"
                            onClick={() => openPayModal(d)}
                          >
                            Catat Bayar
                          </button>
                        )}
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {payingDebt && (
        <div
          className="modal-backdrop active"
          onClick={(e) => {
            if (e.target === e.currentTarget) setPayingDebt(null);
          }}
        >
          <div className="modal-box">
            <div className="modal-header">
              <h3>Catat Pembayaran / Pelunasan Utang</h3>
              <button
                type="button"
                className="modal-close"
                onClick={() => setPayingDebt(null)}
              >
                &times;
              </button>
            </div>
            <div className="modal-body">
              <p style={{ marginBottom: "12px" }}>
                Pelanggan:{" "}
                <strong>
                  {payingDebt.namaPelanggan} (Sisa: {formatRupiah(payingDebt.sisa)})
                </strong>
              </p>
              <form onSubmit={handlePaySubmit}>
                <div className="form-group">
                  <label>Nominal Pembayaran (Rp)</label>
                  <input
                    type="number"
                    className="form-control"
                    min={1}
                    max={payingDebt.sisa}
                    required
                    value={payAmount}
                    onChange={(e) => setPayAmount(e.target.value)}
                  />
                </div>
                <div className="form-group">
                  <label>Catatan Pembayaran</label>
                  <input
                    type="text"
                    className="form-control"
                    placeholder="Contoh: Cicilan kedua / Pelunasan tunai"
                    value={payNote}
                    onChange={(e) => setPayNote(e.target.value)}
                  />
                </div>
                <div style={{ display: "flex", justifyContent: "flex-end", gap: "10px" }}>
                  <button
                    type="button"
                    className="btn btn-secondary"
                    onClick={() => setPayingDebt(null)}
                  >
                    Batal
                  </button>
                  <button type="submit" className="btn btn-primary">
                    Simpan Pembayaran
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
