import { Link, useParams } from "react-router-dom";
import { useAmbil } from "../useAmbil";
import { useJudul, tanggal } from "../util";
import Status from "../components/Status";

export default function BeritaDetail() {
  const { slug } = useParams();
  const { data, loading, error } = useAmbil(`/api/berita/${slug}/`);
  const lain = useAmbil("/api/berita/?page=1");
  useJudul(data?.judul);

  if (loading || error) return <Status loading={loading} error={error} />;

  const lainnya = (lain.data?.results ?? []).filter((b) => b.slug !== slug).slice(0, 3);

  return (
    <>
      <p><Link to="/berita">&larr; Semua berita</Link></p>
      <article>
        <h1>{data.judul}</h1>
        <small>{tanggal(data.tanggal_terbit)}</small>
        {data.gambar_sampul && (
          <img src={data.gambar_sampul} alt={data.judul} className="gambar-detail" />
        )}
        <p className="teks-panjang">{data.isi}</p>
      </article>

      {lainnya.length > 0 && (
        <section className="bagian">
          <h2>Berita Lainnya</h2>
          <ul>
            {lainnya.map((b) => (
              <li key={b.id}><Link to={`/berita/${b.slug}`}>{b.judul}</Link></li>
            ))}
          </ul>
        </section>
      )}
    </>
  );
}
