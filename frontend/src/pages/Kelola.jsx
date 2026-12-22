import { useCallback, useState } from "react";
import { Navigate, useNavigate } from "react-router-dom";
import { adaToken, logout, SesiBerakhir } from "../auth";
import { useJudul } from "../util";
import KelolaBerita from "./KelolaBerita";
import KelolaPesan from "./KelolaPesan";

export default function Kelola() {
  useJudul("Dasbor Pengurus");
  const navigate = useNavigate();
  const [tab, setTab] = useState("berita");

  const keluar = useCallback(
    (pesan) => {
      logout();
      navigate("/masuk", { replace: true, state: pesan ? { pesan } : null });
    },
    [navigate]
  );

  // Dipakai komponen anak: kalau sesi habis, kembali ke halaman masuk.
  const tangani = useCallback(
    (err) => {
      if (err instanceof SesiBerakhir) {
        keluar("Sesi berakhir, silakan masuk lagi.");
        return true;
      }
      return false;
    },
    [keluar]
  );

  if (!adaToken()) return <Navigate to="/masuk" replace />;

  return (
    <>
      <div className="baris-judul">
        <h1>Dasbor Pengurus</h1>
        <button onClick={() => keluar()}>Keluar</button>
      </div>

      <div className="tab">
        <button className={tab === "berita" ? "aktif" : ""} onClick={() => setTab("berita")}>Berita</button>
        <button className={tab === "pesan" ? "aktif" : ""} onClick={() => setTab("pesan")}>Pesan Masuk</button>
      </div>

      {tab === "berita" ? <KelolaBerita tangani={tangani} /> : <KelolaPesan tangani={tangani} />}
    </>
  );
}
