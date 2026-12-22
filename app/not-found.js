import Link from 'next/link';

export default function NotFound() {
  return (
    <div className="state">
      <h1>Page not found</h1>
      <Link href="/courses" className="btn">Browse courses</Link>
    </div>
  );
}
