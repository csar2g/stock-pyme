from rest_framework.exceptions import ValidationError

from .models import Movement


def user_display_name(user):
    if user is None:
        return ""
    return user.get_full_name().strip() or user.username or user.email


def apply_movement(*, tenant, product, type, delta, user=None, notes="", reference=""):
    """Cambia el stock del producto y registra el movimiento.
    Debe llamarse dentro de transaction.atomic() y con el producto bloqueado (select_for_update)."""
    before = product.stock
    after = before + delta
    if after < 0:
        raise ValidationError({"detail": f"Stock insuficiente de «{product.name}» (disponible: {before})."})

    product.stock = after
    product.save(update_fields=["stock"])

    return Movement.objects.create(
        tenant=tenant,
        product=product,
        product_name=product.name,
        sku=product.sku,
        type=type,
        quantity=delta,
        stock_before=before,
        stock_after=after,
        notes=notes,
        reference=reference,
        responsible=user if getattr(user, "is_authenticated", False) else None,
        responsible_name=user_display_name(user),
    )
