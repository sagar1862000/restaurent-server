"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.toggleOrderAcceptance = exports.removeItemFromMenu = exports.addItemToMenu = exports.deleteMenu = exports.updateMenu = exports.createMenu = exports.getMenuById = exports.getAllMenus = void 0;
const server_1 = require("../../server");
// Get all menus
const getAllMenus = async (req, res) => {
    try {
        const menus = await server_1.prisma.menu.findMany({
            include: {
                items: true,
                tables: true
            }
        });
        // Add totalItems and totalTables counts to each menu
        const menusWithCounts = menus.map(menu => ({
            ...menu,
            totalItems: menu.items.length,
            totalTables: menu.tables.length,
            // Remove the actual arrays to keep response size smaller
            items: undefined,
            tables: undefined
        }));
        res.status(200).json(menusWithCounts);
    }
    catch (error) {
        console.error('Error fetching menus:', error);
        res.status(500).json({ message: 'Server error' });
    }
};
exports.getAllMenus = getAllMenus;
// Get menu by ID
const getMenuById = async (req, res) => {
    try {
        const id = req.params.id;
        if (!id) {
            return res.status(400).json({ message: 'Invalid menu ID' });
        }
        const menu = await server_1.prisma.menu.findUnique({
            where: { id: parseInt(id) },
            include: {
                tables: true,
                items: true
            }
        });
        if (!menu) {
            return res.status(404).json({ message: 'Menu not found' });
        }
        res.status(200).json(menu);
    }
    catch (error) {
        console.error('Error fetching menu:', error);
        res.status(500).json({ message: 'Server error' });
    }
};
exports.getMenuById = getMenuById;
// Create a new menu
const createMenu = async (req, res) => {
    try {
        const { name, description, isAcceptingOrders } = req.body;
        if (!name) {
            return res.status(400).json({ message: 'Menu name is required' });
        }
        const menu = await server_1.prisma.menu.create({
            data: {
                name,
                description,
                isAcceptingOrders: isAcceptingOrders === undefined ? true : isAcceptingOrders
            }
        });
        res.status(201).json(menu);
    }
    catch (error) {
        console.error('Error creating menu:', error);
        res.status(500).json({ message: 'Server error' });
    }
};
exports.createMenu = createMenu;
// Update a menu
const updateMenu = async (req, res) => {
    try {
        const id = req.params.id;
        const { name, description, isAcceptingOrders } = req.body;
        if (!id) {
            return res.status(400).json({ message: 'Invalid menu ID' });
        }
        if (!name) {
            return res.status(400).json({ message: 'Menu name is required' });
        }
        const menu = await server_1.prisma.menu.update({
            where: { id: parseInt(id) },
            data: {
                name,
                description,
                ...(isAcceptingOrders !== undefined && { isAcceptingOrders })
            }
        });
        res.status(200).json(menu);
    }
    catch (error) {
        console.error('Error updating menu:', error);
        if (error.code === 'P2025') {
            return res.status(404).json({ message: 'Menu not found' });
        }
        res.status(500).json({ message: 'Server error' });
    }
};
exports.updateMenu = updateMenu;
// Delete a menu
const deleteMenu = async (req, res) => {
    try {
        const id = req.params.id;
        if (!id) {
            return res.status(400).json({ message: 'Invalid menu ID' });
        }
        // Check if menu exists
        const menu = await server_1.prisma.menu.findUnique({
            where: { id: parseInt(id) },
            include: {
                tables: true,
                items: true
            }
        });
        if (!menu) {
            return res.status(404).json({ message: 'Menu not found' });
        }
        // Check if menu has tables or items
        if (menu.tables.length > 0) {
            return res.status(400).json({
                message: 'Cannot delete menu with associated tables. Please update or delete the tables first.'
            });
        }
        // Remove relationships with items before deleting
        await server_1.prisma.menu.update({
            where: { id: parseInt(id) },
            data: {
                items: {
                    set: []
                }
            }
        });
        await server_1.prisma.menu.delete({
            where: { id: parseInt(id) }
        });
        res.status(200).json({ message: 'Menu deleted successfully' });
    }
    catch (error) {
        console.error('Error deleting menu:', error);
        res.status(500).json({ message: 'Server error' });
    }
};
exports.deleteMenu = deleteMenu;
// Add item to menu
const addItemToMenu = async (req, res) => {
    try {
        const menuId = req.params.id;
        const { itemId, itemIds } = req.body;
        if (!menuId) {
            return res.status(400).json({ message: 'Invalid menu ID' });
        }
        // Handle both single item and multiple items
        let itemIdsToConnect = [];
        // Process single itemId if provided
        if (itemId) {
            const itemIdInt = parseInt(itemId);
            if (isNaN(itemIdInt)) {
                return res.status(400).json({ message: 'Invalid item ID' });
            }
            itemIdsToConnect.push(itemIdInt);
        }
        // Process multiple itemIds if provided
        if (itemIds && Array.isArray(itemIds)) {
            const parsedIds = itemIds.map(id => {
                const parsedId = parseInt(id);
                if (isNaN(parsedId)) {
                    throw new Error(`Invalid item ID: ${id}`);
                }
                return parsedId;
            });
            itemIdsToConnect = [...itemIdsToConnect, ...parsedIds];
        }
        if (itemIdsToConnect.length === 0) {
            return res.status(400).json({ message: 'At least one item ID is required' });
        }
        // Check if menu exists
        const menu = await server_1.prisma.menu.findUnique({ where: { id: parseInt(menuId) } });
        if (!menu) {
            return res.status(404).json({ message: 'Menu not found' });
        }
        // Check if all items exist
        const items = await server_1.prisma.item.findMany({
            where: { id: { in: itemIdsToConnect } }
        });
        if (items.length !== itemIdsToConnect.length) {
            return res.status(404).json({ message: 'One or more items not found' });
        }
        const updatedMenu = await server_1.prisma.menu.update({
            where: { id: parseInt(menuId) },
            data: {
                items: {
                    connect: itemIdsToConnect.map(id => ({ id }))
                }
            },
            include: {
                items: true,
                tables: true
            }
        });
        // Include counts in response
        const responseMenu = {
            ...updatedMenu,
            totalItems: updatedMenu.items.length,
            totalTables: updatedMenu.tables.length
        };
        res.status(200).json(responseMenu);
    }
    catch (error) {
        console.error('Error adding items to menu:', error);
        // Check if error is from invalid item ID
        if (error instanceof Error && error.message.includes('Invalid item ID')) {
            return res.status(400).json({ message: error.message });
        }
        res.status(500).json({ message: 'Server error' });
    }
};
exports.addItemToMenu = addItemToMenu;
// Remove item from menu
const removeItemFromMenu = async (req, res) => {
    try {
        const menuId = req.params.id;
        const itemId = parseInt(req.params.itemId);
        if (!menuId) {
            return res.status(400).json({ message: 'Invalid menu ID' });
        }
        if (isNaN(itemId)) {
            return res.status(400).json({ message: 'Invalid item ID' });
        }
        // Check if menu exists
        const menu = await server_1.prisma.menu.findUnique({ where: { id: parseInt(menuId) } });
        if (!menu) {
            return res.status(404).json({ message: 'Menu not found' });
        }
        const updatedMenu = await server_1.prisma.menu.update({
            where: { id: parseInt(menuId) },
            data: {
                items: {
                    disconnect: { id: itemId }
                }
            },
            include: { items: true }
        });
        res.status(200).json(updatedMenu);
    }
    catch (error) {
        console.error('Error removing item from menu:', error);
        res.status(500).json({ message: 'Server error' });
    }
};
exports.removeItemFromMenu = removeItemFromMenu;
// Toggle order acceptance for a menu
const toggleOrderAcceptance = async (req, res) => {
    try {
        const id = req.params.id;
        const { isAcceptingOrders } = req.body;
        if (!id) {
            return res.status(400).json({ message: 'Invalid menu ID' });
        }
        if (typeof isAcceptingOrders !== 'boolean') {
            return res.status(400).json({ message: 'isAcceptingOrders must be a boolean' });
        }
        // Check if menu exists
        const menu = await server_1.prisma.menu.findUnique({
            where: { id: parseInt(id) }
        });
        if (!menu) {
            return res.status(404).json({ message: 'Menu not found' });
        }
        const updatedMenu = await server_1.prisma.menu.update({
            where: { id: parseInt(id) },
            data: {
                isAcceptingOrders
            }
        });
        res.status(200).json(updatedMenu);
    }
    catch (error) {
        console.error('Error toggling order acceptance:', error);
        res.status(500).json({ message: 'Server error' });
    }
};
exports.toggleOrderAcceptance = toggleOrderAcceptance;
