from django.contrib.auth import get_user_model
from django.utils import timezone

from rest_framework import serializers

from .models import UserProfile

User = get_user_model()


class UserListSerializer(serializers.ModelSerializer):

    name = serializers.SerializerMethodField()
    role = serializers.CharField(
        source='profile.role'
    )
    status = serializers.CharField(
        source='profile.status'
    )
    lastAccess = serializers.SerializerMethodField()

    class Meta:
        model = User
        fields = [
            'id',
            'name',
            'email',
            'role',
            'status',
            'lastAccess',
        ]

    def get_name(self, obj):
        return obj.get_full_name() or obj.username

    def get_lastAccess(self, obj):

        if not obj.last_login:
            return 'Sin acceso aún'

        return timezone.localtime(
            obj.last_login
        ).strftime('%d/%m/%Y %H:%M')


class LoginSerializer(serializers.Serializer):

    email = serializers.EmailField()

    password = serializers.CharField(
        write_only=True,
        trim_whitespace=False
    )

