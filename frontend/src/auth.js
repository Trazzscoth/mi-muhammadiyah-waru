import { API_URL } from "./util";

// Token disimpan di sessionStorage: hilang saat tab ditutup, tidak ikut terkirim
// otomatis ke server (beda dengan cookie). Risikonya: bisa dibaca script yang
// berjalan di halaman (XSS), jadi jangan pernah menampilkan HTML mentah dari user.
const KEY_ACCESS = "access";
const KEY_REFRESH = "refresh";

export class SesiBerakhir extends Error {}

export function adaToken() {
  return !!sessionStorage.getItem(KEY_ACCESS);
}

export function logout() {
  sessionStorage.removeItem(KEY_ACCESS);
  sessionStorage.removeItem(KEY_REFRESH);
}

export async function login(username, password) {
  const res = await fetch(`${API_URL}/api/auth/token/`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ username, password }),
  });
  if (res.status === 401) throw new Error("Username atau password salah.");
  if (!res.ok) throw new Error(`Login gagal (HTTP ${res.status}).`);
  const data = await res.json();
  sessionStorage.setItem(KEY_ACCESS, data.access);
  sessionStorage.setItem(KEY_REFRESH, data.refresh);
}

// Access token cepat kedaluwarsa (default 5 menit). Coba perpanjang pakai refresh token.
async function perpanjang() {
  const refresh = sessionStorage.getItem(KEY_REFRESH);
  if (!refresh) return false;
  const res = await fetch(`${API_URL}/api/auth/token/refresh/`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ refresh }),
  });
  if (!res.ok) return false;
  const data = await res.json();
  sessionStorage.setItem(KEY_ACCESS, data.access);
  return true;
}

// fetch ke endpoint kelola dengan token. Kalau token habis: perpanjang sekali,
// kalau tetap gagal lempar SesiBerakhir.
export async function apiKelola(path, options = {}) {
  const kirim = () =>
    fetch(`${API_URL}${path}`, {
      ...options,
      headers: {
        ...(options.headers || {}),
        Authorization: `Bearer ${sessionStorage.getItem(KEY_ACCESS)}`,
      },
    });

  let res = await kirim();
  if (res.status === 401 && (await perpanjang())) res = await kirim();
  if (res.status === 401) {
    logout();
    throw new SesiBerakhir();
  }
  return res;
}
