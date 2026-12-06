const prisma = require('../config/db');
const { z } = require('zod');

exports.getLedger = async (req, res, next) => {
  try {
    const { entryType, category, from, to } = req.query;
    const where = {};
    if (entryType) where.entryType = String(entryType);
    if (category) where.category = String(category);
    if (from || to) {
      where.entryDate = {};
      if (from) where.entryDate.gte = new Date(String(from));
      if (to) where.entryDate.lte = new Date(`${String(to)}T23:59:59.999Z`);
    }
    const entries = await prisma.hospitalLedgerEntry.findMany({
      where,
      orderBy: [{ entryDate: 'desc' }, { id: 'desc' }],
      take: 200,
    });
    res.json(entries);
  } catch (err) {
    next(err);
  }
};

const ledgerSchema = z.object({
  entryType: z.enum(['INCOME', 'EXPENSE']),
  category: z.string().min(2),
  amount: z.coerce.number().positive(),
  paymentMode: z.enum(['CASH', 'UPI', 'CARD', 'BANK', 'PMJAY', 'OTHER']).default('CASH'),
  referenceId: z.string().optional().default(''),
  description: z.string().min(2),
  entryDate: z.string().optional(),
});

exports.createLedgerEntry = async (req, res, next) => {
  try {
    const body = ledgerSchema.parse(req.body);
    const created = await prisma.hospitalLedgerEntry.create({
      data: {
        ...body,
        referenceId: body.referenceId || null,
        entryDate: body.entryDate ? new Date(body.entryDate) : new Date(),
      },
    });
    res.status(201).json(created);
  } catch (err) {
    next(err);
  }
};

exports.updateLedgerEntry = async (req, res, next) => {
  try {
    const body = ledgerSchema.partial().parse(req.body);
    const data = { ...body };
    if (body.entryDate) data.entryDate = new Date(body.entryDate);
    const updated = await prisma.hospitalLedgerEntry.update({
      where: { id: Number(req.params.id) },
      data,
    });
    res.json(updated);
  } catch (err) {
    next(err);
  }
};

exports.deleteLedgerEntry = async (req, res, next) => {
  try {
    await prisma.hospitalLedgerEntry.delete({ where: { id: Number(req.params.id) } });
    res.json({ deleted: true });
  } catch (err) {
    next(err);
  }
};

exports.getSummary = async (_req, res, next) => {
  try {
    const [incomeAgg, expenseAgg, pendingBillsAgg, activeStaff, lowStockMeds] = await Promise.all([
      prisma.hospitalLedgerEntry.aggregate({
        where: { entryType: 'INCOME' },
        _sum: { amount: true },
      }),
      prisma.hospitalLedgerEntry.aggregate({
        where: { entryType: 'EXPENSE' },
        _sum: { amount: true },
      }),
      prisma.patientBill.aggregate({
        where: { status: { in: ['PENDING', 'PARTIAL'] } },
        _sum: { dueAmount: true },
        _count: { id: true },
      }),
      prisma.staffMember.aggregate({
        where: { isActive: true },
        _sum: { monthlySalary: true, advanceTaken: true },
        _count: { id: true },
      }),
      prisma.medicine.findMany({ where: { isActive: true } }),
    ]);

    const totalIncome = Number(incomeAgg._sum.amount || 0);
    const totalExpense = Number(expenseAgg._sum.amount || 0);
    const netProfit = totalIncome - totalExpense;
    const pendingRecoveries = Number(pendingBillsAgg._sum.dueAmount || 0);
    const pendingBillsCount = pendingBillsAgg._count.id || 0;
    const monthlySalaryLiability = Number(activeStaff._sum.monthlySalary || 0);
    const staffAdvances = Number(activeStaff._sum.advanceTaken || 0);
    const lowStockCount = lowStockMeds.filter((m) => m.stockQty <= m.minStockQty).length;

    res.json({
      totalIncome,
      totalExpense,
      netProfit,
      pendingRecoveries,
      pendingBillsCount,
      monthlySalaryLiability,
      staffAdvances,
      activeStaffCount: activeStaff._count.id || 0,
      lowStockCount,
    });
  } catch (err) {
    next(err);
  }
};
