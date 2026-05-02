import { useEffect, useState } from 'react';
import PageHeader from '../components/PageHeader';
import Panel from '../components/Panel';
import { apiRequest } from '../lib/api';

const fallbackStats = [
  { label: 'Appointments', value: '0', tone: 'bg-cyan-50 text-cyan-700' },
  { label: 'Medicines', value: '0', tone: 'bg-emerald-50 text-emerald-700' },
  { label: 'Doctors', value: '0', tone: 'bg-amber-50 text-amber-700' },
];

export default function Home() {
  const [stats, setStats] = useState(fallbackStats);
  const [recentAppointments, setRecentAppointments] = useState([]);
  const [availableDoctors, setAvailableDoctors] = useState([]);
  const [error, setError] = useState('');

  useEffect(() => {
    const loadDashboard = async () => {
      try {
        const [appointments, medicinesResponse, doctorsResponse] = await Promise.all([
          apiRequest('/appointments'),
          apiRequest('/medicines'),
          apiRequest('/doctors'),
        ]);

        const medicines = medicinesResponse.data || [];
        const doctors = doctorsResponse.data || [];

        setStats([
          {
            label: 'Appointments',
            value: String(appointments.length),
            tone: 'bg-cyan-50 text-cyan-700',
          },
          {
            label: 'Medicines',
            value: String(medicines.length),
            tone: 'bg-emerald-50 text-emerald-700',
          },
          {
            label: 'Doctors',
            value: String(doctors.length),
            tone: 'bg-amber-50 text-amber-700',
          },
        ]);
        setRecentAppointments(appointments.slice(0, 5));
        setAvailableDoctors(doctors.filter((doctor) => doctor.status === 'available').slice(0, 5));
      } catch (loadError) {
        setError(loadError.message);
      }
    };

    loadDashboard();
  }, []);

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Overview"
        title="Admin dashboard home"
        description="Track recent bookings, available doctors, and core store numbers from one admin home page."
      />

      {error ? (
        <div className="rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
          {error}
        </div>
      ) : null}

      <div className="grid gap-4 md:grid-cols-3">
        {stats.map((stat) => (
          <Panel key={stat.label} className={stat.tone}>
            <p className="text-sm font-medium">{stat.label}</p>
            <p className="mt-4 text-4xl font-semibold">{stat.value}</p>
          </Panel>
        ))}
      </div>

      <div className="grid gap-6 xl:grid-cols-[1.4fr_1fr]">
        <Panel>
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-semibold text-slate-900">Recent orders</h3>
            <span className="text-sm text-slate-500">Latest appointments</span>
          </div>
          <div className="mt-4 space-y-3">
            {recentAppointments.length ? (
              recentAppointments.map((appointment) => (
                <div
                  key={appointment._id}
                  className="rounded-2xl border border-slate-200 px-4 py-3"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <p className="font-medium text-slate-900">{appointment.fullName}</p>
                      <p className="text-sm text-slate-500">{appointment.reason}</p>
                    </div>
                    <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold uppercase text-slate-700">
                      {appointment.status}
                    </span>
                  </div>
                </div>
              ))
            ) : (
              <p className="text-sm text-slate-500">No orders available yet.</p>
            )}
          </div>
        </Panel>

        <Panel>
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-semibold text-slate-900">Available doctors</h3>
            <span className="text-sm text-slate-500">Ready for booking</span>
          </div>
          <div className="mt-4 space-y-3">
            {availableDoctors.length ? (
              availableDoctors.map((doctor) => (
                <div
                  key={doctor._id}
                  className="rounded-2xl border border-slate-200 px-4 py-3"
                >
                  <p className="font-medium text-slate-900">{doctor.name}</p>
                  <p className="text-sm text-slate-500">{doctor.specialization}</p>
                  <p className="mt-2 text-xs uppercase tracking-[0.25em] text-emerald-600">
                    {doctor.status}
                  </p>
                </div>
              ))
            ) : (
              <p className="text-sm text-slate-500">No available doctors found.</p>
            )}
          </div>
        </Panel>
      </div>
    </div>
  );
}
