import express from 'express';
import { signup, login, getMe, updateUserRole, getAllUsers } from '../controllers/userController';
import { auth } from '../middleware/auth';

const router = express.Router();

// User authentication routes
router.post('/signup', signup);
router.post('/login', login);

// Protected routes
router.get('/me', auth, getMe);
router.put('/role', auth, updateUserRole);
router.get('/', auth, getAllUsers);

export default router; 