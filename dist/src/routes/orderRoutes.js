"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const orderController_1 = require("../controllers/orderController");
const router = express_1.default.Router();
// Get all orders
router.get('/orders', orderController_1.getAllOrders);
// Get waiter dashboard orders (active and recent completed)
router.get('/waiter/dashboard/orders', orderController_1.getWaiterDashboardOrders);
// Get orders by status
router.get('/orders/status/:status', orderController_1.getOrdersByStatus);
// Get order by ID
router.get('/orders/:orderId', orderController_1.getOrderById);
// Update order status
router.patch('/orders/:orderId/status', orderController_1.updateOrderStatus);
// Get delivered orders for POS
router.get('/orders/pos/delivered', orderController_1.getDeliveredOrders);
// Complete order after payment
router.post('/orders/pos/complete', orderController_1.completeOrder);
exports.default = router;
