from django.urls import path
from rest_framework.routers import DefaultRouter

from . import views

router = DefaultRouter()
router.register("pengurus", views.PengurusViewSet, basename="pengurus")
router.register("layanan", views.LayananViewSet, basename="layanan")
router.register("berita", views.BeritaViewSet, basename="berita")
router.register("agenda", views.AgendaViewSet, basename="agenda")
router.register("tautan", views.TautanTerkaitViewSet, basename="tautan")
router.register("kelola/berita", views.KelolaBeritaViewSet, basename="kelola-berita")
router.register("kelola/pesan", views.KelolaPesanViewSet, basename="kelola-pesan")

urlpatterns = [
    path("profil/", views.ProfilView.as_view(), name="profil"),
    path("pesan/", views.PesanCreateView.as_view(), name="pesan"),
] + router.urls