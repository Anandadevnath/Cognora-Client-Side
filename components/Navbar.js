'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useAuth } from './AuthProvider';

export default function Navbar() {
  const { user, loading, logout } = useAuth();
  const path = usePathname();
  // Marks the link of the section you are in.
  const current = (href) => (path.startsWith(href) ? 'page' : undefined);
  return (
    <header className="navbar">
      <div className="container row between">
        <Link href="/" className="logo" translate="no">
          Cognora
        </Link>
        <nav className="row">
          <Link href="/courses" aria-current={current('/courses')}>Courses</Link>
          {!loading && user && (
            <>
              <Link href="/dashboard" aria-current={current('/dashboard')}>Dashboard</Link>
              <button className="btn btn-ghost" onClick={logout}>
                Log out
              </button>
            </>
          )}
          {!loading && !user && (
            <>
              <Link href="/login" aria-current={current('/login')}>Log in</Link>
              <Link href="/register" className="btn">
                Sign up
              </Link>
            </>
          )}
        </nav>
      </div>
    </header>
  );
}
