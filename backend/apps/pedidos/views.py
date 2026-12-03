from django.db import transaction
from django.db.models import F, Q
from django.utils import timezone
from django.utils.dateparse import parse_date
from rest_framework import mixins, viewsets
from rest_framework.decorators import action
from rest_framework.exceptions import PermissionDenied, ValidationError
from rest_framework.pagination import PageNumberPagination
from rest_framework.response import Response

from apps.inventario.models import Product
from apps.inventario.utils import get_user_tenant
from .models import Order, NEXT
from .serializers import OrderCreateSerializer, OrderSerializer
from apps.movimientos.models import Movement
from apps.movimientos.services import apply_movement


class OrderPagination(PageNumberPagination):
    page_size = 10
    page_size_query_param = "page_size"


class OrderViewSet(mixins.ListModelMixin, mixins.RetrieveModelMixin,
                   mixins.CreateModelMixin, viewsets.GenericViewSet):
    serializer_class = OrderSerializer
    pagination_class = OrderPagination

    def get_tenant(self):
        tenant = get_user_tenant(self.request.user)
        if tenant is None:
            raise PermissionDenied("Tu usuario no tiene un tenant asignado.")
        return tenant

    def base_queryset(self):
        return Order.objects.filter(tenant=self.get_tenant()).prefetch_related("items")

    def get_queryset(self):
        qs = self.base_queryset()
        p = self.request.query_params

        q = p.get("q", "").strip()
        if q:
            cond = Q(customer__icontains=q)
            digits = q.lstrip("#")
            if digits.isdigit():
                cond |= Q(number=int(digits))
            qs = qs.filter(cond)

        status = p.get("status")
        if status == "pendientes":
            qs = qs.exclude(status__in=[Order.Status.ENTREGADO, Order.Status.CANCELADO])
        elif status in Order.Status.values:
            qs = qs.filter(status=status)

        day = parse_date(p.get("date", ""))
        if day:
            qs = qs.filter(created_at__date=day)
        return qs

    def create(self, request, *args, **kwargs):
        serializer = OrderCreateSerializer(data=request.data, context={"tenant": self.get_tenant(), "user": request.user})
        serializer.is_valid(raise_exception=True)
        order = serializer.save()
        return Response(OrderSerializer(order).data, status=201)

    @action(detail=False, methods=["get"])
    def summary(self, request):
        qs = self.base_queryset()
        done = [Order.Status.ENTREGADO, Order.Status.CANCELADO]
        return Response({
            "total": qs.count(),
            "pending": qs.exclude(status__in=done).count(),
            "delivered": qs.filter(status=Order.Status.ENTREGADO).count(),
        })

    @action(detail=True, methods=["post"])
    def advance(self, request, pk=None):
        order = self.get_object()
        nxt = NEXT.get(order.status)
        if nxt is None:
            raise ValidationError({"detail": "Este pedido ya no puede avanzar de estado."})
        order.status = nxt
        fields = ["status"]
        if nxt == Order.Status.ENTREGADO:
            order.delivered_at = timezone.now()
            fields.append("delivered_at")
        order.save(update_fields=fields)
        return Response(OrderSerializer(order).data)

    @action(detail=True, methods=["post"])
    def cancel(self, request, pk=None):
        order = self.get_object()
        if order.status not in NEXT:  # solo los que aún no se entregan
            raise ValidationError({"detail": "Solo se pueden cancelar pedidos que no estén entregados o cancelados."})
        with transaction.atomic():
            for item in order.items.all():
                if item.product_id:
                    Product.objects.filter(pk=item.product_id).update(stock=F("stock") + item.quantity)
            order.status = Order.Status.CANCELADO
            order.save(update_fields=["status"])
        return Response(OrderSerializer(order).data)
