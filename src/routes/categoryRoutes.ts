import express from 'express';
import { getAllCategories, getCategoryById, createCategory, updateCategory, deleteCategory, importCategoriesFromExcel, generateCategoryExcelTemplate } from '../controllers/categoryController';
import { auth } from '../middleware/auth';
import { excelUpload } from '../utils/multerConfig';

const router = express.Router();

// Public routes
router.get('/', getAllCategories);
router.get('/:id', getCategoryById);
router.get('/excel-template/download', generateCategoryExcelTemplate);

// Protected routes - require authentication
router.post('/', auth, createCategory);
router.put('/:id', auth, updateCategory);
router.delete('/:id', auth, deleteCategory);
router.post('/import-excel', auth, excelUpload.single('file'), importCategoriesFromExcel);

export default router; 