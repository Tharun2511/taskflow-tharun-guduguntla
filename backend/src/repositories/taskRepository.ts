import { AppDataSource } from '../config/database';
import { Task, TaskStatus } from '../entities/Task';

const repo = () => AppDataSource.getRepository(Task);

export interface TaskListOptions {
  projectId: string;
  status?: TaskStatus;
  assigneeId?: string;
  page?: number;
  limit?: number;
}

export interface PaginatedTasks {
  tasks: Task[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export const findByProject = async (
  options: TaskListOptions
): Promise<PaginatedTasks> => {
  const { projectId, status, assigneeId, page = 1, limit = 20 } = options;

  const qb = repo()
    .createQueryBuilder('task')
    .leftJoinAndSelect('task.assignee', 'assignee')
    .where('task.project_id = :projectId', { projectId });

  if (status) qb.andWhere('task.status = :status', { status });
  if (assigneeId) qb.andWhere('task.assignee_id = :assigneeId', { assigneeId });

  qb.orderBy('task.created_at', 'ASC');

  const skip = (page - 1) * limit;
  const [tasks, total] = await qb.skip(skip).take(limit).getManyAndCount();

  return { tasks, total, page, limit, totalPages: Math.ceil(total / limit) };
};

export const findById = (id: string): Promise<Task | null> =>
  repo().findOne({ where: { id }, relations: ['assignee', 'project'] });

export const create = (
  data: Pick<Task, 'title' | 'description' | 'status' | 'priority' | 'project_id' | 'assignee_id' | 'creator_id' | 'due_date'>
): Promise<Task> => {
  const task = repo().create(data);
  return repo().save(task);
};

export const update = (
  task: Task,
  data: Partial<Pick<Task, 'title' | 'description' | 'status' | 'priority' | 'assignee_id' | 'due_date'>>
): Promise<Task> => {
  Object.assign(task, data);
  return repo().save(task);
};

export const remove = (task: Task): Promise<Task> => repo().remove(task);

export const getStatsByProject = async (
  projectId: string
): Promise<{
  byStatus: { status: string; count: string }[];
  byAssignee: { assignee_id: string | null; count: string }[];
}> => {
  const byStatus = await repo()
    .createQueryBuilder('task')
    .select('task.status', 'status')
    .addSelect('COUNT(*)', 'count')
    .where('task.project_id = :projectId', { projectId })
    .groupBy('task.status')
    .getRawMany<{ status: string; count: string }>();

  const byAssignee = await repo()
    .createQueryBuilder('task')
    .select('task.assignee_id', 'assignee_id')
    .addSelect('COUNT(*)', 'count')
    .where('task.project_id = :projectId', { projectId })
    .groupBy('task.assignee_id')
    .getRawMany<{ assignee_id: string | null; count: string }>();

  return { byStatus, byAssignee };
};
