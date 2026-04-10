import * as projectRepository from '../repositories/projectRepository';
import * as taskRepository from '../repositories/taskRepository';
import { Project } from '../entities/Project';
import { ForbiddenError, NotFoundError } from '../types/errors';

export const listProjects = (userId: string): Promise<Project[]> =>
  projectRepository.findForUser(userId);

export const getProject = async (
  requestingUserId: string,
  projectId: string
): Promise<Project> => {
  const project = await projectRepository.findByIdWithTasks(projectId);
  if (!project) throw new NotFoundError();

  const isMember = await projectRepository.isUserMember(projectId, requestingUserId);
  if (!isMember) throw new ForbiddenError();

  return project;
};

export const createProject = (
  ownerId: string,
  data: { name: string; description?: string }
): Promise<Project> =>
  projectRepository.create({
    name: data.name,
    description: data.description ?? null,
    owner_id: ownerId,
  });

export const updateProject = async (
  requestingUserId: string,
  projectId: string,
  data: { name?: string; description?: string }
): Promise<Project> => {
  const project = await projectRepository.findById(projectId);
  if (!project) throw new NotFoundError();
  if (project.owner_id !== requestingUserId) throw new ForbiddenError();
  return projectRepository.update(project, data);
};

export const deleteProject = async (
  requestingUserId: string,
  projectId: string
): Promise<void> => {
  const project = await projectRepository.findById(projectId);
  if (!project) throw new NotFoundError();
  if (project.owner_id !== requestingUserId) throw new ForbiddenError();
  await projectRepository.remove(project);
};

export const getProjectStats = async (
  requestingUserId: string,
  projectId: string
) => {
  const project = await projectRepository.findById(projectId);
  if (!project) throw new NotFoundError();

  const isMember = await projectRepository.isUserMember(projectId, requestingUserId);
  if (!isMember) throw new ForbiddenError();

  const stats = await taskRepository.getStatsByProject(projectId);
  return stats;
};
