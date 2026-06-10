import { Request, Response } from 'express';
import prisma from '../prismaClient';
import { AuthRequest } from '../middleware/auth';

export async function makeReservation(req: AuthRequest, res: Response): Promise<void> {
  const { branchId, date, time, partySize, notes } = req.body;
  if (!branchId || !date || !time || !partySize) {
    res.status(400).json({ message: 'branchId, date, time and partySize are required' });
    return;
  }
  const reservation = await prisma.reservation.create({
    data: { branchId, customerId: req.user!.userId, date: new Date(date), time, partySize, notes },
  });
  res.status(201).json(reservation);
}

export async function getMyReservations(req: AuthRequest, res: Response): Promise<void> {
  const reservations = await prisma.reservation.findMany({
    where: { customerId: req.user!.userId },
    include: { branch: { select: { id: true, name: true, city: true } } },
    orderBy: { date: 'desc' },
  });
  res.json(reservations);
}

export async function getBranchReservations(req: AuthRequest, res: Response): Promise<void> {
  const branchId = req.user!.branchId;
  if (!branchId) { res.status(403).json({ message: 'No branch assigned' }); return; }
  const reservations = await prisma.reservation.findMany({
    where: { branchId },
    include: { customer: { select: { id: true, name: true, email: true } } },
    orderBy: { date: 'asc' },
  });
  res.json(reservations);
}

export async function getReservationById(req: AuthRequest, res: Response): Promise<void> {
  const id = Number(req.params.id);
  const reservation = await prisma.reservation.findUnique({
    where: { id },
    include: {
      branch: { select: { id: true, name: true, city: true } },
      customer: { select: { id: true, name: true, email: true } },
    },
  });
  if (!reservation) { res.status(404).json({ message: 'Not found' }); return; }

  const { role, userId, branchId } = req.user!;
  if (role === 'CUSTOMER' && reservation.customerId !== userId) {
    res.status(403).json({ message: 'Forbidden' }); return;
  }
  if (role === 'BRANCH_MANAGER' && reservation.branchId !== branchId) {
    res.status(403).json({ message: 'Forbidden: not your branch' }); return;
  }

  res.json(reservation);
}

export async function updateReservation(req: AuthRequest, res: Response): Promise<void> {
  const id = Number(req.params.id);
  const reservation = await prisma.reservation.findUnique({ where: { id } });
  if (!reservation) { res.status(404).json({ message: 'Not found' }); return; }

  const { role, branchId } = req.user!;
  if (role === 'BRANCH_MANAGER' && reservation.branchId !== branchId) {
    res.status(403).json({ message: 'Forbidden: not your branch' }); return;
  }

  const { status, notes, partySize } = req.body;
  const updated = await prisma.reservation.update({
    where: { id },
    data: { ...(status && { status }), ...(notes !== undefined && { notes }), ...(partySize && { partySize }) },
  });
  res.json(updated);
}

export async function getAllReservations(_req: Request, res: Response): Promise<void> {
  const reservations = await prisma.reservation.findMany({
    include: {
      branch: { select: { id: true, name: true, city: true } },
      customer: { select: { id: true, name: true, email: true } },
    },
    orderBy: { date: 'asc' },
  });
  res.json(reservations);
}
