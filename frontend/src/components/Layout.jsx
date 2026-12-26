import { useState } from "react";
import { Link, NavLink, Outlet } from "react-router-dom";
import { useAmbil } from "../useAmbil";

const MENU = [
  { to: "/", label: "Beranda", end: true },
  { to: "/profil", label: "Profil" },
  { to: "/layanan", label: "Layanan" },
  { to: "/berita", label: "Berita" },
  { to: "/agenda", label: "Agenda" },
  { to: "/kontak", label: "Kontak" },
];

export default function Layout() {
  const [buka, setBuka] = useState(false);
  const profil = useAmbil("/api/profil/");
  const tautan = useAmbil("/api/tautan/");
  const p = profil.data;

  return (
    <div className="halaman">
      <header className="header">
        <div className="wadah header-isi">
          <NavLink to="/" className="merek" style={{ display: "flex", alignItems: "center", gap: 8 }}>
            <img src="/muhammadiyah.svg" alt="Logo Muhammadiyah" width="40" height="40"
              style={{ objectFit: "contain", background: "#fff", borderRadius: "50%", padding: 2 }} />
            {p ? p.nama_singkat : "Memuat..."}
          </NavLink>
          <button className="tombol-menu" onClick={() => setBuka(!buka)} aria-label="Buka menu">☰</button>
          <nav className={buka ? "menu terbuka" : "menu"}>
            {MENU.map((m) => (
              <NavLink key={m.to} to={m.to} end={m.end} onClick={() => setBuka(false)}>
                {m.label}
              </NavLink>
            ))}
          </nav>
        </div>
      </header>

      <main className="wadah konten">
        <Outlet />
      </main>

      <footer className="footer">
        <div className="wadah footer-isi">
          <div>
            <strong>{p ? p.nama : "..."}</strong>
            {p?.alamat && <p>{p.alamat}</p>}
            {p?.telepon && <p>Telp: {p.telepon}</p>}
            {p?.email && <p>Email: {p.email}</p>}
          </div>
          <div>
            <strong>Tautan terkait</strong>
            {tautan.error && <p>Tautan tidak dapat dimuat.</p>}
            <ul>
              {(tautan.data ?? []).map((t) => (
                <li key={t.id}><a href={t.url} target="_blank" rel="noreferrer">{t.nama}</a></li>
              ))}
            </ul>
          </div>
        </div>
        <p className="wadah catatan">
          <Link to="/masuk">Masuk pengurus</Link> &middot;{" "}
          Website ini dibuat untuk tugas kuliah Pemrograman Web berbasis Framework, bukan website resmi {p ? p.nama : "organisasi"}.
        </p>
        <p className="wadah catatan">
          Logo Muhammadiyah: K. H. Siradj Dahlan, vektor oleh Hibensis, via{" "}
          <a href="https://commons.wikimedia.org/wiki/File:Muhammadiyah.svg" target="_blank" rel="noreferrer">Wikimedia Commons</a>,
          lisensi CC BY-SA 4.0
        </p>
      </footer>
    </div>
  );
}