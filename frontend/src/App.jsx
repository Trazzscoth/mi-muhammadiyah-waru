import { Route, Routes } from "react-router-dom";
import Layout from "./components/Layout";

// Placeholder sementara. Nanti tiap halaman diganti isi sebenarnya.
function Segera({ judul }) {
  return <h1>{judul}</h1>;
}

function NotFound() {
  return (
    <>
      <h1>404</h1>
      <p>Halaman yang kamu cari tidak ditemukan.</p>
    </>
  );
}

export default function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route path="/" element={<Segera judul="Beranda" />} />
        <Route path="/profil" element={<Segera judul="Profil" />} />
        <Route path="/layanan" element={<Segera judul="Layanan" />} />
        <Route path="/berita" element={<Segera judul="Berita" />} />
        <Route path="/agenda" element={<Segera judul="Agenda" />} />
        <Route path="/kontak" element={<Segera judul="Kontak" />} />
        <Route path="*" element={<NotFound />} />
      </Route>
    </Routes>
  );
}