import { Route, Routes } from "react-router-dom";
import Layout from "./components/Layout";
import Beranda from "./pages/Beranda";
import Profil from "./pages/Profil";
import Layanan from "./pages/Layanan";
import LayananDetail from "./pages/LayananDetail";
import Berita from "./pages/Berita";
import BeritaDetail from "./pages/BeritaDetail";
import Agenda from "./pages/Agenda";
import Kontak from "./pages/Kontak";
import NotFound from "./pages/NotFound";
import Masuk from "./pages/Masuk";
import Kelola from "./pages/Kelola";

export default function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route path="/" element={<Beranda />} />
        <Route path="/profil" element={<Profil />} />
        <Route path="/layanan" element={<Layanan />} />
        <Route path="/layanan/:slug" element={<LayananDetail />} />
        <Route path="/berita" element={<Berita />} />
        <Route path="/berita/:slug" element={<BeritaDetail />} />
        <Route path="/agenda" element={<Agenda />} />
        <Route path="/kontak" element={<Kontak />} />
        <Route path="/masuk" element={<Masuk />} />
        <Route path="/kelola" element={<Kelola />} />
        <Route path="*" element={<NotFound />} />
      </Route>
    </Routes>
  );
}
