'use client';
import { useState } from 'react';
import { useAuth } from '@/components/AuthProvider';
import { ErrorState, Loading } from '@/components/States';
import { api, date, nice } from '@/lib/api';
import { useApi } from '@/lib/useApi';

export default function UsersPage() {
  const { user: me } = useAuth();
  const { data, error, loading, reload } = useApi('/admin/users');
  const [message, setMessage] = useState('');

  async function change(id, body) {
    setMessage('');
    try {
      await api(`/admin/users/${id}`, { method: 'PATCH', body });
      reload();
    } catch (e) {
      setMessage(e.message);
    }
  }

  return (
    <>
      <h1>Users</h1>
      {message && <p className="error" role="alert">{message}</p>}
      {loading && !data && <Loading />}
      {error && <ErrorState message={error} onRetry={reload} />}
      {data && (
        <div className="table-wrap">
          <table>
            <thead><tr><th>Name</th><th>Joined</th><th>Role</th><th>Access</th></tr></thead>
            <tbody>
              {data.map((user) => (
                <tr key={user.id}>
                  <td>{user.name}<br /><span className="muted">{user.email}</span></td>
                  <td>{date(user.createdAt)}</td>
                  <td>
                    <select aria-label={`Role of ${user.name}`} value={user.role} disabled={user.id === me.id} onChange={(e) => change(user.id, { role: e.target.value })}>
                      {['STUDENT', 'INSTRUCTOR', 'ADMIN'].map((role) => <option key={role} value={role}>{nice(role)}</option>)}
                    </select>
                  </td>
                  <td>
                    {user.id === me.id ? (
                      <span className="muted">You</span>
                    ) : (
                      <button className={user.blocked ? 'btn btn-ghost' : 'btn btn-danger'} onClick={() => change(user.id, { blocked: !user.blocked })}>
                        {user.blocked ? 'Unblock' : 'Block'}
                      </button>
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
