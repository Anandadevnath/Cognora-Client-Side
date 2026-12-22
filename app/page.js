'use client';
import Link from 'next/link';
import CourseCard from '@/components/CourseCard';
import StatusTrack from '@/components/StatusTrack';
import { Empty, ErrorState, Loading } from '@/components/States';
import { useApi } from '@/lib/useApi';

export default function HomePage() {
  const { data, error, loading, reload } = useApi('/courses');

  return (
    <>
      <section className="hero">
        <div>
          <h1>Learn a skill, and see every step of getting there.</h1>
          <p>Pick a course, pay online, get approved by your instructor and finish. Your status is always visible.</p>
          <div className="row">
            <Link href="/courses" className="btn">Browse courses</Link>
            <Link href="/register" className="btn btn-ghost">Teach on Cognora</Link>
          </div>
        </div>
        <div className="ticket">
          <p className="ticket-title">How an enrollment moves</p>
          <p>You pay, the instructor approves, then marks the course completed.</p>
          <div className="ticket-stub">
            <StatusTrack status="APPROVED" />
          </div>
        </div>
      </section>

      <div className="row between">
        <h2>Newest courses</h2>
        <Link href="/courses">See all courses</Link>
      </div>
      {loading && <Loading />}
      {error && <ErrorState message={error} onRetry={reload} />}
      {data?.courses.length === 0 && <Empty title="No courses yet" />}
      <div className="grid">
        {data?.courses.slice(0, 3).map((course) => <CourseCard key={course.id} course={course} />)}
      </div>
    </>
  );
}
