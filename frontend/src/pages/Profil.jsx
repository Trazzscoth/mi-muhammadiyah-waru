import { useEffect } from "react";
import { useAmbil } from "../useAmbil";

function Bagian({ judul, isi }) {
  return (
    <section className="bagian">
      <h2>{judul}</h2>
      {isi ? <p className="teks-panjang">{isi}</p> : <p className="kosong">Belum tersedia.</p>}
    </section>
  );
}

function KartuPengurus({ orang }) {
  return (
    <div className="kartu">
      {orang.foto ? (
        <img src={orang.foto} alt={orang.nama} className="foto" />
      ) : (
        <div className="foto foto-kosong">{orang.nama.charAt(0)}</div>
      )}
      <strong>{orang.nama}</strong>
      <span>{orang.jabatan}</span>
      <small>{orang.periode}</small>
    </div>
  );
}

export default function Profil() {
  const profil = useAmbil("/api/profil/");
  const pengurus = useAmbil("/api/pengurus/");

  useEffect(() => {
    document.title = "Profil | MI Muhammadiyah Waru";
  }, []);

  if (profil.loading) return <p>Memuat profil...</p>;
  if (profil.error) return <p>API tidak dapat diakses: {profil.error}</p>;

  const p = profil.data;

  return (
    <>
      <h1>Profil {p.nama_singkat}</h1>
      <p className="kosong">Di bawah naungan {p.organisasi_induk}</p>
      <Bagian judul="Tentang" isi={p.tentang} />
      <Bagian judul="Sejarah" isi={p.sejarah} />
      <Bagian judul="Visi" isi={p.visi} />
      <section className="bagian">
        <h2>Misi</h2>
        {p.misi_list.length > 0 ? (
          <ol>{p.misi_list.map((m, i) => <li key={i}>{m}</li>)}</ol>
        ) : (
          <p className="kosong">Belum tersedia.</p>
        )}
      </section>
      <section className="bagian">
        <h2>Pengurus</h2>
        {pengurus.loading && <p>Memuat pengurus...</p>}
        {pengurus.error && <p>Pengurus tidak dapat dimuat: {pengurus.error}</p>}
        {pengurus.data && pengurus.data.length === 0 && <p className="kosong">Belum tersedia.</p>}
        <div className="grid-kartu">
          {(pengurus.data ?? []).map((o) => <KartuPengurus key={o.id} orang={o} />)}
        </div>
      </section>
    </>
  );
}
