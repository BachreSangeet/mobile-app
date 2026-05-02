import { useEffect, useState } from 'react';
import PageHeader from '../components/PageHeader';
import Panel from '../components/Panel';
import { apiRequest } from '../lib/api';

const initialForm = {
  name: '',
  specialization: '',
  experience: '',
};

const doctorStatuses = ['available', 'unavailable'];

export default function Doctors() {
  const [form, setForm] = useState(initialForm);
  const [doctors, setDoctors] = useState([]);
  const [error, setError] = useState('');
  const [successMessage, setSuccessMessage] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [activeDoctorId, setActiveDoctorId] = useState('');

  const loadDoctors = async () => {
    try {
      const response = await apiRequest('/doctors');
      setDoctors(response.data || []);
      setError('');
    } catch (loadError) {
      setError(loadError.message);
    }
  };

  useEffect(() => {
    const bootstrapDoctors = async () => {
      await loadDoctors();
    };

    void bootstrapDoctors();
  }, []);

  const handleChange = (event) => {
    const { name, value } = event.target;
    setForm((current) => ({
      ...current,
      [name]: value,
    }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    try {
      setIsSubmitting(true);
      setError('');
      setSuccessMessage('');

      await apiRequest('/doctors', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(form),
      });

      setForm(initialForm);
      setSuccessMessage('Doctor added successfully.');
      await loadDoctors();
    } catch (submitError) {
      setError(submitError.message);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleStatusChange = async (doctorId, status) => {
    try {
      setActiveDoctorId(doctorId);
      setError('');
      setSuccessMessage('');
      await apiRequest(`/doctors/${doctorId}/status`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ status }),
      });
      setSuccessMessage('Doctor status updated successfully.');
      await loadDoctors();
    } catch (updateError) {
      setError(updateError.message);
    } finally {
      setActiveDoctorId('');
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Doctors"
        title="Doctor page to add doctors and update status"
        description="Register doctors with specialization and experience, then switch their availability status directly from the admin page."
      />

      {error ? (
        <div className="rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
          {error}
        </div>
      ) : null}
      {successMessage ? (
        <div className="rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-700">
          {successMessage}
        </div>
      ) : null}

      <div className="grid gap-6 xl:grid-cols-[0.95fr_1.25fr]">
        <Panel>
          <h3 className="text-lg font-semibold text-slate-900">Add doctor</h3>
          <form onSubmit={handleSubmit} className="mt-5 space-y-4">
            <label className="block">
              <span className="mb-2 block text-sm font-medium text-slate-700">Doctor name</span>
              <input
                type="text"
                name="name"
                value={form.name}
                onChange={handleChange}
                className="w-full rounded-2xl border border-slate-300 px-4 py-3 outline-none focus:border-cyan-500"
                placeholder="Enter doctor name"
                required
              />
            </label>

            <label className="block">
              <span className="mb-2 block text-sm font-medium text-slate-700">
                Specialization
              </span>
              <input
                type="text"
                name="specialization"
                value={form.specialization}
                onChange={handleChange}
                className="w-full rounded-2xl border border-slate-300 px-4 py-3 outline-none focus:border-cyan-500"
                placeholder="Cardiologist, Dentist..."
                required
              />
            </label>

            <label className="block">
              <span className="mb-2 block text-sm font-medium text-slate-700">
                Experience (years)
              </span>
              <input
                type="number"
                name="experience"
                value={form.experience}
                onChange={handleChange}
                className="w-full rounded-2xl border border-slate-300 px-4 py-3 outline-none focus:border-cyan-500"
                placeholder="Enter years of experience"
                min="0"
                required
              />
            </label>

            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full rounded-2xl bg-slate-950 px-4 py-3 text-sm font-semibold text-white transition hover:bg-slate-800 disabled:cursor-not-allowed disabled:bg-slate-400"
            >
              {isSubmitting ? 'Adding doctor...' : 'Add doctor'}
            </button>
          </form>
        </Panel>

        <Panel className="overflow-hidden p-0">
          <div className="border-b border-slate-200 px-5 py-4">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-semibold text-slate-900">Doctor list</h3>
              <span className="text-sm text-slate-500">{doctors.length} total</span>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-slate-200">
              <thead className="bg-slate-50">
                <tr className="text-left text-xs uppercase tracking-[0.25em] text-slate-500">
                  <th className="px-5 py-4">Name</th>
                  <th className="px-5 py-4">Specialization</th>
                  <th className="px-5 py-4">Experience</th>
                  <th className="px-5 py-4">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 bg-white">
                {doctors.length ? (
                  doctors.map((doctor) => (
                    <tr key={doctor._id}>
                      <td className="px-5 py-4 font-medium text-slate-900">{doctor.name}</td>
                      <td className="px-5 py-4 text-sm text-slate-600">
                        {doctor.specialization}
                      </td>
                      <td className="px-5 py-4 text-sm text-slate-600">
                        {doctor.experience} years
                      </td>
                      <td className="px-5 py-4">
                        <select
                          value={doctor.status}
                          onChange={(event) =>
                            handleStatusChange(doctor._id, event.target.value)
                          }
                          disabled={activeDoctorId === doctor._id}
                          className="rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-slate-700 outline-none transition focus:border-cyan-500"
                        >
                          {doctorStatuses.map((status) => (
                            <option key={status} value={status}>
                              {status}
                            </option>
                          ))}
                        </select>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan="4" className="px-5 py-10 text-center text-sm text-slate-500">
                      No doctors added yet.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </Panel>
      </div>
    </div>
  );
}
