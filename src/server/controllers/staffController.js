const prisma = require('../config/db');
const { z } = require('zod');

const staffSchema = z.object({
  name: z.string().trim().min(2),
  role: z.enum(['DOCTOR', 'NURSE', 'PHARMACIST', 'RECEPTION', 'WARD_BOY', 'CLEANING', 'ACCOUNTANT']).default('NURSE'),
  phone: z.string().trim().regex(/^[6-9]\d{9}$/, 'Enter a valid 10-digit mobile number'),
  monthlySalary: z.coerce.number().min(0),
  advanceTaken: z.coerce.number().min(0).default(0),
  bankUpiDetails: z.string().optional().default(''),
});

exports.getStaff = async (_req, res, next) => {
  try {
    const staff = await prisma.staffMember.findMany({
      where: { isActive: true },
      include: {
        salaryPayments: { orderBy: { paidAt: 'desc' }, take: 6 },
      },
      orderBy: { id: 'asc' },
    });
    res.json(staff);
  } catch (err) {
    next(err);
  }
};

exports.createStaff = async (req, res, next) => {
  try {
    const body = staffSchema.parse(req.body);
    const created = await prisma.staffMember.create({ data: body });
    res.status(201).json(created);
  } catch (err) {
    next(err);
  }
};

exports.updateStaff = async (req, res, next) => {
  try {
    const body = staffSchema.partial().parse(req.body);
    const updated = await prisma.staffMember.update({
      where: { id: Number(req.params.id) },
      data: body,
    });
    res.json(updated);
  } catch (err) {
    next(err);
  }
};

exports.deleteStaff = async (req, res, next) => {
  try {
    await prisma.staffMember.update({
      where: { id: Number(req.params.id) },
      data: { isActive: false },
    });
    res.json({ deleted: true });
  } catch (err) {
    next(err);
  }
};

const advanceSchema = z.object({
  amount: z.coerce.number().positive(),
  paymentMode: z.enum(['CASH', 'UPI', 'CARD', 'BANK', 'PMJAY', 'OTHER']).default('CASH'),
  notes: z.string().optional().default('Staff advance / Upad'),
});

exports.giveAdvance = async (req, res, next) => {
  try {
    const staffId = Number(req.params.id);
    const body = advanceSchema.parse(req.body);

    const updated = await prisma.$transaction(async (tx) => {
      const staff = await tx.staffMember.update({
        where: { id: staffId },
        data: { advanceTaken: { increment: body.amount } },
      });
      await tx.hospitalLedgerEntry.create({
        data: {
          entryType: 'EXPENSE',
          category: 'STAFF_ADVANCE',
          amount: body.amount,
          paymentMode: body.paymentMode,
          referenceId: `STAFF-${staffId}`,
          description: `Staff Advance (ઉપાડ): ${staff.name} — ${body.notes}`,
        },
      });
      return staff;
    });
    res.json(updated);
  } catch (err) {
    next(err);
  }
};

const salaryPaySchema = z.object({
  staffId: z.coerce.number().int(),
  monthYear: z.string().min(4),
  daysPresent: z.coerce.number().int().min(0).max(31).default(30),
  advanceDeducted: z.coerce.number().min(0).default(0),
  bonus: z.coerce.number().min(0).default(0),
  paymentMode: z.enum(['CASH', 'UPI', 'CARD', 'BANK', 'PMJAY', 'OTHER']).default('BANK'),
  notes: z.string().optional().default(''),
});

exports.paySalary = async (req, res, next) => {
  try {
    const body = salaryPaySchema.parse(req.body);

    const payment = await prisma.$transaction(async (tx) => {
      const staff = await tx.staffMember.findUnique({ where: { id: body.staffId } });
      if (!staff) throw Object.assign(new Error('Staff member not found'), { status: 404 });

      const base = (Number(staff.monthlySalary) * body.daysPresent) / 30 + body.bonus;
      const grossSalary = Math.round(base);
      const deduct = Math.min(Number(staff.advanceTaken), body.advanceDeducted);
      const netPaid = Math.max(0, grossSalary - deduct);

      const slip = await tx.staffSalaryPayment.create({
        data: {
          staffId: staff.id,
          monthYear: body.monthYear,
          daysPresent: body.daysPresent,
          grossSalary,
          advanceDeducted: deduct,
          netPaid,
          paymentMode: body.paymentMode,
          status: 'PAID',
          notes: body.notes || `Salary for ${body.monthYear}`,
        },
        include: { staff: true },
      });

      if (deduct > 0) {
        await tx.staffMember.update({
          where: { id: staff.id },
          data: { advanceTaken: { decrement: deduct } },
        });
      }

      if (netPaid > 0) {
        await tx.hospitalLedgerEntry.create({
          data: {
            entryType: 'EXPENSE',
            category: 'STAFF_SALARY',
            amount: netPaid,
            paymentMode: body.paymentMode,
            referenceId: `SAL-${slip.id}`,
            description: `Salary (${body.monthYear}): ${staff.name}`,
          },
        });
      }

      return slip;
    });

    res.status(201).json(payment);
  } catch (err) {
    next(err);
  }
};
