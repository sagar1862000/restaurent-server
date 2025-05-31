import express from 'express';
import { 
  getAllMenus, 
  getMenuById, 
  createMenu, 
  updateMenu, 
  deleteMenu,
  addItemToMenu,
  removeItemFromMenu,
  toggleOrderAcceptance
} from '../controllers/menuController';
import { auth } from '../middleware/auth';

const router = express.Router();

// Public routes
router.get('/', getAllMenus);
router.get('/:id', getMenuById);

// Protected routes - require authentication
router.post('/', auth, createMenu);
router.put('/:id', auth, updateMenu);
router.delete('/:id', auth, deleteMenu);
router.post('/:id/items', auth, addItemToMenu);
router.delete('/:id/items/:itemId', auth, removeItemFromMenu);
router.post('/:id/toggle-orders', auth, toggleOrderAcceptance);

export default router; 