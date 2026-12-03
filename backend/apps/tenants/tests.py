from unittest.mock import patch

from django.contrib.auth import get_user_model
from django.test import SimpleTestCase, TestCase
from rest_framework.test import APIClient

from apps.gestion_usuarios.models import UserProfile
from .models import Tenant


User = get_user_model()


class HealthCheckTests(SimpleTestCase):
	def test_health_check_is_public_and_does_not_query_the_database(self):
		with self.assertNumQueries(0):
			response = self.client.get('/api/health/')

		self.assertEqual(response.status_code, 200)
		self.assertEqual(response.json(), {'status': 'ok'})


class TenantRegistrationTests(TestCase):
	url = '/api/tenants/register/'
	payload = {
		'tenant_name': 'Tienda Norte',
		'name': 'Ana Pérez',
		'email': 'ana@example.com',
		'password': 'Tienda-Pass-349!x',
	}

	def setUp(self):
		self.client = APIClient()

	def test_register_creates_active_tenant_owner_and_hides_secrets(self):
		response = self.client.post(self.url, self.payload, format='json')

		self.assertEqual(response.status_code, 201)
		self.assertEqual(response.data['tenant']['name'], 'Tienda Norte')
		self.assertEqual(response.data['user']['email'], 'ana@example.com')
		self.assertNotIn('password', response.data)
		self.assertNotIn('access', response.data)
		self.assertNotIn('refresh', response.data)

		user = User.objects.get(email='ana@example.com')
		profile = user.profile
		self.assertTrue(user.is_active)
		self.assertTrue(user.check_password(self.payload['password']))
		self.assertEqual(user.username, user.email)
		self.assertEqual(profile.role, 'propietario')
		self.assertEqual(profile.status, 'activo')
		self.assertEqual(profile.tenant.name, 'Tienda Norte')

	def test_register_rejects_duplicate_email_case_insensitively(self):
		self.client.post(self.url, self.payload, format='json')
		second_payload = {**self.payload, 'email': 'ANA@EXAMPLE.COM'}

		response = self.client.post(self.url, second_payload, format='json')

		self.assertEqual(response.status_code, 400)
		self.assertEqual(Tenant.objects.count(), 1)
		self.assertEqual(User.objects.filter(email__iexact='ana@example.com').count(), 1)

	def test_register_rejects_invalid_password(self):
		payload = {**self.payload, 'password': '123'}

		response = self.client.post(self.url, payload, format='json')

		self.assertEqual(response.status_code, 400)
		self.assertIn('password', response.data)
		self.assertEqual(Tenant.objects.count(), 0)
		self.assertEqual(User.objects.count(), 0)

	def test_profile_creation_failure_rolls_back_tenant_and_user(self):
		self.client.raise_request_exception = False
		with patch(
			'apps.tenants.views.UserProfile.objects.create',
			side_effect=RuntimeError('profile creation failed'),
		):
			response = self.client.post(self.url, self.payload, format='json')

		self.assertEqual(response.status_code, 500)
		self.assertEqual(Tenant.objects.count(), 0)
		self.assertEqual(User.objects.count(), 0)
