import { Request, Response } from 'express';
import prisma from '../prismaClient';
import { AuthRequest } from '../middleware/auth';

async function buildReport(branchId?: number) {
  const where = branchId ? { branchId } : {};

  const [orders, topItems] = await Promise.all([
    prisma.order.findMany({
      where: { ...where, status: { in: ['DELIVERED', 'PAID'] } },
      include: { items: true },
    }),
    prisma.orderItem.groupBy({
      by: ['menuItemId'],
      where: branchId
        ? { order: { branchId, status: { in: ['DELIVERED', 'PAID'] } } }
        : { order: { status: { in: ['DELIVERED', 'PAID'] } } },
      _sum: { quantity: true },
      orderBy: { _sum: { quantity: 'desc' } },
      take: 5,
    }),
  ]);

  const totalRevenue = orders.reduce((sum, o) => sum + Number(o.totalAmount), 0);
  const totalOrders = orders.length;
  const avgOrderValue = totalOrders > 0 ? totalRevenue / totalOrders : 0;

  const topMenuItems = await Promise.all(
    topItems.map(async (t) => {
      const mi = await prisma.menuItem.findUnique({ where: { id: t.menuItemId }, select: { name: true } });
      return { menuItemId: t.menuItemId, name: mi?.name, totalSold: t._sum.quantity };
    })
  );

  return { totalOrders, totalRevenue: totalRevenue.toFixed(2), avgOrderValue: avgOrderValue.toFixed(2), topSellingItems: topMenuItems };
}

export async function branchReport(req: AuthRequest, res: Response): Promise<void> {
  const branchId = req.user!.branchId;
  if (!branchId) { res.status(403).json({ message: 'No branch assigned' }); return; }
  const report = await buildReport(branchId);
  res.json({ branchId, ...report });
}

export async function allBranchesReport(_req: Request, res: Response): Promise<void> {
  const branches = await prisma.branch.findMany({ where: { isActive: true } });
  const reports = await Promise.all(
    branches.map(async (b) => ({ branch: { id: b.id, name: b.name, city: b.city }, ...(await buildReport(b.id)) }))
  );
  const overall = await buildReport();
  res.json({ overall, byBranch: reports });
}
