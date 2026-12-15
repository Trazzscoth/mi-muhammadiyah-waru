from django.db import models
from django.utils import timezone
from django.utils.text import slugify


class SlugOtomatis(models.Model):
    """Dasar untuk model dengan slug unik otomatis (judul kembar jadi -2, -3, dst)."""

    slug = models.SlugField(max_length=220, unique=True, blank=True)
    sumber_slug = "nama"  # nama field yang dipakai untuk membuat slug

    class Meta:
        abstract = True

    def save(self, *args, **kwargs):
        if not self.slug:
            dasar = slugify(getattr(self, self.sumber_slug))[:200] or "item"
            slug, n = dasar, 2
            while type(self)._default_manager.filter(slug=slug).exclude(pk=self.pk).exists():
                slug = f"{dasar}-{n}"
                n += 1
            self.slug = slug
        super().save(*args, **kwargs)


class Profil(models.Model):
    class Jenis(models.TextChoices):
        PRM = "prm", "PRM"
        AUM_PENDIDIKAN = "aum_pendidikan", "AUM Pendidikan"
        AUM_KESEHATAN = "aum_kesehatan", "AUM Kesehatan"
        AUM_SOSIAL = "aum_sosial", "AUM Sosial"
        AUM_EKONOMI = "aum_ekonomi", "AUM Ekonomi"
        AUM_LAINNYA = "aum_lainnya", "AUM Lainnya"

    nama = models.CharField(max_length=200)
    nama_singkat = models.CharField(max_length=60)
    jenis = models.CharField(max_length=20, choices=Jenis.choices)
    organisasi_induk = models.CharField(max_length=200, help_text='Contoh: "PCM Baki"')
    tagline = models.CharField(max_length=255, blank=True)
    tentang = models.TextField(blank=True)
    sejarah = models.TextField(blank=True)
    visi = models.TextField(blank=True)
    misi = models.TextField(blank=True, help_text="Satu misi per baris.")
    alamat = models.TextField(blank=True)
    telepon = models.CharField(max_length=30, blank=True)
    email = models.EmailField(blank=True)
    jam_layanan = models.CharField(max_length=200, blank=True)
    gambar_utama = models.ImageField(upload_to="profil/", blank=True)
    angka_1_label = models.CharField(max_length=60, blank=True)
    angka_1_nilai = models.CharField(max_length=30, blank=True)
    angka_2_label = models.CharField(max_length=60, blank=True)
    angka_2_nilai = models.CharField(max_length=30, blank=True)
    angka_3_label = models.CharField(max_length=60, blank=True)
    angka_3_nilai = models.CharField(max_length=30, blank=True)

    class Meta:
        verbose_name = "Profil"
        verbose_name_plural = "Profil"

    def __str__(self):
        return self.nama


class Pengurus(models.Model):
    nama = models.CharField(max_length=150)
    jabatan = models.CharField(max_length=100)
    periode = models.CharField(max_length=20, help_text="Contoh: 2022-2027")
    foto = models.ImageField(upload_to="pengurus/", blank=True)
    urutan = models.PositiveIntegerField(default=0)

    class Meta:
        ordering = ["urutan", "nama"]
        verbose_name = "Pengurus"
        verbose_name_plural = "Pengurus"

    def __str__(self):
        return f"{self.nama} - {self.jabatan}"


class Layanan(SlugOtomatis):
    nama = models.CharField(max_length=150)
    ringkasan = models.CharField(max_length=300)
    deskripsi = models.TextField(blank=True)
    gambar = models.ImageField(upload_to="layanan/", blank=True)
    urutan = models.PositiveIntegerField(default=0)

    sumber_slug = "nama"

    class Meta:
        ordering = ["urutan", "nama"]
        verbose_name = "Layanan/Program"
        verbose_name_plural = "Layanan/Program"

    def __str__(self):
        return self.nama


class BeritaQuerySet(models.QuerySet):
    def terbit(self):
        """Hanya berita berstatus terbit dan tanggalnya sudah tiba."""
        return self.filter(status="terbit", tanggal_terbit__lte=timezone.now())


class Berita(SlugOtomatis):
    class Status(models.TextChoices):
        DRAF = "draf", "Draf"
        TERBIT = "terbit", "Terbit"

    judul = models.CharField(max_length=200)
    ringkasan = models.CharField(max_length=300, blank=True)
    isi = models.TextField()
    gambar_sampul = models.ImageField(upload_to="berita/", blank=True)
    tanggal_terbit = models.DateTimeField(default=timezone.now)
    status = models.CharField(max_length=10, choices=Status.choices, default=Status.DRAF)

    sumber_slug = "judul"
    objects = BeritaQuerySet.as_manager()

    class Meta:
        ordering = ["-tanggal_terbit"]
        verbose_name = "Berita"
        verbose_name_plural = "Berita"

    def __str__(self):
        return self.judul


class Agenda(models.Model):
    nama = models.CharField(max_length=200)
    waktu_mulai = models.DateTimeField()
    tempat = models.CharField(max_length=200)
    keterangan = models.TextField(blank=True)

    class Meta:
        ordering = ["waktu_mulai"]
        verbose_name = "Agenda"
        verbose_name_plural = "Agenda"

    def __str__(self):
        return self.nama


class PesanMasuk(models.Model):
    nama = models.CharField(max_length=100)
    email = models.EmailField()
    subjek = models.CharField(max_length=150)
    pesan = models.TextField()
    waktu_kirim = models.DateTimeField(auto_now_add=True)
    sudah_dibaca = models.BooleanField(default=False)

    class Meta:
        ordering = ["-waktu_kirim"]
        verbose_name = "Pesan Masuk"
        verbose_name_plural = "Pesan Masuk"

    def __str__(self):
        return f"{self.subjek} - {self.nama}"


class TautanTerkait(models.Model):
    nama = models.CharField(max_length=150)
    url = models.URLField()
    urutan = models.PositiveIntegerField(default=0)

    class Meta:
        ordering = ["urutan", "nama"]
        verbose_name = "Tautan Terkait"
        verbose_name_plural = "Tautan Terkait"

    def __str__(self):
        return self.nama