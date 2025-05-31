import { Request, Response } from 'express';
import { prisma } from '../../server';

// Get all menus
export const getAllMenus = async (req: Request, res: Response) => {
    try {
        const menus = await prisma.menu.findMany({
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
    } catch (error) {
        console.error('Error fetching menus:', error);
        res.status(500).json({ message: 'Server error' });
    }
};

// Get menu by ID
export const getMenuById = async (req: Request, res: Response) => {
    try {
        const id = req.params.id;

        if (!id) {
            return res.status(400).json({ message: 'Invalid menu ID' });
        }

        const menu = await prisma.menu.findUnique({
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
    } catch (error) {
        console.error('Error fetching menu:', error);
        res.status(500).json({ message: 'Server error' });
    }
};

// Create a new menu
export const createMenu = async (req: Request, res: Response) => {
    try {
        const { name, description, isAcceptingOrders } = req.body;

        if (!name) {
            return res.status(400).json({ message: 'Menu name is required' });
        }

        const menu = await prisma.menu.create({
            data: {
                name,
                description,
                isAcceptingOrders: isAcceptingOrders === undefined ? true : isAcceptingOrders
            }
        });

        res.status(201).json(menu);
    } catch (error) {
        console.error('Error creating menu:', error);
        res.status(500).json({ message: 'Server error' });
    }
};

// Update a menu
export const updateMenu = async (req: Request, res: Response) => {
    try {
        const id = req.params.id;
        const { name, description, isAcceptingOrders } = req.body;

        if (!id) {
            return res.status(400).json({ message: 'Invalid menu ID' });
        }

        if (!name) {
            return res.status(400).json({ message: 'Menu name is required' });
        }

        const menu = await prisma.menu.update({
            where: { id: parseInt(id) },
            data: {
                name,
                description,
                ...(isAcceptingOrders !== undefined && { isAcceptingOrders })
            }
        });

        res.status(200).json(menu);
    } catch (error: any) {
        console.error('Error updating menu:', error);

        if (error.code === 'P2025') {
            return res.status(404).json({ message: 'Menu not found' });
        }

        res.status(500).json({ message: 'Server error' });
    }
};

// Delete a menu
export const deleteMenu = async (req: Request, res: Response) => {
    try {
        const id = req.params.id;

        if (!id) {
            return res.status(400).json({ message: 'Invalid menu ID' });
        }

        // Check if menu exists
        const menu = await prisma.menu.findUnique({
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
        await prisma.menu.update({
            where: { id: parseInt(id) },
            data: {
                items: {
                    set: []
                }
            }
        });

        await prisma.menu.delete({
            where: { id: parseInt(id) }
        });

        res.status(200).json({ message: 'Menu deleted successfully' });
    } catch (error) {
        console.error('Error deleting menu:', error);
        res.status(500).json({ message: 'Server error' });
    }
};

// Add item to menu
export const addItemToMenu = async (req: Request, res: Response) => {
    try {
        const menuId = req.params.id;
        const { itemId, itemIds } = req.body;

        if (!menuId) {
            return res.status(400).json({ message: 'Invalid menu ID' });
        }

        // Handle both single item and multiple items
        let itemIdsToConnect: number[] = [];
        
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
        const menu = await prisma.menu.findUnique({ where: { id: parseInt(menuId) } });
        if (!menu) {
            return res.status(404).json({ message: 'Menu not found' });
        }

        // Check if all items exist
        const items = await prisma.item.findMany({
            where: { id: { in: itemIdsToConnect } }
        });
        
        if (items.length !== itemIdsToConnect.length) {
            return res.status(404).json({ message: 'One or more items not found' });
        }

        const updatedMenu = await prisma.menu.update({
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
    } catch (error) {
        console.error('Error adding items to menu:', error);
        
        // Check if error is from invalid item ID
        if (error instanceof Error && error.message.includes('Invalid item ID')) {
            return res.status(400).json({ message: error.message });
        }
        
        res.status(500).json({ message: 'Server error' });
    }
};

// Remove item from menu
export const removeItemFromMenu = async (req: Request, res: Response) => {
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
        const menu = await prisma.menu.findUnique({ where: { id: parseInt(menuId) } });

        if (!menu) {
            return res.status(404).json({ message: 'Menu not found' });
        }

        const updatedMenu = await prisma.menu.update({
            where: { id: parseInt(menuId) },
            data: {
                items: {
                    disconnect: { id: itemId }
                }
            },
            include: { items: true }
        });

        res.status(200).json(updatedMenu);
    } catch (error) {
        console.error('Error removing item from menu:', error);
        res.status(500).json({ message: 'Server error' });
    }
};

// Toggle order acceptance for a menu
export const toggleOrderAcceptance = async (req: Request, res: Response) => {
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
        const menu = await prisma.menu.findUnique({
            where: { id: parseInt(id) }
        });

        if (!menu) {
            return res.status(404).json({ message: 'Menu not found' });
        }

        const updatedMenu = await prisma.menu.update({
            where: { id: parseInt(id) },
            data: { 
                isAcceptingOrders
            }
        });

        res.status(200).json(updatedMenu);
    } catch (error) {
        console.error('Error toggling order acceptance:', error);
        res.status(500).json({ message: 'Server error' });
    }
}; 