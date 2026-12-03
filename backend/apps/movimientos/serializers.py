from django.db import transaction
from rest_framework import serializers

from apps.inventario.models import Product
from .models import Movement
from .services import apply_movement


class MovementSerializer(serializers.ModelSerializer):
    class Meta:
        model = Movement
        fields = ["id", "product", "product_name", "sku", "type", "quantity", "stock_before",
                  "stock_after", "notes", "reference", "responsible_name", "created_at"]


class MovementCreateSerializer(serializers.Serializer):
    product = serializers.IntegerField()
    type = serializers.ChoiceField(choices=Movement.Type.choices)
    # entrada/salida: unidades (>= 1). ajuste: stock real contado (>= 0)
    quantity = serializers.IntegerField(min_value=0)
    notes = serializers.CharField(required=False, allow_blank=True, default="")

    def validate(self, data):
        if data["type"] != Movement.Type.AJUSTE and data["quantity"] < 1:
            raise serializers.ValidationError({"detail": "La cantidad debe ser mayor a 0."})
        return data

    def create(self, validated_data):
        tenant = self.context["tenant"]
        user = self.context["user"]
        kind = validated_data["type"]
        qty = validated_data["quantity"]

        with transaction.atomic():
            try:
                product = Product.objects.select_for_update().get(
                    pk=validated_data["product"], tenant=tenant, is_active=True
                )
            except Product.DoesNotExist:
                raise serializers.ValidationError({"detail": "El producto no existe."})

            if kind == Movement.Type.ENTRADA:
                delta = qty
            elif kind == Movement.Type.SALIDA:
                delta = -qty
            else:  # ajuste: el usuario indica el stock real y el servidor calcula la diferencia
                delta = qty - product.stock
                if delta == 0:
                    raise serializers.ValidationError({"detail": "El stock real es igual al actual."})

            return apply_movement(
                tenant=tenant, product=product, type=kind, delta=delta,
                user=user, notes=validated_data["notes"].strip(),
            )
