import { useState } from "react";
import { NavLink, Outlet } from "react-router-dom";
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
          <NavLink to="/" className="merek">
            {p ? p.nama_singkat : "Memuat..."}
          </NavLink>
          <button
            className="tombol-menu"
            onClick={() => setBuka(!buka)}
            aria-label="Buka menu"
          >
            ☰
          </button>
          <nav className={buka ? "menu terbuka" : "menu"}>
            {MENU.map((m) => (
              <NavLink
                key={m.to}
                to={m.to}
                end={m.end}
                onClick={() => setBuka(false)}
              >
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
                <li key={t.id}>
                  <a href={t.url} target="_blank" rel="noreferrer">
                    {t.nama}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </div>
        <p className="wadah catatan">
          Website ini dibuat untuk tugas kuliah Pemrograman Berbasis Web
          Framework, bukan website resmi {p ? p.nama : "organisasi"}.
        </p>
      </footer>
    </div>
  );
}