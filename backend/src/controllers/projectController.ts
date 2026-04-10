import { Request, Response, NextFunction } from 'express';
import * as projectService from '../services/projectService';

export const listProjects = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const projects = await projectService.listProjects(req.user!.user_id);
    res.json({ projects });
  } catch (err) {
    next(err);
  }
};

export const createProject = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const project = await projectService.createProject(req.user!.user_id, req.body as { name: string; description?: string });
    res.status(201).json(project);
  } catch (err) {
    next(err);
  }
};

export const getProject = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const project = await projectService.getProject(req.user!.user_id, req.params.id);
    res.json(project);
  } catch (err) {
    next(err);
  }
};

export const updateProject = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const project = await projectService.updateProject(
      req.user!.user_id,
      req.params.id,
      req.body as { name?: string; description?: string }
    );
    res.json(project);
  } catch (err) {
    next(err);
  }
};

export const deleteProject = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    await projectService.deleteProject(req.user!.user_id, req.params.id);
    res.status(204).send();
  } catch (err) {
    next(err);
  }
};

export const getProjectStats = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const stats = await projectService.getProjectStats(req.user!.user_id, req.params.id);
    res.json(stats);
  } catch (err) {
    next(err);
  }
};
