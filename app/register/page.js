import { Suspense } from 'react';
import AuthForm from '@/components/AuthForm';

// Suspense is required by Next.js because the form reads "?next=" from the URL.
export default function RegisterPage() {
  return (
    <Suspense>
      <AuthForm mode="register" />
    </Suspense>
  );
}
