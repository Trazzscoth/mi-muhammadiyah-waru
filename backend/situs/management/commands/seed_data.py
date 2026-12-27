from datetime import datetime
from pathlib import Path

from django.core.files import File
from django.core.management.base import BaseCommand
from django.utils import timezone

from situs.models import Berita, Layanan, Profil, TautanTerkait

# Sumber setiap data dicatat di README.
FOTO_GEDUNG = Path(__file__).resolve().parents[2] / "seed_images" / "gedung.jpg"

PROFIL = {
    "nama": "MI Muhammadiyah Waru",
    "nama_singkat": "MIM Waru",
    "jenis": "aum_pendidikan",
    "organisasi_induk": "PCM Baki",
    "tagline": "Madrasahnya anak sholih-sholihah",
    "tentang": "MI Muhammadiyah Waru adalah madrasah ibtidaiyah swasta di Desa Waru, "
    "Kecamatan Baki, Kabupaten Sukoharjo. NPSN 60711700, terakreditasi A.",
    "sejarah": "MI Muhammadiyah Waru (MIM Waru) berdiri di bawah naungan Muhammadiyah "
    "sebagai jawaban atas kebutuhan masyarakat akan pendidikan yang memadukan ilmu agama "
    "dan ilmu pengetahuan umum. Madrasah ini didirikan oleh Muhammadiyah bersama para guru "
    "dan wali murid, lalu melakukan pembaruan metode pembelajaran, kurikulum, manajemen, "
    "serta keterlibatan wali murid.",
    "visi": "Menjadikan sekolah yang unggul dengan lulusan yang berprestasi, disiplin, "
    "berkarakter baik, inovatif, kreatif, dan siap berkarir",
    "misi": "\n".join([
        "Mewujudkan lingkungan pendidikan yang Islami dan berakhlak mulia.",
        "Mewujudkan budaya disiplin sekolah.",
        "Menumbuhkan semangat keunggulan dan kompetitif yang kreatif dan inovatif bagi seluruh warga sekolah.",
        "Mewujudkan kegiatan pendidikan yang bermutu dan inovatif berbasis proyek dan atau permasalahan terkini.",
        "Mewujudkan manajemen yang transparan, akuntabel, efektif, dan partisipatif.",
        "Menyiapkan lulusan yang siap berkarier.",
    ]),
    "alamat": "Jl. Diponegoro No. 23 RT 04 RW 05, Waru, Baki, Sukoharjo, Jawa Tengah",
    "telepon": "0271-7890684",
    "email": "info@mimwaru.sch.id",
    "angka_1_label": "Akreditasi",
    "angka_1_nilai": "A",
    "angka_2_label": "NPSN",
    "angka_2_nilai": "60711700",
    "angka_3_label": "SK Operasional",
    "angka_3_nilai": "1975",
}

LAYANAN = [
    ("Kegiatan Belajar Mengajar", "Kegiatan pembelajaran harian di madrasah."),
    ("Tadarus Al-Qur'an", "Pembiasaan tadarus Al-Qur'an setiap hari Jumat."),
    ("Senam Bersama", "Senam bersama setiap hari Selasa."),
    ("UKS", "Kegiatan Usaha Kesehatan Sekolah."),
    ("Kantin Sehat", "Kantin sehat di lingkungan sekolah."),
    ("Pengembangan Kompetensi Guru", "Kegiatan peningkatan kemampuan guru."),
]

BERITA = [
    ("Kwarcab HW Baki Juara Umum Ceria Pandu Athfal 2026", (2026, 9, 2),
     "Kwartir Cabang Hizbul Wathan Baki meraih Juara Umum Ceria Pandu Athfal 2026 di "
     "Lapangan Tepisari, Polokarto, Sukoharjo, pada 29 Agustus 2026. Kontingen Baki antara "
     "lain menjuarai lomba cerdas cermat dan K3 tenda. Sumber: mimwaru.sch.id"),
    ("MIM Waru Berkolaborasi dalam Safari Ramadhan", (2023, 4, 17),
     "MI Muhammadiyah Waru bekerja sama dengan SD Muhammadiyah PK Kottabarat Surakarta "
     "menggelar Safari Ramadhan bertema kolaborasi dan berbagi. Kegiatan dibuka dengan "
     "sambutan Kepala MIM Waru, Khusnul Khotimah. Sumber: suaramuhammadiyah.id"),
    ("Mahasiswa STIM Surakarta Melaksanakan PPL di MIM Waru", (2022, 12, 15),
     "Mahasiswa STIM Surakarta melaksanakan Praktik Pengalaman Lapangan di MI Muhammadiyah "
     "Waru. Mereka mengajar siswa kelas 2 sampai 5 secara bergiliran dan membantu kegiatan "
     "di bagian komputer. Sumber: stimsurakarta.ac.id"),
]

TAUTAN = [
    ("Website MI Muhammadiyah Waru", "https://www.mimwaru.sch.id"),
    ("PP Muhammadiyah", "https://muhammadiyah.or.id"),
    ("PDM Sukoharjo", "https://pdmsukoharjo.or.id"),
]


class Command(BaseCommand):
    help = "Mengisi database dengan data MI Muhammadiyah Waru."

    def handle(self, *args, **options):
        profil, _ = Profil.objects.update_or_create(pk=1, defaults=PROFIL)
        if FOTO_GEDUNG.exists() and not profil.gambar_utama:
            with FOTO_GEDUNG.open("rb") as f:
                profil.gambar_utama.save("gedung.jpg", File(f))

        for urutan, (nama, ringkasan) in enumerate(LAYANAN, start=1):
            Layanan.objects.update_or_create(
                nama=nama,
                defaults={"ringkasan": ringkasan, "deskripsi": ringkasan, "urutan": urutan},
            )

        for judul, tanggal, isi in BERITA:
            Berita.objects.update_or_create(
                judul=judul,
                defaults={
                    "isi": isi,
                    "status": "terbit",
                    "tanggal_terbit": timezone.make_aware(datetime(*tanggal, 8, 0)),
                },
            )

        for urutan, (nama, url) in enumerate(TAUTAN, start=1):
            TautanTerkait.objects.update_or_create(url=url, defaults={"nama": nama, "urutan": urutan})

        self.stdout.write(self.style.SUCCESS("seed_data selesai."))