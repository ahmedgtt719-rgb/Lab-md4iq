import { useState, useEffect, useCallback } from "react";
import {
  Database, Users, FlaskConical, Microscope, ClipboardList,
  DollarSign, ShoppingBag, UserCog, Lock, LogOut, Plus,
  Search, Edit2, Trash2, Save, X, CheckCircle, Clock,
  AlertTriangle, TrendingUp, Activity, ChevronRight,
  FileText, Printer, RefreshCw, Eye, Package, BarChart2,
  Shield, Phone, Calendar, Hash, ArrowLeft, Home, Settings,
  UserCheck, CreditCard, Pill, TestTube, Beaker
} from "lucide-react";

// ============================================================
// DATABASE LAYER (IndexedDB)
// ============================================================
const DB_NAME = "LabManagementDB";
const DB_VERSION = 1;

const STORES = {
  labInfo: "labInfo",
  patients: "patients",
  tests: "tests",
  doctors: "doctors",
  transactions: "transactions",
  users: "users",
  materials: "materials",
};

let db = null;

function openDB() {
  return new Promise((resolve, reject) => {
    if (db) return resolve(db);
    const req = indexedDB.open(DB_NAME, DB_VERSION);
    req.onupgradeneeded = (e) => {
      const d = e.target.result;
      Object.values(STORES).forEach((store) => {
        if (!d.objectStoreNames.contains(store)) {
          d.createObjectStore(store, { keyPath: "id" });
        }
      });
    };
    req.onsuccess = (e) => { db = e.target.result; resolve(db); };
    req.onerror = () => reject(req.error);
  });
}

async function dbGetAll(storeName) {
  const d = await openDB();
  return new Promise((resolve, reject) => {
    const tx = d.transaction(storeName, "readonly");
    const req = tx.objectStore(storeName).getAll();
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

async function dbGet(storeName, id) {
  const d = await openDB();
  return new Promise((resolve, reject) => {
    const tx = d.transaction(storeName, "readonly");
    const req = tx.objectStore(storeName).get(id);
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

async function dbPut(storeName, item) {
  const d = await openDB();
  return new Promise((resolve, reject) => {
    const tx = d.transaction(storeName, "readwrite");
    const req = tx.objectStore(storeName).put(item);
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

async function dbDelete(storeName, id) {
  const d = await openDB();
  return new Promise((resolve, reject) => {
    const tx = d.transaction(storeName, "readwrite");
    const req = tx.objectStore(storeName).delete(id);
    req.onsuccess = () => resolve();
    req.onerror = () => reject(req.error);
  });
}

async function dbClear(storeName) {
  const d = await openDB();
  return new Promise((resolve, reject) => {
    const tx = d.transaction(storeName, "readwrite");
    const req = tx.objectStore(storeName).clear();
    req.onsuccess = () => resolve();
    req.onerror = () => reject(req.error);
  });
}

// ============================================================
// INITIAL SEED DATA
// ============================================================
const SEED_LAB_INFO = {
  id: "lab-info-1",
  nameAr: "مختبرات الأمل التشخيصية الطبية",
  nameEn: "Al-Amal Medical Diagnostic Laboratories",
  subtitle: "مركز متقدم للفحوصات والتحاليل الطبية الشاملة والدقيقة",
  director: "د. أحمد السامرائي",
  address: "شارع الأطباء، المركز الطبي المتكامل، الطابق الثاني",
  phone: "+964 770 123 4567",
  email: "info@alamal-lab.com",
  licenseNo: "LAB-2025-8892",
};

const SEED_TESTS = [
  { id: "test-cbc", code: "CBC", nameAr: "صورة الدم الكاملة (CBC)", nameEn: "Complete Blood Count", category: "أمراض الدم", price: 15000, specimen: "دم EDTA", maleRange: "متعدد", femaleRange: "متعدد", childRange: "متعدد", unit: "متعدد" },
  { id: "test-fbs", code: "FBS", nameAr: "سكر الدم الصائم (FBS)", nameEn: "Fasting Blood Sugar", category: "الكيمياء السريرية", price: 8000, specimen: "مصل دم", maleRange: "70-99 mg/dL", femaleRange: "70-99 mg/dL", childRange: "70-99 mg/dL", unit: "mg/dL" },
  { id: "test-hba1c", code: "HbA1c", nameAr: "السكر التراكمي (HbA1c)", nameEn: "Glycated Hemoglobin", category: "الكيمياء السريرية", price: 20000, specimen: "دم EDTA", maleRange: "< 5.7 %", femaleRange: "< 5.7 %", childRange: "< 5.7 %", unit: "%" },
  { id: "test-lipid", code: "LIPID", nameAr: "فحص الدهون الكامل (Lipid Profile)", nameEn: "Lipid Profile Panel", category: "الكيمياء السريرية", price: 25000, specimen: "مصل دم", maleRange: "LDL<130", femaleRange: "LDL<130", childRange: "LDL<110", unit: "mg/dL" },
  { id: "test-kidney", code: "RFT", nameAr: "وظائف الكلى (Urea & Creatinine)", nameEn: "Renal Function Test", category: "الكيمياء السريرية", price: 18000, specimen: "مصل دم", maleRange: "0.7-1.3", femaleRange: "0.6-1.1", childRange: "0.3-0.7", unit: "mg/dL" },
  { id: "test-liver", code: "LFT", nameAr: "وظائف الكبد (LFT)", nameEn: "Liver Function Tests", category: "الكيمياء السريرية", price: 22000, specimen: "مصل دم", maleRange: "ALT<40", femaleRange: "ALT<35", childRange: "ALT<30", unit: "U/L" },
  { id: "test-tsh", code: "TSH", nameAr: "هرمون الغدة الدرقية (TSH)", nameEn: "Thyroid Stimulating Hormone", category: "الهرمونات", price: 18000, specimen: "مصل دم", maleRange: "0.4-4.0", femaleRange: "0.4-4.0", childRange: "0.5-5.0", unit: "mIU/L" },
  { id: "test-vitd", code: "VitD", nameAr: "فيتامين د3 (Vitamin D3)", nameEn: "Vitamin D3 Total", category: "الفيتامينات والمناعة", price: 30000, specimen: "مصل دم", maleRange: "30-100", femaleRange: "30-100", childRange: "30-100", unit: "ng/mL" },
  { id: "test-urine", code: "GUE", nameAr: "تحليل البول العام (GUE)", nameEn: "General Urine Examination", category: "البول والبراز", price: 7000, specimen: "بول عشوائي", maleRange: "طبيعي", femaleRange: "طبيعي", childRange: "طبيعي", unit: "فحص مجهري" },
  { id: "test-preg", code: "PREG", nameAr: "فحص الحمل (Pregnancy Test)", nameEn: "Pregnancy Test HCG", category: "الهرمونات والخصوبة", price: 5000, specimen: "بول أو مصل", maleRange: "N/A", femaleRange: "سالب / موجب", childRange: "سالب", unit: "" },
];

const SEED_PATIENTS = [
  {
    id: "pat-1001", patientCode: "P-2026-0841", name: "محمد خالد عبد الله",
    age: 42, gender: "ذكر", phone: "07709876543",
    doctorName: "د. علي حسين (استشاري باطنية)",
    date: "2026-07-24", time: "09:30 ص", status: "مكتمل",
    orders: [
      { testId: "test-cbc", testNameAr: "صورة الدم الكاملة (CBC)", category: "أمراض الدم", price: 15000, resultValue: "تقرير خارجي", flag: "normal", status: "completed" },
      { testId: "test-fbs", testNameAr: "سكر الدم الصائم (FBS)", category: "الكيمياء السريرية", price: 8000, resultValue: "135", flag: "high", referenceRange: "70-99 mg/dL", unit: "mg/dL", status: "completed" },
      { testId: "test-hba1c", testNameAr: "السكر التراكمي (HbA1c)", category: "الكيمياء السريرية", price: 20000, resultValue: "7.1", flag: "high", referenceRange: "< 5.7 %", unit: "%", status: "completed" },
    ],
    totalAmount: 43000, paidAmount: 43000, discount: 0, notes: "المريض يعاني من ارتفاع سكر الدم.",
  },
  {
    id: "pat-1002", patientCode: "P-2026-0842", name: "سارة عمر السعدي",
    age: 29, gender: "أنثى", phone: "07812345678",
    doctorName: "د. مريم الفارس (طبيبة نسائية)",
    date: "2026-07-24", time: "10:15 ص", status: "جاهز للطباعة",
    orders: [
      { testId: "test-vitd", testNameAr: "فيتامين د3 (Vitamin D3)", category: "الفيتامينات والمناعة", price: 30000, resultValue: "12.4", flag: "low", referenceRange: "30-100 ng/mL", unit: "ng/mL", status: "completed" },
      { testId: "test-tsh", testNameAr: "هرمون الغدة الدرقية (TSH)", category: "الهرمونات", price: 18000, resultValue: "3.2", flag: "normal", referenceRange: "0.4-4.0 mIU/L", unit: "mIU/L", status: "completed" },
    ],
    totalAmount: 48000, paidAmount: 48000, discount: 0,
  },
  {
    id: "pat-1003", patientCode: "P-2026-0843", name: "عمر جاسم التميمي",
    age: 55, gender: "ذكر", phone: "07715554433",
    doctorName: "د. طارق النجفي (استشاري قلب)",
    date: "2026-07-24", time: "11:00 ص", status: "قيد التحليل",
    orders: [
      { testId: "test-lipid", testNameAr: "فحص الدهون الكامل (Lipid Profile)", category: "الكيمياء السريرية", price: 25000, status: "processing" },
      { testId: "test-kidney", testNameAr: "وظائف الكلى (Urea & Creatinine)", category: "الكيمياء السريرية", price: 18000, status: "processing" },
    ],
    totalAmount: 43000, paidAmount: 20000, discount: 0, notes: "متبقي 23,000 دينار عند استلام النتيجة.",
  },
];

const SEED_DOCTORS = [
  { id: "doc-1", name: "د. علي حسين الزبيدي", specialty: "استشاري الأمراض الباطنية والغدد", phone: "07701112233", clinicAddress: "عيادات المجمع الطبي - العيادة 4", totalReferredPatients: 142, totalRevenue: 2850000 },
  { id: "doc-2", name: "د. مريم الفارس", specialty: "أخصائية النسائية والتوليد والعقم", phone: "07802223344", clinicAddress: "شارع فلسطين - مجمع العافية الطبي", totalReferredPatients: 98, totalRevenue: 1960000 },
  { id: "doc-3", name: "د. طارق النجفي", specialty: "استشاري أمراض القلب والقسطرة", phone: "07713334455", clinicAddress: "مستشفى السلام التخصصي - ط2", totalReferredPatients: 75, totalRevenue: 1500000 },
  { id: "doc-4", name: "د. حيدر العبيدي", specialty: "طب الأطفال والخدج", phone: "07504445566", clinicAddress: "مجمع الأطباء المركزي", totalReferredPatients: 64, totalRevenue: 980000 },
];

const SEED_TRANSACTIONS = [
  { id: "trx-1", date: "2026-07-24", time: "09:35 ص", type: "إيراد", category: "فحوصات مرضى", amount: 43000, description: "تسديد فحوصات المريض: محمد خالد عبد الله", patientName: "محمد خالد عبد الله", referenceNo: "REC-901", paymentMethod: "نقداً" },
  { id: "trx-2", date: "2026-07-24", time: "10:20 ص", type: "إيراد", category: "فحوصات مرضى", amount: 48000, description: "تسديد فحوصات المريضة: سارة عمر السعدي", patientName: "سارة عمر السعدي", referenceNo: "REC-902", paymentMethod: "نقداً" },
  { id: "trx-3", date: "2026-07-24", time: "10:45 ص", type: "مصروف", category: "مستلزمات تشغيلية", amount: 150000, description: "شراء كواشف CBC وأنابيب EDTA", referenceNo: "EXP-401", paymentMethod: "نقداً" },
  { id: "trx-4", date: "2026-07-24", time: "11:05 ص", type: "إيراد", category: "فحوصات مرضى", amount: 20000, description: "دفعة أولية للمريض: عمر جاسم التميمي", patientName: "عمر جاسم التميمي", referenceNo: "REC-903", paymentMethod: "نقداً" },
];

const SEED_USERS = [
  { id: "usr-admin", name: "المدير العام", username: "admin", password: "admin", role: "مدير", status: "نشط", phone: "07700000000", permissions: { all: true } },
  { id: "usr-lab1", name: "سمان علي", username: "saman", password: "123", role: "أخصائي تحاليل", status: "نشط", phone: "07701234567", permissions: { patients: true, printResults: true } },
  { id: "usr-lab2", name: "د. مثنى", username: "dr.muthana", password: "123", role: "مستخدم", status: "نشط", phone: "07809998877", permissions: { patients: true, tests: true, printResults: true } },
];

const SEED_MATERIALS = [
  { id: "mat-1", code: "M001", name: "أنابيب EDTA (CBC)", category: "أنابيب جمع الدم", quantity: 200, minQuantity: 50, unit: "أنبوب", expiryDate: "2027-06-30", supplier: "شركة الفجر الطبية", costPrice: 500 },
  { id: "mat-2", code: "M002", name: "كواشف السكر (Glucose Reagent)", category: "كواشف كيميائية", quantity: 15, minQuantity: 20, unit: "زجاجة", expiryDate: "2026-12-31", supplier: "Randox UK", costPrice: 85000 },
  { id: "mat-3", code: "M003", name: "أنابيب جل فصل المصل", category: "أنابيب جمع الدم", quantity: 300, minQuantity: 100, unit: "أنبوب", expiryDate: "2027-03-15", supplier: "شركة الفجر الطبية", costPrice: 600 },
  { id: "mat-4", code: "M004", name: "كواشف TSH الهرمونية", category: "كواشف هرمونية", quantity: 5, minQuantity: 10, unit: "Kit", expiryDate: "2026-09-30", supplier: "Roche Diagnostics", costPrice: 320000 },
];

async function seedIfEmpty() {
  const existing = await dbGetAll(STORES.labInfo);
  if (existing.length > 0) return;
  await dbPut(STORES.labInfo, SEED_LAB_INFO);
  for (const t of SEED_TESTS) await dbPut(STORES.tests, t);
  for (const p of SEED_PATIENTS) await dbPut(STORES.patients, p);
  for (const d of SEED_DOCTORS) await dbPut(STORES.doctors, d);
  for (const tx of SEED_TRANSACTIONS) await dbPut(STORES.transactions, tx);
  for (const u of SEED_USERS) await dbPut(STORES.users, u);
  for (const m of SEED_MATERIALS) await dbPut(STORES.materials, m);
}

// ============================================================
// HELPERS
// ============================================================
const fmtNum = (n) => Number(n || 0).toLocaleString("ar-IQ");
const genId = (prefix) => `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
const today = () => new Date().toISOString().split("T")[0];
const nowTime = () => new Date().toLocaleTimeString("ar-IQ", { hour: "2-digit", minute: "2-digit" });

const STATUS_COLORS = {
  "مكتمل": "bg-emerald-500/20 text-emerald-300 border-emerald-500/40",
  "جاهز للطباعة": "bg-blue-500/20 text-blue-300 border-blue-500/40",
  "قيد التحليل": "bg-amber-500/20 text-amber-300 border-amber-500/40",
  "بانتظار السحب": "bg-slate-500/20 text-slate-300 border-slate-500/40",
};

// ============================================================
// COMPONENTS
// ============================================================

// Toast Notification
function Toast({ msg, onClose }) {
  useEffect(() => { const t = setTimeout(onClose, 3000); return () => clearTimeout(t); }, [onClose]);
  return (
    <div className="fixed bottom-6 right-6 z-50 bg-emerald-600 text-white px-5 py-3 rounded-xl shadow-2xl flex items-center gap-3 text-sm font-bold animate-pulse">
      <CheckCircle className="w-5 h-5" /> {msg}
    </div>
  );
}

// Confirm Dialog
function ConfirmDialog({ msg, onConfirm, onCancel }) {
  return (
    <div className="fixed inset-0 z-50 bg-black/70 flex items-center justify-center p-4" dir="rtl">
      <div className="bg-slate-800 border border-slate-700 rounded-2xl p-6 w-full max-w-sm shadow-2xl space-y-4">
        <p className="text-white text-center font-bold">{msg}</p>
        <div className="flex gap-3">
          <button onClick={onConfirm} className="flex-1 bg-rose-600 hover:bg-rose-500 text-white py-2 rounded-xl font-bold transition">تأكيد الحذف</button>
          <button onClick={onCancel} className="flex-1 bg-slate-700 hover:bg-slate-600 text-white py-2 rounded-xl font-bold transition">إلغاء</button>
        </div>
      </div>
    </div>
  );
}

// Stat Card
function StatCard({ icon: Icon, label, value, color, sub }) {
  return (
    <div className={`bg-slate-800/60 border border-slate-700/50 rounded-2xl p-4 flex items-center gap-4`}>
      <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${color}`}>
        <Icon className="w-6 h-6" />
      </div>
      <div>
        <p className="text-slate-400 text-xs">{label}</p>
        <p className="text-white text-xl font-black">{value}</p>
        {sub && <p className="text-slate-500 text-xs">{sub}</p>}
      </div>
    </div>
  );
}

// Module Header
function ModHeader({ title, onBack, action }) {
  return (
    <div className="flex items-center justify-between mb-6">
      <div className="flex items-center gap-3">
        <button onClick={onBack} className="p-2 rounded-xl bg-slate-700 hover:bg-slate-600 text-slate-300 transition">
          <ArrowLeft className="w-5 h-5" />
        </button>
        <h2 className="text-xl font-black text-white">{title}</h2>
      </div>
      {action}
    </div>
  );
}

// ============================================================
// MODULE: DASHBOARD
// ============================================================
function Dashboard({ labInfo, patients, tests, doctors, transactions, materials, currentUser, onOpenModule }) {
  const totalRevenue = transactions.filter(t => t.type === "إيراد").reduce((s, t) => s + t.amount, 0);
  const totalExpenses = transactions.filter(t => t.type === "مصروف").reduce((s, t) => s + t.amount, 0);
  const pendingCount = patients.filter(p => p.status === "قيد التحليل" || p.status === "جاهز للطباعة").length;
  const lowStock = materials.filter(m => m.quantity <= m.minQuantity).length;

  const modules = [
    { id: "patients", label: "بيانات المرضى", icon: Users, color: "from-blue-600 to-blue-800", badge: patients.length },
    { id: "print-results", label: "طباعة النتائج", icon: Printer, color: "from-emerald-600 to-emerald-800", badge: pendingCount > 0 ? pendingCount : null, badgeColor: "bg-amber-500" },
    { id: "tests", label: "إدارة التحاليل", icon: FlaskConical, color: "from-purple-600 to-purple-800", badge: tests.length },
    { id: "doctors", label: "إدارة الأطباء", icon: UserCheck, color: "from-teal-600 to-teal-800", badge: doctors.length },
    { id: "accounts", label: "حسابات المختبر", icon: DollarSign, color: "from-amber-600 to-amber-800" },
    { id: "expenses", label: "مصروفات المختبر", icon: CreditCard, color: "from-rose-600 to-rose-800" },
    { id: "materials", label: "إدارة المواد", icon: Package, color: "from-cyan-600 to-cyan-800", badge: lowStock > 0 ? `${lowStock} منخفض` : null, badgeColor: "bg-rose-500" },
    { id: "users", label: "إدارة المستخدمين", icon: UserCog, color: "from-slate-600 to-slate-800", badge: SEED_USERS.length },
  ];

  return (
    <div className="space-y-6" dir="rtl">
      {/* Header */}
      <div className="bg-gradient-to-l from-blue-900/40 to-slate-800/40 border border-slate-700/50 rounded-2xl p-6">
        <div className="flex items-center gap-4">
          <div className="w-14 h-14 bg-blue-600 rounded-2xl flex items-center justify-center">
            <Microscope className="w-7 h-7 text-white" />
          </div>
          <div>
            <h1 className="text-2xl font-black text-white">{labInfo?.nameAr || "مختبرات الأمل"}</h1>
            <p className="text-blue-300 text-sm">{labInfo?.subtitle}</p>
            <p className="text-slate-400 text-xs mt-1">مرحباً، {currentUser?.name} · {new Date().toLocaleDateString("ar-IQ", { weekday: "long", year: "numeric", month: "long", day: "numeric" })}</p>
          </div>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 gap-3">
        <StatCard icon={Users} label="إجمالي المرضى" value={patients.length} color="bg-blue-500/20 text-blue-400" sub="في قاعدة البيانات" />
        <StatCard icon={Activity} label="بانتظار النتائج" value={pendingCount} color="bg-amber-500/20 text-amber-400" sub="قيد التحليل / جاهز" />
        <StatCard icon={TrendingUp} label="إجمالي الإيرادات" value={`${fmtNum(totalRevenue)} د.ع`} color="bg-emerald-500/20 text-emerald-400" />
        <StatCard icon={Package} label="مواد منخفضة" value={lowStock} color="bg-rose-500/20 text-rose-400" sub="تحت الحد الأدنى" />
      </div>

      {/* Modules Grid */}
      <div>
        <h3 className="text-slate-400 text-sm font-bold mb-3">الوحدات الرئيسية</h3>
        <div className="grid grid-cols-2 gap-3">
          {modules.map((m) => (
            <button
              key={m.id}
              onClick={() => onOpenModule(m.id)}
              className={`bg-gradient-to-br ${m.color} p-4 rounded-2xl text-right relative transition hover:scale-[1.02] active:scale-[0.98]`}
            >
              {m.badge !== null && m.badge !== undefined && (
                <span className={`absolute top-2 left-2 ${m.badgeColor || "bg-white/20"} text-white text-[10px] font-black px-2 py-0.5 rounded-full`}>
                  {m.badge}
                </span>
              )}
              <m.icon className="w-7 h-7 text-white/80 mb-2" />
              <p className="text-white font-black text-sm">{m.label}</p>
            </button>
          ))}
        </div>
      </div>

      {/* DB Status */}
      <div className="bg-slate-800/40 border border-emerald-500/20 rounded-xl p-3 flex items-center gap-3">
        <Database className="w-5 h-5 text-emerald-400" />
        <div>
          <p className="text-emerald-400 text-xs font-black">قاعدة البيانات: متصلة ✓</p>
          <p className="text-slate-500 text-[10px]">IndexedDB — بيانات محفوظة محلياً على جهازك</p>
        </div>
      </div>
    </div>
  );
}

// ============================================================
// MODULE: PATIENTS
// ============================================================
function PatientsModule({ patients, tests, doctors, onAdd, onDelete, onBack, showToast }) {
  const [search, setSearch] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [confirm, setConfirm] = useState(null);
  const [form, setForm] = useState({ name: "", age: "", gender: "ذكر", phone: "", doctorName: "", notes: "", selectedTests: [] });

  const filtered = patients.filter(p =>
    p.name.includes(search) || p.patientCode?.includes(search) || p.phone?.includes(search)
  );

  const handleAdd = async () => {
    if (!form.name || !form.age) return;
    const totalAmount = form.selectedTests.reduce((s, tid) => {
      const t = tests.find(x => x.id === tid); return s + (t ? t.price : 0);
    }, 0);
    const newPatient = {
      id: genId("pat"),
      patientCode: `P-2026-${String(patients.length + 901).padStart(4, "0")}`,
      name: form.name, age: parseInt(form.age), gender: form.gender,
      phone: form.phone, doctorName: form.doctorName,
      date: today(), time: nowTime(), status: "بانتظار السحب",
      orders: form.selectedTests.map(tid => {
        const t = tests.find(x => x.id === tid);
        return { testId: tid, testNameAr: t?.nameAr || tid, category: t?.category || "", price: t?.price || 0, status: "pending" };
      }),
      totalAmount, paidAmount: totalAmount, discount: 0, notes: form.notes,
    };
    await onAdd(newPatient);
    setForm({ name: "", age: "", gender: "ذكر", phone: "", doctorName: "", notes: "", selectedTests: [] });
    setShowForm(false);
    showToast("تم إضافة المريض بنجاح");
  };

  return (
    <div className="space-y-4" dir="rtl">
      <ModHeader title={`بيانات المرضى (${patients.length})`} onBack={onBack}
        action={<button onClick={() => setShowForm(true)} className="bg-blue-600 hover:bg-blue-500 text-white px-4 py-2 rounded-xl text-sm font-bold flex items-center gap-2 transition"><Plus className="w-4 h-4" /> مريض جديد</button>}
      />

      <div className="relative">
        <Search className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
        <input value={search} onChange={e => setSearch(e.target.value)} placeholder="بحث بالاسم أو الكود أو الهاتف..."
          className="w-full bg-slate-800 border border-slate-700 rounded-xl py-2.5 pr-10 pl-4 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-blue-500" />
      </div>

      <div className="space-y-3">
        {filtered.map(p => (
          <div key={p.id} className="bg-slate-800/60 border border-slate-700/50 rounded-xl p-4 space-y-2">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-white font-black">{p.name}</p>
                <p className="text-slate-400 text-xs">{p.patientCode} · {p.age} سنة · {p.gender}</p>
                <p className="text-slate-500 text-xs">{p.doctorName}</p>
              </div>
              <div className="flex items-center gap-2">
                <span className={`text-[10px] font-bold px-2 py-1 rounded-lg border ${STATUS_COLORS[p.status] || "bg-slate-700 text-slate-300 border-slate-600"}`}>{p.status}</span>
                <button onClick={() => setConfirm(p.id)} className="p-1.5 rounded-lg bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 transition"><Trash2 className="w-3.5 h-3.5" /></button>
              </div>
            </div>
            <div className="flex items-center justify-between text-xs">
              <span className="text-slate-500">{p.date} · {p.orders?.length || 0} تحليل</span>
              <span className="text-emerald-400 font-bold">{fmtNum(p.totalAmount)} د.ع</span>
            </div>
          </div>
        ))}
        {filtered.length === 0 && <p className="text-center text-slate-500 py-8">لا توجد نتائج</p>}
      </div>

      {/* Add Form Modal */}
      {showForm && (
        <div className="fixed inset-0 z-40 bg-black/70 flex items-end justify-center" dir="rtl">
          <div className="bg-slate-900 border-t border-slate-700 rounded-t-3xl w-full max-w-lg p-6 space-y-4 max-h-[85vh] overflow-y-auto">
            <div className="flex items-center justify-between">
              <h3 className="text-white font-black text-lg">إضافة مريض جديد</h3>
              <button onClick={() => setShowForm(false)} className="p-2 rounded-xl bg-slate-800 text-slate-400"><X className="w-5 h-5" /></button>
            </div>

            {[
              { label: "اسم المريض *", field: "name", placeholder: "الاسم الكامل" },
              { label: "العمر *", field: "age", placeholder: "بالسنوات", type: "number" },
              { label: "رقم الهاتف", field: "phone", placeholder: "07xxxxxxxxx" },
              { label: "الطبيب المحول", field: "doctorName", placeholder: "اسم الطبيب" },
            ].map(({ label, field, placeholder, type }) => (
              <div key={field}>
                <label className="text-slate-400 text-xs mb-1 block">{label}</label>
                <input type={type || "text"} value={form[field]} onChange={e => setForm(f => ({ ...f, [field]: e.target.value }))}
                  placeholder={placeholder}
                  className="w-full bg-slate-800 border border-slate-700 rounded-xl px-4 py-2.5 text-sm text-white placeholder:text-slate-600 focus:outline-none focus:border-blue-500" />
              </div>
            ))}

            <div>
              <label className="text-slate-400 text-xs mb-1 block">الجنس</label>
              <div className="flex gap-2">
                {["ذكر", "أنثى", "طفل"].map(g => (
                  <button key={g} onClick={() => setForm(f => ({ ...f, gender: g }))}
                    className={`flex-1 py-2 rounded-xl text-sm font-bold transition ${form.gender === g ? "bg-blue-600 text-white" : "bg-slate-800 text-slate-400 hover:bg-slate-700"}`}>
                    {g}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="text-slate-400 text-xs mb-1 block">التحاليل المطلوبة</label>
              <div className="space-y-1 max-h-32 overflow-y-auto">
                {tests.map(t => (
                  <label key={t.id} className="flex items-center gap-2 cursor-pointer p-2 rounded-lg hover:bg-slate-800">
                    <input type="checkbox" checked={form.selectedTests.includes(t.id)}
                      onChange={e => setForm(f => ({ ...f, selectedTests: e.target.checked ? [...f.selectedTests, t.id] : f.selectedTests.filter(x => x !== t.id) }))}
                      className="accent-blue-500" />
                    <span className="text-white text-xs">{t.nameAr}</span>
                    <span className="text-emerald-400 text-xs mr-auto">{fmtNum(t.price)} د.ع</span>
                  </label>
                ))}
              </div>
              {form.selectedTests.length > 0 && (
                <p className="text-emerald-400 text-sm font-bold mt-2">
                  المجموع: {fmtNum(form.selectedTests.reduce((s, tid) => { const t = tests.find(x => x.id === tid); return s + (t?.price || 0); }, 0))} د.ع
                </p>
              )}
            </div>

            <div>
              <label className="text-slate-400 text-xs mb-1 block">ملاحظات</label>
              <textarea value={form.notes} onChange={e => setForm(f => ({ ...f, notes: e.target.value }))} rows={2}
                className="w-full bg-slate-800 border border-slate-700 rounded-xl px-4 py-2.5 text-sm text-white resize-none focus:outline-none focus:border-blue-500" />
            </div>

            <button onClick={handleAdd} className="w-full bg-blue-600 hover:bg-blue-500 text-white py-3 rounded-xl font-black transition flex items-center justify-center gap-2">
              <Save className="w-5 h-5" /> حفظ في قاعدة البيانات
            </button>
          </div>
        </div>
      )}

      {confirm && (
        <ConfirmDialog msg="هل تريد حذف هذا المريض من قاعدة البيانات؟"
          onConfirm={async () => { await onDelete(confirm); setConfirm(null); showToast("تم الحذف بنجاح"); }}
          onCancel={() => setConfirm(null)} />
      )}
    </div>
  );
}

// ============================================================
// MODULE: TESTS
// ============================================================
function TestsModule({ tests, onAdd, onDelete, onBack, showToast }) {
  const [search, setSearch] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [confirm, setConfirm] = useState(null);
  const [form, setForm] = useState({ code: "", nameAr: "", nameEn: "", category: "", price: "", specimen: "", maleRange: "", femaleRange: "", unit: "" });

  const cats = [...new Set(tests.map(t => t.category))];
  const filtered = tests.filter(t => t.nameAr.includes(search) || t.code.includes(search) || t.category.includes(search));

  const handleAdd = async () => {
    if (!form.nameAr || !form.price) return;
    const newTest = { ...form, id: genId("test"), price: parseInt(form.price), childRange: form.femaleRange };
    await onAdd(newTest);
    setForm({ code: "", nameAr: "", nameEn: "", category: "", price: "", specimen: "", maleRange: "", femaleRange: "", unit: "" });
    setShowForm(false);
    showToast("تم إضافة التحليل بنجاح");
  };

  const byCategory = cats.reduce((acc, cat) => {
    acc[cat] = filtered.filter(t => t.category === cat);
    return acc;
  }, {});

  return (
    <div className="space-y-4" dir="rtl">
      <ModHeader title={`إدارة التحاليل (${tests.length})`} onBack={onBack}
        action={<button onClick={() => setShowForm(true)} className="bg-purple-600 hover:bg-purple-500 text-white px-4 py-2 rounded-xl text-sm font-bold flex items-center gap-2 transition"><Plus className="w-4 h-4" /> تحليل جديد</button>}
      />

      <div className="relative">
        <Search className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
        <input value={search} onChange={e => setSearch(e.target.value)} placeholder="بحث بالاسم أو الكود أو التصنيف..."
          className="w-full bg-slate-800 border border-slate-700 rounded-xl py-2.5 pr-10 pl-4 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-purple-500" />
      </div>

      {Object.entries(byCategory).filter(([, ts]) => ts.length > 0).map(([cat, ts]) => (
        <div key={cat}>
          <p className="text-slate-500 text-xs font-bold mb-2 flex items-center gap-2">
            <Beaker className="w-3.5 h-3.5" /> {cat} ({ts.length})
          </p>
          <div className="space-y-2">
            {ts.map(t => (
              <div key={t.id} className="bg-slate-800/60 border border-slate-700/40 rounded-xl p-3 flex items-center justify-between">
                <div>
                  <p className="text-white font-bold text-sm">{t.nameAr}</p>
                  <p className="text-slate-500 text-xs">{t.code} · {t.specimen}</p>
                  <p className="text-slate-400 text-xs">ذكر: {t.maleRange} · أنثى: {t.femaleRange}</p>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-emerald-400 font-black text-sm">{fmtNum(t.price)}<span className="text-[10px] text-slate-500"> د.ع</span></span>
                  <button onClick={() => setConfirm(t.id)} className="p-1.5 rounded-lg bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 transition"><Trash2 className="w-3.5 h-3.5" /></button>
                </div>
              </div>
            ))}
          </div>
        </div>
      ))}

      {/* Add Form */}
      {showForm && (
        <div className="fixed inset-0 z-40 bg-black/70 flex items-end justify-center" dir="rtl">
          <div className="bg-slate-900 border-t border-slate-700 rounded-t-3xl w-full max-w-lg p-6 space-y-3 max-h-[85vh] overflow-y-auto">
            <div className="flex items-center justify-between">
              <h3 className="text-white font-black text-lg">إضافة تحليل جديد</h3>
              <button onClick={() => setShowForm(false)} className="p-2 rounded-xl bg-slate-800 text-slate-400"><X className="w-5 h-5" /></button>
            </div>
            {[
              { label: "الاسم بالعربية *", field: "nameAr" }, { label: "الاسم بالإنجليزية", field: "nameEn" },
              { label: "الكود", field: "code" }, { label: "التصنيف *", field: "category" },
              { label: "السعر (د.ع) *", field: "price", type: "number" }, { label: "نوع العينة", field: "specimen" },
              { label: "النطاق الطبيعي (ذكر)", field: "maleRange" }, { label: "النطاق الطبيعي (أنثى)", field: "femaleRange" },
              { label: "الوحدة", field: "unit" },
            ].map(({ label, field, type }) => (
              <div key={field}>
                <label className="text-slate-400 text-xs mb-1 block">{label}</label>
                <input type={type || "text"} value={form[field]} onChange={e => setForm(f => ({ ...f, [field]: e.target.value }))}
                  className="w-full bg-slate-800 border border-slate-700 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-purple-500" />
              </div>
            ))}
            <button onClick={handleAdd} className="w-full bg-purple-600 hover:bg-purple-500 text-white py-3 rounded-xl font-black transition flex items-center justify-center gap-2">
              <Save className="w-5 h-5" /> حفظ في قاعدة البيانات
            </button>
          </div>
        </div>
      )}

      {confirm && (
        <ConfirmDialog msg="هل تريد حذف هذا التحليل نهائياً؟"
          onConfirm={async () => { await onDelete(confirm); setConfirm(null); showToast("تم حذف التحليل"); }}
          onCancel={() => setConfirm(null)} />
      )}
    </div>
  );
}

// ============================================================
// MODULE: DOCTORS
// ============================================================
function DoctorsModule({ doctors, onAdd, onDelete, onBack, showToast }) {
  const [showForm, setShowForm] = useState(false);
  const [confirm, setConfirm] = useState(null);
  const [form, setForm] = useState({ name: "", specialty: "", phone: "", clinicAddress: "" });

  const handleAdd = async () => {
    if (!form.name) return;
    await onAdd({ ...form, id: genId("doc"), totalReferredPatients: 0, totalRevenue: 0 });
    setForm({ name: "", specialty: "", phone: "", clinicAddress: "" });
    setShowForm(false);
    showToast("تم إضافة الطبيب بنجاح");
  };

  return (
    <div className="space-y-4" dir="rtl">
      <ModHeader title={`إدارة الأطباء (${doctors.length})`} onBack={onBack}
        action={<button onClick={() => setShowForm(true)} className="bg-teal-600 hover:bg-teal-500 text-white px-4 py-2 rounded-xl text-sm font-bold flex items-center gap-2 transition"><Plus className="w-4 h-4" /> طبيب جديد</button>}
      />
      <div className="space-y-3">
        {doctors.map(d => (
          <div key={d.id} className="bg-slate-800/60 border border-slate-700/50 rounded-xl p-4">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-white font-black">{d.name}</p>
                <p className="text-teal-400 text-xs font-bold">{d.specialty}</p>
                <p className="text-slate-500 text-xs mt-1">{d.clinicAddress}</p>
                <p className="text-slate-400 text-xs">{d.phone}</p>
              </div>
              <button onClick={() => setConfirm(d.id)} className="p-1.5 rounded-lg bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 transition"><Trash2 className="w-3.5 h-3.5" /></button>
            </div>
            <div className="flex gap-4 mt-3 pt-3 border-t border-slate-700/50 text-xs">
              <span className="text-slate-400">المرضى: <span className="text-white font-bold">{d.totalReferredPatients}</span></span>
              <span className="text-slate-400">الإيرادات: <span className="text-emerald-400 font-bold">{fmtNum(d.totalRevenue)} د.ع</span></span>
            </div>
          </div>
        ))}
      </div>

      {showForm && (
        <div className="fixed inset-0 z-40 bg-black/70 flex items-end justify-center" dir="rtl">
          <div className="bg-slate-900 border-t border-slate-700 rounded-t-3xl w-full max-w-lg p-6 space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-white font-black text-lg">إضافة طبيب جديد</h3>
              <button onClick={() => setShowForm(false)} className="p-2 rounded-xl bg-slate-800 text-slate-400"><X className="w-5 h-5" /></button>
            </div>
            {[
              { label: "اسم الطبيب *", field: "name" }, { label: "التخصص", field: "specialty" },
              { label: "رقم الهاتف", field: "phone" }, { label: "عنوان العيادة", field: "clinicAddress" },
            ].map(({ label, field }) => (
              <div key={field}>
                <label className="text-slate-400 text-xs mb-1 block">{label}</label>
                <input value={form[field]} onChange={e => setForm(f => ({ ...f, [field]: e.target.value }))}
                  className="w-full bg-slate-800 border border-slate-700 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-teal-500" />
              </div>
            ))}
            <button onClick={handleAdd} className="w-full bg-teal-600 hover:bg-teal-500 text-white py-3 rounded-xl font-black transition flex items-center justify-center gap-2">
              <Save className="w-5 h-5" /> حفظ في قاعدة البيانات
            </button>
          </div>
        </div>
      )}

      {confirm && (
        <ConfirmDialog msg="هل تريد حذف هذا الطبيب نهائياً؟"
          onConfirm={async () => { await onDelete(confirm); setConfirm(null); showToast("تم الحذف بنجاح"); }}
          onCancel={() => setConfirm(null)} />
      )}
    </div>
  );
}

// ============================================================
// MODULE: ACCOUNTS
// ============================================================
function AccountsModule({ transactions, onAdd, onBack, showToast }) {
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ type: "إيراد", category: "", amount: "", description: "", paymentMethod: "نقداً" });

  const totalRevenue = transactions.filter(t => t.type === "إيراد").reduce((s, t) => s + t.amount, 0);
  const totalExpenses = transactions.filter(t => t.type === "مصروف").reduce((s, t) => s + t.amount, 0);
  const balance = totalRevenue - totalExpenses;

  const handleAdd = async () => {
    if (!form.amount || !form.description) return;
    await onAdd({
      ...form, id: genId("trx"), amount: parseInt(form.amount),
      date: today(), time: nowTime(), referenceNo: `REC-${Math.floor(100 + Math.random() * 900)}`
    });
    setForm({ type: "إيراد", category: "", amount: "", description: "", paymentMethod: "نقداً" });
    setShowForm(false);
    showToast("تم تسجيل المعاملة بنجاح");
  };

  return (
    <div className="space-y-4" dir="rtl">
      <ModHeader title="حسابات المختبر" onBack={onBack}
        action={<button onClick={() => setShowForm(true)} className="bg-amber-600 hover:bg-amber-500 text-white px-4 py-2 rounded-xl text-sm font-bold flex items-center gap-2 transition"><Plus className="w-4 h-4" /> إضافة</button>}
      />

      <div className="grid grid-cols-3 gap-2">
        <div className="bg-emerald-900/30 border border-emerald-700/40 rounded-xl p-3 text-center">
          <p className="text-emerald-400 text-[10px] font-bold">الإيرادات</p>
          <p className="text-white font-black text-sm">{fmtNum(totalRevenue)}</p>
          <p className="text-slate-500 text-[10px]">د.ع</p>
        </div>
        <div className="bg-rose-900/30 border border-rose-700/40 rounded-xl p-3 text-center">
          <p className="text-rose-400 text-[10px] font-bold">المصروفات</p>
          <p className="text-white font-black text-sm">{fmtNum(totalExpenses)}</p>
          <p className="text-slate-500 text-[10px]">د.ع</p>
        </div>
        <div className={`${balance >= 0 ? "bg-blue-900/30 border-blue-700/40" : "bg-rose-900/30 border-rose-700/40"} border rounded-xl p-3 text-center`}>
          <p className="text-blue-400 text-[10px] font-bold">الرصيد</p>
          <p className={`font-black text-sm ${balance >= 0 ? "text-blue-300" : "text-rose-300"}`}>{fmtNum(Math.abs(balance))}</p>
          <p className="text-slate-500 text-[10px]">د.ع</p>
        </div>
      </div>

      <div className="space-y-2">
        {transactions.slice().reverse().map(t => (
          <div key={t.id} className="bg-slate-800/60 border border-slate-700/40 rounded-xl p-3 flex items-center justify-between">
            <div>
              <p className="text-white text-sm font-bold">{t.description}</p>
              <p className="text-slate-500 text-xs">{t.date} · {t.referenceNo} · {t.paymentMethod}</p>
            </div>
            <span className={`font-black text-sm ${t.type === "إيراد" ? "text-emerald-400" : "text-rose-400"}`}>
              {t.type === "إيراد" ? "+" : "-"}{fmtNum(t.amount)}
            </span>
          </div>
        ))}
      </div>

      {showForm && (
        <div className="fixed inset-0 z-40 bg-black/70 flex items-end justify-center" dir="rtl">
          <div className="bg-slate-900 border-t border-slate-700 rounded-t-3xl w-full max-w-lg p-6 space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-white font-black text-lg">تسجيل معاملة مالية</h3>
              <button onClick={() => setShowForm(false)} className="p-2 rounded-xl bg-slate-800 text-slate-400"><X className="w-5 h-5" /></button>
            </div>
            <div>
              <label className="text-slate-400 text-xs mb-1 block">النوع</label>
              <div className="flex gap-2">
                {["إيراد", "مصروف"].map(t => (
                  <button key={t} onClick={() => setForm(f => ({ ...f, type: t }))}
                    className={`flex-1 py-2 rounded-xl text-sm font-bold transition ${form.type === t ? (t === "إيراد" ? "bg-emerald-600" : "bg-rose-600") + " text-white" : "bg-slate-800 text-slate-400"}`}>{t}</button>
                ))}
              </div>
            </div>
            {[
              { label: "التصنيف", field: "category" }, { label: "المبلغ (د.ع) *", field: "amount", type: "number" },
              { label: "الوصف *", field: "description" },
            ].map(({ label, field, type }) => (
              <div key={field}>
                <label className="text-slate-400 text-xs mb-1 block">{label}</label>
                <input type={type || "text"} value={form[field]} onChange={e => setForm(f => ({ ...f, [field]: e.target.value }))}
                  className="w-full bg-slate-800 border border-slate-700 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-amber-500" />
              </div>
            ))}
            <div>
              <label className="text-slate-400 text-xs mb-1 block">طريقة الدفع</label>
              <div className="flex gap-2">
                {["نقداً", "بطاقة إلكترونية", "تأمين صحي"].map(m => (
                  <button key={m} onClick={() => setForm(f => ({ ...f, paymentMethod: m }))}
                    className={`flex-1 py-2 rounded-xl text-xs font-bold transition ${form.paymentMethod === m ? "bg-amber-600 text-white" : "bg-slate-800 text-slate-400"}`}>{m}</button>
                ))}
              </div>
            </div>
            <button onClick={handleAdd} className="w-full bg-amber-600 hover:bg-amber-500 text-white py-3 rounded-xl font-black transition flex items-center justify-center gap-2">
              <Save className="w-5 h-5" /> حفظ في قاعدة البيانات
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

// ============================================================
// MODULE: MATERIALS
// ============================================================
function MaterialsModule({ materials, onAdd, onDelete, onUpdate, onBack, showToast }) {
  const [showForm, setShowForm] = useState(false);
  const [confirm, setConfirm] = useState(null);
  const [form, setForm] = useState({ code: "", name: "", category: "", quantity: "", minQuantity: "", unit: "قطعة", expiryDate: "", supplier: "", costPrice: "" });

  const lowStock = materials.filter(m => m.quantity <= m.minQuantity);

  const handleAdd = async () => {
    if (!form.name) return;
    await onAdd({ ...form, id: genId("mat"), quantity: parseInt(form.quantity) || 0, minQuantity: parseInt(form.minQuantity) || 0, costPrice: parseInt(form.costPrice) || 0 });
    setForm({ code: "", name: "", category: "", quantity: "", minQuantity: "", unit: "قطعة", expiryDate: "", supplier: "", costPrice: "" });
    setShowForm(false);
    showToast("تم إضافة المادة بنجاح");
  };

  return (
    <div className="space-y-4" dir="rtl">
      <ModHeader title={`إدارة المواد (${materials.length})`} onBack={onBack}
        action={<button onClick={() => setShowForm(true)} className="bg-cyan-600 hover:bg-cyan-500 text-white px-4 py-2 rounded-xl text-sm font-bold flex items-center gap-2 transition"><Plus className="w-4 h-4" /> مادة جديدة</button>}
      />

      {lowStock.length > 0 && (
        <div className="bg-rose-900/30 border border-rose-700/40 rounded-xl p-3 flex items-center gap-3">
          <AlertTriangle className="w-5 h-5 text-rose-400 flex-shrink-0" />
          <p className="text-rose-300 text-sm font-bold">{lowStock.length} مواد تحت الحد الأدنى للمخزون</p>
        </div>
      )}

      <div className="space-y-3">
        {materials.map(m => {
          const isLow = m.quantity <= m.minQuantity;
          return (
            <div key={m.id} className={`bg-slate-800/60 border ${isLow ? "border-rose-700/50" : "border-slate-700/40"} rounded-xl p-4`}>
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-white font-black">{m.name}</p>
                  <p className="text-slate-500 text-xs">{m.code} · {m.category}</p>
                  <p className="text-slate-400 text-xs">{m.supplier} · ينتهي: {m.expiryDate}</p>
                </div>
                <div className="flex items-center gap-2">
                  <div className="text-center">
                    <p className={`font-black text-lg ${isLow ? "text-rose-400" : "text-emerald-400"}`}>{m.quantity}</p>
                    <p className="text-slate-500 text-[10px]">{m.unit}</p>
                  </div>
                  <button onClick={() => setConfirm(m.id)} className="p-1.5 rounded-lg bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 transition"><Trash2 className="w-3.5 h-3.5" /></button>
                </div>
              </div>
              <div className="mt-2 flex items-center gap-3">
                <div className="flex-1 bg-slate-700 rounded-full h-1.5">
                  <div className={`h-1.5 rounded-full ${isLow ? "bg-rose-500" : "bg-emerald-500"}`}
                    style={{ width: `${Math.min(100, (m.quantity / Math.max(m.minQuantity * 2, 1)) * 100)}%` }} />
                </div>
                <span className="text-slate-500 text-[10px]">الحد: {m.minQuantity}</span>
                <div className="flex gap-1">
                  <button onClick={() => onUpdate(m.id, 1)} className="w-6 h-6 rounded-lg bg-emerald-600/20 hover:bg-emerald-600/40 text-emerald-400 text-xs font-black transition">+</button>
                  <button onClick={() => onUpdate(m.id, -1)} className="w-6 h-6 rounded-lg bg-rose-600/20 hover:bg-rose-600/40 text-rose-400 text-xs font-black transition">-</button>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {showForm && (
        <div className="fixed inset-0 z-40 bg-black/70 flex items-end justify-center" dir="rtl">
          <div className="bg-slate-900 border-t border-slate-700 rounded-t-3xl w-full max-w-lg p-6 space-y-3 max-h-[85vh] overflow-y-auto">
            <div className="flex items-center justify-between">
              <h3 className="text-white font-black text-lg">إضافة مادة جديدة</h3>
              <button onClick={() => setShowForm(false)} className="p-2 rounded-xl bg-slate-800 text-slate-400"><X className="w-5 h-5" /></button>
            </div>
            {[
              { label: "اسم المادة *", field: "name" }, { label: "الكود", field: "code" },
              { label: "التصنيف", field: "category" }, { label: "الكمية الحالية", field: "quantity", type: "number" },
              { label: "الحد الأدنى", field: "minQuantity", type: "number" }, { label: "الوحدة", field: "unit" },
              { label: "المورد", field: "supplier" }, { label: "تاريخ الانتهاء", field: "expiryDate", type: "date" },
              { label: "سعر التكلفة (د.ع)", field: "costPrice", type: "number" },
            ].map(({ label, field, type }) => (
              <div key={field}>
                <label className="text-slate-400 text-xs mb-1 block">{label}</label>
                <input type={type || "text"} value={form[field]} onChange={e => setForm(f => ({ ...f, [field]: e.target.value }))}
                  className="w-full bg-slate-800 border border-slate-700 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-cyan-500" />
              </div>
            ))}
            <button onClick={handleAdd} className="w-full bg-cyan-600 hover:bg-cyan-500 text-white py-3 rounded-xl font-black transition flex items-center justify-center gap-2">
              <Save className="w-5 h-5" /> حفظ في قاعدة البيانات
            </button>
          </div>
        </div>
      )}

      {confirm && (
        <ConfirmDialog msg="هل تريد حذف هذه المادة نهائياً؟"
          onConfirm={async () => { await onDelete(confirm); setConfirm(null); showToast("تم الحذف"); }}
          onCancel={() => setConfirm(null)} />
      )}
    </div>
  );
}

// ============================================================
// MODULE: USERS
// ============================================================
function UsersModule({ users, onAdd, onDelete, onBack, showToast }) {
  const [showForm, setShowForm] = useState(false);
  const [confirm, setConfirm] = useState(null);
  const [form, setForm] = useState({ name: "", username: "", password: "", role: "مستخدم", phone: "" });

  const handleAdd = async () => {
    if (!form.name || !form.username) return;
    await onAdd({ ...form, id: genId("usr"), status: "نشط", lastActive: "الآن", permissions: {} });
    setForm({ name: "", username: "", password: "", role: "مستخدم", phone: "" });
    setShowForm(false);
    showToast("تم إضافة المستخدم بنجاح");
  };

  return (
    <div className="space-y-4" dir="rtl">
      <ModHeader title={`إدارة المستخدمين (${users.length})`} onBack={onBack}
        action={<button onClick={() => setShowForm(true)} className="bg-slate-600 hover:bg-slate-500 text-white px-4 py-2 rounded-xl text-sm font-bold flex items-center gap-2 transition"><Plus className="w-4 h-4" /> مستخدم جديد</button>}
      />
      <div className="space-y-3">
        {users.map(u => (
          <div key={u.id} className="bg-slate-800/60 border border-slate-700/50 rounded-xl p-4 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-slate-700 rounded-full flex items-center justify-center">
                <UserCog className="w-5 h-5 text-slate-400" />
              </div>
              <div>
                <p className="text-white font-black">{u.name}</p>
                <p className="text-slate-400 text-xs">@{u.username} · {u.role}</p>
                <span className={`text-[10px] font-bold ${u.status === "نشط" ? "text-emerald-400" : "text-slate-500"}`}>{u.status}</span>
              </div>
            </div>
            {u.id !== "usr-admin" && (
              <button onClick={() => setConfirm(u.id)} className="p-1.5 rounded-lg bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 transition"><Trash2 className="w-3.5 h-3.5" /></button>
            )}
          </div>
        ))}
      </div>

      {showForm && (
        <div className="fixed inset-0 z-40 bg-black/70 flex items-end justify-center" dir="rtl">
          <div className="bg-slate-900 border-t border-slate-700 rounded-t-3xl w-full max-w-lg p-6 space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-white font-black text-lg">إضافة مستخدم جديد</h3>
              <button onClick={() => setShowForm(false)} className="p-2 rounded-xl bg-slate-800 text-slate-400"><X className="w-5 h-5" /></button>
            </div>
            {[
              { label: "الاسم الكامل *", field: "name" }, { label: "اسم المستخدم *", field: "username" },
              { label: "كلمة المرور", field: "password", type: "password" }, { label: "رقم الهاتف", field: "phone" },
            ].map(({ label, field, type }) => (
              <div key={field}>
                <label className="text-slate-400 text-xs mb-1 block">{label}</label>
                <input type={type || "text"} value={form[field]} onChange={e => setForm(f => ({ ...f, [field]: e.target.value }))}
                  className="w-full bg-slate-800 border border-slate-700 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-slate-500" />
              </div>
            ))}
            <div>
              <label className="text-slate-400 text-xs mb-1 block">الدور</label>
              <select value={form.role} onChange={e => setForm(f => ({ ...f, role: e.target.value }))}
                className="w-full bg-slate-800 border border-slate-700 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none">
                {["مدير", "مستخدم", "أخصائي تحاليل", "فني مختبر", "موظف استقبال"].map(r => <option key={r}>{r}</option>)}
              </select>
            </div>
            <button onClick={handleAdd} className="w-full bg-slate-600 hover:bg-slate-500 text-white py-3 rounded-xl font-black transition flex items-center justify-center gap-2">
              <Save className="w-5 h-5" /> حفظ في قاعدة البيانات
            </button>
          </div>
        </div>
      )}

      {confirm && (
        <ConfirmDialog msg="هل تريد حذف هذا المستخدم؟"
          onConfirm={async () => { await onDelete(confirm); setConfirm(null); showToast("تم الحذف"); }}
          onCancel={() => setConfirm(null)} />
      )}
    </div>
  );
}

// ============================================================
// MODULE: PRINT RESULTS
// ============================================================
function PrintResultsModule({ patients, onBack }) {
  const pending = patients.filter(p => p.status === "جاهز للطباعة" || p.status === "قيد التحليل");
  const [selected, setSelected] = useState(null);

  if (selected) {
    const p = patients.find(x => x.id === selected);
    return (
      <div className="space-y-4" dir="rtl">
        <ModHeader title="تقرير نتائج المريض" onBack={() => setSelected(null)} />
        <div className="bg-slate-800/60 border border-slate-700/50 rounded-xl p-4 space-y-2">
          <p className="text-white font-black text-lg">{p.name}</p>
          <p className="text-slate-400 text-sm">{p.patientCode} · {p.age} سنة · {p.gender}</p>
          <p className="text-slate-500 text-xs">{p.doctorName} · {p.date}</p>
        </div>
        <div className="space-y-2">
          {p.orders?.map((o, i) => (
            <div key={i} className={`bg-slate-800/60 border rounded-xl p-3 ${o.flag === "high" ? "border-rose-700/50" : o.flag === "low" ? "border-amber-700/50" : "border-slate-700/40"}`}>
              <div className="flex justify-between items-start">
                <div>
                  <p className="text-white font-bold text-sm">{o.testNameAr}</p>
                  <p className="text-slate-500 text-xs">{o.category}</p>
                </div>
                <div className="text-right">
                  {o.resultValue && <p className={`font-black ${o.flag === "high" ? "text-rose-400" : o.flag === "low" ? "text-amber-400" : "text-emerald-400"}`}>{o.resultValue} {o.unit}</p>}
                  {o.referenceRange && <p className="text-slate-500 text-[10px]">المرجع: {o.referenceRange}</p>}
                  <span className={`text-[10px] font-bold ${o.status === "completed" ? "text-emerald-400" : o.status === "processing" ? "text-amber-400" : "text-slate-400"}`}>
                    {o.status === "completed" ? "✓ مكتمل" : o.status === "processing" ? "⏳ قيد التحليل" : "⏸ بانتظار"}
                  </span>
                </div>
              </div>
            </div>
          ))}
        </div>
        <div className="bg-slate-800/60 border border-slate-700/50 rounded-xl p-3 flex justify-between">
          <span className="text-slate-400">الإجمالي</span>
          <span className="text-emerald-400 font-black">{fmtNum(p.totalAmount)} د.ع</span>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4" dir="rtl">
      <ModHeader title={`طباعة النتائج (${pending.length} بانتظار)`} onBack={onBack} />
      {pending.length === 0 ? (
        <div className="text-center py-12">
          <CheckCircle className="w-12 h-12 text-emerald-500 mx-auto mb-3" />
          <p className="text-slate-400">جميع النتائج مكتملة</p>
        </div>
      ) : (
        <div className="space-y-3">
          {pending.map(p => (
            <button key={p.id} onClick={() => setSelected(p.id)} className="w-full bg-slate-800/60 border border-slate-700/50 rounded-xl p-4 text-right hover:border-blue-600/50 transition">
              <div className="flex justify-between items-start">
                <div>
                  <p className="text-white font-black">{p.name}</p>
                  <p className="text-slate-400 text-xs">{p.patientCode} · {p.orders?.length} تحليل</p>
                  <p className="text-slate-500 text-xs">{p.date}</p>
                </div>
                <div className="flex items-center gap-2">
                  <span className={`text-[10px] font-bold px-2 py-1 rounded-lg border ${STATUS_COLORS[p.status]}`}>{p.status}</span>
                  <Eye className="w-4 h-4 text-slate-400" />
                </div>
              </div>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

// ============================================================
// LOGIN SCREEN
// ============================================================
function LoginScreen({ users, onLogin }) {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  const handleLogin = () => {
    const user = users.find(u => u.username === username && u.password === password);
    if (user) { onLogin(user); }
    else { setError("اسم المستخدم أو كلمة المرور غير صحيحة"); }
  };

  return (
    <div className="min-h-screen bg-slate-950 flex items-center justify-center p-6" dir="rtl">
      <div className="w-full max-w-sm space-y-6">
        <div className="text-center space-y-3">
          <div className="w-20 h-20 bg-blue-600 rounded-3xl flex items-center justify-center mx-auto shadow-2xl shadow-blue-900/50">
            <Microscope className="w-10 h-10 text-white" />
          </div>
          <h1 className="text-2xl font-black text-white">مختبرات الأمل</h1>
          <p className="text-slate-400 text-sm">نظام إدارة المختبر الطبي</p>
          <div className="flex items-center gap-2 justify-center">
            <Database className="w-4 h-4 text-emerald-400" />
            <span className="text-emerald-400 text-xs font-bold">مرتبط بقاعدة بيانات IndexedDB</span>
          </div>
        </div>

        <div className="bg-slate-800/60 border border-slate-700/50 rounded-2xl p-6 space-y-4">
          <div>
            <label className="text-slate-400 text-xs mb-1 block">اسم المستخدم</label>
            <input value={username} onChange={e => { setUsername(e.target.value); setError(""); }}
              onKeyDown={e => e.key === "Enter" && handleLogin()}
              placeholder="admin"
              className="w-full bg-slate-900 border border-slate-700 rounded-xl px-4 py-3 text-white placeholder:text-slate-600 focus:outline-none focus:border-blue-500 transition" />
          </div>
          <div>
            <label className="text-slate-400 text-xs mb-1 block">كلمة المرور</label>
            <input type="password" value={password} onChange={e => { setPassword(e.target.value); setError(""); }}
              onKeyDown={e => e.key === "Enter" && handleLogin()}
              placeholder="••••••"
              className="w-full bg-slate-900 border border-slate-700 rounded-xl px-4 py-3 text-white placeholder:text-slate-600 focus:outline-none focus:border-blue-500 transition" />
          </div>
          {error && <p className="text-rose-400 text-sm text-center">{error}</p>}
          <button onClick={handleLogin} className="w-full bg-blue-600 hover:bg-blue-500 text-white py-3 rounded-xl font-black transition shadow-lg shadow-blue-900/30">
            دخول إلى النظام
          </button>
        </div>

        <div className="bg-slate-800/30 border border-slate-700/30 rounded-xl p-3 space-y-1">
          <p className="text-slate-500 text-[11px] font-bold text-center mb-2">بيانات تجريبية للدخول:</p>
          {[["admin", "admin", "المدير"], ["saman", "123", "أخصائي تحاليل"], ["dr.muthana", "123", "مستخدم"]].map(([u, p, r]) => (
            <button key={u} onClick={() => { setUsername(u); setPassword(p); setError(""); }}
              className="w-full text-right bg-slate-700/30 hover:bg-slate-700/60 rounded-lg px-3 py-1.5 transition">
              <span className="text-blue-400 text-xs font-mono">{u}</span>
              <span className="text-slate-500 text-xs"> / {p} · </span>
              <span className="text-slate-400 text-xs">{r}</span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

// ============================================================
// MAIN APP
// ============================================================
export default function App() {
  const [loading, setLoading] = useState(true);
  const [currentUser, setCurrentUser] = useState(null);
  const [activeModule, setActiveModule] = useState(null);
  const [toast, setToast] = useState(null);

  const [labInfo, setLabInfo] = useState(null);
  const [patients, setPatients] = useState([]);
  const [tests, setTests] = useState([]);
  const [doctors, setDoctors] = useState([]);
  const [transactions, setTransactions] = useState([]);
  const [users, setUsers] = useState([]);
  const [materials, setMaterials] = useState([]);

  const showToast = useCallback((msg) => { setToast(msg); }, []);

  // Load all data from DB
  const loadAll = useCallback(async () => {
    const [li, pa, te, do_, tr, us, ma] = await Promise.all([
      dbGetAll(STORES.labInfo),
      dbGetAll(STORES.patients),
      dbGetAll(STORES.tests),
      dbGetAll(STORES.doctors),
      dbGetAll(STORES.transactions),
      dbGetAll(STORES.users),
      dbGetAll(STORES.materials),
    ]);
    setLabInfo(li[0] || SEED_LAB_INFO);
    setPatients(pa);
    setTests(te);
    setDoctors(do_);
    setTransactions(tr);
    setUsers(us);
    setMaterials(ma);
  }, []);

  useEffect(() => {
    (async () => {
      await seedIfEmpty();
      await loadAll();
      setLoading(false);
    })();
  }, [loadAll]);

  // CRUD helpers
  const addPatient = async (p) => { await dbPut(STORES.patients, p); setPatients(ps => [p, ...ps]); };
  const deletePatient = async (id) => { await dbDelete(STORES.patients, id); setPatients(ps => ps.filter(p => p.id !== id)); };
  const addTest = async (t) => { await dbPut(STORES.tests, t); setTests(ts => [t, ...ts]); };
  const deleteTest = async (id) => { await dbDelete(STORES.tests, id); setTests(ts => ts.filter(t => t.id !== id)); };
  const addDoctor = async (d) => { await dbPut(STORES.doctors, d); setDoctors(ds => [d, ...ds]); };
  const deleteDoctor = async (id) => { await dbDelete(STORES.doctors, id); setDoctors(ds => ds.filter(d => d.id !== id)); };
  const addTransaction = async (t) => { await dbPut(STORES.transactions, t); setTransactions(ts => [t, ...ts]); };
  const addMaterial = async (m) => { await dbPut(STORES.materials, m); setMaterials(ms => [m, ...ms]); };
  const deleteMaterial = async (id) => { await dbDelete(STORES.materials, id); setMaterials(ms => ms.filter(m => m.id !== id)); };
  const updateMaterialQty = async (id, delta) => {
    setMaterials(ms => ms.map(m => {
      if (m.id !== id) return m;
      const updated = { ...m, quantity: Math.max(0, m.quantity + delta) };
      dbPut(STORES.materials, updated);
      return updated;
    }));
  };
  const addUser = async (u) => { await dbPut(STORES.users, u); setUsers(us => [u, ...us]); };
  const deleteUser = async (id) => { await dbDelete(STORES.users, id); setUsers(us => us.filter(u => u.id !== id)); };

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-950 flex flex-col items-center justify-center gap-4" dir="rtl">
        <div className="w-16 h-16 bg-blue-600 rounded-2xl flex items-center justify-center animate-pulse">
          <Database className="w-8 h-8 text-white" />
        </div>
        <p className="text-white font-bold">جاري تهيئة قاعدة البيانات...</p>
        <p className="text-slate-500 text-sm">IndexedDB — المختبر الأمل الطبي</p>
      </div>
    );
  }

  if (!currentUser) {
    return <LoginScreen users={users} onLogin={(u) => setCurrentUser(u)} />;
  }

  const renderModule = () => {
    switch (activeModule) {
      case "patients": return <PatientsModule patients={patients} tests={tests} doctors={doctors} onAdd={addPatient} onDelete={deletePatient} onBack={() => setActiveModule(null)} showToast={showToast} />;
      case "tests": return <TestsModule tests={tests} onAdd={addTest} onDelete={deleteTest} onBack={() => setActiveModule(null)} showToast={showToast} />;
      case "doctors": return <DoctorsModule doctors={doctors} onAdd={addDoctor} onDelete={deleteDoctor} onBack={() => setActiveModule(null)} showToast={showToast} />;
      case "accounts": return <AccountsModule transactions={transactions} onAdd={addTransaction} onBack={() => setActiveModule(null)} showToast={showToast} />;
      case "expenses": return <AccountsModule transactions={transactions.filter(t => t.type === "مصروف")} onAdd={addTransaction} onBack={() => setActiveModule(null)} showToast={showToast} />;
      case "materials": return <MaterialsModule materials={materials} onAdd={addMaterial} onDelete={deleteMaterial} onUpdate={updateMaterialQty} onBack={() => setActiveModule(null)} showToast={showToast} />;
      case "users": return <UsersModule users={users} onAdd={addUser} onDelete={deleteUser} onBack={() => setActiveModule(null)} showToast={showToast} />;
      case "print-results": return <PrintResultsModule patients={patients} onBack={() => setActiveModule(null)} />;
      default: return <Dashboard labInfo={labInfo} patients={patients} tests={tests} doctors={doctors} transactions={transactions} materials={materials} currentUser={currentUser} onOpenModule={setActiveModule} />;
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100" style={{ fontFamily: "'Cairo', 'Segoe UI', sans-serif" }}>
      {/* Top bar */}
      <div className="bg-slate-900/80 backdrop-blur-sm border-b border-slate-800 px-4 py-2 flex items-center justify-between sticky top-0 z-30" dir="rtl">
        <button onClick={() => setActiveModule(null)} className="flex items-center gap-2">
          <Microscope className="w-5 h-5 text-blue-400" />
          <span className="text-white font-black text-sm hidden sm:block">{labInfo?.nameAr?.split(" ").slice(0, 2).join(" ")}</span>
        </button>
        <div className="flex items-center gap-3">
          <div className="w-2 h-2 bg-emerald-400 rounded-full animate-pulse" title="قاعدة البيانات متصلة" />
          <span className="text-slate-400 text-xs hidden sm:block">{currentUser.name}</span>
          <button onClick={() => setCurrentUser(null)} className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-400 transition" title="خروج">
            <LogOut className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Content */}
      <div className="max-w-2xl mx-auto p-4">
        {renderModule()}
      </div>

      {toast && <Toast msg={toast} onClose={() => setToast(null)} />}
    </div>
  );
}
