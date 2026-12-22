'use client';
import { useParams } from 'next/navigation';
import { useAuth } from '@/components/AuthProvider';
import { Empty, ErrorState, Loading } from '@/components/States';
import { date, money } from '@/lib/api';
import { useApi } from '@/lib/useApi';

export default function ReceiptPage() {
  const { id } = useParams();
  const { user } = useAuth();
  const { data, error, loading, reload } = useApi('/enrollments/mine');

  if (loading) return <Loading />;
  if (error) return <ErrorState message={error} onRetry={reload} />;

  const enrollment = data.find((item) => item.id === Number(id));
  const payment = enrollment?.payments.find((p) => p.status === 'PAID');
  if (!payment) return <Empty title="No receipt for this enrollment" />;

  return (
    <>
      <div className="card receipt">
        <h1>Cognora receipt</h1>
        <dl>
          <dt>Receipt number</dt><dd>{payment.id}</dd>
          <dt>Student</dt><dd>{user.name} ({user.email})</dd>
          <dt>Course</dt><dd>{enrollment.course.title}</dd>
          <dt>Paid on</dt><dd>{date(payment.paidAt)}</dd>
          <dt>Amount</dt><dd>{money(payment.amount)}</dd>
        </dl>
      </div>
      {/* The browser's print window can also save this as a PDF. */}
      <button className="btn no-print" onClick={() => window.print()}>Print or save as PDF</button>
    </>
  );
}
