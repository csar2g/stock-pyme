
import uuid

from datetime import timedelta

from django.contrib.auth import get_user_model
from django.conf import settings
from django.contrib.auth.password_validation import validate_password
from django.core.exceptions import ValidationError
from django.core.mail import send_mail
from django.db import transaction
from django.utils import timezone

from rest_framework import generics, status
from rest_framework.permissions import AllowAny, IsAuthenticated
from rest_framework.response import Response
from rest_framework.views import APIView

from rest_framework_simplejwt.tokens import RefreshToken

from .models import UserProfile
from .permissions import IsBusinessAdmin
from .serializers import UserListSerializer, LoginSerializer


User = get_user_model()


# ==========================================
# LOGIN
# ==========================================

class LoginView(APIView):

    permission_classes = [AllowAny]

    def post(self, request):

        serializer = LoginSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)

        email = serializer.validated_data['email'].strip().lower()
        password = serializer.validated_data['password']

        try:
            user = User.objects.get(email__iexact=email)

        except User.DoesNotExist:
            return Response(
                {'detail': 'Correo o contraseña incorrectos.'},
                status=status.HTTP_401_UNAUTHORIZED
            )

        if not user.check_password(password):
            return Response(
                {'detail': 'Correo o contraseña incorrectos.'},
                status=status.HTTP_401_UNAUTHORIZED
            )

        if not user.is_active:
            return Response(
                {'detail': 'Esta cuenta no está activa.'},
                status=status.HTTP_403_FORBIDDEN
            )

        try:
            profile = UserProfile.objects.select_related(
                'tenant'
            ).get(user=user)

        except UserProfile.DoesNotExist:
            return Response(
                {'detail': 'El usuario no tiene un negocio asignado.'},
                status=status.HTTP_403_FORBIDDEN
            )

        if profile.status != 'activo':
            return Response(
                {'detail': 'Esta cuenta no está activa.'},
                status=status.HTTP_403_FORBIDDEN
            )

        refresh = RefreshToken.for_user(user)

        return Response(
            {
                'access': str(refresh.access_token),
                'refresh': str(refresh),

                'user': {
                    'id': user.id,
                    'name': user.get_full_name() or user.email,
                    'first_name': user.first_name,
                    'last_name': user.last_name,
                    'email': user.email,

                    'role': profile.role,
                    'status': profile.status,

                    'tenant_id': profile.tenant_id,
                    'tenant_name': str(profile.tenant),
                }
            },
            status=status.HTTP_200_OK
        )


# ==========================================
# LISTAR Y CREAR USUARIOS
# ==========================================

class UserListCreateView(generics.ListCreateAPIView):

    permission_classes = [
        IsAuthenticated,
        IsBusinessAdmin
    ]

    serializer_class = UserListSerializer

    def get_queryset(self):

        profile = self.request.user.profile

        return User.objects.filter(
            profile__tenant_id=profile.tenant_id
        ).select_related('profile')

    def create(self, request, *args, **kwargs):

        name = request.data.get('name', '').strip()
        email = request.data.get('email', '').strip().lower()
        role = request.data.get('role', 'vendedor')

        if not name:
            return Response(
                {'name': 'El nombre es obligatorio.'},
                status=status.HTTP_400_BAD_REQUEST
            )

        if not email:
            return Response(
                {'email': 'El correo es obligatorio.'},
                status=status.HTTP_400_BAD_REQUEST
            )

        if User.objects.filter(email__iexact=email).exists():
            return Response(
                {'email': 'Ya existe una cuenta con este correo.'},
                status=status.HTTP_400_BAD_REQUEST
            )

        valid_roles = dict(UserProfile.ROLE_CHOICES)

        if role not in valid_roles or role == 'propietario':
            return Response(
                {'role': 'El rol seleccionado no es válido.'},
                status=status.HTTP_400_BAD_REQUEST
            )

        first_name, *last_names = name.split(' ', 1)
        last_name = last_names[0] if last_names else ''

        admin_profile = request.user.profile
        token = uuid.uuid4()

        with transaction.atomic():

            user = User.objects.create(
                username=email,
                email=email,
                first_name=first_name,
                last_name=last_name,
                is_active=False
            )

            user.set_unusable_password()
            user.save()

            UserProfile.objects.create(
                user=user,
                tenant_id=admin_profile.tenant_id,
                role=role,
                status='invitacion_enviada',
                invitation_token=token,
                invitation_expires_at=(
                    timezone.now() + timedelta(days=2)
                )
            )

        invitation_url = (
            f'{settings.FRONTEND_URL}/accept-invitation/{token}'
        )

        try:
            email_sent = send_mail(
                subject='Invitación a tu equipo',
                message=(
                    f'Hola {name},\n\n'
                    'Has recibido una invitación para unirte a un negocio.\n\n'
                    f'Para crear tu contraseña, visita:\n{invitation_url}\n\n'
                    'Este enlace expirará en 48 horas.'
                ),
                from_email=settings.DEFAULT_FROM_EMAIL,
                recipient_list=[email],
                fail_silently=False
            ) > 0
        except Exception:
            email_sent = False

        response_data = self.get_serializer(user).data
        response_data['invitation_email_sent'] = email_sent
        response_data['detail'] = (
            'Usuario creado y invitación enviada.'
            if email_sent else
            'Usuario creado, pero no se pudo enviar la invitación por correo.'
        )

        return Response(response_data, status=status.HTTP_201_CREATED)


# ==========================================
# ACEPTAR INVITACION
# ==========================================

class AcceptInvitationView(APIView):

    permission_classes = [AllowAny]

    def post(self, request):

        token = request.data.get('token')
        password = request.data.get('password')

        if not token or not password:
            return Response(
                {'detail': 'Token y contraseña son obligatorios.'},
                status=status.HTTP_400_BAD_REQUEST
            )

        try:
            profile = UserProfile.objects.select_related(
                'user'
            ).get(
                invitation_token=token,
                status='invitacion_enviada'
            )

        except (UserProfile.DoesNotExist, ValueError):
            return Response(
                {'detail': 'La invitación no es válida.'},
                status=status.HTTP_400_BAD_REQUEST
            )

        if (
            not profile.invitation_expires_at
            or profile.invitation_expires_at < timezone.now()
        ):
            return Response(
                {'detail': 'La invitación ha expirado.'},
                status=status.HTTP_400_BAD_REQUEST
            )

        user = profile.user

        try:
            validate_password(password, user=user)

        except ValidationError as error:
            return Response(
                {'password': error.messages},
                status=status.HTTP_400_BAD_REQUEST
            )

        user.set_password(password)
        user.is_active = True
        user.save()

        profile.status = 'activo'
        profile.invitation_token = None
        profile.invitation_expires_at = None
        profile.save()

        return Response(
            {'detail': 'Tu cuenta ha sido activada.'},
            status=status.HTTP_200_OK
        )


# ==========================================
# ACTUALIZAR ROL
# ==========================================

class UpdateUserRoleView(APIView):

    permission_classes = [
        IsAuthenticated,
        IsBusinessAdmin
    ]

    def patch(self, request, user_id):

        admin_profile = request.user.profile

        try:
            profile = UserProfile.objects.get(
                user_id=user_id,
                tenant_id=admin_profile.tenant_id
            )

        except UserProfile.DoesNotExist:
            return Response(
                {'detail': 'Usuario no encontrado.'},
                status=status.HTTP_404_NOT_FOUND
            )

        role = request.data.get('role')

        valid_roles = dict(UserProfile.ROLE_CHOICES)

        if role not in valid_roles or role == 'propietario':
            return Response(
                {'role': 'El rol no es válido.'},
                status=status.HTTP_400_BAD_REQUEST
            )

        profile.role = role
        profile.save()

        return Response(
            {
                'detail': 'Rol actualizado.',
                'role': profile.role
            },
            status=status.HTTP_200_OK
        )

