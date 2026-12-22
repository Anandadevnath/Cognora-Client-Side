'use client';
import { ErrorState, Loading } from '@/components/States';
import { money, nice } from '@/lib/api';
import { useApi } from '@/lib/useApi';

export default function OverviewPage() {
  const { data, error, loading, reload } = useApi('/dashboard');
  if (loading) return <Loading />;
  if (error) return <ErrorState message={error} onRetry={reload} />;

  // Longest bar = 100%. "1" avoids dividing by zero.
  const max = Math.max(1, ...data.chart.map((item) => item.value));

  return (
    <>
      <h1>Overview</h1>
      <div className="stats">
        {data.stats.map((stat) => (
          <div key={stat.label} className="card">
            <p className="muted">{stat.label}</p>
            <p className="price">{stat.money ? money(stat.value) : stat.value}</p>
          </div>
        ))}
      </div>
      <div className="card">
        <h2>{data.chartTitle}</h2>
        {data.chart.length === 0 && <p className="muted">Nothing to show yet.</p>}
        {data.chart.map((item) => (
          <div key={item.label} className="bar-row">
            <span>{/^[A-Z]+$/.test(item.label) ? nice(item.label) : item.label}</span>
            <div className="bar"><div style={{ width: `${(item.value / max) * 100}%` }} /></div>
            <strong>{item.value}</strong>
          </div>
        ))}
      </div>
    </>
  );
}
