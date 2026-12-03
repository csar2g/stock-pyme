from django.contrib.auth import get_user_model
from django.db.models import Q
from django.utils import timezone
from django.utils.dateparse import parse_date
from rest_framework import mixins, viewsets
from rest_framework.decorators import action
from rest_framework.exceptions import PermissionDenied
from rest_framework.pagination import PageNumberPagination
from rest_framework.response import Response

from apps.inventario.utils import get_user_tenant
from .models import Movement
from .serializers import MovementCreateSerializer, MovementSerializer
from .services import user_display_name


class MovementPagination(PageNumberPagination):
    page_size = 10
    page_size_query_param = "page_size"


class MovementViewSet(mixins.ListModelMixin, mixins.RetrieveModelMixin,
                      mixins.CreateModelMixin, viewsets.GenericViewSet):
    # Los movimientos son un historial: no se editan ni se borran.
    serializer_class = MovementSerializer
    pagination_class = MovementPagination

    def get_tenant(self):
        tenant = get_user_tenant(self.request.user)
        if tenant is None:
            raise PermissionDenied("Tu usuario no tiene un tenant asignado.")
        return tenant

    def base_queryset(self):
        return Movement.objects.filter(tenant=self.get_tenant())

    def get_queryset(self):
        qs = self.base_queryset()
        p = self.request.query_params

        q = p.get("q", "").strip()
        if q:
            qs = qs.filter(Q(product_name__icontains=q) | Q(sku__icontains=q))

        kind = p.get("type")
        if kind in Movement.Type.values:
            qs = qs.filter(type=kind)

        day = parse_date(p.get("date", ""))
        if day:
            qs = qs.filter(created_at__date=day)

        responsible = p.get("responsible", "")
        if responsible.isdigit():
            qs = qs.filter(responsible_id=int(responsible))
        return qs

    def create(self, request, *args, **kwargs):
        serializer = MovementCreateSerializer(
            data=request.data, context={"tenant": self.get_tenant(), "user": request.user}
        )
        serializer.is_valid(raise_exception=True)
        movement = serializer.save()
        return Response(MovementSerializer(movement).data, status=201)

    @action(detail=False, methods=["get"])
    def summary(self, request):
        qs = self.base_queryset()
        today = qs.filter(created_at__date=timezone.localdate())
        T = Movement.Type
        return Response({
            "total": qs.count(),
            "entries": qs.filter(type=T.ENTRADA).count(),
            "exits": qs.filter(type=T.SALIDA).count(),
            "adjustments": qs.filter(type=T.AJUSTE).count(),
            "today_entries": today.filter(type=T.ENTRADA).count(),
            "today_exits": today.filter(type=T.SALIDA).count(),
            "today_adjustments": today.filter(type=T.AJUSTE).count(),
        })

    @action(detail=False, methods=["get"])
    def responsibles(self, request):
        User = get_user_model()
        users = User.objects.filter(profile__tenant=self.get_tenant()).order_by("first_name", "username")
        return Response([{"id": u.id, "name": user_display_name(u)} for u in users])
