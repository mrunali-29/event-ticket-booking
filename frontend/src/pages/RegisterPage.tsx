import { useMutation } from '@tanstack/react-query';
import { FormEvent, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { api } from '../api/client';
import { useAuth } from '../auth/AuthContext';
import { AuthCard } from '../components/AuthCard';
import { Field } from '../components/Field';
import { FormError } from '../components/states';
import { emailError, hasErrors, newPasswordError } from '../lib/validation';

export function RegisterPage() {
  const { login } = useAuth();
  const location = useLocation();
  const [form, setForm] = useState({ name: '', email: '', password: '' });
  const [errors, setErrors] = useState<Partial<typeof form>>({});

  const submit = useMutation({
    mutationFn: async () => {
      const email = form.email.trim();
      await api('/api/auth/register', {
        method: 'POST',
        body: { name: form.name.trim(), email, password: form.password },
      });
      await login(email, form.password);
    },
  });

  const bind = (key: keyof typeof form) => ({
    value: form[key],
    error: errors[key],
    onChange: (e: { target: { value: string } }) => setForm({ ...form, [key]: e.target.value }),
  });

  function onSubmit(event: FormEvent) {
    event.preventDefault();
    const found = {
      name: form.name.trim() ? undefined : 'Name is required',
      email: emailError(form.email.trim()),
      password: newPasswordError(form.password),
    };
    setErrors(found);
    if (!hasErrors(found)) submit.mutate();
  }

  return (
    <AuthCard title="Create your account" subtitle="Book concerts, conferences, sports and theatre.">
      <form onSubmit={onSubmit} noValidate className="space-y-4">
        <FormError message={submit.error?.message} />
        <Field label="Name" autoComplete="name" {...bind('name')} />
        <Field label="Email" type="email" autoComplete="email" {...bind('email')} />
        <Field label="Password" type="password" autoComplete="new-password" {...bind('password')} />
        <button type="submit" className="btn-primary w-full" disabled={submit.isPending}>
          {submit.isPending ? 'Creating account…' : 'Create account'}
        </button>
      </form>
      <p className="mt-4 text-center text-sm text-slate-500">
        Already have an account?{' '}
        <Link to="/login" state={location.state} className="font-semibold text-brand-700 hover:underline">
          Log in
        </Link>
      </p>
    </AuthCard>
  );
}
