const prisma = require('../config/db');
const { z } = require('zod');

const DAY_NAMES = ['SUNDAY', 'MONDAY', 'TUESDAY', 'WEDNESDAY', 'THURSDAY', 'FRIDAY', 'SATURDAY'];

exports.getHospitalInfo = async (_req, res, next) => {
  try {
    const info = await prisma.hospitalInfo.findFirst();
    res.json(info || {});
  } catch (err) {
    next(err);
  }
};

exports.getStats = async (_req, res, next) => {
  try {
    const stats = await prisma.hospitalStats.findFirst();
    res.json(
      stats || {
        successfulOperations: 0,
        dailyMedicineRecipients: 0,
        monthlyMedicineRecipients: 0,
        totalMedicineRecipients: 0,
        totalOpdPatients: 0,
      }
    );
  } catch (err) {
    next(err);
  }
};

exports.getDepartments = async (_req, res, next) => {
  try {
    const departments = await prisma.department.findMany({
      where: { isActive: true },
      include: { _count: { select: { doctors: true, schedules: true } } },
      orderBy: { id: 'asc' },
    });
    res.json(departments);
  } catch (err) {
    next(err);
  }
};

exports.getDepartmentById = async (req, res, next) => {
  try {
    const idParam = req.params.id;
    const isNum = /^\d+$/.test(idParam);
    const dept = await prisma.department.findUnique({
      where: isNum ? { id: Number(idParam) } : { slug: idParam },
      include: {
        doctors: { orderBy: { id: 'asc' } },
        schedules: {
          include: { doctor: true },
          orderBy: [{ dayOfWeek: 'asc' }, { startTime: 'asc' }],
        },
      },
    });
    if (!dept) return res.status(404).json({ error: 'Department not found' });
    res.json(dept);
  } catch (err) {
    next(err);
  }
};

exports.getDoctors = async (req, res, next) => {
  try {
    const { departmentId, onDuty, search } = req.query;
    const where = {};
    if (departmentId) where.departmentId = Number(departmentId);
    if (onDuty === 'true') where.isOnDuty = true;
    if (onDuty === 'false') where.isOnDuty = false;
    if (search) {
      where.OR = [
        { nameEn: { contains: String(search) } },
        { nameGu: { contains: String(search) } },
        { specializationEn: { contains: String(search) } },
      ];
    }
    const doctors = await prisma.doctor.findMany({
      where,
      include: { department: true },
      orderBy: { id: 'asc' },
    });
    res.json(doctors);
  } catch (err) {
    next(err);
  }
};

exports.getDoctorById = async (req, res, next) => {
  try {
    const doctor = await prisma.doctor.findUnique({
      where: { id: Number(req.params.id) },
      include: {
        department: true,
        schedules: {
          include: { department: true },
          orderBy: [{ dayOfWeek: 'asc' }, { startTime: 'asc' }],
        },
      },
    });
    if (!doctor) return res.status(404).json({ error: 'Doctor not found' });
    res.json(doctor);
  } catch (err) {
    next(err);
  }
};

exports.getFacilities = async (req, res, next) => {
  try {
    const where = { isActive: true };
    if (req.query.category) where.category = String(req.query.category);
    const facilities = await prisma.facility.findMany({
      where,
      orderBy: { id: 'asc' },
    });
    res.json(facilities);
  } catch (err) {
    next(err);
  }
};

exports.getSchedule = async (req, res, next) => {
  try {
    const { dayOfWeek, departmentId, sessionType } = req.query;
    const where = {};
    if (dayOfWeek) where.dayOfWeek = String(dayOfWeek).toUpperCase();
    if (departmentId) where.departmentId = Number(departmentId);
    if (sessionType) where.sessionType = String(sessionType).toUpperCase();

    const schedules = await prisma.schedule.findMany({
      where,
      include: { department: true, doctor: true },
      orderBy: [{ dayOfWeek: 'asc' }, { startTime: 'asc' }],
    });
    res.json(schedules);
  } catch (err) {
    next(err);
  }
};

exports.getTodaySchedule = async (_req, res, next) => {
  try {
    const todayName = DAY_NAMES[new Date().getDay()];
    const schedules = await prisma.schedule.findMany({
      where: { dayOfWeek: todayName },
      include: { department: true, doctor: true },
      orderBy: { startTime: 'asc' },
    });
    res.json({ dayOfWeek: todayName, schedules });
  } catch (err) {
    next(err);
  }
};

exports.getNotices = async (_req, res, next) => {
  try {
    const notices = await prisma.notice.findMany({
      orderBy: [{ isPinned: 'desc' }, { publishedAt: 'desc' }],
    });
    res.json(notices);
  } catch (err) {
    next(err);
  }
};

const inquirySchema = z.object({
  patientOrFamilyName: z.string().trim().min(2, 'Name must be at least 2 characters'),
  phone: z.string().trim().regex(/^[6-9]\d{9}$/, 'Enter a valid 10-digit Indian mobile number'),
  message: z.string().trim().min(3, 'Message must be at least 3 characters'),
});

exports.createInquiry = async (req, res, next) => {
  try {
    const data = inquirySchema.parse(req.body);
    const created = await prisma.familyInquiry.create({ data });
    res.status(201).json(created);
  } catch (err) {
    next(err);
  }
};
