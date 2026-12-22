import Link from 'next/link';
import { money } from '@/lib/api';

const COLORS = ['#2b50d8', '#0f7c6c', '#8a3ab9', '#b4480f', '#14213d'];

// Each category always gets the same cover colour.
export function categoryColor(category) {
  const sum = [...category].reduce((total, letter) => total + letter.charCodeAt(0), 0);
  return COLORS[sum % COLORS.length];
}

export default function CourseCard({ course }) {
  return (
    <Link href={`/courses/${course.id}`} className="course">
      <div className="course-cover" style={{ background: categoryColor(course.category) }}>
        {course.category}
      </div>
      <div className="course-body">
        <h3>{course.title}</h3>
        <p className="muted">{course.instructor.name}</p>
        <div className="row between">
          <span className="muted">{course.level}</span>
          <strong>{money(course.price)}</strong>
        </div>
      </div>
    </Link>
  );
}
