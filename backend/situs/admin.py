from django.contrib import admin

from .models import (
    Agenda,
    Berita,
    Layanan,
    Pengurus,
    PesanMasuk,
    Profil,
    TautanTerkait,
)

admin.site.site_header = "Situs Admin MI Muhammadiyah Waru"
admin.site.site_title = "Admin MI Muhammadiyah Waru"
admin.site.index_title = "Kelola Konten Website"


@admin.register(Profil)
class ProfilAdmin(admin.ModelAdmin):
    list_display = ("nama", "jenis", "organisasi_induk")

    def has_add_permission(self, request):
        # Profil hanya boleh satu baris
        return not Profil.objects.exists()

    def has_delete_permission(self, request, obj=None):
        return False


@admin.register(Pengurus)
class PengurusAdmin(admin.ModelAdmin):
    list_display = ("nama", "jabatan", "periode", "urutan")
    list_editable = ("urutan",)
    search_fields = ("nama", "jabatan")


@admin.register(Layanan)
class LayananAdmin(admin.ModelAdmin):
    list_display = ("nama", "ringkasan", "urutan")
    list_editable = ("urutan",)
    search_fields = ("nama", "ringkasan")
    prepopulated_fields = {"slug": ("nama",)}


@admin.register(Berita)
class BeritaAdmin(admin.ModelAdmin):
    list_display = ("judul", "status", "tanggal_terbit")
    list_filter = ("status",)
    search_fields = ("judul", "isi")
    date_hierarchy = "tanggal_terbit"
    prepopulated_fields = {"slug": ("judul",)}


@admin.register(Agenda)
class AgendaAdmin(admin.ModelAdmin):
    list_display = ("nama", "waktu_mulai", "tempat")
    list_filter = ("waktu_mulai",)
    search_fields = ("nama", "tempat")


@admin.register(PesanMasuk)
class PesanMasukAdmin(admin.ModelAdmin):
    list_display = ("subjek", "nama", "email", "waktu_kirim", "sudah_dibaca")
    list_filter = ("sudah_dibaca",)
    search_fields = ("nama", "email", "subjek")

    def has_add_permission(self, request):
        return False

    def has_change_permission(self, request, obj=None):
        return False


@admin.register(TautanTerkait)
class TautanTerkaitAdmin(admin.ModelAdmin):
    list_display = ("nama", "url", "urutan")
    list_editable = ("urutan",)