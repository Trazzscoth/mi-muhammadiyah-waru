import { useState } from "react";
import { Navigate, useLocation, useNavigate } from "react-router-dom";
import { adaToken, login } from "../auth";
import { useJudul } from "../util";

export default function Masuk() {
  useJudul("Masuk");
  const navigate = useNavigate();
  const { state } = useLocation();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [galat, setGalat] = useState("");
  const [proses, setProses] = useState(false);

  if (adaToken()) return <Navigate to="/kelola" replace />;

  const submit = async (e) => {
    e.preventDefault();
    setProses(true);
    setGalat("");
    try {
      await login(username, password);
      navigate("/kelola", { replace: true });
    } catch (err) {
      setGalat(err.message.startsWith("Failed") ? "API tidak dapat diakses." : err.message);
    } finally {
      setProses(false);
    }
  };

  return (
    <div className="kotak-masuk">
      <h1>Masuk Pengurus</h1>
      {state?.pesan && <p className="galat">{state.pesan}</p>}
      {galat && <p className="galat">{galat}</p>}
      <form onSubmit={submit} className="form-kontak">
        <label className="kolom">
          <span>Username</span>
          <input value={username} onChange={(e) => setUsername(e.target.value)} required autoComplete="username" />
        </label>
        <label className="kolom">
          <span>Password</span>
          <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} required autoComplete="current-password" />
        </label>
        <button type="submit" disabled={proses}>{proses ? "Masuk..." : "Masuk"}</button>
      </form>
    </div>
  );
}
