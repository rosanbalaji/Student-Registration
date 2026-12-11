const API_URL =
  import.meta.env.VITE_API_URL ||
  'http://localhost/student-crud/students.php';

async function request(url, options = {}) {
  const response = await fetch(url, {
    headers: {
      'Content-Type': 'application/json',
      ...(options.headers || {}),
    },
    ...options,
  });

  let payload = null;
  try {
    payload = await response.json();
  } catch {
    throw new Error('Unexpected response from PHP server.');
  }

  if (!response.ok || !payload?.success) {
    const error = new Error(payload?.message || 'Request failed.');
    error.fieldErrors = payload?.errors || {};
    error.status = response.status;
    throw error;
  }

  return payload;
}

export async function fetchStudents() {
  const result = await request(API_URL, { method: 'GET' });
  return Array.isArray(result.data) ? result.data : [];
}

export async function createStudent(studentData) {
  const result = await request(API_URL, {
    method: 'POST',
    body: JSON.stringify(studentData),
  });
  return result.data;
}

export async function updateStudent(id, studentData) {
  const result = await request(`${API_URL}?id=${encodeURIComponent(id)}`, {
    method: 'PUT',
    body: JSON.stringify(studentData),
  });
  return result.data;
}

export async function deleteStudent(id) {
  return request(`${API_URL}?id=${encodeURIComponent(id)}`, {
    method: 'DELETE',
  });
}

export { API_URL };
