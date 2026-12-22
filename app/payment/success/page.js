'use client';
import { Suspense, useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { useAuth } from '@/components/AuthProvider';
import { ErrorState, Loading } from '@/components/States';
import { api, money } from '@/lib/api';

// The student lands here after SSLCommerz. The server checks the payment before we say "paid".
function Result() {
  const tranId = useSearchParams().get('tran_id');
  const { user, loading } = useAuth();
  const router = useRouter();
  const [result, setResult] = useState(null);
  const [error, setError] = useState('');

  function confirmPayment() {
    setError('');
    api('/enrollments/confirm', { method: 'POST', body: { tranId } })
      .then(setResult)
      .catch((e) => setError(e.message));
  }

  useEffect(() => {
    if (loading) return;
    if (!user) {
      const here = `/payment/success?tran_id=${tranId}`;
      return router.replace(`/login?next=${encodeURIComponent(here)}`);
    }
    confirmPayment();
  }, [loading, user]);

  if (error) return <ErrorState message={error} onRetry={confirmPayment} />;
  if (!result) return <Loading />;
  return (
    <div className="state">
      <h1>Payment received</h1>
      <p>You paid {money(result.amount)} for {result.courseTitle}. The instructor will approve you next.</p>
      <Link href="/dashboard/enrollments" className="btn">See my enrollments</Link>
    </div>
  );
}

export default function SuccessPage() {
  return (
    <Suspense fallback={<Loading />}>
      <Result />
    </Suspense>
  );
}
