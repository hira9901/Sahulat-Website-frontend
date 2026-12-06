import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { errMsg } from '../../api/axios';
import Alert from '../../components/Alert';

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
    <div className="card mx-auto max-w-md">
      <h1 className="mb-4 text-2xl font-bold">Create your account</h1>
      <Alert message={error} />
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-3">
        <div>
          <label className="label" htmlFor="name">Full name</label>
          <input id="name" className="input" {...register('name', { required: 'Name is required' })} />
          {errors.name && <p className="err">{errors.name.message}</p>}
        </div>
        <div>
          <label className="label" htmlFor="email">Email</label>
          <input id="email" type="email" className="input" {...register('email', { required: 'Email is required' })} />
          {errors.email && <p className="err">{errors.email.message}</p>}
        </div>
        <div>
          <label className="label" htmlFor="password">Password</label>
          <input id="password" type="password" className="input" {...register('password', { required: 'Password is required', minLength: { value: 6, message: 'At least 6 characters' } })} />
          {errors.password && <p className="err">{errors.password.message}</p>}
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="label" htmlFor="phone">Phone</label>
            <input id="phone" className="input" {...register('phone')} />
          </div>
          <div>
            <label className="label" htmlFor="area">Area</label>
            <input id="area" className="input" placeholder="e.g. Gulshan" {...register('area')} />
          </div>
        </div>
        <div>
          <label className="label" htmlFor="role">I am a</label>
          <select id="role" className="input" {...register('role')}>
            <option value="customer">Customer</option>
            <option value="provider">Service provider</option>
            <option value="admin">Admin</option>
          </select>
        </div>
        {role === 'admin' && (
          <div>
            <label className="label" htmlFor="inviteCode">Admin invite code</label>
            <input id="inviteCode" className="input" {...register('inviteCode', { required: 'Invite code is required for admins' })} />
            {errors.inviteCode && <p className="err">{errors.inviteCode.message}</p>}
          </div>
        )}
        <button className="btn w-full" disabled={isSubmitting}>Sign up</button>
      </form>
      <p className="mt-4 text-sm">Already registered? <Link to="/login" className="font-semibold underline">Log in</Link></p>
    </div>
  );
}
