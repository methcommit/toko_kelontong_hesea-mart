import { formatRupiah } from "../utils/formatters";
import { generateProductDataURI } from "../utils/svgGenerator";
import { productsApi } from "./api/productsApi";
import { ordersApi } from "./api/ordersApi";
import { debtsApi } from "./api/debtsApi";
import { damagedApi } from "./api/damagedApi";
import { salesApi } from "./api/salesApi";

export const STORAGE_KEYS = {
  CART: "heseamart_cart",
  ADMIN_SESSION: "heseamart_admin_session",
};

export const StorageService = {
  init() {
    if (!localStorage.getItem(STORAGE_KEYS.CART)) {
      localStorage.setItem(STORAGE_KEYS.CART, JSON.stringify([]));
    }
  },

  resetAllDemoData() {
    localStorage.setItem(STORAGE_KEYS.CART, JSON.stringify([]));
    window.dispatchEvent(new Event("hesea-cart-updated"));
  },

  _getList(key) {
    this.init();
    try {
      const raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : [];
    } catch (e) {
      console.error("Gagal membaca localStorage:", key, e);
      return [];
    }
  },

  _saveList(key, data) {
    localStorage.setItem(key, JSON.stringify(data));
  },

  // --- PRODUK ---
  async getProducts() {
    const result = await productsApi.list();
    return result.ok && Array.isArray(result.data) ? result.data : [];
  },

  async getProductById(id) {
    const products = await this.getProducts();
    return products.find((p) => String(p.id) === String(id)) || null;
  },

  async addProduct(productData) {
    const newProduct = {
      nama: productData.nama.trim(),
      kategori: productData.kategori,
      hargaBeli: Number(productData.hargaBeli) || 0,
      hargaJual: Number(productData.hargaJual) || 0,
      stok: Math.max(0, Number(productData.stok) || 0),
      deskripsi:
        productData.deskripsi?.trim() ||
        "Kebutuhan sehari-hari tersedia di Hesea Mart.",
      gambar:
        productData.gambar?.trim() ||
        generateProductDataURI(productData.nama, productData.kategori),
    };

    const result = await productsApi.create(newProduct);
    return result.ok ? result.data : null;
  },

  async updateProduct(id, updatedFields) {
    const existing = await this.getProductById(id);
    if (!existing) return null;

    const payload = {
      ...updatedFields,
      hargaBeli:
        updatedFields.hargaBeli !== undefined
          ? Number(updatedFields.hargaBeli)
          : existing.hargaBeli,
      hargaJual:
        updatedFields.hargaJual !== undefined
          ? Number(updatedFields.hargaJual)
          : existing.hargaJual,
      stok:
        updatedFields.stok !== undefined
          ? Math.max(0, Number(updatedFields.stok))
          : existing.stok,
    };

    const result = await productsApi.update(id, payload);
    return result.ok ? result.data : null;
  },

  async deleteProduct(id) {
    await productsApi.remove(id);
    const cart = this.getCart().filter((c) => String(c.productId) !== String(id));
    this.saveCart(cart);
  },

  // --- STOK ---
  async adjustStock(productId, jenis, jumlah) {
    const qty = Math.max(1, Number(jumlah) || 0);
    const product = await this.getProductById(productId);
    if (!product) return { ok: false, message: "Produk tidak ditemukan." };

    if (jenis === "Keluar" && product.stok < qty) {
      return {
        ok: false,
        message: `Stok ${product.nama} hanya tersisa ${product.stok}.`,
      };
    }

    const nextStok = jenis === "Masuk" ? product.stok + qty : product.stok - qty;
    const updated = await this.updateProduct(productId, { stok: nextStok });
    if (!updated) return { ok: false, message: "Gagal memperbarui stok." };

    return { ok: true, product: updated };
  },

  // --- BARANG RUSAK ---
  async getDamagedItems() {
    const result = await damagedApi.list();
    return result.ok && Array.isArray(result.data) ? result.data : [];
  },

  async recordDamagedItem({ productId, jumlah, alasan, tanggal }) {
    const qty = Math.max(1, Number(jumlah) || 0);
    const product = await this.getProductById(productId);
    if (!product) return { ok: false, message: "Produk tidak ditemukan." };
    if (product.stok < qty) {
      return {
        ok: false,
        message: `Jumlah rusak (${qty}) melebihi stok tersedia (${product.stok}).`,
      };
    }

    const stokRes = await this.adjustStock(productId, "Keluar", qty);
    if (!stokRes.ok) return stokRes;

    const record = {
      tanggal: tanggal || new Date().toISOString().slice(0, 10),
      productId: String(productId),
      namaProduk: product.nama,
      jumlah: qty,
      alasan,
      estimasiKerugian: qty * (Number(product.hargaBeli) || 0),
    };

    const result = await damagedApi.create(record);
    return result.ok
      ? { ok: true, record: result.data }
      : { ok: false, message: result.message || "Gagal mencatat barang rusak." };
  },

  // --- PENJUALAN ---
  async getSales() {
    const result = await salesApi.list();
    return result.ok && Array.isArray(result.data) ? result.data : [];
  },

  async recordSale({ tanggal, metode, items }) {
    if (!items || items.length === 0) {
      return { ok: false, message: "Daftar barang transaksi masih kosong." };
    }

    const products = await this.getProducts();
    for (const item of items) {
      const prod = products.find((p) => String(p.id) === String(item.productId));
      if (!prod)
        return {
          ok: false,
          message: `Produk ${item.nama || item.productId} tidak ditemukan.`,
        };
      if (prod.stok < item.qty) {
        return {
          ok: false,
          message: `Stok ${prod.nama} tidak mencukupi (sisa ${prod.stok}).`,
        };
      }
    }

    let total = 0;
    let totalModal = 0;
    const detailItems = [];

    for (const item of items) {
      const prod = products.find((p) => String(p.id) === String(item.productId));
      await this.adjustStock(prod.id, "Keluar", item.qty);
      const sub = (Number(prod.hargaJual) || 0) * Number(item.qty);
      const mod = (Number(prod.hargaBeli) || 0) * Number(item.qty);
      total += sub;
      totalModal += mod;
      detailItems.push({
        productId: prod.id,
        nama: prod.nama,
        qty: Number(item.qty),
        hargaJual: Number(prod.hargaJual) || 0,
        hargaBeli: Number(prod.hargaBeli) || 0,
      });
    }

    const newSale = {
      tanggal: tanggal || new Date().toISOString().slice(0, 10),
      metode: metode || "Tunai",
      items: detailItems,
      total,
      totalModal,
    };

    const result = await salesApi.create(newSale);
    return result.ok
      ? { ok: true, sale: result.data }
      : { ok: false, message: result.message || "Gagal menyimpan penjualan." };
  },

  // --- UTANG PELANGGAN ---
  async getDebts() {
    const result = await debtsApi.list();
    return result.ok && Array.isArray(result.data) ? result.data : [];
  },

  async addDebt({ namaPelanggan, kontak, keterangan, totalUtang, tanggal }) {
    const record = {
      namaPelanggan: namaPelanggan.trim(),
      kontak: kontak?.trim() || "-",
      keterangan: keterangan?.trim() || "Belanja kebutuhan harian",
      tanggal: tanggal || new Date().toISOString().slice(0, 10),
      totalUtang: Math.max(1, Number(totalUtang) || 0),
      sudahDibayar: 0,
      riwayatBayar: [],
    };

    const result = await debtsApi.create(record);
    return result.ok ? result.data : null;
  },

  async payDebt(debtId, nominalBayar, catatan = "Pembayaran utang") {
    const list = await this.getDebts();
    const debt = list.find((d) => String(d.id) === String(debtId));
    if (!debt) return { ok: false, message: "Data utang tidak ditemukan." };

    const sudahDibayarLama = Number(debt.sudahDibayar) || 0;
    const totalUtang = Number(debt.totalUtang) || 0;
    const sisa = totalUtang - sudahDibayarLama;
    const bayar = Number(nominalBayar) || 0;

    if (bayar <= 0)
      return { ok: false, message: "Nominal pembayaran harus lebih dari 0." };
    if (bayar > sisa) {
      return {
        ok: false,
        message: `Nominal melebihi sisa utang (${formatRupiah(sisa)}).`,
      };
    }

    const riwayatBaru = Array.isArray(debt.riwayatBayar)
      ? [...debt.riwayatBayar]
      : [];
    riwayatBaru.unshift({
      tanggal: new Date().toISOString().slice(0, 10),
      nominal: bayar,
      catatan: catatan.trim() || "Pembayaran cicilan/pelunasan",
    });

    const result = await debtsApi.update(debtId, {
      sudahDibayar: sudahDibayarLama + bayar,
      riwayatBayar: riwayatBaru,
    });

    return result.ok
      ? { ok: true, debt: result.data }
      : { ok: false, message: result.message || "Gagal memperbarui utang." };
  },

  // --- KERANJANG PELANGGAN (localStorage) ---
  getCart() {
    return this._getList(STORAGE_KEYS.CART);
  },

  saveCart(cart) {
    this._saveList(STORAGE_KEYS.CART, cart);
    window.dispatchEvent(new Event("hesea-cart-updated"));
  },

  async addToCart(productId, qty = 1) {
    const product = await this.getProductById(productId);
    if (!product) return { ok: false, message: "Produk tidak ditemukan." };
    if (product.stok <= 0) {
      return { ok: false, message: "Maaf, stok produk ini sedang habis." };
    }

    const cart = this.getCart();
    const existing = cart.find(
      (item) => String(item.productId) === String(productId)
    );
    const currentQty = existing ? existing.qty : 0;

    if (currentQty + qty > product.stok) {
      return {
        ok: false,
        message: `Jumlah melebihi stok tersedia (${product.stok} tersedia).`,
      };
    }

    if (existing) {
      existing.qty += qty;
    } else {
      cart.push({ productId, qty });
    }

    this.saveCart(cart);
    return { ok: true, product };
  },

  async updateCartQty(productId, newQty) {
    const product = await this.getProductById(productId);
    if (!product) return;

    let cart = this.getCart();
    if (newQty <= 0) {
      cart = cart.filter((item) => String(item.productId) !== String(productId));
    } else {
      const clamped = Math.min(newQty, product.stok);
      const item = cart.find((c) => String(c.productId) === String(productId));
      if (item) item.qty = clamped;
    }
    this.saveCart(cart);
  },

  removeFromCart(productId) {
    const cart = this.getCart().filter(
      (item) => String(item.productId) !== String(productId)
    );
    this.saveCart(cart);
  },

  clearCart() {
    this.saveCart([]);
  },

  // --- PESANAN ONLINE (SELF-PICKUP) ---
  async getOrders() {
    const result = await ordersApi.list();
    return result.ok && Array.isArray(result.data) ? result.data : [];
  },

  async createOnlineOrder({ namaPelanggan, noWhatsapp, metodePembayaran }) {
    const cart = this.getCart();
    if (cart.length === 0) {
      return { ok: false, message: "Keranjang pesanan masih kosong." };
    }

    const products = await this.getProducts();
    const orderItems = [];
    let total = 0;

    for (const c of cart) {
      const prod = products.find((p) => String(p.id) === String(c.productId));
      if (!prod || prod.stok < c.qty) {
        return {
          ok: false,
          message: `Stok produk "${prod ? prod.nama : c.productId}" tidak mencukupi.`,
        };
      }
      orderItems.push({
        productId: prod.id,
        nama: prod.nama,
        qty: c.qty,
        hargaJual: Number(prod.hargaJual) || 0,
      });
      total += (Number(prod.hargaJual) || 0) * Number(c.qty);
    }

    const newOrder = {
      tanggal: new Date().toISOString(),
      namaPelanggan: namaPelanggan.trim(),
      noWhatsapp: noWhatsapp.trim(),
      metodePembayaran,
      status: "Baru",
      stokSudahDipotong: false,
      items: orderItems,
      total,
    };

    const result = await ordersApi.create(newOrder);
    if (!result.ok) {
      return { ok: false, message: result.message || "Gagal membuat pesanan." };
    }

    this.clearCart();
    return { ok: true, order: result.data };
  },

  async updateOrderStatus(orderId, newStatus) {
    const orders = await this.getOrders();
    const order = orders.find((o) => String(o.id) === String(orderId));
    if (!order) return { ok: false, message: "Pesanan tidak ditemukan." };

    let stokSudahDipotong = Boolean(order.stokSudahDipotong);
    const statusPotongStok = ["Diproses", "Siap Diambil", "Selesai"];

    if (statusPotongStok.includes(newStatus) && !stokSudahDipotong) {
      for (const item of order.items || []) {
        const prod = await this.getProductById(item.productId);
        if (prod && prod.stok < item.qty) {
          return {
            ok: false,
            message: `Stok ${prod.nama} tidak cukup untuk memproses pesanan ini.`,
          };
        }
      }
      for (const item of order.items || []) {
        await this.adjustStock(item.productId, "Keluar", item.qty);
      }
      stokSudahDipotong = true;
    }

    const result = await ordersApi.updateStatus(orderId, {
      status: newStatus,
      stokSudahDipotong,
    });

    return result.ok
      ? { ok: true, order: result.data }
      : { ok: false, message: result.message || "Gagal memperbarui status pesanan." };
  },
};
