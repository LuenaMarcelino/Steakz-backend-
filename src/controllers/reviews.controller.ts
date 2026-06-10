import { Request, Response } from 'express';
import prisma from '../prismaClient';
import { AuthRequest } from '../middleware/auth';

export async function getReviews(_req: Request, res: Response): Promise<void> {
  const reviews = await prisma.review.findMany({
    include: { customer: { select: { id: true, name: true } } },
    orderBy: { createdAt: 'desc' },
  });
  res.json(reviews);
}

export async function createReview(req: AuthRequest, res: Response): Promise<void> {
  const { rating, comment } = req.body;
  if (!rating || rating < 1 || rating > 5) {
    res.status(400).json({ message: 'rating must be between 1 and 5' });
    return;
  }
  const review = await prisma.review.create({
    data: { customerId: req.user!.userId, rating: Number(rating), comment },
    include: { customer: { select: { id: true, name: true } } },
  });
  res.status(201).json(review);
}

export async function updateReview(req: AuthRequest, res: Response): Promise<void> {
  const id = Number(req.params.id);
  const { rating, comment } = req.body;
  const review = await prisma.review.findUnique({ where: { id } });
  if (!review) { res.status(404).json({ message: 'Not found' }); return; }
  if (review.customerId !== req.user!.userId) { res.status(403).json({ message: 'Forbidden' }); return; }
  if (rating && (rating < 1 || rating > 5)) { res.status(400).json({ message: 'rating must be between 1 and 5' }); return; }
  const updated = await prisma.review.update({
    where: { id },
    data: { ...(rating && { rating: Number(rating) }), ...(comment !== undefined && { comment }) },
    include: { customer: { select: { id: true, name: true } } },
  });
  res.json(updated);
}

export async function deleteReview(req: AuthRequest, res: Response): Promise<void> {
  const id = Number(req.params.id);
  const review = await prisma.review.findUnique({ where: { id } });
  if (!review) { res.status(404).json({ message: 'Not found' }); return; }

  if (req.user!.role !== 'ADMIN' && review.customerId !== req.user!.userId) {
    res.status(403).json({ message: 'Forbidden' }); return;
  }

  await prisma.review.delete({ where: { id } });
  res.status(204).send();
}
