'use client';

import React from 'react';
import { useLanguage } from '@/lib/i18n';
import { useHospitalInfo } from '@/lib/useHospitalData';
import { MapPin, Phone, Clock, ExternalLink, Star } from 'lucide-react';

export default function ContactPage() {
  const { lang, pick } = useLanguage();
  const { data: info } = useHospitalInfo();

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-8 space-y-6">
      <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900">
        {lang === 'gu' ? 'સંપર્ક અને હોસ્પિટલનું સરનામું' : 'Contact & Location Map'}
      </h1>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-4">
          <div className="flex items-start gap-3">
            <MapPin className="w-5 h-5 text-teal-600 shrink-0 mt-1" />
            <div>
              <div className="font-bold text-slate-900">{lang === 'gu' ? 'સરનામું' : 'Hospital Address'}</div>
              <p className="text-sm text-slate-600 mt-1">
                {pick(info?.addressEn, info?.addressGu) ||
                  'Railway Station Road, Opposite Narshi Bhavan, Near Parag Guest House, Yogeshwar Nagar, Khambhalia, Gujarat 361305'}
              </p>
            </div>
          </div>

          <div className="flex items-start gap-3">
            <Phone className="w-5 h-5 text-teal-600 shrink-0 mt-1" />
            <div>
              <div className="font-bold text-slate-900">24x7 Helpline Phone</div>
              <a href="tel:07984060653" className="text-lg font-extrabold text-teal-700">
                079840 60653
              </a>
            </div>
          </div>

          <div className="flex items-start gap-3">
            <Clock className="w-5 h-5 text-emerald-600 shrink-0 mt-1" />
            <div>
              <div className="font-bold text-slate-900">Working Hours</div>
              <p className="text-sm text-emerald-700 font-semibold">Open 24 Hours (Mon - Sun)</p>
            </div>
          </div>

          <div className="pt-2 flex flex-wrap gap-3">
            <a
              href={info?.googleMapsUrl || 'https://maps.google.com/?q=Shivalik+Hospital+Khambhalia+Gujarat'}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 bg-teal-600 hover:bg-teal-700 text-white text-xs font-bold px-4 py-2.5 rounded-xl"
            >
              Google Maps <ExternalLink className="w-3.5 h-3.5" />
            </a>
            <a
              href={
                info?.justdialUrl ||
                'https://www.justdial.com/Khambhalia/Shivalik-Hospital-Near-Parag-Guest-House-Opposite-Railway-Station-Station-Road/9999PX288-X288-230717162340-I6D4_BZDET'
              }
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 bg-amber-100 hover:bg-amber-200 text-amber-900 text-xs font-bold px-4 py-2.5 rounded-xl"
            >
              <Star className="w-3.5 h-3.5 fill-amber-500 text-amber-500" />
              Justdial (4.5 ★ / 41 Reviews)
            </a>
          </div>
        </div>

        <div className="group bg-white rounded-3xl border border-slate-200 p-4 shadow-sm overflow-hidden box-animate animate-box-in">
          <div className="rounded-2xl overflow-hidden h-64 bg-slate-100">
            <img
              src="/images/hospital/hospital-front.webp"
              alt="Shivalik Hospital Jamkhambhaliya"
              className="w-full h-full object-cover object-center img-zoom"
            />
          </div>
          <p className="text-xs text-slate-500 mt-3 text-center">
            {lang === 'gu'
              ? 'શિવાલિક હોસ્પિટલ — રેલ્વે સ્ટેશન રોડ, નરશી ભવનની સામે, જામખંભાળિયા'
              : 'Shivalik Hospital — Station Road, Opp. Narshi Bhavan, Khambhalia'}
          </p>
        </div>
      </div>
    </div>
  );
}
