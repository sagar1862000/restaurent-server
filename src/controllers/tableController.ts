import { Request, Response } from 'express';
import { prisma } from '../../server';
import QRCode from 'qrcode';

// Get all tables
export const getAllTables = async (req: Request, res: Response) => {
    try {
        const tables = await prisma.table.findMany({
            include: {
                menu: true
            }
        });

        // Add formatted data for frontend
        const tablesWithFormatted = tables.map((table: any) => ({
            ...table,
            menuName: table.menu?.name || 'No Menu'
        }));

        res.status(200).json(tablesWithFormatted);
    } catch (error) {
        console.error('Error fetching tables:', error);
        res.status(500).json({ message: 'Server error' });
    }
};

// Get table by ID
export const getTableById = async (req: Request, res: Response) => {
    try {
        const id = req.params.id;

        if (!id) {
            return res.status(400).json({ message: 'Invalid table ID' });
        }

        const table = await prisma.table.findUnique({
            where: { id: parseInt(id) },
            include: {
                menu: true
            }
        });

        if (!table) {
            return res.status(404).json({ message: 'Table not found' });
        }

        res.status(200).json(table);
    } catch (error) {
        console.error('Error fetching table:', error);
        res.status(500).json({ message: 'Server error' });
    }
};

// Create a new table
export const createTable = async (req: Request, res: Response) => {
    try {
        const { tableNumber, location, menuId } = req.body;

        if (!tableNumber) {
            return res.status(400).json({ message: 'Table number is required' });
        }

        if (!menuId) {
            return res.status(400).json({ message: 'Menu ID is required' });
        }

        // Check if table number already exists
        const existingTable = await prisma.table.findUnique({
            where: { tableNumber: parseInt(tableNumber) }
        });

        if (existingTable) {
            return res.status(400).json({ message: 'Table number already exists' });
        }

        // Check if menu exists
        const menu = await prisma.menu.findUnique({
            where: { id: parseInt(menuId) }
        });

        if (!menu) {
            return res.status(404).json({ message: 'Menu not found' });
        }

        // Generate QR code URL (Base URL of your frontend + table ID)
        // In a production app, this would be your actual frontend URL
        const baseUrl = process.env.FRONTEND_URL || 'https://a-to-z-lifestyle-frontend.onrender.com';
        const qrCodeData = `${baseUrl}/table/${tableNumber}`;
        const qrCodeUrl = await QRCode.toDataURL(qrCodeData);

        const table = await prisma.table.create({
            data: {
                tableNumber: parseInt(tableNumber),
                location,
                qrCodeUrl,
                menu: {
                    connect: { id: parseInt(menuId) }
                }
            },
            include: {
                menu: true
            }
        });

        res.status(201).json(table);
    } catch (error) {
        console.error('Error creating table:', error);
        res.status(500).json({ message: 'Server error' });
    }
};

// Update a table
export const updateTable = async (req: Request, res: Response) => {
    try {
        const id = req.params.id;
        const { tableNumber, location, menuId } = req.body;

        if (!id) {
            return res.status(400).json({ message: 'Invalid table ID' });
        }

        // Check if table exists
        const existingTable = await prisma.table.findUnique({
            where: { id: parseInt(id) }
        });

        if (!existingTable) {
            return res.status(404).json({ message: 'Table not found' });
        }

        // If tableNumber is being changed, check if it conflicts with existing tables
        if (tableNumber && parseInt(tableNumber) !== existingTable.tableNumber) {
            const tableWithSameNumber = await prisma.table.findUnique({
                where: { tableNumber: parseInt(tableNumber) }
            });

            if (tableWithSameNumber) {
                return res.status(400).json({ message: 'Table number already exists' });
            }
        }

        // If menuId is provided, check if menu exists
        if (menuId) {
            const menu = await prisma.menu.findUnique({
                where: { id: parseInt(menuId) }
            });

            if (!menu) {
                return res.status(404).json({ message: 'Menu not found' });
            }
        }

        // Prepare update data
        const updateData: any = {};

        if (tableNumber) {
            updateData.tableNumber = parseInt(tableNumber);

            // Regenerate QR code if table number changes
            const baseUrl = process.env.FRONTEND_URL || 'https://a-to-z-lifestyle-frontend.onrender.com';
            const qrCodeData = `${baseUrl}/table/${tableNumber}`;
            updateData.qrCodeUrl = await QRCode.toDataURL(qrCodeData);
        }

        if (location !== undefined) {
            updateData.location = location;
        }

        if (menuId) {
            updateData.menu = {
                connect: { id: parseInt(menuId) }
            };
        }

        const updatedTable = await prisma.table.update({
            where: { id: parseInt(id) },
            data: updateData,
            include: {
                menu: true
            }
        });

        res.status(200).json(updatedTable);
    } catch (error: any) {
        console.error('Error updating table:', error);

        if (error.code === 'P2025') {
            return res.status(404).json({ message: 'Table not found' });
        }

        res.status(500).json({ message: 'Server error' });
    }
};

// Delete a table
export const deleteTable = async (req: Request, res: Response) => {
    try {
        const id = req.params.id;

        if (!id) {
            return res.status(400).json({ message: 'Invalid table ID' });
        }

        // Check if table exists and has active orders
        const table = await prisma.table.findUnique({
            where: { id: parseInt(id) },
            include: {
                orders: {
                    where: {
                        status: {
                            in: ['PENDING', 'PREPARING'] // Pending or In Progress orders
                        }
                    }
                }
            }
        });

        if (!table) {
            return res.status(404).json({ message: 'Table not found' });
        }

        // Check if table has active orders
        const activeOrders = table.orders || [];
        if (activeOrders.length > 0) {
            return res.status(400).json({
                message: 'Cannot delete table with active orders. Please complete or cancel the orders first.'
            });
        }

        await prisma.table.delete({
            where: { id: parseInt(id) }
        });

        res.status(200).json({ message: 'Table deleted successfully' });
    } catch (error) {
        console.error('Error deleting table:', error);
        res.status(500).json({ message: 'Server error' });
    }
};

// Get tables by menu ID
export const getTablesByMenuId = async (req: Request, res: Response) => {
    try {
        const menuId = req.params.menuId;

        if (!menuId) {
            return res.status(400).json({ message: 'Invalid menu ID' });
        }

        const tables = await prisma.table.findMany({
            where: {
                menuId: parseInt(menuId)
            },
            include: {
                menu: true
            }
        });

        res.status(200).json(tables);
    } catch (error) {
        console.error('Error fetching tables by menu ID:', error);
        res.status(500).json({ message: 'Server error' });
    }
};

// Update QR codes for all tables
export const updateAllQRCodes = async (req: Request, res: Response) => {
    try {
        // Get all tables
        const tables = await prisma.table.findMany();
        const baseUrl = process.env.FRONTEND_URL || 'https://a-to-z-lifestyle-frontend.onrender.com';

        // Update QR code for each table
        const updates = tables.map(async (table) => {
            const qrCodeData = `${baseUrl}/table/${table.tableNumber}`;
            const qrCodeUrl = await QRCode.toDataURL(qrCodeData);

            return prisma.table.update({
                where: { id: Number(table.id) },
                data: { qrCodeUrl }
            });
        });

        // Wait for all updates to complete
        await Promise.all(updates);

        res.status(200).json({
            message: `Successfully updated QR codes for ${tables.length} tables with base URL: ${baseUrl}`
        });
    } catch (error) {
        console.error('Error updating QR codes:', error);
        res.status(500).json({ message: 'Server error' });
    }
}; 