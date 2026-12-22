'use client';
import Link from 'next/link';
import { useAuth } from './AuthProvider';

export default function Navbar() {
  const { user, loading, logout } = useAuth();
  return (
    <header className="navbar">
      <div className="container row between">
        <Link href="/" className="logo">
          Cognora
        </Link>
        <nav className="row">
          <Link href="/courses">Courses</Link>
          {!loading && user && (
            <>
              <Link href="/dashboard">Dashboard</Link>
              <button className="btn btn-ghost" onClick={logout}>
                Log out
              </button>
            </>
          )}
          {!loading && !user && (
            <>
              <Link href="/login">Log in</Link>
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
