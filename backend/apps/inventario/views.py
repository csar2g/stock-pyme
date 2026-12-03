from django.db.models import F, Q
from rest_framework import viewsets
from rest_framework.decorators import action
from rest_framework.exceptions import PermissionDenied
from rest_framework.pagination import PageNumberPagination
from rest_framework.response import Response
from django.db import transaction
from rest_framework.exceptions import ValidationError
from apps.movimientos.models import Movement
from apps.movimientos.services import apply_movement

from .utils import get_user_tenant
from .models import Product
from .serializers import ProductSerializer


class ProductPagination(PageNumberPagination):
    page_size = 10
    page_size_query_param = "page_size"


class ProductViewSet(viewsets.ModelViewSet):
    serializer_class = ProductSerializer
    pagination_class = ProductPagination

    def get_tenant(self):
        tenant = get_user_tenant(self.request.user)
        if tenant is None:
            raise PermissionDenied("Tu usuario no tiene un tenant asignado.")
        return tenant

    def base_queryset(self):
        # TODO lo que se consulta parte de aquí: siempre filtrado por tenant
        return Product.objects.filter(tenant=self.get_tenant(), is_active=True)

    def get_queryset(self):
        qs = self.base_queryset()
        p = self.request.query_params

        q = p.get("q", "").strip()
        if q:
            qs = qs.filter(Q(name__icontains=q) | Q(sku__icontains=q))

        category = p.get("category")
        if category and category != "all":
            qs = qs.filter(category=category)

        status = p.get("status")
        if status == "agotado":
            qs = qs.filter(stock=0)
        elif status == "bajo":
            qs = qs.filter(stock__gt=0, stock__lte=F("min_stock"))
        elif status == "disponible":
            qs = qs.filter(stock__gt=F("min_stock"))
        return qs

    def perform_create(self, serializer):
        serializer.save(tenant=self.get_tenant())

    @action(detail=False, methods=["get"])
    def summary(self, request):
        qs = self.base_queryset()
        out = qs.filter(stock=0).count()
        low = qs.filter(stock__gt=0, stock__lte=F("min_stock")).count()
        total = qs.count()
        return Response({
            "products": total,
            "low_stock": low,
            "out_of_stock": out,
            "healthy": total - low - out,
        })

    @action(detail=False, methods=["get"])
    def categories(self, request):
        cats = (self.base_queryset()
                .values_list("category", flat=True).distinct().order_by("category"))
        return Response(list(cats))

    @action(detail=True, methods=["post"])
    def adjust(self, request, pk=None):
        """Body: {"quantity": 5} suma, {"quantity": -3} resta."""
        try:
            qty = int(request.data.get("quantity", 0))
        except (TypeError, ValueError):
            raise ValidationError({"detail": "Cantidad inválida."})
        if qty == 0:
            raise ValidationError({"detail": "La cantidad no puede ser 0."})

        with transaction.atomic():
            product = Product.objects.select_for_update().get(pk=self.get_object().pk)
            apply_movement(
                tenant=product.tenant, product=product, type=Movement.Type.AJUSTE, delta=qty,
                user=request.user, notes="Ajuste rápido desde inventario",
            )
        return Response(ProductSerializer(product, context={"request": request}).data)
