"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const categoryController_1 = require("../controllers/categoryController");
const auth_1 = require("../middleware/auth");
const multerConfig_1 = require("../utils/multerConfig");
const router = express_1.default.Router();
// Public routes
router.get('/', categoryController_1.getAllCategories);
router.get('/:id', categoryController_1.getCategoryById);
router.get('/excel-template/download', categoryController_1.generateCategoryExcelTemplate);
// Protected routes - require authentication
router.post('/', auth_1.auth, categoryController_1.createCategory);
router.put('/:id', auth_1.auth, categoryController_1.updateCategory);
router.delete('/:id', auth_1.auth, categoryController_1.deleteCategory);
router.post('/import-excel', auth_1.auth, multerConfig_1.excelUpload.single('file'), categoryController_1.importCategoriesFromExcel);
exports.default = router;
