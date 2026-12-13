import { apiRequest } from '../http';

const useMocks = import.meta.env.VITE_USE_MOCKS === 'true';

export async function listModules(courseId) {
  if (useMocks) {
    return [
      {
        moduleId: 1,
        courseId: Number(courseId),
        title: 'Module 1: Introduction & Course Overview',
        description: 'Core concepts and syllabus walkthrough.',
        fileName: 'module-1-intro.md',
        markdownContent: '# Module 1: Introduction\n\nWelcome to the course! Review the key objectives below.\n\n- Understand core principles\n- Set up your local environment\n',
        orderIndex: 1,
        uploadedByName: 'Faculty',
        createdAt: new Date().toISOString(),
      },
    ];
  }
  return apiRequest(`/courses/${courseId}/modules`);
}

export async function createModule(courseId, data) {
  if (useMocks) {
    return {
      moduleId: Date.now(),
      courseId: Number(courseId),
      ...data,
      uploadedByName: 'Faculty',
      createdAt: new Date().toISOString(),
    };
  }
  return apiRequest(`/courses/${courseId}/modules`, {
    method: 'POST',
    body: JSON.stringify(data),
  });
}

export async function deleteModule(moduleId) {
  if (useMocks) {
    return null;
  }
  return apiRequest(`/modules/${moduleId}`, {
    method: 'DELETE',
  });
}
