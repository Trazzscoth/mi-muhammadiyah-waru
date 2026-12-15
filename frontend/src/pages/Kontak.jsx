import { useState } from "react";
import { useAmbil } from "../useAmbil";
import { API_URL, useJudul } from "../util";

const AWAL = { nama: "", email: "", subjek: "", pesan: "" };

export default function Kontak() {
  useJudul("Kontak");
  const profil = useAmbil("/api/profil/");
  const [isi, setIsi] = useState(AWAL);
  const [errors, setErrors] = useState({});
  const [umum, setUmum] = useState("");
  const [sukses, setSukses] = useState(false);
  const [kirim, setKirim] = useState(false);

  const ubah = (e) => setIsi({ ...isi, [e.target.name]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    setKirim(true);
    setErrors({});
    setUmum("");
    setSukses(false);
    try {
      const res = await fetch(`${API_URL}/api/pesan/`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(isi),
      });
      if (res.status === 201) {
        setIsi(AWAL);
        setSukses(true);
      } else if (res.status === 400) {
        setErrors(await res.json());
      } else if (res.status === 429) {
        setUmum("Terlalu banyak pesan dikirim. Coba lagi beberapa saat lagi.");
      } else {
        setUmum(`Pesan gagal dikirim (HTTP ${res.status}).`);
      }
    } catch {
      setUmum("API tidak dapat diakses. Periksa koneksi lalu coba lagi.");
    } finally {
      setKirim(false);
    }
  };

  const p = profil.data;

  const Kolom = ({ nama, label, area }) => (
    <label className="kolom">
      <span>{label}</span>
      {area ? (
        <textarea name={nama} value={isi[nama]} onChange={ubah} rows={5} required />
      ) : (
        <input name={nama} type={nama === "email" ? "email" : "text"} value={isi[nama]} onChange={ubah} required />
      )}
      {errors[nama] && <small className="galat">{errors[nama].join(" ")}</small>}
    </label>
  );

  return (
    <>
      <h1>Kontak</h1>
      <div className="dua-kolom">
        <section>
          <h2>Informasi</h2>
          {profil.loading && <p>Memuat...</p>}
          {profil.error && <p>Informasi kontak tidak dapat dimuat.</p>}
          {p && (
            <ul className="info-kontak">
              <li><strong>Alamat:</strong> {p.alamat || "belum tersedia"}</li>
              <li><strong>Telepon:</strong> {p.telepon || "belum tersedia"}</li>
              <li><strong>Email:</strong> {p.email || "belum tersedia"}</li>
              <li><strong>Jam layanan:</strong> {p.jam_layanan || "belum tersedia"}</li>
            </ul>
          )}
        </section>

        <section>
          <h2>Kirim Pesan</h2>
          {sukses && <p className="sukses">Pesan terkirim. Terima kasih!</p>}
          {umum && <p className="galat">{umum}</p>}
          <form onSubmit={submit} noValidate={false} className="form-kontak">
            {Kolom({ nama: "nama", label: "Nama" })}
            {Kolom({ nama: "email", label: "Email" })}
            {Kolom({ nama: "subjek", label: "Subjek" })}
            {Kolom({ nama: "pesan", label: "Pesan (minimal 20 karakter)", area: true })}
            <button type="submit" disabled={kirim}>{kirim ? "Mengirim..." : "Kirim"}</button>
          </form>
        </section>
      </div>
    </>
  );
}
