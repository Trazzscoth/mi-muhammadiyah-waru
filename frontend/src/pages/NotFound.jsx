import { Link } from "react-router-dom";
import { useJudul } from "../util";

export default function NotFound() {
  useJudul("Halaman tidak ditemukan");
  return (
    <>
      <h1>404</h1>
      <p>Halaman yang kamu cari tidak ditemukan.</p>
      <Link to="/">Kembali ke beranda</Link>
    </>
  );
}
