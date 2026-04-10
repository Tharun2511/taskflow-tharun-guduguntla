import { body } from 'express-validator';

export const createProjectValidator = [
  body('name').trim().notEmpty().withMessage('is required'),
];

export const updateProjectValidator = [
  body('name').optional().trim().notEmpty().withMessage('cannot be empty'),
];
