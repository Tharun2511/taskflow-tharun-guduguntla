import { Request, Response, NextFunction } from 'express';
import * as taskService from '../services/taskService';
import { TaskStatus, TaskPriority } from '../entities/Task';

export const listTasks = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const page = parseInt((req.query.page as string) ?? '1', 10);
    const limit = Math.min(parseInt((req.query.limit as string) ?? '20', 10), 100);

    const result = await taskService.listTasks(
      req.user!.user_id,
      req.params.id,
      {
        status: req.query.status as TaskStatus | undefined,
        assigneeId: req.query.assignee as string | undefined,
        page: isNaN(page) ? 1 : page,
        limit: isNaN(limit) ? 20 : limit,
      }
    );
    res.json(result);
  } catch (err) {
    next(err);
  }
};

export const createTask = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const task = await taskService.createTask(
      req.user!.user_id,
      req.params.id,
      req.body as {
        title: string;
        description?: string;
        status?: TaskStatus;
        priority?: TaskPriority;
        assignee_id?: string | null;
        due_date?: string | null;
      }
    );
    res.status(201).json(task);
  } catch (err) {
    next(err);
  }
};

export const updateTask = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const task = await taskService.updateTask(
      req.user!.user_id,
      req.params.id,
      req.body as {
        title?: string;
        description?: string;
        status?: TaskStatus;
        priority?: TaskPriority;
        assignee_id?: string | null;
        due_date?: string | null;
      }
    );
    res.json(task);
  } catch (err) {
    next(err);
  }
};

export const deleteTask = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    await taskService.deleteTask(req.user!.user_id, req.params.id);
    res.status(204).send();
  } catch (err) {
    next(err);
  }
};
