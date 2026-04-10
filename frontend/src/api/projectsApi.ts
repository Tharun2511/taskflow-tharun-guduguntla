import { apiClient } from './client';
import { Project, ProjectStats } from '../types';

export const listProjects = (): Promise<{ projects: Project[] }> =>
  apiClient.get<{ projects: Project[] }>('/projects').then((r) => r.data);

export const getProject = (id: string): Promise<Project> =>
  apiClient.get<Project>(`/projects/${id}`).then((r) => r.data);

export const createProject = (data: {
  name: string;
  description?: string;
}): Promise<Project> =>
  apiClient.post<Project>('/projects', data).then((r) => r.data);

export const updateProject = (
  id: string,
  data: { name?: string; description?: string }
): Promise<Project> =>
  apiClient.patch<Project>(`/projects/${id}`, data).then((r) => r.data);

export const deleteProject = (id: string): Promise<void> =>
  apiClient.delete(`/projects/${id}`).then(() => undefined);

export const getProjectStats = (id: string): Promise<ProjectStats> =>
  apiClient.get<ProjectStats>(`/projects/${id}/stats`).then((r) => r.data);
