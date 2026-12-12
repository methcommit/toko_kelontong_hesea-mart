import { useEffect, useState } from "react";
import { StorageService } from "../services/storageService";
import { STORE_CONFIG } from "../data/storeConfig";
import { formatRupiah, formatTanggal } from "../utils/formatters";
import { useToast } from "../context/ToastContext";
import CustomerNavbar from "../components/CustomerNavbar";
import CustomerFooter from "../components/CustomerFooter";

function normalizeDebt(item, idx) {
  const id = item.id ?? `KSB-${idx + 1}`;
  const customerName =
    item.namaPelanggan || item.customerName || item.nama || "Pelanggan Tetap";
  const phone =
    item.kontak || item.noHp || item.phone || item.telepon || item.whatsapp || "-";
  const addressOrNote = item.alamat || item.kos || "";
  const date = item.tanggal || item.createdAt || "";
  const dueDate = item.jatuhTempo || item.dueDate || "";
  const description =
    item.keterangan || item.catatan || item.deskripsi || "Belanja kebutuhan harian";

  const totalAmount = Number(item.totalUtang ?? item.jumlah ?? item.total ?? 0);
  const paymentHistory = Array.isArray(item.riwayatBayar)
    ? item.riwayatBayar
    : Array.isArray(item.riwayatPembayaran)
    ? item.riwayatPembayaran
    : [];
  const paidFromHistory = paymentHistory.reduce(
    (acc, p) => acc + Number(p.jumlah ?? p.nominal ?? p.amount ?? 0),
    0
  );
  let paidAmount = Number(item.sudahDibayar ?? item.dibayar ?? paidFromHistory ?? 0);
  let remainingAmount = Math.max(0, totalAmount - paidAmount);

  const rawStatus = String(item.status || "").toLowerCase();
  const isPaid =
    rawStatus === "lunas" ||
    rawStatus === "paid" ||
    (totalAmount > 0 && remainingAmount <= 0);

  if (isPaid) {
    remainingAmount = 0;
    if (paidAmount === 0 && totalAmount > 0) paidAmount = totalAmount;
  }

  let statusLabel = "Belum Lunas";
  let badgeClass = "badge-unpaid";
  if (isPaid) {
    statusLabel = "Lunas";
    badgeClass = "badge-paid";
  } else if (paidAmount > 0) {
    statusLabel = "Cicilan / Sebagian";
    badgeClass = "badge-partial";
  }

  return {
    id,
    customerName,
    phone,
    addressOrNote,
    date,
    dueDate,
    description,
    totalAmount,
    paidAmount,
    remainingAmount,
    isPaid,
    statusLabel,
    badgeClass,
    paymentHistory,
  };
}

export default function DebtCheckPage() {
  const [query, setQuery] = useState("");
  const [allCount, setAllCount] = useState(0);
  const [results, setResults] = useState(null);
  const [printingDebt, setPrintingDebt] = useState(null);
  const { showToast } = useToast();

  useEffect(() => {
    StorageService.getDebts()
      .then((list) => {
        if (Array.isArray(list)) setAllCount(list.length);
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    const handleAfterPrint = () => {
      setPrintingDebt(null);
    };
    window.addEventListener("afterprint", handleAfterPrint);
    return () => window.removeEventListener("afterprint", handleAfterPrint);
  }, []);

  const handleSearch = async (e) => {
    e.preventDefault();
    const keyword = query.trim().toLowerCase();
    if (!keyword) {
      showToast("Masukkan nama atau nomor HP terlebih dahulu.", "warning", 2500);
      return;
    }

    const raw = await StorageService.getDebts();
    const allDebts = (Array.isArray(raw) ? raw : []).map(normalizeDebt);
    const matched = allDebts.filter((d) => {
      const matchName = d.customerName.toLowerCase().includes(keyword);
      const cleanPhone = String(d.phone).replace(/\D/g, "");
      const cleanQuery = keyword.replace(/\D/g, "");
      const matchPhone = cleanQuery.length >= 3 && cleanPhone.includes(cleanQuery);
      return matchName || matchPhone;
    });
    setResults(matched);
  };

  const handleShowAll = async () => {
    const raw = await StorageService.getDebts();
    const allDebts = (Array.isArray(raw) ? raw : []).map(normalizeDebt);
    setResults(allDebts);
    showToast(`Menampilkan ${allDebts.length} catatan kasbon.`, "info", 2200);
  };

  const handlePrintDebt = (debt) => {
    setPrintingDebt(debt);
    setTimeout(() => {
      window.print();
    }, 80);
  };

  const buildWhatsAppUrl = (debt) => {
    const waNumber = STORE_CONFIG.whatsappNomor.replace(/\D/g, "").replace(/^0/, "62");
    const text = `Halo Hesea Mart, saya *${debt.customerName}* ingin mengonfirmasi pembayaran kasbon sebesar *${formatRupiah(debt.remainingAmount)}* (ID: ${debt.id}).`;
    return `https://wa.me/${waNumber}?text=${encodeURIComponent(text)}`;
  };

  const totalAll = results ? results.reduce((s, d) => s + d.totalAmount, 0) : 0;
  const paidAll = results ? results.reduce((s, d) => s + d.paidAmount, 0) : 0;
  const remainingAll = results ? results.reduce((s, d) => s + d.remainingAmount, 0) : 0;

  return (
    <>
      <CustomerNavbar />
      <main className="kasbon-wrapper">
        <section className="kasbon-page-banner">
          <div>
            <h1>Cek Catatan &amp; Sisa Kasbon</h1>
            <p>
              Khusus pelanggan tetap Hesea Mart (warga sekitar Griya Kampus &amp; anak kos Padang
              Bulan) untuk memantau rincian belanja kasbon dan status pelunasan secara transparan.
            </p>
          </div>
          <div className="banner-info">
            <strong>Pelunasan di Toko</strong>
            <br />
            Tunai atau Scan QRIS Kasir
            <br />
            Setiap Hari: 08.00 – 23.00 WIB
          </div>
        </section>

        <section className="lookup-card" aria-label="Pencarian Data Kasbon">
          <form onSubmit={handleSearch}>
            <label htmlFor="kasbon-query" className="lookup-label">
              Masukkan Nama Pelanggan atau Nomor HP / WhatsApp
            </label>
            <div className="lookup-form">
              <input
                type="text"
                id="kasbon-query"
                className="lookup-input"
                placeholder="Contoh: Ibu Siti, Rizky, atau 0812..."
                autoComplete="off"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
              />
              <button type="submit" className="btn-hm btn-hm-primary">
                Cek Tagihan
              </button>
              <button
                type="button"
                className="btn-hm btn-hm-outline"
                onClick={handleShowAll}
              >
                Tampilkan Semua (Mode Demo)
              </button>
            </div>
          </form>
          <div className="lookup-hint">
            <span>Data tersinkron otomatis dengan buku kasbon digital admin Hesea Mart.</span>
            <span>
              {allCount > 0 ? `Tersedia ${allCount} catatan pelanggan di sistem.` : ""}
            </span>
          </div>
        </section>

        {results && results.length > 0 && (
          <section className="summary-grid">
            <div className="summary-box">
              <span>Total Nilai Kasbon</span>
              <strong>{formatRupiah(totalAll)}</strong>
            </div>
            <div className="summary-box paid">
              <span>Sudah Dibayar / Cicilan</span>
              <strong>{formatRupiah(paidAll)}</strong>
            </div>
            <div className="summary-box due">
              <span>Sisa Tagihan Aktif</span>
              <strong>{formatRupiah(remainingAll)}</strong>
            </div>
          </section>
        )}

        <section className="debt-list" aria-live="polite">
          {results === null ? (
            <div className="empty-state">
              <h3>Silakan Cari Nama atau Nomor HP Anda</h3>
              <p>
                Ketik nama yang terdaftar di catatan kasbon Hesea Mart untuk melihat rincian
                transaksi dan sisa tagihan, atau klik tombol{" "}
                <strong>Tampilkan Semua (Mode Demo)</strong> untuk melihat contoh data.
              </p>
            </div>
          ) : results.length === 0 ? (
            <div className="empty-state">
              <h3>Data Kasbon Tidak Ditemukan</h3>
              <p>
                Tidak ada catatan kasbon yang cocok dengan nama atau nomor HP tersebut. Pastikan
                ejaan sesuai dengan catatan di toko Hesea Mart.
              </p>
            </div>
          ) : (
            results.map((debt) => (
              <article className="debt-card" key={debt.id}>
                <div className="debt-card-header">
                  <div>
                    <h3 className="debt-customer">{debt.customerName}</h3>
                    <div className="debt-sub">
                      No. HP: <strong>{debt.phone}</strong>
                      {debt.addressOrNote ? ` • ${debt.addressOrNote}` : ""} &bull; Tanggal Catat:{" "}
                      {formatTanggal(debt.date)}
                      {debt.dueDate && (
                        <>
                          {" "}
                          &bull; Jatuh Tempo: <strong>{formatTanggal(debt.dueDate)}</strong>
                        </>
                      )}
                    </div>
                  </div>
                  <span className={`debt-badge ${debt.badgeClass}`}>{debt.statusLabel}</span>
                </div>

                <div className="debt-amounts">
                  <div>
                    <span>Total Kasbon</span>
                    <strong>{formatRupiah(debt.totalAmount)}</strong>
                  </div>
                  <div>
                    <span>Sudah Dibayar</span>
                    <strong style={{ color: "#15803d" }}>{formatRupiah(debt.paidAmount)}</strong>
                  </div>
                  <div>
                    <span>Sisa Tagihan</span>
                    <strong style={{ color: debt.isPaid ? "#15803d" : "#dc2626" }}>
                      {formatRupiah(debt.remainingAmount)}
                    </strong>
                  </div>
                </div>

                <div className="debt-detail-text">
                  <strong>Rincian Barang / Catatan:</strong>{" "}
                  {Array.isArray(debt.description)
                    ? debt.description.map((x) => x.nama || x.name || x).join(", ")
                    : String(debt.description)}
                </div>

                {debt.paymentHistory.length > 0 && (
                  <div className="payment-history">
                    <div className="payment-history-title">Riwayat Pembayaran / Cicilan:</div>
                    <ul>
                      {debt.paymentHistory.map((p, idx) => (
                        <li key={idx}>
                          {formatTanggal(p.tanggal || p.date)}:{" "}
                          <strong>{formatRupiah(p.jumlah ?? p.nominal ?? p.amount)}</strong>
                          {p.catatan ? ` — ${p.catatan}` : ""}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                <div className="debt-card-footer">
                  <span style={{ fontSize: "0.83rem", color: "#64748b" }}>
                    {debt.isPaid
                      ? "Terima kasih, tagihan kasbon ini sudah lunas."
                      : "Pembayaran dapat dilakukan langsung di kasir (Tunai / QRIS)."}
                  </span>
                  <div style={{ display: "flex", gap: "8px", flexWrap: "wrap" }}>
                    <button
                      type="button"
                      className="btn-hm btn-hm-outline"
                      style={{ padding: "8px 14px", fontSize: "0.85rem" }}
                      onClick={() => handlePrintDebt(debt)}
                    >
                      Cetak Rincian
                    </button>
                    {!debt.isPaid && (
                      <a
                        href={buildWhatsAppUrl(debt)}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="btn-hm btn-hm-primary"
                        style={{ padding: "8px 14px", fontSize: "0.85rem", textDecoration: "none" }}
                      >
                        Konfirmasi Bayar (WA)
                      </a>
                    )}
                  </div>
                </div>
              </article>
            ))
          )}
        </section>

        {printingDebt && (
          <section className="print-receipt" aria-hidden="true">
            <h2>{STORE_CONFIG.namaToko || "Hesea Mart"}</h2>
            <p>Rincian Catatan &amp; Sisa Kasbon</p>
            <hr />
            <p>
              <strong>ID Catatan:</strong> {printingDebt.id}
            </p>
            <p>
              <strong>Nama Pelanggan:</strong> {printingDebt.customerName}
            </p>
            <p>
              <strong>No. HP:</strong> {printingDebt.phone}
            </p>
            {printingDebt.addressOrNote && (
              <p>
                <strong>Alamat / Catatan:</strong> {printingDebt.addressOrNote}
              </p>
            )}
            <p>
              <strong>Tanggal Catat:</strong> {formatTanggal(printingDebt.date)}
            </p>
            {printingDebt.dueDate && (
              <p>
                <strong>Jatuh Tempo:</strong> {formatTanggal(printingDebt.dueDate)}
              </p>
            )}
            <p>
              <strong>Status:</strong> {printingDebt.statusLabel}
            </p>
            <hr />
            <p>
              <strong>Rincian Barang / Catatan:</strong>{" "}
              {Array.isArray(printingDebt.description)
                ? printingDebt.description.map((x) => x.nama || x.name || x).join(", ")
                : String(printingDebt.description)}
            </p>
            <p>
              <strong>Total Kasbon:</strong> {formatRupiah(printingDebt.totalAmount)}
            </p>
            <p>
              <strong>Sudah Dibayar:</strong> {formatRupiah(printingDebt.paidAmount)}
            </p>
            <p>
              <strong>Sisa Tagihan:</strong> {formatRupiah(printingDebt.remainingAmount)}
            </p>

            {printingDebt.paymentHistory.length > 0 && (
              <div>
                <strong>Riwayat Pembayaran / Cicilan:</strong>
                <ul>
                  {printingDebt.paymentHistory.map((p, idx) => (
                    <li key={idx}>
                      {formatTanggal(p.tanggal || p.date)}:{" "}
                      <strong>{formatRupiah(p.jumlah ?? p.nominal ?? p.amount)}</strong>
                      {p.catatan ? ` — ${p.catatan}` : ""}
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </section>
        )}
      </main>
      <CustomerFooter />
    </>
  );
}