import { Request, Response } from 'express';
import { prisma } from '../../server';
import type { Order } from '.prisma/client';
import { io } from '../../server';

// Get all orders
export const getAllOrders = async (req: Request, res: Response) => {
  try {
    const orders = await prisma.order.findMany({
      include: {
        table: true,
        orderItems: {
          include: {
            item: true
          }
        }
      },
      orderBy: {
        createdAt: 'desc'
      }
    });

    return res.status(200).json(orders);
  } catch (error) {
    console.error('Error getting orders:', error);
    return res.status(500).json({ error: 'Failed to get orders' });
  }
};

// Get orders by status
export const getOrdersByStatus = async (req: Request, res: Response) => {
  try {
    const { status } = req.params;
    
    // Validate status
    const validStatuses = ['PENDING', 'PREPARING', 'READY', 'DELIVERED', 'COMPLETED', 'CANCELLED'];
    if (!validStatuses.includes(status)) {
      return res.status(400).json({ error: 'Invalid status' });
    }
    
    const orders = await prisma.order.findMany({
      where: { 
        status: status
      },
      include: {
        table: true,
        orderItems: {
          include: {
            item: true
          }
        }
      },
      orderBy: {
        createdAt: 'desc'
      }
    });

    return res.status(200).json(orders);
  } catch (error) {
    console.error('Error getting orders by status:', error);
    return res.status(500).json({ error: 'Failed to get orders' });
  }
};

// Get order by ID
export const getOrderById = async (req: Request, res: Response) => {
  try {
    const { orderId } = req.params;
    
    if (isNaN(parseInt(orderId))) {
      return res.status(400).json({ error: 'Invalid order ID' });
    }
    
    const order = await prisma.order.findUnique({
      where: { 
        id: parseInt(orderId) 
      },
      include: {
        table: true,
        orderItems: {
          include: {
            item: true
          }
        }
      }
    });
    
    if (!order) {
      return res.status(404).json({ error: 'Order not found' });
    }

    return res.status(200).json(order);
  } catch (error) {
    console.error('Error getting order:', error);
    return res.status(500).json({ error: 'Failed to get order' });
  }
};

// Update order status
export const updateOrderStatus = async (req: Request, res: Response) => {
  try {
    const { orderId } = req.params;
    const { status } = req.body;
    
    if (isNaN(parseInt(orderId))) {
      return res.status(400).json({ error: 'Invalid order ID' });
    }
    
    // Validate status
    const validStatuses = ['PENDING', 'PREPARING', 'READY', 'DELIVERED', 'COMPLETED', 'CANCELLED'];
    if (!status || !validStatuses.includes(status)) {
      return res.status(400).json({ error: 'Invalid status' });
    }
    
    // Check if order exists
    const existingOrder = await prisma.order.findUnique({
      where: { id: parseInt(orderId) }
    });
    
    if (!existingOrder) {
      return res.status(404).json({ error: 'Order not found' });
    }
    
    // Update order status
    const updatedOrder = await prisma.order.update({
      where: { id: parseInt(orderId) },
      data: { 
        status: status
      },
      include: {
        table: true,
        orderItems: {
          include: {
            item: true
          }
        }
      }
    });

    console.log("Updated order", updatedOrder);

    // Emit standard status change event for all statuses
    io.emit('order:status-change', updatedOrder);
    
    // For PREPARING status, also emit a specific event for chef's dashboard
    if (updatedOrder.status === 'PREPARING') {
      io.emit('order:status-preparing', updatedOrder);
    }

    return res.status(200).json(updatedOrder);
  } catch (error) {
    console.error('Error updating order status:', error);
    return res.status(500).json({ error: 'Failed to update order status' });
  }
};

// Get orders for waiter dashboard (recent and active orders)
export const getWaiterDashboardOrders = async (req: Request, res: Response) => {
  try {
    // Get active orders (PENDING, PREPARING, READY)
    const activeOrders = await prisma.order.findMany({
      where: {
        status: {
          in: ['PENDING', 'PREPARING', 'READY']
        }
      },
      include: {
        table: true,
        orderItems: {
          include: {
            item: true
          }
        }
      },
      orderBy: {
        createdAt: 'desc'
      },
      take: 10
    });
    
    // Get recent completed or delivered orders
    const completedOrders = await prisma.order.findMany({
      where: {
        status: {
          in: ['DELIVERED', 'COMPLETED']
        }
      },
      include: {
        table: true,
        orderItems: {
          include: {
            item: true
          }
        }
      },
      orderBy: {
        createdAt: 'desc'
      },
      take: 5
    });
    
    return res.status(200).json({
      activeOrders,
      completedOrders
    });
  } catch (error) {
    console.error('Error getting waiter dashboard orders:', error);
    return res.status(500).json({ error: 'Failed to get waiter dashboard orders' });
  }
};

// Get delivered orders for POS
export const getDeliveredOrders = async (req: Request, res: Response) => {
  try {
    const deliveredOrders = await prisma.order.findMany({
      where: { 
        status: 'DELIVERED'
      },
      include: {
        table: true,
        orderItems: {
          include: {
            item: true
          }
        },
        user: {
          select: {
            id: true,
            name: true,
            email: true
          }
        }
      },
      orderBy: {
        orderTime: 'asc'
      }
    });
    
    return res.status(200).json(deliveredOrders);
  } catch (error) {
    console.error("Error fetching delivered orders:", error);
    return res.status(500).json({ error: "Failed to fetch delivered orders" });
  }
};

// Complete order after payment
export const completeOrder = async (req: Request, res: Response) => {
  try {
    const { 
      orderId, 
      paymentMethod, 
      amountPaid, 
      notes,
      taxPercentage,
      taxAmount,
      subtotal
    } = req.body;
    
    const order = await prisma.order.findUnique({
      where: { id: Number(orderId) },
      include: {
        orderItems: true
      }
    });
    
    if (!order) {
      return res.status(404).json({ error: "Order not found" });
    }
    
    if (order.status !== 'DELIVERED') {
      return res.status(400).json({ error: "Only delivered orders can be completed" });
    }
    
    // Update order status to COMPLETED
    const updatedOrder = await prisma.order.update({
      where: { id: Number(orderId) },
      data: { 
        status: 'COMPLETED',
        // Store payment details in metadata
        paymentDetails: {
          paymentMethod,
          amountPaid: Number(amountPaid),
          taxPercentage: taxPercentage ? Number(taxPercentage) : undefined,
          taxAmount: taxAmount ? Number(taxAmount) : undefined,
          subtotal: subtotal ? Number(subtotal) : undefined,
          notes
        },
        updatedAt: new Date()
      },
      include: {
        orderItems: {
          include: {
            item: true
          }
        },
        table: true
      }
    });
    
    // Emit socket event for completed order
    io.emit('order:status-change', updatedOrder);
    
    return res.status(200).json({ 
      message: "Order completed and receipt generated",
      order: updatedOrder
    });
  } catch (error) {
    console.error("Error completing order:", error);
    return res.status(500).json({ error: "Failed to complete order" });
  }
}; 