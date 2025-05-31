import express from 'express';
import { getAllItems, getItemById, getItemsByCategory, createItem, updateItem, deleteItem, importItemsFromExcel, generateItemExcelTemplate } from '../controllers/itemController';
import { auth } from '../middleware/auth';
import { upload, excelUpload } from '../utils/multerConfig';

const router = express.Router();

// Public routes
router.get('/category/:categoryId', getItemsByCategory);
router.get('/excel-template/download', generateItemExcelTemplate);
router.get('/', getAllItems);
router.get('/:id', getItemById);

// Protected routes - require authentication
router.post('/', auth, upload.single('image'), createItem);
router.put('/:id', auth, upload.single('image'), updateItem);
router.delete('/:id', auth, deleteItem);
router.post('/import-excel', auth, excelUpload.single('file'), importItemsFromExcel);

export default router; 