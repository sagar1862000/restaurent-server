"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const menuController_1 = require("../controllers/menuController");
const auth_1 = require("../middleware/auth");
const router = express_1.default.Router();
// Public routes
router.get('/', menuController_1.getAllMenus);
router.get('/:id', menuController_1.getMenuById);
// Protected routes - require authentication
router.post('/', auth_1.auth, menuController_1.createMenu);
router.put('/:id', auth_1.auth, menuController_1.updateMenu);
router.delete('/:id', auth_1.auth, menuController_1.deleteMenu);
router.post('/:id/items', auth_1.auth, menuController_1.addItemToMenu);
router.delete('/:id/items/:itemId', auth_1.auth, menuController_1.removeItemFromMenu);
router.post('/:id/toggle-orders', auth_1.auth, menuController_1.toggleOrderAcceptance);
exports.default = router;
