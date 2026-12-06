const express = require('express');
const router = express.Router();
const adminCtrl = require('../controllers/adminController');
const caseCtrl = require('../controllers/caseController');
const pharmacyCtrl = require('../controllers/pharmacyController');
const billingCtrl = require('../controllers/billingController');
const staffCtrl = require('../controllers/staffController');
const accountsCtrl = require('../controllers/accountsController');
const authMiddleware = require('../middleware/authMiddleware');
const { noStoreMiddleware } = require('../middleware/cacheMiddleware');

router.use(noStoreMiddleware);
router.use(authMiddleware);

router.get('/overview', adminCtrl.getOverview);
router.put('/stats', adminCtrl.updateStats);

// Departments, Doctors, Facilities, Schedule, Notices, Inquiries
router.post('/departments', adminCtrl.createDepartment);
router.put('/departments/:id', adminCtrl.updateDepartment);
router.delete('/departments/:id', adminCtrl.deleteDepartment);

router.post('/doctors', adminCtrl.createDoctor);
router.put('/doctors/:id', adminCtrl.updateDoctor);
router.delete('/doctors/:id', adminCtrl.deleteDoctor);

router.post('/facilities', adminCtrl.createFacility);
router.put('/facilities/:id', adminCtrl.updateFacility);
router.delete('/facilities/:id', adminCtrl.deleteFacility);

router.post('/schedule', adminCtrl.createSchedule);
router.put('/schedule/:id', adminCtrl.updateSchedule);
router.delete('/schedule/:id', adminCtrl.deleteSchedule);

router.post('/notices', adminCtrl.createNotice);
router.delete('/notices/:id', adminCtrl.deleteNotice);

router.get('/inquiries', adminCtrl.getInquiries);
router.patch('/inquiries/:id', adminCtrl.updateInquiryStatus);

router.get('/patients', adminCtrl.getPatients);

// Cases
router.get('/cases', caseCtrl.getAdminCases);
router.post('/cases', caseCtrl.createCase);
router.put('/cases/:id', caseCtrl.updateAdminCase);

// Pharmacy / Medical Store
router.get('/medicines', pharmacyCtrl.getMedicines);
router.post('/medicines', pharmacyCtrl.createMedicine);
router.put('/medicines/:id', pharmacyCtrl.updateMedicine);
router.delete('/medicines/:id', pharmacyCtrl.deleteMedicine);
router.get('/pharmacy-sales', pharmacyCtrl.getSales);
router.post('/pharmacy-sales', pharmacyCtrl.createSale);

// Billing & Due Recovery
router.get('/bills', billingCtrl.getBills);
router.post('/bills', billingCtrl.createBill);
router.post('/bills/:id/recover', billingCtrl.recoverPayment);

// Staff & Salary
router.get('/staff', staffCtrl.getStaff);
router.post('/staff', staffCtrl.createStaff);
router.put('/staff/:id', staffCtrl.updateStaff);
router.post('/staff/:id/advance', staffCtrl.giveAdvance);
router.post('/salaries/pay', staffCtrl.paySalary);

// Accounts (Income & Expense P&L)
router.get('/accounts/ledger', accountsCtrl.getLedger);
router.post('/accounts/ledger', accountsCtrl.createLedgerEntry);
router.delete('/accounts/ledger/:id', accountsCtrl.deleteLedgerEntry);
router.get('/accounts/summary', accountsCtrl.getSummary);

// Cache Controls
router.get('/cache/stats', adminCtrl.getCacheStats);
router.post('/cache/clear', adminCtrl.clearCache);

module.exports = router;
