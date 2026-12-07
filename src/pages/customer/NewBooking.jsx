import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { useNavigate } from 'react-router-dom';
import api, { errMsg } from '../../api/axios';
import { useAuth } from '../../context/AuthContext';
import Alert from '../../components/Alert';

const STEPS = [
  ['Submit your request', 'Pick a service, place and time.'],
  ['Providers get alerted', 'Verified providers nearby are notified.'],
  ['Track it live', 'Follow every status change in real time.'],
];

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
    <div>
      <div className="mb-6">
        <h1 className="page-title">Book a service</h1>
        <p className="mt-1 text-sm text-ink/60">Verified providers near you are alerted as soon as you submit.</p>
      </div>

      <div className="grid gap-6 lg:grid-cols-5">
        {/* Form */}
        <div className="card fade-in p-6 sm:p-8 lg:col-span-3">
          <Alert message={error} />
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
            <div>
              <label className="label" htmlFor="serviceId">Service</label>
              <select id="serviceId" className="input" {...register('serviceId', { required: 'Choose a service' })}>
                <option value="">Select…</option>
                {services.map((s) => <option key={s._id} value={s._id}>{s.category}: {s.name}</option>)}
              </select>
              {errors.serviceId && <p className="err">{errors.serviceId.message}</p>}
            </div>

            <div className="grid gap-5 sm:grid-cols-2">
              <div>
                <label className="label" htmlFor="area">Area</label>
                <input id="area" className="input" placeholder="e.g. Gulshan" {...register('area', { required: 'Area is required' })} />
                {errors.area && <p className="err">{errors.area.message}</p>}
              </div>
              <div>
                <label className="label" htmlFor="scheduledAt">Date and time</label>
                <input id="scheduledAt" type="datetime-local" className="input" {...register('scheduledAt', { required: 'Pick a date and time' })} />
                {errors.scheduledAt && <p className="err">{errors.scheduledAt.message}</p>}
              </div>
            </div>

            <div>
              <label className="label" htmlFor="address">Address</label>
              <input id="address" className="input" placeholder="House, street, landmark" {...register('address', { required: 'Address is required' })} />
              {errors.address && <p className="err">{errors.address.message}</p>}
            </div>

            <div>
              <label className="label" htmlFor="notes">Notes <span className="font-normal text-ink/40">(optional)</span></label>
              <textarea id="notes" rows="3" className="input resize-none" placeholder="Anything the provider should know?" {...register('notes')} />
            </div>

            <button className="btn w-full py-3" disabled={isSubmitting}>
              {isSubmitting && <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/40 border-t-white" />}
              {isSubmitting ? 'Sending request…' : 'Request booking'}
            </button>
          </form>
        </div>

        {/* Side panel */}
        <aside className="space-y-4 lg:col-span-2">
          <div className="relative overflow-hidden rounded-2xl bg-linear-to-br from-pine to-pine-light p-6 text-white shadow-xl shadow-pine/20">
            <div className="absolute -right-10 -top-10 h-36 w-36 rounded-full bg-saffron/30 blur-2xl" />
            <p className="relative text-xs font-semibold uppercase tracking-wider text-white/60">Your selection</p>
            {selected ? (
              <div className="fade-in relative">
                <p className="mt-2 font-display text-2xl font-extrabold">{selected.name}</p>
                <p className="text-sm text-white/70">{selected.category}</p>
                <div className="mt-5 border-t border-white/15 pt-4">
                  <p className="text-xs text-white/60">Estimated price</p>
                  <p className="font-display text-3xl font-extrabold text-saffron">Rs. {selected.basePrice}</p>
                </div>
              </div>
            ) : (
              <p className="relative mt-2 text-sm text-white/75">Choose a service to see the estimated price here.</p>
            )}
          </div>

          <div className="card">
            <p className="mb-4 font-display text-lg font-extrabold text-pine">How it works</p>
            <ol className="space-y-4">
              {STEPS.map(([title, text], i) => (
                <li key={title} className="flex gap-3">
                  <span className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-pine-soft text-xs font-bold text-pine">{i + 1}</span>
                  <span>
                    <span className="block text-sm font-bold">{title}</span>
                    <span className="block text-xs text-ink/60">{text}</span>
                  </span>
                </li>
              ))}
            </ol>
          </div>
        </aside>
      </div>
    </div>
  );
}