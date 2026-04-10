import * as taskRepository from '../repositories/taskRepository';
import * as projectRepository from '../repositories/projectRepository';
import { Task, TaskStatus, TaskPriority } from '../entities/Task';
import { ForbiddenError, NotFoundError } from '../types/errors';
import { PaginatedTasks } from '../repositories/taskRepository';

export const listTasks = async (
  requestingUserId: string,
  projectId: string,
  options: {
    status?: TaskStatus;
    assigneeId?: string;
    page?: number;
    limit?: number;
  }
): Promise<PaginatedTasks> => {
  const project = await projectRepository.findById(projectId);
  if (!project) throw new NotFoundError();

  const isMember = await projectRepository.isUserMember(projectId, requestingUserId);
  if (!isMember) throw new ForbiddenError();

  return taskRepository.findByProject({ projectId, ...options });
};

export const createTask = async (
  requestingUserId: string,
  projectId: string,
  data: {
    title: string;
    description?: string;
    status?: TaskStatus;
    priority?: TaskPriority;
    assignee_id?: string | null;
    due_date?: string | null;
  }
): Promise<Task> => {
  const project = await projectRepository.findById(projectId);
  if (!project) throw new NotFoundError();

  if (project.owner_id !== requestingUserId) throw new ForbiddenError();

  return taskRepository.create({
    title: data.title,
    description: data.description ?? null,
    status: data.status ?? TaskStatus.TODO,
    priority: data.priority ?? TaskPriority.MEDIUM,
    project_id: projectId,
    assignee_id: data.assignee_id ?? null,
    creator_id: requestingUserId,
    due_date: data.due_date ?? null,
  });
};

export const updateTask = async (
  requestingUserId: string,
  taskId: string,
  data: {
    title?: string;
    description?: string;
    status?: TaskStatus;
    priority?: TaskPriority;
    assignee_id?: string | null;
    due_date?: string | null;
  }
): Promise<Task> => {
  const task = await taskRepository.findById(taskId);
  if (!task) throw new NotFoundError();

  const project = await projectRepository.findById(task.project_id);
  const isProjectOwner = project?.owner_id === requestingUserId;
  const isAssignee = task.assignee_id === requestingUserId;

  if (!isProjectOwner && !isAssignee) throw new ForbiddenError();

  return taskRepository.update(task, data);
};

export const deleteTask = async (
  requestingUserId: string,
  taskId: string
): Promise<void> => {
  const task = await taskRepository.findById(taskId);
  if (!task) throw new NotFoundError();

  const project = await projectRepository.findById(task.project_id);
  const isProjectOwner = project?.owner_id === requestingUserId;
  const isCreator = task.creator_id === requestingUserId;

  if (!isProjectOwner && !isCreator) throw new ForbiddenError();

  await taskRepository.remove(task);
};
