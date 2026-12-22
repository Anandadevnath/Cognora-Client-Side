'use client';
import { useState } from 'react';
import { Empty, ErrorState, Loading } from '@/components/States';
import { api, date, nice } from '@/lib/api';
import { useApi } from '@/lib/useApi';

// What the instructor can do next for each status.
const NEXT = { PAID: ['APPROVED', 'Approve'], APPROVED: ['COMPLETED', 'Mark completed'] };

export default function StudentsPage() {
  const { data, error, loading, reload } = useApi('/enrollments/teaching');
  const [message, setMessage] = useState('');

  async function move(id, status) {
    setMessage('');
    try {
      await api(`/enrollments/${id}/status`, { method: 'PATCH', body: { status } });
      reload();
    } catch (e) {
      setMessage(e.message);
    }
  }

  return (
    <>
      <h1>Students</h1>
      {message && <p className="error" role="alert">{message}</p>}
      {loading && <Loading />}
      {error && <ErrorState message={error} onRetry={reload} />}
      {data?.length === 0 && <Empty title="No students yet" />}
      {data?.length > 0 && (
        <div className="table-wrap">
          <table>
            <thead><tr><th>Student</th><th>Course</th><th>Date</th><th>Status</th><th>Action</th></tr></thead>
            <tbody>
              {data.map((item) => (
                <tr key={item.id}>
                  <td>{item.student.name}<br /><span className="muted">{item.student.email}</span></td>
                  <td>{item.course.title}</td>
                  <td>{date(item.createdAt)}</td>
                  <td><span className={`badge badge-${item.status.toLowerCase()}`}>{nice(item.status)}</span></td>
                  <td>
                    {NEXT[item.status] && (
                      <button className="btn" onClick={() => move(item.id, NEXT[item.status][0])}>{NEXT[item.status][1]}</button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
}
