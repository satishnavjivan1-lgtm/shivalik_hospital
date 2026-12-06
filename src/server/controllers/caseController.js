const prisma = require('../config/db');
const { z } = require('zod');

async function generateIdentifiers() {
  const year = new Date().getFullYear();
  const prefix = `SHV/${year}/`;
  const lastCase = await prisma.patientCase.findFirst({
    where: { caseNo: { startsWith: prefix } },
    orderBy: { id: 'desc' },
  });
  const lastNum = lastCase ? parseInt(lastCase.caseNo.split('/')[2] || '0', 10) : 0;
  const caseNo = `${prefix}${String((isNaN(lastNum) ? 0 : lastNum) + 1).padStart(3, '0')}`;

  const startOfDay = new Date();
  startOfDay.setHours(0, 0, 0, 0);
  const todayCount = await prisma.patientCase.count({
    where: { visitDate: { gte: startOfDay } },
  });
  const tokenNumber = todayCount + 1;

  const pCount = await prisma.patient.count();
  const uhid = `SHV-P-${String(pCount + 1).padStart(3, '0')}`;
  return { caseNo, tokenNumber, uhid };
}

const onlineCaseSchema = z.object({
  name: z.string().trim().min(2, 'Patient name must be at least 2 characters'),
  phone: z.string().trim().regex(/^[6-9]\d{9}$/, 'Enter a valid 10-digit Indian mobile number'),
  age: z.coerce.number().int().min(0).max(120).optional().default(30),
  gender: z.string().optional().default('Male'),
  address: z.string().optional().default(''),
  isAyushmanCardHolder: z.boolean().optional().default(false),
  ayushmanCardNo: z.string().optional().default(''),
  visitType: z.enum(['NEW', 'FOLLOW_UP']).optional().default('NEW'),
  caseType: z.enum(['ONLINE', 'WALK_IN', 'EMERGENCY', 'IPD']).optional().default('ONLINE'),
  departmentId: z.coerce.number().int().optional().nullable(),
  doctorId: z.coerce.number().int().optional().nullable(),
  complaints: z.string().min(2),
});

exports.createCase = async (req, res, next) => {
  try {
    const body = onlineCaseSchema.parse(req.body);
    const cleanPhone = body.phone.trim();
    const { caseNo, tokenNumber, uhid } = await generateIdentifiers();

    let patient = await prisma.patient.findFirst({
      where: { phone: cleanPhone, name: body.name.trim() },
    });
    if (!patient) {
      patient = await prisma.patient.create({
        data: {
          uhid,
          name: body.name.trim(),
          phone: cleanPhone,
          age: body.age,
          gender: body.gender,
          address: body.address,
          isAyushmanCardHolder: body.isAyushmanCardHolder,
          ayushmanCardNo: body.ayushmanCardNo || null,
        },
      });
    }

    const createdCase = await prisma.patientCase.create({
      data: {
        caseNo,
        tokenNumber,
        caseType: body.caseType,
        visitType: body.visitType,
        patientId: patient.id,
        departmentId: body.departmentId || null,
        doctorId: body.doctorId || null,
        complaints: body.complaints,
        status: body.caseType === 'ONLINE' ? 'REQUESTED' : 'IN_QUEUE',
      },
      include: { patient: true, department: true, doctor: true },
    });

    res.status(201).json(createdCase);
  } catch (err) {
    next(err);
  }
};

exports.lookupCaseStatus = async (req, res, next) => {
  try {
    const { phone, caseNo } = req.query;
    if (!phone && !caseNo) {
      return res.status(400).json({ error: 'Provide phone number or caseNo' });
    }
    const where = {};
    if (caseNo) where.caseNo = String(caseNo).trim();
    if (phone) where.patient = { phone: { contains: String(phone).trim() } };

    const cases = await prisma.patientCase.findMany({
      where,
      include: { patient: true, department: true, doctor: true },
      orderBy: { createdAt: 'desc' },
      take: 10,
    });
    res.json(cases);
  } catch (err) {
    next(err);
  }
};

exports.getAdminCases = async (req, res, next) => {
  try {
    const { status, search } = req.query;
    const where = {};
    if (status) where.status = String(status);
    if (search) {
      where.OR = [
        { caseNo: { contains: String(search) } },
        { patient: { name: { contains: String(search) } } },
        { patient: { phone: { contains: String(search) } } },
      ];
    }
    const cases = await prisma.patientCase.findMany({
      where,
      include: { patient: true, department: true, doctor: true },
      orderBy: { createdAt: 'desc' },
      take: 100,
    });
    res.json(cases);
  } catch (err) {
    next(err);
  }
};

const updateCaseSchema = z.object({
  status: z.enum(['REQUESTED', 'IN_QUEUE', 'CONSULTING', 'ADMITTED', 'COMPLETED', 'CANCELLED']).optional(),
  caseType: z.enum(['ONLINE', 'WALK_IN', 'EMERGENCY', 'IPD']).optional(),
  doctorId: z.coerce.number().int().optional().nullable(),
  departmentId: z.coerce.number().int().optional().nullable(),
  complaints: z.string().trim().min(2).optional(),
  diagnosisNotes: z.string().optional().nullable(),
  prescriptionNotes: z.string().optional().nullable(),
});

exports.updateAdminCase = async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    const data = updateCaseSchema.parse(req.body);
    const updated = await prisma.patientCase.update({
      where: { id },
      data,
      include: { patient: true, department: true, doctor: true },
    });
    res.json(updated);
  } catch (err) {
    next(err);
  }
};

exports.deleteAdminCase = async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    await prisma.$transaction(async (tx) => {
      await tx.patientBill.updateMany({ where: { caseId: id }, data: { caseId: null } });
      await tx.pharmacySale.updateMany({ where: { caseId: id }, data: { caseId: null } });
      await tx.patientCase.delete({ where: { id } });
    });
    res.json({ deleted: true });
  } catch (err) {
    next(err);
  }
};
