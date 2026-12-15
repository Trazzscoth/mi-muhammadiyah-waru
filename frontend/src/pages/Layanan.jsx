import { Link } from "react-router-dom";
import { useAmbil } from "../useAmbil";
import { useJudul } from "../util";
import Status from "../components/Status";

export default function Layanan() {
  useJudul("Layanan");
  const { data, loading, error } = useAmbil("/api/layanan/");

  return (
    <>
      <h1>Layanan &amp; Program</h1>
      <Status loading={loading} error={error} kosong={data?.length === 0} />
      <div className="grid-kartu lebar">
        {(data ?? []).map((l) => (
          <Link key={l.id} to={`/layanan/${l.slug}`} className="kartu-tautan">
            {l.gambar && <img src={l.gambar} alt={l.nama} className="sampul" />}
            <strong>{l.nama}</strong>
            <span>{l.ringkasan}</span>
          </Link>
        ))}
      </div>
    </>
  );
}
