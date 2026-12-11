import { useState, useMemo } from 'react';
import { COURSE_OPTIONS } from './StudentForm';

export default function StudentTable({
  students,
  isLoading,
  editingId,
  onEdit,
  onDeleteRequest,
}) {
  const [searchQuery, setSearchQuery] = useState('');
  const [courseFilter, setCourseFilter] = useState('All');

  const filteredStudents = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    return students.filter((student) => {
      const matchesCourse =
        courseFilter === 'All' || student.course === courseFilter;
      const matchesQuery =
        !query ||
        student.full_name.toLowerCase().includes(query) ||
        student.email.toLowerCase().includes(query) ||
        student.phone.toLowerCase().includes(query) ||
        student.course.toLowerCase().includes(query);
      return matchesCourse && matchesQuery;
    });
  }, [students, searchQuery, courseFilter]);

  return (
    <section
      aria-label="Registered students table"
      className="rounded-2xl border border-slate-200 bg-white shadow-sm"
    >
      {/* Header + Search / Filter Toolbar */}
      <div className="flex flex-col gap-3 border-b border-slate-100 p-5 sm:flex-row sm:items-center sm:justify-between sm:p-6">
        <div>
          <h2 className="text-lg font-bold text-slate-900">
            Registered Students
          </h2>
          <p className="text-xs text-slate-500">
            Showing {filteredStudents.length} of {students.length}{' '}
            {students.length === 1 ? 'record' : 'records'}
          </p>
        </div>

        <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search name, email, phone..."
            aria-label="Search students"
            className="w-full rounded-xl border border-slate-300 bg-slate-50 px-3.5 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-600 focus:bg-white focus:outline-none sm:w-52"
          />

          <select
            value={courseFilter}
            onChange={(e) => setCourseFilter(e.target.value)}
            aria-label="Filter by course"
            className="w-full rounded-xl border border-slate-300 bg-slate-50 px-3 py-2 text-sm text-slate-900 focus:border-indigo-600 focus:bg-white focus:outline-none sm:w-44"
          >
            <option value="All">All Courses</option>
            {COURSE_OPTIONS.map((course) => (
              <option key={course} value={course}>
                {course}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Responsive Table Wrapper */}
      {isLoading ? (
        <div className="space-y-3 p-6">
          {[1, 2, 3].map((row) => (
            <div
              key={row}
              className="h-12 animate-pulse rounded-xl bg-slate-100"
            />
          ))}
        </div>
      ) : filteredStudents.length === 0 ? (
        <div className="px-6 py-14 text-center">
          <p className="text-sm font-semibold text-slate-800">
            {students.length === 0
              ? 'No students registered yet'
              : 'No matching students found'}
          </p>
          <p className="mt-1 text-xs text-slate-500">
            {students.length === 0
              ? 'Use the registration form to add the first student.'
              : 'Try clearing your search text or course filter.'}
          </p>
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full min-w-[720px] border-collapse text-left">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50/80 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                <th className="px-5 py-3.5">Student</th>
                <th className="px-4 py-3.5">Phone</th>
                <th className="px-4 py-3.5">Date of Birth</th>
                <th className="px-4 py-3.5">Gender</th>
                <th className="px-4 py-3.5">Course</th>
                <th className="px-5 py-3.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-sm">
              {filteredStudents.map((student) => {
                const isBeingEdited = editingId === student.id;

                return (
                  <tr
                    key={student.id}
                    className={`transition-colors ${
                      isBeingEdited
                        ? 'bg-amber-50/70'
                        : 'hover:bg-slate-50/80'
                    }`}
                  >
                    <td className="px-5 py-3.5">
                      <p className="font-semibold text-slate-900">
                        {student.full_name}
                      </p>
                      <p className="text-xs text-slate-500">{student.email}</p>
                    </td>

                    <td className="whitespace-nowrap px-4 py-3.5 text-slate-700">
                      {student.phone}
                    </td>

                    <td className="whitespace-nowrap px-4 py-3.5 text-slate-700">
                      {student.dob}
                    </td>

                    <td className="whitespace-nowrap px-4 py-3.5 text-slate-700">
                      {student.gender}
                    </td>

                    <td className="px-4 py-3.5">
                      <span className="inline-flex items-center rounded-full bg-indigo-50 px-2.5 py-1 text-xs font-medium text-indigo-700">
                        {student.course}
                      </span>
                    </td>

                    <td className="whitespace-nowrap px-5 py-3.5 text-right">
                      <div className="inline-flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => onEdit(student)}
                          aria-label={`Edit ${student.full_name}`}
                          className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 transition-colors hover:border-indigo-300 hover:bg-indigo-50 hover:text-indigo-700"
                        >
                          Edit
                        </button>
                        <button
                          type="button"
                          onClick={() => onDeleteRequest(student)}
                          aria-label={`Delete ${student.full_name}`}
                          className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-1.5 text-xs font-semibold text-rose-700 transition-colors hover:bg-rose-100"
                        >
                          Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
