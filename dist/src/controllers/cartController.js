"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.placeOrder = exports.clearCart = exports.removeFromCart = exports.updateCartItem = exports.addToCart = exports.getCartByTableId = void 0;
const server_1 = require("../../server");
const server_2 = require("../../server");
// Get cart items by table ID
const getCartByTableId = async (req, res) => {
    try {
        const tableId = parseInt(req.params.tableId);
        if (isNaN(tableId)) {
            return res.status(400).json({ error: 'Invalid table ID' });
        }
        // Check if table exists
        const table = await server_1.prisma.table.findUnique({
            where: { id: tableId },
        });
        if (!table) {
            return res.status(404).json({ error: 'Table not found' });
        }
        // Get cart items
        const cartItems = await server_1.prisma.cartItem.findMany({
            where: { tableId },
            include: {
                item: true,
            },
            orderBy: {
                createdAt: 'asc',
            },
        });
        // Calculate total price
        const total = cartItems.reduce((sum, cartItem) => {
            const price = cartItem.isHalfPortion && cartItem.item.halfPrice
                ? Number(cartItem.item.halfPrice)
                : Number(cartItem.item.fullPrice);
            return sum + (cartItem.quantity * price);
        }, 0);
        return res.status(200).json({
            items: cartItems,
            total,
        });
    }
    catch (error) {
        console.error('Error getting cart:', error);
        return res.status(500).json({ error: 'Failed to get cart' });
    }
};
exports.getCartByTableId = getCartByTableId;
// Add item to cart
const addToCart = async (req, res) => {
    try {
        const tableId = parseInt(req.params.tableId);
        const { itemId, quantity, isHalfPortion = false } = req.body;
        if (isNaN(tableId) || !itemId || !quantity || quantity <= 0) {
            return res.status(400).json({ error: 'Invalid parameters' });
        }
        // Check if table exists
        const table = await server_1.prisma.table.findUnique({
            where: { id: tableId },
        });
        if (!table) {
            return res.status(404).json({ error: 'Table not found' });
        }
        // Check if item exists and is available
        const item = await server_1.prisma.item.findUnique({
            where: { id: parseInt(itemId) },
        });
        if (!item) {
            return res.status(404).json({ error: 'Item not found' });
        }
        if (!item.isAvailable) {
            return res.status(400).json({ error: 'Item is not available' });
        }
        // If half portion is requested but not available for this item
        if (isHalfPortion && !item.halfPrice) {
            return res.status(400).json({ error: 'Half portion is not available for this item' });
        }
        // Check if item is already in cart with the same portion type
        const existingCartItem = await server_1.prisma.cartItem.findFirst({
            where: {
                tableId,
                itemId: parseInt(itemId),
                isHalfPortion: Boolean(isHalfPortion)
            },
        });
        if (existingCartItem) {
            // Update quantity if item already exists in cart
            const updatedCartItem = await server_1.prisma.cartItem.update({
                where: { id: existingCartItem.id },
                data: {
                    quantity: existingCartItem.quantity + quantity,
                },
                include: {
                    item: true,
                },
            });
            return res.status(200).json(updatedCartItem);
        }
        // Add new item to cart
        const newCartItem = await server_1.prisma.cartItem.create({
            data: {
                tableId,
                itemId: parseInt(itemId),
                quantity,
                isHalfPortion: Boolean(isHalfPortion)
            },
            include: {
                item: true,
            },
        });
        return res.status(201).json(newCartItem);
    }
    catch (error) {
        console.error('Error adding to cart:', error);
        return res.status(500).json({ error: 'Failed to add item to cart' });
    }
};
exports.addToCart = addToCart;
// Update cart item quantity
const updateCartItem = async (req, res) => {
    try {
        const { cartItemId } = req.params;
        const { quantity, isHalfPortion } = req.body;
        if (!cartItemId || !quantity || isNaN(parseInt(cartItemId)) || quantity <= 0) {
            return res.status(400).json({ error: 'Invalid parameters' });
        }
        // Check if cart item exists
        const cartItem = await server_1.prisma.cartItem.findUnique({
            where: { id: parseInt(cartItemId) },
            include: {
                item: true
            }
        });
        if (!cartItem) {
            return res.status(404).json({ error: 'Cart item not found' });
        }
        // If changing to half portion, make sure it's available
        if (isHalfPortion !== undefined && Boolean(isHalfPortion) && !cartItem.item.halfPrice) {
            return res.status(400).json({ error: 'Half portion is not available for this item' });
        }
        // Prepare update data
        const updateData = { quantity };
        // Only update isHalfPortion if it's provided
        if (isHalfPortion !== undefined) {
            updateData.isHalfPortion = Boolean(isHalfPortion);
        }
        // Update cart item
        const updatedCartItem = await server_1.prisma.cartItem.update({
            where: { id: parseInt(cartItemId) },
            data: updateData,
            include: {
                item: true,
            },
        });
        return res.status(200).json(updatedCartItem);
    }
    catch (error) {
        console.error('Error updating cart item:', error);
        return res.status(500).json({ error: 'Failed to update cart item' });
    }
};
exports.updateCartItem = updateCartItem;
// Remove item from cart
const removeFromCart = async (req, res) => {
    try {
        const { cartItemId } = req.params;
        if (!cartItemId || isNaN(parseInt(cartItemId))) {
            return res.status(400).json({ error: 'Invalid cart item ID' });
        }
        // Check if cart item exists
        const cartItem = await server_1.prisma.cartItem.findUnique({
            where: { id: parseInt(cartItemId) },
        });
        if (!cartItem) {
            return res.status(404).json({ error: 'Cart item not found' });
        }
        // Delete cart item
        await server_1.prisma.cartItem.delete({
            where: { id: parseInt(cartItemId) },
        });
        return res.status(200).json({ success: true, message: 'Item removed from cart' });
    }
    catch (error) {
        console.error('Error removing from cart:', error);
        return res.status(500).json({ error: 'Failed to remove item from cart' });
    }
};
exports.removeFromCart = removeFromCart;
// Clear cart
const clearCart = async (req, res) => {
    try {
        const tableId = parseInt(req.params.tableId);
        if (isNaN(tableId)) {
            return res.status(400).json({ error: 'Invalid table ID' });
        }
        // Delete all cart items for this table
        await server_1.prisma.cartItem.deleteMany({
            where: { tableId },
        });
        return res.status(200).json({ success: true, message: 'Cart cleared' });
    }
    catch (error) {
        console.error('Error clearing cart:', error);
        return res.status(500).json({ error: 'Failed to clear cart' });
    }
};
exports.clearCart = clearCart;
// Place order
const placeOrder = async (req, res) => {
    try {
        const tableId = parseInt(req.params.tableId);
        if (isNaN(tableId)) {
            return res.status(400).json({ error: 'Invalid table ID' });
        }
        // Check if table exists and include the menu
        const table = await server_1.prisma.table.findUnique({
            where: { id: tableId },
            include: { menu: true }
        });
        if (!table) {
            return res.status(404).json({ error: 'Table not found' });
        }
        // Check if the menu is accepting orders
        if (!table.menu.isAcceptingOrders) {
            return res.status(400).json({ error: 'This menu is not currently accepting orders' });
        }
        // Get cart items
        const cartItems = await server_1.prisma.cartItem.findMany({
            where: { tableId },
            include: {
                item: true,
            },
        });
        if (cartItems.length === 0) {
            return res.status(400).json({ error: 'Cart is empty' });
        }
        // Calculate total price
        const total = cartItems.reduce((sum, cartItem) => {
            const price = cartItem.isHalfPortion && cartItem.item.halfPrice
                ? Number(cartItem.item.halfPrice)
                : Number(cartItem.item.fullPrice);
            return sum + (cartItem.quantity * price);
        }, 0);
        // Create order
        const order = await server_1.prisma.order.create({
            data: {
                tableId,
                status: 'PENDING',
                total: Number(total),
                orderItems: {
                    create: cartItems.map((cartItem) => {
                        // Determine price based on portion size
                        const itemPrice = cartItem.isHalfPortion && cartItem.item.halfPrice
                            ? Number(cartItem.item.halfPrice)
                            : Number(cartItem.item.fullPrice);
                        return {
                            itemId: cartItem.itemId,
                            quantity: cartItem.quantity,
                            price: itemPrice,
                            isHalfPortion: cartItem.isHalfPortion
                        };
                    }),
                },
            },
            include: {
                orderItems: {
                    include: {
                        item: true,
                    },
                },
            },
        });
        // Clear cart after order is placed
        await server_1.prisma.cartItem.deleteMany({
            where: { tableId },
        });
        // Send real-time update to waiters
        server_2.io.emit('order:new-order', order);
        return res.status(201).json(order);
    }
    catch (error) {
        console.error('Error placing order:', error);
        return res.status(500).json({ error: 'Failed to place order' });
    }
};
exports.placeOrder = placeOrder;
