const akar = document.documentElement;
const tombol = document.createElement("button");
tombol.type = "button";
tombol.className = "tombol-tema";
tombol.setAttribute("aria-label", "Ganti mode terang atau gelap");
function pasang(tema) {
  akar.dataset.tema = tema;
  tombol.textContent = tema === "gelap" ? "\u2600\uFE0F" : "\uD83C\uDF19";
  tombol.title = tema === "gelap" ? "Aktifkan mode terang" : "Aktifkan mode gelap";
}
let awal = window.matchMedia("(prefers-color-scheme: dark)").matches ? "gelap" : "terang";
try { awal = localStorage.getItem("tema") || awal; } catch {}
pasang(awal);
tombol.onclick = () => {
  const baru = akar.dataset.tema === "gelap" ? "terang" : "gelap";
  tombol.classList.remove("berputar");
  void tombol.offsetWidth;
  tombol.classList.add("berputar");
  pasang(baru);
  try { localStorage.setItem("tema", baru); } catch {}
};
document.body.appendChild(tombol);
