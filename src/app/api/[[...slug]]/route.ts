import { NextRequest, NextResponse } from 'next/server';
import crypto from 'crypto';
import jwt from 'jsonwebtoken';

// Use CommonJS controllers cleanly via require so all Prisma & Zod logic stays identical
/* eslint-disable @typescript-eslint/no-var-requires */
const cache = require('@/server/config/cache');
const publicCtrl = require('@/server/controllers/publicController');
const caseCtrl = require('@/server/controllers/caseController');
const pharmacyCtrl = require('@/server/controllers/pharmacyController');
const billingCtrl = require('@/server/controllers/billingController');
const staffCtrl = require('@/server/controllers/staffController');
const accountsCtrl = require('@/server/controllers/accountsController');
const adminCtrl = require('@/server/controllers/adminController');
/* eslint-enable @typescript-eslint/no-var-requires */

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

type HandlerFn = (req: any, res: any, next: (err?: any) => void) => Promise<void> | void;

async function runController(
  request: NextRequest,
  paramsObj: Record<string, string>,
  handler: HandlerFn,
  opts: { cachePrefix?: string; ttl?: number; auth?: boolean } = {}
): Promise<NextResponse> {
  const headersOut = new Headers();
  const url = new URL(request.url);
  const originalUrl = url.pathname + url.search;

  const reqHeaders: Record<string, string> = {};
  request.headers.forEach((v, k) => {
    reqHeaders[k.toLowerCase()] = v;
  });

  if (opts.auth) {
    const authHeader = reqHeaders['authorization'] || '';
    const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7).trim() : null;
    if (!token) {
      return NextResponse.json({ error: 'Unauthorized: Admin token required' }, { status: 401 });
    }
    try {
      jwt.verify(token, process.env.JWT_SECRET || 'shivalik-hospital-jwt-secret');
    } catch {
      return NextResponse.json({ error: 'Invalid or expired admin session' }, { status: 401 });
    }
  }

  // Check backend cache for cacheable GET endpoints
  if (opts.cachePrefix && request.method === 'GET') {
    const cacheKey = `${opts.cachePrefix}${originalUrl}`;
    const cached = cache.get(cacheKey);
    if (cached) {
      headersOut.set('X-Cache', 'HIT');
      headersOut.set(
        'Cache-Control',
        `public, max-age=${Math.min(30, opts.ttl || 300)}, stale-while-revalidate=60`
      );
      if (cached.etag) {
        headersOut.set('ETag', cached.etag);
        if (reqHeaders['if-none-match'] === cached.etag) {
          return new NextResponse(null, { status: 304, headers: headersOut });
        }
      }
      return NextResponse.json(cached.body, { status: 200, headers: headersOut });
    }
  } else {
    headersOut.set('Cache-Control', 'no-store, no-cache, must-revalidate, private');
    headersOut.set('X-Cache', 'BYPASS');
  }

  let parsedBody: any = {};
  if (request.method !== 'GET' && request.method !== 'HEAD') {
    try {
      parsedBody = await request.json();
    } catch {
      parsedBody = {};
    }
  }

  const query: Record<string, string> = {};
  url.searchParams.forEach((v, k) => {
    query[k] = v;
  });

  const reqShim = {
    method: request.method,
    originalUrl,
    headers: reqHeaders,
    params: paramsObj,
    query,
    body: parsedBody,
  };

  return await new Promise<NextResponse>((resolve) => {
    let statusCode = 200;
    const resShim = {
      status(code: number) {
        statusCode = code;
        return resShim;
      },
      set(k: string, v: string) {
        headersOut.set(k, v);
        return resShim;
      },
      json(body: any) {
        if (opts.cachePrefix && request.method === 'GET' && statusCode >= 200 && statusCode < 300) {
          const etag = `"${crypto.createHash('md5').update(JSON.stringify(body)).digest('hex')}"`;
          cache.set(`${opts.cachePrefix}${originalUrl}`, { body, etag }, opts.ttl || 300);
          headersOut.set('X-Cache', 'MISS');
          headersOut.set(
            'Cache-Control',
            `public, max-age=${Math.min(30, opts.ttl || 300)}, stale-while-revalidate=60`
          );
          headersOut.set('ETag', etag);
        }
        resolve(NextResponse.json(body, { status: statusCode, headers: headersOut }));
      },
      end() {
        resolve(new NextResponse(null, { status: statusCode, headers: headersOut }));
      },
    };

    const nextFn = (err?: any) => {
      if (!err) return;
      console.error('[API Error]', err);
      if (err?.name === 'ZodError') {
        resolve(
          NextResponse.json(
            {
              error: 'Validation failed',
              details: err.errors?.map((e: any) => `${e.path.join('.')}: ${e.message}`) || [],
            },
            { status: 400 }
          )
        );
        return;
      }
      if (err?.code === 'P2002') {
        resolve(NextResponse.json({ error: 'Duplicate record already exists' }, { status: 409 }));
        return;
      }
      if (err?.code === 'P2025') {
        resolve(NextResponse.json({ error: 'Record not found' }, { status: 404 }));
        return;
      }
      resolve(
        NextResponse.json(
          { error: err?.message || 'Internal server error' },
          { status: err?.status || 500 }
        )
      );
    };

    Promise.resolve(handler(reqShim, resShim, nextFn)).catch(nextFn);
  });
}

async function dispatch(request: NextRequest, context: { params: { slug?: string[] } }) {
  const parts = context.params?.slug || [];
  const path = '/' + parts.join('/');
  const m = request.method;

  // Health
  if (m === 'GET' && path === '/health') {
    return NextResponse.json({
      status: 'ok',
      service: 'shivalik-hospital-unified-api',
      timestamp: new Date().toISOString(),
    });
  }

  // Auth
  if (m === 'POST' && path === '/auth/login') {
    return runController(request, {}, adminCtrl.login);
  }

  // Public Cached Routes
  if (m === 'GET' && path === '/hospital-info') return runController(request, {}, publicCtrl.getHospitalInfo, { cachePrefix: 'hospital-info:', ttl: 900 });
  if (m === 'GET' && path === '/stats') return runController(request, {}, publicCtrl.getStats, { cachePrefix: 'stats:', ttl: 60 });
  if (m === 'GET' && path === '/departments') return runController(request, {}, publicCtrl.getDepartments, { cachePrefix: 'departments:', ttl: 900 });
  if (m === 'GET' && parts.length === 2 && parts[0] === 'departments') return runController(request, { id: parts[1] }, publicCtrl.getDepartmentById, { cachePrefix: 'departments:', ttl: 900 });
  if (m === 'GET' && path === '/doctors') return runController(request, {}, publicCtrl.getDoctors, { cachePrefix: 'doctors:', ttl: 300 });
  if (m === 'GET' && parts.length === 2 && parts[0] === 'doctors') return runController(request, { id: parts[1] }, publicCtrl.getDoctorById, { cachePrefix: 'doctors:', ttl: 300 });
  if (m === 'GET' && path === '/facilities') return runController(request, {}, publicCtrl.getFacilities, { cachePrefix: 'facilities:', ttl: 900 });
  if (m === 'GET' && path === '/schedule') return runController(request, {}, publicCtrl.getSchedule, { cachePrefix: 'schedule:', ttl: 300 });
  if (m === 'GET' && path === '/schedule/today') return runController(request, {}, publicCtrl.getTodaySchedule, { cachePrefix: 'schedule:', ttl: 60 });
  if (m === 'GET' && path === '/notices') return runController(request, {}, publicCtrl.getNotices, { cachePrefix: 'notices:', ttl: 300 });

  // Public Live Routes
  if (m === 'POST' && path === '/inquiries') return runController(request, {}, publicCtrl.createInquiry);
  if (m === 'POST' && path === '/cases/online') return runController(request, {}, caseCtrl.createCase);
  if (m === 'GET' && path === '/cases/status') return runController(request, {}, caseCtrl.lookupCaseStatus);

  // Admin Protected Routes
  if (parts[0] === 'admin') {
    const auth = true;
    if (m === 'GET' && path === '/admin/overview') return runController(request, {}, adminCtrl.getOverview, { auth });
    if (m === 'PUT' && path === '/admin/stats') return runController(request, {}, adminCtrl.updateStats, { auth });

    if (m === 'POST' && path === '/admin/departments') return runController(request, {}, adminCtrl.createDepartment, { auth });
    if (m === 'PUT' && parts.length === 3 && parts[1] === 'departments') return runController(request, { id: parts[2] }, adminCtrl.updateDepartment, { auth });
    if (m === 'DELETE' && parts.length === 3 && parts[1] === 'departments') return runController(request, { id: parts[2] }, adminCtrl.deleteDepartment, { auth });

    if (m === 'POST' && path === '/admin/doctors') return runController(request, {}, adminCtrl.createDoctor, { auth });
    if (m === 'PUT' && parts.length === 3 && parts[1] === 'doctors') return runController(request, { id: parts[2] }, adminCtrl.updateDoctor, { auth });
    if (m === 'DELETE' && parts.length === 3 && parts[1] === 'doctors') return runController(request, { id: parts[2] }, adminCtrl.deleteDoctor, { auth });

    if (m === 'POST' && path === '/admin/facilities') return runController(request, {}, adminCtrl.createFacility, { auth });
    if (m === 'PUT' && parts.length === 3 && parts[1] === 'facilities') return runController(request, { id: parts[2] }, adminCtrl.updateFacility, { auth });
    if (m === 'DELETE' && parts.length === 3 && parts[1] === 'facilities') return runController(request, { id: parts[2] }, adminCtrl.deleteFacility, { auth });

    if (m === 'POST' && path === '/admin/schedule') return runController(request, {}, adminCtrl.createSchedule, { auth });
    if (m === 'PUT' && parts.length === 3 && parts[1] === 'schedule') return runController(request, { id: parts[2] }, adminCtrl.updateSchedule, { auth });
    if (m === 'DELETE' && parts.length === 3 && parts[1] === 'schedule') return runController(request, { id: parts[2] }, adminCtrl.deleteSchedule, { auth });

    if (m === 'POST' && path === '/admin/notices') return runController(request, {}, adminCtrl.createNotice, { auth });
    if (m === 'PUT' && parts.length === 3 && parts[1] === 'notices') return runController(request, { id: parts[2] }, adminCtrl.updateNotice, { auth });
    if (m === 'DELETE' && parts.length === 3 && parts[1] === 'notices') return runController(request, { id: parts[2] }, adminCtrl.deleteNotice, { auth });

    if (m === 'GET' && path === '/admin/inquiries') return runController(request, {}, adminCtrl.getInquiries, { auth });
    if (m === 'PATCH' && parts.length === 3 && parts[1] === 'inquiries') return runController(request, { id: parts[2] }, adminCtrl.updateInquiryStatus, { auth });
    if (m === 'DELETE' && parts.length === 3 && parts[1] === 'inquiries') return runController(request, { id: parts[2] }, adminCtrl.deleteInquiry, { auth });

    if (m === 'GET' && path === '/admin/patients') return runController(request, {}, adminCtrl.getPatients, { auth });

    if (m === 'GET' && path === '/admin/cases') return runController(request, {}, caseCtrl.getAdminCases, { auth });
    if (m === 'POST' && path === '/admin/cases') return runController(request, {}, caseCtrl.createCase, { auth });
    if (m === 'PUT' && parts.length === 3 && parts[1] === 'cases') return runController(request, { id: parts[2] }, caseCtrl.updateAdminCase, { auth });
    if (m === 'DELETE' && parts.length === 3 && parts[1] === 'cases') return runController(request, { id: parts[2] }, caseCtrl.deleteAdminCase, { auth });

    if (m === 'GET' && path === '/admin/medicines') return runController(request, {}, pharmacyCtrl.getMedicines, { auth });
    if (m === 'POST' && path === '/admin/medicines') return runController(request, {}, pharmacyCtrl.createMedicine, { auth });
    if (m === 'PUT' && parts.length === 3 && parts[1] === 'medicines') return runController(request, { id: parts[2] }, pharmacyCtrl.updateMedicine, { auth });
    if (m === 'DELETE' && parts.length === 3 && parts[1] === 'medicines') return runController(request, { id: parts[2] }, pharmacyCtrl.deleteMedicine, { auth });
    if (m === 'GET' && path === '/admin/pharmacy-sales') return runController(request, {}, pharmacyCtrl.getSales, { auth });
    if (m === 'POST' && path === '/admin/pharmacy-sales') return runController(request, {}, pharmacyCtrl.createSale, { auth });

    if (m === 'GET' && path === '/admin/bills') return runController(request, {}, billingCtrl.getBills, { auth });
    if (m === 'POST' && path === '/admin/bills') return runController(request, {}, billingCtrl.createBill, { auth });
    if (m === 'PUT' && parts.length === 3 && parts[1] === 'bills') return runController(request, { id: parts[2] }, billingCtrl.updateBill, { auth });
    if (m === 'DELETE' && parts.length === 3 && parts[1] === 'bills') return runController(request, { id: parts[2] }, billingCtrl.deleteBill, { auth });
    if (m === 'POST' && parts.length === 4 && parts[1] === 'bills' && parts[3] === 'recover') {
      return runController(request, { id: parts[2] }, billingCtrl.recoverPayment, { auth });
    }

    if (m === 'GET' && path === '/admin/staff') return runController(request, {}, staffCtrl.getStaff, { auth });
    if (m === 'POST' && path === '/admin/staff') return runController(request, {}, staffCtrl.createStaff, { auth });
    if (m === 'PUT' && parts.length === 3 && parts[1] === 'staff') return runController(request, { id: parts[2] }, staffCtrl.updateStaff, { auth });
    if (m === 'DELETE' && parts.length === 3 && parts[1] === 'staff') return runController(request, { id: parts[2] }, staffCtrl.deleteStaff, { auth });
    if (m === 'POST' && parts.length === 4 && parts[1] === 'staff' && parts[3] === 'advance') {
      return runController(request, { id: parts[2] }, staffCtrl.giveAdvance, { auth });
    }
    if (m === 'POST' && path === '/admin/salaries/pay') return runController(request, {}, staffCtrl.paySalary, { auth });

    if (m === 'GET' && path === '/admin/accounts/ledger') return runController(request, {}, accountsCtrl.getLedger, { auth });
    if (m === 'POST' && path === '/admin/accounts/ledger') return runController(request, {}, accountsCtrl.createLedgerEntry, { auth });
    if (m === 'PUT' && parts.length === 4 && parts[1] === 'accounts' && parts[2] === 'ledger') {
      return runController(request, { id: parts[3] }, accountsCtrl.updateLedgerEntry, { auth });
    }
    if (m === 'DELETE' && parts.length === 4 && parts[1] === 'accounts' && parts[2] === 'ledger') {
      return runController(request, { id: parts[3] }, accountsCtrl.deleteLedgerEntry, { auth });
    }
    if (m === 'GET' && path === '/admin/accounts/summary') return runController(request, {}, accountsCtrl.getSummary, { auth });

    if (m === 'GET' && path === '/admin/cache/stats') return runController(request, {}, adminCtrl.getCacheStats, { auth });
    if (m === 'POST' && path === '/admin/cache/clear') return runController(request, {}, adminCtrl.clearCache, { auth });
  }

  return NextResponse.json({ error: `API route not found: ${m} /api${path}` }, { status: 404 });
}

export const GET = dispatch;
export const POST = dispatch;
export const PUT = dispatch;
export const PATCH = dispatch;
export const DELETE = dispatch;
