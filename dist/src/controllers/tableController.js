"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.updateAllQRCodes = exports.getTablesByMenuId = exports.deleteTable = exports.updateTable = exports.createTable = exports.getTableById = exports.getAllTables = void 0;
const server_1 = require("../../server");
const qrcode_1 = __importDefault(require("qrcode"));
// Get all tables
const getAllTables = async (req, res) => {
    try {
        const tables = await server_1.prisma.table.findMany({
            include: {
                menu: true
            }
        });
        // Add formatted data for frontend
        const tablesWithFormatted = tables.map((table) => ({
            ...table,
            menuName: table.menu?.name || 'No Menu'
        }));
        res.status(200).json(tablesWithFormatted);
    }
    catch (error) {
        console.error('Error fetching tables:', error);
        res.status(500).json({ message: 'Server error' });
    }
};
exports.getAllTables = getAllTables;
// Get table by ID
const getTableById = async (req, res) => {
    try {
        const id = req.params.id;
        if (!id) {
            return res.status(400).json({ message: 'Invalid table ID' });
        }
        const table = await server_1.prisma.table.findUnique({
            where: { id: parseInt(id) },
            include: {
                menu: true
            }
        });
        if (!table) {
            return res.status(404).json({ message: 'Table not found' });
        }
        res.status(200).json(table);
    }
    catch (error) {
        console.error('Error fetching table:', error);
        res.status(500).json({ message: 'Server error' });
    }
};
exports.getTableById = getTableById;
// Create a new table
const createTable = async (req, res) => {
    try {
        const { tableNumber, location, menuId } = req.body;
        if (!tableNumber) {
            return res.status(400).json({ message: 'Table number is required' });
        }
        if (!menuId) {
            return res.status(400).json({ message: 'Menu ID is required' });
        }
        // Check if table number already exists
        const existingTable = await server_1.prisma.table.findUnique({
            where: { tableNumber: parseInt(tableNumber) }
        });
        if (existingTable) {
            return res.status(400).json({ message: 'Table number already exists' });
        }
        // Check if menu exists
        const menu = await server_1.prisma.menu.findUnique({
            where: { id: parseInt(menuId) }
        });
        if (!menu) {
            return res.status(404).json({ message: 'Menu not found' });
        }
        // Generate QR code URL (Base URL of your frontend + table ID)
        // In a production app, this would be your actual frontend URL
        const baseUrl = process.env.FRONTEND_URL || 'https://a-to-z-lifestyle-frontend.onrender.com';
        const qrCodeData = `${baseUrl}/table/${tableNumber}`;
        const qrCodeUrl = await qrcode_1.default.toDataURL(qrCodeData);
        const table = await server_1.prisma.table.create({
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
    }
    catch (error) {
        console.error('Error creating table:', error);
        res.status(500).json({ message: 'Server error' });
    }
};
exports.createTable = createTable;
// Update a table
const updateTable = async (req, res) => {
    try {
        const id = req.params.id;
        const { tableNumber, location, menuId } = req.body;
        if (!id) {
            return res.status(400).json({ message: 'Invalid table ID' });
        }
        // Check if table exists
        const existingTable = await server_1.prisma.table.findUnique({
            where: { id: parseInt(id) }
        });
        if (!existingTable) {
            return res.status(404).json({ message: 'Table not found' });
        }
        // If tableNumber is being changed, check if it conflicts with existing tables
        if (tableNumber && parseInt(tableNumber) !== existingTable.tableNumber) {
            const tableWithSameNumber = await server_1.prisma.table.findUnique({
                where: { tableNumber: parseInt(tableNumber) }
            });
            if (tableWithSameNumber) {
                return res.status(400).json({ message: 'Table number already exists' });
            }
        }
        // If menuId is provided, check if menu exists
        if (menuId) {
            const menu = await server_1.prisma.menu.findUnique({
                where: { id: parseInt(menuId) }
            });
            if (!menu) {
                return res.status(404).json({ message: 'Menu not found' });
            }
        }
        // Prepare update data
        const updateData = {};
        if (tableNumber) {
            updateData.tableNumber = parseInt(tableNumber);
            // Regenerate QR code if table number changes
            const baseUrl = process.env.FRONTEND_URL || 'https://a-to-z-lifestyle-frontend.onrender.com';
            const qrCodeData = `${baseUrl}/table/${tableNumber}`;
            updateData.qrCodeUrl = await qrcode_1.default.toDataURL(qrCodeData);
        }
        if (location !== undefined) {
            updateData.location = location;
        }
        if (menuId) {
            updateData.menu = {
                connect: { id: parseInt(menuId) }
            };
        }
        const updatedTable = await server_1.prisma.table.update({
            where: { id: parseInt(id) },
            data: updateData,
            include: {
                menu: true
            }
        });
        res.status(200).json(updatedTable);
    }
    catch (error) {
        console.error('Error updating table:', error);
        if (error.code === 'P2025') {
            return res.status(404).json({ message: 'Table not found' });
        }
        res.status(500).json({ message: 'Server error' });
    }
};
exports.updateTable = updateTable;
// Delete a table
const deleteTable = async (req, res) => {
    try {
        const id = req.params.id;
        if (!id) {
            return res.status(400).json({ message: 'Invalid table ID' });
        }
        // Check if table exists and has active orders
        const table = await server_1.prisma.table.findUnique({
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
        await server_1.prisma.table.delete({
            where: { id: parseInt(id) }
        });
        res.status(200).json({ message: 'Table deleted successfully' });
    }
    catch (error) {
        console.error('Error deleting table:', error);
        res.status(500).json({ message: 'Server error' });
    }
};
exports.deleteTable = deleteTable;
// Get tables by menu ID
const getTablesByMenuId = async (req, res) => {
    try {
        const menuId = req.params.menuId;
        if (!menuId) {
            return res.status(400).json({ message: 'Invalid menu ID' });
        }
        const tables = await server_1.prisma.table.findMany({
            where: {
                menuId: parseInt(menuId)
            },
            include: {
                menu: true
            }
        });
        res.status(200).json(tables);
    }
    catch (error) {
        console.error('Error fetching tables by menu ID:', error);
        res.status(500).json({ message: 'Server error' });
    }
};
exports.getTablesByMenuId = getTablesByMenuId;
// Update QR codes for all tables
const updateAllQRCodes = async (req, res) => {
    try {
        // Get all tables
        const tables = await server_1.prisma.table.findMany();
        const baseUrl = process.env.FRONTEND_URL || 'https://a-to-z-lifestyle-frontend.onrender.com';
        // Update QR code for each table
        const updates = tables.map(async (table) => {
            const qrCodeData = `${baseUrl}/table/${table.tableNumber}`;
            const qrCodeUrl = await qrcode_1.default.toDataURL(qrCodeData);
            return server_1.prisma.table.update({
                where: { id: Number(table.id) },
                data: { qrCodeUrl }
            });
        });
        // Wait for all updates to complete
        await Promise.all(updates);
        res.status(200).json({
            message: `Successfully updated QR codes for ${tables.length} tables with base URL: ${baseUrl}`
        });
    }
    catch (error) {
        console.error('Error updating QR codes:', error);
        res.status(500).json({ message: 'Server error' });
    }
};
exports.updateAllQRCodes = updateAllQRCodes;
