import { Router } from 'express';
import { authenticate } from '../middleware/auth';
import { validate } from '../middleware/validate';
import {
  createProjectValidator,
  updateProjectValidator,
} from '../validators/projectValidators';
import { createTaskValidator } from '../validators/taskValidators';
import * as projectController from '../controllers/projectController';
import * as taskController from '../controllers/taskController';

const router = Router();

router.use(authenticate);

router.get('/', projectController.listProjects);
router.post('/', createProjectValidator, validate, projectController.createProject);
router.get('/:id', projectController.getProject);
router.patch('/:id', updateProjectValidator, validate, projectController.updateProject);
router.delete('/:id', projectController.deleteProject);
router.get('/:id/stats', projectController.getProjectStats);

// Nested tasks under project
router.get('/:id/tasks', taskController.listTasks);
router.post('/:id/tasks', createTaskValidator, validate, taskController.createTask);

export default router;
