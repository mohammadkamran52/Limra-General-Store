import { useState } from 'react'
import { Link, NavLink, Outlet } from 'react-router'
import Button from '../ui/Button'

const links = [
  { to: '/', label: 'Home' },
  { to: '/sales/new', label: 'New sale' },
  { to: '/sales', label: 'Sales' },
  { to: '/products', label: 'Products' },
  { to: '/purchases', label: 'Purchases' },
  { to: '/inventory', label: 'Inventory' },
  { to: '/customers', label: 'Customers' },
  { to: '/suppliers', label: 'Suppliers' },
  { to: '/expenses', label: 'Expenses' },
  { to: '/savings', label: 'Savings' },
  { to: '/reports', label: 'Reports' },
]

const linkClass = ({ isActive }) =>
  `flex min-h-11 items-center rounded-2xl px-4 font-medium ${
    isActive ? 'bg-accent text-white shadow-clay-button' : 'hover:bg-slate-100'
  }`

export default function Layout() {
  const [open, setOpen] = useState(false)
  const closeMenu = () => setOpen(false)

  return (
    <div className="min-h-screen md:flex md:items-start md:gap-4 md:p-4 print:block print:min-h-0 print:p-0">
      <header className="flex items-center justify-between gap-2 p-3 md:hidden print:hidden">
        <Button
          variant="secondary"
          onClick={() => setOpen(!open)}
          aria-expanded={open}
          aria-controls="main-menu"
        >
          {open ? 'Close' : 'Menu'}
        </Button>
        <Link
          to="/sales/new"
          onClick={closeMenu}
          className="flex min-h-11 items-center rounded-2xl bg-accent px-5 font-semibold text-white shadow-clay-button"
        >
          New sale
        </Link>
      </header>

      <nav
        id="main-menu"
        className={`${open ? 'block' : 'hidden'} mx-3 rounded-3xl bg-white p-3 shadow-clay md:mx-0 md:block md:w-52 md:shrink-0 print:hidden`}
      >
        <ul className="space-y-1">
          {links.map((link) => (
            <li key={link.to}>
              <NavLink
                to={link.to}
                end={link.to === '/' || link.to === '/sales'}
                onClick={closeMenu}
                className={linkClass}
              >
                {link.label}
              </NavLink>
            </li>
          ))}
        </ul>
      </nav>

      <main className="min-w-0 flex-1 p-3 md:p-0 print:p-0">
        <Outlet />
      </main>
    </div>
  )
}