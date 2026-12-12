import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { AlertCircle, Check, Eye, EyeOff, Loader2 } from 'lucide-react';

// Role colours match the avatar in the navbar.
const ROLES = {
  student: {
    label: 'Student',
    color: '#8fe0b0',
    headline: ['Get your', 'campus pass.'],
    points: ['Book seats for campus events', 'Check in with your own QR pass', 'Keep your attendance records', 'Download verified certificates'],
  },
  coordinator: {
    label: 'Club coordinator',
    color: '#7cc4ff',
    headline: ['Run your', 'club’s events.'],
    points: ['Propose events and track seats', 'Scan QR passes at the door', 'Mark attendance manually if needed', 'Issue certificates in one click'],
  },
};

const DEPARTMENTS = [
  ['Computer Science and Engineering', 'Computer Science & Engineering'],
  ['Information Science and Engineering', 'Information Science & Engineering'],
  ['Electronics and Communication', 'Electronics & Communication'],
  ['Mechanical Engineering', 'Mechanical Engineering'],
  ['Civil Engineering', 'Civil Engineering'],
  ['Artificial Intelligence & Machine Learning', 'AI & Machine Learning'],
];

const display = { fontFamily: "'Bricolage Grotesque', ui-sans-serif, system-ui, sans-serif" };
const inputClass =
  'w-full min-w-0 rounded-xl border border-zinc-300 bg-white px-4 py-3 text-base text-zinc-950 placeholder:text-zinc-400 focus:border-zinc-950 focus:outline-none focus:ring-2 focus:ring-zinc-950';
const ring = 'focus:outline-none focus-visible:ring-2 focus-visible:ring-zinc-950 focus-visible:ring-offset-2';

const Field = ({ id, label, hint, className = '', children }) => (
  <div className={className}>
    <label htmlFor={id} className="mb-1.5 block text-sm font-bold">
      {label}
      {hint && <span className="ml-1.5 font-normal text-zinc-500">{hint}</span>}
    </label>
    {children}
  </div>
);

const RegisterPage = () => {
  const [selectedRole, setSelectedRole] = useState('student');
  const [formData, setFormData] = useState({
    full_name: '',
    email: '',
    password: '',
    phone: '',
    usn: '',
    department: 'Computer Science and Engineering',
    semester: 3,
    section: 'A',
  });
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const { register } = useAuth();
  const navigate = useNavigate();

  const role = ROLES[selectedRole];
  const isStudent = selectedRole === 'student';

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((data) => ({ ...data, [name]: value }));
  };

  const fieldProps = (name) => ({ id: name, name, value: formData[name], onChange: handleChange });

  const selectRole = (key) => {
    setSelectedRole(key);
    setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const payload = {
        full_name: formData.full_name.trim(),
        email: formData.email,
        password: formData.password,
        phone: formData.phone,
        role: selectedRole,
      };

      if (isStudent) {
        payload.usn = formData.usn.trim().toUpperCase();
        payload.department = formData.department;
        payload.semester = parseInt(formData.semester, 10);
        payload.section = formData.section.trim().toUpperCase();
      }

      await register(payload);
      navigate(isStudent ? '/student' : '/coordinator');
    } catch (err) {
      setError(err.response?.data?.message || err.message || 'Registration failed.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[calc(100vh-4.5rem)] bg-zinc-950 px-4 py-10 text-zinc-100 sm:px-6 lg:px-8 lg:py-16">
      <style>{`@import url('https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:opsz,wght@12..96,500..800&display=swap');`}</style>

      <div className="mx-auto grid max-w-6xl items-start gap-16 lg:grid-cols-[minmax(0,1fr)_34rem]">
        <section className="hidden lg:sticky lg:top-32 lg:block">
          <p className="text-6xl font-extrabold leading-[0.95] tracking-tight text-white xl:text-7xl" style={display}>
            {role.headline[0]}
            <br />
            {role.headline[1]}
          </p>
          <ul className="mt-10 max-w-sm divide-y divide-zinc-800 border-y border-zinc-800">
            {role.points.map((point) => (
              <li key={point} className="flex items-center gap-3 py-4 text-zinc-300">
                <Check className="h-5 w-5 shrink-0" style={{ color: role.color }} />
                {point}
              </li>
            ))}
          </ul>
        </section>

        <div className="mx-auto w-full max-w-xl overflow-hidden rounded-3xl bg-zinc-100 text-zinc-950 shadow-2xl shadow-black">
          <header className="px-6 py-7 transition-colors sm:px-8" style={{ backgroundColor: role.color }}>
            <h1 className="text-4xl font-extrabold tracking-tight" style={display}>Create account</h1>
            <div role="group" aria-label="I am a" className="mt-5 grid grid-cols-2 gap-1 rounded-full bg-zinc-950/10 p-1">
              {Object.entries(ROLES).map(([key, option]) => (
                <button
                  key={key}
                  type="button"
                  aria-pressed={selectedRole === key}
                  onClick={() => selectRole(key)}
                  className={`rounded-full px-2 py-2.5 text-sm font-bold transition-colors ${ring} ${
                    selectedRole === key ? 'bg-zinc-950 text-white' : 'hover:bg-zinc-950/10'
                  }`}
                >
                  {option.label}
                </button>
              ))}
            </div>
          </header>

          <div aria-hidden="true" className="relative border-t-2 border-dashed border-zinc-950/30">
            <span className="absolute -left-3.5 -top-3.5 h-7 w-7 rounded-full bg-zinc-950" />
            <span className="absolute -right-3.5 -top-3.5 h-7 w-7 rounded-full bg-zinc-950" />
          </div>

          <div className="px-6 pb-8 pt-8 sm:px-8">
            <form onSubmit={handleSubmit} className="grid grid-cols-6 gap-4">
              <Field id="full_name" label="Full name" className="col-span-6">
                <input {...fieldProps('full_name')} type="text" required autoComplete="name" placeholder="Your name" className={inputClass} />
              </Field>

              <Field id="email" label="Email" className="col-span-6 sm:col-span-3">
                <input {...fieldProps('email')} type="email" required autoComplete="email" placeholder="you@institution.edu" className={inputClass} />
              </Field>

              <Field id="phone" label="Phone" hint="optional" className="col-span-6 sm:col-span-3">
                <input {...fieldProps('phone')} type="tel" autoComplete="tel" placeholder="+91 98765 43210" className={inputClass} />
              </Field>

              <Field id="password" label="Password" className="col-span-6">
                <div className="relative">
                  <input {...fieldProps('password')} type={showPassword ? 'text' : 'password'} required autoComplete="new-password" className={`${inputClass} pr-12`} />
                  <button
                    type="button"
                    onClick={() => setShowPassword((shown) => !shown)}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                    className="absolute right-2 top-1/2 -translate-y-1/2 rounded-lg p-2 text-zinc-500 hover:text-zinc-950 focus:outline-none focus-visible:ring-2 focus-visible:ring-zinc-950"
                  >
                    {showPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
                  </button>
                </div>
              </Field>

              {isStudent && (
                <fieldset className="col-span-6 mt-2 border-t border-zinc-300 pt-5">
                  <legend className="float-left mb-4 w-full text-lg font-bold" style={display}>College details</legend>
                  <div className="clear-both grid grid-cols-6 gap-4">
                    <Field id="usn" label="USN" className="col-span-6 sm:col-span-4">
                      <input {...fieldProps('usn')} type="text" required spellCheck="false" placeholder="1BY23CS001" className={`${inputClass} font-mono uppercase placeholder:normal-case`} />
                    </Field>
                    <Field id="section" label="Section" className="col-span-6 sm:col-span-2">
                      <input {...fieldProps('section')} type="text" maxLength={2} placeholder="A" className={`${inputClass} uppercase`} />
                    </Field>
                    <Field id="department" label="Department" className="col-span-6 sm:col-span-4">
                      <select {...fieldProps('department')} className={inputClass}>
                        {DEPARTMENTS.map(([value, label]) => <option key={value} value={value}>{label}</option>)}
                      </select>
                    </Field>
                    <Field id="semester" label="Semester" className="col-span-6 sm:col-span-2">
                      <select {...fieldProps('semester')} className={inputClass}>
                        {[1, 2, 3, 4, 5, 6, 7, 8].map((sem) => <option key={sem} value={sem}>{sem}</option>)}
                      </select>
                    </Field>
                  </div>
                </fieldset>
              )}

              {/* Next to the button, so it's visible on this long form. */}
              {error && (
                <div role="alert" className="col-span-6 flex gap-3 rounded-xl bg-rose-100 p-4 text-sm font-medium text-rose-800">
                  <AlertCircle className="h-5 w-5 shrink-0" />
                  <span>{error}</span>
                </div>
              )}

              <button
                type="submit"
                disabled={loading}
                className={`col-span-6 mt-2 flex items-center justify-center gap-2 rounded-full bg-zinc-950 py-4 text-sm font-bold text-white transition-colors hover:bg-zinc-800 disabled:opacity-60 ${ring}`}
              >
                {loading && <Loader2 className="h-4 w-4 motion-safe:animate-spin" />}
                {loading ? 'Creating account…' : 'Create account'}
              </button>
            </form>

            <p className="mt-6 text-center text-sm text-zinc-600">
              Already have an account?{' '}
              <Link to="/login" className={`rounded font-bold text-zinc-950 underline underline-offset-4 ${ring}`}>Sign in</Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default RegisterPage;