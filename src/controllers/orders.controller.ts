import { Request, Response } from 'express';
import prisma from '../prismaClient';
import { AuthRequest } from '../middleware/auth';

export async function placeOrder(req: AuthRequest, res: Response): Promise<void> {
  const { branchId, items } = req.body;
  // items: [{ menuItemId, quantity }]
  if (!branchId || !items?.length) {
    res.status(400).json({ message: 'branchId and items are required' });
    return;
  }

  const menuItems = await prisma.menuItem.findMany({
    where: { id: { in: items.map((i: { menuItemId: number }) => i.menuItemId) } },
  });

  let totalAmount = 0;
  const orderItems = items.map((i: { menuItemId: number; quantity: number }) => {
    const mi = menuItems.find((m) => m.id === i.menuItemId);
    if (!mi) throw new Error(`Menu item ${i.menuItemId} not found`);
    const unitPrice = Number(mi.price);
    totalAmount += unitPrice * i.quantity;
    return { menuItemId: i.menuItemId, quantity: i.quantity, unitPrice };
  });

  const order = await prisma.order.create({
    data: {
      branchId,
      customerId: req.user?.userId ?? null,
      totalAmount,
      items: { create: orderItems },
    },
    include: { items: { include: { menuItem: true } }, branch: true },
  });

  res.status(201).json(order);
}

export async function getMyOrders(req: AuthRequest, res: Response): Promise<void> {
  const orders = await prisma.order.findMany({
    where: { customerId: req.user!.userId },
    include: { items: { include: { menuItem: true } }, branch: true },
    orderBy: { createdAt: 'desc' },
  });
  res.json(orders);
}

export async function getBranchOrders(req: AuthRequest, res: Response): Promise<void> {
  // branchId comes from JWT — never from client input
  const branchId = req.user!.branchId;
  if (!branchId) { res.status(403).json({ message: 'No branch assigned' }); return; }

  const orders = await prisma.order.findMany({
    where: { branchId },
    include: { items: { include: { menuItem: true } }, customer: { select: { id: true, name: true } }, branch: { select: { name: true, address: true, phone: true } } },
    orderBy: { createdAt: 'desc' },
  });
  res.json(orders);
}

export async function getAllOrders(_req: Request, res: Response): Promise<void> {
  const orders = await prisma.order.findMany({
    include: { items: { include: { menuItem: true } }, branch: true, customer: { select: { id: true, name: true } } },
    orderBy: { createdAt: 'desc' },
  });
  res.json(orders);
}

export async function getOrderById(req: AuthRequest, res: Response): Promise<void> {
  const orderId = Number(req.params.id);
  const order = await prisma.order.findUnique({
    where: { id: orderId },
    include: { items: { include: { menuItem: true } }, branch: true, customer: { select: { id: true, name: true } } },
  });
  if (!order) { res.status(404).json({ message: 'Order not found' }); return; }

  const { role, userId, branchId } = req.user!;
  // Customers can only see their own orders
  if (role === 'CUSTOMER' && order.customerId !== userId) {
    res.status(403).json({ message: 'Forbidden' }); return;
  }
  // Branch staff can only see orders from their branch
  if (['CHEF', 'CASHIER_WAITER', 'BRANCH_MANAGER'].includes(role) && order.branchId !== branchId) {
    res.status(403).json({ message: 'Forbidden: not your branch' }); return;
  }

  res.json(order);
}

export async function updateOrderStatus(req: AuthRequest, res: Response): Promise<void> {
  const { status } = req.body;
  const orderId = Number(req.params.id);
  const role = req.user!.role;
  const branchId = req.user!.branchId;

  const order = await prisma.order.findUnique({ where: { id: orderId } });
  if (!order) { res.status(404).json({ message: 'Order not found' }); return; }

  // Branch isolation — staff can only update orders in their own branch
  if (role !== 'HQ_MANAGER' && role !== 'ADMIN' && order.branchId !== branchId) {
    res.status(403).json({ message: 'Forbidden: not your branch' });
    return;
  }

  const validTransitions: Record<string, string[]> = {
    CHEF: ['IN_PREPARATION', 'READY'],
    CASHIER_WAITER: ['DELIVERED', 'PAID'],
  };

  if (role === 'CHEF' || role === 'CASHIER_WAITER') {
    if (!validTransitions[role].includes(status)) {
      res.status(400).json({ message: `${role} cannot set status to ${status}` });
      return;
    }
  }

  const updated = await prisma.order.update({ where: { id: orderId }, data: { status } });
  res.json(updated);
}
