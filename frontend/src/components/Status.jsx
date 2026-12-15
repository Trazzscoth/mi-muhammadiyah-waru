import { Link } from "react-router-dom";

// Menampilkan state loading / error / 404 yang seragam di semua halaman.
export default function Status({ loading, error, kosong }) {
  if (loading) return <p>Memuat...</p>;
  if (error === "HTTP 404") {
    return (
      <>
        <h1>404</h1>
        <p>Data yang kamu cari tidak ditemukan.</p>
        <Link to="/">Kembali ke beranda</Link>
      </>
    );
  }
  if (error) return <p>API sedang tidak dapat diakses ({error}). Coba lagi nanti.</p>;
  if (kosong) return <p className="kosong">Belum tersedia.</p>;
  return null;
}
