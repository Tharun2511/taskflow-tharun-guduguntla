import { AppDataSource } from '../config/database';
import { Project } from '../entities/Project';

const repo = () => AppDataSource.getRepository(Project);

export const findForUser = (userId: string): Promise<Project[]> =>
  repo()
    .createQueryBuilder('project')
    .leftJoin('project.tasks', 'task')
    .where('project.owner_id = :userId', { userId })
    .orWhere('task.assignee_id = :userId', { userId })
    .distinct(true)
    .orderBy('project.created_at', 'DESC')
    .getMany();

export const findById = (id: string): Promise<Project | null> =>
  repo().findOneBy({ id });

export const isUserMember = async (
  projectId: string,
  userId: string
): Promise<boolean> => {
  const result = await repo()
    .createQueryBuilder('project')
    .leftJoin('project.tasks', 'task')
    .where('project.id = :projectId', { projectId })
    .andWhere(
      '(project.owner_id = :userId OR task.assignee_id = :userId)',
      { userId }
    )
    .getCount();
  return result > 0;
};

export const findByIdWithTasks = (id: string): Promise<Project | null> =>
  repo()
    .createQueryBuilder('project')
    .leftJoinAndSelect('project.tasks', 'task')
    .leftJoinAndSelect('task.assignee', 'assignee')
    .where('project.id = :id', { id })
    .orderBy('task.created_at', 'ASC')
    .getOne();

export const create = (
  data: Pick<Project, 'name' | 'description' | 'owner_id'>
): Promise<Project> => {
  const project = repo().create(data);
  return repo().save(project);
};

export const update = (
  project: Project,
  data: Partial<Pick<Project, 'name' | 'description'>>
): Promise<Project> => {
  Object.assign(project, data);
  return repo().save(project);
};

export const remove = (project: Project): Promise<Project> =>
  repo().remove(project);
