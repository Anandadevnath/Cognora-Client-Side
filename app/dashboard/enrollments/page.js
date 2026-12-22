'use client';
import { useState } from 'react';
import Link from 'next/link';
import StatusTrack from '@/components/StatusTrack';
import { Empty, ErrorState, Loading } from '@/components/States';
import { api, date, goToPayment, money, nice } from '@/lib/api';
import { useApi } from '@/lib/useApi';

export default function EnrollmentsPage() {
  const { data, error, loading, reload } = useApi('/enrollments/mine');
  const [message, setMessage] = useState('');

  async function act(path, method, body) {
    setMessage('');
    try {
      const result = await api(path, { method, body });
      if (result?.url) return goToPayment(result.url);
      reload();
    } catch (e) {
      setMessage(e.message);
    }
  }

  return (
    <>
      <h1>My enrollments</h1>
      {message && <p className="error" role="alert">{message}</p>}
      {loading && <Loading />}
      {error && <ErrorState message={error} onRetry={reload} />}
      {data?.length === 0 && (
        <Empty title="You have not enrolled yet">
          <Link href="/courses" className="btn">Find a course</Link>
        </Empty>
      )}
      {data?.map((item) => {
        const paid = item.payments.find((p) => p.status === 'PAID');
        return (
          <article key={item.id} className="card stack">
            <div className="row between">
              <Link href={`/courses/${item.course.id}`}><h3>{item.course.title}</h3></Link>
              <span className="muted">Added {date(item.createdAt)}</span>
            </div>
            <StatusTrack status={item.status} />
            <div className="row between">
              <span>
                Payment: {paid ? `${nice(paid.status)}, ${money(paid.amount)}` : item.payments.length ? 'Not completed' : 'Not started'}
              </span>
              <div className="row">
                {paid && <Link href={`/dashboard/receipt/${item.id}`} className="btn btn-ghost">Receipt</Link>}
                {['PENDING', 'CANCELLED'].includes(item.status) && (
                  <button className="btn" onClick={() => act('/enrollments/checkout', 'POST', { courseId: item.courseId })}>Pay now</button>
                )}
                {item.status === 'PENDING' && (
                  <button className="btn btn-danger" onClick={() => act(`/enrollments/${item.id}/status`, 'PATCH', { status: 'CANCELLED' })}>Cancel</button>
                )}
              </div>
            </div>
          </article>
        );
      })}
    </>
  );
}
