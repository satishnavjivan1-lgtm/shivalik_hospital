const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcryptjs');

const prisma = new PrismaClient();

async function main() {
  console.log('Seeding Shivalik Hospital Jamkhambhaliya database...');

  // 1. Admin User
  const passwordHash = await bcrypt.hash(process.env.ADMIN_PASSWORD || 'admin123', 10);
  await prisma.adminUser.upsert({
    where: { email: process.env.ADMIN_EMAIL || 'admin@shivalik.com' },
    update: { passwordHash },
    create: {
      name: 'Shivalik Admin',
      email: process.env.ADMIN_EMAIL || 'admin@shivalik.com',
      passwordHash,
      role: 'ADMIN',
    },
  });

  // 2. Hospital Info
  const existingInfo = await prisma.hospitalInfo.findFirst();
  if (!existingInfo) {
    await prisma.hospitalInfo.create({
      data: {
        nameEn: 'Shivalik Hospital Jamkhambhaliya',
        nameGu: 'શિવાલિક હોસ્પિટલ, જામખંભાળિયા',
        taglineEn: 'ICU & Trauma Center — General, Laparoscopic & Endoscopic Surgery',
        taglineGu: 'આઈ.સી.યુ. અને ટ્રોમા સેન્ટર — જનરલ, લેપ્રોસ્કોપિક અને એન્ડોસ્કોપિક સર્જરી',
        addressEn: 'Railway Station Road, Opposite Narshi Bhavan, Near Parag Guest House, Yogeshwar Nagar, Khambhalia, Gujarat 361305',
        addressGu: 'રેલ્વે સ્ટેશન રોડ, નરશી ભવનની સામે, પરાગ ગેસ્ટ હાઉસ પાસે, યોગેશ્વર નગર, જામખંભાળિયા, ગુજરાત ૩૬૧૩૦૫',
        landmarkEn: 'Opposite Narshi Bhavan, Station Road, Khambhalia',
        landmarkGu: 'નરશી ભવનની સામે, રેલ્વે સ્ટેશન રોડ, જામખંભાળિયા',
        phonePrimary: '079840 60653',
        isOpen24x7: true,
        rating: 4.5,
        reviewCount: 41,
        justdialUrl: 'https://www.justdial.com/Khambhalia/Shivalik-Hospital-Near-Parag-Guest-House-Opposite-Railway-Station-Station-Road/9999PX288-X288-230717162340-I6D4_BZDET',
        googleMapsUrl: 'https://maps.google.com/?q=Shivalik+Hospital+Railway+Station+Road+Khambhalia+Gujarat+361305',
        ayushmanEnabled: true,
      },
    });
  }

  // 3. Hospital Stats
  const existingStats = await prisma.hospitalStats.findFirst();
  if (!existingStats) {
    await prisma.hospitalStats.create({
      data: {
        successfulOperations: 2840,
        dailyMedicineRecipients: 86,
        monthlyMedicineRecipients: 2150,
        totalMedicineRecipients: 38400,
        totalOpdPatients: 46200,
      },
    });
  }

  // 4. Departments
  const deptData = [
    {
      slug: 'general-laparoscopic-surgery',
      nameEn: 'General & Laparoscopic Surgery',
      nameGu: 'જનરલ અને લેપ્રોસ્કોપિક સર્જરી',
      descriptionEn: 'Advanced laparoscopic, laser & endoscopic surgeries for Appendix, Gallbladder Stones, Piles/Fissure/Fistula, Hernia, Thyroid, Prostate & Abdominal emergencies. Ayushman Bharat (PMJAY-MA) free surgeries available.',
      descriptionGu: 'લેઝર અને દૂરબીનથી એપેન્ડીક્ષ, પિતાશયની પથરી, હરસ-મસા-ભગંદર, સારણગાંઠ, આંતરડા, થાયરોઇડ અને પ્રોસ્ટેટના ઓપરેશન. આયુષ્માન ભારત (PMJAY-MA) હેઠળ મફત સારવાર ઉપલબ્ધ.',
      floorLocation: '1st Floor — OT Complex',
    },
    {
      slug: 'icu-trauma-emergency',
      nameEn: 'ICU & Polytrauma Emergency',
      nameGu: 'આઈ.સી.યુ. અને ટ્રોમા ઈમરજન્સી',
      descriptionEn: '24x7 Surgical Emergency, Polytrauma care, Intensive Care Unit with ventilator & multipara monitoring, and diabetic foot ulcer surgical management.',
      descriptionGu: '૨૪ કલાક સર્જિકલ ઈમરજન્સી, પોલીટ્રોમા સારવાર, આધુનિક ICU અને ડાયાબિટીસના લીધે પગના સડાની સારવાર.',
      floorLocation: 'Ground Floor — Emergency Wing',
    },
    {
      slug: 'endoscopy-endourology',
      nameEn: 'Endoscopy & Endourology',
      nameGu: 'એન્ડોસ્કોપી અને એન્ડોયુરોલોજી',
      descriptionEn: 'Diagnostic & therapeutic GI Endoscopy for stomach/intestines and minimally invasive Endourology laser procedures for kidney/urinary stones.',
      descriptionGu: 'દૂરબીનથી જઠર અને આંતરડાની તપાસ (એન્ડોસ્કોપી) તથા પથરી અને પેશાબના રોગોના દૂરબીનથી ઓપરેશન.',
      floorLocation: '1st Floor — Endoscopy Suite',
    },
    {
      slug: 'general-medicine-opd',
      nameEn: 'General Medicine & Medical Care',
      nameGu: 'જનરલ મેડિસિન અને મેડિકલ કેર',
      descriptionEn: 'Comprehensive indoor & outdoor medical care for fever, diabetes, hypertension, infections, respiratory illnesses and post-operative recovery.',
      descriptionGu: 'તાવ, ડાયાબિટીસ, બીપી, ઇન્ફેક્શન, અને ઓપરેશન પછીની સંપૂર્ણ મેડિકલ સારવાર અને દૈનિક OPD.',
      floorLocation: 'Ground Floor — OPD Wing',
    },
    {
      slug: 'pharmacy-diagnostics',
      nameEn: 'Pharmacy & Pathology Lab',
      nameGu: 'મેડિકલ સ્ટોર અને લેબોરેટરી',
      descriptionEn: 'In-house medicine pharmacy counter with genuine surgical & medical supplies, alongside rapid pathology & diagnostic tests.',
      descriptionGu: 'હોસ્પિટલમાં જ દવા વિતરણ માટે મેડિકલ સ્ટોર અને લોહી-પેશાબની તપાસ માટે પેથોલોજી લેબોરેટરી.',
      floorLocation: 'Ground Floor — Front Counter',
    },
  ];

  const depts = {};
  for (const d of deptData) {
    const rec = await prisma.department.upsert({
      where: { slug: d.slug },
      update: d,
      create: d,
    });
    depts[d.slug] = rec;
  }

  // 5. Doctors
  const existingDocCount = await prisma.doctor.count();
  let drPrakash, drVanita, drMehta;
  if (existingDocCount === 0) {
    drPrakash = await prisma.doctor.create({
      data: {
        nameEn: 'Dr. Prakash K. Dharaviya (Parmar)',
        nameGu: 'ડૉ. પ્રકાશ કે. ધારવિયા (પરમાર)',
        qualification: 'MBBS, M.S., FMAS, FIAGES',
        specializationEn: 'General & Laparoscopic Surgeon (Ex-Surgeon G.G. Hospital Jamnagar & General Hospital Jamkhambhaliya)',
        specializationGu: 'જનરલ & લેપ્રોસ્કોપિક સર્જન (ભૂતપૂર્વ સર્જન જી.જી. હોસ્પિટલ - જામનગર અને જનરલ હોસ્પિટલ - જામખંભાળિયા)',
        experienceYears: 14,
        bioEn: 'Experienced laparoscopic & laser surgeon specializing in painless piles/fistula, gallbladder stone, appendix, hernia, GI endoscopy and trauma surgery with Ayushman Bharat (PMJAY-MA) cashless care.',
        bioGu: 'દૂરબીન અને લેઝર પદ્ધતિથી હરસ-મસા-ભગંદર, પિતાશયની પથરી, એપેન્ડીક્ષ, સારણગાંઠ અને ટ્રોમા સર્જરીના નિષ્ણાત સર્જન.',
        photoUrl: '/images/dr-prakash-dharaviya.jpg',
        isOnDuty: true,
        departmentId: depts['general-laparoscopic-surgery'].id,
      },
    });
    drVanita = await prisma.doctor.create({
      data: {
        nameEn: 'Dr. Vanita P. Dharaviya',
        nameGu: 'ડૉ. વનિતા પી. ધારવિયા',
        qualification: 'MBBS, M.D., FIPM, Anaesthesia',
        specializationEn: 'Anaesthesia & I.C.U. Specialist',
        specializationGu: 'શીશી સુંઘાડવાના & I.C.U. સ્પેશ્યાલીસ્ટ',
        experienceYears: 12,
        bioEn: 'Consultant Anaesthesiologist, Critical Care & I.C.U. Specialist handling surgical anaesthesia, polytrauma ICU stabilization and interventional pain management.',
        bioGu: 'શીશી સુંઘાડવાના (Anaesthesia), આઈ.સી.યુ. ક્રિટિકલ કેર અને પેઈન મેનેજમેન્ટના નિષ્ણાત ડૉક્ટર.',
        photoUrl: '/images/dr-vanita-dharaviya.jpg',
        isOnDuty: true,
        departmentId: depts['icu-trauma-emergency'].id,
      },
    });
    drMehta = await prisma.doctor.create({
      data: {
        nameEn: 'Dr. Rajesh V. Mehta',
        nameGu: 'ડૉ. રાજેશ વી. મહેતા',
        qualification: 'MBBS, MD (General Medicine)',
        specializationEn: 'Consultant Physician & General Medical Care',
        specializationGu: 'જનરલ ફિઝિશિયન અને મેડિકલ કેર નિષ્ણાત',
        experienceYears: 11,
        bioEn: 'Leads general medical care, diabetes management, cardiac stabilization and acute infectious disease treatment.',
        bioGu: 'ડાયાબિટીસ, બ્લડ પ્રેશર અને જનરલ મેડિકલ સારવારના નિષ્ણાત.',
        photoUrl: '/images/dr-rajesh-mehta.jpg',
        isOnDuty: true,
        departmentId: depts['general-medicine-opd'].id,
      },
    });
  } else {
    const docs = await prisma.doctor.findMany();
    drPrakash = docs[0];
    drVanita = docs[1] || docs[0];
    drMehta = docs[2] || docs[0];
  }

  // 6. Facilities
  if ((await prisma.facility.count()) === 0) {
    await prisma.facility.createMany({
      data: [
        {
          titleEn: '24x7 Emergency & Polytrauma Center',
          titleGu: '૨૪ કલાક ઈમરજન્સી અને ટ્રોમા સેન્ટર',
          descriptionEn: 'Round-the-clock surgical emergency, accident trauma stabilization, resuscitation & ambulance coordination.',
          descriptionGu: 'અકસ્માત, પોલીટ્રોમા અને તાત્કાલિક સર્જરી માટે ૨૪x૭ ઈમરજન્સી સેવા.',
          category: 'EMERGENCY',
          timingText: 'Open 24 Hours',
          is24x7: true,
          iconName: 'Ambulance',
        },
        {
          titleEn: 'Ayushman Bharat (PMJAY-MA) Cashless Desk',
          titleGu: 'આયુષ્માન ભારત (PMJAY-MA) મફત સારવાર',
          descriptionEn: 'Free laser & laparoscopic surgery for Piles, Fissure, Fistula, Appendix & Gallbladder Stones for card holders.',
          descriptionGu: 'આયુષ્માન કાર્ડ ધારકોને હરસ-મસા-ભગંદર, એપેન્ડીક્ષ અને પિતાશયની પથરીના મફત ઓપરેશન.',
          category: 'SCHEME',
          timingText: '9:00 AM - 8:00 PM',
          is24x7: false,
          iconName: 'ShieldCheck',
        },
        {
          titleEn: 'Modular Operation Theatre (Laser & Laparoscopy)',
          titleGu: 'આધુનિક ઑપરેશન થિયેટર (લેઝર અને દૂરબીન)',
          descriptionEn: 'Equipped with HD Laparoscopy tower, GI Endoscopy, Endourology and Diode Laser system.',
          descriptionGu: 'એચ.ડી. લેપ્રોસ્કોપી, એન્ડોસ્કોપી, એન્ડોયુરોલોજી અને લેઝર મશીન સાથે અદ્યતન OT.',
          category: 'OT',
          timingText: '24x7 Surgical Readiness',
          is24x7: true,
          iconName: 'Stethoscope',
        },
        {
          titleEn: 'Intensive Care Unit (ICU)',
          titleGu: 'આધુનિક આઈ.સી.યુ. (ICU)',
          descriptionEn: 'Central oxygen, multi-para cardiac monitors, infusion pumps and trained critical-care nursing.',
          descriptionGu: 'સેન્ટ્રલ ઓક્સિજન, મોનિટર અને અનુભવી સ્ટાફ સાથે ૨૪ કલાક ICU દેખરેખ.',
          category: 'ICU',
          timingText: 'Open 24 Hours',
          is24x7: true,
          iconName: 'HeartPulse',
        },
        {
          titleEn: 'In-House Medical Store / Pharmacy',
          titleGu: 'હોસ્પિટલ મેડિકલ સ્ટોર (ફાર્મસી)',
          descriptionEn: 'Full range of authentic medicines, surgical disposables & post-op care items directly inside the hospital.',
          descriptionGu: 'ઓપરેશન અને OPD ની તમામ દવાઓ હોસ્પિટલ પરિસરમાં જ વાજબી દરે ઉપલબ્ધ.',
          category: 'PHARMACY',
          timingText: '24 Hours (Emergency Stock)',
          is24x7: true,
          iconName: 'Pill',
        },
        {
          titleEn: 'Family Front Waiting & Helpdesk',
          titleGu: 'ફેમિલી ફ્રન્ટ વેઇટિંગ અને હેલ્પડેસ્ક',
          descriptionEn: 'Clean shaded seating for relatives, drinking water, transparent billing counter and railway station road access.',
          descriptionGu: 'દર્દીના પરિવારજનો માટે આરામદાયક બેઠક વ્યવસ્થા, પારદર્શક બિલિંગ અને ૨૪ કલાક હેલ્પલાઇન.',
          category: 'FAMILY_FRONT',
          timingText: 'Open 24 Hours',
          is24x7: true,
          iconName: 'Users',
        },
      ],
    });
  }

  // 7. Weekly Schedule (Mon - Sun)
  if ((await prisma.schedule.count()) === 0) {
    const days = ['MONDAY', 'TUESDAY', 'WEDNESDAY', 'THURSDAY', 'FRIDAY', 'SATURDAY', 'SUNDAY'];
    const scheduleRows = [];
    for (const day of days) {
      if (day === 'SUNDAY') {
        scheduleRows.push({
          dayOfWeek: day,
          startTime: '00:00',
          endTime: '23:59',
          sessionType: 'OPERATION',
          roomNumber: 'Emergency & OT',
          notesEn: '24x7 Emergency Consultation & Urgent Trauma Operations',
          notesGu: '૨૪ કલાક ઈમરજન્સી તપાસ અને તાત્કાલિક ઓપરેશન',
          departmentId: depts['icu-trauma-emergency'].id,
          doctorId: drPrakash.id,
        });
      } else {
        scheduleRows.push(
          {
            dayOfWeek: day,
            startTime: '09:30 AM',
            endTime: '01:30 PM',
            sessionType: 'OPD',
            roomNumber: 'OPD-1 (Ground)',
            notesEn: 'Morning Surgical OPD & Endoscopy Screening',
            notesGu: 'સવારની સર્જિકલ OPD અને દૂરબીન તપાસ',
            departmentId: depts['general-laparoscopic-surgery'].id,
            doctorId: drPrakash.id,
          },
          {
            dayOfWeek: day,
            startTime: '02:00 PM',
            endTime: '04:30 PM',
            sessionType: 'OPERATION',
            roomNumber: 'OT-1 (1st Floor)',
            notesEn: 'Planned Laparoscopic, Laser & PMJAY Operations',
            notesGu: 'લેપ્રોસ્કોપિક, લેઝર અને આયુષ્માન મફત ઓપરેશન સમય',
            departmentId: depts['general-laparoscopic-surgery'].id,
            doctorId: drPrakash.id,
          },
          {
            dayOfWeek: day,
            startTime: '05:00 PM',
            endTime: '08:30 PM',
            sessionType: 'OPD',
            roomNumber: 'OPD-2 (Ground)',
            notesEn: 'Evening General Medicine & Post-Op Follow-up',
            notesGu: 'સાંજની જનરલ મેડિસિન OPD અને ફોલો-અપ',
            departmentId: depts['general-medicine-opd'].id,
            doctorId: drMehta.id,
          }
        );
      }
    }
    await prisma.schedule.createMany({ data: scheduleRows });
  }

  // 8. Notices
  if ((await prisma.notice.count()) === 0) {
    await prisma.notice.createMany({
      data: [
        {
          titleEn: 'Free Laser Piles, Appendix & Gallbladder Operations under Ayushman Bharat (PMJAY-MA)',
          titleGu: 'આયુષ્માન ભારત (PMJAY-MA) કાર્ડ ધારકો માટે હરસ-મસા-ભગંદર, એપેન્ડીક્ષ અને પિતાશયની પથરીના મફત ઓપરેશન',
          contentEn: 'Bring your valid PMJAY-MA card and Aadhaar card to the Family Front Helpdesk between 9 AM and 8 PM for cashless pre-authorization.',
          contentGu: 'લાભ લેવા માટે તમારું આયુષ્માન ભારત કાર્ડ અને આધાર કાર્ડ સાથે હોસ્પિટલના ફેમિલી ફ્રન્ટ હેલ્પડેસ્ક પર સંપર્ક કરો.',
          category: 'CAMP',
          isPinned: true,
        },
        {
          titleEn: '24x7 Surgical & Polytrauma Emergency Available on Station Road',
          titleGu: 'રેલ્વે સ્ટેશન રોડ પર ૨૪ કલાક ICU, ટ્રોમા અને ઈમરજન્સી સેવા ચાલુ છે',
          contentEn: 'Direct emergency helpline: 079840 60653. Opposite Narshi Bhavan, Near Parag Guest House, Khambhalia.',
          contentGu: 'તાત્કાલિક સારવાર માટે ફોન કરો: 079840 60653 (નરશી ભવનની સામે, ખંભાળિયા).',
          category: 'ANNOUNCEMENT',
          isPinned: false,
        },
      ],
    });
  }

  // 9. Sample Medicines
  if ((await prisma.medicine.count()) === 0) {
    await prisma.medicine.createMany({
      data: [
        {
          name: 'Augmentin 625mg Duo Tab',
          genericName: 'Amoxicillin + Clavulanic Acid',
          batchNo: 'SHV-AUG-26',
          expiryDate: new Date('2027-08-31'),
          manufacturer: 'GSK Pharma',
          stockQty: 240,
          minStockQty: 40,
          purchasePrice: 145.0,
          salePrice: 201.0,
          gstPct: 12,
        },
        {
          name: 'Pan-D Capsule (15s)',
          genericName: 'Pantoprazole + Domperidone',
          batchNo: 'SHV-PND-11',
          expiryDate: new Date('2027-11-30'),
          manufacturer: 'Alkem Labs',
          stockQty: 320,
          minStockQty: 50,
          purchasePrice: 110.0,
          salePrice: 185.0,
          gstPct: 12,
        },
        {
          name: 'Zerodol-SP Tablet (10s)',
          genericName: 'Aceclofenac + Paracetamol + Serratiopeptidase',
          batchNo: 'SHV-ZSP-04',
          expiryDate: new Date('2027-05-31'),
          manufacturer: 'IPCA Labs',
          stockQty: 18,
          minStockQty: 30,
          purchasePrice: 72.0,
          salePrice: 118.0,
          gstPct: 12,
        },
        {
          name: 'Betadine 10% Ointment (20g)',
          genericName: 'Povidone-Iodine',
          batchNo: 'SHV-BET-09',
          expiryDate: new Date('2028-01-31'),
          manufacturer: 'Win-Medicare',
          stockQty: 95,
          minStockQty: 20,
          purchasePrice: 82.0,
          salePrice: 125.0,
          gstPct: 12,
        },
      ],
    });
  }

  // 10. Sample Patients, Online Case, Billing & Recovery
  if ((await prisma.patient.count()) === 0) {
    const p1 = await prisma.patient.create({
      data: {
        uhid: 'SHV-P-001',
        name: 'Rameshbhai K. Jadeja',
        phone: '9825112233',
        age: 46,
        gender: 'Male',
        address: 'Dharampur, Khambhalia',
        isAyushmanCardHolder: false,
      },
    });
    const p2 = await prisma.patient.create({
      data: {
        uhid: 'SHV-P-002',
        name: 'Bhavnaben M. Gohil',
        phone: '9724098765',
        age: 38,
        gender: 'Female',
        address: 'Yogeshwar Nagar, Khambhalia',
        isAyushmanCardHolder: true,
        ayushmanCardNo: 'PMJAY-GJ-882910',
      },
    });

    const c1 = await prisma.patientCase.create({
      data: {
        caseNo: 'SHV/2026/001',
        tokenNumber: 1,
        caseType: 'WALK_IN',
        visitType: 'NEW',
        patientId: p1.id,
        departmentId: depts['general-laparoscopic-surgery'].id,
        doctorId: drPrakash.id,
        complaints: 'Right inguinal swelling and pain for 2 weeks',
        diagnosisNotes: 'Right Inguinal Hernia — Advised Laparoscopic Mesh Repair',
        prescriptionNotes: 'Tab. Pan-D 1-0-1 before breakfast, Tab. Zerodol-SP SOS',
        status: 'COMPLETED',
      },
    });
    await prisma.patientCase.create({
      data: {
        caseNo: 'SHV/2026/002',
        tokenNumber: 2,
        caseType: 'ONLINE',
        visitType: 'NEW',
        patientId: p2.id,
        departmentId: depts['general-laparoscopic-surgery'].id,
        doctorId: drPrakash.id,
        complaints: 'Gallbladder stone abdominal pain after meals (PMJAY Card Holder)',
        status: 'IN_QUEUE',
      },
    });

    const bill1 = await prisma.patientBill.create({
      data: {
        billNo: 'SHV-B-001',
        patientId: p1.id,
        caseId: c1.id,
        consultationFee: 500,
        operationCharges: 18500,
        roomCharges: 3000,
        labCharges: 1200,
        pharmacyCharges: 800,
        discountAmt: 500,
        totalAmount: 23500,
        paidAmount: 15000,
        dueAmount: 8500,
        status: 'PARTIAL',
        dueDate: new Date(Date.now() + 5 * 86400000),
        notes: 'Remaining Rs. 8,500 promised on follow-up visit',
      },
    });
    await prisma.patientPayment.create({
      data: {
        billId: bill1.id,
        amount: 15000,
        paymentMode: 'UPI',
        notes: 'Initial deposit on admission',
      },
    });
  }

  // 11. Sample Staff & Salary
  if ((await prisma.staffMember.count()) === 0) {
    const s1 = await prisma.staffMember.create({
      data: {
        name: 'Kiranben Parmar (Head Nurse)',
        role: 'NURSE',
        phone: '9909011223',
        monthlySalary: 18000,
        advanceTaken: 2000,
        bankUpiDetails: 'kiran@sbi',
      },
    });
    await prisma.staffMember.create({
      data: {
        name: 'Jigneshbhai Solanki (Medical Store)',
        role: 'PHARMACIST',
        phone: '9898776655',
        monthlySalary: 20000,
        advanceTaken: 0,
        bankUpiDetails: 'jignesh@okicici',
      },
    });
    await prisma.staffMember.create({
      data: {
        name: 'Maheshbhai Chavda (OT Ward Boy)',
        role: 'WARD_BOY',
        phone: '9712345678',
        monthlySalary: 12500,
        advanceTaken: 1000,
        bankUpiDetails: 'Cash / 9712345678@upi',
      },
    });

    await prisma.staffSalaryPayment.create({
      data: {
        staffId: s1.id,
        monthYear: '2026-11',
        daysPresent: 30,
        grossSalary: 18000,
        advanceDeducted: 2000,
        netPaid: 16000,
        paymentMode: 'BANK',
        status: 'PAID',
        notes: 'November salary cleared after advance deduction',
      },
    });
  }

  // 12. Sample Income & Expense Ledger
  if ((await prisma.hospitalLedgerEntry.count()) === 0) {
    await prisma.hospitalLedgerEntry.createMany({
      data: [
        {
          entryType: 'INCOME',
          category: 'OPERATION',
          amount: 15000,
          paymentMode: 'UPI',
          referenceId: 'SHV-B-001',
          description: 'Hernia operation advance from Rameshbhai Jadeja',
        },
        {
          entryType: 'INCOME',
          category: 'PHARMACY_SALE',
          amount: 4250,
          paymentMode: 'CASH',
          description: 'Daily medical store cash counter collection',
        },
        {
          entryType: 'EXPENSE',
          category: 'STAFF_SALARY',
          amount: 16000,
          paymentMode: 'BANK',
          description: 'November salary payout — Kiranben Parmar',
        },
        {
          entryType: 'EXPENSE',
          category: 'ELECTRICITY',
          amount: 14500,
          paymentMode: 'BANK',
          description: 'Hospital PGVCL electricity & backup diesel bill',
        },
      ],
    });
  }

  console.log('Seed completed cleanly for Shivalik Hospital Jamkhambhaliya!');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
