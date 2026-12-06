const express = require('express');
const router = express.Router();
const publicCtrl = require('../controllers/publicController');
const caseCtrl = require('../controllers/caseController');
const { cacheMiddleware, noStoreMiddleware } = require('../middleware/cacheMiddleware');

// Cached Public Read Endpoints
router.get('/hospital-info', cacheMiddleware('hospital-info:', 900), publicCtrl.getHospitalInfo);
router.get('/stats', cacheMiddleware('stats:', 60), publicCtrl.getStats);
router.get('/departments', cacheMiddleware('departments:', 900), publicCtrl.getDepartments);
router.get('/departments/:id', cacheMiddleware('departments:', 900), publicCtrl.getDepartmentById);
router.get('/doctors', cacheMiddleware('doctors:', 300), publicCtrl.getDoctors);
router.get('/doctors/:id', cacheMiddleware('doctors:', 300), publicCtrl.getDoctorById);
router.get('/facilities', cacheMiddleware('facilities:', 900), publicCtrl.getFacilities);
router.get('/schedule', cacheMiddleware('schedule:', 300), publicCtrl.getSchedule);
router.get('/schedule/today', cacheMiddleware('schedule:', 60), publicCtrl.getTodaySchedule);
router.get('/notices', cacheMiddleware('notices:', 300), publicCtrl.getNotices);

// Non-Cached Live Operations (Inquiries & Online Patient Case Queue)
router.post('/inquiries', noStoreMiddleware, publicCtrl.createInquiry);
router.post('/cases/online', noStoreMiddleware, caseCtrl.createCase);
router.get('/cases/status', noStoreMiddleware, caseCtrl.lookupCaseStatus);

module.exports = router;
