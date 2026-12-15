import { Link } from "react-router-dom";
import { useAmbil } from "../useAmbil";
import { useJudul, tanggal, waktu } from "../util";
import Status from "../components/Status";

export default function Beranda() {
  useJudul("Beranda");
  const profil = useAmbil("/api/profil/");
  const layanan = useAmbil("/api/layanan/");
  const berita = useAmbil("/api/berita/");
  const agenda = useAmbil("/api/agenda/?waktu=akan-datang");

  const p = profil.data;

  return (
    <>
      <section className="hero">
        {p?.gambar_utama && <img src={p.gambar_utama} alt={p.nama} className="hero-gambar" />}
        <div className="hero-teks">
          <h1>{p ? p.nama : "Memuat..."}</h1>
          {p?.tagline && <p className="tagline">{p.tagline}</p>}
          {profil.error && <p>API tidak dapat diakses ({profil.error}).</p>}
        </div>
      </section>

      {p && p.angka_penting.length > 0 && (
        <section className="angka">
          {p.angka_penting.map((a) => (
            <div key={a.label} className="angka-item">
              <strong>{a.nilai}</strong>
              <span>{a.label}</span>
            </div>
          ))}
        </section>
      )}

      <section className="bagian">
        <h2>Layanan &amp; Program</h2>
        <Status loading={layanan.loading} error={layanan.error} kosong={layanan.data?.length === 0} />
        <div className="grid-kartu lebar">
          {(layanan.data ?? []).slice(0, 3).map((l) => (
            <Link key={l.id} to={`/layanan/${l.slug}`} className="kartu-tautan">
              <strong>{l.nama}</strong>
              <span>{l.ringkasan}</span>
            </Link>
          ))}
        </div>
        <p><Link to="/layanan">Lihat semua layanan</Link></p>
      </section>

      <section className="bagian">
        <h2>Berita Terbaru</h2>
        <Status loading={berita.loading} error={berita.error} kosong={berita.data?.results.length === 0} />
        <div className="grid-kartu lebar">
          {(berita.data?.results ?? []).slice(0, 3).map((b) => (
            <Link key={b.id} to={`/berita/${b.slug}`} className="kartu-tautan">
              {b.gambar_sampul && <img src={b.gambar_sampul} alt={b.judul} className="sampul" />}
              <small>{tanggal(b.tanggal_terbit)}</small>
              <strong>{b.judul}</strong>
              <span>{b.ringkasan}</span>
            </Link>
          ))}
        </div>
        <p><Link to="/berita">Lihat semua berita</Link></p>
      </section>

      <section className="bagian">
        <h2>Agenda Mendatang</h2>
        <Status loading={agenda.loading} error={agenda.error} kosong={agenda.data?.length === 0} />
        <ul className="daftar-agenda">
          {(agenda.data ?? []).slice(0, 3).map((a) => (
            <li key={a.id}>
              <strong>{a.nama}</strong>
              <span>{waktu(a.waktu_mulai)} &middot; {a.tempat}</span>
            </li>
          ))}
        </ul>
        <p><Link to="/agenda">Lihat semua agenda</Link></p>
      </section>
    </>
  );
}
