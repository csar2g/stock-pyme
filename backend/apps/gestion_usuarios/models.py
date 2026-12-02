import uuid

from django.conf import settings
from django.db import models


class UserProfile(models.Model):

    ROLE_CHOICES = [
        ('propietario', 'Propietario'),
        ('administrador', 'Administrador'),
        ('vendedor', 'Vendedor'),
        ('almacen', 'Almacén'),
    ]

    STATUS_CHOICES = [
        ('activo', 'Activo'),
        ('invitacion_enviada', 'Invitación enviada'),
        ('inactivo', 'Inactivo'),
    ]

    user = models.OneToOneField(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name='profile'
    )

    tenant = models.ForeignKey(
        'tenants.Tenant',
        on_delete=models.CASCADE,
        related_name='users'
    )

    role = models.CharField(
        max_length=30,
        choices=ROLE_CHOICES,
        default='vendedor'
    )

    status = models.CharField(
        max_length=30,
        choices=STATUS_CHOICES,
        default='activo'
    )

    invitation_token = models.UUIDField(
        default=None,
        null=True,
        blank=True,
        unique=True
    )

    invitation_expires_at = models.DateTimeField(
        null=True,
        blank=True
    )

    created_at = models.DateTimeField(
        auto_now_add=True
    )

    updated_at = models.DateTimeField(
        auto_now=True
    )

    def __str__(self):
        return f'{self.user.email} - {self.role}'

