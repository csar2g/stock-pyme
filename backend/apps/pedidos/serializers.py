from decimal import Decimal

from django.db import transaction
from rest_framework import serializers

from apps.inventario.models import Product
from .models import Order, OrderItem

from apps.movimientos.models import Movement
from apps.movimientos.services import apply_movement


class OrderItemSerializer(serializers.ModelSerializer):
    subtotal = serializers.DecimalField(max_digits=12, decimal_places=2, read_only=True)

    class Meta:
        model = OrderItem
        fields = ["id", "product_name", "sku", "quantity", "unit_price", "subtotal"]


class OrderSerializer(serializers.ModelSerializer):
    items = OrderItemSerializer(many=True, read_only=True)
    items_count = serializers.SerializerMethodField()

    class Meta:
        model = Order
        fields = ["id", "number", "customer", "notes", "status", "total",
                  "items_count", "created_at", "delivered_at", "items"]

    def get_items_count(self, obj):
        return sum(i.quantity for i in obj.items.all())


class OrderItemInputSerializer(serializers.Serializer):
    product = serializers.IntegerField()
    quantity = serializers.IntegerField(min_value=1)


class OrderCreateSerializer(serializers.Serializer):
    customer = serializers.CharField(max_length=200)
    notes = serializers.CharField(required=False, allow_blank=True, default="")
    items = OrderItemInputSerializer(many=True, allow_empty=False)

    def create(self, validated_data):
        tenant = self.context["tenant"]

        # junta líneas repetidas del mismo producto
        requested = {}
        for it in validated_data["items"]:
            requested[it["product"]] = requested.get(it["product"], 0) + it["quantity"]

        with transaction.atomic():
            products = {
                p.id: p
                for p in Product.objects.select_for_update()
                .filter(tenant=tenant, is_active=True, id__in=requested.keys())
                .order_by("id")
            }
            if set(requested) - set(products):
                raise serializers.ValidationError({"detail": "Alguno de los productos no existe."})

            for pid, qty in requested.items():
                p = products[pid]
                if qty > p.stock:
                    raise serializers.ValidationError(
                        {"detail": f"Stock insuficiente de «{p.name}» (disponible: {p.stock})."}
                    )

            last = (Order.objects.filter(tenant=tenant)
                    .order_by("-number").values_list("number", flat=True).first() or 0)
            order = Order.objects.create(
                tenant=tenant,
                number=last + 1,
                customer=validated_data["customer"].strip(),
                notes=validated_data["notes"],
            )

            total = Decimal("0")
            for pid, qty in requested.items():
                p = products[pid]
                OrderItem.objects.create(
                    order=order, product=p, product_name=p.name, sku=p.sku,
                    quantity=qty, unit_price=p.price,
                )
                apply_movement(
                    tenant=tenant, product=p, type=Movement.Type.SALIDA, delta=-qty,
                    user=self.context.get("user"), reference=f"Pedido #{order.number}",
                )
                total += p.price * qty

            order.total = total
            order.save(update_fields=["total"])
        return order
