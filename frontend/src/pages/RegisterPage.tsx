import { useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router';
import { ApiError } from '../api/client';
import { api } from '../api/endpoints';
import { useAuth } from '../auth/AuthContext';
import { Button, ErrorMessage, Field, inputClass } from '../components/ui';
import { AuthLayout } from './AuthLayout';

export function RegisterPage() {
  const { signIn } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: '', email: '', password: '', confirm: '' });
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const update = (key: keyof typeof form) => (e: { target: { value: string } }) =>
    setForm((f) => ({ ...f, [key]: e.target.value }));

  async function submit(e: FormEvent) {
    e.preventDefault();
    if (form.password !== form.confirm) {
      setError('Passwords do not match');
      return;
    }
    setBusy(true);
    setError(null);
    try {
      signIn(await api.auth.register({ name: form.name, email: form.email, password: form.password }));
      navigate('/', { replace: true });
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Registration failed');
      setBusy(false);
    }
  }

  return (
    <AuthLayout title="Create your account" subtitle="It takes less than a minute.">
      <form onSubmit={submit} className="space-y-5" noValidate>
        <Field label="Full name">
          {(id) => <input id={id} autoComplete="name" value={form.name} onChange={update('name')} className={inputClass} placeholder="Asha Rao" />}
        </Field>
        <Field label="Email">
          {(id) => <input id={id} type="email" autoComplete="email" value={form.email} onChange={update('email')} className={inputClass} placeholder="you@example.com" />}
        </Field>
        <Field label="Password" hint="At least 8 characters.">
          {(id) => <input id={id} type="password" autoComplete="new-password" value={form.password} onChange={update('password')} className={inputClass} />}
        </Field>
        <Field label="Confirm password">
          {(id) => <input id={id} type="password" autoComplete="new-password" value={form.confirm} onChange={update('confirm')} className={inputClass} />}
        </Field>
        <ErrorMessage message={error} />
        <Button type="submit" loading={busy} className="w-full">
          Create account
        </Button>
        <p className="text-center text-ink-soft">
          Already have an account?{' '}
          <Link to="/login" className="font-semibold text-ink underline decoration-marigold decoration-2 underline-offset-4 hover:decoration-ink">
            Sign in
          </Link>
        </p>
      </form>
    </AuthLayout>
  );
}
