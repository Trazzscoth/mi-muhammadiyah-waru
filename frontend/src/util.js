import { useEffect } from "react";

export const API_URL = import.meta.env.VITE_API_URL;

export function useJudul(judul) {
  useEffect(() => {
    document.title = judul ? `${judul} | MI Muhammadiyah Waru` : "MI Muhammadiyah Waru";
  }, [judul]);
}

export function tanggal(iso) {
  return new Date(iso).toLocaleDateString("id-ID", {
    day: "numeric", month: "long", year: "numeric",
  });
}

export function waktu(iso) {
  return new Date(iso).toLocaleString("id-ID", {
    day: "numeric", month: "long", year: "numeric",
    hour: "2-digit", minute: "2-digit",
  });
}
