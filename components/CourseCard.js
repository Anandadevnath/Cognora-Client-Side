import Link from 'next/link';
import { money } from '@/lib/api';

const COLORS = ['#2b50d8', '#0f7c6c', '#8a3ab9', '#b4480f', '#14213d'];

// Each category always gets the same cover colour and pattern.
export function coverProps(category) {
  const sum = [...category].reduce((total, letter) => total + letter.charCodeAt(0), 0);
  const index = sum % COLORS.length;
  return { style: { backgroundColor: COLORS[index] }, 'data-motif': index };
}

export default function CourseCard({ course }) {
  return (
    <Link href={`/courses/${course.id}`} className="course">
      <div className="course-cover cover" {...coverProps(course.category)}>
        <span>{course.category}</span>
        <h3>{course.title}</h3>
      </div>
      <div className="course-body">
        <p>{course.instructor.name}</p>
        <div className="row between">
          <span className="muted">{course.level}</span>
          <strong className="num">{money(course.price)}</strong>
        </div>
      </div>
    </Link>
  );
}
