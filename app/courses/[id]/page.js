'use client';
import { useState } from 'react';
import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import { useAuth } from '@/components/AuthProvider';
import { categoryColor } from '@/components/CourseCard';
import StatusTrack from '@/components/StatusTrack';
import { ErrorState, Loading } from '@/components/States';
import { api, date, goToPayment, money } from '@/lib/api';
import { useApi } from '@/lib/useApi';

export default function CoursePage() {
  const { id } = useParams();
  const { user } = useAuth();
  const router = useRouter();
  const { data: course, error, loading, reload } = useApi(`/courses/${id}`);
  // Students also need their enrollments, to know if they already paid for this course.
  const mine = useApi(user?.role === 'STUDENT' ? '/enrollments/mine' : null);
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState(false);

  if (loading && !course) return <Loading />;
  if (error) return <ErrorState message={error} onRetry={reload} />;

  async function enroll() {
    // Not logged in: go to login, then come back to this course.
    if (!user) return router.push(`/login?next=/courses/${id}`);
    setBusy(true);
    setMessage('');
    try {
      const { url } = await api('/enrollments/checkout', { method: 'POST', body: { courseId: course.id } });
      goToPayment(url);
    } catch (e) {
      setMessage(e.message);
      setBusy(false);
    }
  }

  async function remove() {
    if (!confirm('Delete this course?')) return;
    try {
      await api(`/courses/${id}`, { method: 'DELETE' });
      router.push('/courses');
    } catch (e) {
      setMessage(e.message);
    }
  }

  const average = course.reviews.reduce((sum, r) => sum + r.rating, 0) / course.reviews.length;
  const myReview = course.reviews.find((r) => r.studentId === user?.id);
  const enrollment = mine.data?.find((item) => item.courseId === course.id);
  const enrolled = ['PAID', 'APPROVED', 'COMPLETED'].includes(enrollment?.status);

  return (
    <div className="detail">
      <div>
        <div className="banner" style={{ background: categoryColor(course.category) }}>
          <h1>{course.title}</h1>
          <p>Taught by {course.instructor.name}</p>
        </div>
        <h2>About this course</h2>
        <p>{course.description}</p>

        <h2>Reviews</h2>
        {course.reviews.length === 0 && <p className="muted">No reviews yet.</p>}
        {course.reviews.map((review) => (
          <article key={review.id} className="review">
            <strong>{review.student.name}</strong>
            <span className="stars" aria-label={`${review.rating} out of 5`}>{'★'.repeat(review.rating)}</span>
            <span className="muted">{date(review.createdAt)}</span>
            <p>{review.comment}</p>
          </article>
        ))}
        {enrolled && (
          <ReviewForm key={myReview?.id || 'new'} courseId={course.id} review={myReview} onSaved={reload} />
        )}
      </div>

      <aside className="card buy">
        <p className="price">{money(course.price)}</p>
        <p className="muted">{course.level} level, {course.category}</p>
        {course.reviews.length > 0 && <p>Rated {average.toFixed(1)} out of 5</p>}
        {enrolled && (
          <>
            <p>You are enrolled in this course.</p>
            <StatusTrack status={enrollment.status} />
            <Link href="/dashboard/enrollments">See my enrollments</Link>
          </>
        )}
        {(!user || (user.role === 'STUDENT' && !enrolled)) && (
          <button className="btn" onClick={enroll} disabled={busy}>
            {busy ? 'Opening payment' : 'Enroll and pay'}
          </button>
        )}
        {user && user.role !== 'STUDENT' && <p className="muted">Only students can enroll.</p>}
        {user?.role === 'ADMIN' && <button className="btn btn-danger" onClick={remove}>Delete course</button>}
        {message && <p className="error" role="alert">{message}</p>}
        <Link href="/courses">Back to all courses</Link>
      </aside>
    </div>
  );
}

// Creates a review, or edits and deletes the student's own review.
function ReviewForm({ courseId, review, onSaved }) {
  const [rating, setRating] = useState(review?.rating || 5);
  const [comment, setComment] = useState(review?.comment || '');
  const [error, setError] = useState('');

  async function run(path, method, body) {
    setError('');
    try {
      await api(path, { method, body });
      onSaved();
    } catch (e) {
      setError(e.message);
    }
  }

  function save(event) {
    event.preventDefault();
    if (review) run(`/reviews/${review.id}`, 'PUT', { rating, comment });
    else run('/reviews', 'POST', { courseId, rating, comment });
  }

  return (
    <form onSubmit={save} className="card stack">
      <h3>{review ? 'Your review' : 'Write a review'}</h3>
      <label>
        Rating
        <select value={rating} onChange={(e) => setRating(Number(e.target.value))}>
          {[5, 4, 3, 2, 1].map((n) => <option key={n} value={n}>{n} out of 5</option>)}
        </select>
      </label>
      <label>
        Comment
        <textarea required minLength={5} maxLength={500} value={comment} onChange={(e) => setComment(e.target.value)} />
      </label>
      {error && <p className="error" role="alert">{error}</p>}
      <div className="row">
        <button className="btn">{review ? 'Save review' : 'Post review'}</button>
        {review && (
          <button type="button" className="btn btn-danger" onClick={() => run(`/reviews/${review.id}`, 'DELETE')}>
            Delete review
          </button>
        )}
      </div>
    </form>
  );
}
