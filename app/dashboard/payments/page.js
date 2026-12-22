'use client';
import { Empty, ErrorState, Loading } from '@/components/States';
import { date, money, nice } from '@/lib/api';
import { useApi } from '@/lib/useApi';

export default function PaymentsPage() {
  const { data, error, loading, reload } = useApi('/admin/payments');

  return (
    <>
      <h1>Payments</h1>
      {loading && <Loading />}
      {error && <ErrorState message={error} onRetry={reload} />}
      {data?.length === 0 && <Empty title="No payments yet" />}
      {data?.length > 0 && (
        <div className="table-wrap">
          <table>
            <thead><tr><th>Student</th><th>Course</th><th>Amount</th><th>Status</th><th>Date</th></tr></thead>
            <tbody>
              {data.map((payment) => (
                <tr key={payment.id}>
                  <td>{payment.enrollment.student.name}<br /><span className="muted">{payment.enrollment.student.email}</span></td>
                  <td>{payment.enrollment.course.title}</td>
                  <td>{money(payment.amount)}</td>
                  <td><span className={`badge badge-${payment.status.toLowerCase()}`}>{nice(payment.status)}</span></td>
                  <td>{date(payment.createdAt)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
}
