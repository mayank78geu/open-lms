import { apiRequest } from '../http';

export async function listAdminUsers() {
  return apiRequest('/admin/users');
}

export async function createAdminUser(data) {
  return apiRequest('/admin/users', {
    method: 'POST',
    body: JSON.stringify(data),
  });
}

export async function importAdminUsersCsv(file) {
  const formData = new FormData();
  formData.append('file', file);
  return apiRequest('/admin/users/import', {
    method: 'POST',
    body: formData,
  });
}

export async function updateAdminUserPassword(userId, data) {
  return apiRequest(`/admin/users/${userId}/password`, {
    method: 'PATCH',
    body: JSON.stringify(data),
  });
}

export async function deleteAdminUser(userId) {
  return apiRequest(`/admin/users/${userId}`, {
    method: 'DELETE',
  });
}

export async function listAdminCourses() {
  return apiRequest('/admin/courses');
}

export async function createAdminCourse(data) {
  return apiRequest('/admin/courses', {
    method: 'POST',
    body: JSON.stringify(data),
  });
}

export async function bulkEnrollStudentsCsv(courseId, file) {
  const formData = new FormData();
  formData.append('file', file);
  return apiRequest(`/admin/courses/${courseId}/enroll/bulk`, {
    method: 'POST',
    body: formData,
  });
}
