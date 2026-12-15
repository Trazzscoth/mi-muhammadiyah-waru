from datetime import timedelta

from django.contrib.auth import get_user_model
from django.core.cache import cache
from django.utils import timezone
from rest_framework import status
from rest_framework.test import APITestCase

from .models import Agenda, Berita, PesanMasuk, Profil

User = get_user_model()

PESAN_VALID = {
    "nama": "Budi",
    "email": "budi@example.com",
    "subjek": "Tanya PPDB",
    "pesan": "Kapan pendaftaran peserta didik baru dibuka?",
}


class BaseTest(APITestCase):
    def setUp(self):
        cache.clear()  # reset hitungan throttling antar tes
        Profil.objects.create(
            nama="MI Muhammadiyah Waru",
            nama_singkat="MI Waru",
            jenis="aum_pendidikan",
            organisasi_induk="PCM Baki",
        )

    def login(self, username, password):
        r = self.client.post(
            "/api/auth/token/",
            {"username": username, "password": password},
            format="json",
        )
        self.assertEqual(r.status_code, status.HTTP_200_OK)
        self.client.credentials(HTTP_AUTHORIZATION=f"Bearer {r.data['access']}")


class EndpointPublikTest(BaseTest):
    def test_semua_endpoint_publik_200(self):
        for url in [
            "/api/profil/",
            "/api/pengurus/",
            "/api/layanan/",
            "/api/berita/",
            "/api/agenda/",
            "/api/tautan/",
        ]:
            with self.subTest(url=url):
                self.assertEqual(self.client.get(url).status_code, 200)

    def test_agenda_filter_waktu(self):
        sekarang = timezone.now()
        Agenda.objects.create(
            nama="Lampau", waktu_mulai=sekarang - timedelta(days=3), tempat="Aula"
        )
        Agenda.objects.create(
            nama="Depan", waktu_mulai=sekarang + timedelta(days=3), tempat="Aula"
        )

        akan = self.client.get("/api/agenda/?waktu=akan-datang").data
        selesai = self.client.get("/api/agenda/?waktu=selesai").data
        self.assertEqual([a["nama"] for a in akan], ["Depan"])
        self.assertEqual([a["nama"] for a in selesai], ["Lampau"])


class BeritaTest(BaseTest):
    def buat(self, judul, status_="terbit", selisih_hari=-1):
        return Berita.objects.create(
            judul=judul,
            isi="Isi berita",
            status=status_,
            tanggal_terbit=timezone.now() + timedelta(days=selisih_hari),
        )

    def test_berita_draf_dan_masa_depan_tidak_muncul(self):
        terbit = self.buat("Berita Terbit")
        draf = self.buat("Berita Draf", status_="draf")
        depan = self.buat("Berita Masa Depan", selisih_hari=5)

        daftar = self.client.get("/api/berita/").data["results"]
        self.assertEqual([b["slug"] for b in daftar], [terbit.slug])

        self.assertEqual(self.client.get(f"/api/berita/{terbit.slug}/").status_code, 200)
        self.assertEqual(self.client.get(f"/api/berita/{draf.slug}/").status_code, 404)
        self.assertEqual(self.client.get(f"/api/berita/{depan.slug}/").status_code, 404)

    def test_slug_tetap_unik_untuk_judul_kembar(self):
        a = self.buat("Judul Sama")
        b = self.buat("Judul Sama")
        self.assertNotEqual(a.slug, b.slug)


class PesanTest(BaseTest):
    def test_pesan_valid_201_dan_tersimpan(self):
        r = self.client.post("/api/pesan/", PESAN_VALID, format="json")
        self.assertEqual(r.status_code, status.HTTP_201_CREATED)
        self.assertEqual(PesanMasuk.objects.count(), 1)

    def test_pesan_tidak_valid_400_dengan_error_per_field(self):
        data = {**PESAN_VALID, "pesan": "pendek"}
        r = self.client.post("/api/pesan/", data, format="json")
        self.assertEqual(r.status_code, status.HTTP_400_BAD_REQUEST)
        self.assertIn("pesan", r.data)

    def test_pesan_dibatasi_throttling(self):
        for _ in range(5):
            r = self.client.post("/api/pesan/", PESAN_VALID, format="json")
            self.assertEqual(r.status_code, 201)
        r = self.client.post("/api/pesan/", PESAN_VALID, format="json")
        self.assertEqual(r.status_code, status.HTTP_429_TOO_MANY_REQUESTS)


class KelolaTest(BaseTest):
    DATA_BERITA = {"judul": "Berita Baru", "isi": "Isi berita baru", "status": "draf"}

    def test_kelola_tanpa_token_401(self):
        self.assertEqual(self.client.get("/api/kelola/berita/").status_code, 401)
        self.assertEqual(self.client.get("/api/kelola/pesan/").status_code, 401)

    def test_staf_dengan_token_bisa_buat_berita_201(self):
        User.objects.create_user("staf", password="rahasia123", is_staff=True)
        self.login("staf", "rahasia123")
        r = self.client.post("/api/kelola/berita/", self.DATA_BERITA, format="json")
        self.assertEqual(r.status_code, status.HTTP_201_CREATED)
        self.assertTrue(r.data["slug"])

    def test_non_staf_403(self):
        User.objects.create_user("biasa", password="rahasia123", is_staff=False)
        self.login("biasa", "rahasia123")
        r = self.client.post("/api/kelola/berita/", self.DATA_BERITA, format="json")
        self.assertEqual(r.status_code, status.HTTP_403_FORBIDDEN)

    def test_staf_bisa_tandai_pesan_dibaca(self):
        pesan = PesanMasuk.objects.create(
            nama="Budi",
            email="b@example.com",
            subjek="Halo",
            pesan="Isi pesan yang cukup panjang ya",
        )
        User.objects.create_user("staf", password="rahasia123", is_staff=True)
        self.login("staf", "rahasia123")
        r = self.client.patch(
            f"/api/kelola/pesan/{pesan.id}/", {"sudah_dibaca": True}, format="json"
        )
        self.assertEqual(r.status_code, 200)
        pesan.refresh_from_db()
        self.assertTrue(pesan.sudah_dibaca)