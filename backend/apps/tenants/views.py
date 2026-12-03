from django.contrib.auth import get_user_model
from django.db import IntegrityError, transaction

from rest_framework import status
from rest_framework.permissions import AllowAny
from rest_framework.response import Response
from rest_framework.views import APIView

from apps.gestion_usuarios.models import UserProfile
from .models import Tenant
from .serializers import TenantRegistrationSerializer


User = get_user_model()


class TenantRegistrationView(APIView):
	permission_classes = [AllowAny]

	def post(self, request):
		serializer = TenantRegistrationSerializer(data=request.data)
		serializer.is_valid(raise_exception=True)
		data = serializer.validated_data
		email = data['email'].strip().lower()
		first_name, *last_names = data['name'].strip().split(' ', 1)

		try:
			with transaction.atomic():
				tenant = Tenant.objects.create(name=data['tenant_name'].strip())
				user = User.objects.create_user(
					username=email,
					email=email,
					password=data['password'],
					first_name=first_name,
					last_name=last_names[0] if last_names else '',
					is_active=True,
				)
				UserProfile.objects.create(
					user=user,
					tenant=tenant,
					role='propietario',
					status='activo',
				)
		except IntegrityError:
			return Response(
				{'email': 'Ya existe una cuenta con este correo.'},
				status=status.HTTP_400_BAD_REQUEST,
			)

		return Response(
			{
				'detail': 'Negocio y cuenta creados correctamente.',
				'tenant': {'id': tenant.id, 'name': tenant.name},
				'user': {
					'id': user.id,
					'name': user.get_full_name() or user.email,
					'email': user.email,
				},
			},
			status=status.HTTP_201_CREATED,
		)
