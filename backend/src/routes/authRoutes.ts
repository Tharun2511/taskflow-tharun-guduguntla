import { Router } from 'express';
import { validate } from '../middleware/validate';
import { registerValidator, loginValidator } from '../validators/authValidators';
import * as authController from '../controllers/authController';

const router = Router();

router.post('/register', registerValidator, validate, authController.register);
router.post('/login', loginValidator, validate, authController.login);

export default router;
