from django.db.models import Count, IntegerField, OuterRef, Q, Subquery
from django.db.models.functions import Coalesce
from rest_framework import mixins, viewsets
from rest_framework.decorators import action
from rest_framework.exceptions import PermissionDenied, ValidationError
from rest_framework.pagination import PageNumberPagination
from rest_framework.response import Response

from apps.inventario.models import Product
from apps.inventario.utils import get_user_tenant
from .models import Category
from .serializers import CatalogProductSerializer, CategorySerializer

class CatalogPagination(PageNumberPagination):
    page_size = 10
    page_size_query_param = "page_size"


class TenantMixin:
    def get_tenant(self):
        tenant = get_user_tenant(self.request.user)
        if tenant is None:
            raise PermissionDenied("Tu usuario no tiene un tenant asignado.")
        return tenant

    def get_serializer_context(self):
        ctx = super().get_serializer_context()
        ctx.update(tenant=self.get_tenant(), user=self.request.user)
        return ctx


class CatalogProductViewSet(TenantMixin, mixins.ListModelMixin, mixins.RetrieveModelMixin,
                            mixins.CreateModelMixin, mixins.UpdateModelMixin, viewsets.GenericViewSet):
    # Sin DELETE: los productos se desactivan con is_active=False
    serializer_class = CatalogProductSerializer
    pagination_class = CatalogPagination

    def base_queryset(self):
        return Product.objects.filter(tenant=self.get_tenant())

    def get_queryset(self):
        qs = self.base_queryset()
        p = self.request.query_params

        q = p.get("q", "").strip()
        if q:
            qs = qs.filter(Q(name__icontains=q) | Q(sku__icontains=q))

        category = p.get("category")
        if category and category != "all":
            qs = qs.filter(category=category)

        active = p.get("active")
        if active in ("true", "false"):
            qs = qs.filter(is_active=(active == "true"))
        return qs

    @action(detail=False, methods=["get"])
    def summary(self, request):
        qs = self.base_queryset()
        return Response({
            "active": qs.filter(is_active=True).count(),
            "inactive": qs.filter(is_active=False).count(),
            "categories": Category.objects.filter(tenant=self.get_tenant()).count(),
        })


class CategoryViewSet(TenantMixin, mixins.ListModelMixin, mixins.CreateModelMixin,
                      mixins.UpdateModelMixin, mixins.DestroyModelMixin, viewsets.GenericViewSet):
    serializer_class = CategorySerializer
    pagination_class = None  # lista corta, sin paginar

    def get_queryset(self):
        tenant = self.get_tenant()
        counts = (Product.objects
                  .filter(tenant=OuterRef("tenant"), category=OuterRef("name"))
                  .order_by().values("tenant").annotate(c=Count("id")).values("c"))
        return (Category.objects.filter(tenant=tenant)
                .annotate(products_count=Coalesce(Subquery(counts, output_field=IntegerField()), 0)))

    def perform_create(self, serializer):
        serializer.save(tenant=self.get_tenant())

    def perform_destroy(self, instance):
        if Product.objects.filter(tenant=instance.tenant, category=instance.name).exists():
            raise ValidationError(
                {"detail": "No puedes eliminar una categoría con productos. Muévelos a otra categoría primero."}
            )
        instance.delete()
