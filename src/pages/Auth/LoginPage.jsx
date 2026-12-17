import React, { useEffect, useMemo, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  Building,
  CheckCircle2,
  Eye,
  EyeOff,
  Lock,
  Mail,
  Phone,
  Shield,
  User,
  UserPlus,
} from 'lucide-react';
import LoginCharacter3D from '../../components/auth/LoginCharacter3D';
import { useCRM } from '../../context/CRMContext';

export default function LoginPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const { isAuthenticated, users, roles, loginUser, registerUser } = useCRM();

  const [mode, setMode] = useState('login'); // 'login' | 'create'
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [roleId, setRoleId] = useState('role-sales-agent');
  const [password, setPassword] = useState('');
  const [rememberMe, setRememberMe] = useState(true);
  const [showPassword, setShowPassword] = useState(false);
  const [focusField, setFocusField] = useState('none'); // 'none' | 'email' | 'password'
  const [authState, setAuthState] = useState('idle'); // 'idle' | 'error' | 'success'
  const [errors, setErrors] = useState({ name: '', email: '', password: '' });

  const redirectTo = location.state?.from?.pathname || '/dashboard';

  const activeCharacterRoleId = useMemo(() => {
    if (mode === 'create') return roleId;
    const matched = users.find((u) => u.email.toLowerCase() === email.trim().toLowerCase());
    return matched?.roleId || 'role-super-admin';
  }, [mode, roleId, users, email]);

  const rolePersonas = useMemo(
    () =>
      roles
        .map((r) => {
          const sample = users.find((u) => u.roleId === r.id && u.status === 'Active');
          return sample ? { role: r, user: sample } : null;
        })
        .filter(Boolean),
    [roles, users]
  );

  useEffect(() => {
    if (isAuthenticated && authState !== 'success') {
      navigate(redirectTo, { replace: true });
    }
  }, [isAuthenticated, authState, navigate, redirectTo]);

  const characterStatusText = (() => {
    if (authState === 'success') {
      return mode === 'create'
        ? 'Account created — opening workspace'
        : 'Verified — opening workspace';
    }
    if (authState === 'error') return 'Check highlighted fields';
    if (focusField === 'password') {
      return showPassword ? 'Peeking with one eye' : 'Eyes covered — password hidden';
    }
    if (focusField === 'email') {
      return mode === 'create' ? 'Creating new user profile' : 'Following email input';
    }
    return 'Interactive 3D assistant ready';
  })();

  const switchMode = (nextMode) => {
    setMode(nextMode);
    setErrors({ name: '', email: '', password: '' });
    setAuthState('idle');
    setFocusField('none');
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const nextErrors = { name: '', email: '', password: '' };
    const trimmedEmail = email.trim();

    if (mode === 'create' && name.trim().length < 2) {
      nextErrors.name = 'Enter full name (at least 2 characters).';
    }
    if (!trimmedEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      nextErrors.email = 'Enter a valid work email address.';
    }
    if (!password || password.length < 4) {
      nextErrors.password = 'Enter a password of at least 4 characters.';
    }

    if (nextErrors.name || nextErrors.email || nextErrors.password) {
      setErrors(nextErrors);
      setAuthState('error');
      return;
    }

    const result =
      mode === 'create'
        ? registerUser({ name, email: trimmedEmail, phone, password, roleId })
        : loginUser({ email: trimmedEmail, password });

    if (!result.ok) {
      setErrors({
        name: '',
        email: result.field === 'email' ? result.error : '',
        password: result.field === 'password' ? result.error : '',
      });
      setAuthState('error');
      return;
    }

    setErrors({ name: '', email: '', password: '' });
    setAuthState('success');
    setFocusField('none');

    setTimeout(() => {
      navigate(redirectTo, { replace: true });
    }, 650);
  };

  const selectPersona = (sampleUser) => {
    setMode('login');
    setEmail(sampleUser.email);
    setPassword(sampleUser.password || 'skyvista2026');
    setErrors({ name: '', email: '', password: '' });
    setAuthState('idle');
    setFocusField('email');
  };

  return (
    <div className="flex min-h-[100dvh] flex-col bg-[#F5F7FA] lg:grid lg:grid-cols-12">
      {/* Left / Top: Interactive 3D Character Stage */}
      <section className="relative flex flex-col justify-between overflow-hidden bg-[#0B2038] px-4 py-4 text-white sm:p-8 lg:col-span-7 lg:p-10">
        <div
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              'radial-gradient(circle at 50% 42%, rgba(19, 184, 176, 0.16) 0%, rgba(16, 43, 70, 0.45) 48%, rgba(11, 32, 56, 0.96) 100%)',
          }}
          aria-hidden="true"
        />

        {/* Brand Header */}
        <div className="relative z-10 flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#078C91] text-white shadow-sm">
            <Building className="h-5 w-5" />
          </div>
          <div>
            <div className="font-display text-base font-bold tracking-tight text-white">
              Real Estate CRM
            </div>
            <div className="text-[11px] font-medium text-[#9BB0C5]">
              Manage · Grow · Close
            </div>
          </div>
        </div>

        {/* 3D Canvas */}
        <div className="relative z-10 my-2 h-[200px] sm:my-4 sm:h-[280px] lg:h-auto lg:min-h-[420px] lg:flex-1">
          <LoginCharacter3D
            focusField={focusField}
            emailLength={mode === 'create' ? name.length + email.length : email.length}
            showPassword={showPassword}
            authState={authState}
            roleId={activeCharacterRoleId}
          />
        </div>

        {/* Bottom Status Bar */}
        <div className="relative z-10 flex items-center justify-between border-t border-white/10 pt-3 text-xs lg:pt-4">
          <div className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-3 py-1 text-[11px] sm:text-xs text-[#D6E1EC] backdrop-blur-xs">
            <span
              className={`h-2 w-2 rounded-full ${
                authState === 'error'
                  ? 'bg-[#E45B5B]'
                  : authState === 'success'
                  ? 'bg-[#27A66A]'
                  : 'bg-[#13B8B0]'
              }`}
            />
            <span>{characterStatusText}</span>
          </div>
        </div>
      </section>

      {/* Right / Bottom: Login & Create User Form */}
      <section className="flex flex-1 items-start justify-center bg-white px-5 py-7 sm:items-center sm:px-10 sm:py-10 lg:col-span-5">
        <div className="w-full max-w-[400px]">
          <div className="mb-6">
            <h1 className="font-display text-2xl font-bold tracking-tight text-[#172B45] sm:text-3xl">
              {mode === 'create' ? 'Create user' : 'Sign in'}
            </h1>
          </div>

          {/* Mode Toggle: Sign in / Create user */}
          <div className="mb-6 grid grid-cols-2 rounded-xl border border-[#E7ECF2] bg-[#F5F7FA] p-1">
            <button
              type="button"
              onClick={() => switchMode('login')}
              className={`rounded-lg py-2 text-xs font-semibold transition-all ${
                mode === 'login'
                  ? 'bg-white text-[#102B46] shadow-2xs'
                  : 'text-[#758397] hover:text-[#172B45]'
              }`}
            >
              Sign in
            </button>
            <button
              type="button"
              onClick={() => switchMode('create')}
              className={`inline-flex items-center justify-center gap-1.5 rounded-lg py-2 text-xs font-semibold transition-all ${
                mode === 'create'
                  ? 'bg-white text-[#078C91] shadow-2xs'
                  : 'text-[#758397] hover:text-[#172B45]'
              }`}
            >
              <UserPlus className="h-3.5 w-3.5" />
              Create user
            </button>
          </div>

          <form onSubmit={handleSubmit} noValidate className="space-y-4">
            {mode === 'create' && (
              <div>
                <label
                  htmlFor="create-name"
                  className="mb-1.5 block text-xs font-semibold text-[#172B45]"
                >
                  Full name
                </label>
                <div className="relative">
                  <User className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#758397]" />
                  <input
                    id="create-name"
                    type="text"
                    value={name}
                    onFocus={() => setFocusField('email')}
                    onBlur={() => setFocusField((f) => (f === 'email' ? 'none' : f))}
                    onChange={(e) => {
                      setName(e.target.value);
                      if (errors.name) setErrors((prev) => ({ ...prev, name: '' }));
                      if (authState === 'error') setAuthState('idle');
                    }}
                    placeholder="e.g., Rohan Mehta"
                    className={`h-11 w-full rounded-lg border bg-[#F5F7FA]/55 pl-10 pr-3.5 text-base sm:text-sm text-[#172B45] focus:bg-white focus:outline-none transition-colors ${
                      errors.name
                        ? 'border-[#E45B5B] focus:border-[#E45B5B]'
                        : 'border-[#E7ECF2] focus:border-[#078C91]'
                    }`}
                  />
                </div>
                {errors.name && <p className="mt-1.5 text-xs text-[#E45B5B]">{errors.name}</p>}
              </div>
            )}

            {/* Email Field */}
            <div>
              <label
                htmlFor="login-email"
                className="mb-1.5 block text-xs font-semibold text-[#172B45]"
              >
                Work email
              </label>
              <div className="relative">
                <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#758397]" />
                <input
                  id="login-email"
                  type="email"
                  autoComplete="email"
                  value={email}
                  onFocus={() => setFocusField('email')}
                  onBlur={() => setFocusField((f) => (f === 'email' ? 'none' : f))}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    if (errors.email) setErrors((prev) => ({ ...prev, email: '' }));
                    if (authState === 'error') setAuthState('idle');
                  }}
                  placeholder="name@aureliacrm.in"
                  className={`h-11 w-full rounded-lg border bg-[#F5F7FA]/55 pl-10 pr-3.5 text-base sm:text-sm text-[#172B45] placeholder:text-[#758397]/75 focus:bg-white focus:outline-none transition-colors ${
                    errors.email
                      ? 'border-[#E45B5B] focus:border-[#E45B5B]'
                      : 'border-[#E7ECF2] focus:border-[#078C91]'
                  }`}
                />
              </div>
              {errors.email && (
                <p className="mt-1.5 text-xs text-[#E45B5B]">{errors.email}</p>
              )}
            </div>

            {mode === 'create' && (
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="create-phone"
                    className="mb-1.5 block text-xs font-semibold text-[#172B45]"
                  >
                    Phone
                  </label>
                  <div className="relative">
                    <Phone className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#758397]" />
                    <input
                      id="create-phone"
                      type="tel"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="+91 98250 12345"
                      className="h-11 w-full rounded-lg border border-[#E7ECF2] bg-[#F5F7FA]/55 pl-9 pr-3 text-base sm:text-sm text-[#172B45] focus:border-[#078C91] focus:bg-white focus:outline-none"
                    />
                  </div>
                </div>
                <div>
                  <label
                    htmlFor="create-role"
                    className="mb-1.5 block text-xs font-semibold text-[#172B45]"
                  >
                    Role
                  </label>
                  <div className="relative">
                    <Shield className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#758397]" />
                    <select
                      id="create-role"
                      value={roleId}
                      onChange={(e) => setRoleId(e.target.value)}
                      className="h-11 w-full rounded-lg border border-[#E7ECF2] bg-[#F5F7FA]/55 pl-9 pr-2 text-base sm:text-sm text-[#172B45] focus:border-[#078C91] focus:bg-white focus:outline-none"
                    >
                      {roles.map((r) => (
                        <option key={r.id} value={r.id}>
                          {r.name}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
              </div>
            )}

            {/* Password Field */}
            <div>
              <label
                htmlFor="login-password"
                className="mb-1.5 block text-xs font-semibold text-[#172B45]"
              >
                Password
              </label>
              <div className="relative">
                <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#758397]" />
                <input
                  id="login-password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete={mode === 'create' ? 'new-password' : 'current-password'}
                  value={password}
                  onFocus={() => setFocusField('password')}
                  onBlur={() => setFocusField((f) => (f === 'password' ? 'none' : f))}
                  onChange={(e) => {
                    setPassword(e.target.value);
                    if (errors.password) setErrors((prev) => ({ ...prev, password: '' }));
                    if (authState === 'error') setAuthState('idle');
                  }}
                  placeholder={mode === 'create' ? 'Create a password (4+ chars)' : 'Enter password'}
                  className={`h-11 w-full rounded-lg border bg-[#F5F7FA]/55 pl-10 pr-11 text-base sm:text-sm text-[#172B45] placeholder:text-[#758397]/75 focus:bg-white focus:outline-none transition-colors ${
                    errors.password
                      ? 'border-[#E45B5B] focus:border-[#E45B5B]'
                      : 'border-[#E7ECF2] focus:border-[#078C91]'
                  }`}
                />
                <button
                  type="button"
                  onMouseDown={(e) => e.preventDefault()}
                  onClick={() => {
                    setShowPassword((v) => !v);
                    setFocusField('password');
                  }}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-md p-1.5 text-[#758397] hover:bg-[#F5F7FA] hover:text-[#172B45] transition-colors"
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
              {errors.password && (
                <p className="mt-1.5 text-xs text-[#E45B5B]">{errors.password}</p>
              )}
            </div>

            {mode === 'login' && (
              <div className="flex items-center text-xs">
                <label className="inline-flex cursor-pointer items-center gap-2 text-[#172B45]">
                  <input
                    type="checkbox"
                    checked={rememberMe}
                    onChange={(e) => setRememberMe(e.target.checked)}
                    className="h-4 w-4 rounded border-[#E7ECF2] accent-[#078C91]"
                  />
                  <span>Keep session active</span>
                </label>
              </div>
            )}

            {/* Submit Button */}
            <button
              type="submit"
              disabled={authState === 'success'}
              className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-lg bg-[#078C91] px-4 text-sm font-semibold text-white shadow-sm hover:bg-[#06757a] active:scale-[0.99] disabled:opacity-80 transition-all"
            >
              {authState === 'success' ? (
                <>
                  <CheckCircle2 className="h-4 w-4" />
                  <span>{mode === 'create' ? 'User created' : 'Signed in'}</span>
                </>
              ) : (
                <>
                  <span>{mode === 'create' ? 'Create user & sign in' : 'Sign in'}</span>
                  <ArrowRight className="h-4 w-4" />
                </>
              )}
            </button>
          </form>

          <div className="mt-5 border-t border-[#E7ECF2] pt-4">
            <div className="mb-2 text-[11px] font-semibold uppercase tracking-wider text-[#758397]">
              CRM Role Accounts
            </div>
            <div className="flex flex-wrap gap-1.5">
              {rolePersonas.map(({ role, user }) => {
                const isSelected =
                  mode === 'login' &&
                  email.trim().toLowerCase() === user.email.toLowerCase();
                return (
                  <button
                    key={role.id}
                    type="button"
                    onClick={() => selectPersona(user)}
                    className={`rounded-lg border px-2.5 py-1 text-[11px] font-medium transition-colors ${
                      isSelected
                        ? 'border-[#078C91] bg-[#078C91]/10 text-[#078C91]'
                        : 'border-[#E7ECF2] bg-[#F5F7FA] text-[#172B45] hover:border-[#078C91]/40'
                    }`}
                  >
                    {role.name}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
