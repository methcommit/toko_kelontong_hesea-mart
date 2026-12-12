import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { StorageService } from "../services/storageService";
import { formatRupiah, formatWaktuLengkap } from "../utils/formatters";
import { useToast } from "../context/ToastContext";
import CustomerNavbar from "../components/CustomerNavbar";
import CustomerFooter from "../components/CustomerFooter";

function normalizeStatus(rawStatus) {
  const s = String(rawStatus || "baru").toLowerCase().trim();
  if (s.includes("selesai") || s === "completed" || s === "done") {
    return { key: "selesai", label: "Selesai Diambil", css: "status-selesai", step: 4 };
  }
  if (s.includes("siap") || s === "ready") {
    return { key: "siap", label: "Siap Diambil di Toko", css: "status-siap", step: 3 };
  }
  if (s.includes("proses") || s === "processing") {
    return { key: "diproses", label: "Sedang Disiapkan", css: "status-diproses", step: 2 };
  }
  if (s.includes("batal") || s === "cancelled") {
    return { key: "batal", label: "Dibatalkan", css: "status-batal", step: 0 };
  }
  return { key: "baru", label: "Menunggu Konfirmasi", css: "status-baru", step: 1 };
}

function normalizeOrder(order, index) {
  const code = order.kode || order.code || order.orderCode || order.id || `ORD-${index + 1}`;
  const customerName = order.namaPelanggan || order.customerName || order.nama || "Pelanggan";
  const phone = order.noHp || order.phone || order.telepon || order.whatsapp || order.noWhatsapp || "-";
  const note = order.catatan || order.note || order.notes || "";
  const paymentMethod = order.metodePembayaran || order.paymentMethod || "Tunai di Toko";
  const createdAt = order.createdAt || order.tanggal || order.date || "";
  const rawItems = Array.isArray(order.items)
    ? order.items
    : Array.isArray(order.produk)
    ? order.produk
    : [];
  const items = rawItems.map((item) => {
    const nama = item.nama || item.name || item.productName || "Barang";
    const qty = Number(item.qty || item.jumlah || item.quantity || 1);
    const harga = Number(item.harga || item.price || item.hargaJual || 0);
    const satuan = item.satuan || item.unit || "pcs";
    const subtotal = Number(item.subtotal) || qty * harga;
    return { nama, qty, harga, satuan, subtotal };
  });
  const total =
    Number(order.total ?? order.totalHarga ?? order.grandTotal) ||
    items.reduce((sum, it) => sum + it.subtotal, 0);
  const statusInfo = normalizeStatus(order.status);

  return {
    code,
    customerName,
    phone,
    note,
    paymentMethod,
    createdAt,
    items,
    total,
    statusInfo,
  };
}

export default function OrdersPage() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState("all");
  const [searchKeyword, setSearchKeyword] = useState("");
  const [receiptOrder, setReceiptOrder] = useState(null);
  const { showToast } = useToast();

  const loadOrders = async (notify = false) => {
    setLoading(true);
    try {
      const list = await StorageService.getOrders();
      const sorted = [...(Array.isArray(list) ? list : [])].sort((a, b) => {
        const timeA = new Date(a.createdAt || a.tanggal || a.date || 0).getTime();
        const timeB = new Date(b.createdAt || b.tanggal || b.date || 0).getTime();
        return timeB - timeA;
      });
      setOrders(sorted.map(normalizeOrder));
      if (notify) showToast("Status pesanan berhasil diperbarui.", "info", 2000);
    } catch {
      setOrders([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadOrders(false);
  }, []);

  const filtered = useMemo(() => {
    const q = searchKeyword.trim().toLowerCase();
    return orders.filter((ord) => {
      if (statusFilter !== "all" && ord.statusInfo.key !== statusFilter) return false;
      if (!q) return true;
      return (
        String(ord.code).toLowerCase().includes(q) ||
        ord.customerName.toLowerCase().includes(q) ||
        ord.phone.toLowerCase().includes(q) ||
        ord.items.some((it) => it.nama.toLowerCase().includes(q))
      );
    });
  }, [orders, statusFilter, searchKeyword]);

  const steps = [
    { num: 1, label: "Pesanan Masuk" },
    { num: 2, label: "Disiapkan Penjual" },
    { num: 3, label: "Siap Diambil" },
    { num: 4, label: "Selesai" },
  ];

  const tabs = [
    { key: "all", label: "Semua" },
    { key: "baru", label: "Menunggu Konfirmasi" },
    { key: "diproses", label: "Diproses" },
    { key: "siap", label: "Siap Diambil" },
    { key: "selesai", label: "Selesai" },
  ];

  return (
    <>
      <CustomerNavbar />
      <main className="orders-wrapper">
        <section className="orders-page-header">
          <div>
            <h1>Riwayat &amp; Status Pesanan</h1>
            <p>
              Pantau kesiapan pesanan (seperti gas LPG, air galon, dan sembako) sebelum diambil
              langsung di toko Hesea Mart.
            </p>
          </div>
          <div className="pickup-badge">
            <strong>Ambil di Toko (Pick-up)</strong>
            <br />
            Jam Buka: 08.00 – 23.00 WIB
            <br />
            Bayar: Tunai / QRIS di Kasir
          </div>
        </section>

        <section className="orders-toolbar" aria-label="Filter Pesanan">
          <div className="search-row">
            <input
              type="text"
              className="search-input"
              placeholder="Cari kode pesanan (mis. ORD-...), nama pemesan, atau nama barang..."
              value={searchKeyword}
              onChange={(e) => setSearchKeyword(e.target.value)}
            />
            <button
              type="button"
              className="btn-refresh"
              onClick={() => loadOrders(true)}
            >
              Muat Ulang Status
            </button>
          </div>
          <div className="status-tabs">
            {tabs.map((t) => (
              <button
                type="button"
                key={t.key}
                className={`status-tab${statusFilter === t.key ? " active" : ""}`}
                onClick={() => setStatusFilter(t.key)}
              >
                {t.label}
              </button>
            ))}
          </div>
        </section>

        <section className="order-list" aria-live="polite">
          {loading ? (
            <div className="empty-orders">
              <p>Memuat daftar pesanan...</p>
            </div>
          ) : filtered.length === 0 ? (
            <div className="empty-orders">
              <h3>Belum Ada Pesanan Ditemukan</h3>
              <p>
                {orders.length === 0
                  ? "Kamu belum membuat pesanan online. Pilih kebutuhan harian seperti gas LPG, air galon, atau sembako di katalog."
                  : "Tidak ada pesanan yang cocok dengan filter status atau kata kunci pencarianmu."}
              </p>
              <Link to="/katalog" className="btn-order btn-order-primary">
                Belanja di Katalog
              </Link>
            </div>
          ) : (
            filtered.map((order) => (
              <article className="order-card" key={order.code}>
                <div className="order-card-top">
                  <div>
                    <div className="order-code">{order.code}</div>
                    <div className="order-meta">
                      Pemesan: <strong>{order.customerName}</strong> ({order.phone}) &bull;{" "}
                      {formatWaktuLengkap(order.createdAt)} WIB
                    </div>
                  </div>
                  <span className={`status-pill ${order.statusInfo.css}`}>
                    {order.statusInfo.label}
                  </span>
                </div>

                {order.statusInfo.step === 0 ? (
                  <div
                    style={{
                      margin: "12px 0",
                      padding: "10px 14px",
                      borderRadius: "10px",
                      background: "#fef2f2",
                      color: "#b91c1c",
                      fontSize: "0.86rem",
                    }}
                  >
                    Pesanan ini dibatalkan. Silakan hubungi toko jika membutuhkan bantuan.
                  </div>
                ) : (
                  <div className="order-stepper">
                    {steps.map((st) => (
                      <div
                        key={st.num}
                        className={`step-item${order.statusInfo.step >= st.num ? " done" : ""}`}
                      >
                        <span className="step-dot" />
                        <span>{st.label}</span>
                      </div>
                    ))}
                  </div>
                )}

                <div className="order-items-preview">
                  {order.items.map((it, idx) => (
                    <div className="order-item-row" key={idx}>
                      <span>
                        {it.nama} &times;{" "}
                        <strong>
                          {it.qty} {it.satuan}
                        </strong>
                      </span>
                      <span>{formatRupiah(it.subtotal)}</span>
                    </div>
                  ))}
                  {order.note && (
                    <div style={{ marginTop: "8px", fontSize: "0.84rem", color: "#64748b" }}>
                      Catatan: <em>{order.note}</em>
                    </div>
                  )}
                </div>

                <div className="order-card-bottom">
                  <div className="order-total-box">
                    Total ({order.paymentMethod} &bull; Ambil di Toko)
                    <strong>{formatRupiah(order.total)}</strong>
                  </div>
                  <div className="order-actions">
                    <button
                      type="button"
                      className="btn-order btn-order-outline"
                      onClick={() => setReceiptOrder(order)}
                    >
                      Lihat &amp; Cetak Nota
                    </button>
                    <Link to="/katalog" className="btn-order btn-order-primary">
                      Pesan Lagi
                    </Link>
                  </div>
                </div>
              </article>
            ))
          )}
        </section>
      </main>

      {receiptOrder && (
        <div
          className="receipt-backdrop"
          onClick={(e) => {
            if (e.target === e.currentTarget) setReceiptOrder(null);
          }}
        >
          <div className="receipt-modal" role="dialog" aria-modal="true">
            <div id="printable-receipt" className="receipt-paper">
              <div className="receipt-center">
                <strong style={{ fontSize: "1.05rem" }}>HESEA MART</strong>
                <br />
                Komp. Griya Kampus, Gg. Susuk II Blok A7
                <br />
                Padang Bulan, Medan Baru
                <br />
                Buka: 08.00 – 23.00 WIB
              </div>
              <div className="receipt-divider" />
              <div className="receipt-line">
                <span>No. Nota</span>
                <span>
                  <strong>{receiptOrder.code}</strong>
                </span>
              </div>
              <div className="receipt-line">
                <span>Waktu</span>
                <span>{formatWaktuLengkap(receiptOrder.createdAt)}</span>
              </div>
              <div className="receipt-line">
                <span>Pemesan</span>
                <span>{receiptOrder.customerName}</span>
              </div>
              <div className="receipt-line">
                <span>No. HP</span>
                <span>{receiptOrder.phone}</span>
              </div>
              <div className="receipt-line">
                <span>Status</span>
                <span>{receiptOrder.statusInfo.label}</span>
              </div>
              <div className="receipt-divider" />
              {receiptOrder.items.length === 0 ? (
                <div>Detail item tidak tersedia</div>
              ) : (
                receiptOrder.items.map((it, idx) => (
                  <div key={idx} style={{ marginBottom: "6px" }}>
                    <div>{it.nama}</div>
                    <div className="receipt-line">
                      <span>
                        {it.qty} {it.satuan} x {formatRupiah(it.harga)}
                      </span>
                      <span>{formatRupiah(it.subtotal)}</span>
                    </div>
                  </div>
                ))
              )}
              <div className="receipt-divider" />
              <div className="receipt-line" style={{ fontSize: "0.98rem" }}>
                <strong>TOTAL</strong>
                <strong>{formatRupiah(receiptOrder.total)}</strong>
              </div>
              <div className="receipt-line">
                <span>Pembayaran</span>
                <span>{receiptOrder.paymentMethod}</span>
              </div>
              <div className="receipt-line">
                <span>Pengambilan</span>
                <span>Ambil di Toko</span>
              </div>
              {receiptOrder.note && (
                <div style={{ marginTop: "6px" }}>Catatan: {receiptOrder.note}</div>
              )}
              <div className="receipt-divider" />
              <div className="receipt-center" style={{ fontSize: "0.8rem" }}>
                Tunjukkan nota ini saat mengambil pesanan di kasir Hesea Mart.
                <br />
                Terima kasih telah berbelanja!
              </div>
            </div>
            <div className="receipt-actions">
              <button
                type="button"
                className="btn-order btn-order-outline"
                style={{ flex: 1 }}
                onClick={() => setReceiptOrder(null)}
              >
                Tutup
              </button>
              <button
                type="button"
                className="btn-order btn-order-primary"
                style={{ flex: 1 }}
                onClick={() => window.print()}
              >
                Cetak / Simpan PDF
              </button>
            </div>
          </div>
        </div>
      )}

      <CustomerFooter />
    </>
  );
}
