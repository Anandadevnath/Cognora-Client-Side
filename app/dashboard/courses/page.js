'use client';
import { useState } from 'react';
import Link from 'next/link';
import { Empty, ErrorState, Loading } from '@/components/States';
import { api, money } from '@/lib/api';
import { useApi } from '@/lib/useApi';

export default function MyCoursesPage() {
  const { data, error, loading, reload } = useApi('/courses/mine');
  const [editing, setEditing] = useState(null); // null = closed, {} = new, course = edit
  const [message, setMessage] = useState('');

  async function save(event) {
    event.preventDefault();
    setMessage('');
    const form = Object.fromEntries(new FormData(event.target));
    const body = { ...form, price: Math.round(Number(form.price) * 100) }; // taka to paisa
    try {
      await api(editing.id ? `/courses/${editing.id}` : '/courses', { method: editing.id ? 'PUT' : 'POST', body });
      setEditing(null);
      reload();
    } catch (e) {
      setMessage(e.message);
    }
  }

  async function remove(course) {
    if (!confirm(`Delete "${course.title}"?`)) return;
    setMessage('');
    try {
      await api(`/courses/${course.id}`, { method: 'DELETE' });
      reload();
    } catch (e) {
      setMessage(e.message);
    }
  }

  return (
    <>
      <div className="row between">
        <h1>My courses</h1>
        <button className="btn" onClick={() => setEditing({})}>New course</button>
      </div>
      {message && <p className="error" role="alert">{message}</p>}

      {editing && (
        <form key={editing.id || 'new'} onSubmit={save} className="card stack">
          <h2>{editing.id ? 'Edit course' : 'New course'}</h2>
          <label>Title<input name="title" required minLength={5} maxLength={100} defaultValue={editing.title} /></label>
          <label>Description<textarea name="description" required minLength={20} maxLength={2000} defaultValue={editing.description} /></label>
          <label>Category<input name="category" required minLength={2} maxLength={40} defaultValue={editing.category} /></label>
          <label>
            Level
            <select name="level" defaultValue={editing.level}>
              <option>Beginner</option>
              <option>Intermediate</option>
              <option>Advanced</option>
            </select>
          </label>
          <label>Price in BDT<input name="price" type="number" required min="10" max="50000" step="0.01" defaultValue={editing.price ? editing.price / 100 : ''} /></label>
          <div className="row">
            <button className="btn">Save course</button>
            <button type="button" className="btn btn-ghost" onClick={() => setEditing(null)}>Close</button>
          </div>
        </form>
      )}

      {loading && <Loading />}
      {error && <ErrorState message={error} onRetry={reload} />}
      {data?.length === 0 && <Empty title="You have no courses yet"><p>Create your first one with New course.</p></Empty>}
      {data?.map((course) => (
        <article key={course.id} className="card row between">
          <div>
            <Link href={`/courses/${course.id}`}><h3>{course.title}</h3></Link>
            <span className="muted">{course.category}, {course.level}, {money(course.price)}, {course._count.enrollments} enrollment(s)</span>
          </div>
          <div className="row">
            <button className="btn btn-ghost" onClick={() => setEditing(course)}>Edit</button>
            <button className="btn btn-danger" onClick={() => remove(course)}>Delete</button>
          </div>
        </article>
      ))}
    </>
  );
}
