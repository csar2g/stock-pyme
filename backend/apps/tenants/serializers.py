from django.contrib.auth import get_user_model
from django.contrib.auth.password_validation import validate_password
from django.core.exceptions import ValidationError

from rest_framework import serializers


User = get_user_model()


class TenantRegistrationSerializer(serializers.Serializer):
    tenant_name = serializers.CharField(max_length=150)
    name = serializers.CharField(max_length=150)
    email = serializers.EmailField()
    password = serializers.CharField(write_only=True, trim_whitespace=False)

    def validate_email(self, value):
        email = value.strip().lower()
        if (
            User.objects.filter(email__iexact=email).exists()
            or User.objects.filter(username__iexact=email).exists()
        ):
            raise serializers.ValidationError(
                'Ya existe una cuenta con este correo.'
            )
        return email

    def validate(self, attrs):
        first_name, *last_names = attrs['name'].strip().split(' ', 1)
        user = User(
            username=attrs['email'],
            email=attrs['email'],
            first_name=first_name,
            last_name=last_names[0] if last_names else '',
        )
        try:
            validate_password(attrs['password'], user=user)
        except ValidationError as error:
            raise serializers.ValidationError(
                {'password': error.messages}
            ) from error
        return attrs