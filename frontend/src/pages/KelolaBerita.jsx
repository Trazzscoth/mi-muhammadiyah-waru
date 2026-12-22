import { useCallback, useEffect, useState } from "react";
import { apiKelola } from "../auth";
import { tanggal } from "../util";

const pad = (n) => String(n).padStart(2, "0");
function keInputLokal(iso) {
  const d = iso ? new Date(iso) : new Date();
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

const KOSONG = { judul: "", ringkasan: "", isi: "", status: "draf", tanggal_terbit: keInputLokal(), file: null };

export default function KelolaBerita({ tangani }) {
  const [halaman, setHalaman] = useState(1);
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [form, setForm] = useState(null); // null = tertutup, {slug?, ...isi}
  const [errors, setErrors] = useState({});
  const [simpan, setSimpan] = useState(false);

  const muat = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const res = await apiKelola(`/api/kelola/berita/?page=${halaman}`);
      if (res.status === 403) throw new Error("Akun ini bukan staf, tidak boleh mengelola berita.");
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      setData(await res.json());
    } catch (err) {
      if (!tangani(err)) setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [halaman, tangani]);

  useEffect(() => { muat(); }, [muat]);

  const ubahIsi = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const buka = (b) =>
    setForm(
      b
        ? { slug: b.slug, judul: b.judul, ringkasan: b.ringkasan, isi: b.isi, status: b.status,
            tanggal_terbit: keInputLokal(b.tanggal_terbit), file: null, sampul: b.gambar_sampul }
        : { ...KOSONG, tanggal_terbit: keInputLokal() }
    );

  const kirim = async (e) => {
    e.preventDefault();
    setSimpan(true);
    setErrors({});
    const fd = new FormData();
    fd.append("judul", form.judul);
    fd.append("ringkasan", form.ringkasan);
    fd.append("isi", form.isi);
    fd.append("status", form.status);
    fd.append("tanggal_terbit", new Date(form.tanggal_terbit).toISOString());
    if (form.file) fd.append("gambar_sampul", form.file); // jangan kirim kalau tidak diganti
    try {
      const res = await apiKelola(
        form.slug ? `/api/kelola/berita/${form.slug}/` : "/api/kelola/berita/",
        { method: form.slug ? "PATCH" : "POST", body: fd } // Content-Type diatur browser
      );
      if (res.status === 400) return setErrors(await res.json());
      if (!res.ok) return setErrors({ umum: [`Gagal menyimpan (HTTP ${res.status}).`] });
      setForm(null);
      muat();
    } catch (err) {
      if (!tangani(err)) setErrors({ umum: ["API tidak dapat diakses."] });
    } finally {
      setSimpan(false);
    }
  };

  const hapus = async (b) => {
    if (!window.confirm(`Hapus berita "${b.judul}"?`)) return;
    try {
      const res = await apiKelola(`/api/kelola/berita/${b.slug}/`, { method: "DELETE" });
      if (!res.ok) return setError(`Gagal menghapus (HTTP ${res.status}).`);
      if (data.results.length === 1 && halaman > 1) setHalaman(halaman - 1);
      else muat();
    } catch (err) {
      if (!tangani(err)) setError("API tidak dapat diakses.");
    }
  };

  const galat = (k) => errors[k] && <small className="galat">{errors[k].join(" ")}</small>;
  const totalHalaman = data ? Math.max(1, Math.ceil(data.count / 6)) : 1;

  if (form) {
    return (
      <form onSubmit={kirim} className="form-kontak">
        <h2>{form.slug ? "Ubah Berita" : "Tambah Berita"}</h2>
        {errors.umum && <p className="galat">{errors.umum.join(" ")}</p>}
        <label className="kolom"><span>Judul</span>
          <input name="judul" value={form.judul} onChange={ubahIsi} required />{galat("judul")}</label>
        <label className="kolom"><span>Ringkasan</span>
          <input name="ringkasan" value={form.ringkasan} onChange={ubahIsi} />{galat("ringkasan")}</label>
        <label className="kolom"><span>Isi</span>
          <textarea name="isi" rows={8} value={form.isi} onChange={ubahIsi} required />{galat("isi")}</label>
        <label className="kolom"><span>Status</span>
          <select name="status" value={form.status} onChange={ubahIsi}>
            <option value="draf">Draf (belum tampil di website)</option>
            <option value="terbit">Terbit</option>
          </select>{galat("status")}</label>
        <label className="kolom"><span>Tanggal terbit</span>
          <input type="datetime-local" name="tanggal_terbit" value={form.tanggal_terbit} onChange={ubahIsi} required />
          {galat("tanggal_terbit")}</label>
        <label className="kolom"><span>Gambar sampul (opsional, maks. 4 MB)</span>
          {form.sampul && !form.file && <img src={form.sampul} alt="" className="sampul kecil" />}
          <input type="file" accept="image/*"
            onChange={(e) => {
              const f = e.target.files[0];
              if (f && f.size > 4 * 1024 * 1024) { alert("Ukuran gambar maksimal 4 MB."); e.target.value = ""; return; }
              setForm({ ...form, file: f || null });
            }} />
          {galat("gambar_sampul")}</label>
        <div className="baris-tombol">
          <button type="submit" disabled={simpan}>{simpan ? "Menyimpan..." : "Simpan"}</button>
          <button type="button" className="sekunder" onClick={() => { setForm(null); setErrors({}); }}>Batal</button>
        </div>
      </form>
    );
  }

  return (
    <>
      <div className="baris-judul">
        <h2>Daftar Berita</h2>
        <button onClick={() => buka(null)}>+ Tambah Berita</button>
      </div>
      {loading && <p>Memuat...</p>}
      {error && <p className="galat">{error}</p>}
      {data && data.results.length === 0 && <p className="kosong">Belum ada berita.</p>}
      {data && data.results.length > 0 && (
        <div className="geser-x">
          <table className="tabel">
            <thead><tr><th>Judul</th><th>Status</th><th>Tanggal</th><th>Aksi</th></tr></thead>
            <tbody>
              {data.results.map((b) => (
                <tr key={b.id}>
                  <td>{b.judul}</td>
                  <td><span className={`lencana ${b.status}`}>{b.status === "terbit" ? "Terbit" : "Draf"}</span></td>
                  <td>{tanggal(b.tanggal_terbit)}</td>
                  <td className="aksi">
                    <button className="sekunder" onClick={() => buka(b)}>Ubah</button>
                    <button className="bahaya" onClick={() => hapus(b)}>Hapus</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      {data && totalHalaman > 1 && (
        <nav className="paginasi">
          <button disabled={!data.previous} onClick={() => setHalaman(halaman - 1)}>&larr; Sebelumnya</button>
          <span>Halaman {halaman} dari {totalHalaman}</span>
          <button disabled={!data.next} onClick={() => setHalaman(halaman + 1)}>Berikutnya &rarr;</button>
        </nav>
      )}
    </>
  );
}
