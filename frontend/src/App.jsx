import { useState, useEffect, useCallback } from 'react';
import StudentForm from './components/StudentForm';
import StudentTable from './components/StudentTable';
import DeleteModal from './components/DeleteModal';
import {
  fetchStudents,
  createStudent,
  updateStudent,
  deleteStudent,
  API_URL,
} from './api/studentsApi';

export default function App() {
  const [students, setStudents] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [editingStudent, setEditingStudent] = useState(null);
  const [studentToDelete, setStudentToDelete] = useState(null);
  const [serverErrors, setServerErrors] = useState({});
  const [connectionError, setConnectionError] = useState('');
  const [toast, setToast] = useState(null);

  const showToast = (type, message) => {
    setToast({ type, message });
    setTimeout(() => {
      setToast((current) => (current?.message === message ? null : current));
    }, 3500);
  };

  const loadStudents = useCallback(async () => {
    setIsLoading(true);
    setConnectionError('');
    try {
      const list = await fetchStudents();
      setStudents(list);
    } catch (error) {
      setConnectionError(
        error.message || 'Unable to reach the PHP/MySQL server.'
      );
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    loadStudents();
  }, [loadStudents]);

  const handleFormSubmit = async (formValues) => {
    setIsSubmitting(true);
    setServerErrors({});

    try {
      if (editingStudent) {
        const updated = await updateStudent(editingStudent.id, formValues);
        setStudents((prev) =>
          prev.map((item) => (item.id === updated.id ? updated : item))
        );
        setEditingStudent(null);
        showToast('success', `${updated.full_name} updated successfully.`);
      } else {
        const created = await createStudent(formValues);
        setStudents((prev) => [created, ...prev]);
        showToast('success', `${created.full_name} registered successfully.`);
      }
      return true;
    } catch (error) {
      if (error.fieldErrors && Object.keys(error.fieldErrors).length > 0) {
        setServerErrors(error.fieldErrors);
      }
      showToast('error', error.message || 'Failed to save student.');
      return false;
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (!studentToDelete) return;
    setIsDeleting(true);

    try {
      await deleteStudent(studentToDelete.id);
      setStudents((prev) =>
        prev.filter((item) => item.id !== studentToDelete.id)
      );
      if (editingStudent?.id === studentToDelete.id) {
        setEditingStudent(null);
      }
      showToast('success', `${studentToDelete.full_name} removed.`);
      setStudentToDelete(null);
    } catch (error) {
      showToast('error', error.message || 'Failed to delete student.');
    } finally {
      setIsDeleting(false);
    }
  };

  const uniqueCoursesCount = new Set(students.map((s) => s.course)).size;

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      {/* Header */}
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-7xl flex-col gap-4 px-4 py-5 sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8">
          <div>
            <div className="flex items-center gap-2.5">
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-indigo-600 text-sm font-bold text-white shadow-sm">
                SR
              </span>
              <h1 className="text-xl font-bold tracking-tight text-slate-900 sm:text-2xl">
                Student Registration Portal
              </h1>
            </div>
            <p className="mt-1 text-xs text-slate-500 sm:text-sm">
              Full CRUD Management System · React + PHP + MySQL (XAMPP)
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div className="rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-center">
              <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-500">
                Students
              </p>
              <p className="text-base font-bold text-slate-900">
                {students.length}
              </p>
            </div>

            <div className="rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-center">
              <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-500">
                Courses
              </p>
              <p className="text-base font-bold text-indigo-600">
                {uniqueCoursesCount}
              </p>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
        {/* Toast Notification */}
        {toast && (
          <div
            role="status"
            className={`mb-5 flex items-center justify-between rounded-xl border px-4 py-3 text-sm font-medium shadow-sm ${
              toast.type === 'success'
                ? 'border-emerald-200 bg-emerald-50 text-emerald-800'
                : 'border-rose-200 bg-rose-50 text-rose-800'
            }`}
          >
            <span>{toast.message}</span>
            <button
              type="button"
              onClick={() => setToast(null)}
              aria-label="Dismiss notification"
              className="ml-4 text-xs font-bold opacity-70 hover:opacity-100"
            >
              ✕
            </button>
          </div>
        )}

        {/* Backend Connection Notice */}
        {connectionError && (
          <div
            role="alert"
            className="mb-6 flex flex-col justify-between gap-3 rounded-2xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900 sm:flex-row sm:items-center"
          >
            <div>
              <p className="font-semibold">
                Backend Connection Issue ({API_URL})
              </p>
              <p className="mt-0.5 text-xs text-amber-800">
                {connectionError}
              </p>
            </div>
            <button
              type="button"
              onClick={loadStudents}
              className="shrink-0 rounded-xl bg-amber-600 px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-amber-700"
            >
              Retry Connection
            </button>
          </div>
        )}

        {/* Responsive Grid: Form + Table */}
        <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <StudentForm
              editingStudent={editingStudent}
              onSubmit={handleFormSubmit}
              onCancelEdit={() => {
                setEditingStudent(null);
                setServerErrors({});
              }}
              isSubmitting={isSubmitting}
              serverErrors={serverErrors}
            />
          </div>

          <div className="min-w-0 lg:col-span-8">
            <StudentTable
              students={students}
              isLoading={isLoading}
              editingId={editingStudent?.id ?? null}
              onEdit={(student) => {
                setEditingStudent(student);
                setServerErrors({});
              }}
              onDeleteRequest={(student) => setStudentToDelete(student)}
            />
          </div>
        </div>
      </main>

      <DeleteModal
        student={studentToDelete}
        isDeleting={isDeleting}
        onConfirm={handleConfirmDelete}
        onCancel={() => setStudentToDelete(null)}
      />
    </div>
  );
}
