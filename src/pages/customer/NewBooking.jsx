import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { useNavigate } from 'react-router-dom';
import api, { errMsg } from '../../api/axios';
import { useAuth } from '../../context/AuthContext';
import Alert from '../../components/Alert';

export default function NewBooking() {
  const { user } = useAuth();
  const { register, handleSubmit, watch, formState: { errors, isSubmitting } } = useForm({ defaultValues: { area: user.area || '' } });
  const [services, setServices] = useState([]);
  const [error, setError] = useState('');
  const navigate = useNavigate();

  useEffect(() => { api.get('/services').then((r) => setServices(r.data)); }, []);

  const selected = services.find((s) => s._id === watch('serviceId'));

  const onSubmit = async (data) => {
    setError('');
    try {
      const { data: booking } = await api.post('/bookings', data);
      navigate(`/bookings/${booking._id}`);
    } catch (e) { setError(errMsg(e)); }
  };

  return (
    <div className="card mx-auto max-w-lg">
      <h1 className="mb-1 text-2xl font-bold">Book a service</h1>
      <p className="mb-4 text-sm text-slate-600">Verified providers near you are alerted as soon as you submit.</p>
      <Alert message={error} />
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-3">
        <div>
          <label className="label" htmlFor="serviceId">Service</label>
          <select id="serviceId" className="input" {...register('serviceId', { required: 'Choose a service' })}>
            <option value="">Select…</option>
            {services.map((s) => <option key={s._id} value={s._id}>{s.category}: {s.name}</option>)}
          </select>
          {errors.serviceId && <p className="err">{errors.serviceId.message}</p>}
          {selected && <p className="mt-1 text-xs text-slate-600">Estimated price: Rs. {selected.basePrice}</p>}
        </div>
        <div>
          <label className="label" htmlFor="area">Area</label>
          <input id="area" className="input" {...register('area', { required: 'Area is required' })} />
          {errors.area && <p className="err">{errors.area.message}</p>}
        </div>
        <div>
          <label className="label" htmlFor="address">Address</label>
          <input id="address" className="input" {...register('address', { required: 'Address is required' })} />
          {errors.address && <p className="err">{errors.address.message}</p>}
        </div>
        <div>
          <label className="label" htmlFor="scheduledAt">Date and time</label>
          <input id="scheduledAt" type="datetime-local" className="input" {...register('scheduledAt', { required: 'Pick a date and time' })} />
          {errors.scheduledAt && <p className="err">{errors.scheduledAt.message}</p>}
        </div>
        <div>
          <label className="label" htmlFor="notes">Notes (optional)</label>
          <textarea id="notes" rows="3" className="input" {...register('notes')} />
        </div>
        <button className="btn w-full" disabled={isSubmitting}>Request booking</button>
      </form>
    </div>
  );
}
