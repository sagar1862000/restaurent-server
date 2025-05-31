"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const itemController_1 = require("../controllers/itemController");
const auth_1 = require("../middleware/auth");
const multerConfig_1 = require("../utils/multerConfig");
const router = express_1.default.Router();
// Public routes
router.get('/category/:categoryId', itemController_1.getItemsByCategory);
router.get('/excel-template/download', itemController_1.generateItemExcelTemplate);
router.get('/', itemController_1.getAllItems);
router.get('/:id', itemController_1.getItemById);
// Protected routes - require authentication
router.post('/', auth_1.auth, multerConfig_1.upload.single('image'), itemController_1.createItem);
router.put('/:id', auth_1.auth, multerConfig_1.upload.single('image'), itemController_1.updateItem);
router.delete('/:id', auth_1.auth, itemController_1.deleteItem);
router.post('/import-excel', auth_1.auth, multerConfig_1.excelUpload.single('file'), itemController_1.importItemsFromExcel);
exports.default = router;
