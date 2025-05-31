import express from 'express';
import {
  getCartByTableId,
  addToCart,
  updateCartItem,
  removeFromCart,
  clearCart,
  placeOrder,
} from '../controllers/cartController';

const router = express.Router();

// Get cart by table ID
router.get('/tables/:tableId/cart', getCartByTableId);

// Add item to cart
router.post('/tables/:tableId/cart', addToCart);

// Update cart item quantity
router.put('/cart/:cartItemId', updateCartItem);

// Remove item from cart
router.delete('/cart/:cartItemId', removeFromCart);

// Clear cart
router.delete('/tables/:tableId/cart', clearCart);

// Place order
router.post('/tables/:tableId/place-order', placeOrder);

export default router; 