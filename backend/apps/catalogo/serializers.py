from django.db import transaction
from rest_framework import serializers

from apps.inventario.models import Product
from apps.movimientos.models import Movement
from apps.movimientos.services import apply_movement
from .models import Category

def resolve_category(tenant, name):
    """Devuelve el nombre canónico de la categoría; la crea si no existe."""
    name = name.strip()
    cat = Category.objects.filter(tenant=tenant, name__iexact=name).first()
    return (cat or Category.objects.create(tenant=tenant, name=name)).name


class CatalogProductSerializer(serializers.ModelSerializer):
    initial_stock = serializers.IntegerField(write_only=True, required=False, min_value=0, default=0)

    class Meta:
        model = Product
        fields = ["id", "name", "sku", "category", "price", "stock", "min_stock",
                  "location", "is_active", "initial_stock"]
        read_only_fields = ["stock"]

    def validate_name(self, value):
        value = value.strip()
        if not value:
            raise serializers.ValidationError("Escribe el nombre del producto.")
        return value

    def validate_category(self, value):
        value = value.strip()
        if not value:
            raise serializers.ValidationError("Escribe o selecciona una categoría.")
        return value

    def validate_price(self, value):
        if value < 0:
            raise serializers.ValidationError("El precio no puede ser negativo.")
        return value

    def validate_sku(self, value):
        value = value.strip()
        qs = Product.objects.filter(tenant=self.context["tenant"], sku=value)
        if self.instance:
            qs = qs.exclude(pk=self.instance.pk)
        if qs.exists():
            raise serializers.ValidationError("Ya existe un producto con ese código.")
        return value

    def create(self, validated_data):
        tenant = self.context["tenant"]
        initial = validated_data.pop("initial_stock", 0)
        with transaction.atomic():
            validated_data["category"] = resolve_category(tenant, validated_data["category"])
            product = Product.objects.create(tenant=tenant, stock=0, **validated_data)
            if initial > 0:
                apply_movement(
                    tenant=tenant, product=product, type=Movement.Type.ENTRADA, delta=initial,
                    user=self.context.get("user"), notes="Stock inicial",
                )
        return product

    def update(self, instance, validated_data):
        validated_data.pop("initial_stock", None)
        if "category" in validated_data:
            validated_data["category"] = resolve_category(instance.tenant, validated_data["category"])
        return super().update(instance, validated_data)


class CategorySerializer(serializers.ModelSerializer):
    products_count = serializers.IntegerField(read_only=True)

    class Meta:
        model = Category
        fields = ["id", "name", "products_count"]

    def validate_name(self, value):
        value = value.strip()
        if not value:
            raise serializers.ValidationError("Escribe el nombre de la categoría.")
        qs = Category.objects.filter(tenant=self.context["tenant"], name__iexact=value)
        if self.instance:
            qs = qs.exclude(pk=self.instance.pk)
        if qs.exists():
            raise serializers.ValidationError("Ya existe una categoría con ese nombre.")
        return value

    def update(self, instance, validated_data):
        old = instance.name
        with transaction.atomic():
            instance = super().update(instance, validated_data)
            if old != instance.name:  # renombrar también en los productos
                Product.objects.filter(tenant=instance.tenant, category=old).update(category=instance.name)
        return instance
