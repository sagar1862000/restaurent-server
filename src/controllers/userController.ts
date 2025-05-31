import { Request, Response } from 'express';
import { prisma } from '../../server';
import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import { Role } from '../../types/enums/index';

const JWT_SECRET = process.env.JWT_SECRET || 'default_secret_change_in_production';

export const signup = async (req: Request, res: Response) => {
  try {
    const { name, email, password } = req.body;

    // Validate input
    if (!name || !email || !password) {
      return res.status(400).json({ message: 'Name, email, and password are required' });
    }

    // Check if user exists
    const existingUser = await prisma.user.findUnique({
      where: { email }
    });

    if (existingUser) {
      return res.status(400).json({ message: 'User with this email already exists' });
    }

    // Hash password
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    // Create user
    const user = await prisma.user.create({
      data: {
        name,
        email,
        password: hashedPassword
      }
    });

    // Generate token
    const token = jwt.sign(
      { userId: user.id, email: user.email, role: user.role },
      JWT_SECRET,
      { expiresIn: '24h' }
    );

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
  } catch (error) {
    console.error('Signup error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

export const login = async (req: Request, res: Response) => {
  try {
    const { email, password } = req.body;

    // Validate input
    if (!email || !password) {
      return res.status(400).json({ message: 'Email and password are required' });
    }

    // Find user
    const user = await prisma.user.findUnique({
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
    const isPasswordValid = await bcrypt.compare(password, user.password);
    if (!isPasswordValid) {
      return res.status(401).json({ message: 'Invalid credentials' });
    }

    // Generate token
    const token = jwt.sign(
      { userId: user.id, email: user.email, role: user.role },
      JWT_SECRET,
      { expiresIn: '24h' }
    );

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
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

// Get current user information
export const getMe = async (req: Request, res: Response) => {
  try {
    if (!req.user) {
      return res.status(401).json({ message: 'Not authenticated' });
    }

    const userId = parseInt(req.user.userId);

    if (isNaN(userId)) {
      return res.status(400).json({ message: 'Invalid user ID format' });
    }

    const user = await prisma.user.findUnique({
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
  } catch (error) {
    console.error('Get user error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

// Update user role (Admin only)
export const updateUserRole = async (req: Request, res: Response) => {
  try {
    // Check if requester is admin
    if (!req.user || parseInt(req.user.role) !== Role.ADMIN) {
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
    let roleValue: number;

    switch (role) {
      case 'admin':
        roleValue = Role.ADMIN;
        break;
      case 'chef':
        roleValue = Role.CHEF;
        break;
      case 'waiter':
        roleValue = Role.WAITER;
        break;
      case 'pos-admin':
        roleValue = Role.POS_ADMIN;
        break;
      case 'customer':
        roleValue = Role.CUSTOMER;
        break;
      default:
        return res.status(400).json({
          message: `Invalid role. Role must be one of: admin, chef, waiter, pos_admin, customer`
        });
    }

    // Find user
    const user = await prisma.user.findUnique({
      where: { id: parsedUserId }
    });

    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    // Update role with integer value
    const updatedUser = await prisma.user.update({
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
  } catch (error) {
    console.error('Update user role error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

// Helper function to convert role number to readable name
const getRoleName = (roleNumber: number | null): string => {
  if (roleNumber === null) {
    return 'unknown';
  }
  switch (roleNumber) {
    case Role.ADMIN:
      return 'admin';
    case Role.CHEF:
      return 'chef';
    case Role.WAITER:
      return 'waiter';
    case Role.POS_ADMIN:
      return 'pos_admin';
    case Role.CUSTOMER:
      return 'customer';
    default:
      return 'unknown';
  }
};

// Get all users (Admin only)
export const getAllUsers = async (req: Request, res: Response) => {
  try {
    console.log(req.user);
    // Check if requester is admin
    if (!req.user || parseInt(req.user.role) !== Role.ADMIN) {
      return res.status(403).json({ message: 'Access denied. Admin privileges required.' });
    }

    const users = await prisma.user.findMany({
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
    const usersWithRoleNames = users.map((user: any) => ({
      ...user,
      roleName: getRoleName(user.role)
    }));

    res.status(200).json(usersWithRoleNames);
  } catch (error) {
    console.error('Get all users error:', error);
    res.status(500).json({ message: 'Server error' });
  }
}; 