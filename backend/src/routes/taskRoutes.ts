import { Router } from 'express';
import { authenticate } from '../middleware/auth';
import { validate } from '../middleware/validate';
import { updateTaskValidator } from '../validators/taskValidators';
import * as taskController from '../controllers/taskController';

const router = Router();

router.use(authenticate);

router.patch('/:id', updateTaskValidator, validate, taskController.updateTask);
router.delete('/:id', taskController.deleteTask);

export default router;
