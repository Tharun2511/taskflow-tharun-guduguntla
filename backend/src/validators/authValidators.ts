import { body } from 'express-validator';

export const registerValidator = [
  body('name').trim().notEmpty().withMessage('is required'),
  body('email')
    .trim()
    .notEmpty()
    .withMessage('is required')
    .isEmail()
    .withMessage('must be a valid email'),
  body('password')
    .notEmpty()
    .withMessage('is required')
    .isLength({ min: 6 })
    .withMessage('must be at least 6 characters'),
];

export const loginValidator = [
  body('email').trim().notEmpty().withMessage('is required').isEmail().withMessage('must be a valid email'),
  body('password').notEmpty().withMessage('is required'),
];
