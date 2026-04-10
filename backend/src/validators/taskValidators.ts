import { body } from 'express-validator';
import { TaskStatus, TaskPriority } from '../entities/Task';

export const createTaskValidator = [
  body('title').trim().notEmpty().withMessage('is required'),
  body('status')
    .optional()
    .isIn(Object.values(TaskStatus))
    .withMessage('must be todo, in_progress, or done'),
  body('priority')
    .optional()
    .isIn(Object.values(TaskPriority))
    .withMessage('must be low, medium, or high'),
  body('due_date')
    .optional({ nullable: true })
    .isISO8601()
    .withMessage('must be a valid date (YYYY-MM-DD)'),
  body('assignee_id')
    .optional({ nullable: true })
    .isUUID()
    .withMessage('must be a valid UUID'),
];

export const updateTaskValidator = [
  body('title').optional().trim().notEmpty().withMessage('cannot be empty'),
  body('status')
    .optional()
    .isIn(Object.values(TaskStatus))
    .withMessage('must be todo, in_progress, or done'),
  body('priority')
    .optional()
    .isIn(Object.values(TaskPriority))
    .withMessage('must be low, medium, or high'),
  body('due_date')
    .optional({ nullable: true })
    .isISO8601()
    .withMessage('must be a valid date (YYYY-MM-DD)'),
  body('assignee_id')
    .optional({ nullable: true })
    .isUUID()
    .withMessage('must be a valid UUID'),
];
