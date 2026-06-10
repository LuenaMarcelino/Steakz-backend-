import { Request, Response } from 'express';
import prisma from '../prismaClient';

export async function getMenu(_req: Request, res: Response): Promise<void> {
  const items = await prisma.menuItem.findMany({ where: { isAvailable: true } });
  res.json(items);
}

export async function getAllMenuItems(_req: Request, res: Response): Promise<void> {
  const items = await prisma.menuItem.findMany();
  res.json(items);
}

export async function getMenuItem(req: Request, res: Response): Promise<void> {
  const item = await prisma.menuItem.findUnique({ where: { id: Number(req.params.id) } });
  if (!item) { res.status(404).json({ message: 'Not found' }); return; }
  res.json(item);
}

export async function createMenuItem(req: Request, res: Response): Promise<void> {
  const { name, description, price, category } = req.body;
  if (!name || !price || !category) {
    res.status(400).json({ message: 'name, price and category are required' });
    return;
  }
  const item = await prisma.menuItem.create({ data: { name, description, price, category } });
  res.status(201).json(item);
}

export async function updateMenuItem(req: Request, res: Response): Promise<void> {
  const item = await prisma.menuItem.update({
    where: { id: Number(req.params.id) },
    data: req.body,
  });
  res.json(item);
}

export async function deleteMenuItem(req: Request, res: Response): Promise<void> {
  const id = Number(req.params.id);
  // Remove linked order items first to avoid FK constraint errors
  await prisma.orderItem.deleteMany({ where: { menuItemId: id } });
  await prisma.menuItem.delete({ where: { id } });
  res.status(204).send();
}
