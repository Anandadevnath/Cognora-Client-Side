'use client';
import { useEffect } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useAuth } from '@/components/AuthProvider';
import { ErrorState, Loading } from '@/components/States';
import { nice } from '@/lib/api';

// Each role has its own menu.
const MENUS = {
  STUDENT: [['/dashboard', 'Overview'], ['/dashboard/enrollments', 'My enrollments']],
  INSTRUCTOR: [['/dashboard', 'Overview'], ['/dashboard/courses', 'My courses'], ['/dashboard/students', 'Students']],
  ADMIN: [['/dashboard', 'Overview'], ['/dashboard/users', 'Users'], ['/dashboard/payments', 'Payments']],
};

// Private route: everything under /dashboard needs a logged-in user.
export default function DashboardLayout({ children }) {
  const { user, loading } = useAuth();
  const router = useRouter();
  const path = usePathname();

  useEffect(() => {
    // Wait for loading to finish, or a page reload would send users to login.
    if (!loading && !user) router.replace(`/login?next=${encodeURIComponent(path)}`);
  }, [loading, user, path, router]);

  if (loading || !user) return <Loading />;

  const menu = MENUS[user.role];
  const allowed = menu.some(([href]) => href === path) || (user.role === 'STUDENT' && path.startsWith('/dashboard/receipt/'));

  return (
    <div className="dashboard">
      <aside className="sidebar">
        <p><strong>{user.name}</strong><br /><span className="muted">{nice(user.role)}</span></p>
        <nav>
          {menu.map(([href, label]) => (
            <Link key={href} href={href} className={path === href ? 'active' : ''}>{label}</Link>
          ))}
        </nav>
      </aside>
      <section className="content">
        {allowed ? children : <ErrorState message="Your role cannot open this page." />}
      </section>
    </div>
  );
}
