'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useLanguage } from '@/lib/i18n';
import { useHospitalInfo, useHospitalStats, usePublicResource, useTodaySchedule } from '@/lib/useHospitalData';
import {
  Activity,
  CalendarPlus,
  PhoneCall,
  ShieldCheck,
  Pill,
  Stethoscope,
  Clock,
  Star,
  ArrowRight,
  MapPin,
  Bell,
  Camera,
  X,
  ChevronLeft,
  ChevronRight,
  HeartPulse,
  CheckCircle2,
} from 'lucide-react';

const HOSPITAL_TOUR_PHOTOS = [
  { src: '/images/hospital/hospital-front.webp', labelEn: 'Shivalik Hospital Exterior', labelGu: 'શિવાલિક હોસ્પિટલ — મુખ્ય બિલ્ડિંગ' },
  { src: '/images/hospital/hospital-icu-ward.webp', labelEn: '24x7 ICU & Critical Care Ward', labelGu: 'આઈ.સી.યુ. અને ઈમરજન્સી વોર્ડ' },
  { src: '/images/hospital/hospital-reception-desk.webp', labelEn: 'Front Reception & Helpdesk', labelGu: 'રિસેપ્શન અને કેસ રજિસ્ટ્રેશન કાઉન્ટર' },
  { src: '/images/hospital/hospital-waiting-medical.webp', labelEn: 'Waiting Hall & Medical Store', labelGu: 'વેઇટિંગ હૉલ અને મેડિકલ સ્ટોર' },
  { src: '/images/hospital/hospital-corridor-ot.webp', labelEn: 'Modular OT & Surgical Passage', labelGu: 'ઓપરેશન થિયેટર અને કોરિડોર' },
  { src: '/images/hospital/hospital-waiting-patients.webp', labelEn: 'Family & Patient Lounge', labelGu: 'દર્દી અને પરિવાર વેઇટિંગ એરિયા' },
  { src: '/images/hospital/hospital-opd-lounge.webp', labelEn: 'OPD Registration Hall', labelGu: 'ઓ.પી.ડી. અને પૂછપરછ વિભાગ' },
  { src: '/images/hospital/hospital-waiting-wide.webp', labelEn: 'Spacious Seating Area', labelGu: 'વિશાળ બેઠક વ્યવસ્થા' },
  { src: '/images/hospital/hospital-ward-corridor.webp', labelEn: 'Indoor Rooms & Ward Wing', labelGu: 'ઈનડોર રૂમ અને વોર્ડ વિભાગ' },
  { src: '/images/hospital/hospital-helpdesk-view.webp', labelEn: 'Reception Desk View', labelGu: 'ફેમિલી ફ્રન્ટ હેલ્પડેસ્ક' },
];

const OPENING_PHOTOS = [2, 3, 4, 5, 6, 9, 10, 11, 12].map((n) => `/images/opening/opening-${n}.webp`);

const SURGICAL_HIGHLIGHTS = [
  { en: 'Laser Piles / Fissure / Fistula', gu: 'લેઝરથી હરસ - મસા - ભગંદર' },
  { en: 'Laparoscopic Appendix', gu: 'દૂરબીનથી એપેન્ડીક્ષ' },
  { en: 'Gallbladder Stones', gu: 'પિતાશયની પથરી' },
  { en: 'GI Endoscopy', gu: 'દૂરબીનથી આંતરડાની તપાસ' },
  { en: 'Endourology (Kidney Stones)', gu: 'પથરીના દૂરબીનથી ઓપરેશન' },
  { en: 'Hernia / Thyroid / Prostate', gu: 'સારણગાંઠ / થાયરોઇડ / પ્રોસ્ટેટ' },
  { en: 'Hysterectomy (Uterus)', gu: 'ગર્ભાશયની કોથળીના ઓપરેશન' },
  { en: 'Diabetic Foot & Trauma Care', gu: 'ડાયાબિટીસ પગના સડા અને ટ્રોમા' },
];

export default function HomePage() {
  const { lang, dict, pick } = useLanguage();
  const { data: info } = useHospitalInfo();
  const { data: stats } = useHospitalStats();
  const { data: todayData } = useTodaySchedule();
  const { data: facilities = [] } = usePublicResource<any[]>('facilities', '/facilities');
  const { data: notices = [] } = usePublicResource<any[]>('notices', '/notices');
  const [lightbox, setLightbox] = useState<{ list: string[]; idx: number } | null>(null);

  return (
    <div className="space-y-12 sm:space-y-16 pb-10 w-full min-w-0">
      {/* Hero Section */}
      <section className="relative overflow-hidden bg-gradient-to-br from-slate-950 via-teal-950 to-emerald-950 text-white">
        {/* Ambient Decorative Glows */}
        <div className="pointer-events-none absolute -top-24 -right-24 w-80 h-80 rounded-full bg-teal-500/20 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-24 -left-24 w-72 h-72 rounded-full bg-emerald-500/15 blur-3xl" />

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 pt-8 pb-20 sm:py-16 lg:py-20 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-7 space-y-5 animate-fade-up min-w-0">
            <div className="inline-flex items-center gap-2 bg-amber-400/20 border border-amber-300/40 text-amber-200 px-3 py-1 rounded-full text-[11px] sm:text-xs font-bold backdrop-blur-sm">
              <ShieldCheck className="w-4 h-4 text-amber-300 shrink-0" />
              <span>{dict.ayushmanBadge}</span>
            </div>

            <h1 className="text-2xl sm:text-4xl lg:text-[42px] font-extrabold leading-tight tracking-tight">
              {pick(info?.nameEn, info?.nameGu) || dict.hospitalName}
            </h1>
            <p className="text-sm sm:text-base text-teal-100/90 leading-relaxed max-w-2xl">
              {pick(info?.taglineEn, info?.taglineGu) || dict.tagline}
            </p>

            <div className="flex flex-wrap items-center gap-2.5 text-xs sm:text-sm text-slate-200">
              <span className="inline-flex items-center gap-1.5 bg-white/10 backdrop-blur-sm border border-white/10 px-3 py-1.5 rounded-xl">
                <MapPin className="w-4 h-4 text-teal-300 shrink-0" />
                <span className="truncate max-w-[260px] sm:max-w-none">
                  {pick(info?.landmarkEn, info?.landmarkGu) || 'Railway Station Road, Khambhalia'}
                </span>
              </span>
              <span className="inline-flex items-center gap-1.5 bg-amber-500/20 border border-amber-400/30 text-amber-200 px-3 py-1.5 rounded-xl font-bold">
                <Star className="w-4 h-4 fill-amber-300 text-amber-300 shrink-0" />
                4.5 ★ (41 Reviews)
              </span>
            </div>

            <div className="flex flex-wrap gap-3 pt-2">
              <Link
                href="/book-case"
                className="inline-flex items-center gap-2 bg-gradient-to-r from-teal-400 to-emerald-400 hover:from-teal-300 hover:to-emerald-300 text-slate-950 font-extrabold px-5 py-3 rounded-2xl shadow-lg shadow-teal-500/25 transition active:scale-95 text-xs sm:text-sm"
              >
                <CalendarPlus className="w-4 h-4" />
                {dict.common.bookCaseCta}
              </Link>
              <a
                href="tel:07984060653"
                className="inline-flex items-center gap-2 bg-gradient-to-r from-red-600 to-rose-600 hover:from-red-500 hover:to-rose-500 text-white font-extrabold px-5 py-3 rounded-2xl shadow-lg shadow-red-600/30 transition active:scale-95 text-xs sm:text-sm"
              >
                <PhoneCall className="w-4 h-4" />
                {dict.common.callNow}: 079840 60653
              </a>
              <Link
                href="/ayushman"
                className="inline-flex items-center gap-2 bg-white/10 hover:bg-white/20 border border-white/15 text-white font-bold px-4 py-3 rounded-2xl transition text-xs sm:text-sm"
              >
                PMJAY-MA {lang === 'gu' ? 'માહિતી' : 'Care'}
              </Link>
            </div>
          </div>

          <div className="lg:col-span-5 grid grid-cols-2 gap-3 animate-fade-up-delay-1 min-w-0">
            <div className="col-span-2 relative aspect-[16/10] sm:aspect-[16/9] rounded-3xl overflow-hidden border border-white/20 shadow-2xl bg-slate-800 group box-animate">
              <img
                src="/images/hospital/hospital-front.webp"
                alt="Shivalik Hospital Khambhalia"
                className="w-full h-full object-cover object-center img-zoom"
              />
              <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-slate-950/90 via-slate-950/40 to-transparent p-3.5 flex items-center justify-between">
                <div className="text-xs font-bold text-white">
                  {lang === 'gu' ? 'શિવાલિક હોસ્પિટલ — જામખંભાળિયા' : 'Shivalik Hospital — Khambhalia'}
                </div>
                <span className="text-[10px] font-extrabold bg-emerald-500 text-slate-950 px-2.5 py-0.5 rounded-full shadow">
                  24x7 OPEN
                </span>
              </div>
            </div>

            <Link
              href="/doctors"
              className="group rounded-2xl overflow-hidden border border-white/25 bg-white/95 p-2 sm:p-2.5 flex items-center gap-2 sm:gap-2.5 text-slate-900 shadow-lg hover:bg-white hover:border-teal-300 box-animate"
            >
              <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-xl overflow-hidden shrink-0 border border-teal-200 bg-slate-100">
                <img
                  src="/images/dr-prakash-dharaviya.jpg"
                  alt="Dr. Prakash K. Dharaviya"
                  className="w-full h-full object-cover object-top img-zoom"
                />
              </div>
              <div className="min-w-0">
                <div className="text-[11px] sm:text-xs font-extrabold leading-tight sm:truncate group-hover:text-teal-700 transition-colors">
                  {lang === 'gu' ? 'ડૉ. પ્રકાશ ધારવિયા' : 'Dr. Prakash Dharaviya'}
                </div>
                <div className="text-[10px] text-teal-700 font-bold truncate mt-0.5">MBBS, M.S., FMAS, FIAGES</div>
              </div>
            </Link>

            <Link
              href="/doctors"
              className="group rounded-2xl overflow-hidden border border-white/25 bg-white/95 p-2 sm:p-2.5 flex items-center gap-2 sm:gap-2.5 text-slate-900 shadow-lg hover:bg-white hover:border-indigo-300 box-animate"
            >
              <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-xl overflow-hidden shrink-0 border border-indigo-200 bg-slate-100">
                <img
                  src="/images/dr-vanita-dharaviya.jpg"
                  alt="Dr. Vanita P. Dharaviya"
                  className="w-full h-full object-cover object-top img-zoom"
                />
              </div>
              <div className="min-w-0">
                <div className="text-[11px] sm:text-xs font-extrabold leading-tight sm:truncate group-hover:text-indigo-700 transition-colors">
                  {lang === 'gu' ? 'ડૉ. વનિતા પી. ધારવિયા' : 'Dr. Vanita P. Dharaviya'}
                </div>
                <div className="text-[10px] text-teal-700 font-bold truncate mt-0.5">MBBS, M.D., FIPM, Anaesthesia</div>
              </div>
            </Link>
          </div>
        </div>
      </section>

      {/* Live Impact Counters */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 -mt-14 sm:-mt-16 relative z-10 animate-fade-up-delay-2">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-5">
          {[
            {
              label: dict.stats.operations,
              value: (stats?.successfulOperations ?? 2840).toLocaleString('en-IN') + '+',
              icon: Activity,
              accent: 'from-teal-500 to-emerald-600',
              soft: 'text-teal-700 bg-teal-50 ring-teal-100',
            },
            {
              label: dict.stats.dailyMedicine,
              value: (stats?.dailyMedicineRecipients ?? 86).toLocaleString('en-IN'),
              icon: Pill,
              accent: 'from-emerald-500 to-green-600',
              soft: 'text-emerald-700 bg-emerald-50 ring-emerald-100',
            },
            {
              label: dict.stats.totalMedicine,
              value: (stats?.totalMedicineRecipients ?? 38400).toLocaleString('en-IN') + '+',
              icon: HeartPulse,
              accent: 'from-blue-500 to-indigo-600',
              soft: 'text-blue-700 bg-blue-50 ring-blue-100',
            },
            {
              label: dict.stats.totalOpd,
              value: (stats?.totalOpdPatients ?? 46200).toLocaleString('en-IN') + '+',
              icon: Stethoscope,
              accent: 'from-violet-500 to-purple-600',
              soft: 'text-indigo-700 bg-indigo-50 ring-indigo-100',
            },
          ].map((c, idx) => {
            const Icon = c.icon;
            return (
              <div
                key={idx}
                className="relative overflow-hidden bg-white rounded-2xl sm:rounded-3xl border border-slate-200/90 shadow-lg p-4 sm:p-5 card-hover"
              >
                <div className={`h-1 w-12 rounded-full bg-gradient-to-r ${c.accent} mb-3`} />
                <div className={`w-10 h-10 rounded-xl ${c.soft} ring-1 flex items-center justify-center mb-2.5`}>
                  <Icon className="w-5 h-5" />
                </div>
                <div className="text-xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">{c.value}</div>
                <div className="text-[11px] sm:text-sm text-slate-600 font-semibold mt-0.5 leading-snug">{c.label}</div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Specialized Surgeries & Services Ribbon */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="bg-gradient-to-r from-teal-50 via-white to-emerald-50 rounded-3xl border border-teal-200/70 p-5 sm:p-7 shadow-sm">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
            <div>
              <h2 className="text-lg sm:text-2xl font-extrabold text-slate-900">
                {lang === 'gu' ? 'ઉપલબ્ધ સ્પેશિયાલિટી સારવાર અને ઓપરેશન' : 'Specialized Laparoscopic & Laser Treatments'}
              </h2>
              <p className="text-xs sm:text-sm text-slate-600 mt-0.5">
                {lang === 'gu'
                  ? 'એન્ડોસ્કોપી · લેપ્રોસ્કોપી · એન્ડોયુરોલોજી · ૨૪x૭ સર્જિકલ અને ટ્રોમા ઈમરજન્સી'
                  : 'Endoscopy · Laparoscopy · Endourology · 24x7 Surgical & Polytrauma Care'}
              </p>
            </div>
            <Link
              href="/book-case"
              className="text-xs font-extrabold text-teal-700 hover:text-teal-900 inline-flex items-center gap-1 bg-white px-3.5 py-2 rounded-xl border border-teal-200 shadow-sm"
            >
              {lang === 'gu' ? 'તપાસ માટે કેસ બુક કરો' : 'Book Consultation'} <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
            {SURGICAL_HIGHLIGHTS.map((item, i) => (
              <div
                key={i}
                style={{ animationDelay: `${i * 55}ms` }}
                className="flex items-center gap-2 bg-white px-3.5 py-2.5 rounded-xl border border-slate-200/80 hover:border-teal-300 hover:bg-teal-50/40 text-xs sm:text-sm font-semibold text-slate-800 shadow-xs box-animate animate-box-in"
              >
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                <span>{lang === 'gu' ? item.gu : item.en}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Featured Chief Doctors Section (Dr. Prakash & Dr. Vanita Dharaviya) */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-xl sm:text-2xl font-extrabold text-slate-900 flex items-center gap-2">
              <Stethoscope className="w-6 h-6 text-teal-600" />
              {lang === 'gu' ? 'અમારા મુખ્ય નિષ્ણાત ડૉક્ટર્સ' : 'Our Chief Hospital Specialists'}
            </h2>
            <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
              {lang === 'gu'
                ? 'જનરલ & લેપ્રોસ્કોપિક સર્જરી અને એનેસ્થેસિયા & I.C.U. ક્રિટિકલ કેર ટીમ'
                : 'Dedicated General & Laparoscopic Surgery and Anaesthesia & ICU Team'}
            </p>
          </div>
          <Link href="/doctors" className="text-xs sm:text-sm font-bold text-teal-700 hover:underline">
            {dict.common.viewAll} →
          </Link>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          {/* Dr. Prakash K. Dharaviya (Parmar) */}
          <div className="group bg-gradient-to-br from-blue-950 via-slate-900 to-teal-950 text-white rounded-3xl p-5 sm:p-6 shadow-xl border border-blue-800/40 hover:border-teal-400/60 card-hover animate-box-in flex flex-col sm:flex-row items-center sm:items-start gap-5">
            <div className="w-32 h-36 sm:w-36 sm:h-40 rounded-2xl overflow-hidden bg-white p-1 shadow-lg shrink-0">
              <div className="w-full h-full rounded-xl overflow-hidden bg-slate-100">
                <img
                  src="/images/dr-prakash-dharaviya.jpg"
                  alt="Dr. Prakash K. Dharaviya (Parmar)"
                  className="w-full h-full object-cover object-top img-zoom"
                />
              </div>
            </div>
            <div className="space-y-2 text-center sm:text-left min-w-0">
              <span className="inline-block text-[10px] font-extrabold uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-teal-400/20 text-teal-200 border border-teal-400/30">
                {lang === 'gu' ? 'જનરલ અને લેપ્રોસ્કોપિક સર્જન' : 'General & Laparoscopic Surgeon'}
              </span>
              <h3 className="text-xl sm:text-2xl font-extrabold text-white leading-snug">
                {lang === 'gu' ? 'ડૉ. પ્રકાશ કે. ધારવિયા (પરમાર)' : 'Dr. Prakash K. Dharaviya (Parmar)'}
              </h3>
              <div className="text-xs sm:text-sm font-extrabold text-amber-300">
                MBBS, M.S., FMAS, FIAGES
              </div>
              <p className="text-xs text-slate-200 leading-relaxed">
                {lang === 'gu'
                  ? 'જનરલ & લેપ્રોસ્કોપિક સર્જન · ભૂતપૂર્વ સર્જન જી.જી. હોસ્પિટલ - જામનગર અને જનરલ હોસ્પિટલ - જામખંભાળિયા'
                  : 'General, Laparoscopic & Endoscopic Surgeon · Ex-Surgeon G.G. Hospital Jamnagar & General Hospital Jamkhambhaliya'}
              </p>
              <div className="pt-1 flex flex-wrap justify-center sm:justify-start gap-2">
                <Link
                  href="/book-case"
                  className="bg-teal-500 hover:bg-teal-400 text-slate-950 font-extrabold text-xs px-3.5 py-1.5 rounded-xl transition"
                >
                  {dict.common.bookCaseCta}
                </Link>
              </div>
            </div>
          </div>

          {/* Dr. Vanita P. Dharaviya */}
          <div className="group bg-gradient-to-br from-blue-950 via-slate-900 to-indigo-950 text-white rounded-3xl p-5 sm:p-6 shadow-xl border border-indigo-800/40 hover:border-indigo-400/60 card-hover animate-box-in flex flex-col sm:flex-row items-center sm:items-start gap-5">
            <div className="w-32 h-36 sm:w-36 sm:h-40 rounded-2xl overflow-hidden bg-white p-1 shadow-lg shrink-0">
              <div className="w-full h-full rounded-xl overflow-hidden bg-slate-100">
                <img
                  src="/images/dr-vanita-dharaviya.jpg"
                  alt="Dr. Vanita P. Dharaviya"
                  className="w-full h-full object-cover object-top img-zoom"
                />
              </div>
            </div>
            <div className="space-y-2 text-center sm:text-left min-w-0">
              <span className="inline-block text-[10px] font-extrabold uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-indigo-400/20 text-indigo-200 border border-indigo-400/30">
                {lang === 'gu' ? 'શીશી સુંઘાડવાના & I.C.U. સ્પેશ્યાલીસ્ટ' : 'Anaesthesia & I.C.U. Specialist'}
              </span>
              <h3 className="text-xl sm:text-2xl font-extrabold text-white leading-snug">
                {lang === 'gu' ? 'ડૉ. વનિતા પી. ધારવિયા' : 'Dr. Vanita P. Dharaviya'}
              </h3>
              <div className="text-xs sm:text-sm font-extrabold text-amber-300">
                MBBS, M.D., FIPM, Anaesthesia
              </div>
              <p className="text-xs text-slate-200 leading-relaxed">
                {lang === 'gu'
                  ? 'શીશી સુંઘાડવાના (Anaesthesia) & I.C.U. સ્પેશ્યાલીસ્ટ — ક્રિટિકલ કેર, ઈમરજન્સી અને પેઈન મેનેજમેન્ટ નિષ્ણાત'
                  : 'Anaesthesia & I.C.U. Specialist — Critical Care, Surgical Anaesthesia & Pain Management'}
              </p>
              <div className="pt-1 flex flex-wrap justify-center sm:justify-start gap-2">
                <Link
                  href="/book-case"
                  className="bg-amber-400 hover:bg-amber-300 text-slate-950 font-extrabold text-xs px-3.5 py-1.5 rounded-xl transition"
                >
                  {dict.common.bookCaseCta}
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Today's Schedule + Notices */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 bg-white rounded-3xl border border-slate-200 p-5 sm:p-6 shadow-sm min-w-0">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-base sm:text-lg font-extrabold text-slate-900 flex items-center gap-2">
              <Clock className="w-5 h-5 text-teal-600" />
              {lang === 'gu'
                ? `આજનું શેડ્યૂલ (${todayData?.dayOfWeek || 'TODAY'})`
                : `Today's Schedule (${todayData?.dayOfWeek || 'TODAY'})`}
            </h2>
            <Link href="/schedule" className="text-xs font-bold text-teal-700 hover:underline inline-flex items-center gap-1">
              {dict.common.viewAll} <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
          <div className="space-y-3">
            {(todayData?.schedules || []).slice(0, 4).map((slot: any) => (
              <div
                key={slot.id}
                className="flex flex-wrap items-center justify-between gap-2 p-3.5 rounded-2xl bg-slate-50 hover:bg-teal-50/50 border border-slate-100 transition"
              >
                <div className="min-w-0">
                  <div className="font-bold text-sm text-slate-900">
                    {pick(slot.department?.nameEn, slot.department?.nameGu)}
                  </div>
                  <div className="text-xs text-slate-600 mt-0.5">
                    {pick(slot.doctor?.nameEn, slot.doctor?.nameGu)} · {slot.roomNumber}
                  </div>
                </div>
                <div className="text-right">
                  <span className="inline-block px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-teal-100 text-teal-800">
                    {slot.sessionType}
                  </span>
                  <div className="text-xs font-bold text-slate-700 mt-1">
                    {slot.startTime} – {slot.endTime}
                  </div>
                </div>
              </div>
            ))}
            {(!todayData?.schedules || todayData.schedules.length === 0) && (
              <p className="text-sm text-slate-500">24x7 Emergency &amp; Trauma Care Open.</p>
            )}
          </div>
        </div>

        <div className="lg:col-span-5 bg-white rounded-3xl border border-slate-200 p-5 sm:p-6 shadow-sm min-w-0">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-base sm:text-lg font-extrabold text-slate-900 flex items-center gap-2">
              <Bell className="w-5 h-5 text-amber-600" />
              {lang === 'gu' ? 'હોસ્પિટલ જાહેરાતો અને કેમ્પ' : 'Hospital Notices & Camps'}
            </h2>
            <Link href="/notices" className="text-xs font-bold text-teal-700 hover:underline">
              {dict.common.viewAll}
            </Link>
          </div>
          <div className="space-y-3">
            {notices.slice(0, 3).map((n: any) => (
              <div key={n.id} className="p-3.5 rounded-2xl bg-amber-50/70 border border-amber-200/80 card-hover">
                <div className="text-xs sm:text-sm font-bold text-slate-900">{pick(n.titleEn, n.titleGu)}</div>
                <div className="text-xs text-slate-600 mt-1 line-clamp-2">{pick(n.contentEn, n.contentGu)}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Key Facilities & Visual Showcase */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 space-y-5">
        <div className="flex items-center justify-between">
          <h2 className="text-xl sm:text-2xl font-extrabold text-slate-900">
            {lang === 'gu' ? 'હોસ્પિટલની મુખ્ય સુવિધાઓ' : 'Hospital Facilities & Care Units'}
          </h2>
          <Link href="/facilities" className="text-xs sm:text-sm font-bold text-teal-700 hover:underline">
            {dict.common.viewAll} →
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {facilities.slice(0, 6).map((f: any) => (
            <div key={f.id} className="bg-white rounded-3xl border border-slate-200 p-5 shadow-sm card-hover">
              <div className="flex items-center justify-between gap-2 mb-2.5">
                <span className="text-[11px] font-extrabold uppercase px-2.5 py-0.5 rounded-full bg-teal-50 text-teal-700">
                  {f.category}
                </span>
                {f.is24x7 && (
                  <span className="text-[11px] font-extrabold px-2.5 py-0.5 rounded-full bg-red-50 text-red-700 animate-pulse">
                    24x7
                  </span>
                )}
              </div>
              <h3 className="font-bold text-slate-900 text-base">{pick(f.titleEn, f.titleGu)}</h3>
              <p className="text-xs text-slate-600 mt-1.5 leading-relaxed">{pick(f.descriptionEn, f.descriptionGu)}</p>
              <div className="text-[11px] font-semibold text-slate-500 mt-3">{f.timingText}</div>
            </div>
          ))}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5 pt-2">
          <div className="group bg-white rounded-3xl border border-slate-200 hover:border-teal-300 overflow-hidden shadow-sm grid grid-cols-1 sm:grid-cols-2 card-hover animate-box-in">
            <div className="relative h-52 sm:h-full min-h-[190px] overflow-hidden bg-slate-100">
              <img src="/images/hospital/hospital-icu-ward.webp" alt="ICU & Critical Care Ward" className="w-full h-full object-cover object-center img-zoom" />
            </div>
            <div className="p-5 flex flex-col justify-center">
              <div className="text-xs font-extrabold text-teal-700 uppercase">24x7 OT &amp; ICU</div>
              <h3 className="font-extrabold text-slate-900 text-base mt-1">
                {lang === 'gu' ? 'આધુનિક ઑપરેશન થિયેટર અને ICU' : 'Modular Laser OT & Critical Care ICU'}
              </h3>
              <p className="text-xs text-slate-600 mt-1.5 leading-relaxed">
                {lang === 'gu' ? 'દૂરબીન અને લેઝર સર્જરી તથા ૨૪ કલાક ICU દેખરેખ.' : 'HD Laparoscopy, Endoscopy & 24-Hour ICU monitoring.'}
              </p>
            </div>
          </div>
          <div className="group bg-white rounded-3xl border border-slate-200 hover:border-emerald-300 overflow-hidden shadow-sm grid grid-cols-1 sm:grid-cols-2 card-hover animate-box-in">
            <div className="relative h-52 sm:h-full min-h-[190px] overflow-hidden bg-slate-100">
              <img src="/images/hospital/hospital-waiting-medical.webp" alt="Hospital Medical Store & Waiting" className="w-full h-full object-cover object-center img-zoom" />
            </div>
            <div className="p-5 flex flex-col justify-center">
              <div className="text-xs font-extrabold text-emerald-700 uppercase">In-House Pharmacy &amp; Lounge</div>
              <h3 className="font-extrabold text-slate-900 text-base mt-1">
                {lang === 'gu' ? 'હોસ્પિટલ મેડિકલ સ્ટોર અને વેઇટિંગ હૉલ' : '24-Hour Medical Store & Waiting Area'}
              </h3>
              <p className="text-xs text-slate-600 mt-1.5 leading-relaxed">
                {lang === 'gu' ? 'તમામ ઓપરેશન અને OPD દવાઓ તથા પરિવારજનો માટે વિશાળ બેઠક વ્યવસ્થા.' : 'Complete surgical & prescription medicines on-site with comfortable seating.'}
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Inside Shivalik Hospital Photo Showcase */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-xl sm:text-2xl font-extrabold text-slate-900 flex items-center gap-2">
              <Camera className="w-6 h-6 text-teal-600" />
              {lang === 'gu' ? 'શિવાલિક હોસ્પિટલ — પરિસર, વોર્ડ અને ICU ઝલક' : 'Inside Shivalik Hospital — Facilities & Wards'}
            </h2>
            <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
              {lang === 'gu' ? 'ફોટો મોટો જોવા માટે કોઈપણ ફોટો પર ક્લિક કરો.' : 'Tap any photo to inspect full hospital facility view.'}
            </p>
          </div>
          <span className="text-xs font-extrabold bg-emerald-50 border border-emerald-200 text-emerald-800 px-3 py-1 rounded-full">
            {HOSPITAL_TOUR_PHOTOS.length} Real Photos
          </span>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-3">
          {HOSPITAL_TOUR_PHOTOS.map((item, idx) => (
            <button
              key={item.src}
              type="button"
              style={{ animationDelay: `${idx * 45}ms` }}
              onClick={() => setLightbox({ list: HOSPITAL_TOUR_PHOTOS.map((p) => p.src), idx })}
              className="group relative aspect-[4/3] rounded-2xl overflow-hidden border border-slate-200 hover:border-teal-400 bg-slate-100 shadow-sm box-animate animate-box-in"
            >
              <img
                src={item.src}
                alt={item.labelEn}
                className="w-full h-full object-cover object-center group-hover:scale-110 transition duration-500 ease-out"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-slate-950/75 via-transparent to-transparent flex items-end p-2.5">
                <span className="text-[11px] font-bold text-white line-clamp-1 text-left">
                  {lang === 'gu' ? item.labelGu : item.labelEn}
                </span>
              </div>
            </button>
          ))}
        </div>
      </section>

      {/* Grand Opening Ceremony Gallery */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-xl sm:text-2xl font-extrabold text-slate-900 flex items-center gap-2">
              <Camera className="w-6 h-6 text-teal-600" />
              {lang === 'gu' ? 'શિવાલિક હોસ્પિટલ — ઓપનિંગ સેરેમની ગેલેરી' : 'Shivalik Hospital — Grand Opening Ceremony'}
            </h2>
            <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
              {lang === 'gu' ? 'ફોટો મોટો જોવા માટે કોઈપણ ફોટો પર ક્લિક કરો.' : 'Tap any photo to open full gallery viewer.'}
            </p>
          </div>
          <span className="text-xs font-extrabold bg-teal-50 border border-teal-200 text-teal-800 px-3 py-1 rounded-full">
            {OPENING_PHOTOS.length} Photos
          </span>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3 sm:gap-4">
          {OPENING_PHOTOS.map((src, idx) => (
            <button
              key={src}
              type="button"
              style={{ animationDelay: `${idx * 65}ms` }}
              onClick={() => setLightbox({ list: OPENING_PHOTOS, idx })}
              className="group relative aspect-[4/3] rounded-2xl overflow-hidden border border-slate-200 hover:border-teal-400 bg-slate-100 shadow-sm box-animate animate-box-in"
            >
              <img
                src={src}
                alt={`Shivalik Hospital Opening Photo ${idx + 1}`}
                className="w-full h-full object-cover object-top group-hover:scale-110 transition duration-500 ease-out"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/55 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition duration-300 flex items-end p-2.5">
                <span className="text-[11px] font-bold text-white translate-y-1 group-hover:translate-y-0 transition-transform">
                  Opening #{idx + 1}
                </span>
              </div>
            </button>
          ))}
        </div>
      </section>

      {lightbox !== null && (
        <div
          className="fixed inset-0 z-50 bg-black/90 backdrop-blur-sm flex items-center justify-center p-3 sm:p-6"
          onClick={() => setLightbox(null)}
        >
          <div className="relative max-w-4xl w-full flex items-center justify-center" onClick={(e) => e.stopPropagation()}>
            <button
              type="button"
              onClick={() => setLightbox(null)}
              className="absolute -top-11 right-0 text-white hover:text-amber-300 inline-flex items-center gap-1 text-sm font-bold bg-white/10 px-3 py-1.5 rounded-xl"
            >
              <X className="w-4 h-4" /> Close
            </button>

            <button
              type="button"
              onClick={() => setLightbox({ ...lightbox, idx: (lightbox.idx - 1 + lightbox.list.length) % lightbox.list.length })}
              className="absolute left-2 sm:-left-12 z-10 p-2 rounded-full bg-white/20 hover:bg-white/35 text-white"
              aria-label="Previous photo"
            >
              <ChevronLeft className="w-6 h-6" />
            </button>

            <img
              src={lightbox.list[lightbox.idx]}
              alt="Hospital Photo Full View"
              className="w-full max-h-[80vh] object-contain rounded-2xl bg-black shadow-2xl"
            />

            <button
              type="button"
              onClick={() => setLightbox({ ...lightbox, idx: (lightbox.idx + 1) % lightbox.list.length })}
              className="absolute right-2 sm:-right-12 z-10 p-2 rounded-full bg-white/20 hover:bg-white/35 text-white"
              aria-label="Next photo"
            >
              <ChevronRight className="w-6 h-6" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
