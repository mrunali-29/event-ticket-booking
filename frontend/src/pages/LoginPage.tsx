import { useMutation } from '@tanstack/react-query';
import { FormEvent, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '../auth/AuthContext';
import { AuthCard } from '../components/AuthCard';
import { Field } from '../components/Field';
import { FormError } from '../components/states';
import { emailError, hasErrors } from '../lib/validation';

export function LoginPage() {
  const { login } = useAuth();
  const location = useLocation();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [errors, setErrors] = useState<{ email?: string; password?: string }>({});
  const submit = useMutation({ mutationFn: () => login(email.trim(), password) });

  function onSubmit(event: FormEvent) {
    event.preventDefault();
    const found = { email: emailError(email.trim()), password: password ? undefined : 'Password is required' };
    setErrors(found);
    if (!hasErrors(found)) submit.mutate();
  }

  return (
    <AuthCard title="Log in" subtitle="Welcome back. Your next event is waiting.">
      <form onSubmit={onSubmit} noValidate className="space-y-4">
        <FormError message={submit.error?.message} />
        <Field label="Email" type="email" autoComplete="email" value={email} error={errors.email}
          onChange={(e) => setEmail(e.target.value)} />
        <Field label="Password" type="password" autoComplete="current-password" value={password} error={errors.password}
          onChange={(e) => setPassword(e.target.value)} />
        <button type="submit" className="btn-primary w-full" disabled={submit.isPending}>
          {submit.isPending ? 'Logging in…' : 'Log in'}
        </button>
      </form>
      <p className="mt-4 text-center text-sm text-slate-500">
        New here?{' '}
        <Link to="/register" state={location.state} className="font-semibold text-brand-700 hover:underline">
          Create an account
        </Link>
      </p>
    </AuthCard>
  );
}
