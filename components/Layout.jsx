'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { api } from '@/lib/api';

const links = [
  { href: '/', label: 'Dashboard', end: true },
  { href: '/employees', label: 'Employees' },
  { href: '/passes', label: 'Passes' },
  { href: '/verify', label: 'Verify' },
];

export default function Layout({ children }) {
  const pathname = usePathname();
  const router = useRouter();

  const logout = async () => {
    try { await api.logout(); } catch {}
    router.push('/login');
  };

  const isActive = (href, end) =>
    end ? pathname === href : pathname === href || pathname.startsWith(`${href}/`);

  return (
    <>
      <nav className="navbar">
        <div className="nav-inner">
          <Link href="/" className="brand">PrintPass</Link>
          <div className="nav-links">
            {links.map((l) => (
              <Link
                key={l.href}
                href={l.href}
                className={isActive(l.href, l.end) ? 'active' : ''}
              >
                {l.label}
              </Link>
            ))}
            <button className="btn btn-logout" onClick={logout}>Logout</button>
          </div>
        </div>
      </nav>
      <main className="container">
        {children}
      </main>
    </>
  );
}
