const STORAGE_KEY = "bookmed_demo_state_v1";

// بيانات تجريبية (Demo Data Only — ليست بيانات طبية حقيقية)
const INITIAL_DATA = {
  clinicInfo: {
    nameAr: "مستشفى BookMed التخصصي",
    nameEn: "BookMed Specialty Hospital",
    hoursAr: "من الأحد إلى الخميس، من الساعة 09:00 صباحاً حتى 08:00 مساءً. الجمعة والسبت إجازة.",
    hoursEn: "Sunday to Thursday, 09:00 AM to 08:00 PM. Closed Friday and Saturday.",
    servicesAr: [
      "العيادات الخارجية المتخصصة: القلب والأوعية الدموية، الباطنة، العظام، الأطفال.",
      "حجز وتعديل وإلغاء المواعيد إلكترونياً وتنبيهات التذكير قبل الموعد.",
      "ملاحظة: هذه النسخة لا تقدم خدمات طوارئ أو تحاليل مخبرية أو أشعة."
    ],
    servicesEn: [
      "Outpatient clinics: Cardiology, Internal Medicine, Orthopedics, Pediatrics.",
      "Online appointment booking, rescheduling, cancellation, and reminders.",
      "Note: This prototype does not cover emergency care, lab tests, or imaging."
    ],
    feeAr: "رسوم الكشف التجريبية في العيادات الخارجية تتراوح بين 250 و400 جنيه مصري (بيانات عرض تجريبية).",
    feeEn: "Sample outpatient consultation fees range from 250 to 400 EGP (demo data)."
  },
  doctors: [
    {
      id: "doc-1",
      nameAr: "د. أحمد حسن منصور",
      nameEn: "Dr. Ahmed Hassan Mansour",
      specialtyAr: "القلب والأوعية الدموية",
      specialtyEn: "Cardiology",
      room: "عيادة 102",
      fee: 400,
      slots: ["الأحد 10:00 ص", "الأحد 11:30 ص", "الاثنين 01:00 م", "الثلاثاء 03:00 م"]
    },
    {
      id: "doc-2",
      nameAr: "د. ندى طارق الشاذلي",
      nameEn: "Dr. Nada Tarek El-Shazly",
      specialtyAr: "الباطنة العامة",
      specialtyEn: "Internal Medicine",
      room: "عيادة 205",
      fee: 300,
      slots: ["الأحد 09:30 ص", "الاثنين 11:00 ص", "الأربعاء 02:00 م", "الخميس 04:00 م"]
    },
    {
      id: "doc-3",
      nameAr: "د. كريم محمود الجندي",
      nameEn: "Dr. Karim Mahmoud El-Gendy",
      specialtyAr: "العظام والمفاصل",
      specialtyEn: "Orthopedics",
      room: "عيادة 301",
      fee: 350,
      slots: ["الاثنين 10:00 ص", "الثلاثاء 12:30 م", "الأربعاء 04:30 م", "الخميس 01:30 م"]
    },
    {
      id: "doc-4",
      nameAr: "د. ياسمين عادل فكري",
      nameEn: "Dr. Yasmine Adel Fekry",
      specialtyAr: "طب الأطفال",
      specialtyEn: "Pediatrics",
      room: "عيادة 108",
      fee: 250,
      slots: ["الأحد 12:00 م", "الثلاثاء 10:30 ص", "الأربعاء 01:00 م", "الخميس 05:00 م"]
    }
  ],
  appointments: [
    {
      id: "APT-101",
      patientName: "عمر السيد إبراهيم",
      doctorId: "doc-1",
      slot: "الأحد 10:00 ص",
      status: "confirmed",
      reminder: "تذكير قبل الموعد بـ 24 ساعة"
    },
    {
      id: "APT-102",
      patientName: "مريم خالد عبد العزيز",
      doctorId: "doc-2",
      slot: "الاثنين 11:00 ص",
      status: "pending",
      reminder: "تذكير قبل الموعد بساعتين"
    },
    {
      id: "APT-103",
      patientName: "يوسف سامي كمال",
      doctorId: "doc-3",
      slot: "الثلاثاء 12:30 م",
      status: "confirmed",
      reminder: "تذكير قبل الموعد بـ 24 ساعة"
    }
  ]
};

let state = loadState();
let currentLang = "ar";
let activeRescheduleId = null;

function cloneInitial() {
  return JSON.parse(JSON.stringify(INITIAL_DATA));
}

function loadState() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) return JSON.parse(saved);
  } catch (e) {
    console.warn("Storage fallback:", e);
  }
  return cloneInitial();
}

function saveState() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

function getDoctorById(id) {
  return state.doctors.find((d) => d.id === id);
}

function getBookedSlotsForDoctor(doctorId, excludeApptId = null) {
  return state.appointments
    .filter((a) => a.doctorId === doctorId && a.status !== "cancelled" && a.id !== excludeApptId)
    .map((a) => a.slot);
}

function getFreeSlotsForDoctor(doctorId, excludeApptId = null) {
  const doc = getDoctorById(doctorId);
  if (!doc) return [];
  const booked = getBookedSlotsForDoctor(doctorId, excludeApptId);
  return doc.slots.filter((slot) => !booked.includes(slot));
}

function statusLabel(status) {
  const mapAr = {
    confirmed: "مؤكد",
    pending: "قيد التأكيد",
    cancelled: "ملغي"
  };
  const mapEn = {
    confirmed: "Confirmed",
    pending: "Pending",
    cancelled: "Cancelled"
  };
  return currentLang === "ar" ? mapAr[status] : mapEn[status];
}

// ==================== UI RENDERING ====================
function renderAll() {
  renderSpecialtiesAndDoctors();
  renderPatientAppointments();
  renderDashboardFilter();
  renderKPIs();
  renderDoctorSchedules();
  renderDashboardTable();
  updateUpcomingCount();
}

function renderSpecialtiesAndDoctors() {
  const specialtySelect = document.getElementById("specialty-select");
  const doctorSelect = document.getElementById("doctor-select");

  const specialties = [...new Set(state.doctors.map((d) => (currentLang === "ar" ? d.specialtyAr : d.specialtyEn)))];
  const prevSpecialty = specialtySelect.value;

  specialtySelect.innerHTML = specialties
    .map((sp) => `<option value="${sp}">${sp}</option>`)
    .join("");

  if (prevSpecialty && specialties.includes(prevSpecialty)) {
    specialtySelect.value = prevSpecialty;
  }

  const selectedSpecialty = specialtySelect.value;
  const matchingDoctors = state.doctors.filter(
    (d) => (currentLang === "ar" ? d.specialtyAr : d.specialtyEn) === selectedSpecialty
  );

  const prevDoctor = doctorSelect.value;
  doctorSelect.innerHTML = matchingDoctors
    .map((d) => `<option value="${d.id}">${currentLang === "ar" ? d.nameAr : d.nameEn}</option>`)
    .join("");

  if (prevDoctor && matchingDoctors.some((d) => d.id === prevDoctor)) {
    doctorSelect.value = prevDoctor;
  }

  renderDoctorDetailsAndSlots();
}

function renderDoctorDetailsAndSlots() {
  const doctorId = document.getElementById("doctor-select").value;
  const doc = getDoctorById(doctorId);
  const infoBox = document.getElementById("doctor-info-box");
  const slotSelect = document.getElementById("slot-select");

  if (!doc) return;

  const freeSlots = getFreeSlotsForDoctor(doc.id);
  infoBox.innerHTML = `
    <strong>${currentLang === "ar" ? doc.nameAr : doc.nameEn}</strong> —
    <span>${currentLang === "ar" ? doc.specialtyAr : doc.specialtyEn}</span> |
    <span>${doc.room}</span> |
    <span>رسوم الكشف (تجريبي): ${doc.fee} ج.م</span>
  `;

  if (freeSlots.length === 0) {
    slotSelect.innerHTML = `<option value="">لا توجد مواعيد شاغرة حالياً</option>`;
  } else {
    slotSelect.innerHTML = freeSlots.map((slot) => `<option value="${slot}">${slot}</option>`).join("");
  }
}

function renderPatientAppointments() {
  const listEl = document.getElementById("patient-appointments-list");
  if (!state.appointments.length) {
    listEl.innerHTML = `<p class="muted-note">لا توجد مواعيد مسجلة حالياً.</p>`;
    return;
  }

  listEl.innerHTML = state.appointments
    .map((apt) => {
      const doc = getDoctorById(apt.doctorId);
      const docName = doc ? (currentLang === "ar" ? doc.nameAr : doc.nameEn) : "طبيب";
      const specName = doc ? (currentLang === "ar" ? doc.specialtyAr : doc.specialtyEn) : "";
      const canModify = apt.status !== "cancelled";

      return `
        <div class="appt-item">
          <div>
            <strong>${docName}</strong> <span class="muted-note">(${specName})</span>
            <div>المريض: <strong>${apt.patientName}</strong> • الموعد: <strong>${apt.slot}</strong></div>
            <div class="muted-note">🔔 ${apt.reminder}</div>
          </div>
          <div class="actions-row">
            <span class="status-badge status-${apt.status}">${statusLabel(apt.status)}</span>
            ${
              canModify
                ? `
                  <button class="btn btn-outline btn-sm" onclick="openRescheduleModal('${apt.id}')">تعديل</button>
                  <button class="btn btn-soft btn-sm" onclick="cancelAppointment('${apt.id}')">إلغاء</button>
                `
                : ""
            }
          </div>
        </div>
      `;
    })
    .join("");
}

function renderDashboardFilter() {
  const filterEl = document.getElementById("dashboard-doctor-filter");
  const currentVal = filterEl.value || "all";

  filterEl.innerHTML =
    `<option value="all">جميع الأطباء</option>` +
    state.doctors
      .map((d) => `<option value="${d.id}">${currentLang === "ar" ? d.nameAr : d.nameEn}</option>`)
      .join("");

  if ([...filterEl.options].some((o) => o.value === currentVal)) {
    filterEl.value = currentVal;
  }
}

function renderKPIs() {
  const total = state.appointments.length;
  const confirmed = state.appointments.filter((a) => a.status === "confirmed").length;
  const pending = state.appointments.filter((a) => a.status === "pending").length;
  const cancelled = state.appointments.filter((a) => a.status === "cancelled").length;

  document.getElementById("kpi-total").textContent = total;
  document.getElementById("kpi-confirmed").textContent = confirmed;
  document.getElementById("kpi-pending").textContent = pending;
  document.getElementById("kpi-cancelled").textContent = cancelled;
}

function renderDoctorSchedules() {
  const filterId = document.getElementById("dashboard-doctor-filter").value;
  const grid = document.getElementById("doctors-schedule-grid");
  const docs = filterId && filterId !== "all" ? state.doctors.filter((d) => d.id === filterId) : state.doctors;

  grid.innerHTML = docs
    .map((doc) => {
      const booked = getBookedSlotsForDoctor(doc.id);
      const chips = doc.slots
        .map((slot) => {
          const isBooked = booked.includes(slot);
          return `<span class="slot-tag ${isBooked ? "slot-booked" : "slot-free"}">${slot} ${isBooked ? "(محجوز)" : "(متاح)"}</span>`;
        })
        .join("");

      return `
        <div class="doc-card">
          <strong>${currentLang === "ar" ? doc.nameAr : doc.nameEn}</strong>
          <div class="muted-note">${currentLang === "ar" ? doc.specialtyAr : doc.specialtyEn} • ${doc.room}</div>
          <div class="slots-chips">${chips}</div>
        </div>
      `;
    })
    .join("");
}

function renderDashboardTable() {
  const filterId = document.getElementById("dashboard-doctor-filter").value;
  const tbody = document.getElementById("dashboard-appointments-body");

  const rows = state.appointments.filter((a) => !filterId || filterId === "all" || a.doctorId === filterId);

  if (!rows.length) {
    tbody.innerHTML = `<tr><td colspan="5" class="muted-note">لا توجد مواعيد مطابقة للفلتر الحالي.</td></tr>`;
    return;
  }

  tbody.innerHTML = rows
    .map((apt) => {
      const doc = getDoctorById(apt.doctorId);
      return `
        <tr>
          <td>${apt.patientName}</td>
          <td>${doc ? (currentLang === "ar" ? doc.nameAr : doc.nameEn) : "-"}<br><span class="muted-note">${doc ? doc.specialtyAr : ""}</span></td>
          <td>${apt.slot}</td>
          <td><span class="status-badge status-${apt.status}">${statusLabel(apt.status)}</span></td>
          <td>
            <div class="actions-row">
              ${apt.status !== "confirmed" ? `<button class="btn btn-primary btn-sm" onclick="updateAppointmentStatus('${apt.id}', 'confirmed')">تأكيد</button>` : ""}
              ${apt.status !== "cancelled" ? `<button class="btn btn-outline btn-sm" onclick="updateAppointmentStatus('${apt.id}', 'cancelled')">إلغاء</button>` : ""}
            </div>
          </td>
        </tr>
      `;
    })
    .join("");
}

function updateUpcomingCount() {
  const activeCount = state.appointments.filter((a) => a.status !== "cancelled").length;
  document.getElementById("upcoming-count").textContent = activeCount;
}

// ==================== BOOKING & ACTIONS ====================
function bookAppointment() {
  const doctorId = document.getElementById("doctor-select").value;
  const patientName = document.getElementById("patient-name-input").value.trim() || "مريض تجريبي";
  const slot = document.getElementById("slot-select").value;

  if (!slot) {
    alert("لا يوجد موعد متاح مختار لهذا الطبيب.");
    return;
  }

  const newApt = {
    id: "APT-" + Math.floor(100 + Math.random() * 900),
    patientName,
    doctorId,
    slot,
    status: "pending",
    reminder: "تذكير قبل الموعد بـ 24 ساعة"
  };

  state.appointments.unshift(newApt);
  saveState();
  renderAll();
  alert(`تم تسجيل الحجز (${newApt.id}) للمريض ${patientName} في الموعد: ${slot}`);
}

function cancelAppointment(id) {
  const apt = state.appointments.find((a) => a.id === id);
  if (!apt) return;
  apt.status = "cancelled";
  saveState();
  renderAll();
}

function updateAppointmentStatus(id, newStatus) {
  const apt = state.appointments.find((a) => a.id === id);
  if (!apt) return;
  apt.status = newStatus;
  saveState();
  renderAll();
}

function openRescheduleModal(id) {
  const apt = state.appointments.find((a) => a.id === id);
  if (!apt) return;
  const doc = getDoctorById(apt.doctorId);
  const freeSlots = getFreeSlotsForDoctor(apt.doctorId, apt.id);

  activeRescheduleId = id;
  document.getElementById("modal-subtitle").textContent =
    `المريض: ${apt.patientName} | الطبيب: ${doc ? doc.nameAr : ""} | الموعد الحالي: ${apt.slot}`;

  const select = document.getElementById("new-slot-select");
  if (!freeSlots.length) {
    select.innerHTML = `<option value="">لا توجد أوقات أخرى شاغرة</option>`;
    document.getElementById("save-reschedule-btn").disabled = true;
  } else {
    select.innerHTML = freeSlots.map((s) => `<option value="${s}">${s}</option>`).join("");
    document.getElementById("save-reschedule-btn").disabled = false;
  }

  document.getElementById("reschedule-modal").classList.remove("hidden");
}

function closeRescheduleModal() {
  activeRescheduleId = null;
  document.getElementById("reschedule-modal").classList.add("hidden");
}

function saveReschedule() {
  if (!activeRescheduleId) return;
  const newSlot = document.getElementById("new-slot-select").value;
  if (!newSlot) return;

  const apt = state.appointments.find((a) => a.id === activeRescheduleId);
  if (apt) {
    apt.slot = newSlot;
    apt.status = "confirmed";
    saveState();
    renderAll();
  }
  closeRescheduleModal();
}

function findAlternativeSlots() {
  const doctorId = document.getElementById("doctor-select").value;
  const requestedText = document.getElementById("requested-time-input").value.trim();
  const box = document.getElementById("alternative-result");
  const doc = getDoctorById(doctorId);
  const freeSlots = getFreeSlotsForDoctor(doctorId);

  box.classList.remove("hidden");

  if (!requestedText) {
    box.textContent = "اكتب الوقت المطلوب أولاً لاقتراح أقرب مواعيد متاحة.";
    return;
  }

  if (!freeSlots.length) {
    box.textContent = `الوقت "${requestedText}" غير متاح، ولا توجد مواعيد شاغرة أخرى لدى ${doc.nameAr} حالياً.`;
    return;
  }

  box.innerHTML = `
    الوقت المطلوب <strong>"${requestedText}"</strong> غير متاح أو خارج الجدول الحالي لدى <strong>${doc.nameAr}</strong>.<br>
    أقرب المواعيد المتاحة حالياً: <strong>${freeSlots.join(" • ")}</strong>.
  `;
}

// ==================== AI ASSISTANT (GROUNDED TO DEMO CLINIC DATA) ====================
function appendChatMessage(text, sender = "ai") {
  const box = document.getElementById("chat-messages");
  const div = document.createElement("div");
  div.className = `msg msg-${sender}`;
  div.textContent = text;
  box.appendChild(div);
  box.scrollTop = box.scrollHeight;
}

function generateGroundedAIReply(userQuery) {
  const q = userQuery.toLowerCase().trim();

  // 1. أسئلة عن مواعيد العمل
  if (q.includes("مواعيد") && (q.includes("عمل") || q.includes("العيادة") || q.includes("المستشفى") || q.includes("متى تفتح"))) {
    return currentLang === "ar"
      ? `بحسب بيانات العيادة التجريبية:
${state.clinicInfo.hoursAr}`
      : `Based on sample clinic data:
${state.clinicInfo.hoursEn}`;
  }

  // 2. أسئلة عن التخصصات والأطباء
  if (q.includes("تخصص") || q.includes("دكتور") || q.includes("أطباء") || q.includes("اطباء") || q.includes("قلب") || q.includes("باطنة") || q.includes("عظام") || q.includes("أطفال") || q.includes("اطفال")) {
    let matchedDoc = null;
    if (q.includes("قلب")) matchedDoc = state.doctors[0];
    else if (q.includes("باطنة")) matchedDoc = state.doctors[1];
    else if (q.includes("عظام")) matchedDoc = state.doctors[2];
    else if (q.includes("أطفال") || q.includes("اطفال")) matchedDoc = state.doctors[3];

    if (matchedDoc) {
      const free = getFreeSlotsForDoctor(matchedDoc.id);
      return `بناءً على بيانات العيادة التجريبية:
• الطبيب: ${matchedDoc.nameAr} (${matchedDoc.specialtyAr} - ${matchedDoc.room})
• المواعيد المتاحة حالياً: ${free.length ? free.join("، ") : "لا توجد مواعيد شاغرة حالياً"}`;
    }

    const listText = state.doctors
      .map((d) => {
        const free = getFreeSlotsForDoctor(d.id);
        return `• ${d.specialtyAr}: ${d.nameAr} (${d.room}) — متاح: ${free.length ? free.join("، ") : "مكتمل"}`;
      })
      .join("
");
    return `التخصصات والأطباء المسجلون في البيانات التجريبية:
${listText}`;
  }

  // 3. أسئلة عن الرسوم
  if (q.includes("رسوم") || q.includes("سعر") || q.includes("كشف") || q.includes("تكلفة")) {
    return currentLang === "ar" ? state.clinicInfo.feeAr : state.clinicInfo.feeEn;
  }

  // 4. أسئلة عن الخدمات
  if (q.includes("خدمات") || q.includes("العيادة") || q.includes("طوارئ") || q.includes("تحاليل") || q.includes("أشعة")) {
    return `بحسب معلومات العيادة التجريبية:
${state.clinicInfo.servicesAr.join("
")}`;
  }

  // 5. طلب موعد غير متاح أو بديل وقت
  if (q.includes("موعد") || q.includes("حجز") || q.includes("الساعة") || q.includes("الأحد") || q.includes("الاثنين") || q.includes("الثلاثاء") || q.includes("الأربعاء") || q.includes("الخميس")) {
    const allFree = state.doctors
      .map((d) => {
        const free = getFreeSlotsForDoctor(d.id);
        return free.length ? `• ${d.nameAr} (${d.specialtyAr}): ${free.join("، ")}` : null;
      })
      .filter(Boolean);

    return `إذا كان الوقت المطلوب غير متاح، فهذه أبرز المواعيد الشاغرة حالياً في البيانات التجريبية:
${allFree.join("
")}`;
  }

  // 6. إقرار صريح بعدم توفر المعلومة خارج بيانات العيادة التجريبية
  return "لا تتوفر لديّ معلومة مؤكدة حول هذا الاستفسار ضمن بيانات العيادة التجريبية المسجلة في النظام. يمكنك السؤال عن مواعيد العمل، التخصصات والأطباء، رسوم الكشف التجريبية، أو المواعيد الشاغرة.";
}

function toggleLanguage() {
  currentLang = currentLang === "ar" ? "en" : "ar";
  document.documentElement.lang = currentLang;
  document.documentElement.dir = currentLang === "ar" ? "rtl" : "ltr";

  document.getElementById("lang-toggle").textContent = currentLang === "ar" ? "English" : "العربية";
  document.getElementById("app-subtitle").textContent =
    currentLang === "ar" ? "نظام حجز المواعيد الذكي للمستشفى" : "Intelligent Hospital Appointment System";

  renderAll();
}

function resetDemoData() {
  state = cloneInitial();
  saveState();
  renderAll();
  document.getElementById("alternative-result").classList.add("hidden");
  alert("تمت إعادة ضبط البيانات التجريبية إلى الحالة الابتدائية.");
}

// ==================== EVENT LISTENERS ====================
document.addEventListener("DOMContentLoaded", () => {
  renderAll();

  appendChatMessage(
    "مرحباً بك في مساعد BookMed الذكي. اسألني عن مواعيد عمل العيادة، التخصصات والأطباء، أو اطلب موعداً لاقتراح الأوقات المتاحة (بيانات تجريبية فقط).",
    "ai"
  );

  document.querySelectorAll(".tab-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      document.querySelectorAll(".tab-btn").forEach((b) => b.classList.remove("active"));
      document.querySelectorAll(".tab-panel").forEach((p) => p.classList.remove("active"));
      btn.classList.add("active");
      document.getElementById(btn.dataset.tab).classList.add("active");
    });
  });

  document.getElementById("specialty-select").addEventListener("change", () => {
    const specialtySelect = document.getElementById("specialty-select");
    const doctorSelect = document.getElementById("doctor-select");
    const matching = state.doctors.filter(
      (d) => (currentLang === "ar" ? d.specialtyAr : d.specialtyEn) === specialtySelect.value
    );
    doctorSelect.innerHTML = matching
      .map((d) => `<option value="${d.id}">${currentLang === "ar" ? d.nameAr : d.nameEn}</option>`)
      .join("");
    renderDoctorDetailsAndSlots();
  });

  document.getElementById("doctor-select").addEventListener("change", renderDoctorDetailsAndSlots);
  document.getElementById("book-slot-btn").addEventListener("click", bookAppointment);
  document.getElementById("check-alternative-btn").addEventListener("click", findAlternativeSlots);
  document.getElementById("dashboard-doctor-filter").addEventListener("change", () => {
    renderDoctorSchedules();
    renderDashboardTable();
  });

  document.getElementById("lang-toggle").addEventListener("click", toggleLanguage);
  document.getElementById("reset-demo-btn").addEventListener("click", resetDemoData);
  document.getElementById("close-modal-btn").addEventListener("click", closeRescheduleModal);
  document.getElementById("save-reschedule-btn").addEventListener("click", saveReschedule);

  document.getElementById("chat-form").addEventListener("submit", (e) => {
    e.preventDefault();
    const input = document.getElementById("chat-input");
    const text = input.value.trim();
    if (!text) return;

    appendChatMessage(text, "user");
    const reply = generateGroundedAIReply(text);
    setTimeout(() => appendChatMessage(reply, "ai"), 180);
    input.value = "";
  });

  document.querySelectorAll(".chip-btn").forEach((chip) => {
    chip.addEventListener("click", () => {
      const promptText = chip.dataset.prompt;
      appendChatMessage(promptText, "user");
      const reply = generateGroundedAIReply(promptText);
      setTimeout(() => appendChatMessage(reply, "ai"), 180);
    });
  });
});
