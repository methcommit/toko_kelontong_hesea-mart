import { useCallback, useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { StorageService } from "../../services/storageService";
import { normalizeProductData } from "../../utils/formatters";
import { useToast } from "../../context/ToastContext";
import { isAdminLoggedIn, logoutAdmin } from "./AdminLoginPage";
import DashboardModule from "./modules/DashboardModule";
import OrdersModule from "./modules/OrdersModule";
import ProductsModule from "./modules/ProductsModule";
import StockModule from "./modules/StockModule";
import SalesModule from "./modules/SalesModule";
import PricesModule from "./modules/PricesModule";
import DamagedModule from "./modules/DamagedModule";
import DebtsModule from "./modules/DebtsModule";
import ReportsModule from "./modules/ReportsModule";

const TABS = [
  { id: "sec-dashboard", label: "1. Dashboard Ringkasan", title: "Dashboard Ringkasan Toko" },
  { id: "sec-orders", label: "2. Pesanan Online", title: "Pengelolaan Pesanan Online Pelanggan" },
  { id: "sec-products", label: "3. Manajemen Produk", title: "Manajemen Data Produk" },
  { id: "sec-stock", label: "4. Manajemen Stok", title: "Manajemen Stok Barang" },
  { id: "sec-sales", label: "5. Pencatatan Penjualan", title: "Pencatatan Transaksi Penjualan" },
  { id: "sec-prices", label: "6. Manajemen Harga", title: "Manajemen Harga & Margin Keuntungan" },
  { id: "sec-damaged", label: "7. Barang Rusak / Exp", title: "Pencatatan Barang Rusak & Kedaluwarsa" },
  { id: "sec-debts", label: "8. Utang Pelanggan", title: "Catatan Utang Pelanggan" },
  { id: "sec-reports", label: "9. Laporan & Statistik", title: "Laporan & Statistik Toko" },
];

export default function AdminDashboardPage() {
  const navigate = useNavigate();
  const { showToast } = useToast();

  const [activeTab, setActiveTab] = useState("sec-dashboard");
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const [products, setProducts] = useState([]);
  const [sales, setSales] = useState([]);
  const [debts, setDebts] = useState([]);
  const [orders, setOrders] = useState([]);
  const [damagedItems, setDamagedItems] = useState([]);

  const loadAll = useCallback(async () => {
    const [prods, sls, dbs, ords, dmg] = await Promise.all([
      StorageService.getProducts(),
      StorageService.getSales(),
      StorageService.getDebts(),
      StorageService.getOrders(),
      StorageService.getDamagedItems(),
    ]);
    setProducts((Array.isArray(prods) ? prods : []).map(normalizeProductData));
    setSales(Array.isArray(sls) ? sls : []);
    setDebts(Array.isArray(dbs) ? dbs : []);
    setOrders(Array.isArray(ords) ? ords : []);
    setDamagedItems(Array.isArray(dmg) ? dmg : []);
  }, []);

  useEffect(() => {
    if (!isAdminLoggedIn()) {
      navigate("/admin-login", { replace: true });
      return;
    }
    loadAll();
  }, [navigate, loadAll]);

  const pendingOrdersCount = orders.filter((o) => o.status !== "Selesai").length;
  const activeTabInfo = TABS.find((t) => t.id === activeTab) || TABS[0];

  const handleLogout = () => {
    logoutAdmin();
    navigate("/admin-login", { replace: true });
  };

  const handleResetDemo = async () => {
    if (
      window.confirm(
        "Kembalikan keranjang lokal ke kondisi awal dan muat ulang data?"
      )
    ) {
      StorageService.resetAllDemoData();
      await loadAll();
      showToast("Data berhasil dimuat ulang.");
    }
  };

  return (
    <div className="admin-layout">
      <aside className={`admin-sidebar${sidebarOpen ? " open" : ""}`}>
        <div className="sidebar-brand">
          <div className="logo-box">HM</div>
          <div>
            <h2>Hesea Mart</h2>
            <span>Sistem Pengelolaan Toko</span>
          </div>
        </div>

        <nav className="sidebar-nav" aria-label="Menu Admin">
          {TABS.map((tab) => (
            <button
              type="button"
              key={tab.id}
              className={`sidebar-btn${activeTab === tab.id ? " active" : ""}`}
              onClick={() => {
                setActiveTab(tab.id);
                setSidebarOpen(false);
              }}
            >
              <span>{tab.label}</span>
              {tab.id === "sec-orders" && pendingOrdersCount > 0 && (
                <span className="sidebar-pill">{pendingOrdersCount}</span>
              )}
            </button>
          ))}
        </nav>

        <div className="sidebar-footer">
          <Link to="/katalog" target="_blank" className="btn btn-secondary btn-sm">
            Lihat Katalog Pelanggan
          </Link>
          <button
            type="button"
            className="btn btn-danger btn-sm"
            onClick={handleLogout}
          >
            Keluar (Logout)
          </button>
        </div>
      </aside>

      <div className="admin-main">
        <header className="admin-topbar">
          <div className="topbar-left">
            <button
              type="button"
              className="sidebar-mobile-btn"
              onClick={() => setSidebarOpen((prev) => !prev)}
            >
              &#9776; Menu
            </button>
            <h1 style={{ fontSize: "1.25rem", color: "var(--green-900)" }}>
              {activeTabInfo.title}
            </h1>
          </div>
          <div className="topbar-actions">
            <span style={{ fontSize: "0.85rem", color: "var(--text-muted)" }}>
              Pemilik: <strong>Bapak Hotma Hutapea</strong>
            </span>
            <button
              type="button"
              className="btn btn-outline btn-sm"
              onClick={handleResetDemo}
            >
              Muat Ulang Data
            </button>
          </div>
        </header>

        <main className="admin-content">
          {activeTab === "sec-dashboard" && (
            <DashboardModule
              products={products}
              sales={sales}
              debts={debts}
              orders={orders}
            />
          )}
          {activeTab === "sec-orders" && (
            <OrdersModule orders={orders} onRefresh={loadAll} />
          )}
          {activeTab === "sec-products" && (
            <ProductsModule products={products} onRefresh={loadAll} />
          )}
          {activeTab === "sec-stock" && (
            <StockModule products={products} onRefresh={loadAll} />
          )}
          {activeTab === "sec-sales" && (
            <SalesModule products={products} sales={sales} onRefresh={loadAll} />
          )}
          {activeTab === "sec-prices" && (
            <PricesModule products={products} onRefresh={loadAll} />
          )}
          {activeTab === "sec-damaged" && (
            <DamagedModule
              products={products}
              damagedItems={damagedItems}
              onRefresh={loadAll}
            />
          )}
          {activeTab === "sec-debts" && (
            <DebtsModule debts={debts} onRefresh={loadAll} />
          )}
          {activeTab === "sec-reports" && (
            <ReportsModule
              products={products}
              sales={sales}
              damagedItems={damagedItems}
            />
          )}
        </main>
      </div>
    </div>
  );
}
