const prisma = require('../config/db');
const cache = require('../config/cache');
const { z } = require('zod');

const medicineSchema = z.object({
  name: z.string().min(2),
  genericName: z.string().optional().default(''),
  batchNo: z.string().min(1),
  expiryDate: z.string().min(4),
  manufacturer: z.string().optional().default(''),
  stockQty: z.coerce.number().int().min(0),
  minStockQty: z.coerce.number().int().min(0).default(20),
  purchasePrice: z.coerce.number().min(0),
  salePrice: z.coerce.number().min(0),
  gstPct: z.coerce.number().min(0).max(28).default(12),
});

exports.getMedicines = async (_req, res, next) => {
  try {
    const medicines = await prisma.medicine.findMany({
      where: { isActive: true },
      orderBy: { name: 'asc' },
    });
    res.json(medicines);
  } catch (err) {
    next(err);
  }
};

exports.createMedicine = async (req, res, next) => {
  try {
    const body = medicineSchema.parse(req.body);
    const created = await prisma.medicine.create({
      data: { ...body, expiryDate: new Date(body.expiryDate) },
    });
    res.status(201).json(created);
  } catch (err) {
    next(err);
  }
};

exports.updateMedicine = async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    const body = medicineSchema.partial().parse(req.body);
    const data = { ...body };
    if (body.expiryDate) data.expiryDate = new Date(body.expiryDate);
    const updated = await prisma.medicine.update({ where: { id }, data });
    res.json(updated);
  } catch (err) {
    next(err);
  }
};

exports.deleteMedicine = async (req, res, next) => {
  try {
    await prisma.medicine.update({
      where: { id: Number(req.params.id) },
      data: { isActive: false },
    });
    res.json({ deleted: true });
  } catch (err) {
    next(err);
  }
};

const saleSchema = z.object({
  caseId: z.coerce.number().int().optional().nullable(),
  patientName: z.string().min(2),
  phone: z
    .string()
    .trim()
    .optional()
    .default('')
    .refine((v) => v === '' || /^[6-9]\d{9}$/.test(v), 'Enter a valid 10-digit mobile number'),
  paymentMode: z.enum(['CASH', 'UPI', 'CARD', 'BANK', 'PMJAY', 'OTHER']).default('CASH'),
  items: z.array(z.object({
    medicineId: z.coerce.number().int(),
    qty: z.coerce.number().int().min(1),
  })).min(1),
});

exports.getSales = async (_req, res, next) => {
  try {
    const sales = await prisma.pharmacySale.findMany({
      include: {
        patientCase: { include: { patient: true } },
        items: { include: { medicine: true } },
      },
      orderBy: { soldAt: 'desc' },
      take: 50,
    });
    res.json(sales);
  } catch (err) {
    next(err);
  }
};

exports.createSale = async (req, res, next) => {
  try {
    const body = saleSchema.parse(req.body);

    const result = await prisma.$transaction(async (tx) => {
      let totalAmount = 0;
      const lineItems = [];

      for (const reqItem of body.items) {
        const med = await tx.medicine.findUnique({ where: { id: reqItem.medicineId } });
        if (!med) throw Object.assign(new Error(`Medicine #${reqItem.medicineId} not found`), { status: 404 });
        if (med.stockQty < reqItem.qty) {
          throw Object.assign(new Error(`Insufficient stock for ${med.name} (Available: ${med.stockQty})`), { status: 400 });
        }

        const unitPrice = Number(med.salePrice);
        const lineTotal = unitPrice * reqItem.qty;
        totalAmount += lineTotal;
        lineItems.push({ medicineId: med.id, qty: reqItem.qty, unitPrice, lineTotal });

        await tx.medicine.update({
          where: { id: med.id },
          data: { stockQty: { decrement: reqItem.qty } },
        });
      }

      const count = await tx.pharmacySale.count();
      const billNo = `SHV-MED-${String(count + 1).padStart(4, '0')}`;

      const sale = await tx.pharmacySale.create({
        data: {
          billNo,
          caseId: body.caseId || null,
          patientName: body.patientName,
          phone: body.phone || null,
          totalAmount,
          paymentMode: body.paymentMode,
          items: { create: lineItems },
        },
        include: { items: { include: { medicine: true } } },
      });

      const stats = await tx.hospitalStats.findFirst();
      if (stats) {
        await tx.hospitalStats.update({
          where: { id: stats.id },
          data: {
            dailyMedicineRecipients: { increment: 1 },
            monthlyMedicineRecipients: { increment: 1 },
            totalMedicineRecipients: { increment: 1 },
          },
        });
      }

      await tx.hospitalLedgerEntry.create({
        data: {
          entryType: 'INCOME',
          category: 'PHARMACY_SALE',
          amount: totalAmount,
          paymentMode: body.paymentMode,
          referenceId: billNo,
          description: `Medical store bill ${billNo} — ${body.patientName}`,
        },
      });

      return sale;
    });

    cache.invalidatePrefix('stats:');
    res.status(201).json(result);
  } catch (err) {
    next(err);
  }
};
