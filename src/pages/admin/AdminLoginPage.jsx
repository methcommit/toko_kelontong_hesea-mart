import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { DEMO_ADMIN } from "../../data/storeConfig";
import { STORAGE_KEYS } from "../../services/storageService";
import { useToast } from "../../context/ToastContext";

export function isAdminLoggedIn() {
  return localStorage.getItem(STORAGE_KEYS.ADMIN_SESSION) === "authenticated";
}

export function logoutAdmin() {
  localStorage.removeItem(STORAGE_KEYS.ADMIN_SESSION);
}

export default function AdminLoginPage() {
  const navigate = useNavigate();
  const { showToast } = useToast();

  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  useEffect(() => {
    if (isAdminLoggedIn()) {
      navigate("/admin", { replace: true });
    }
  }, [navigate]);

  const handleFillDemo = () => {
    setUsername(DEMO_ADMIN.username);
    setPassword(DEMO_ADMIN.password);
    setErrorMsg("");
    showToast("Akun demo berhasil diisi. Klik Masuk ke Dashboard.");
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!username.trim() || !password.trim()) {
      setErrorMsg("Username dan password wajib diisi.");
      return;
    }

    if (
      username.trim() === DEMO_ADMIN.username &&
      password === DEMO_ADMIN.password
    ) {
      localStorage.setItem(STORAGE_KEYS.ADMIN_SESSION, "authenticated");
      navigate("/admin", { replace: true });
    } else {
      setErrorMsg(
        "Username atau password tidak sesuai. Gunakan akun demo: admin / heseamart123."
      );
    }
  };

  return (
    <div className="login-page">
      <div className="login-card">
        <div className="login-header">
          <div className="login-logo">HM</div>
          <h1>Portal Admin Hesea Mart</h1>
          <p>Masuk untuk mengelola stok, harga, penjualan, utang, dan pesanan online.</p>
        </div>

        {errorMsg && (
          <div className="alert alert-danger">{errorMsg}</div>
        )}

        <form onSubmit={handleSubmit} noValidate>
          <div className="form-group">
            <label htmlFor="login-username">Username Admin</label>
            <input
              type="text"
              id="login-username"
              className="form-control"
              placeholder="Masukkan username"
              autoComplete="username"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="login-password">Password</label>
            <div className="password-wrap">
              <input
                type={showPassword ? "text" : "password"}
                id="login-password"
                className="form-control"
                placeholder="Masukkan password"
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
              <button
                type="button"
                className="password-toggle"
                onClick={() => setShowPassword((prev) => !prev)}
              >
                {showPassword ? "Sembunyikan" : "Lihat"}
              </button>
            </div>
          </div>

          <button
            type="submit"
            className="btn btn-primary btn-lg"
            style={{ width: "100%", marginTop: "6px" }}
          >
            Masuk ke Dashboard
          </button>

          <button
            type="button"
            className="btn btn-secondary"
            style={{ width: "100%", marginTop: "10px" }}
            onClick={handleFillDemo}
          >
            Isi Akun Demo Otomatis
          </button>
        </form>

        <div
          className="alert alert-info"
          style={{ marginTop: "18px", marginBottom: "14px", fontSize: "0.83rem" }}
        >
          <strong>Akun Demo Simulasi:</strong>
          <br />
          Username: <code>admin</code> &bull; Password: <code>heseamart123</code>
          <br />
          <small>
            <em>Catatan: Login ini merupakan simulasi frontend untuk keperluan demonstrasi.</em>
          </small>
        </div>

        <div style={{ textAlign: "center" }}>
          <Link
            to="/"
            style={{ fontSize: "0.88rem", color: "var(--green-800)", fontWeight: 600 }}
          >
            &larr; Kembali ke Halaman Pelanggan
          </Link>
        </div>
      </div>
    </div>
  );
}
