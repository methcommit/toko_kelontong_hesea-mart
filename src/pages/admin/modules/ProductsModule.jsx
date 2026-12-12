import { useState } from "react";
import { StorageService } from "../../../services/storageService";
import { KATEGORI_PRODUK, STORE_CONFIG } from "../../../data/storeConfig";
import { formatRupiah } from "../../../utils/formatters";
import { generateProductDataURI } from "../../../utils/svgGenerator";
import { useToast } from "../../../context/ToastContext";
import ProductImage from "../../../components/ProductImage";

function escapeCSVField(value) {
  const str = String(value ?? "");
  if (/[",\n\r]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

export default function ProductsModule({ products, onRefresh }) {
  const { showToast } = useToast();
  const [search, setSearch] = useState("");
  const [catFilter, setCatFilter] = useState("ALL");

  const [formOpen, setFormOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [formState, setFormState] = useState({
    nama: "",
    kategori: KATEGORI_PRODUK[0],
    stok: 10,
    hargaBeli: 0,
    hargaJual: 0,
    gambar: "",
    deskripsi: "",
  });

  const [detailProduct, setDetailProduct] = useState(null);

  const filtered = products.filter((p) => {
    const q = search.toLowerCase();
    const matchQ =
      String(p.nama || "").toLowerCase().includes(q) ||
      String(p.id || "").toLowerCase().includes(q);
    const matchK = catFilter === "ALL" || p.kategori === catFilter;
    return matchQ && matchK;
  });

  const openAddModal = () => {
    setEditingId(null);
    setFormState({
      nama: "",
      kategori: KATEGORI_PRODUK[0],
      stok: 10,
      hargaBeli: 0,
      hargaJual: 0,
      gambar: "",
      deskripsi: "",
    });
    setFormOpen(true);
  };

  const openEditModal = (p) => {
    const rawGambar = String(p.gambar || "");
    setEditingId(p.id);
    setFormState({
      nama: p.nama,
      kategori: p.kategori || KATEGORI_PRODUK[0],
      stok: p.stok,
      hargaBeli: p.hargaBeli,
      hargaJual: p.hargaJual,
      gambar: rawGambar.startsWith("data:image/svg") ? "" : rawGambar,
      deskripsi: p.deskripsi || "",
    });
    setFormOpen(true);
  };

  const handleSaveForm = async (e) => {
    e.preventDefault();
    const nama = formState.nama.trim();
    if (!nama) {
      showToast("Nama produk wajib diisi.", true);
      return;
    }

    const gambarFinal =
      formState.gambar.trim() ||
      generateProductDataURI(nama, formState.kategori);

    const payload = {
      nama,
      kategori: formState.kategori,
      hargaBeli: Number(formState.hargaBeli) || 0,
      hargaJual: Number(formState.hargaJual) || 0,
      stok: Number(formState.stok) || 0,
      gambar: gambarFinal,
      deskripsi: formState.deskripsi.trim(),
    };

    if (editingId) {
      await StorageService.updateProduct(editingId, payload);
      showToast(`Produk "${nama}" berhasil diperbarui.`);
    } else {
      await StorageService.addProduct(payload);
      showToast(`Produk baru "${nama}" berhasil ditambahkan ke katalog.`);
    }

    setFormOpen(false);
    await onRefresh();
  };

  const handleDelete = async (p) => {
    if (!window.confirm(`Yakin ingin menghapus "${p.nama}" dari katalog Hesea Mart?`)) {
      return;
    }
    await StorageService.deleteProduct(p.id);
    showToast(`Produk "${p.nama}" dihapus.`);
    await onRefresh();
  };

  const handleDownloadCSV = () => {
    if (!products.length) {
      showToast("Tidak ada data produk aktif untuk diunduh.", true);
      return;
    }
    const header = "nama,kategori,hargaBeli,hargaJual,stok,deskripsi";
    const rows = products.map((p) =>
      [
        escapeCSVField(p.nama),
        escapeCSVField(p.kategori),
        escapeCSVField(Number(p.hargaBeli) || 0),
        escapeCSVField(Number(p.hargaJual) || 0),
        escapeCSVField(Number(p.stok) || 0),
        escapeCSVField(p.deskripsi || ""),
      ].join(",")
    );
    const csvContent = [header, ...rows].join("\n") + "\n";
    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "produk_heseamart.csv";
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleCSVUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = async (event) => {
      const text = event.target.result;
      const lines = String(text)
        .split(/\r?\n/)
        .map((l) => l.trim())
        .filter(Boolean);

      if (lines.length < 2) {
        showToast("File CSV kosong atau tidak memiliki baris data.", true);
        return;
      }

      const delimiter = lines[0].includes(";") ? ";" : ",";
      let importedCount = 0;

      for (let i = 1; i < lines.length; i++) {
        const cols = lines[i].split(delimiter).map((c) => c.trim());
        if (cols.length < 5 || !cols[0]) continue;
        await StorageService.addProduct({
          nama: cols[0],
          kategori: KATEGORI_PRODUK.includes(cols[1]) ? cols[1] : "Sembako",
          hargaBeli: Number(cols[2]) || 0,
          hargaJual: Number(cols[3]) || 0,
          stok: Number(cols[4]) || 0,
          deskripsi: cols[5] || "Diimpor dari file CSV toko.",
        });
        importedCount++;
      }

      e.target.value = "";
      if (importedCount > 0) {
        showToast(`Berhasil mengimpor ${importedCount} produk dari CSV ke katalog!`);
        await onRefresh();
      } else {
        showToast(
          "Tidak ada baris valid yang dapat diimpor. Gunakan format Template CSV.",
          true
        );
      }
    };
    reader.readAsText(file);
  };

  return (
    <section className="admin-section active">
      <div className="card-box">
        <div className="card-box-header">
          <div>
            <h3>Daftar Produk Hesea Mart</h3>
            <p style={{ fontSize: "0.85rem", color: "var(--text-muted)" }}>
              Setiap penambahan, pengeditan, atau penghapusan produk langsung memengaruhi katalog
              pelanggan.
            </p>
          </div>
          <div style={{ display: "flex", gap: "8px", flexWrap: "wrap" }}>
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={handleDownloadCSV}
            >
              Download Template CSV
            </button>
            <label className="btn btn-outline btn-sm" style={{ cursor: "pointer" }}>
              Impor CSV Produk
              <input
                type="file"
                accept=".csv"
                style={{ display: "none" }}
                onChange={handleCSVUpload}
              />
            </label>
            <button
              type="button"
              className="btn btn-primary btn-sm"
              onClick={openAddModal}
            >
              + Tambah Produk
            </button>
          </div>
        </div>

        <div className="form-row" style={{ marginBottom: "14px" }}>
          <input
            type="search"
            className="form-control"
            placeholder="Cari nama atau kode produk..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          <select
            className="form-control"
            value={catFilter}
            onChange={(e) => setCatFilter(e.target.value)}
          >
            <option value="ALL">Semua Kategori</option>
            {KATEGORI_PRODUK.map((k) => (
              <option key={k} value={k}>
                {k}
              </option>
            ))}
          </select>
        </div>

        <div className="table-responsive">
          <table className="data-table">
            <thead>
              <tr>
                <th>Gambar</th>
                <th>Nama Produk</th>
                <th>Kategori</th>
                <th>Harga Beli</th>
                <th>Harga Jual</th>
                <th>Status Stok</th>
                <th>Aksi</th>
              </tr>
            </thead>
            <tbody>
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={7} style={{ textAlign: "center", padding: "20px" }}>
                    Tidak ada data produk.
                  </td>
                </tr>
              ) : (
                filtered.map((p) => {
                  let badge = <span className="badge badge-success">Tersedia ({p.stok})</span>;
                  if (p.stok <= 0) badge = <span className="badge badge-danger">Stok Habis</span>;
                  else if (p.stok <= STORE_CONFIG.batasStokMenipis) {
                    badge = <span className="badge badge-warning">Menipis ({p.stok})</span>;
                  }

                  return (
                    <tr key={p.id}>
                      <td>
                        <ProductImage product={p} className="table-thumb" />
                      </td>
                      <td>
                        <strong>{p.nama}</strong>
                        <br />
                        <small style={{ color: "var(--text-light)" }}>{p.id}</small>
                      </td>
                      <td>{p.kategori}</td>
                      <td>{formatRupiah(p.hargaBeli)}</td>
                      <td>
                        <strong>{formatRupiah(p.hargaJual)}</strong>
                      </td>
                      <td>{badge}</td>
                      <td>
                        <div style={{ display: "flex", gap: "6px", flexWrap: "wrap" }}>
                          <button
                            type="button"
                            className="btn btn-secondary btn-sm"
                            onClick={() => setDetailProduct(p)}
                          >
                            Detail
                          </button>
                          <button
                            type="button"
                            className="btn btn-outline btn-sm"
                            onClick={() => openEditModal(p)}
                          >
                            Edit
                          </button>
                          <button
                            type="button"
                            className="btn btn-danger btn-sm"
                            onClick={() => handleDelete(p)}
                          >
                            Hapus
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {formOpen && (
        <div
          className="modal-backdrop active"
          onClick={(e) => {
            if (e.target === e.currentTarget) setFormOpen(false);
          }}
        >
          <div className="modal-box">
            <div className="modal-header">
              <h3>{editingId ? "Edit Data Produk" : "Tambah Produk Baru"}</h3>
              <button
                type="button"
                className="modal-close"
                onClick={() => setFormOpen(false)}
              >
                &times;
              </button>
            </div>
            <div className="modal-body">
              <form onSubmit={handleSaveForm}>
                <div className="form-group">
                  <label>Nama Produk *</label>
                  <input
                    type="text"
                    className="form-control"
                    required
                    value={formState.nama}
                    onChange={(e) =>
                      setFormState({ ...formState, nama: e.target.value })
                    }
                  />
                </div>
                <div className="form-row">
                  <div className="form-group">
                    <label>Kategori *</label>
                    <select
                      className="form-control"
                      value={formState.kategori}
                      onChange={(e) =>
                        setFormState({ ...formState, kategori: e.target.value })
                      }
                    >
                      {KATEGORI_PRODUK.map((k) => (
                        <option key={k} value={k}>
                          {k}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="form-group">
                    <label>Jumlah Stok *</label>
                    <input
                      type="number"
                      className="form-control"
                      min={0}
                      required
                      value={formState.stok}
                      onChange={(e) =>
                        setFormState({ ...formState, stok: e.target.value })
                      }
                    />
                  </div>
                </div>
                <div className="form-row">
                  <div className="form-group">
                    <label>Harga Beli / Modal (Rp) *</label>
                    <input
                      type="number"
                      className="form-control"
                      min={0}
                      required
                      value={formState.hargaBeli}
                      onChange={(e) =>
                        setFormState({ ...formState, hargaBeli: e.target.value })
                      }
                    />
                  </div>
                  <div className="form-group">
                    <label>Harga Jual (Rp) *</label>
                    <input
                      type="number"
                      className="form-control"
                      min={0}
                      required
                      value={formState.hargaJual}
                      onChange={(e) =>
                        setFormState({ ...formState, hargaJual: e.target.value })
                      }
                    />
                  </div>
                </div>
                <div className="form-group">
                  <label>URL Gambar (Opsional &mdash; kosongkan untuk ilustrasi otomatis)</label>
                  <input
                    type="text"
                    className="form-control"
                    placeholder="Kosongkan untuk memakai ikon ilustrasi toko"
                    value={formState.gambar}
                    onChange={(e) =>
                      setFormState({ ...formState, gambar: e.target.value })
                    }
                  />
                </div>
                <div className="form-group">
                  <label>Deskripsi Singkat Produk</label>
                  <textarea
                    className="form-control"
                    rows={2}
                    value={formState.deskripsi}
                    onChange={(e) =>
                      setFormState({ ...formState, deskripsi: e.target.value })
                    }
                  />
                </div>
                <div style={{ display: "flex", justifyContent: "flex-end", gap: "10px" }}>
                  <button
                    type="button"
                    className="btn btn-secondary"
                    onClick={() => setFormOpen(false)}
                  >
                    Batal
                  </button>
                  <button type="submit" className="btn btn-primary">
                    Simpan Produk
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}

      {detailProduct && (
        <div
          className="modal-backdrop active"
          onClick={(e) => {
            if (e.target === e.currentTarget) setDetailProduct(null);
          }}
        >
          <div className="modal-box">
            <div className="modal-header">
              <h3>Detail Informasi Produk</h3>
              <button
                type="button"
                className="modal-close"
                onClick={() => setDetailProduct(null)}
              >
                &times;
              </button>
            </div>
            <div className="modal-body">
              <div
                style={{
                  display: "flex",
                  gap: "16px",
                  alignItems: "flex-start",
                  flexWrap: "wrap",
                }}
              >
                <ProductImage
                  product={detailProduct}
                  style={{
                    width: "130px",
                    height: "100px",
                    background: "var(--green-50)",
                    borderRadius: "8px",
                    border: "1px solid var(--border-color)",
                    padding: "8px",
                  }}
                />
                <div style={{ flex: 1 }}>
                  <span className="badge badge-success">{detailProduct.kategori}</span>
                  <h3 style={{ margin: "6px 0" }}>
                    {detailProduct.nama} ({detailProduct.id})
                  </h3>
                  <p
                    style={{
                      fontSize: "0.9rem",
                      color: "var(--text-muted)",
                      marginBottom: "10px",
                    }}
                  >
                    {detailProduct.deskripsi}
                  </p>
                  <p style={{ fontSize: "0.9rem" }}>
                    Harga Beli: <strong>{formatRupiah(detailProduct.hargaBeli)}</strong> &bull;
                    Harga Jual: <strong>{formatRupiah(detailProduct.hargaJual)}</strong> &bull;
                    Estimasi Laba:{" "}
                    <strong style={{ color: "var(--green-800)" }}>
                      {formatRupiah(
                        (Number(detailProduct.hargaJual) || 0) -
                          (Number(detailProduct.hargaBeli) || 0)
                      )}
                    </strong>
                    <br />
                    Stok Saat Ini: <strong>{detailProduct.stok} unit</strong>
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
