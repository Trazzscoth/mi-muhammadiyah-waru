import { useEffect } from "react";

const SELEKTOR_REVEAL = [
  ".angka-item",
  ".bagian > h2",
  ".bagian > p",
  ".bagian > ol > li",
  ".bagian > ul:not(.daftar-agenda) > li",
  ".kartu",
  ".kartu-tautan",
  ".daftar-agenda li",
  ".info-kontak li",
  ".dua-kolom > section",
  ".form-cari",
  ".form-kontak",
  ".paginasi",
  ".kotak-masuk",
  ".gambar-detail",
  ".pesan",
  ".geser-x",
  "article > h1",
  "article > small",
  "article > .teks-panjang",
  ".footer-isi > div",
].join(", ");

export function useEfekGulir(lokasiKey) {
  useEffect(() => {
    const kurangiGerak = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const akar = document.documentElement;
    const header = document.querySelector(".header");

    // 1. Progres gulir & efek kaca header saat digulir + paralaks ringan hero
    let rafId = 0;
    const perbaruiGulir = () => {
      rafId = 0;
      const y = window.scrollY || 0;
      const maks = Math.max(1, akar.scrollHeight - window.innerHeight);
      const progres = Math.min(1, Math.max(0, y / maks));
      akar.style.setProperty("--gulir-progres", progres.toFixed(4));

      if (header) {
        header.classList.toggle("digulir", y > 24);
      }

      if (!kurangiGerak) {
        const heroGambar = document.querySelector(".hero-gambar");
        if (heroGambar && y < 700) {
          heroGambar.style.setProperty("--geser-hero", `${Math.round(y * 0.14)}px`);
        }
      }
    };

    const saatGulir = () => {
      if (!rafId) rafId = window.requestAnimationFrame(perbaruiGulir);
    };

    perbaruiGulir();
    window.addEventListener("scroll", saatGulir, { passive: true });
    window.addEventListener("resize", saatGulir, { passive: true });

    // 2. Animasi muncul saat digulir (mendukung konten async & perpindahan halaman)
    if (kurangiGerak || !("IntersectionObserver" in window)) {
      return () => {
        window.removeEventListener("scroll", saatGulir);
        window.removeEventListener("resize", saatGulir);
        if (rafId) window.cancelAnimationFrame(rafId);
      };
    }

    const sudahDiamati = new WeakSet();
    const timerSelesai = new Set();
    const aktif = new Set();

    const selesaikan = (el) => {
      aktif.delete(el);
      el.classList.remove("muncul-gulir", "tampil");
      el.style.removeProperty("--tunda");
    };

    const tampilkan = (el) => {
      if (!el.classList.contains("muncul-gulir") || el.classList.contains("tampil")) return;
      el.classList.add("tampil");
      const tunda = parseInt(el.style.getPropertyValue("--tunda"), 10) || 0;
      const id = window.setTimeout(() => {
        timerSelesai.delete(id);
        selesaikan(el);
      }, tunda + 780);
      timerSelesai.add(id);
    };

    const io = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            io.unobserve(entry.target);
            tampilkan(entry.target);
          }
        }
      },
      { threshold: 0.08, rootMargin: "0px 0px -28px 0px" }
    );

    const pindai = (akarNode) => {
      if (!akarNode || !akarNode.querySelectorAll) return;
      const kandidat = [];
      if (akarNode.matches?.(SELEKTOR_REVEAL)) kandidat.push(akarNode);
      kandidat.push(...akarNode.querySelectorAll(SELEKTOR_REVEAL));

      const hitungPerInduk = new WeakMap();
      for (const el of kandidat) {
        if (sudahDiamati.has(el) || el.dataset.gulirSelesai === "1") continue;
        // Hindari animasi ganda jika induknya sudah ikut dianimasikan
        if (el.parentElement?.closest(".muncul-gulir")) continue;
        sudahDiamati.add(el);

        const induk = el.parentElement || document.body;
        const urutan = hitungPerInduk.get(induk) || 0;
        hitungPerInduk.set(induk, urutan + 1);
        const tundaMs = Math.min(urutan, 6) * 65;

        el.style.setProperty("--tunda", `${tundaMs}ms`);
        el.classList.add("muncul-gulir");
        aktif.add(el);
        if (el.closest(".footer")) el.dataset.gulirSelesai = "1";
        io.observe(el);
      }
    };

    const areaKonten = document.querySelector(".konten");
    const areaFooter = document.querySelector(".footer");
    pindai(areaKonten);
    pindai(areaFooter);

    const mo = new MutationObserver((mutations) => {
      let adaBaru = false;
      for (const m of mutations) {
        if (m.addedNodes.length > 0) {
          adaBaru = true;
          for (const node of m.addedNodes) {
            if (node.nodeType === 1) pindai(node);
          }
        }
      }
      if (adaBaru) saatGulir();
    });

    if (areaKonten) mo.observe(areaKonten, { childList: true, subtree: true });

    // Pastikan progres gulir terhitung ulang setelah layout stabil
    const idCek = window.setTimeout(perbaruiGulir, 180);

    return () => {
      window.removeEventListener("scroll", saatGulir);
      window.removeEventListener("resize", saatGulir);
      if (rafId) window.cancelAnimationFrame(rafId);
      window.clearTimeout(idCek);
      for (const id of timerSelesai) window.clearTimeout(id);
      timerSelesai.clear();
      for (const el of Array.from(aktif)) selesaikan(el);
      io.disconnect();
      mo.disconnect();
    };
  }, [lokasiKey]);
}
