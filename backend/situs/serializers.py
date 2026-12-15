from rest_framework import serializers

from .models import (
    Agenda,
    Berita,
    Layanan,
    Pengurus,
    PesanMasuk,
    Profil,
    TautanTerkait,
)


class ProfilSerializer(serializers.ModelSerializer):
    misi_list = serializers.SerializerMethodField()
    angka_penting = serializers.SerializerMethodField()

    class Meta:
        model = Profil
        exclude = [
            "angka_1_label", "angka_1_nilai",
            "angka_2_label", "angka_2_nilai",
            "angka_3_label", "angka_3_nilai",
        ]

    def get_misi_list(self, obj):
        return [baris.strip() for baris in obj.misi.splitlines() if baris.strip()]

    def get_angka_penting(self, obj):
        pasangan = [
            (obj.angka_1_label, obj.angka_1_nilai),
            (obj.angka_2_label, obj.angka_2_nilai),
            (obj.angka_3_label, obj.angka_3_nilai),
        ]
        return [{"label": l, "nilai": n} for l, n in pasangan if l and n]


class PengurusSerializer(serializers.ModelSerializer):
    class Meta:
        model = Pengurus
        fields = ["id", "nama", "jabatan", "periode", "foto", "urutan"]


class LayananSerializer(serializers.ModelSerializer):
    class Meta:
        model = Layanan
        fields = ["id", "slug", "nama", "ringkasan", "deskripsi", "gambar", "urutan"]


class BeritaListSerializer(serializers.ModelSerializer):
    class Meta:
        model = Berita
        fields = ["id", "slug", "judul", "ringkasan", "gambar_sampul", "tanggal_terbit"]


class BeritaDetailSerializer(serializers.ModelSerializer):
    class Meta:
        model = Berita
        fields = ["id", "slug", "judul", "ringkasan", "isi", "gambar_sampul", "tanggal_terbit"]


class AgendaSerializer(serializers.ModelSerializer):
    class Meta:
        model = Agenda
        fields = ["id", "nama", "waktu_mulai", "tempat", "keterangan"]


class TautanTerkaitSerializer(serializers.ModelSerializer):
    class Meta:
        model = TautanTerkait
        fields = ["id", "nama", "url", "urutan"]


class PesanSerializer(serializers.ModelSerializer):
    class Meta:
        model = PesanMasuk
        fields = ["nama", "email", "subjek", "pesan"]

    def validate_pesan(self, value):
        if len(value.strip()) < 20:
            raise serializers.ValidationError("Pesan minimal 20 karakter.")
        return value

class KelolaBeritaSerializer(serializers.ModelSerializer):
    class Meta:
        model = Berita
        fields = [
            "id", "slug", "judul", "ringkasan", "isi",
            "gambar_sampul", "tanggal_terbit", "status",
        ]
        read_only_fields = ["slug"]

class KelolaPesanSerializer(serializers.ModelSerializer):
    class Meta:
        model = PesanMasuk
        fields = ["id", "nama", "email", "subjek", "pesan", "waktu_kirim", "sudah_dibaca"]
        # Hanya "sudah_dibaca" yang boleh diubah, sisanya baca-saja
        read_only_fields = ["nama", "email", "subjek", "pesan", "waktu_kirim"]