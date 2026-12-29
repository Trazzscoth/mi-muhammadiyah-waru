import { useEffect, useRef, useState } from "react";
import { Link, NavLink, Outlet, useLocation } from "react-router-dom";
import { useAmbil } from "../useAmbil";
import { useEfekGulir } from "../useEfekGulir";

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
  const headerRef = useRef(null);
  const { pathname, hash } = useLocation();
  const profil = useAmbil("/api/profil/");
  const tautan = useAmbil("/api/tautan/");
  const p = profil.data;

  useEfekGulir(pathname);

  // Tutup menu & gulir ke atas saat berpindah halaman.
  useEffect(() => {
    setBuka(false);
    if (!hash) window.scrollTo({ top: 0, behavior: "smooth" });
  }, [pathname, hash]);

  // Tutup menu mobile saat menekan Escape atau klik di luar header.
  useEffect(() => {
    if (!buka) return;
    const saatKey = (e) => {
      if (e.key === "Escape") setBuka(false);
    };
    const saatKlik = (e) => {
      if (headerRef.current && !headerRef.current.contains(e.target)) {
        setBuka(false);
      }
    };
    document.addEventListener("keydown", saatKey);
    document.addEventListener("pointerdown", saatKlik);
    return () => {
      document.removeEventListener("keydown", saatKey);
      document.removeEventListener("pointerdown", saatKlik);
    };
  }, [buka]);

  return (
    <div className="halaman">
      <header ref={headerRef} className={`header${buka ? " menu-aktif" : ""}`}>
        <div className="wadah header-isi">
          <NavLink to="/" className="merek">
            <img
              src="/muhammadiyah.svg"
              alt="Logo Muhammadiyah"
              width="40"
              height="40"
              className="merek-logo"
            />
            <span>{p ? p.nama_singkat : "Memuat..."}</span>
          </NavLink>
          <button
            type="button"
            className={`tombol-menu${buka ? " aktif" : ""}`}
            onClick={() => setBuka(!buka)}
            aria-label={buka ? "Tutup menu" : "Buka menu"}
            aria-expanded={buka}
            aria-controls="navigasi-utama"
          >
            <span aria-hidden="true" />
            <span aria-hidden="true" />
            <span aria-hidden="true" />
          </button>
          <nav
            id="navigasi-utama"
            className={buka ? "menu terbuka" : "menu"}
            aria-label="Navigasi utama"
          >
            {MENU.map((m, i) => (
              <NavLink
                key={m.to}
                to={m.to}
                end={m.end}
                style={{ "--i": i }}
                onClick={() => setBuka(false)}
              >
                {m.label}
              </NavLink>
            ))}
          </nav>
        </div>
        <div className="bilah-progres" aria-hidden="true" />
      </header>

      <div
        className={`latar-menu${buka ? " terbuka" : ""}`}
        aria-hidden="true"
        onClick={() => setBuka(false)}
      />

      <main className="wadah konten">
        <div key={pathname} className="transisi-halaman">
          <Outlet />
        </div>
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