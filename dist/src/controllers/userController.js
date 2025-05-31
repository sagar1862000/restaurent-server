"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.getAllUsers = exports.updateUserRole = exports.getMe = exports.login = exports.signup = void 0;
const server_1 = require("../../server");
const bcrypt_1 = __importDefault(require("bcrypt"));
const jsonwebtoken_1 = __importDefault(require("jsonwebtoken"));
const index_1 = require("../../types/enums/index");
const JWT_SECRET = process.env.JWT_SECRET || 'default_secret_change_in_production';
const signup = async (req, res) => {
    try {
        const { name, email, password } = req.body;
        // Validate input
        if (!name || !email || !password) {
            return res.status(400).json({ message: 'Name, email, and password are required' });
        }
        // Check if user exists
        const existingUser = await server_1.prisma.user.findUnique({
            where: { email }
        });
        if (existingUser) {
            return res.status(400).json({ message: 'User with this email already exists' });
        }
        // Hash password
        const salt = await bcrypt_1.default.genSalt(10);
        const hashedPassword = await bcrypt_1.default.hash(password, salt);
        // Create user
        const user = await server_1.prisma.user.create({
            data: {
                name,
                email,
                password: hashedPassword
            }
        });
        // Generate token
        const token = jsonwebtoken_1.default.sign({ userId: user.id, email: user.email, role: user.role }, JWT_SECRET, { expiresIn: '24h' });
        res.status(201).json({
            message: 'User created successfully',
            token,
            user: {
                id: user.id,
                name: user.name,
                email: user.email,
                role: user.role
            }
        });
    }
    catch (error) {
        console.error('Signup error:', error);
        res.status(500).json({ message: 'Server error' });
    }
};
exports.signup = signup;
const login = async (req, res) => {
    try {
        const { email, password } = req.body;
        // Validate input
        if (!email || !password) {
            return res.status(400).json({ message: 'Email and password are required' });
        }
        // Find user
        const user = await server_1.prisma.user.findUnique({
            where: { email }
        });
        console.log("user", user);
        if (!user) {
            return res.status(404).json({ message: 'User not found' });
        }
        if (user.role === null) {
            console.log("user has not been assigned a role");
            return res.status(401).json({ message: 'User has not been assigned a role' });
        }
        // Verify password
        const isPasswordValid = await bcrypt_1.default.compare(password, user.password);
        if (!isPasswordValid) {
            return res.status(401).json({ message: 'Invalid credentials' });
        }
        // Generate token
        const token = jsonwebtoken_1.default.sign({ userId: user.id, email: user.email, role: user.role }, JWT_SECRET, { expiresIn: '24h' });
        res.status(200).json({
            message: 'Login successful',
            token,
            user: {
                id: user.id,
                name: user.name,
                email: user.email,
                role: user.role
            }
        });
    }
    catch (error) {
        console.error('Login error:', error);
        res.status(500).json({ message: 'Server error' });
    }
};
exports.login = login;
// Get current user information
const getMe = async (req, res) => {
    try {
        if (!req.user) {
            return res.status(401).json({ message: 'Not authenticated' });
        }
        const userId = parseInt(req.user.userId);
        if (isNaN(userId)) {
            return res.status(400).json({ message: 'Invalid user ID format' });
        }
        const user = await server_1.prisma.user.findUnique({
            where: { id: userId },
            select: {
                id: true,
                name: true,
                email: true,
                role: true,
                createdAt: true,
                updatedAt: true
            }
        });
        if (!user) {
            return res.status(404).json({ message: 'User not found' });
        }
        // Add human-readable role name
        const roleName = getRoleName(user.role);
        res.status(200).json({
            ...user,
            roleName
        });
    }
    catch (error) {
        console.error('Get user error:', error);
        res.status(500).json({ message: 'Server error' });
    }
};
exports.getMe = getMe;
// Update user role (Admin only)
const updateUserRole = async (req, res) => {
    try {
        // Check if requester is admin
        if (!req.user || parseInt(req.user.role) !== index_1.Role.ADMIN) {
            return res.status(403).json({ message: 'Access denied. Admin privileges required.' });
        }
        const { userId, role } = req.body;
        if (!userId || role === undefined) {
            return res.status(400).json({ message: 'User ID and role are required' });
        }
        // Parse userId to ensure it's a number
        const parsedUserId = parseInt(userId);
        if (isNaN(parsedUserId)) {
            return res.status(400).json({ message: 'Invalid user ID format' });
        }
        // Validate role - Convert string role to enum value
        let roleValue;
        switch (role) {
            case 'admin':
                roleValue = index_1.Role.ADMIN;
                break;
            case 'chef':
                roleValue = index_1.Role.CHEF;
                break;
            case 'waiter':
                roleValue = index_1.Role.WAITER;
                break;
            case 'pos-admin':
                roleValue = index_1.Role.POS_ADMIN;
                break;
            case 'customer':
                roleValue = index_1.Role.CUSTOMER;
                break;
            default:
                return res.status(400).json({
                    message: `Invalid role. Role must be one of: admin, chef, waiter, pos_admin, customer`
                });
        }
        // Find user
        const user = await server_1.prisma.user.findUnique({
            where: { id: parsedUserId }
        });
        if (!user) {
            return res.status(404).json({ message: 'User not found' });
        }
        // Update role with integer value
        const updatedUser = await server_1.prisma.user.update({
            where: { id: parsedUserId },
            data: { role: roleValue },
            select: {
                id: true,
                name: true,
                email: true,
                role: true,
                createdAt: true,
                updatedAt: true
            }
        });
        // Return readable role name for response
        const roleName = getRoleName(updatedUser.role);
        res.status(200).json({
            message: `User role updated to ${roleName} successfully`,
            user: {
                ...updatedUser,
                roleName
            }
        });
    }
    catch (error) {
        console.error('Update user role error:', error);
        res.status(500).json({ message: 'Server error' });
    }
};
exports.updateUserRole = updateUserRole;
// Helper function to convert role number to readable name
const getRoleName = (roleNumber) => {
    if (roleNumber === null) {
        return 'unknown';
    }
    switch (roleNumber) {
        case index_1.Role.ADMIN:
            return 'admin';
        case index_1.Role.CHEF:
            return 'chef';
        case index_1.Role.WAITER:
            return 'waiter';
        case index_1.Role.POS_ADMIN:
            return 'pos_admin';
        case index_1.Role.CUSTOMER:
            return 'customer';
        default:
            return 'unknown';
    }
};
// Get all users (Admin only)
const getAllUsers = async (req, res) => {
    try {
        console.log(req.user);
        // Check if requester is admin
        if (!req.user || parseInt(req.user.role) !== index_1.Role.ADMIN) {
            return res.status(403).json({ message: 'Access denied. Admin privileges required.' });
        }
        const users = await server_1.prisma.user.findMany({
            select: {
                id: true,
                name: true,
                email: true,
                role: true,
                createdAt: true,
                updatedAt: true
            },
            orderBy: {
                name: 'asc'
            }
        });
        // Add human-readable role names to each user
        const usersWithRoleNames = users.map((user) => ({
            ...user,
            roleName: getRoleName(user.role)
        }));
        res.status(200).json(usersWithRoleNames);
    }
    catch (error) {
        console.error('Get all users error:', error);
        res.status(500).json({ message: 'Server error' });
    }
};
exports.getAllUsers = getAllUsers;
