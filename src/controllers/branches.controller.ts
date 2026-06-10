import { Request, Response } from 'express';
import prisma from '../prismaClient';

export async function listBranches(_req: Request, res: Response): Promise<void> {
  const branches = await prisma.branch.findMany();
  res.json(branches);
}

export async function createBranch(req: Request, res: Response): Promise<void> {
  const { name, city, address, phone } = req.body;
  if (!name || !city || !address || !phone) {
    res.status(400).json({ message: 'name, city, address and phone are required' });
    return;
  }
  const branch = await prisma.branch.create({ data: { name, city, address, phone } });
  res.status(201).json(branch);
}

export async function updateBranch(req: Request, res: Response): Promise<void> {
  const branch = await prisma.branch.update({
    where: { id: Number(req.params.id) },
    data: req.body,
  });
  res.json(branch);
}

export async function deactivateBranch(req: Request, res: Response): Promise<void> {
  const branch = await prisma.branch.update({
    where: { id: Number(req.params.id) },
    data: { isActive: false },
  });
  res.json(branch);
}

export async function permanentDeleteBranch(req: Request, res: Response): Promise<void> {
  const id = Number(req.params.id);
  const branch = await prisma.branch.findUnique({ where: { id } });
  if (!branch) { res.status(404).json({ message: 'Branch not found' }); return; }
  if (branch.isActive) { res.status(400).json({ message: 'Cannot delete an active branch. Deactivate it first.' }); return; }

  // Cascade-clean all linked records before deleting the branch
  const branchOrders = await prisma.order.findMany({ where: { branchId: id }, select: { id: true } });
  const orderIds = branchOrders.map((o) => o.id);

  await prisma.orderItem.deleteMany({ where: { orderId: { in: orderIds } } });
  await prisma.order.deleteMany({ where: { branchId: id } });
  await prisma.inventory.deleteMany({ where: { branchId: id } });
  await prisma.reservation.deleteMany({ where: { branchId: id } });
  await prisma.user.updateMany({ where: { branchId: id }, data: { branchId: null } });
  await prisma.branch.delete({ where: { id } });

  res.json({ message: 'Branch permanently deleted' });
}
