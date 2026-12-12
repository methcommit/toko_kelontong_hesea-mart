import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import { CartProvider } from "./context/CartContext";
import { ToastProvider } from "./context/ToastContext";
import HomePage from "./pages/HomePage";
import CatalogPage from "./pages/CatalogPage";
import CartPage from "./pages/CartPage";
import OrdersPage from "./pages/OrdersPage";
import DebtCheckPage from "./pages/DebtCheckPage";
import StoreProfilePage from "./pages/StoreProfilePage";
import AdminLoginPage from "./pages/admin/AdminLoginPage";
import AdminDashboardPage from "./pages/admin/AdminDashboardPage";
import NotFoundPage from "./pages/NotFoundPage";

export default function App() {
  return (
    <ToastProvider>
      <CartProvider>
        <BrowserRouter>
          <Routes>
            <Route path="/" element={<HomePage />} />
            <Route path="/index.html" element={<Navigate to="/" replace />} />

            <Route path="/katalog" element={<CatalogPage />} />
            <Route path="/katalog.html" element={<Navigate to="/katalog" replace />} />

            <Route path="/keranjang" element={<CartPage />} />
            <Route path="/keranjang.html" element={<Navigate to="/keranjang" replace />} />

            <Route path="/pesanan-saya" element={<OrdersPage />} />
            <Route path="/pesanan-saya.html" element={<Navigate to="/pesanan-saya" replace />} />

            <Route path="/cek-kasbon" element={<DebtCheckPage />} />
            <Route path="/cek-kasbon.html" element={<Navigate to="/cek-kasbon" replace />} />

            <Route path="/profil-toko" element={<StoreProfilePage />} />
            <Route path="/profil-toko.html" element={<Navigate to="/profil-toko" replace />} />

            <Route path="/admin-login" element={<AdminLoginPage />} />
            <Route path="/admin-login.html" element={<Navigate to="/admin-login" replace />} />

            <Route path="/admin" element={<AdminDashboardPage />} />
            <Route path="/admin.html" element={<Navigate to="/admin" replace />} />

            <Route path="*" element={<NotFoundPage />} />
          </Routes>
        </BrowserRouter>
      </CartProvider>
    </ToastProvider>
  );
}
