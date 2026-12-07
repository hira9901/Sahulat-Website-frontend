import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { errMsg } from '../../api/axios';
import Alert from '../../components/Alert';
import AuthLayout from '../../components/AuthLayout';

const ROLES = [
  { value: 'customer', label: 'Customer', hint: 'Book services' },
  { value: 'provider', label: 'Provider', hint: 'Offer services' },
  { value: 'admin', label: 'Admin', hint: 'Manage site' },
];

export default function Signup() {
  const { register, handleSubmit, watch, formState: { errors, isSubmitting } } = useForm({ defaultValues: { role: 'customer' } });
  const { signup } = useAuth();
  const navigate = useNavigate();
  const [error, setError] = useState('');
  const role = watch('role');

  const onSubmit = async (data) => {
    setError('');
    try { await signup(data); navigate('/'); } catch (e) { setError(errMsg(e)); }
  };

  return (
    <AuthLayout title="Create your account" subtitle="Join Sahulat in under a minute.">
      <Alert message={error} />
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        <fieldset>
          <legend className="label">I am a</legend>
          <div className="grid grid-cols-3 gap-2">
            {ROLES.map((r) => (
              <label key={r.value} className="cursor-pointer">
                <input type="radio" value={r.value} className="peer sr-only" {...register('role')} />
                <div className="rounded-xl border border-slate-200 bg-white px-2 py-2.5 text-center transition hover:border-pine/40 peer-checked:border-pine peer-checked:bg-pine-soft peer-checked:ring-2 peer-checked:ring-pine/20 peer-focus-visible:ring-2 peer-focus-visible:ring-saffron">
                  <p className="text-sm font-bold">{r.label}</p>
                  <p className="text-[11px] text-ink/50">{r.hint}</p>
                </div>
              </label>
            ))}
          </div>
        </fieldset>

        <div>
          <label className="label" htmlFor="name">Full name</label>
          <input id="name" autoComplete="name" className="input" {...register('name', { required: 'Name is required' })} />
          {errors.name && <p className="err">{errors.name.message}</p>}
        </div>
        <div>
          <label className="label" htmlFor="email">Email</label>
          <input id="email" type="email" autoComplete="email" placeholder="you@example.com" className="input" {...register('email', { required: 'Email is required' })} />
          {errors.email && <p className="err">{errors.email.message}</p>}
        </div>
        <div>
          <label className="label" htmlFor="password">Password</label>
          <input id="password" type="password" autoComplete="new-password" placeholder="At least 6 characters" className="input" {...register('password', { required: 'Password is required', minLength: { value: 6, message: 'At least 6 characters' } })} />
          {errors.password && <p className="err">{errors.password.message}</p>}
        </div>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label className="label" htmlFor="phone">Phone</label>
            <input id="phone" type="tel" autoComplete="tel" className="input" {...register('phone')} />
          </div>
          <div>
            <label className="label" htmlFor="area">Area</label>
            <input id="area" className="input" placeholder="e.g. Gulshan" {...register('area')} />
          </div>
        </div>

        {role === 'admin' && (
          <div className="fade-in rounded-xl border border-saffron/40 bg-amber-50/60 p-3">
            <label className="label" htmlFor="inviteCode">Admin invite code</label>
            <input id="inviteCode" className="input" {...register('inviteCode', { required: 'Invite code is required for admins' })} />
            {errors.inviteCode && <p className="err">{errors.inviteCode.message}</p>}
          </div>
        )}

        <button className="btn w-full py-3" disabled={isSubmitting}>
          {isSubmitting && <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/40 border-t-white" />}
          {isSubmitting ? 'Creating account…' : 'Sign up'}
        </button>
      </form>
      <p className="mt-6 text-center text-sm text-ink/70">
        Already registered? <Link to="/login" className="font-bold text-pine underline decoration-saffron decoration-2 underline-offset-4">Log in</Link>
      </p>
    </AuthLayout>
  );
}