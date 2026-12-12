import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { AlertCircle, Award, Eye, EyeOff, Loader2, QrCode, Ticket } from 'lucide-react';

const PERKS = [
  { icon: Ticket, title: 'Your seats', text: 'Book events and keep your registrations together.' },
  { icon: QrCode, title: 'Your entry pass', text: 'Show the QR code at the door to check in.' },
  { icon: Award, title: 'Your certificates', text: 'Download them any time, with public verification.' },
];

const display = { fontFamily: "'Bricolage Grotesque', ui-sans-serif, system-ui, sans-serif" };
const inputClass =
  'w-full rounded-xl border border-zinc-300 bg-white px-4 py-3.5 text-base text-zinc-950 placeholder:text-zinc-400 transition focus:border-zinc-950 focus:outline-none focus:ring-2 focus:ring-zinc-950';

const LoginPage = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [capsLock, setCapsLock] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const user = await login(email, password);
      if (user.role === 'admin') navigate('/admin');
      else if (user.role === 'coordinator') navigate('/coordinator');
      else navigate('/student');
    } catch (err) {
      setError(err.response?.data?.message || err.message || 'Invalid email or password.');
    } finally {
      setLoading(false);
    }
  };

  const checkCapsLock = (e) => setCapsLock(Boolean(e.getModifierState?.('CapsLock')));

  return (
    <div className="min-h-[calc(100vh-4.5rem)] bg-zinc-950 px-4 py-10 text-zinc-100 sm:px-6 lg:px-8">
      <style>{`@import url('https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:opsz,wght@12..96,500..800&display=swap');`}</style>

      <div className="mx-auto grid max-w-6xl items-center gap-16 lg:min-h-[calc(100vh-9.5rem)] lg:grid-cols-[minmax(0,1fr)_27rem]">
        <section className="hidden lg:block">
          <p className="text-7xl font-extrabold leading-[0.93] tracking-tight text-white xl:text-8xl" style={display}>
            Your seat
            <br />
            is waiting.
          </p>
          <ul className="mt-12 max-w-md divide-y divide-zinc-800 border-y border-zinc-800">
            {PERKS.map(({ icon: Icon, title, text }) => (
              <li key={title} className="flex gap-4 py-5">
                <Icon className="mt-0.5 h-5 w-5 shrink-0 text-[#ffb454]" />
                <div>
                  <p className="font-bold text-white">{title}</p>
                  <p className="mt-0.5 text-sm text-zinc-400">{text}</p>
                </div>
              </li>
            ))}
          </ul>
        </section>

        {/* The sign-in card is shaped like an entry ticket. */}
        <div className="mx-auto w-full max-w-md overflow-hidden rounded-3xl bg-zinc-100 text-zinc-950 shadow-2xl shadow-black">
          <header className="bg-[#ffb454] px-7 py-7 sm:px-8">
            <h1 className="text-4xl font-extrabold tracking-tight" style={display}>Sign in</h1>
            <p className="mt-1 text-sm font-medium">Use your institutional email.</p>
          </header>

          <div aria-hidden="true" className="relative border-t-2 border-dashed border-zinc-950/30">
            <span className="absolute -left-3.5 -top-3.5 h-7 w-7 rounded-full bg-zinc-950" />
            <span className="absolute -right-3.5 -top-3.5 h-7 w-7 rounded-full bg-zinc-950" />
          </div>

          <div className="px-7 pb-8 pt-8 sm:px-8">
            {error && (
              <div id="login-error" role="alert" className="mb-5 flex gap-3 rounded-xl bg-rose-100 p-4 text-sm font-medium text-rose-800">
                <AlertCircle className="h-5 w-5 shrink-0" />
                <span>{error}</span>
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-5">
              <div>
                <label htmlFor="email" className="mb-2 block text-sm font-bold">Email</label>
                <input
                  id="email"
                  name="email"
                  type="email"
                  required
                  autoFocus
                  autoComplete="username"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@institution.edu"
                  aria-describedby={error ? 'login-error' : undefined}
                  className={inputClass}
                />
              </div>

              <div>
                <label htmlFor="password" className="mb-2 block text-sm font-bold">Password</label>
                <div className="relative">
                  <input
                    id="password"
                    name="password"
                    type={showPassword ? 'text' : 'password'}
                    required
                    autoComplete="current-password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    onKeyDown={checkCapsLock}
                    onKeyUp={checkCapsLock}
                    onBlur={() => setCapsLock(false)}
                    aria-describedby={error ? 'login-error' : undefined}
                    className={`${inputClass} pr-12`}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((shown) => !shown)}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                    className="absolute right-2 top-1/2 -translate-y-1/2 rounded-lg p-2 text-zinc-500 hover:text-zinc-950 focus:outline-none focus-visible:ring-2 focus-visible:ring-zinc-950"
                  >
                    {showPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
                  </button>
                </div>
                {capsLock && <p className="mt-2 text-sm font-medium text-amber-700">Caps Lock is on.</p>}
              </div>

              <button
                type="submit"
                disabled={loading}
                className="flex w-full items-center justify-center gap-2 rounded-full bg-zinc-950 py-4 text-sm font-bold text-white transition-colors hover:bg-zinc-800 focus:outline-none focus-visible:ring-2 focus-visible:ring-zinc-950 focus-visible:ring-offset-2 disabled:opacity-60"
              >
                {loading && <Loader2 className="h-4 w-4 motion-safe:animate-spin" />}
                {loading ? 'Signing in…' : 'Sign in'}
              </button>
            </form>

            <p className="mt-6 text-center text-sm text-zinc-600">
              New here?{' '}
              <Link to="/register" className="rounded font-bold text-zinc-950 underline underline-offset-4 focus:outline-none focus-visible:ring-2 focus-visible:ring-zinc-950">
                Create an account
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default LoginPage;