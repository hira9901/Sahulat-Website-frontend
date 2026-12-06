import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { errMsg } from '../../api/axios';
import Alert from '../../components/Alert';

export default function Login() {
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm();
  const { login } = useAuth();
  const navigate = useNavigate();
  const [error, setError] = useState('');

  const onSubmit = async (data) => {
    setError('');
    try { await login(data); navigate('/'); } catch (e) { setError(errMsg(e)); }
  };

  return (
    <div className="card mx-auto max-w-sm">
      <h1 className="mb-4 text-2xl font-bold">Log in</h1>
      <Alert message={error} />
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-3">
        <div>
          <label className="label" htmlFor="email">Email</label>
          <input id="email" type="email" className="input" {...register('email', { required: 'Email is required' })} />
          {errors.email && <p className="err">{errors.email.message}</p>}
        </div>
        <div>
          <label className="label" htmlFor="password">Password</label>
          <input id="password" type="password" className="input" {...register('password', { required: 'Password is required' })} />
          {errors.password && <p className="err">{errors.password.message}</p>}
        </div>
        <button className="btn w-full" disabled={isSubmitting}>Log in</button>
      </form>
      <p className="mt-4 text-sm">New here? <Link to="/signup" className="font-semibold underline">Create an account</Link></p>
    </div>
  );
}
