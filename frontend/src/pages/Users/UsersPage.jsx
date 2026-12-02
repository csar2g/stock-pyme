
import { useEffect, useMemo, useState } from 'react';

import {
  History,
  Pencil,
  ShieldCheck,
  UserCheck,
  UserPlus,
  Users,
} from 'lucide-react';

import { Avatar } from '@/components/ui/Avatar';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { PageHeader } from '@/components/ui/PageHeader';
import { SearchInput, FilterSelect } from '@/components/ui/Toolbar';
import { TextField } from '@/components/ui/TextField';

import { useAuth } from '@/context/AuthContext';

import {
  ROLE_DESCRIPTIONS,
  ROLE_LABELS,
  USER_STATUS,
} from '@/utils/labels';

import './UsersPage.css';

const API_URL = import.meta.env.VITE_API_URL;

const ROLES = Object.keys(ROLE_LABELS);

export function UsersPage() {
  const { user: me } = useAuth();

  // Usuarios obtenidos desde Django
  const [list, setList] = useState([]);

  // Estados de carga
  const [loading, setLoading] = useState(true);
  const [creating, setCreating] = useState(false);

  // Errores de la API
  const [apiError, setApiError] = useState('');

  // Filtros
  const [query, setQuery] = useState('');
  const [roleFilter, setRoleFilter] = useState('all');

  // Formulario
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState('vendedor');

  const [errors, setErrors] = useState({});

  // Obtener token JWT
  function getToken() {
    return localStorage.getItem('access_token');
  }

  // Consultar usuarios desde Django
  useEffect(() => {
    async function fetchUsers() {
      try {
        setLoading(true);
        setApiError('');

        const token = getToken();

        if (!token) {
          setApiError(
            'No se encontró una sesión activa.'
          );
          return;
        }

        const response = await fetch(
          `${API_URL}/api/users/`,
          {
            method: 'GET',
            headers: {
              Authorization: `Bearer ${token}`,
              'Content-Type': 'application/json',
            },
          }
        );

        const data = await response.json();

        if (!response.ok) {
          throw new Error(
            data.detail ||
            'No se pudieron cargar los usuarios.'
          );
        }

        // Compatible con respuestas paginadas
        const users = Array.isArray(data)
          ? data
          : data.results || [];

        setList(users);

      } catch (error) {
        setApiError(
          error.message ||
          'Ocurrió un error al consultar usuarios.'
        );
      } finally {
        setLoading(false);
      }
    }

    fetchUsers();
  }, []);

  // Buscar y filtrar usuarios
  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();

    return list.filter((u) => {
      const matchesRole =
        roleFilter === 'all' ||
        u.role === roleFilter;

      const matchesQuery =
        !q ||
        (u.name || '').toLowerCase().includes(q) ||
        (u.email || '').toLowerCase().includes(q);

      return matchesRole && matchesQuery;
    });
  }, [list, query, roleFilter]);

  // Estadísticas
  const active = list.filter(
    (u) => u.status === 'activo'
  ).length;

  const disabled = list.filter(
    (u) => u.status === 'desactivado'
  ).length;

  // Limpiar formulario
  function handleCancel() {
    setName('');
    setEmail('');
    setPassword('');
    setRole('vendedor');
    setErrors({});
  }

  // Validar formulario
  function validateForm() {
    const next = {};

    if (!name.trim()) {
      next.name = 'Escribe el nombre completo.';
    }

    if (!/^\S+@\S+\.\S+$/.test(email.trim())) {
      next.email =
        'Escribe un correo electrónico válido.';
    }

    if (
      list.some(
        (u) =>
          u.email.toLowerCase() ===
          email.trim().toLowerCase()
      )
    ) {
      next.email =
        'Ya existe una cuenta con este correo.';
    }

    if (password.length < 8) {
      next.password =
        'La contraseña debe tener al menos 8 caracteres.';
    }

    if (!ROLES.includes(role)) {
      next.role = 'Selecciona un rol válido.';
    }

    setErrors(next);

    return Object.keys(next).length === 0;
  }

  // Crear usuario en Django
  async function handleSubmit(e) {
    e.preventDefault();

    setApiError('');

    if (!validateForm()) {
      return;
    }

    try {
      setCreating(true);

      const token = getToken();

      if (!token) {
        setApiError(
          'Tu sesión ha expirado. Inicia sesión nuevamente.'
        );
        return;
      }

      const response = await fetch(
        `${API_URL}/api/users/`,
        {
          method: 'POST',
          headers: {
            Authorization: `Bearer ${token}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            name: name.trim(),
            email: email.trim().toLowerCase(),
            password,
            role,
          }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        setErrors({
          name: data.name,
          email: data.email,
          password: Array.isArray(data.password)
            ? data.password.join(' ')
            : data.password,
          role: data.role,
        });

        setApiError(
          data.detail ||
          'No se pudo crear el usuario.'
        );

        return;
      }

      // Agregar el usuario creado a la lista
      setList((prev) => [...prev, data]);

      // Limpiar formulario
      handleCancel();

    } catch (error) {
      setApiError(
        error.message ||
        'Error al conectar con el servidor.'
      );
    } finally {
      setCreating(false);
    }
  }

  return (
    <>
      <PageHeader
        title="Gestión de usuarios"
        subtitle="Dale a cada persona el acceso que necesita para trabajar."
        action={
          <span className="users__admin-tag">
            Solo para administradores
          </span>
        }
      />

      {/* Estadísticas */}
      <section
        className="stats-grid"
        aria-label="Resumen"
      >
        <div className="card users__stat">
          <Users size={20} />

          <strong>{list.length}</strong>

          <span>Usuarios en el negocio</span>
        </div>

        <div className="card users__stat">
          <UserCheck size={20} />

          <strong>{active}</strong>

          <span>Cuentas activas</span>
        </div>

        <div className="card users__stat">
          <Users size={20} />

          <strong>{disabled}</strong>

          <span>Cuentas desactivadas</span>
        </div>
      </section>

      <div className="users__grid">
        <div className="users__left">

          {/* Tabla de usuarios */}
          <section className="card users__team">
            <div className="users__team-head">
              <h2 className="card__title">
                Tu equipo
              </h2>

              <span className="muted">
                {list.length} usuarios
              </span>
            </div>

            <div className="users__filters">
              <SearchInput
                withIcon
                value={query}
                onChange={setQuery}
                placeholder="Buscar por nombre o correo"
              />

              <FilterSelect
                label="Rol"
                value={roleFilter}
                onChange={setRoleFilter}
                options={[
                  {
                    value: 'all',
                    label: 'Todos los roles',
                  },
                  ...ROLES.map((r) => ({
                    value: r,
                    label: ROLE_LABELS[r],
                  })),
                ]}
              />
            </div>

            {/* Errores de la API */}
            {apiError && (
              <div className="users__error">
                {apiError}
              </div>
            )}

            {loading ? (
              <p className="muted">
                Cargando usuarios...
              </p>
            ) : (
              <table className="users__table">
                <thead>
                  <tr>
                    <th>Usuario</th>
                    <th>Rol</th>
                    <th>Estado</th>
                    <th />
                  </tr>
                </thead>

                <tbody>
                  {filtered.map((u) => {
                    const statusInfo =
                      USER_STATUS[u.status] || {
                        label: u.status,
                        tone: 'neutral',
                      };

                    return (
                      <tr key={u.id}>
                        <td>
                          <div className="users__person">
                            <Avatar
                              name={u.name}
                              size="sm"
                            />

                            <div>
                              <strong>
                                {u.name}

                                {String(u.id) ===
                                  String(me?.id) &&
                                  ' · Tú'}
                              </strong>

                              <small>
                                {u.email}
                              </small>

                              <small>
                                {u.lastAccess ||
                                  'Sin acceso aún'}
                              </small>
                            </div>
                          </div>
                        </td>

                        <td>
                          {ROLE_LABELS[u.role] ||
                            u.role}
                        </td>

                        <td>
                          <Badge
                            tone={statusInfo.tone}
                          >
                            {statusInfo.label}
                          </Badge>
                        </td>

                        <td className="users__edit">
                          <button
                            type="button"
                            aria-label={`Editar a ${u.name}`}
                            title="Editar usuario"
                            onClick={() => {
                              setApiError(
                                'La edición de usuarios todavía no está implementada.'
                              );
                            }}
                          >
                            <Pencil size={16} />
                          </button>
                        </td>
                      </tr>
                    );
                  })}

                  {filtered.length === 0 && (
                    <tr>
                      <td
                        colSpan={4}
                        className="users__empty"
                      >
                        No encontramos usuarios con esos
                        filtros.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            )}

            <div className="users__team-foot">
              <span className="muted">
                Mostrando {filtered.length} de{' '}
                {list.length} usuarios
              </span>
            </div>
          </section>

          {/* Información */}
          <section className="card users__info">
            <h2>
              <ShieldCheck size={18} />

              Un acceso para cada responsabilidad
            </h2>

            <p>
              Cada persona verá solo las opciones de su
              rol. Únicamente el administrador puede
              crear cuentas y cambiar permisos.
            </p>

            <hr />

            <h3>
              <History size={16} />

              Cada movimiento queda identificado
            </h3>

            <p>
              Las entradas y salidas guardan quién las
              realizó y su fecha y hora. Evita compartir
              cuentas entre personas.
            </p>
          </section>
        </div>

        {/* Formulario para crear usuarios */}
        <form
          className="card users__form"
          onSubmit={handleSubmit}
          noValidate
        >
          <div className="users__form-head">
            <div>
              <h2 className="card__title">
                Crear cuenta
              </h2>

              <p className="card__subtitle">
                Agrega a alguien a tu equipo.
              </p>
            </div>

            <span className="users__form-icon">
              <UserPlus size={18} />
            </span>
          </div>

          <TextField
            label="Nombre completo"
            placeholder="Elena Ramírez"
            value={name}
            onChange={(e) =>
              setName(e.target.value)
            }
            error={errors.name}
          />

          <TextField
            label="Correo electrónico"
            type="email"
            placeholder="elena@laesquina.mx"
            value={email}
            onChange={(e) =>
              setEmail(e.target.value)
            }
            error={errors.email}
          />

          <TextField
            label="Contraseña"
            type="password"
            placeholder="Mínimo 8 caracteres"
            value={password}
            onChange={(e) =>
              setPassword(e.target.value)
            }
            error={errors.password}
          />

          <fieldset className="users__roles">
            <legend>Rol de la cuenta</legend>

            {ROLES.map((r) => (
              <label
                key={r}
                className={`users__role ${
                  role === r ? 'is-selected' : ''
                }`}
              >
                <input
                  type="radio"
                  name="role"
                  value={r}
                  checked={role === r}
                  onChange={() => setRole(r)}
                />

                <span>
                  <strong>
                    {ROLE_LABELS[r]}
                  </strong>

                  <small>
                    {ROLE_DESCRIPTIONS[r]}
                  </small>
                </span>
              </label>
            ))}
          </fieldset>

          {errors.role && (
            <p className="users__error">
              {errors.role}
            </p>
          )}

          <p className="users__hint">
            La cuenta se creará directamente. El usuario
            podrá iniciar sesión con su correo y contraseña.
            No se enviará ningún correo.
          </p>

          <Button
            type="submit"
            size="lg"
            fullWidth
            disabled={creating}
            icon={<UserPlus size={16} />}
          >
            {creating
              ? 'Creando cuenta...'
              : 'Crear cuenta'}
          </Button>

          <Button
            type="button"
            variant="ghost"
            fullWidth
            onClick={handleCancel}
            disabled={creating}
          >
            Cancelar
          </Button>
        </form>
      </div>
    </>
  );
}

