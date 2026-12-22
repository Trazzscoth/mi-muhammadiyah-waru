import { useCallback, useEffect, useState } from "react";
import { apiKelola } from "../auth";
import { waktu } from "../util";

export default function KelolaPesan({ tangani }) {
  const [pesan, setPesan] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const muat = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const res = await apiKelola("/api/kelola/pesan/");
      if (res.status === 403) throw new Error("Akun ini bukan staf, tidak boleh melihat pesan.");
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const d = await res.json();
      setPesan(Array.isArray(d) ? d : d.results);
    } catch (err) {
      if (!tangani(err)) setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [tangani]);

  useEffect(() => { muat(); }, [muat]);

  const tandai = async (p) => {
    try {
      const res = await apiKelola(`/api/kelola/pesan/${p.id}/`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ sudah_dibaca: true }),
      });
      if (!res.ok) return setError(`Gagal menandai (HTTP ${res.status}).`);
      setPesan(pesan.map((x) => (x.id === p.id ? { ...x, sudah_dibaca: true } : x)));
    } catch (err) {
      if (!tangani(err)) setError("API tidak dapat diakses.");
    }
  };

  const belum = (pesan ?? []).filter((p) => !p.sudah_dibaca).length;

  return (
    <>
      <h2>Pesan Masuk {pesan && <small>({belum} belum dibaca)</small>}</h2>
      {loading && <p>Memuat...</p>}
      {error && <p className="galat">{error}</p>}
      {pesan && pesan.length === 0 && <p className="kosong">Belum ada pesan.</p>}
      <div className="daftar-pesan">
        {(pesan ?? []).map((p) => (
          <article key={p.id} className={p.sudah_dibaca ? "pesan" : "pesan baru"}>
            <header>
              <strong>{p.subjek}</strong>
              {!p.sudah_dibaca && <span className="lencana terbit">Baru</span>}
            </header>
            <small>{p.nama} &lt;{p.email}&gt; &middot; {waktu(p.waktu_kirim)}</small>
            <p className="teks-panjang">{p.pesan}</p>
            {!p.sudah_dibaca && <button className="sekunder" onClick={() => tandai(p)}>Tandai sudah dibaca</button>}
          </article>
        ))}
      </div>
    </>
  );
}
