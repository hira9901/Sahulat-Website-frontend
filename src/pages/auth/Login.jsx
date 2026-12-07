import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { errMsg } from '../../api/axios';
import Alert from '../../components/Alert';
import AuthLayout from '../../components/AuthLayout';

export default function Login() {
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm();
  const { login } = useAuth();
  const navigate = useNavigate();
  const [error, setError] = useState('');
  const [show, setShow] = useState(false);

  const onSubmit = async (data) => {
    setError('');
    try { await login(data); navigate('/'); } catch (e) { setError(errMsg(e)); }
  };

  return (
    <AuthLayout title="Welcome back 👋" subtitle="Log in to manage your bookings and jobs.">
      <Alert message={error} />
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        <div>
          <label className="label" htmlFor="email">Email</label>
          <input id="email" type="email" autoComplete="email" placeholder="you@example.com" className="input" {...register('email', { required: 'Email is required' })} />
          {errors.email && <p className="err">{errors.email.message}</p>}
        </div>
        <div>
          <label className="label" htmlFor="password">Password</label>
          <div className="relative">
            <input id="password" type={show ? 'text' : 'password'} autoComplete="current-password" placeholder="Your password" className="input pr-16" {...register('password', { required: 'Password is required' })} />
            <button type="button" onClick={() => setShow((s) => !s)} className="absolute right-3 top-1/2 -translate-y-1/2 cursor-pointer text-xs font-semibold text-pine hover:underline">
              {show ? 'Hide' : 'Show'}
            </button>
          </div>
          {errors.password && <p className="err">{errors.password.message}</p>}
        </div>
        <button className="btn w-full py-3" disabled={isSubmitting}>
          {isSubmitting && <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/40 border-t-white" />}
          {isSubmitting ? 'Logging in…' : 'Log in'}
        </button>
      </form>
      <p className="mt-6 text-center text-sm text-ink/70">
        New here? <Link to="/signup" className="font-bold text-pine underline decoration-saffron decoration-2 underline-offset-4">Create an account</Link>
      </p>
    </AuthLayout>
  );
}