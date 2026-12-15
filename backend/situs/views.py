from django.http import Http404
from django.utils import timezone
from rest_framework import filters, generics, mixins, viewsets
from rest_framework.pagination import PageNumberPagination
from rest_framework.throttling import ScopedRateThrottle
from rest_framework.parsers import FormParser, JSONParser, MultiPartParser

from .models import Agenda, Berita, Layanan, Pengurus, PesanMasuk, Profil, TautanTerkait
from .permissions import IsStaffUser
from .serializers import (
    AgendaSerializer,
    BeritaDetailSerializer,
    BeritaListSerializer,
    LayananSerializer,
    PengurusSerializer,
    PesanSerializer,
    ProfilSerializer,
    TautanTerkaitSerializer,
    KelolaBeritaSerializer,
    KelolaPesanSerializer,
)


class BeritaPagination(PageNumberPagination):
    page_size = 6


class ProfilView(generics.RetrieveAPIView):
    """Profil itu satu objek, bukan daftar."""

    serializer_class = ProfilSerializer

    def get_object(self):
        profil = Profil.objects.first()
        if profil is None:
            raise Http404
        return profil


class PengurusViewSet(viewsets.ReadOnlyModelViewSet):
    queryset = Pengurus.objects.all()
    serializer_class = PengurusSerializer


class LayananViewSet(viewsets.ReadOnlyModelViewSet):
    queryset = Layanan.objects.all()
    serializer_class = LayananSerializer
    lookup_field = "slug"


class BeritaViewSet(viewsets.ReadOnlyModelViewSet):
    pagination_class = BeritaPagination
    filter_backends = [filters.SearchFilter]
    search_fields = ["judul", "isi"]
    lookup_field = "slug"

    def get_queryset(self):
        # Sengaja di sini (bukan atribut kelas) supaya waktu "sekarang"
        # dihitung ulang di setiap permintaan.
        return Berita.objects.terbit()

    def get_serializer_class(self):
        if self.action == "list":
            return BeritaListSerializer
        return BeritaDetailSerializer


class AgendaViewSet(viewsets.ReadOnlyModelViewSet):
    serializer_class = AgendaSerializer

    def get_queryset(self):
        qs = Agenda.objects.all()
        waktu = self.request.query_params.get("waktu")
        sekarang = timezone.now()
        if waktu == "akan-datang":
            return qs.filter(waktu_mulai__gte=sekarang).order_by("waktu_mulai")
        if waktu == "selesai":
            return qs.filter(waktu_mulai__lt=sekarang).order_by("-waktu_mulai")
        return qs


class TautanTerkaitViewSet(viewsets.ReadOnlyModelViewSet):
    queryset = TautanTerkait.objects.all()
    serializer_class = TautanTerkaitSerializer


class PesanCreateView(generics.CreateAPIView):
    """Pengunjung hanya bisa mengirim pesan (POST), tidak bisa membaca."""

    serializer_class = PesanSerializer
    throttle_classes = [ScopedRateThrottle]
    throttle_scope = "pesan"

class KelolaBeritaViewSet(viewsets.ModelViewSet):
    """CRUD berita untuk staf, termasuk draf dan unggah gambar sampul."""

    queryset = Berita.objects.all()
    serializer_class = KelolaBeritaSerializer
    permission_classes = [IsStaffUser]
    parser_classes = [MultiPartParser, FormParser, JSONParser]
    pagination_class = BeritaPagination
    lookup_field = "slug"


class KelolaPesanViewSet(
    mixins.ListModelMixin,
    mixins.RetrieveModelMixin,
    mixins.UpdateModelMixin,
    viewsets.GenericViewSet,
):
    """Staf melihat pesan dan menandai dibaca. Tidak bisa dibuat/dihapus."""

    queryset = PesanMasuk.objects.all()
    serializer_class = KelolaPesanSerializer
    permission_classes = [IsStaffUser]
    http_method_names = ["get", "patch", "head", "options"]