import { apiClient } from './client';
import { Task, TaskPriority, TaskStatus, PaginatedTasks } from '../types';

export interface TaskFilters {
  status?: TaskStatus;
  assignee?: string;
  page?: number;
  limit?: number;
}

export const listTasks = (
  projectId: string,
  filters?: TaskFilters
): Promise<PaginatedTasks> =>
  apiClient
    .get<PaginatedTasks>(`/projects/${projectId}/tasks`, { params: filters })
    .then((r) => r.data);

export const createTask = (
  projectId: string,
  data: {
    title: string;
    description?: string;
    status?: TaskStatus;
    priority?: TaskPriority;
    assignee_id?: string | null;
    due_date?: string | null;
  }
): Promise<Task> =>
  apiClient
    .post<Task>(`/projects/${projectId}/tasks`, data)
    .then((r) => r.data);

export const updateTask = (
  taskId: string,
  data: Partial<{
    title: string;
    description: string | null;
    status: TaskStatus;
    priority: TaskPriority;
    assignee_id: string | null;
    due_date: string | null;
  }>
): Promise<Task> =>
  apiClient.patch<Task>(`/tasks/${taskId}`, data).then((r) => r.data);

export const deleteTask = (taskId: string): Promise<void> =>
  apiClient.delete(`/tasks/${taskId}`).then(() => undefined);
