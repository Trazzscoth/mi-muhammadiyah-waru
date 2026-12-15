from django.core.management.base import BaseCommand

from situs.models import Profil, TautanTerkait

# ---------- BAGIAN 1: DATA ----------
# Isi data riil di sini. Kalau belum ada datanya, biarkan kosong ("").
# Jangan mengarang data.

PROFIL = {
    "nama": "MI Muhammadiyah Waru",
    "nama_singkat": "MI Muhammadiyah Waru",
    "jenis": "aum_pendidikan",
    "organisasi_induk": "PCM Baki",
    "alamat": "Waru, Baki, Sukoharjo, Jawa Tengah",
    # Yang lain nanti diisi setelah dapat data dari MI:
    "tagline": "",
    "tentang": "",
    "sejarah": "",
    "visi": "",
    "misi": "",
    "telepon": "",
    "email": "",
    "jam_layanan": "",
}

TAUTAN = [
    {"nama": "Persyarikatan Muhammadiyah", "url": "https://muhammadiyah.or.id", "urutan": 1},
]


# ---------- BAGIAN 2: PERINTAH ----------
class Command(BaseCommand):
    help = "Mengisi database dengan data MI Muhammadiyah Waru."

    def handle(self, *args, **options):
        # Isi Profil (hanya boleh satu baris, jadi pakai pk=1)
        Profil.objects.update_or_create(pk=1, defaults=PROFIL)

        # Isi Tautan
        for item in TAUTAN:
            TautanTerkait.objects.update_or_create(url=item["url"], defaults=item)

        self.stdout.write(self.style.SUCCESS("seed_data selesai."))