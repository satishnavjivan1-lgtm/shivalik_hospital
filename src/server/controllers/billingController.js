const prisma = require('../config/db');
const { z } = require('zod');

const billSchema = z.object({
  patientId: z.coerce.number().int(),
  caseId: z.coerce.number().int().optional().nullable(),
  consultationFee: z.coerce.number().min(0).default(0),
  operationCharges: z.coerce.number().min(0).default(0),
  roomCharges: z.coerce.number().min(0).default(0),
  labCharges: z.coerce.number().min(0).default(0),
  pharmacyCharges: z.coerce.number().min(0).default(0),
  discountAmt: z.coerce.number().min(0).default(0),
  paidAmount: z.coerce.number().min(0).default(0),
  paymentMode: z.enum(['CASH', 'UPI', 'CARD', 'BANK', 'PMJAY', 'OTHER']).default('CASH'),
  dueDate: z.string().optional().nullable(),
  notes: z.string().optional().default(''),
});

exports.getBills = async (req, res, next) => {
  try {
    const where = {};
    if (req.query.status) where.status = String(req.query.status);
    const bills = await prisma.patientBill.findMany({
      where,
      include: {
        patient: true,
        patientCase: true,
        payments: { orderBy: { receivedAt: 'desc' } },
      },
      orderBy: { createdAt: 'desc' },
      take: 100,
    });
    res.json(bills);
  } catch (err) {
    next(err);
  }
};

exports.createBill = async (req, res, next) => {
  try {
    const b = billSchema.parse(req.body);
    const totalAmount = Math.max(
      0,
      b.consultationFee + b.operationCharges + b.roomCharges + b.labCharges + b.pharmacyCharges - b.discountAmt
    );
    const paidAmount = Math.min(totalAmount, b.paidAmount);
    const dueAmount = Math.max(0, totalAmount - paidAmount);
    const status = dueAmount === 0 ? 'PAID' : paidAmount > 0 ? 'PARTIAL' : 'PENDING';

    const created = await prisma.$transaction(async (tx) => {
      const count = await tx.patientBill.count();
      const billNo = `SHV-B-${String(count + 1).padStart(3, '0')}`;
      const patient = await tx.patient.findUnique({ where: { id: b.patientId } });
      if (!patient) throw Object.assign(new Error('Patient not found'), { status: 404 });

      const bill = await tx.patientBill.create({
        data: {
          billNo,
          patientId: b.patientId,
          caseId: b.caseId || null,
          consultationFee: b.consultationFee,
          operationCharges: b.operationCharges,
          roomCharges: b.roomCharges,
          labCharges: b.labCharges,
          pharmacyCharges: b.pharmacyCharges,
          discountAmt: b.discountAmt,
          totalAmount,
          paidAmount,
          dueAmount,
          status,
          dueDate: b.dueDate ? new Date(b.dueDate) : null,
          notes: b.notes || null,
        },
        include: { patient: true, payments: true },
      });

      if (paidAmount > 0) {
        await tx.patientPayment.create({
          data: {
            billId: bill.id,
            amount: paidAmount,
            paymentMode: b.paymentMode,
            notes: 'Initial bill payment',
          },
        });
        await tx.hospitalLedgerEntry.create({
          data: {
            entryType: 'INCOME',
            category: b.operationCharges > 0 ? 'OPERATION' : 'OPD_FEE',
            amount: paidAmount,
            paymentMode: b.paymentMode,
            referenceId: billNo,
            description: `Patient bill ${billNo} payment — ${patient.name}`,
          },
        });
      }

      return bill;
    });

    res.status(201).json(created);
  } catch (err) {
    next(err);
  }
};

const recoverSchema = z.object({
  amount: z.coerce.number().positive(),
  paymentMode: z.enum(['CASH', 'UPI', 'CARD', 'BANK', 'PMJAY', 'OTHER']).default('CASH'),
  notes: z.string().optional().default(''),
});

exports.recoverPayment = async (req, res, next) => {
  try {
    const billId = Number(req.params.id);
    const body = recoverSchema.parse(req.body);

    const updated = await prisma.$transaction(async (tx) => {
      const bill = await tx.patientBill.findUnique({
        where: { id: billId },
        include: { patient: true },
      });
      if (!bill) throw Object.assign(new Error('Bill not found'), { status: 404 });

      const newPaid = Number(bill.paidAmount) + body.amount;
      const total = Number(bill.totalAmount);
      const newDue = Math.max(0, total - newPaid);
      const status = newDue === 0 ? 'PAID' : 'PARTIAL';

      await tx.patientPayment.create({
        data: {
          billId,
          amount: body.amount,
          paymentMode: body.paymentMode,
          notes: body.notes || 'Due recovery installment',
        },
      });

      const updatedBill = await tx.patientBill.update({
        where: { id: billId },
        data: { paidAmount: newPaid, dueAmount: newDue, status },
        include: { patient: true, payments: { orderBy: { receivedAt: 'desc' } } },
      });

      await tx.hospitalLedgerEntry.create({
        data: {
          entryType: 'INCOME',
          category: body.paymentMode === 'PMJAY' ? 'PMJAY_CLAIM' : 'PAYMENT_RECOVERY',
          amount: body.amount,
          paymentMode: body.paymentMode,
          referenceId: bill.billNo,
          description: `Due recovery for ${bill.billNo} — ${bill.patient.name}`,
        },
      });

      return updatedBill;
    });

    res.json(updated);
  } catch (err) {
    next(err);
  }
};

const updateBillSchema = z.object({
  consultationFee: z.coerce.number().min(0).optional(),
  operationCharges: z.coerce.number().min(0).optional(),
  roomCharges: z.coerce.number().min(0).optional(),
  labCharges: z.coerce.number().min(0).optional(),
  pharmacyCharges: z.coerce.number().min(0).optional(),
  discountAmt: z.coerce.number().min(0).optional(),
  notes: z.string().optional(),
});

exports.updateBill = async (req, res, next) => {
  try {
    const billId = Number(req.params.id);
    const body = updateBillSchema.parse(req.body);
    const updated = await prisma.$transaction(async (tx) => {
      const bill = await tx.patientBill.findUnique({ where: { id: billId } });
      if (!bill) throw Object.assign(new Error('Bill not found'), { status: 404 });

      const cFee = body.consultationFee ?? Number(bill.consultationFee);
      const oFee = body.operationCharges ?? Number(bill.operationCharges);
      const rFee = body.roomCharges ?? Number(bill.roomCharges);
      const lFee = body.labCharges ?? Number(bill.labCharges);
      const pFee = body.pharmacyCharges ?? Number(bill.pharmacyCharges);
      const disc = body.discountAmt ?? Number(bill.discountAmt);
      const totalAmount = Math.max(0, cFee + oFee + rFee + lFee + pFee - disc);
      const paidAmount = Math.min(totalAmount, Number(bill.paidAmount));
      const dueAmount = Math.max(0, totalAmount - paidAmount);
      const status = dueAmount === 0 ? 'PAID' : paidAmount > 0 ? 'PARTIAL' : 'PENDING';

      return tx.patientBill.update({
        where: { id: billId },
        data: {
          consultationFee: cFee,
          operationCharges: oFee,
          roomCharges: rFee,
          labCharges: lFee,
          pharmacyCharges: pFee,
          discountAmt: disc,
          totalAmount,
          paidAmount,
          dueAmount,
          status,
          notes: body.notes !== undefined ? body.notes : bill.notes,
        },
        include: { patient: true, payments: { orderBy: { receivedAt: 'desc' } } },
      });
    });
    res.json(updated);
  } catch (err) {
    next(err);
  }
};

exports.deleteBill = async (req, res, next) => {
  try {
    const billId = Number(req.params.id);
    await prisma.$transaction(async (tx) => {
      await tx.patientPayment.deleteMany({ where: { billId } });
      await tx.patientBill.delete({ where: { id: billId } });
    });
    res.json({ deleted: true });
  } catch (err) {
    next(err);
  }
};
