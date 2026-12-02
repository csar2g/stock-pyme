from decimal import Decimal
from django.db import models


NEXT = {
    "por_confirmar": "por_preparar",
    "por_preparar": "en_preparacion",
    "en_preparacion": "entregado",
}

class Order(models.Model):
    class Status(models.TextChoices):
        POR_CONFIRMAR = "por_confirmar", "Por confirmar"
        POR_PREPARAR = "por_preparar", "Por preparar"
        EN_PREPARACION = "en_preparacion", "En preparación"
        ENTREGADO = "entregado", "Entregado"
        CANCELADO = "cancelado", "Cancelado"


    tenant = models.ForeignKey("tenants.Tenant", on_delete=models.CASCADE, related_name="orders")
    number = models.PositiveIntegerField()  # consecutivo por tenant
    customer = models.CharField(max_length=200)
    notes = models.TextField(blank=True)
    status = models.CharField(max_length=20, choices=Status.choices, default=Status.POR_CONFIRMAR)
    total = models.DecimalField(max_digits=12, decimal_places=2, default=Decimal("0"))
    created_at = models.DateTimeField(auto_now_add=True)
    delivered_at = models.DateTimeField(null=True, blank=True)

    class Meta:
        ordering = ["-created_at", "-id"]
        constraints = [
            models.UniqueConstraint(fields=["tenant", "number"], name="unique_order_number_per_tenant"),
        ]

    def __str__(self):
        return f"#{self.number} - {self.customer}"


class OrderItem(models.Model):
    order = models.ForeignKey(Order, on_delete=models.CASCADE, related_name="items")
    # SET_NULL: si borran el producto, el historial del pedido se conserva
    product = models.ForeignKey("inventario.Product", on_delete=models.SET_NULL, null=True, blank=True)
    product_name = models.CharField(max_length=200)  # copia al momento de la venta
    sku = models.CharField(max_length=50)
    quantity = models.PositiveIntegerField()
    unit_price = models.DecimalField(max_digits=10, decimal_places=2)

    @property
    def subtotal(self):
        return self.unit_price * self.quantity
