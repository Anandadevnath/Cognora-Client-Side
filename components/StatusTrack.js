import { nice } from '@/lib/api';

const STEPS = ['PENDING', 'PAID', 'APPROVED', 'COMPLETED'];

// Shows where an enrollment is on its way from pending to completed.
export default function StatusTrack({ status }) {
  if (status === 'CANCELLED') return <span className="badge badge-cancelled">Cancelled</span>;
  const current = STEPS.indexOf(status);
  return (
    <ol className="track" aria-label={`Status: ${nice(status)}`}>
      {STEPS.map((step, i) => (
        <li key={step} className={i <= current ? 'done' : ''} aria-current={i === current ? 'step' : undefined}>
          {nice(step)}
        </li>
      ))}
    </ol>
  );
}
