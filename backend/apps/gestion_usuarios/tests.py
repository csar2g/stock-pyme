from unittest.mock import patch

from django.contrib.auth import get_user_model
from django.test import TestCase, override_settings
from rest_framework.test import APIClient
from rest_framework_simplejwt.tokens import RefreshToken

from apps.tenants.models import Tenant
from .models import UserProfile


User = get_user_model()


class UserInvitationTests(TestCase):
	def setUp(self):
		self.client = APIClient()
		self.tenant = Tenant.objects.create(name='Tienda')
		self.owner = User.objects.create_user(
			username='owner@example.com',
			email='owner@example.com',
			password='Owner-Pass-349!x',
		)
		UserProfile.objects.create(
			user=self.owner,
			tenant=self.tenant,
			role='propietario',
			status='activo',
		)
		self.client.force_authenticate(user=self.owner)

	@patch('apps.gestion_usuarios.views.send_mail', side_effect=OSError('SMTP unavailable'))
	def test_invitation_persists_when_email_delivery_fails(self, send_mail):
		response = self.client.post(
			'/api/users/',
			{'name': 'Vendedor Uno', 'email': 'seller@example.com', 'role': 'vendedor'},
			format='json',
		)

		self.assertEqual(response.status_code, 201)
		self.assertFalse(response.data['invitation_email_sent'])
		self.assertIn('no se pudo enviar', response.data['detail'])
		send_mail.assert_called_once()

		user = User.objects.get(email='seller@example.com')
		self.assertFalse(user.is_active)
		self.assertFalse(user.has_usable_password())
		self.assertEqual(user.profile.status, 'invitacion_enviada')

	@override_settings(
		FRONTEND_URL='https://app.example.test',
		DEFAULT_FROM_EMAIL='invitations@example.test',
	)
	@patch('apps.gestion_usuarios.views.send_mail', return_value=1)
	def test_invitation_uses_configured_frontend_and_sender(self, send_mail):
		response = self.client.post(
			'/api/users/',
			{'name': 'Vendedor Dos', 'email': 'seller2@example.com', 'role': 'vendedor'},
			format='json',
		)

		self.assertEqual(response.status_code, 201)
		self.assertTrue(response.data['invitation_email_sent'])
		message = send_mail.call_args.kwargs['message']
		token = User.objects.get(email='seller2@example.com').profile.invitation_token
		self.assertIn(
			f'https://app.example.test/accept-invitation/{token}',
			message,
		)
		self.assertEqual(
			send_mail.call_args.kwargs['from_email'],
			'invitations@example.test',
		)

	def test_token_refresh_endpoint_returns_new_access_token(self):
		refresh = RefreshToken.for_user(self.owner)

		response = self.client.post(
			'/api/users/token/refresh/',
			{'refresh': str(refresh)},
			format='json',
		)

		self.assertEqual(response.status_code, 200)
		self.assertIn('access', response.data)
