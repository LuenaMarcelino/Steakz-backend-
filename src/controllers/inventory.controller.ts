import { Request, Response } from 'express';
import prisma from '../prismaClient';
import { AuthRequest } from '../middleware/auth';

export async function getBranchInventory(req: AuthRequest, res: Response): Promise<void> {
  const branchId = req.user!.branchId;
  if (!branchId) { res.status(403).json({ message: 'No branch assigned' }); return; }
  const items = await prisma.inventory.findMany({ where: { branchId } });
  res.json(items);
}

export async function getAllInventory(_req: Request, res: Response): Promise<void> {
  const items = await prisma.inventory.findMany({ include: { branch: { select: { id: true, name: true, city: true } } } });
  res.json(items);
}

export async function createInventoryItem(req: AuthRequest, res: Response): Promise<void> {
  const { itemName, category, quantity, unit, lowStockThreshold, branchId: bodyBranchId } = req.body;
  // Admin can pass branchId; Branch Manager uses their own
  const branchId = req.user!.role === 'ADMIN' ? bodyBranchId : req.user!.branchId;
  if (!branchId) { res.status(400).json({ message: 'branchId required' }); return; }

  const item = await prisma.inventory.create({
    data: { branchId, itemName, category, quantity, unit, lowStockThreshold },
  });
  res.status(201).json(item);
}

export async function updateInventoryItem(req: AuthRequest, res: Response): Promise<void> {
  const id = Number(req.params.id);
  const existing = await prisma.inventory.findUnique({ where: { id } });
  if (!existing) { res.status(404).json({ message: 'Not found' }); return; }

  if (req.user!.role === 'BRANCH_MANAGER' && existing.branchId !== req.user!.branchId) {
    res.status(403).json({ message: 'Forbidden: not your branch' });
    return;
  }

  const item = await prisma.inventory.update({ where: { id }, data: req.body });
  res.json(item);
}

export async function getLowStockItems(req: AuthRequest, res: Response): Promise<void> {
  const role = req.user!.role;
  const branchId = req.user!.branchId;

  const where = role === 'BRANCH_MANAGER'
    ? { branchId: branchId! }
    : {};

  const items = await prisma.inventory.findMany({
    where,
    include: { branch: { select: { id: true, name: true, city: true } } },
  });

  const lowStock = items.filter(i => i.quantity <= i.lowStockThreshold);
  res.json(lowStock);
}

export async function deleteInventoryItem(req: Request, res: Response): Promise<void> {
  await prisma.inventory.delete({ where: { id: Number(req.params.id) } });
  res.status(204).send();
}
