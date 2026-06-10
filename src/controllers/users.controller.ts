import { Request, Response } from 'express';
import bcrypt from 'bcryptjs';
import prisma from '../prismaClient';

export async function listUsers(_req: Request, res: Response): Promise<void> {
  const users = await prisma.user.findMany({
    select: { id: true, name: true, email: true, role: true, branchId: true, createdAt: true, branch: { select: { name: true, city: true } } },
  });
  res.json(users);
}

export async function createUser(req: Request, res: Response): Promise<void> {
  const { name, email, password, role, branchId } = req.body;
  if (!name || !email || !password || !role) {
    res.status(400).json({ message: 'name, email, password and role are required' });
    return;
  }
  const existing = await prisma.user.findUnique({ where: { email } });
  if (existing) { res.status(409).json({ message: 'Email already registered' }); return; }

  const passwordHash = await bcrypt.hash(password, 10);
  const user = await prisma.user.create({
    data: { name, email, passwordHash, role, branchId: branchId ?? null },
    select: { id: true, name: true, email: true, role: true, branchId: true, createdAt: true },
  });
  res.status(201).json(user);
}

export async function updateUser(req: Request, res: Response): Promise<void> {
  const { name, email, role, branchId, password } = req.body;
  const data: Record<string, unknown> = {};
  if (name) data.name = name;
  if (email) data.email = email;
  if (role) data.role = role;
  if (branchId !== undefined) data.branchId = branchId;
  if (password) data.passwordHash = await bcrypt.hash(password, 10);

  const user = await prisma.user.update({
    where: { id: Number(req.params.id) },
    data,
    select: { id: true, name: true, email: true, role: true, branchId: true },
  });
  res.json(user);
}

export async function deleteUser(req: Request, res: Response): Promise<void> {
  await prisma.user.delete({ where: { id: Number(req.params.id) } });
  res.status(204).send();
}
