import express from 'express';
import {
  getAllOrders,
  getOrdersByStatus,
  getOrderById,
  updateOrderStatus,
  getWaiterDashboardOrders,
  getDeliveredOrders,
  completeOrder
} from '../controllers/orderController';

const router = express.Router();

// Get all orders
router.get('/orders', getAllOrders);

// Get waiter dashboard orders (active and recent completed)
router.get('/waiter/dashboard/orders', getWaiterDashboardOrders);

// Get orders by status
router.get('/orders/status/:status', getOrdersByStatus);

// Get order by ID
router.get('/orders/:orderId', getOrderById);

// Update order status
router.patch('/orders/:orderId/status', updateOrderStatus);

// Get delivered orders for POS
router.get('/orders/pos/delivered', getDeliveredOrders);

// Complete order after payment
router.post('/orders/pos/complete', completeOrder);

export default router; 