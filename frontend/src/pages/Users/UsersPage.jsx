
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
import { Modal } from '@/components/ui/Modal';
import { PageHeader } from '@/components/ui/PageHeader';
import { SearchInput, FilterSelect } from '@/components/ui/Toolbar';
import { TextField } from '@/components/ui/TextField';
import { createUser, getUsers, updateUserRole } from '@/services/users';

import { useAuth } from '@/context/AuthContext';

import {
  ROLE_DESCRIPTIONS,
  ROLE_LABELS,
  USER_STATUS,
} from '@/utils/labels';

import './UsersPage.css';

const ROLES = Object.keys(ROLE_LABELS).filter((role) => role !== 'propietario');

export function UsersPage() {
  const { user: me } = useAuth();

  // Usuarios obtenidos desde Django
  const [list, setList] = useState([]);

  // Estados de carga
  const [loading, setLoading] = useState(true);
  const [creating, setCreating] = useState(false);
  const [modalMode, setModalMode] = useState(null);
  const [selectedUser, setSelectedUser] = useState(null);
  const [modalError, setModalError] = useState('');

  // Errores de la API
  const [apiError, setApiError] = useState('');

  // Filtros
  const [query, setQuery] = useState('');
  const [roleFilter, setRoleFilter] = useState('all');

  // Formulario
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [role, setRole] = useState('vendedor');

  const [errors, setErrors] = useState({});

  useEffect(() => {
    async function fetchUsers() {
      try {
        setLoading(true);
        setApiError('');
        const data = await getUsers();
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

  const invitations = list.filter(
    (u) => u.status === 'invitacion_enviada'
  ).length;

  // Limpiar formulario
  function handleCancel() {
    setName('');
    setEmail('');
    setRole('vendedor');
    setErrors({});
    setModalError('');
    setSelectedUser(null);
    setModalMode(null);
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

    if (modalMode === 'create' &&
      list.some(
        (u) =>
          u.email.toLowerCase() ===
          email.trim().toLowerCase()
      )
    ) {
      next.email =
        'Ya existe una cuenta con este correo.';
    }

    if (!ROLES.includes(role)) {
      next.role = 'Selecciona un rol válido.';
    }

    setErrors(next);

    return Object.keys(next).length === 0;
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setModalError('');

    if (!validateForm()) {
      return;
    }

    try {
      setCreating(true);

      if (modalMode === 'edit' && selectedUser) {
        const result = await updateUserRole(selectedUser.id, role);
        setList((prev) => prev.map((item) => (
          item.id === selectedUser.id ? { ...item, role: result.role || role } : item
        )));
      } else {
        const created = await createUser({
          name: name.trim(),
          email: email.trim().toLowerCase(),
          role,
        });
        setList((prev) => [...prev, created]);
      }
      handleCancel();
    } catch (error) {
      setModalError(error.message || 'No se pudo guardar el usuario.');
    } finally {
      setCreating(false);
    }
  }

  function openCreateModal() {
    setName('');
    setEmail('');
    setRole('vendedor');
    setErrors({});
    setModalError('');
    setSelectedUser(null);
    setModalMode('create');
  }

  function openEditModal(targetUser) {
    setSelectedUser(targetUser);
    setName(targetUser.name || '');
    setEmail(targetUser.email || '');
    setRole(targetUser.role || 'vendedor');
    setErrors({});
    setModalError('');
    setModalMode('edit');
  }

  return (
    <>
      <PageHeader
        title="Gestión de usuarios"
        subtitle="Dale a cada persona el acceso que necesita para trabajar."
        action={
          <div className="users__header-actions">
            <span className="users__admin-tag">Solo para administradores</span>
            <Button icon={<UserPlus size={16} />} onClick={openCreateModal}>Crear usuario</Button>
          </div>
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

          <strong>{invitations}</strong>

          <span>Invitaciones pendientes</span>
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
                            onClick={() => openEditModal(u)}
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

        <section className="card users__form">
          <div className="users__form-head">
            <div>
              <h2 className="card__title">Invitaciones del equipo</h2>
              <p className="card__subtitle">Da acceso a las personas que trabajan en tu negocio.</p>
            </div>
          </div>
          <p className="users__hint">Las personas recibirán un correo para activar su cuenta y definir una contraseña.</p>
          <Button icon={<UserPlus size={16} />} onClick={openCreateModal}>Invitar usuario</Button>
        </section>
      </div>

      {modalMode && (
        <Modal
          title={modalMode === 'create' ? 'Invitar usuario' : 'Editar rol'}
          subtitle={modalMode === 'create' ? 'Agrega una persona al equipo de este negocio.' : `Actualiza los permisos de ${selectedUser?.name || 'este usuario'}.`}
          onClose={handleCancel}
          footer={(
            <>
              <button type="button" className="btn-ghost" onClick={handleCancel} disabled={creating}>Cancelar</button>
              <Button type="submit" form="user-modal-form" disabled={creating}>
                {creating ? 'Guardando…' : modalMode === 'create' ? 'Enviar invitación' : 'Guardar cambios'}
              </Button>
            </>
          )}
        >
          <form id="user-modal-form" className="users__modal-form" onSubmit={handleSubmit} noValidate>
            {modalMode === 'create' ? (
              <>
                <TextField label="Nombre completo" placeholder="Elena Ramírez" value={name} onChange={(e) => setName(e.target.value)} error={errors.name} />
                <TextField label="Correo electrónico" type="email" placeholder="elena@laesquina.mx" value={email} onChange={(e) => setEmail(e.target.value)} error={errors.email} />
              </>
            ) : (
              <div className="users__modal-person">
                <strong>{selectedUser?.name}</strong>
                <span>{selectedUser?.email}</span>
                <small>Rol actual: {ROLE_LABELS[selectedUser?.role] || selectedUser?.role}</small>
              </div>
            )}

            <fieldset className="users__roles">
              <legend>Rol de la cuenta</legend>
              {ROLES.map((r) => (
                <label key={r} className={`users__role ${role === r ? 'is-selected' : ''}`}>
                  <input type="radio" name="role" value={r} checked={role === r} onChange={() => setRole(r)} />
                  <span><strong>{ROLE_LABELS[r]}</strong><small>{ROLE_DESCRIPTIONS[r]}</small></span>
                </label>
              ))}
            </fieldset>
            {errors.role && <p className="users__error">{errors.role}</p>}
            {modalMode === 'create' && <p className="users__hint">Se enviará una invitación por correo para que la persona active su cuenta.</p>}
            {modalError && <p className="users__error" role="alert">{modalError}</p>}
          </form>
        </Modal>
      )}
    </>
  );
}

