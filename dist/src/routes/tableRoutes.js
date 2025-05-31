"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const tableController_1 = require("../controllers/tableController");
const auth_1 = require("../middleware/auth");
const router = express_1.default.Router();
// Public routes
router.get('/', tableController_1.getAllTables);
router.get('/:id', tableController_1.getTableById);
router.get('/menu/:menuId', tableController_1.getTablesByMenuId);
router.put('/update-qr-codes', tableController_1.updateAllQRCodes);
// Protected routes - require authentication
router.post('/', auth_1.auth, tableController_1.createTable);
router.put('/:id', auth_1.auth, tableController_1.updateTable);
router.delete('/:id', auth_1.auth, tableController_1.deleteTable);
router.post('/update-qrcodes', auth_1.auth, tableController_1.updateAllQRCodes);
exports.default = router;
