import { useState } from 'react';
import { Navigate, useLocation, useNavigate } from 'react-router-dom';
import { ArrowRight, Building2, Eye, EyeOff, Mail, ShieldCheck, UserPlus, Users } from 'lucide-react';
import { Brand } from '@/components/ui/Brand';
import { Button } from '@/components/ui/Button';
import { TextField } from '@/components/ui/TextField';
import { useAuth } from '@/context/AuthContext';
import { registerTenant } from '@/services/tenants';
import './LoginPage.css';
export function LoginPage() {
  const { user, login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const from = location.state?.from ?? '/';
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [remember, setRemember] = useState(true);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [view, setView] = useState('login');
  const [tenantName, setTenantName] = useState('');
  const [ownerName, setOwnerName] = useState('');
  const [registrationMessage, setRegistrationMessage] = useState('');
  if (user) return <Navigate to={from} replace />;
  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (!/^\S+@\S+\.\S+$/.test(email)) return setError('Escribe un correo electrónico válido.');
    if (!password) return setError('Escribe tu contraseña.');
    setLoading(true);
    try {
      await login(email, password, remember);
      navigate(from, { replace: true });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'No pudimos iniciar tu sesión. Inténtalo de nuevo.');
    } finally {
      setLoading(false);
    }
  };
  const handleRegister = async (e) => {
    e.preventDefault();
    setError('');
    setRegistrationMessage('');

    if (!tenantName.trim()) return setError('Escribe el nombre del negocio.');
    if (!ownerName.trim()) return setError('Escribe el nombre de la persona responsable.');
    if (!/^\S+@\S+\.\S+$/.test(email)) return setError('Escribe un correo electrónico válido.');
    if (password.length < 8) return setError('La contraseña debe tener al menos 8 caracteres.');

    setLoading(true);
    try {
      await registerTenant({
        tenant_name: tenantName.trim(),
        name: ownerName.trim(),
        email: email.trim().toLowerCase(),
        password,
      });
      setRegistrationMessage('Negocio registrado. Inicia sesión con el correo y la contraseña que acabas de crear.');
      setView('login');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'No pudimos registrar el negocio. Inténtalo de nuevo.');
    } finally {
      setLoading(false);
    }
  };
  return (
    <div className="login">
      <header className="login__header">
        <Brand />
        <a href="#ayuda" className="link-action">
          ¿Necesitas ayuda?
        </a>
      </header>

      <main className="login__main">
        <section className="login__form" aria-labelledby="login-title">
          <div className="login__tabs" role="tablist" aria-label="Acceso a la cuenta">
            <button
              type="button"
              role="tab"
              aria-selected={view === 'login'}
              className={view === 'login' ? 'is-active' : ''}
              onClick={() => { setView('login'); setError(''); }}
            >
              Iniciar sesión
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={view === 'register'}
              className={view === 'register' ? 'is-active' : ''}
              onClick={() => { setView('register'); setError(''); setRegistrationMessage(''); }}
            >
              Registrar negocio
            </button>
          </div>

          {view === 'login' ? (
            <form onSubmit={handleSubmit} noValidate>
              <p className="login__eyebrow">BIENVENIDO DE NUEVO</p>
              <h1 id="login-title">Inicia sesión</h1>
              <p className="login__lead">Ingresa con tu cuenta para continuar con el día a día de tu negocio.</p>

              {registrationMessage && <p className="login__success" role="status">{registrationMessage}</p>}

              <div className="login__fields">
                <TextField
                  label="Correo electrónico"
                  type="email"
                  autoComplete="email"
                  placeholder="maria@laesquina.mx"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  trailing={<Mail size={18} />}
                />
                <TextField
                  label="Contraseña"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="current-password"
                  placeholder="••••••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  trailing={
                    <button
                      type="button"
                      onClick={() => setShowPassword((v) => !v)}
                      aria-label={showPassword ? 'Ocultar contraseña' : 'Mostrar contraseña'}
                    >
                      {showPassword ? <Eye size={18} /> : <EyeOff size={18} />}
                    </button>
                  }
                />
              </div>

              <div className="login__row">
                <label className="login__check">
                  <input type="checkbox" checked={remember} onChange={(e) => setRemember(e.target.checked)} />
                  Recordarme
                </label>
                <a href="#recuperar" className="link-action">Olvidé mi contraseña</a>
              </div>

              {error && <p className="login__error" role="alert">{error}</p>}

              <Button type="submit" size="lg" fullWidth disabled={loading} icon={<ArrowRight size={16} />}>
                {loading ? 'Entrando…' : 'Iniciar sesión'}
              </Button>

              <div className="login__note">
                <Users size={18} />
                <div>
                  <strong>¿Aún no tienes una cuenta?</strong>
                  <p>Pide al administrador de tu negocio que te dé acceso y te asigne un rol.</p>
                </div>
              </div>

              <p className="login__secure"><ShieldCheck size={14} /> Acceso seguro. La información de tu negocio es privada.</p>
            </form>
          ) : (
            <form onSubmit={handleRegister} noValidate>
              <p className="login__eyebrow">EMPIEZA A ORGANIZARTE</p>
              <h1 id="login-title">Registra tu negocio</h1>
              <p className="login__lead">Crea el espacio de trabajo y la cuenta de su propietario o encargado.</p>

              <div className="login__fields">
                <TextField label="Nombre del negocio" autoComplete="organization" placeholder="La Esquina" value={tenantName} onChange={(e) => setTenantName(e.target.value)} trailing={<Building2 size={18} />} />
                <TextField label="Nombre de propietario o encargado" autoComplete="name" placeholder="María López" value={ownerName} onChange={(e) => setOwnerName(e.target.value)} trailing={<UserPlus size={18} />} />
                <TextField label="Correo electrónico" type="email" autoComplete="email" placeholder="maria@laesquina.mx" value={email} onChange={(e) => setEmail(e.target.value)} trailing={<Mail size={18} />} />
                <TextField
                  label="Contraseña"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="new-password"
                  placeholder="Mínimo 8 caracteres"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  trailing={
                    <button type="button" onClick={() => setShowPassword((v) => !v)} aria-label={showPassword ? 'Ocultar contraseña' : 'Mostrar contraseña'}>
                      {showPassword ? <Eye size={18} /> : <EyeOff size={18} />}
                    </button>
                  }
                />
              </div>

              {error && <p className="login__error" role="alert">{error}</p>}
              <Button type="submit" size="lg" fullWidth disabled={loading} icon={<UserPlus size={16} />}>
                {loading ? 'Registrando…' : 'Crear negocio y cuenta'}
              </Button>
              <p className="login__secure"><ShieldCheck size={14} /> Tus datos se usan para crear el acceso de este negocio.</p>
            </form>
          )}
        </section>
      </main>

      <footer className="login__footer">
        <span>© 2026 Catálogo e Inventario Digital para PyME</span>
        <a href="#privacidad">Aviso de privacidad</a>
      </footer>
    </div>
  );
}
