import { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { useAmbil } from "../useAmbil";
import { useJudul, tanggal } from "../util";
import Status from "../components/Status";

const PER_HALAMAN = 6;

export default function Berita() {
  useJudul("Berita");
  const [params, setParams] = useSearchParams();
  const halaman = Number(params.get("page") || 1);
  const q = params.get("q") || "";
  const [input, setInput] = useState(q);

  // Kalau URL berubah (mis. tombol back), samakan isi kotak pencarian.
  useEffect(() => setInput(q), [q]);

  const query = new URLSearchParams({ page: halaman });
  if (q) query.set("search", q);
  const { data, loading, error } = useAmbil(`/api/berita/?${query}`);

  const cari = (e) => {
    e.preventDefault();
    const baru = {};
    if (input.trim()) baru.q = input.trim();
    setParams(baru); // kembali ke halaman 1
  };

  const pindah = (n) => {
    const baru = { page: n };
    if (q) baru.q = q;
    setParams(baru);
  };

  const totalHalaman = data ? Math.max(1, Math.ceil(data.count / PER_HALAMAN)) : 1;

  return (
    <>
      <h1>Berita</h1>

      <form onSubmit={cari} className="form-cari">
        <input
          type="search"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Cari berita..."
          aria-label="Cari berita"
        />
        <button type="submit">Cari</button>
      </form>

      <Status loading={loading} error={error} />
      {data && data.results.length === 0 && (
        <p className="kosong">{q ? `Tidak ada berita untuk "${q}".` : "Belum ada berita."}</p>
      )}

      <div className="grid-kartu lebar">
        {(data?.results ?? []).map((b) => (
          <Link key={b.id} to={`/berita/${b.slug}`} className="kartu-tautan">
            {b.gambar_sampul && <img src={b.gambar_sampul} alt={b.judul} className="sampul" />}
            <small>{tanggal(b.tanggal_terbit)}</small>
            <strong>{b.judul}</strong>
            <span>{b.ringkasan}</span>
          </Link>
        ))}
      </div>

      {data && totalHalaman > 1 && (
        <nav className="paginasi" aria-label="Halaman berita">
          <button disabled={!data.previous} onClick={() => pindah(halaman - 1)}>&larr; Sebelumnya</button>
          <span>Halaman {halaman} dari {totalHalaman}</span>
          <button disabled={!data.next} onClick={() => pindah(halaman + 1)}>Berikutnya &rarr;</button>
        </nav>
      )}
    </>
  );
}
