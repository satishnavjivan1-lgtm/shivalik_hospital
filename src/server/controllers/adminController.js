const prisma = require('../config/db');
const cache = require('../config/cache');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { z } = require('zod');

exports.login = async (req, res, next) => {
  try {
    const { email, password } = z.object({
      email: z.string().email(),
      password: z.string().min(1),
    }).parse(req.body);

    const user = await prisma.adminUser.findUnique({ where: { email: email.trim() } });
    if (!user) return res.status(401).json({ error: 'Invalid credentials' });

    const ok = await bcrypt.compare(password, user.passwordHash);
    if (!ok) return res.status(401).json({ error: 'Invalid credentials' });

    const token = jwt.sign(
      { id: user.id, email: user.email, name: user.name, role: user.role },
      process.env.JWT_SECRET || 'shivalik-hospital-jwt-secret',
      { expiresIn: '7d' }
    );

    res.json({
      token,
      user: { id: user.id, name: user.name, email: user.email, role: user.role },
    });
  } catch (err) {
    next(err);
  }
};

exports.getOverview = async (_req, res, next) => {
  try {
    const [
      stats,
      doctorsOnDuty,
      totalDoctors,
      unreadInquiries,
      openCasesCount,
      pendingBillsAgg,
      medicines,
      incomeAgg,
      expenseAgg,
    ] = await Promise.all([
      prisma.hospitalStats.findFirst(),
      prisma.doctor.count({ where: { isOnDuty: true } }),
      prisma.doctor.count(),
      prisma.familyInquiry.count({ where: { status: 'PENDING' } }),
      prisma.patientCase.count({ where: { status: { in: ['REQUESTED', 'IN_QUEUE', 'CONSULTING', 'ADMITTED'] } } }),
      prisma.patientBill.aggregate({ where: { status: { in: ['PENDING', 'PARTIAL'] } }, _sum: { dueAmount: true } }),
      prisma.medicine.findMany({ where: { isActive: true } }),
      prisma.hospitalLedgerEntry.aggregate({ where: { entryType: 'INCOME' }, _sum: { amount: true } }),
      prisma.hospitalLedgerEntry.aggregate({ where: { entryType: 'EXPENSE' }, _sum: { amount: true } }),
    ]);

    res.json({
      stats,
      doctorsOnDuty,
      totalDoctors,
      unreadInquiries,
      openCasesCount,
      pendingRecoveries: Number(pendingBillsAgg._sum.dueAmount || 0),
      lowStockMedicines: medicines.filter((m) => m.stockQty <= m.minStockQty).length,
      totalIncome: Number(incomeAgg._sum.amount || 0),
      totalExpense: Number(expenseAgg._sum.amount || 0),
      cache: cache.getStats(),
    });
  } catch (err) {
    next(err);
  }
};

exports.updateStats = async (req, res, next) => {
  try {
    const body = z.object({
      successfulOperations: z.coerce.number().int().min(0),
      dailyMedicineRecipients: z.coerce.number().int().min(0),
      monthlyMedicineRecipients: z.coerce.number().int().min(0),
      totalMedicineRecipients: z.coerce.number().int().min(0),
      totalOpdPatients: z.coerce.number().int().min(0),
    }).parse(req.body);

    const existing = await prisma.hospitalStats.findFirst();
    const updated = existing
      ? await prisma.hospitalStats.update({ where: { id: existing.id }, data: body })
      : await prisma.hospitalStats.create({ data: body });

    cache.invalidatePrefix('stats:');
    res.json(updated);
  } catch (err) {
    next(err);
  }
};

exports.createDepartment = async (req, res, next) => {
  try {
    const created = await prisma.department.create({ data: req.body });
    cache.invalidatePrefix('departments:');
    res.status(201).json(created);
  } catch (err) {
    next(err);
  }
};

exports.updateDepartment = async (req, res, next) => {
  try {
    const updated = await prisma.department.update({
      where: { id: Number(req.params.id) },
      data: req.body,
    });
    cache.invalidatePrefix('departments:');
    cache.invalidatePrefix('doctors:');
    cache.invalidatePrefix('schedule:');
    res.json(updated);
  } catch (err) {
    next(err);
  }
};

exports.deleteDepartment = async (req, res, next) => {
  try {
    await prisma.department.delete({ where: { id: Number(req.params.id) } });
    cache.invalidatePrefix('departments:');
    cache.invalidatePrefix('doctors:');
    cache.invalidatePrefix('schedule:');
    res.json({ deleted: true });
  } catch (err) {
    next(err);
  }
};

exports.createDoctor = async (req, res, next) => {
  try {
    const data = { ...req.body, departmentId: Number(req.body.departmentId), experienceYears: Number(req.body.experienceYears || 5) };
    const created = await prisma.doctor.create({ data, include: { department: true } });
    cache.invalidatePrefix('doctors:');
    cache.invalidatePrefix('departments:');
    cache.invalidatePrefix('schedule:');
    res.status(201).json(created);
  } catch (err) {
    next(err);
  }
};

exports.updateDoctor = async (req, res, next) => {
  try {
    const data = { ...req.body };
    if (data.departmentId) data.departmentId = Number(data.departmentId);
    if (data.experienceYears !== undefined) data.experienceYears = Number(data.experienceYears);
    const updated = await prisma.doctor.update({
      where: { id: Number(req.params.id) },
      data,
      include: { department: true },
    });
    cache.invalidatePrefix('doctors:');
    cache.invalidatePrefix('departments:');
    cache.invalidatePrefix('schedule:');
    res.json(updated);
  } catch (err) {
    next(err);
  }
};

exports.deleteDoctor = async (req, res, next) => {
  try {
    await prisma.doctor.delete({ where: { id: Number(req.params.id) } });
    cache.invalidatePrefix('doctors:');
    cache.invalidatePrefix('departments:');
    cache.invalidatePrefix('schedule:');
    res.json({ deleted: true });
  } catch (err) {
    next(err);
  }
};

exports.createFacility = async (req, res, next) => {
  try {
    const created = await prisma.facility.create({ data: req.body });
    cache.invalidatePrefix('facilities:');
    res.status(201).json(created);
  } catch (err) {
    next(err);
  }
};

exports.updateFacility = async (req, res, next) => {
  try {
    const updated = await prisma.facility.update({
      where: { id: Number(req.params.id) },
      data: req.body,
    });
    cache.invalidatePrefix('facilities:');
    res.json(updated);
  } catch (err) {
    next(err);
  }
};

exports.deleteFacility = async (req, res, next) => {
  try {
    await prisma.facility.delete({ where: { id: Number(req.params.id) } });
    cache.invalidatePrefix('facilities:');
    res.json({ deleted: true });
  } catch (err) {
    next(err);
  }
};

exports.createSchedule = async (req, res, next) => {
  try {
    const data = {
      ...req.body,
      departmentId: Number(req.body.departmentId),
      doctorId: Number(req.body.doctorId),
    };
    const created = await prisma.schedule.create({ data, include: { department: true, doctor: true } });
    cache.invalidatePrefix('schedule:');
    res.status(201).json(created);
  } catch (err) {
    next(err);
  }
};

exports.updateSchedule = async (req, res, next) => {
  try {
    const data = { ...req.body };
    if (data.departmentId) data.departmentId = Number(data.departmentId);
    if (data.doctorId) data.doctorId = Number(data.doctorId);
    const updated = await prisma.schedule.update({
      where: { id: Number(req.params.id) },
      data,
      include: { department: true, doctor: true },
    });
    cache.invalidatePrefix('schedule:');
    res.json(updated);
  } catch (err) {
    next(err);
  }
};

exports.deleteSchedule = async (req, res, next) => {
  try {
    await prisma.schedule.delete({ where: { id: Number(req.params.id) } });
    cache.invalidatePrefix('schedule:');
    res.json({ deleted: true });
  } catch (err) {
    next(err);
  }
};

exports.createNotice = async (req, res, next) => {
  try {
    const created = await prisma.notice.create({ data: req.body });
    cache.invalidatePrefix('notices:');
    res.status(201).json(created);
  } catch (err) {
    next(err);
  }
};

exports.updateNotice = async (req, res, next) => {
  try {
    const updated = await prisma.notice.update({
      where: { id: Number(req.params.id) },
      data: req.body,
    });
    cache.invalidatePrefix('notices:');
    res.json(updated);
  } catch (err) {
    next(err);
  }
};

exports.deleteNotice = async (req, res, next) => {
  try {
    await prisma.notice.delete({ where: { id: Number(req.params.id) } });
    cache.invalidatePrefix('notices:');
    res.json({ deleted: true });
  } catch (err) {
    next(err);
  }
};

exports.getInquiries = async (_req, res, next) => {
  try {
    const list = await prisma.familyInquiry.findMany({ orderBy: { createdAt: 'desc' } });
    res.json(list);
  } catch (err) {
    next(err);
  }
};

exports.updateInquiryStatus = async (req, res, next) => {
  try {
    const updated = await prisma.familyInquiry.update({
      where: { id: Number(req.params.id) },
      data: { status: req.body.status === 'RESOLVED' ? 'RESOLVED' : 'PENDING' },
    });
    res.json(updated);
  } catch (err) {
    next(err);
  }
};

exports.deleteInquiry = async (req, res, next) => {
  try {
    await prisma.familyInquiry.delete({ where: { id: Number(req.params.id) } });
    res.json({ deleted: true });
  } catch (err) {
    next(err);
  }
};

exports.getPatients = async (_req, res, next) => {
  try {
    const patients = await prisma.patient.findMany({ orderBy: { id: 'desc' }, take: 100 });
    res.json(patients);
  } catch (err) {
    next(err);
  }
};

exports.getCacheStats = (_req, res) => {
  res.json(cache.getStats());
};

exports.clearCache = (_req, res) => {
  const clearedCount = cache.clearAll();
  res.json({ cleared: true, clearedCount, stats: cache.getStats() });
};
