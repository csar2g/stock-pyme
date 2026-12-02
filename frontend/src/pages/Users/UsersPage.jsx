import { useMemo, useState } from 'react';
import { History, Mail, Pencil, ShieldCheck, UserCheck, UserPlus, Users } from 'lucide-react';
import { Avatar } from '@/components/ui/Avatar';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { PageHeader } from '@/components/ui/PageHeader';
import { SearchInput, FilterSelect } from '@/components/ui/Toolbar';
import { TextField } from '@/components/ui/TextField';
import { useAuth } from '@/context/AuthContext';
import { users as initialUsers } from '@/data/mock';
import { ROLE_DESCRIPTIONS, ROLE_LABELS, USER_STATUS } from '@/utils/labels';
import './UsersPage.css';
const ROLES = Object.keys(ROLE_LABELS);
export function UsersPage() {
  const { user: me } = useAuth();
  const [list, setList] = useState(initialUsers);
  const [query, setQuery] = useState('');
  const [roleFilter, setRoleFilter] = useState('all');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [role, setRole] = useState('vendedor');
  const [errors, setErrors] = useState({});
  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return list.filter(
      (u) =>
        (roleFilter === 'all' || u.role === roleFilter) &&
        (!q || u.name.toLowerCase().includes(q) || u.email.toLowerCase().includes(q)),
    );
  }, [list, query, roleFilter]);
  const active = list.filter((u) => u.status === 'activo').length;
  const invited = list.filter((u) => u.status === 'invitacion_enviada');
  const handleSubmit = (e) => {
    e.preventDefault();
    const next = {};
    if (!name.trim()) next.name = 'Escribe el nombre completo.';
    if (!/^\S+@\S+\.\S+$/.test(email)) next.email = 'Escribe un correo electrónico válido.';
    else if (list.some((u) => u.email.toLowerCase() === email.trim().toLowerCase()))
      next.email = 'Ya existe una cuenta con este correo.';
    setErrors(next);
    if (Object.keys(next).length) return;
    // TODO: llamar a la API para crear la cuenta y enviar el correo de invitación.
    setList((prev) => [
      ...prev,
      {
        id: crypto.randomUUID(),
        name: name.trim(),
        email: email.trim(),
        role,
        status: 'invitacion_enviada',
        lastAccess: 'Sin acceso aún',
      },
    ]);
    handleCancel();
  };
  function handleCancel() {
    setName('');
    setEmail('');
    setRole('vendedor');
    setErrors({});
  }
  return (
    <>
      <PageHeader
        title="Gestión de usuarios"
        subtitle="Dale a cada persona el acceso que necesita para trabajar."
        action={<span className="users__admin-tag">Solo para administradores</span>}
      />

      <section className="stats-grid" aria-label="Resumen">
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
          <Mail size={20} />
          <strong>{invited.length}</strong>
          <span>{invited.length === 1 ? 'Invitación pendiente' : 'Invitaciones pendientes'}</span>
        </div>
      </section>

      <div className="users__grid">
        <div className="users__left">
          <section className="card users__team">
            <div className="users__team-head">
              <h2 className="card__title">Tu equipo</h2>
              <span className="muted">{list.length} usuarios</span>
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
                  { value: 'all', label: 'Todos los roles' },
                  ...ROLES.map((r) => ({ value: r, label: ROLE_LABELS[r] })),
                ]}
              />
            </div>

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
                {filtered.map((u) => (
                  <tr key={u.id}>
                    <td>
                      <div className="users__person">
                        <Avatar name={u.name} size="sm" />
                        <div>
                          <strong>
                            {u.name}
                            {u.id === me?.id && ' · Tú'}
                          </strong>
                          <small>{u.email}</small>
                          <small>{u.lastAccess}</small>
                        </div>
                      </div>
                    </td>
                    <td>{ROLE_LABELS[u.role]}</td>
                    <td>
                      <Badge tone={USER_STATUS[u.status].tone}>{USER_STATUS[u.status].label}</Badge>
                    </td>
                    <td className="users__edit">
                      <button type="button" aria-label={`Editar a ${u.name}`}>
                        <Pencil size={16} />
                      </button>
                    </td>
                  </tr>
                ))}
                {filtered.length === 0 && (
                  <tr>
                    <td colSpan={4} className="users__empty">
                      No encontramos usuarios con esos filtros.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>

            <div className="users__team-foot">
              <span className="muted">
                Mostrando {filtered.length} de {list.length} usuarios
              </span>
              {invited[0] && (
                <button type="button" className="link-action">
                  Reenviar invitación a {invited[0].name.split(' ')[0]} →
                </button>
              )}
            </div>
          </section>

          <section className="card users__info">
            <h2>
              <ShieldCheck size={18} /> Un acceso para cada responsabilidad
            </h2>
            <p>
              Cada persona verá solo las opciones de su rol. Únicamente el administrador puede crear cuentas y
              cambiar permisos.
            </p>
            <hr />
            <h3>
              <History size={16} /> Cada movimiento queda identificado
            </h3>
            <p>
              Las entradas y salidas guardan quién las realizó y su fecha y hora. Evita compartir cuentas
              entre personas.
            </p>
          </section>
        </div>

        <form className="card users__form" onSubmit={handleSubmit} noValidate>
          <div className="users__form-head">
            <div>
              <h2 className="card__title">Crear cuenta</h2>
              <p className="card__subtitle">Agrega a alguien a tu equipo.</p>
            </div>
            <span className="users__form-icon">
              <UserPlus size={18} />
            </span>
          </div>

          <TextField
            label="Nombre completo"
            placeholder="Elena Ramírez"
            value={name}
            onChange={(e) => setName(e.target.value)}
            error={errors.name}
          />
          <TextField
            label="Correo electrónico"
            type="email"
            placeholder="elena@laesquina.mx"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            error={errors.email}
          />

          <fieldset className="users__roles">
            <legend>Rol de la cuenta</legend>
            {ROLES.map((r) => (
              <label key={r} className={`users__role ${role === r ? 'is-selected' : ''}`}>
                <input type="radio" name="role" value={r} checked={role === r} onChange={() => setRole(r)} />
                <span>
                  <strong>{ROLE_LABELS[r]}</strong>
                  <small>{ROLE_DESCRIPTIONS[r]}</small>
                </span>
              </label>
            ))}
          </fieldset>

          <p className="users__hint">
            <Mail size={16} /> Le enviaremos un enlace por correo para que defina su contraseña y acceda de
            forma segura.
          </p>

          <Button type="submit" size="lg" fullWidth icon={<UserPlus size={16} />}>
            Crear cuenta y enviar acceso
          </Button>
          <Button variant="ghost" fullWidth onClick={handleCancel}>
            Cancelar
          </Button>
        </form>
      </div>
    </>
  );
}
