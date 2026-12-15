import { useAmbil } from "../useAmbil";
import { useJudul, waktu } from "../util";
import Status from "../components/Status";

function Daftar({ judul, path }) {
  const { data, loading, error } = useAmbil(path);
  return (
    <section className="bagian">
      <h2>{judul}</h2>
      <Status loading={loading} error={error} kosong={data?.length === 0} />
      <ul className="daftar-agenda">
        {(data ?? []).map((a) => (
          <li key={a.id}>
            <strong>{a.nama}</strong>
            <span>{waktu(a.waktu_mulai)} &middot; {a.tempat}</span>
            {a.keterangan && <p>{a.keterangan}</p>}
          </li>
        ))}
      </ul>
    </section>
  );
}

export default function Agenda() {
  useJudul("Agenda");
  return (
    <>
      <h1>Agenda</h1>
      <Daftar judul="Akan Datang" path="/api/agenda/?waktu=akan-datang" />
      <Daftar judul="Sudah Terlaksana" path="/api/agenda/?waktu=selesai" />
    </>
  );
}
