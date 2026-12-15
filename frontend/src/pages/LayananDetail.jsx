import { Link, useParams } from "react-router-dom";
import { useAmbil } from "../useAmbil";
import { useJudul } from "../util";
import Status from "../components/Status";

export default function LayananDetail() {
  const { slug } = useParams();
  const { data, loading, error } = useAmbil(`/api/layanan/${slug}/`);
  useJudul(data?.nama);

  if (loading || error) return <Status loading={loading} error={error} />;

  return (
    <>
      <p><Link to="/layanan">&larr; Semua layanan</Link></p>
      <h1>{data.nama}</h1>
      {data.gambar && <img src={data.gambar} alt={data.nama} className="gambar-detail" />}
      <p><em>{data.ringkasan}</em></p>
      {data.deskripsi ? (
        <p className="teks-panjang">{data.deskripsi}</p>
      ) : (
        <p className="kosong">Deskripsi belum tersedia.</p>
      )}
    </>
  );
}
