import express from 'express';
import { 
  getAllTables,
  getTableById,
  createTable,
  updateTable,
  deleteTable,
  getTablesByMenuId,
  updateAllQRCodes
} from '../controllers/tableController';
import { auth } from '../middleware/auth';

const router = express.Router();

// Public routes
router.get('/', getAllTables);
router.get('/:id', getTableById);
router.get('/menu/:menuId', getTablesByMenuId);
router.put('/update-qr-codes', updateAllQRCodes);

// Protected routes - require authentication
router.post('/', auth, createTable);
router.put('/:id', auth, updateTable);
router.delete('/:id', auth, deleteTable);
router.post('/update-qrcodes', auth, updateAllQRCodes);

export default router; 