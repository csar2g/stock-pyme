from django.conf import settings
from django.db import models


class Movement(models.Model):
    class Type(models.TextChoices):
        ENTRADA = "entrada", "Entrada"
        SALIDA = "salida", "Salida"
        AJUSTE = "ajuste", "Ajuste"

    tenant = models.ForeignKey("tenants.Tenant", on_delete=models.CASCADE, related_name="movements")
    product = models.ForeignKey("inventario.Product", on_delete=models.SET_NULL, null=True, blank=True,
                                related_name="movements")
    product_name = models.CharField(max_length=200)  # copia al momento del movimiento
    sku = models.CharField(max_length=50)
    type = models.CharField(max_length=10, choices=Type.choices)
    quantity = models.IntegerField()  # con signo: entrada +, salida -, ajuste +/-
    stock_before = models.PositiveIntegerField()
    stock_after = models.PositiveIntegerField()
    notes = models.TextField(blank=True)
    reference = models.CharField(max_length=100, blank=True)  # ej. "Pedido #12"
    responsible = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.SET_NULL, null=True, blank=True,
                                    related_name="+")
    responsible_name = models.CharField(max_length=150, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["-created_at", "-id"]
        indexes = [models.Index(fields=["tenant", "-created_at"])]

    def __str__(self):
        return f"{self.type} {self.quantity} · {self.product_name}"
