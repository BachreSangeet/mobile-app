import { NavLink } from 'react-router-dom';


const links = [
  { to: '/', label: 'Home' },
  { to: '/orders', label: 'Orders' },
  { to: '/products', label: 'Products' },
  { to: '/doctors', label: 'Doctors' },
];

export default function NavBar() {


  return (
    <aside className="border-b border-slate-200 bg-slate-950 px-4 py-5 text-white lg:min-h-screen lg:w-72 lg:border-b-0 lg:border-r lg:border-slate-800 lg:px-6 lg:py-8">
      <div className="mb-6">
        <p className="text-xs uppercase tracking-[0.35em] text-cyan-300">Admin panel</p>
        <h1 className="mt-2 text-2xl font-semibold">HealthCare Dashboard</h1>
        <p className="mt-2 text-sm text-slate-400">
          Manage appointments, medicines, and doctors from one place.
        </p>
      </div>

    

      <nav className="flex flex-wrap gap-3 lg:flex-col">
        {links.map((link) => (
          <NavLink
            key={link.to}
            to={link.to}
            end={link.to === '/'}
            className={({ isActive }) =>
              `rounded-2xl px-4 py-3 text-sm font-medium transition ${
                isActive
                  ? 'bg-cyan-400 text-slate-950'
                  : 'bg-slate-900 text-slate-200 hover:bg-slate-800'
              }`
            }
          >
            {link.label}
          </NavLink>
        ))}
      </nav>

      
    </aside>
  );
}
