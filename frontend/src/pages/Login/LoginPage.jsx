import { useState } from 'react';
import { Navigate, useLocation, useNavigate } from 'react-router-dom';
import { ArrowRight, Eye, EyeOff, Mail, ShieldCheck, Users } from 'lucide-react';
import { Brand } from '@/components/ui/Brand';
import { Button } from '@/components/ui/Button';
import { TextField } from '@/components/ui/TextField';
import { useAuth } from '@/context/AuthContext';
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
  return (
    <div className="login">
      <header className="login__header">
        <Brand />
        <a href="#ayuda" className="link-action">
          ¿Necesitas ayuda?
        </a>
      </header>

      <main className="login__main">
        <form className="login__form" onSubmit={handleSubmit} noValidate>
          <p className="login__eyebrow">BIENVENIDO DE NUEVO</p>
          <h1>Inicia sesión</h1>
          <p className="login__lead">Ingresa con tu cuenta para continuar con el día a día de tu negocio.</p>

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
            <a href="#recuperar" className="link-action">
              Olvidé mi contraseña
            </a>
          </div>

          {error && (
            <p className="login__error" role="alert">
              {error}
            </p>
          )}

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

          <p className="login__secure">
            <ShieldCheck size={14} /> Acceso seguro. La información de tu negocio es privada.
          </p>
        </form>
      </main>

      <footer className="login__footer">
        <span>© 2026 Catálogo e Inventario Digital para PyME</span>
        <a href="#privacidad">Aviso de privacidad</a>
      </footer>
    </div>
  );
}
