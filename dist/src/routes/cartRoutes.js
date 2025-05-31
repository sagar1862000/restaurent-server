"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const cartController_1 = require("../controllers/cartController");
const router = express_1.default.Router();
// Get cart by table ID
router.get('/tables/:tableId/cart', cartController_1.getCartByTableId);
// Add item to cart
router.post('/tables/:tableId/cart', cartController_1.addToCart);
// Update cart item quantity
router.put('/cart/:cartItemId', cartController_1.updateCartItem);
// Remove item from cart
router.delete('/cart/:cartItemId', cartController_1.removeFromCart);
// Clear cart
router.delete('/tables/:tableId/cart', cartController_1.clearCart);
// Place order
router.post('/tables/:tableId/place-order', cartController_1.placeOrder);
exports.default = router;
