'use client';
import { useState } from 'react';
import CourseCard from '@/components/CourseCard';
import { Empty, ErrorState, Loading } from '@/components/States';
import { useApi } from '@/lib/useApi';

export default function CoursesPage() {
  const [filters, setFilters] = useState({ search: '', category: '', level: '', sort: 'newest', page: 1 });

  // The server does the searching, filtering, sorting and pagination.
  const { data, error, loading, reload } = useApi(`/courses?${new URLSearchParams(filters)}`);

  // Any filter change goes back to page 1.
  const update = (name) => (event) => setFilters({ ...filters, [name]: event.target.value, page: 1 });
  const goTo = (page) => setFilters({ ...filters, page });

  // Keeps the category list on screen while the next result loads.
  const [categories, setCategories] = useState([]);
  if (data && data.categories.join() !== categories.join()) setCategories(data.categories);

  return (
    <>
      <h1>All courses</h1>
      <div className="filters">
        <input type="search" placeholder="Search by title" aria-label="Search by title" value={filters.search} onChange={update('search')} />
        <select aria-label="Category" value={filters.category} onChange={update('category')}>
          <option value="">All categories</option>
          {categories.map((c) => <option key={c}>{c}</option>)}
        </select>
        <select aria-label="Level" value={filters.level} onChange={update('level')}>
          <option value="">All levels</option>
          <option>Beginner</option>
          <option>Intermediate</option>
          <option>Advanced</option>
        </select>
        <select aria-label="Sort" value={filters.sort} onChange={update('sort')}>
          <option value="newest">Newest first</option>
          <option value="price_asc">Price: low to high</option>
          <option value="price_desc">Price: high to low</option>
          <option value="title">Title: A to Z</option>
        </select>
      </div>

      {loading && <Loading />}
      {error && <ErrorState message={error} onRetry={reload} />}
      {!loading && data?.total === 0 && (
        <Empty title="No courses match">
          <p>Try another word or clear the filters.</p>
        </Empty>
      )}

      {!loading && data && (
        <>
          <div className="grid">
            {data.courses.map((course) => <CourseCard key={course.id} course={course} />)}
          </div>
          {data.pages > 1 && (
            <div className="row pager">
              <button className="btn btn-ghost" disabled={data.page <= 1} onClick={() => goTo(data.page - 1)}>Previous</button>
              <span>Page {data.page} of {data.pages}</span>
              <button className="btn btn-ghost" disabled={data.page >= data.pages} onClick={() => goTo(data.page + 1)}>Next</button>
            </div>
          )}
        </>
      )}
    </>
  );
}
