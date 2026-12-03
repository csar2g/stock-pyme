from django.db.models import F, Sum
from rest_framework.exceptions import PermissionDenied
from rest_framework.response import Response
from rest_framework.views import APIView

from apps.inventario.models import Product
from apps.inventario.serializers import ProductSerializer
from apps.inventario.utils import get_user_tenant
from apps.movimientos.models import Movement
from apps.movimientos.serializers import MovementSerializer
from apps.pedidos.models import Order

LIST_LIMIT = 5


class DashboardView(APIView):
    def get(self, request):
        tenant = get_user_tenant(request.user)
        if tenant is None:
            raise PermissionDenied("Tu usuario no tiene un tenant asignado.")

        products = Product.objects.filter(tenant=tenant, is_active=True)
        low_qs = products.filter(stock__lte=F("min_stock"))  # incluye agotados
        out_count = products.filter(stock=0).count()

        pending_qs = (
            Order.objects.filter(tenant=tenant)
            .exclude(status__in=[Order.Status.ENTREGADO, Order.Status.CANCELADO])
        )
        pending = (
            pending_qs.annotate(units=Sum("items__quantity"))
            .order_by("-created_at", "-id")[:LIST_LIMIT]
        )

        recent = Movement.objects.filter(tenant=tenant)[:3]
        ctx = {"request": request}

        return Response({
            "business_name": getattr(tenant, "name", ""),
            "summary": {
                "products": products.count(),
                "low_stock": low_qs.count(),
                "out_of_stock": out_count,
                "pending_orders": pending_qs.count(),
            },
            "low_stock": ProductSerializer(low_qs.order_by("stock", "name")[:LIST_LIMIT], many=True, context=ctx).data,
            "pending_orders": [
                {
                    "id": o.id,
                    "number": o.number,
                    "customer": o.customer,
                    "total": o.total,
                    "status": o.status,
                    "items_count": o.units or 0,
                    "created_at": o.created_at,
                }
                for o in pending
            ],
            "recent_movements": MovementSerializer(recent, many=True).data,
        })
