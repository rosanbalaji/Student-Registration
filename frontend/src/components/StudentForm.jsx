import { useState, useEffect } from 'react';

const EMPTY_FORM = {
  full_name: '',
  email: '',
  phone: '',
  dob: '',
  gender: '',
  course: '',
};

const GENDER_OPTIONS = [
  'Male',
  'Female',
  'Non-binary',
  'Prefer not to say',
];

export const COURSE_OPTIONS = [
  'B.Tech Computer Science',
  'BCA',
  'MCA',
  'B.Sc Data Science',
  'BBA',
  'MBA',
  'Full Stack Web Development',
  'UI/UX Design',
];

function validateForm(values) {
  const errors = {};
  const name = values.full_name.trim();
  const email = values.email.trim();
  const phoneDigits = values.phone.replace(/\D/g, '');

  if (name.length < 2) {
    errors.full_name = 'Full name must be at least 2 characters.';
  }

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    errors.email = 'Please enter a valid email address.';
  }

  if (phoneDigits.length < 10 || phoneDigits.length > 15) {
    errors.phone = 'Enter a valid 10–15 digit phone number.';
  }

  if (!values.dob) {
    errors.dob = 'Date of birth is required.';
  } else {
    const today = new Date().toISOString().split('T')[0];
    if (values.dob > today) {
      errors.dob = 'Date of birth cannot be in the future.';
    }
  }

  if (!values.gender) {
    errors.gender = 'Please select a gender.';
  }

  if (!values.course) {
    errors.course = 'Please select a course.';
  }

  return errors;
}

export default function StudentForm({
  editingStudent,
  onSubmit,
  onCancelEdit,
  isSubmitting,
  serverErrors = {},
}) {
  const [formData, setFormData] = useState(EMPTY_FORM);
  const [clientErrors, setClientErrors] = useState({});

  useEffect(() => {
    if (editingStudent) {
      setFormData({
        full_name: editingStudent.full_name || '',
        email: editingStudent.email || '',
        phone: editingStudent.phone || '',
        dob: editingStudent.dob || '',
        gender: editingStudent.gender || '',
        course: editingStudent.course || '',
      });
      setClientErrors({});
    } else {
      setFormData(EMPTY_FORM);
      setClientErrors({});
    }
  }, [editingStudent]);

  const errors = { ...clientErrors, ...serverErrors };
  const isEditing = Boolean(editingStudent);
  const todayStr = new Date().toISOString().split('T')[0];

  const handleChange = (field) => (event) => {
    const value = event.target.value;
    setFormData((prev) => ({ ...prev, [field]: value }));
    if (clientErrors[field]) {
      setClientErrors((prev) => {
        const next = { ...prev };
        delete next[field];
        return next;
      });
    }
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    const validationErrors = validateForm(formData);
    if (Object.keys(validationErrors).length > 0) {
      setClientErrors(validationErrors);
      return;
    }

    const ok = await onSubmit({
      full_name: formData.full_name.trim(),
      email: formData.email.trim(),
      phone: formData.phone.trim(),
      dob: formData.dob,
      gender: formData.gender,
      course: formData.course,
    });

    if (ok && !isEditing) {
      setFormData(EMPTY_FORM);
      setClientErrors({});
    }
  };

  const inputClass = (field) =>
    `mt-1.5 w-full rounded-xl border bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 transition-colors focus:outline-none focus:ring-2 ${
      errors[field]
        ? 'border-rose-400 focus:border-rose-500 focus:ring-rose-200'
        : 'border-slate-300 focus:border-indigo-600 focus:ring-indigo-100'
    }`;

  return (
    <section
      aria-label={isEditing ? 'Update student form' : 'Student registration form'}
      className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6"
    >
      <div className="mb-5 flex items-start justify-between gap-3 border-b border-slate-100 pb-4">
        <div>
          <span
            className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold ${
              isEditing
                ? 'bg-amber-100 text-amber-800'
                : 'bg-indigo-50 text-indigo-700'
            }`}
          >
            {isEditing ? `Editing ID #${editingStudent.id}` : 'New Registration'}
          </span>
          <h2 className="mt-1.5 text-lg font-bold text-slate-900">
            {isEditing ? 'Update Student Details' : 'Register a Student'}
          </h2>
          <p className="text-xs text-slate-500">
            All 6 fields are required and saved to MySQL via PHP.
          </p>
        </div>
      </div>

      <form onSubmit={handleSubmit} noValidate className="space-y-4">
        {/* 1. Full Name */}
        <div>
          <label
            htmlFor="full_name"
            className="block text-xs font-semibold uppercase tracking-wide text-slate-700"
          >
            Full Name <span className="text-rose-500">*</span>
          </label>
          <input
            id="full_name"
            name="full_name"
            type="text"
            value={formData.full_name}
            onChange={handleChange('full_name')}
            placeholder="e.g. Aarav Sharma"
            className={inputClass('full_name')}
          />
          {errors.full_name && (
            <p className="mt-1 text-xs font-medium text-rose-600">
              {errors.full_name}
            </p>
          )}
        </div>

        {/* 2. Email */}
        <div>
          <label
            htmlFor="email"
            className="block text-xs font-semibold uppercase tracking-wide text-slate-700"
          >
            Email <span className="text-rose-500">*</span>
          </label>
          <input
            id="email"
            name="email"
            type="email"
            value={formData.email}
            onChange={handleChange('email')}
            placeholder="e.g. aarav@example.com"
            className={inputClass('email')}
          />
          {errors.email && (
            <p className="mt-1 text-xs font-medium text-rose-600">
              {errors.email}
            </p>
          )}
        </div>

        {/* 3. Phone Number */}
        <div>
          <label
            htmlFor="phone"
            className="block text-xs font-semibold uppercase tracking-wide text-slate-700"
          >
            Phone Number <span className="text-rose-500">*</span>
          </label>
          <input
            id="phone"
            name="phone"
            type="tel"
            value={formData.phone}
            onChange={handleChange('phone')}
            placeholder="e.g. 9876543210"
            className={inputClass('phone')}
          />
          {errors.phone && (
            <p className="mt-1 text-xs font-medium text-rose-600">
              {errors.phone}
            </p>
          )}
        </div>

        {/* 4. Date of Birth & 5. Gender */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label
              htmlFor="dob"
              className="block text-xs font-semibold uppercase tracking-wide text-slate-700"
            >
              Date of Birth <span className="text-rose-500">*</span>
            </label>
            <input
              id="dob"
              name="dob"
              type="date"
              max={todayStr}
              value={formData.dob}
              onChange={handleChange('dob')}
              className={inputClass('dob')}
            />
            {errors.dob && (
              <p className="mt-1 text-xs font-medium text-rose-600">
                {errors.dob}
              </p>
            )}
          </div>

          <div>
            <label
              htmlFor="gender"
              className="block text-xs font-semibold uppercase tracking-wide text-slate-700"
            >
              Gender <span className="text-rose-500">*</span>
            </label>
            <select
              id="gender"
              name="gender"
              value={formData.gender}
              onChange={handleChange('gender')}
              className={inputClass('gender')}
            >
              <option value="">Select gender</option>
              {GENDER_OPTIONS.map((option) => (
                <option key={option} value={option}>
                  {option}
                </option>
              ))}
            </select>
            {errors.gender && (
              <p className="mt-1 text-xs font-medium text-rose-600">
                {errors.gender}
              </p>
            )}
          </div>
        </div>

        {/* 6. Course */}
        <div>
          <label
            htmlFor="course"
            className="block text-xs font-semibold uppercase tracking-wide text-slate-700"
          >
            Course <span className="text-rose-500">*</span>
          </label>
          <select
            id="course"
            name="course"
            value={formData.course}
            onChange={handleChange('course')}
            className={inputClass('course')}
          >
            <option value="">Select a course</option>
            {COURSE_OPTIONS.map((courseOption) => (
              <option key={courseOption} value={courseOption}>
                {courseOption}
              </option>
            ))}
          </select>
          {errors.course && (
            <p className="mt-1 text-xs font-medium text-rose-600">
              {errors.course}
            </p>
          )}
        </div>

        {/* Actions */}
        <div className="flex flex-wrap items-center gap-2.5 pt-2">
          <button
            type="submit"
            disabled={isSubmitting}
            className={`flex-1 rounded-xl px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition-all active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-60 ${
              isEditing
                ? 'bg-amber-600 hover:bg-amber-700'
                : 'bg-indigo-600 hover:bg-indigo-700'
            }`}
          >
            {isSubmitting
              ? 'Saving...'
              : isEditing
                ? 'Update Student'
                : 'Register Student'}
          </button>

          {isEditing && (
            <button
              type="button"
              onClick={onCancelEdit}
              disabled={isSubmitting}
              className="rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 transition-colors hover:bg-slate-50"
            >
              Cancel
            </button>
          )}
        </div>
      </form>
    </section>
  );
}
