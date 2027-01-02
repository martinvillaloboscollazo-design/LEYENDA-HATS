import React, { useState, useEffect, useMemo } from 'react';
import {
  LayoutGrid,
  Package,
  ShoppingBag,
  Truck,
  Users,
  Banknote,
  BarChart3,
  Plus,
  Search,
  CheckCircle2,
  AlertTriangle,
  ArrowRight,
  Printer,
  RotateCcw,
  Trash2,
  Edit3,
  FileText,
  ChevronRight,
  DollarSign,
  TrendingUp,
  Layers,
  Tag,
  X,
  Download,
  Upload,
  Calendar,
  ClipboardCheck,
  Briefcase,
  Award,
  UserCheck,
  Clock,
  Cloud,
  CloudOff,
  RefreshCw,
  HandCoins
} from 'lucide-react';
import { initializeApp, getApps } from 'firebase/app';
import {
  getAuth,
  signInAnonymously,
  signInWithCustomToken,
  onAuthStateChanged
} from 'firebase/auth';
import {
  getFirestore,
  doc,
  onSnapshot,
  setDoc
} from 'firebase/firestore';

// ============================================================================
// CONFIGURACIÓN DE SINCRONIZACIÓN EN TIEMPO REAL (FIREBASE CLOUD - LEYENDA HATS)
// ============================================================================
const USER_FIREBASE_CONFIG = {
  apiKey: "AIzaSyCNs-kIzf-F5d1bL7yNDwtlrGwPgcQhM4s",
  authDomain: "leyenda-hats.firebaseapp.com",
  projectId: "leyenda-hats",
  storageBucket: "leyenda-hats.firebasestorage.app",
  messagingSenderId: "787251878253",
  appId: "1:787251878253:web:d6eae5e532cda1ff18e264"
};

const resolvedFirebaseConfig = (() => {
  if (typeof __firebase_config !== 'undefined' && __firebase_config) {
    try {
      return JSON.parse(__firebase_config);
    } catch (e) {
      return null;
    }
  }
  if (USER_FIREBASE_CONFIG.apiKey && USER_FIREBASE_CONFIG.projectId) {
    return USER_FIREBASE_CONFIG;
  }
  return null;
})();

const firebaseApp =
  resolvedFirebaseConfig && getApps().length === 0
    ? initializeApp(resolvedFirebaseConfig)
    : getApps()[0] || null;

const auth = firebaseApp ? getAuth(firebaseApp) : null;
const db = firebaseApp ? getFirestore(firebaseApp) : null;
const cloudAppId =
  typeof __app_id !== 'undefined' && __app_id ? __app_id : 'leyenda-hats-erp';

const SHARED_DOC_PATH = [
  'artifacts',
  cloudAppId,
  'public',
  'data',
  'erp_state',
  'leyenda_hats_main'
];

const INITIAL_JOB_POSITIONS = [
  {
    id: 'POS-01',
    title: 'Maestro Hormador y Prensado',
    department: 'Producción / Taller',
    defaultPayType: 'Destajo / Pieza',
    defaultRate: 85,
    description: 'Hormado al vapor, prensado de copa y conformado de falda.'
  },
  {
    id: 'POS-02',
    title: 'Costurera / Tafileteado y Forros',
    department: 'Confección',
    defaultPayType: 'Sueldo Fijo Semanal',
    defaultRate: 2800,
    description: 'Colocación de tafilete, sudadera interior y forro satinado.'
  },
  {
    id: 'POS-03',
    title: 'Planchador y Acabado Final',
    department: 'Producción / Taller',
    defaultPayType: 'Destajo / Pieza',
    defaultRate: 65,
    description: 'Planchado de ala, cepillado de pelo y control de calidad.'
  },
  {
    id: 'POS-04',
    title: 'Adornadora (Toquillas y Ribetes)',
    department: 'Acabados',
    defaultPayType: 'Sueldo Fijo Semanal',
    defaultRate: 2500,
    description: 'Montaje de toquillas, hebillas, plumas y ribeteado de orilla.'
  },
  {
    id: 'POS-05',
    title: 'Ejecutivo Ventas Mayoreo y Tienda',
    department: 'Comercial / Almacén',
    defaultPayType: 'Sueldo Fijo Semanal',
    defaultRate: 3200,
    description: 'Atención a clientes mayoristas, surtido de pedidos y facturación.'
  }
];

const INITIAL_INVENTORY = [
  {
    id: 'SOM-001',
    sku: 'TEX-LANA-NEG-58',
    name: 'Sombrero Texana Lana Fina',
    category: 'Sombrero Terminado',
    size: '58 (M)',
    color: 'Negro Carbón',
    cost: 420,
    price: 890,
    stock: 24,
    minStock: 10
  },
  {
    id: 'SOM-002',
    sku: 'FED-CLA-CAM-57',
    name: 'Fedora Clásico Ala Corta',
    category: 'Sombrero Terminado',
    size: '57 (S/M)',
    color: 'Camel / Arena',
    cost: 350,
    price: 750,
    stock: 8,
    minStock: 12
  },
  {
    id: 'SOM-003',
    sku: 'PAL-FIN-NAT-59',
    name: 'Sombrero Palma Fina Tejido Mano',
    category: 'Sombrero Terminado',
    size: '59 (L)',
    color: 'Natural',
    cost: 280,
    price: 620,
    stock: 35,
    minStock: 15
  },
  {
    id: 'SOM-004',
    sku: 'GAM-ELE-CAF-58',
    name: 'Sombrero Gamuza Elegante',
    category: 'Sombrero Terminado',
    size: '58 (M)',
    color: 'Café Tabaco',
    cost: 490,
    price: 1050,
    stock: 6,
    minStock: 8
  },
  {
    id: 'SOM-005',
    sku: 'CHAR-GAL-NEG-60',
    name: 'Sombrero Charro Gala Bordado',
    category: 'Sombrero Terminado',
    size: '60 (XL)',
    color: 'Negro / Plata',
    cost: 1250,
    price: 2600,
    stock: 5,
    minStock: 4
  },
  {
    id: 'INS-001',
    sku: 'INS-CAMP-LANA',
    name: 'Campana de Lana 100% Virgen (Sin Hormar)',
    category: 'Materia Prima / Insumo',
    size: 'Única',
    color: 'Crudo / Negro',
    cost: 195,
    price: 0,
    stock: 60,
    minStock: 30
  },
  {
    id: 'INS-002',
    sku: 'INS-TAF-PIEL',
    name: 'Tafilete Interior Piel Sintética (Rollo 50m)',
    category: 'Materia Prima / Insumo',
    size: '50 mts',
    color: 'Negro',
    cost: 480,
    price: 0,
    stock: 9,
    minStock: 10
  },
  {
    id: 'INS-003',
    sku: 'INS-TOQ-CUERO',
    name: 'Toquilla Trenzada con Hebilla Metálica',
    category: 'Materia Prima / Insumo',
    size: 'Estándar',
    color: 'Café / Latón',
    cost: 45,
    price: 0,
    stock: 110,
    minStock: 40
  }
];

const INITIAL_SALES = [
  {
    id: 'SO-2026-001',
    customer: 'Boutique El Estribo (Guadalajara)',
    contact: '33-1455-8890',
    date: '2026-11-18',
    status: 'Entregado / Pagado',
    notes: 'Envío por paquetería Tresguerras. Caja reforzada.',
    items: [
      { productId: 'SOM-001', qty: 12, unitPrice: 890 },
      { productId: 'SOM-003', qty: 15, unitPrice: 620 }
    ]
  },
  {
    id: 'SO-2026-002',
    customer: 'Talabartería Los Altos',
    contact: '477-231-9012',
    date: '2026-11-22',
    status: 'Confirmado',
    notes: 'Cliente recoge en taller el viernes.',
    items: [
      { productId: 'SOM-005', qty: 2, unitPrice: 2600 },
      { productId: 'SOM-004', qty: 5, unitPrice: 1050 }
    ]
  },
  {
    id: 'SO-2026-003',
    customer: 'Sombrerería La Tradición (Monterrey)',
    contact: '81-8340-1122',
    date: '2026-11-24',
    status: 'Cotización',
    notes: 'Cotización mayoreo temporada decembrina.',
    items: [
      { productId: 'SOM-002', qty: 20, unitPrice: 720 },
      { productId: 'SOM-001', qty: 10, unitPrice: 850 }
    ]
  }
];

const INITIAL_PURCHASES = [
  {
    id: 'PO-2026-001',
    supplier: 'Textiles y Fieltros del Bajío S.A.',
    date: '2026-11-15',
    status: 'Recibido',
    items: [
      { productId: 'INS-001', qty: 40, unitCost: 195 },
      { productId: 'INS-002', qty: 5, unitCost: 480 }
    ]
  },
  {
    id: 'PO-2026-002',
    supplier: 'Herrajes y Adornos León',
    date: '2026-11-23',
    status: 'Orden Enviada',
    items: [
      { productId: 'INS-003', qty: 80, unitCost: 45 },
      { productId: 'SOM-002', qty: 15, unitCost: 350 }
    ]
  }
];

const INITIAL_EMPLOYEES = [
  {
    id: 'EMP-01',
    name: 'José Luis Mendoza',
    positionId: 'POS-01',
    role: 'Maestro Hormador y Prensado',
    department: 'Producción / Taller',
    payType: 'Destajo / Pieza',
    rate: 85,
    hireDate: '2024-03-10',
    phone: '476-112-3344',
    status: 'Activo'
  },
  {
    id: 'EMP-02',
    name: 'María Elena Rojas',
    positionId: 'POS-02',
    role: 'Costurera / Tafileteado y Forros',
    department: 'Confección',
    payType: 'Sueldo Fijo Semanal',
    rate: 2800,
    hireDate: '2025-01-15',
    phone: '476-198-7766',
    status: 'Activo'
  },
  {
    id: 'EMP-03',
    name: 'Carlos Alberto Vázquez',
    positionId: 'POS-03',
    role: 'Planchador y Acabado Final',
    department: 'Producción / Taller',
    payType: 'Destajo / Pieza',
    rate: 65,
    hireDate: '2025-06-01',
    phone: '476-144-5522',
    status: 'Activo'
  },
  {
    id: 'EMP-04',
    name: 'Guadalupe Hernández',
    positionId: 'POS-04',
    role: 'Adornadora (Toquillas y Ribetes)',
    department: 'Acabados',
    payType: 'Sueldo Fijo Semanal',
    rate: 2500,
    hireDate: '2023-09-20',
    phone: '476-155-8899',
    status: 'Activo'
  },
  {
    id: 'EMP-05',
    name: 'Roberto Ramírez',
    positionId: 'POS-05',
    role: 'Ejecutivo Ventas Mayoreo y Tienda',
    department: 'Comercial / Almacén',
    payType: 'Sueldo Fijo Semanal',
    rate: 3200,
    hireDate: '2024-08-05',
    phone: '477-300-1122',
    status: 'Activo'
  }
];

const INITIAL_PROCESSES = [
  { id: 'PROC-01', name: 'Hormado', rate: 25 },
  { id: 'PROC-02', name: 'Alineado', rate: 12 },
  { id: 'PROC-03', name: 'Ribeteado', rate: 10 },
  { id: 'PROC-04', name: 'Planchado', rate: 15 },
  { id: 'PROC-05', name: 'Tafileteado / Forro', rate: 14 },
  { id: 'PROC-06', name: 'Adorno / Toquilla', rate: 8 }
];

const INITIAL_ATTENDANCE = [];
const INITIAL_PAYROLLS = [];
const INITIAL_LOANS = [];

const INITIAL_CUSTOMERS = [
  { id: 'CLI-01', name: 'Boutique El Estribo (Guadalajara)', contact: '33-1455-8890' },
  { id: 'CLI-02', name: 'Talabartería Los Altos', contact: '477-231-9012' },
  { id: 'CLI-03', name: 'Sombrerería La Tradición (Monterrey)', contact: '81-8340-1122' }
];

const INITIAL_SUPPLIERS = [
  { id: 'PROV-01', name: 'Textiles y Fieltros del Bajío S.A.', contact: '476-743-1020' },
  { id: 'PROV-02', name: 'Herrajes y Adornos León', contact: '477-711-4455' }
];

const formatMXN = (amount) =>
  new Intl.NumberFormat('es-MX', {
    style: 'currency',
    currency: 'MXN'
  }).format(amount || 0);

const IVA_RATE = 0.16;

function LeyendaHatsLogo({ className = 'w-12 h-12', inverted = false }) {
  const fill = inverted ? '#FFFFFF' : '#111827';
  return (
    <svg
      viewBox="0 0 220 230"
      className={className}
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-label="Leyenda Hats Internacional"
    >
      <g fill={fill}>
        <ellipse cx="107" cy="24" rx="15" ry="3.2" transform="rotate(-8 107 24)" />
        <path d="M99 23 C100 14, 113 14, 115 22 Z" />
        <circle cx="106" cy="30" r="5" />
        <path d="M93 37 C98 34, 114 34, 118 39 L123 55 L117 69 L94 69 L88 53 Z" />
        <path d="M115 41 L126 54 L121 58 L112 47 Z" />
        <path d="M116 54 C124 46, 136 45, 142 52 L149 69 C150 73, 145 76, 141 73 L135 64 L132 82 L117 80 Z" />
        <path d="M135 48 L137 40 L140 47 Z" />
        <path d="M139 49 L143 41 L144 49 Z" />
        <path d="M84 68 C96 63, 122 64, 134 74 C139 81, 137 95, 128 99 L88 99 C79 95, 78 75, 84 68 Z" />
        <path d="M99 66 L108 66 L111 93 L103 93 Z" />
        <path d="M123 73 L131 89 L125 91 L118 76 Z" />
        <path d="M82 72 C71 81, 69 102, 76 119 C78 112, 80 105, 82 116 C85 104, 86 90, 86 78 Z" />
        <path d="M124 96 L128 122 L131 136 L125 136 L122 121 L118 97 Z" />
        <path d="M114 97 L116 122 L118 136 L112 136 L110 121 L108 97 Z" />
        <path d="M95 96 L94 121 L95 136 L89 136 L88 120 L89 96 Z" />
        <path d="M86 95 L82 119 L80 135 L75 135 L77 118 L81 94 Z" />
        <ellipse cx="107" cy="138" rx="46" ry="2.6" />
      </g>
      <text
        x="110"
        y="182"
        textAnchor="middle"
        fill={fill}
        fontFamily="Impact, 'Arial Narrow', 'Oswald', sans-serif"
        fontWeight="900"
        fontSize="44"
        letterSpacing="2.5"
      >
        LEYENDA
      </text>
      <text
        x="110"
        y="206"
        textAnchor="middle"
        fill={fill}
        fontFamily="'Arial Narrow', Arial, sans-serif"
        fontWeight="800"
        fontSize="14.5"
        letterSpacing="2.2"
      >
        HATS • INTERNACIONAL
      </text>
    </svg>
  );
}

export default function App() {
  const [activeApp, setActiveApp] = useState('apps');

  const [cloudUser, setCloudUser] = useState(null);
  const [cloudStatus, setCloudStatus] = useState(
    db ? 'connecting' : 'local-only'
  );
  const [cloudErrorDetail, setCloudErrorDetail] = useState('');
  const isRemoteUpdateRef = React.useRef(false);
  const hasLoadedInitialCloudRef = React.useRef(false);

  const [inventory, setInventory] = useState(() => {
    const saved = localStorage.getItem('sombreros_erp_inventory_v1');
    return saved ? JSON.parse(saved) : INITIAL_INVENTORY;
  });

  const [sales, setSales] = useState(() => {
    const saved = localStorage.getItem('sombreros_erp_sales_v1');
    return saved ? JSON.parse(saved) : INITIAL_SALES;
  });

  const [purchases, setPurchases] = useState(() => {
    const saved = localStorage.getItem('sombreros_erp_purchases_v1');
    return saved ? JSON.parse(saved) : INITIAL_PURCHASES;
  });

  const [employees, setEmployees] = useState(() => {
    const saved = localStorage.getItem('sombreros_erp_employees_v1');
    return saved ? JSON.parse(saved) : INITIAL_EMPLOYEES;
  });

  const [payrolls, setPayrolls] = useState(() => {
    const saved = localStorage.getItem('sombreros_erp_payrolls_v1');
    return saved ? JSON.parse(saved) : INITIAL_PAYROLLS;
  });

  const [jobPositions, setJobPositions] = useState(() => {
    const saved = localStorage.getItem('sombreros_erp_positions_v1');
    return saved ? JSON.parse(saved) : INITIAL_JOB_POSITIONS;
  });

  const [attendance, setAttendance] = useState(() => {
    const saved = localStorage.getItem('sombreros_erp_attendance_v1');
    return saved ? JSON.parse(saved) : INITIAL_ATTENDANCE;
  });

  const [processes, setProcesses] = useState(() => {
    const saved = localStorage.getItem('sombreros_erp_processes_v1');
    return saved ? JSON.parse(saved) : INITIAL_PROCESSES;
  });

  const [loans, setLoans] = useState(() => {
    const saved = localStorage.getItem('sombreros_erp_loans_v1');
    return saved ? JSON.parse(saved) : INITIAL_LOANS;
  });

  const [customers, setCustomers] = useState(() => {
    const saved = localStorage.getItem('sombreros_erp_customers_v1');
    return saved ? JSON.parse(saved) : INITIAL_CUSTOMERS;
  });

  const [suppliers, setSuppliers] = useState(() => {
    const saved = localStorage.getItem('sombreros_erp_suppliers_v1');
    return saved ? JSON.parse(saved) : INITIAL_SUPPLIERS;
  });

  const [expenses, setExpenses] = useState(() => {
    const saved = localStorage.getItem('sombreros_erp_expenses_v1');
    return saved ? JSON.parse(saved) : [];
  });

  const [customerPayments, setCustomerPayments] = useState(() => {
    const saved = localStorage.getItem('sombreros_erp_customer_payments_v1');
    return saved ? JSON.parse(saved) : [];
  });

  const [toast, setToast] = useState(null);
  const [showResetConfirm, setShowResetConfirm] = useState(false);

  const notify = (message, type = 'success') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3500);
  };

  useEffect(() => {
    if (!auth) return;
    let isMounted = true;
    const initAuth = async () => {
      try {
        if (typeof __initial_auth_token !== 'undefined' && __initial_auth_token) {
          await signInWithCustomToken(auth, __initial_auth_token);
        } else {
          await signInAnonymously(auth);
        }
        if (isMounted) setCloudErrorDetail('');
      } catch (err) {
        if (isMounted) {
          setCloudErrorDetail(err?.code || err?.message || 'Auth bloqueado');
          setCloudUser({ uid: 'direct-firestore-client' });
        }
      }
    };
    initAuth();
    const unsubscribe = onAuthStateChanged(auth, (u) => {
      if (u && isMounted) {
        setCloudUser(u);
        setCloudErrorDetail('');
      }
    });
    return () => {
      isMounted = false;
      unsubscribe();
    };
  }, []);

  useEffect(() => {
    if (!db || !cloudUser) return;

    const sharedDocRef = doc(
      db,
      SHARED_DOC_PATH[0],
      SHARED_DOC_PATH[1],
      SHARED_DOC_PATH[2],
      SHARED_DOC_PATH[3],
      SHARED_DOC_PATH[4],
      SHARED_DOC_PATH[5]
    );

    const unsubscribe = onSnapshot(
      sharedDocRef,
      (snapshot) => {
        setCloudErrorDetail('');
        if (snapshot.exists()) {
          const remoteData = snapshot.data();
          isRemoteUpdateRef.current = true;
          if (remoteData.inventory) setInventory(remoteData.inventory);
          if (remoteData.sales) setSales(remoteData.sales);
          if (remoteData.purchases) setPurchases(remoteData.purchases);
          if (remoteData.employees) setEmployees(remoteData.employees);
          if (remoteData.payrolls) setPayrolls(remoteData.payrolls);
          if (remoteData.jobPositions) setJobPositions(remoteData.jobPositions);
          if (remoteData.attendance) setAttendance(remoteData.attendance);
          if (remoteData.processes) setProcesses(remoteData.processes);
          if (remoteData.loans) setLoans(remoteData.loans);
          if (remoteData.customers) setCustomers(remoteData.customers);
          if (remoteData.suppliers) setSuppliers(remoteData.suppliers);
          if (remoteData.expenses) setExpenses(remoteData.expenses);
          if (remoteData.customerPayments) setCustomerPayments(remoteData.customerPayments);
          hasLoadedInitialCloudRef.current = true;
          setCloudStatus('synced');
          setTimeout(() => {
            isRemoteUpdateRef.current = false;
          }, 150);
        } else {
          hasLoadedInitialCloudRef.current = true;
          setDoc(sharedDocRef, {
            inventory,
            sales,
            purchases,
            employees,
            payrolls,
            jobPositions,
            attendance,
            processes,
            loans,
            customers,
            suppliers,
            expenses,
            customerPayments,
            updatedAt: new Date().toISOString()
          })
            .then(() => setCloudStatus('synced'))
            .catch((err) => {
              setCloudErrorDetail(err?.code || err?.message || 'Error al crear documento');
              setCloudStatus('error');
            });
        }
      },
      (error) => {
        setCloudErrorDetail(error?.code || error?.message || 'Permiso denegado');
        setCloudStatus('error');
      }
    );

    return () => unsubscribe();
  }, [cloudUser]);

  useEffect(() => {
    localStorage.setItem('sombreros_erp_inventory_v1', JSON.stringify(inventory));
    localStorage.setItem('sombreros_erp_sales_v1', JSON.stringify(sales));
    localStorage.setItem('sombreros_erp_purchases_v1', JSON.stringify(purchases));
    localStorage.setItem('sombreros_erp_employees_v1', JSON.stringify(employees));
    localStorage.setItem('sombreros_erp_payrolls_v1', JSON.stringify(payrolls));
    localStorage.setItem('sombreros_erp_positions_v1', JSON.stringify(jobPositions));
    localStorage.setItem('sombreros_erp_attendance_v1', JSON.stringify(attendance));
    localStorage.setItem('sombreros_erp_processes_v1', JSON.stringify(processes));
    localStorage.setItem('sombreros_erp_loans_v1', JSON.stringify(loans));
    localStorage.setItem('sombreros_erp_customers_v1', JSON.stringify(customers));
    localStorage.setItem('sombreros_erp_suppliers_v1', JSON.stringify(suppliers));
    localStorage.setItem('sombreros_erp_expenses_v1', JSON.stringify(expenses));
    localStorage.setItem('sombreros_erp_customer_payments_v1', JSON.stringify(customerPayments));

    if (!db || !cloudUser || !hasLoadedInitialCloudRef.current) return;
    if (isRemoteUpdateRef.current) return;

    setCloudStatus('saving');
    const sharedDocRef = doc(
      db,
      SHARED_DOC_PATH[0],
      SHARED_DOC_PATH[1],
      SHARED_DOC_PATH[2],
      SHARED_DOC_PATH[3],
      SHARED_DOC_PATH[4],
      SHARED_DOC_PATH[5]
    );

    const timer = setTimeout(() => {
      setDoc(sharedDocRef, {
        inventory,
        sales,
        purchases,
        employees,
        payrolls,
        jobPositions,
        attendance,
        processes,
        loans,
        customers,
        suppliers,
        expenses,
        customerPayments,
        updatedAt: new Date().toISOString()
      })
        .then(() => {
          setCloudErrorDetail('');
          setCloudStatus('synced');
        })
        .catch((err) => {
          setCloudErrorDetail(err?.code || err?.message || 'Error guardando');
          setCloudStatus('error');
        });
    }, 300);

    return () => clearTimeout(timer);
  }, [
    inventory,
    sales,
    purchases,
    employees,
    payrolls,
    jobPositions,
    attendance,
    processes,
    loans,
    customers,
    suppliers,
    expenses,
    customerPayments,
    cloudUser
  ]);

  const handleResetDemo = () => {
    setInventory(INITIAL_INVENTORY);
    setSales(INITIAL_SALES);
    setPurchases(INITIAL_PURCHASES);
    setEmployees(INITIAL_EMPLOYEES);
    setPayrolls(INITIAL_PAYROLLS);
    setJobPositions(INITIAL_JOB_POSITIONS);
    setAttendance(INITIAL_ATTENDANCE);
    setProcesses(INITIAL_PROCESSES);
    setLoans(INITIAL_LOANS);
    setCustomers(INITIAL_CUSTOMERS);
    setSuppliers(INITIAL_SUPPLIERS);
    setExpenses([]);
    setCustomerPayments([]);
    setShowResetConfirm(false);
    notify('Datos de demostración restablecidos en la nube y localmente.');
  };

  const handleExportBackup = () => {
    const backup = {
      brand: 'LEYENDA HATS',
      exportedAt: new Date().toISOString(),
      inventory,
      sales,
      purchases,
      employees,
      payrolls,
      jobPositions,
      attendance,
      processes,
      loans,
      customers,
      suppliers,
      expenses,
      customerPayments
    };
    const blob = new Blob([JSON.stringify(backup, null, 2)], {
      type: 'application/json'
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `respaldo-leyenda-hats-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    notify('Respaldo descargado correctamente.');
  };

  const handleImportBackup = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (evt) => {
      try {
        const parsed = JSON.parse(evt.target.result);
        if (parsed.inventory && parsed.sales && parsed.employees) {
          setInventory(parsed.inventory);
          setSales(parsed.sales);
          setPurchases(parsed.purchases || []);
          setEmployees(parsed.employees);
          setPayrolls(parsed.payrolls || []);
          if (parsed.jobPositions) setJobPositions(parsed.jobPositions);
          if (parsed.attendance) setAttendance(parsed.attendance);
          if (parsed.processes) setProcesses(parsed.processes);
          if (parsed.loans) setLoans(parsed.loans);
          if (parsed.customers) setCustomers(parsed.customers);
          if (parsed.suppliers) setSuppliers(parsed.suppliers);
          if (parsed.expenses) setExpenses(parsed.expenses);
          if (parsed.customerPayments) setCustomerPayments(parsed.customerPayments);
          notify('Respaldo restaurado con éxito y sincronizado en vivo.');
        } else {
          notify('El archivo seleccionado no tiene un formato válido.', 'error');
        }
      } catch (err) {
        notify('Error al leer el archivo de respaldo.', 'error');
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  const lowStockItems = useMemo(
    () => inventory.filter((item) => item.stock <= item.minStock),
    [inventory]
  );

  const activeEmployeesCount = useMemo(
    () => employees.filter((e) => e.status === 'Activo').length,
    [employees]
  );

  const totalSalesRevenue = useMemo(() => {
    return sales
      .filter((s) => s.status !== 'Cotización' && s.status !== 'Cancelado')
      .reduce((acc, order) => {
        const sub = order.items.reduce((sum, it) => sum + it.qty * it.unitPrice, 0);
        const taxRate = order.includeIva === false ? 0 : IVA_RATE;
        return acc + sub * (1 + taxRate);
      }, 0);
  }, [sales]);

  const totalInventoryCostValue = useMemo(() => {
    return inventory.reduce((acc, item) => acc + item.cost * item.stock, 0);
  }, [inventory]);

  const finishedHatsValue = useMemo(() => {
    return inventory
      .filter((item) => item.category === 'Sombrero Terminado')
      .reduce((acc, item) => acc + item.cost * item.stock, 0);
  }, [inventory]);

  const pendingPurchasesTotal = useMemo(() => {
    return purchases
      .filter((p) => p.status === 'Orden Enviada')
      .reduce(
        (acc, po) => acc + po.items.reduce((s, it) => s + it.qty * it.unitCost, 0),
        0
      );
  }, [purchases]);

  const pendingLoansTotal = useMemo(() => {
    return loans
      .filter((l) => l.status === 'Activo')
      .reduce((sum, l) => sum + Math.max(0, l.totalAmount - l.paidAmount), 0);
  }, [loans]);

  const latestPayroll = payrolls[payrolls.length - 1];
  const weeklyPayrollTotal = latestPayroll
    ? latestPayroll.entries.reduce((sum, ent) => {
        const emp = employees.find((e) => e.id === ent.employeeId);
        if (!emp) return sum;
        const pieceworkTotal =
          ent.processCounts && Object.keys(ent.processCounts).length > 0
            ? processes.reduce(
                (acc, pr) =>
                  acc + (Number(ent.processCounts[pr.id]) || 0) * pr.rate,
                0
              )
            : emp.payType === 'Destajo / Pieza'
            ? emp.rate * (ent.unitsWorked || 0)
            : 0;
        const base =
          emp.payType === 'Destajo / Pieza'
            ? pieceworkTotal
            : (emp.rate / 6) * (ent.unitsWorked || 0) + pieceworkTotal;
        return sum + base + (ent.bonus || 0) - (ent.deductions || 0);
      }, 0)
    : 0;

  const MODULES = [
    {
      id: 'ventas',
      name: 'Ventas',
      subtitle: 'Cotizaciones y Pedidos',
      icon: ShoppingBag,
      color: 'bg-[#017E84]',
      badge: sales.filter((s) => s.status === 'Confirmado').length || null
    },
    {
      id: 'inventario',
      name: 'Inventario',
      subtitle: 'Sombreros e Insumos',
      icon: Package,
      color: 'bg-[#E06D6D]',
      badge: lowStockItems.length || null
    },
    {
      id: 'compras',
      name: 'Compras',
      subtitle: 'Insumos y Gastos',
      icon: Truck,
      color: 'bg-[#714B67]',
      badge: purchases.filter((p) => p.status === 'Orden Enviada').length || null
    },
    {
      id: 'empleados',
      name: 'Personal',
      subtitle: 'Taller y Puestos',
      icon: Users,
      color: 'bg-[#2C7A7B]',
      badge: null
    },
    {
      id: 'asistencia',
      name: 'Asistencia',
      subtitle: 'Pase de Lista Diario',
      icon: ClipboardCheck,
      color: 'bg-[#2563EB]',
      badge: null
    },
    {
      id: 'nomina',
      name: 'Nómina',
      subtitle: 'Semanal y Aguinaldo',
      icon: Banknote,
      color: 'bg-[#2E8540]',
      badge: payrolls.filter((p) => p.status === 'Borrador').length || null
    },
    {
      id: 'prestamos',
      name: 'Préstamos',
      subtitle: 'Adelantos y Descuentos',
      icon: HandCoins,
      color: 'bg-[#B45309]',
      badge: loans.filter((l) => l.status === 'Activo').length || null
    },
    {
      id: 'reportes',
      name: 'Reportes',
      subtitle: 'Tablero Ejecutivo',
      icon: BarChart3,
      color: 'bg-[#D97706]',
      badge: null
    }
  ];

  const currentModuleObj = MODULES.find((m) => m.id === activeApp);

  return (
    <div className="min-h-screen bg-[#F4F5F7] text-gray-800 flex flex-col font-sans">
      <header className="bg-[#714B67] text-white shadow-md sticky top-0 z-30">
        <div className="max-w-7xl mx-auto px-3 sm:px-6 h-14 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 sm:gap-3">
            <button
              onClick={() => setActiveApp('apps')}
              title="Volver al Panel Principal"
              className="p-2 rounded-lg hover:bg-white/15 transition-colors flex items-center gap-2"
            >
              <LayoutGrid className="w-5 h-5" />
            </button>

            <div
              onClick={() => setActiveApp('apps')}
              className="flex items-center gap-2.5 cursor-pointer"
            >
              <div className="bg-white rounded-lg p-0.5 shadow-sm flex items-center justify-center">
                <LeyendaHatsLogo className="w-8 h-8" />
              </div>
              <div className="flex flex-col leading-none">
                <span className="font-extrabold tracking-wider text-sm sm:text-base">
                  LEYENDA HATS
                </span>
                <span className="text-[9px] tracking-[0.2em] text-white/80 font-semibold">
                  INTERNACIONAL • ERP
                </span>
              </div>
            </div>

            {currentModuleObj && (
              <div className="hidden md:flex items-center gap-2 text-sm text-white/90 pl-2 border-l border-white/25">
                <ChevronRight className="w-4 h-4 opacity-70" />
                <span className="font-semibold">{currentModuleObj.name}</span>
              </div>
            )}
          </div>

          <div className="flex items-center gap-1.5 sm:gap-2">
            {cloudStatus === 'synced' && (
              <div
                title="Sincronizado en la nube en tiempo real"
                className="flex items-center gap-1.5 text-[11px] font-bold bg-emerald-500/25 border border-emerald-300/40 text-emerald-100 px-2.5 py-1 rounded-full"
              >
                <span className="w-2 h-2 rounded-full bg-emerald-300 animate-pulse" />
                <span>En Vivo</span>
              </div>
            )}
            {cloudStatus === 'saving' && (
              <div className="flex items-center gap-1 text-[11px] font-bold bg-amber-500/25 border border-amber-300/40 text-amber-100 px-2.5 py-1 rounded-full">
                <RefreshCw className="w-3 h-3 animate-spin" />
                <span className="hidden sm:inline">Guardando...</span>
              </div>
            )}
            {cloudStatus === 'connecting' && (
              <div className="flex items-center gap-1 text-[11px] font-medium bg-white/10 text-white/80 px-2.5 py-1 rounded-full">
                <Cloud className="w-3.5 h-3.5 animate-pulse" />
                <span className="hidden sm:inline">Conectando...</span>
              </div>
            )}
            {cloudStatus === 'error' && (
              <button
                type="button"
                onClick={() =>
                  notify(
                    `Detalle Firebase: ${cloudErrorDetail || 'Verifica Authentication Anónimo y Firestore'}`,
                    'error'
                  )
                }
                title={cloudErrorDetail || 'Revisa Firebase Authentication y Firestore'}
                className="flex items-center gap-1 text-[11px] font-bold bg-red-500/30 border border-red-300/40 text-red-100 px-2.5 py-1 rounded-full"
              >
                <CloudOff className="w-3.5 h-3.5" />
                <span>Revisar Firebase</span>
              </button>
            )}

            <button
              onClick={handleExportBackup}
              title="Descargar copia de respaldo (.json)"
              className="text-xs bg-white/15 hover:bg-white/25 px-2.5 py-1.5 rounded-md flex items-center gap-1.5 transition-colors"
            >
              <Download className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Exportar Respaldo</span>
            </button>

            <label
              title="Restaurar desde archivo de respaldo"
              className="text-xs bg-white/15 hover:bg-white/25 px-2.5 py-1.5 rounded-md flex items-center gap-1.5 cursor-pointer transition-colors"
            >
              <Upload className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Importar</span>
              <input
                type="file"
                accept=".json"
                onChange={handleImportBackup}
                className="hidden"
              />
            </label>

            <button
              onClick={() => setShowResetConfirm(true)}
              title="Restaurar datos de ejemplo"
              className="text-xs bg-black/20 hover:bg-black/35 px-2.5 py-1.5 rounded-md flex items-center gap-1 transition-colors"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span className="hidden md:inline">Demo</span>
            </button>
          </div>
        </div>
      </header>

      {toast && (
        <div className="fixed bottom-5 right-5 z-50 animate-bounce">
          <div
            className={`px-4 py-3 rounded-lg shadow-xl text-white text-sm font-medium flex items-center gap-2 ${
              toast.type === 'error' ? 'bg-red-600' : 'bg-[#017E84]'
            }`}
          >
            <CheckCircle2 className="w-4 h-4 shrink-0" />
            <span>{toast.message}</span>
          </div>
        </div>
      )}

      {showResetConfirm && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-xl max-w-md w-full p-6 shadow-2xl border border-gray-100">
            <h3 className="text-lg font-bold text-gray-900 mb-2">
              ¿Restaurar datos de demostración?
            </h3>
            <p className="text-sm text-gray-600 mb-5">
              Se reemplazarán los registros actuales con el catálogo inicial de sombreros, pedidos, asistencias y empleados de ejemplo de Leyenda Hats.
            </p>
            <div className="flex justify-end gap-2">
              <button
                onClick={() => setShowResetConfirm(false)}
                className="px-4 py-2 text-sm font-medium text-gray-700 bg-gray-100 hover:bg-gray-200 rounded-lg"
              >
                Cancelar
              </button>
              <button
                onClick={handleResetDemo}
                className="px-4 py-2 text-sm font-medium text-white bg-[#714B67] hover:bg-[#5c3c53] rounded-lg"
              >
                Sí, restaurar
              </button>
            </div>
          </div>
        </div>
      )}

      <main className="flex-1 max-w-7xl w-full mx-auto px-3 sm:px-6 py-6">
        {activeApp === 'apps' && (
          <div className="space-y-8">
            <div className="bg-white rounded-2xl p-6 sm:p-8 shadow-sm border border-gray-200/80 flex flex-col md:flex-row md:items-center justify-between gap-5">
              <div className="flex items-center gap-4 sm:gap-5">
                <div className="shrink-0 bg-gray-50 border border-gray-200/80 rounded-2xl p-2 shadow-xs">
                  <LeyendaHatsLogo className="w-16 h-16 sm:w-20 sm:h-20" />
                </div>
                <div>
                  <p className="text-xs font-bold uppercase tracking-widest text-[#017E84] mb-1">
                    ERP Fábrica & Comercializadora de Sombreros
                  </p>
                  <h1 className="text-2xl sm:text-3xl font-extrabold text-gray-900">
                    LEYENDA HATS — Panel Central
                  </h1>
                  <p className="text-sm text-gray-500 mt-1">
                    Selecciona un módulo para gestionar almacén, ventas, compras, gastos, personal, préstamos y nómina.
                  </p>
                </div>
              </div>
              <div className="flex flex-wrap gap-2">
                <span className="inline-flex items-center gap-1.5 text-xs font-semibold bg-[#714B67]/10 text-[#714B67] px-3 py-1.5 rounded-full">
                  <Award className="w-3.5 h-3.5" /> Operación Conectada en Tiempo Real
                </span>
              </div>
            </div>

            <div>
              <h2 className="text-xs font-bold uppercase tracking-wider text-gray-400 mb-4 text-center">
                Módulos Instalados
              </h2>
              <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-3 sm:gap-4 max-w-6xl mx-auto">
                {MODULES.map((mod) => {
                  const IconComp = mod.icon;
                  return (
                    <button
                      key={mod.id}
                      onClick={() => setActiveApp(mod.id)}
                      className="group bg-white hover:bg-gray-50 rounded-2xl p-4 sm:p-5 shadow-sm hover:shadow-md border border-gray-200/80 transition-all flex flex-col items-center text-center relative"
                    >
                      {mod.badge && (
                        <span className="absolute top-2.5 right-2.5 bg-[#017E84] text-white text-[11px] font-bold px-2 py-0.5 rounded-full shadow">
                          {mod.badge}
                        </span>
                      )}
                      <div
                        className={`${mod.color} text-white w-13 h-13 sm:w-14 sm:h-14 rounded-2xl flex items-center justify-center shadow-md group-hover:scale-105 transition-transform mb-3`}
                      >
                        <IconComp className="w-6 h-6 sm:w-7 sm:h-7" />
                      </div>
                      <span className="font-bold text-gray-900 text-sm sm:text-base">
                        {mod.name}
                      </span>
                      <span className="text-[11px] text-gray-500 mt-0.5 leading-tight">
                        {mod.subtitle}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <h2 className="text-xs font-bold uppercase tracking-wider text-gray-400 mb-3 text-center">
                Indicadores Clave del Negocio (Tiempo Real)
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-3 sm:gap-4 max-w-6xl mx-auto">
                <div className="bg-white p-4 rounded-xl border border-gray-200/80 shadow-sm">
                  <div className="flex items-center justify-between text-gray-400 mb-1.5">
                    <span className="text-[11px] font-semibold uppercase">Ventas del Mes (c/IVA)</span>
                    <TrendingUp className="w-4 h-4 text-[#017E84]" />
                  </div>
                  <p className="text-xl font-extrabold text-gray-900">
                    {formatMXN(totalSalesRevenue)}
                  </p>
                  <p className="text-[11px] text-[#017E84] mt-1 font-medium">
                    {sales.filter((s) => s.status !== 'Cotización').length} pedidos confirmados
                  </p>
                </div>

                <div className="bg-white p-4 rounded-xl border border-gray-200/80 shadow-sm">
                  <div className="flex items-center justify-between text-gray-400 mb-1.5">
                    <span className="text-[11px] font-semibold uppercase">Compras por Recibir</span>
                    <Truck className="w-4 h-4 text-[#714B67]" />
                  </div>
                  <p className="text-xl font-extrabold text-gray-900">
                    {formatMXN(pendingPurchasesTotal)}
                  </p>
                  <p className="text-[11px] text-gray-500 mt-1">
                    {purchases.filter((p) => p.status === 'Orden Enviada').length} órdenes en tránsito
                  </p>
                </div>

                <div className="bg-white p-4 rounded-xl border border-gray-200/80 shadow-sm">
                  <div className="flex items-center justify-between text-gray-400 mb-1.5">
                    <span className="text-[11px] font-semibold uppercase">Valor Inventario (Costo)</span>
                    <Layers className="w-4 h-4 text-[#D97706]" />
                  </div>
                  <p className="text-xl font-extrabold text-gray-900">
                    {formatMXN(totalInventoryCostValue)}
                  </p>
                  <p className="text-[11px] text-gray-500 mt-1">
                    Terminado: {formatMXN(finishedHatsValue)}
                  </p>
                </div>

                <div className="bg-white p-4 rounded-xl border border-gray-200/80 shadow-sm">
                  <div className="flex items-center justify-between text-gray-400 mb-1.5">
                    <span className="text-[11px] font-semibold uppercase">Personal Activo</span>
                    <UserCheck className="w-4 h-4 text-[#2C7A7B]" />
                  </div>
                  <p className="text-xl font-extrabold text-gray-900">
                    {activeEmployeesCount} trabajadores
                  </p>
                  <p className="text-[11px] text-gray-500 mt-1">
                    Taller, hormado y ventas
                  </p>
                </div>

                <div className="bg-white p-4 rounded-xl border border-gray-200/80 shadow-sm">
                  <div className="flex items-center justify-between text-gray-400 mb-1.5">
                    <span className="text-[11px] font-semibold uppercase">Nómina Semanal Est.</span>
                    <Banknote className="w-4 h-4 text-[#2E8540]" />
                  </div>
                  <p className="text-xl font-extrabold text-gray-900">
                    {formatMXN(weeklyPayrollTotal)}
                  </p>
                  <p className="text-[11px] text-emerald-700 mt-1 font-medium">
                    Sueldo fijo + destajo
                  </p>
                </div>

                <div
                  onClick={() => setActiveApp('prestamos')}
                  className="bg-white p-4 rounded-xl border border-gray-200/80 shadow-sm cursor-pointer hover:border-amber-400 transition-colors"
                >
                  <div className="flex items-center justify-between text-gray-400 mb-1.5">
                    <span className="text-[11px] font-semibold uppercase">Préstamos por Cobrar</span>
                    <HandCoins className="w-4 h-4 text-amber-600" />
                  </div>
                  <p className="text-xl font-extrabold text-gray-900">
                    {formatMXN(pendingLoansTotal)}
                  </p>
                  <p className="text-[11px] text-amber-700 mt-1 font-medium">
                    {loans.filter((l) => l.status === 'Activo').length} préstamos activos
                  </p>
                </div>
              </div>
            </div>
          </div>
        )}

        {activeApp === 'inventario' && (
          <InventoryModule
            inventory={inventory}
            setInventory={setInventory}
            notify={notify}
          />
        )}

        {activeApp === 'ventas' && (
          <SalesModule
            sales={sales}
            setSales={setSales}
            inventory={inventory}
            setInventory={setInventory}
            customers={customers}
            setCustomers={setCustomers}
            customerPayments={customerPayments}
            setCustomerPayments={setCustomerPayments}
            notify={notify}
          />
        )}

        {activeApp === 'compras' && (
          <PurchasesModule
            purchases={purchases}
            setPurchases={setPurchases}
            inventory={inventory}
            setInventory={setInventory}
            suppliers={suppliers}
            setSuppliers={setSuppliers}
            expenses={expenses}
            setExpenses={setExpenses}
            notify={notify}
          />
        )}

        {activeApp === 'empleados' && (
          <EmployeesModule
            employees={employees}
            setEmployees={setEmployees}
            jobPositions={jobPositions}
            setJobPositions={setJobPositions}
            notify={notify}
          />
        )}

        {activeApp === 'asistencia' && (
          <AttendanceModule
            attendance={attendance}
            setAttendance={setAttendance}
            employees={employees}
            notify={notify}
          />
        )}

        {activeApp === 'nomina' && (
          <PayrollModule
            payrolls={payrolls}
            setPayrolls={setPayrolls}
            employees={employees}
            attendance={attendance}
            processes={processes}
            setProcesses={setProcesses}
            loans={loans}
            setLoans={setLoans}
            notify={notify}
          />
        )}

        {activeApp === 'prestamos' && (
          <LoansModule
            loans={loans}
            setLoans={setLoans}
            employees={employees}
            notify={notify}
          />
        )}

        {activeApp === 'reportes' && (
          <ReportsModule
            inventory={inventory}
            sales={sales}
            purchases={purchases}
            expenses={expenses}
            employees={employees}
            payrolls={payrolls}
            attendance={attendance}
            processes={processes}
          />
        )}
      </main>
    </div>
  );
}

// ============================================================================
// MÓDULO 1: INVENTARIO Y ALMACÉN DE SOMBREROS E INSUMOS
// ============================================================================
function InventoryModule({ inventory, setInventory, notify }) {
  const [searchTerm, setSearchTerm] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('Todos');
  const [showItemModal, setShowItemModal] = useState(false);
  const [editingItem, setEditingItem] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);

  const [form, setForm] = useState({
    sku: '',
    name: '',
    category: 'Sombrero Terminado',
    size: '58 (M)',
    color: 'Negro',
    cost: 0,
    price: 0,
    stock: 0,
    minStock: 10
  });

  const filteredItems = inventory.filter((item) => {
    const matchesSearch =
      item.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (item.sku || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
      (item.color || '').toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCat =
      categoryFilter === 'Todos' || item.category === categoryFilter;
    return matchesSearch && matchesCat;
  });

  const openNewModal = () => {
    setEditingItem(null);
    setForm({
      sku: `SOM-${String(inventory.length + 1).padStart(3, '0')}`,
      name: '',
      category: 'Sombrero Terminado',
      size: '58 (M)',
      color: 'Negro',
      cost: 350,
      price: 780,
      stock: 10,
      minStock: 8
    });
    setShowItemModal(true);
  };

  const openEditModal = (item) => {
    setEditingItem(item);
    setForm({ ...item });
    setShowItemModal(true);
  };

  const handleSaveItem = (e) => {
    e.preventDefault();
    if (!form.name.trim()) return;
    if (editingItem) {
      setInventory(
        inventory.map((it) =>
          it.id === editingItem.id ? { ...form, id: editingItem.id } : it
        )
      );
      notify(`Producto "${form.name}" actualizado.`);
    } else {
      const created = {
        ...form,
        id: `PRD-${Date.now().toString().slice(-5)}`
      };
      setInventory([created, ...inventory]);
      notify(`"${form.name}" agregado al inventario.`);
    }
    setShowItemModal(false);
  };

  const adjustStock = (id, delta) => {
    setInventory(
      inventory.map((it) =>
        it.id === id ? { ...it, stock: Math.max(0, it.stock + delta) } : it
      )
    );
  };

  const handleConfirmDelete = () => {
    if (!deleteTarget) return;
    setInventory(inventory.filter((it) => it.id !== deleteTarget.id));
    notify(`"${deleteTarget.name}" eliminado del catálogo.`);
    setDeleteTarget(null);
  };

  return (
    <div className="space-y-5">
      <div className="bg-white p-4 rounded-xl border border-gray-200 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold text-gray-900">
            Inventario y Almacén — Leyenda Hats
          </h1>
          <p className="text-xs text-gray-500">
            Control de sombreros terminados, campanas, tafiletes, toquillas y existencias mínimas.
          </p>
        </div>

        <button
          onClick={openNewModal}
          className="bg-[#E06D6D] hover:bg-[#c95959] text-white px-4 py-2 rounded-lg text-sm font-semibold flex items-center justify-center gap-2 shadow-sm"
        >
          <Plus className="w-4 h-4" />
          <span>Nuevo Sombrero / Insumo</span>
        </button>
      </div>

      <div className="bg-white p-4 rounded-xl border border-gray-200 shadow-sm flex flex-col sm:flex-row gap-3 justify-between">
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Buscar por modelo, SKU o color..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-9 pr-3 py-2 border border-gray-300 rounded-lg text-sm"
          />
        </div>

        <div className="flex flex-wrap gap-1.5">
          {['Todos', 'Sombrero Terminado', 'Materia Prima / Insumo'].map((cat) => (
            <button
              key={cat}
              onClick={() => setCategoryFilter(cat)}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-colors ${
                categoryFilter === cat
                  ? 'bg-[#714B67] text-white'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-sm">
            <thead>
              <tr className="bg-gray-50 border-b border-gray-200 text-xs uppercase text-gray-500 font-bold">
                <th className="py-3 px-4">Modelo / Insumo</th>
                <th className="py-3 px-4">Categoría</th>
                <th className="py-3 px-4">Talla / Color</th>
                <th className="py-3 px-4 text-right">Costo</th>
                <th className="py-3 px-4 text-right">Precio Venta</th>
                <th className="py-3 px-4 text-center">Existencia</th>
                <th className="py-3 px-4 text-right">Acciones</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {filteredItems.map((item) => {
                const isLow = item.stock <= item.minStock;
                return (
                  <tr key={item.id} className="hover:bg-gray-50">
                    <td className="py-3 px-4">
                      <p className="font-bold text-gray-900">{item.name}</p>
                      <p className="text-[11px] text-gray-400">SKU: {item.sku}</p>
                    </td>
                    <td className="py-3 px-4">
                      <span
                        className={`text-xs font-semibold px-2.5 py-0.5 rounded-full ${
                          item.category === 'Sombrero Terminado'
                            ? 'bg-teal-100 text-teal-800'
                            : 'bg-purple-100 text-purple-800'
                        }`}
                      >
                        {item.category}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-xs text-gray-600">
                      {item.size} • {item.color}
                    </td>
                    <td className="py-3 px-4 text-right text-gray-600">
                      {formatMXN(item.cost)}
                    </td>
                    <td className="py-3 px-4 text-right font-bold text-gray-900">
                      {item.price > 0 ? formatMXN(item.price) : '—'}
                    </td>
                    <td className="py-3 px-4">
                      <div className="flex items-center justify-center gap-1.5">
                        <button
                          onClick={() => adjustStock(item.id, -1)}
                          className="w-6 h-6 rounded bg-gray-100 hover:bg-gray-200 font-bold text-gray-700"
                        >
                          -
                        </button>
                        <span
                          className={`min-w-[3rem] text-center font-extrabold text-xs px-2 py-1 rounded-full ${
                            isLow
                              ? 'bg-red-100 text-red-700'
                              : 'bg-emerald-100 text-emerald-700'
                          }`}
                        >
                          {item.stock} uds
                        </span>
                        <button
                          onClick={() => adjustStock(item.id, 1)}
                          className="w-6 h-6 rounded bg-gray-100 hover:bg-gray-200 font-bold text-gray-700"
                        >
                          +
                        </button>
                      </div>
                      {isLow && (
                        <p className="text-[10px] text-red-600 font-semibold text-center mt-0.5 flex items-center justify-center gap-0.5">
                          <AlertTriangle className="w-3 h-3" /> Mín: {item.minStock}
                        </p>
                      )}
                    </td>
                    <td className="py-3 px-4 text-right">
                      <div className="inline-flex items-center gap-1">
                        <button
                          onClick={() => openEditModal(item)}
                          className="p-1.5 text-gray-500 hover:text-[#017E84] rounded hover:bg-gray-100"
                          title="Editar"
                        >
                          <Edit3 className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => setDeleteTarget(item)}
                          className="p-1.5 text-gray-500 hover:text-red-600 rounded hover:bg-gray-100"
                          title="Eliminar"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {showItemModal && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-xl max-w-md w-full p-6 shadow-2xl">
            <div className="flex items-center justify-between border-b pb-3 mb-4">
              <h3 className="text-lg font-bold text-gray-900">
                {editingItem ? 'Editar Producto' : 'Nuevo Producto en Inventario'}
              </h3>
              <button
                onClick={() => setShowItemModal(false)}
                className="text-gray-400 hover:text-gray-600"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveItem} className="space-y-3 text-sm">
              <div>
                <label className="block font-semibold text-gray-700 mb-1">
                  Nombre del Sombrero o Insumo *
                </label>
                <input
                  type="text"
                  required
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-gray-700 mb-1">
                    Categoría
                  </label>
                  <select
                    value={form.category}
                    onChange={(e) =>
                      setForm({ ...form, category: e.target.value })
                    }
                    className="w-full border border-gray-300 rounded-lg px-3 py-2"
                  >
                    <option value="Sombrero Terminado">Sombrero Terminado</option>
                    <option value="Materia Prima / Insumo">
                      Materia Prima / Insumo
                    </option>
                  </select>
                </div>
                <div>
                  <label className="block font-semibold text-gray-700 mb-1">
                    Código SKU
                  </label>
                  <input
                    type="text"
                    value={form.sku}
                    onChange={(e) => setForm({ ...form, sku: e.target.value })}
                    className="w-full border border-gray-300 rounded-lg px-3 py-2"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-gray-700 mb-1">
                    Talla / Medida
                  </label>
                  <input
                    type="text"
                    value={form.size}
                    onChange={(e) => setForm({ ...form, size: e.target.value })}
                    className="w-full border border-gray-300 rounded-lg px-3 py-2"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-gray-700 mb-1">
                    Color
                  </label>
                  <input
                    type="text"
                    value={form.color}
                    onChange={(e) => setForm({ ...form, color: e.target.value })}
                    className="w-full border border-gray-300 rounded-lg px-3 py-2"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-gray-700 mb-1">
                    Costo Fabricación ($)
                  </label>
                  <input
                    type="number"
                    min="0"
                    step="0.01"
                    value={form.cost}
                    onChange={(e) =>
                      setForm({ ...form, cost: Number(e.target.value) })
                    }
                    className="w-full border border-gray-300 rounded-lg px-3 py-2"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-gray-700 mb-1">
                    Precio Venta ($)
                  </label>
                  <input
                    type="number"
                    min="0"
                    step="0.01"
                    value={form.price}
                    onChange={(e) =>
                      setForm({ ...form, price: Number(e.target.value) })
                    }
                    className="w-full border border-gray-300 rounded-lg px-3 py-2"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-gray-700 mb-1">
                    Existencia Actual
                  </label>
                  <input
                    type="number"
                    min="0"
                    value={form.stock}
                    onChange={(e) =>
                      setForm({ ...form, stock: Number(e.target.value) })
                    }
                    className="w-full border border-gray-300 rounded-lg px-3 py-2"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-gray-700 mb-1">
                    Stock Mínimo Alerta
                  </label>
                  <input
                    type="number"
                    min="0"
                    value={form.minStock}
                    onChange={(e) =>
                      setForm({ ...form, minStock: Number(e.target.value) })
                    }
                    className="w-full border border-gray-300 rounded-lg px-3 py-2"
                  />
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-3 border-t">
                <button
                  type="button"
                  onClick={() => setShowItemModal(false)}
                  className="px-4 py-2 bg-gray-100 rounded-lg text-gray-700 font-medium"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-[#E06D6D] text-white rounded-lg font-semibold"
                >
                  Guardar
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {deleteTarget && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-xl max-w-sm w-full p-5 shadow-2xl">
            <h3 className="font-bold text-gray-900 mb-2">
              ¿Eliminar "{deleteTarget.name}"?
            </h3>
            <p className="text-sm text-gray-600 mb-4">
              Se quitará este artículo del inventario.
            </p>
            <div className="flex justify-end gap-2">
              <button
                onClick={() => setDeleteTarget(null)}
                className="px-3.5 py-2 text-xs font-semibold bg-gray-100 rounded-lg"
              >
                Cancelar
              </button>
              <button
                onClick={handleConfirmDelete}
                className="px-3.5 py-2 text-xs font-semibold bg-red-600 text-white rounded-lg"
              >
                Eliminar
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// ============================================================================
// MÓDULO 2: VENTAS (COTIZACIONES, PEDIDOS, DIRECTORIO CLIENTES Y ELIMINACIÓN)
// ============================================================================
function SalesModule({
  sales,
  setSales,
  inventory,
  setInventory,
  customers,
  setCustomers,
  customerPayments,
  setCustomerPayments,
  notify
}) {
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [showNewModal, setShowNewModal] = useState(false);
  const [viewSection, setViewSection] = useState('pedidos');
  const [deleteSaleTarget, setDeleteSaleTarget] = useState(null);

  const [selectedStatementCustomer, setSelectedStatementCustomer] = useState('');
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [paymentForm, setPaymentForm] = useState({
    customer: '',
    orderId: '',
    date: new Date().toISOString().slice(0, 10),
    amount: '',
    method: 'Transferencia',
    category: 'Transferencia',
    reference: ''
  });

  const [showCustomerModal, setShowCustomerModal] = useState(false);
  const [editingCustomer, setEditingCustomer] = useState(null);
  const [deleteCustomerTarget, setDeleteCustomerTarget] = useState(null);
  const [customerForm, setCustomerForm] = useState({
    name: '',
    contact: '',
    city: ''
  });

  const openNewCustomerModal = () => {
    setEditingCustomer(null);
    setCustomerForm({ name: '', contact: '', city: '' });
    setShowCustomerModal(true);
  };

  const openEditCustomerModal = (cust) => {
    setEditingCustomer(cust);
    setCustomerForm({
      name: cust.name || '',
      contact: cust.contact || '',
      city: cust.city || ''
    });
    setShowCustomerModal(true);
  };

  const handleSaveCustomerRecord = (e) => {
    e.preventDefault();
    const cleanName = customerForm.name.trim();
    if (!cleanName) return;

    if (editingCustomer) {
      setCustomers(
        (customers || []).map((c) =>
          c.id === editingCustomer.id
            ? {
                ...c,
                name: cleanName,
                contact: customerForm.contact.trim(),
                city: customerForm.city.trim()
              }
            : c
        )
      );
      notify(`Cliente "${cleanName}" actualizado.`);
    } else {
      const exists = (customers || []).some(
        (c) => c.name.toLowerCase() === cleanName.toLowerCase()
      );
      if (exists) {
        notify('Ese cliente ya existe en tu directorio.', 'error');
        return;
      }
      const created = {
        id: `CLI-${String((customers || []).length + 1).padStart(2, '0')}-${String(
          Date.now()
        ).slice(-2)}`,
        name: cleanName,
        contact: customerForm.contact.trim(),
        city: customerForm.city.trim()
      };
      setCustomers([created, ...(customers || [])]);
      notify(`Cliente "${cleanName}" agregado al directorio.`);
    }
    setShowCustomerModal(false);
  };

  const handleConfirmDeleteCustomer = () => {
    if (!deleteCustomerTarget) return;
    setCustomers(
      (customers || []).filter((c) => c.id !== deleteCustomerTarget.id)
    );
    notify(`Cliente "${deleteCustomerTarget.name}" eliminado.`);
    setDeleteCustomerTarget(null);
  };

  const sellableHats = inventory.filter(
    (it) => it.category === 'Sombrero Terminado' || it.price > 0
  );

  const [newCustomer, setNewCustomer] = useState('');
  const [newContact, setNewContact] = useState('');
  const [newNotes, setNewNotes] = useState('');
  const [newIncludeIva, setNewIncludeIva] = useState(true);
  const [newItems, setNewItems] = useState([]);

  const handleOpenNewOrder = () => {
    const first = sellableHats[0];
    setNewCustomer('');
    setNewContact('');
    setNewNotes('');
    setNewIncludeIva(true);
    setNewItems([
      {
        productId: first ? first.id : 'CUSTOM',
        customName: first ? first.name : '',
        size: first ? first.size || '' : '',
        color: first ? first.color || '' : '',
        qty: 6,
        unitPrice: 56
      }
    ]);
    setShowNewModal(true);
  };

  const handleSelectSavedCustomer = (custName) => {
    setNewCustomer(custName);
    const found = (customers || []).find(
      (c) => c.name.toLowerCase() === custName.trim().toLowerCase()
    );
    if (found && found.contact) {
      setNewContact(found.contact);
    }
  };

  const addLineItem = () => {
    const first = sellableHats[0];
    setNewItems([
      ...newItems,
      {
        productId: first ? first.id : 'CUSTOM',
        customName: first ? first.name : '',
        size: first ? first.size || '' : '',
        color: first ? first.color || '' : '',
        qty: 1,
        unitPrice: 56
      }
    ]);
  };

  const updateLineItem = (idx, field, value) => {
    const updated = [...newItems];
    if (field === 'productId') {
      if (value === 'CUSTOM') {
        updated[idx] = {
          ...updated[idx],
          productId: 'CUSTOM',
          customName: '',
          size: updated[idx].size || '',
          color: updated[idx].color || '',
          unitPrice: updated[idx].unitPrice || 56
        };
      } else {
        const prod = inventory.find((p) => p.id === value);
        updated[idx] = {
          ...updated[idx],
          productId: value,
          customName: prod ? prod.name : '',
          size: prod ? prod.size || '' : '',
          color: prod ? prod.color || '' : '',
          unitPrice: updated[idx].unitPrice || 56
        };
      }
    } else if (
      field === 'customName' ||
      field === 'size' ||
      field === 'color'
    ) {
      updated[idx] = { ...updated[idx], [field]: value };
    } else {
      updated[idx] = { ...updated[idx], [field]: Number(value) };
    }
    setNewItems(updated);
  };

  const removeLineItem = (idx) => {
    if (newItems.length <= 1) return;
    setNewItems(newItems.filter((_, i) => i !== idx));
  };

  const handleCreateOrder = (e) => {
    e.preventDefault();
    const cleanCustomer = newCustomer.trim();
    if (!cleanCustomer || newItems.length === 0) return;

    const validItems = newItems
      .filter(
        (it) =>
          (it.productId !== 'CUSTOM' || (it.customName || '').trim()) &&
          it.qty > 0
      )
      .map((it) => {
        const prod = inventory.find((p) => p.id === it.productId);
        return {
          productId: it.productId,
          productName: prod ? prod.name : it.customName.trim(),
          size: (it.size || prod?.size || '').trim(),
          color: (it.color || prod?.color || '').trim(),
          qty: Number(it.qty),
          unitPrice: Number(it.unitPrice)
        };
      });

    if (validItems.length === 0) {
      notify('Agrega al menos un modelo o producto válido con cantidad.', 'error');
      return;
    }

    if (setCustomers) {
      const existingIdx = (customers || []).findIndex(
        (c) => c.name.toLowerCase() === cleanCustomer.toLowerCase()
      );
      if (existingIdx >= 0) {
        if (newContact.trim()) {
          const copy = [...customers];
          copy[existingIdx] = { ...copy[existingIdx], contact: newContact.trim() };
          setCustomers(copy);
        }
      } else {
        setCustomers([
          {
            id: `CLI-${String((customers || []).length + 1).padStart(2, '0')}`,
            name: cleanCustomer,
            contact: newContact.trim()
          },
          ...(customers || [])
        ]);
      }
    }

    const orderId = `SO-2026-${String(sales.length + 1).padStart(3, '0')}`;
    const created = {
      id: orderId,
      customer: cleanCustomer,
      contact: newContact.trim(),
      date: new Date().toISOString().slice(0, 10),
      status: 'Cotización',
      includeIva: newIncludeIva,
      notes: newNotes,
      items: validItems
    };
    setSales([created, ...sales]);
    setShowNewModal(false);
    setSelectedOrder(created);
    notify(`Cotización ${orderId} creada y cliente "${cleanCustomer}" guardado.`);
  };

  const advanceOrderStatus = (order) => {
    if (order.status === 'Cotización') {
      for (const line of order.items) {
        if (line.productId === 'CUSTOM') continue;
        const prod = inventory.find((p) => p.id === line.productId);
        if (prod && prod.stock < line.qty) {
          notify(
            `Stock insuficiente de "${prod.name}". Disponibles: ${prod.stock} uds.`,
            'error'
          );
          return;
        }
      }

      const updatedInv = inventory.map((item) => {
        const line = order.items.find((l) => l.productId === item.id);
        if (line) {
          return { ...item, stock: Math.max(0, item.stock - line.qty) };
        }
        return item;
      });
      setInventory(updatedInv);

      const nextOrder = { ...order, status: 'Confirmado' };
      setSales(sales.map((s) => (s.id === order.id ? nextOrder : s)));
      setSelectedOrder(nextOrder);
      notify(`Pedido ${order.id} confirmado. Inventario descontado automáticamente.`);
    } else if (order.status === 'Confirmado') {
      const nextOrder = { ...order, status: 'Entregado / Pagado' };
      setSales(sales.map((s) => (s.id === order.id ? nextOrder : s)));
      setSelectedOrder(nextOrder);
      notify(`Pedido ${order.id} marcado como Entregado y Pagado.`);
    }
  };

  const handleConfirmDeleteSale = () => {
    if (!deleteSaleTarget) return;
    setSales(sales.filter((s) => s.id !== deleteSaleTarget.id));
    if (selectedOrder?.id === deleteSaleTarget.id) {
      setSelectedOrder(null);
    }
    notify(`Orden de venta ${deleteSaleTarget.id} eliminada.`);
    setDeleteSaleTarget(null);
  };

  const openNewPaymentModal = (customerName = '', orderId = '') => {
    setPaymentForm({
      customer: customerName || selectedStatementCustomer || (customers[0]?.name || ''),
      orderId: orderId || '',
      date: new Date().toISOString().slice(0, 10),
      amount: '',
      method: 'Transferencia',
      category: 'Transferencia',
      reference: ''
    });
    setShowPaymentModal(true);
  };

  const handleSaveCustomerPayment = (e) => {
    e.preventDefault();
    const cleanCustomer = paymentForm.customer.trim();
    const amt = Number(paymentForm.amount);
    if (!cleanCustomer || !amt || amt <= 0) {
      notify('Selecciona un cliente e ingresa un monto válido mayor a 0.', 'error');
      return;
    }
    const created = {
      id: `PAG-${Date.now().toString().slice(-6)}`,
      customer: cleanCustomer,
      orderId: paymentForm.orderId || '',
      date: paymentForm.date || new Date().toISOString().slice(0, 10),
      amount: amt,
      method: paymentForm.method || 'Transferencia',
      category: paymentForm.category || paymentForm.method || 'Transferencia',
      reference: paymentForm.reference.trim()
    };
    setCustomerPayments([created, ...(customerPayments || [])]);
    setShowPaymentModal(false);
    setSelectedStatementCustomer(cleanCustomer);
    notify(`Depósito de ${formatMXN(amt)} registrado para ${cleanCustomer}.`);
  };

  const handleDeleteCustomerPayment = (payId) => {
    setCustomerPayments((customerPayments || []).filter((p) => p.id !== payId));
    notify('Depósito / abono eliminado.');
  };

  const allStatementCustomers = useMemo(() => {
    const names = new Set();
    (customers || []).forEach((c) => c.name && names.add(c.name));
    sales.forEach((s) => s.customer && names.add(s.customer));
    (customerPayments || []).forEach((p) => p.customer && names.add(p.customer));
    return Array.from(names).sort((a, b) => a.localeCompare(b));
  }, [customers, sales, customerPayments]);

  const activeStatementCustomer =
    selectedStatementCustomer || allStatementCustomers[0] || '';

  const statementData = useMemo(() => {
    if (!activeStatementCustomer) {
      return { orders: [], payments: [], totalOrdered: 0, totalPaid: 0, balance: 0 };
    }
    const custOrders = sales.filter(
      (s) =>
        s.customer.toLowerCase() === activeStatementCustomer.toLowerCase() &&
        s.status !== 'Cotización' &&
        s.status !== 'Cancelado'
    );
    const custPayments = (customerPayments || []).filter(
      (p) => p.customer.toLowerCase() === activeStatementCustomer.toLowerCase()
    );
    const totalOrdered = custOrders.reduce((acc, o) => {
      const sub = o.items.reduce((s, it) => s + it.qty * it.unitPrice, 0);
      const taxRate = o.includeIva === false ? 0 : IVA_RATE;
      return acc + sub * (1 + taxRate);
    }, 0);
    const totalPaid = custPayments.reduce((acc, p) => acc + Number(p.amount || 0), 0);
    const balance = totalOrdered - totalPaid; // > 0 me deben (verde), < 0 les debo / saldo a favor (rojo)
    return {
      orders: custOrders,
      payments: custPayments,
      totalOrdered,
      totalPaid,
      balance
    };
  }, [activeStatementCustomer, sales, customerPayments]);

  const draftSubtotal = newItems.reduce(
    (s, it) => s + (Number(it.qty) || 0) * (Number(it.unitPrice) || 0),
    0
  );

  return (
    <div className="space-y-5">
      <div className="bg-white p-4 rounded-xl border border-gray-200 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold text-gray-900">
            Ventas, Pedidos y Clientes — Leyenda Hats
          </h1>
          <p className="text-xs text-gray-500">
            Al registrar una venta se guarda automáticamente el cliente para futuras operaciones.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="inline-flex bg-gray-100 p-1 rounded-lg border border-gray-200">
            <button
              onClick={() => setViewSection('pedidos')}
              className={`px-3 py-1.5 rounded-md text-xs font-semibold ${
                viewSection === 'pedidos'
                  ? 'bg-[#017E84] text-white'
                  : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              Pedidos ({sales.length})
            </button>
            <button
              onClick={() => setViewSection('clientes')}
              className={`px-3 py-1.5 rounded-md text-xs font-semibold ${
                viewSection === 'clientes'
                  ? 'bg-[#714B67] text-white'
                  : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              Clientes Guardados ({(customers || []).length})
            </button>
            <button
              onClick={() => setViewSection('cuentas')}
              className={`px-3 py-1.5 rounded-md text-xs font-semibold ${
                viewSection === 'cuentas'
                  ? 'bg-[#2E8540] text-white'
                  : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              Estados de Cuenta
            </button>
          </div>

          <button
            onClick={handleOpenNewOrder}
            className="bg-[#017E84] hover:bg-[#016368] text-white px-4 py-2 rounded-lg text-sm font-semibold flex items-center justify-center gap-2 shadow-sm"
          >
            <Plus className="w-4 h-4" />
            <span>Nueva Cotización / Pedido</span>
          </button>
        </div>
      </div>

      {viewSection === 'clientes' && (
        <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
          <div className="p-4 border-b border-gray-200 bg-gray-50/70 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div>
              <h3 className="text-sm font-bold text-gray-900">
                Directorio de Clientes y Boutiques ({(customers || []).length})
              </h3>
              <p className="text-xs text-gray-500">
                Agrega, edita o elimina clientes para agilizar tus cotizaciones y pedidos.
              </p>
            </div>
            <button
              onClick={openNewCustomerModal}
              className="bg-[#714B67] hover:bg-[#5c3c53] text-white px-3.5 py-2 rounded-lg text-xs font-bold flex items-center justify-center gap-1.5 shadow-sm"
            >
              <Plus className="w-4 h-4" />
              <span>Nuevo Cliente</span>
            </button>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="bg-gray-50 border-b border-gray-200 text-xs uppercase text-gray-500 font-bold">
                  <th className="py-3 px-4">Cliente / Boutique</th>
                  <th className="py-3 px-4">Teléfono / Contacto</th>
                  <th className="py-3 px-4">Ciudad / Notas</th>
                  <th className="py-3 px-4 text-center">Pedidos</th>
                  <th className="py-3 px-4 text-right">Acciones</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {(customers || []).length === 0 ? (
                  <tr>
                    <td
                      colSpan="5"
                      className="py-8 text-center text-gray-400 text-sm"
                    >
                      Aún no hay clientes guardados. Haz clic en "+ Nuevo Cliente".
                    </td>
                  </tr>
                ) : (
                  (customers || []).map((c) => {
                    const ordersCount = sales.filter(
                      (s) => s.customer.toLowerCase() === c.name.toLowerCase()
                    ).length;
                    return (
                      <tr key={c.id} className="hover:bg-gray-50">
                        <td className="py-3 px-4 font-bold text-gray-900">
                          {c.name}
                        </td>
                        <td className="py-3 px-4 text-gray-600">
                          {c.contact || 'Sin teléfono'}
                        </td>
                        <td className="py-3 px-4 text-xs text-gray-500">
                          {c.city || '—'}
                        </td>
                        <td className="py-3 px-4 text-center font-semibold text-[#017E84]">
                          {ordersCount}
                        </td>
                        <td className="py-3 px-4 text-right">
                          <div className="inline-flex items-center gap-1.5">
                            <button
                              onClick={() => {
                                handleOpenNewOrder();
                                setNewCustomer(c.name);
                                setNewContact(c.contact || '');
                              }}
                              className="text-xs font-bold bg-[#017E84]/10 text-[#017E84] hover:bg-[#017E84] hover:text-white px-2.5 py-1.5 rounded-lg transition-colors"
                            >
                              + Vender
                            </button>
                            <button
                              onClick={() => openEditCustomerModal(c)}
                              title="Editar cliente"
                              className="p-1.5 text-gray-500 hover:text-[#017E84] rounded-lg hover:bg-gray-100"
                            >
                              <Edit3 className="w-4 h-4" />
                            </button>
                            <button
                              onClick={() => setDeleteCustomerTarget(c)}
                              title="Eliminar cliente"
                              className="p-1.5 text-gray-500 hover:text-red-600 rounded-lg hover:bg-red-50"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {viewSection === 'cuentas' && (
        <div className="space-y-4">
          <div className="bg-white p-4 rounded-xl border border-gray-200 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex flex-col sm:flex-row sm:items-center gap-2.5 flex-1">
              <label className="text-xs font-bold uppercase text-gray-500 whitespace-nowrap">
                Seleccionar Cliente:
              </label>
              <select
                value={activeStatementCustomer}
                onChange={(e) => setSelectedStatementCustomer(e.target.value)}
                className="border border-gray-300 rounded-lg px-3 py-2 text-sm font-bold text-gray-900 bg-gray-50 max-w-md w-full"
              >
                {allStatementCustomers.length === 0 ? (
                  <option value="">Sin clientes aún</option>
                ) : (
                  allStatementCustomers.map((name) => (
                    <option key={name} value={name}>
                      {name}
                    </option>
                  ))
                )}
              </select>
            </div>

            <button
              type="button"
              onClick={() => openNewPaymentModal(activeStatementCustomer)}
              disabled={!activeStatementCustomer}
              className="bg-[#2E8540] hover:bg-[#236932] disabled:opacity-50 text-white px-4 py-2 rounded-lg text-xs sm:text-sm font-bold flex items-center justify-center gap-1.5 shadow-sm"
            >
              <Plus className="w-4 h-4" />
              <span>Registrar Depósito / Pago</span>
            </button>
          </div>

          <div className="grid grid-cols-1 xl:grid-cols-12 gap-4">
            {/* IZQUIERDA: ENTREGAS DE SOMBRERO POR NOTA (ALTERNANDO 2 COLORES) */}
            <div className="xl:col-span-7 bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden flex flex-col">
              <div className="p-3.5 border-b bg-gray-50 flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h3 className="text-sm font-bold text-gray-900">
                    Entregas de Sombrero por Nota ({statementData.orders.length} notas)
                  </h3>
                  <p className="text-[11px] text-gray-500">
                    Cada nota alterna color (blanco / azul claro) para distinguirlas rápido.
                  </p>
                </div>
                <span className="text-xs font-extrabold text-gray-800 bg-white border px-2.5 py-1 rounded-lg">
                  Total Notas: {formatMXN(statementData.totalOrdered)}
                </span>
              </div>
              <div className="overflow-x-auto flex-1">
                <table className="w-full text-left border-collapse text-xs sm:text-sm">
                  <thead>
                    <tr className="bg-gray-100 border-b text-[11px] uppercase text-gray-600 font-bold">
                      <th className="py-2.5 px-2.5">Nota</th>
                      <th className="py-2.5 px-2.5">Modelo</th>
                      <th className="py-2.5 px-2">Talla</th>
                      <th className="py-2.5 px-2">Color</th>
                      <th className="py-2.5 px-2 text-center">Cant.</th>
                      <th className="py-2.5 px-2.5 text-right">P. Unit.</th>
                      <th className="py-2.5 px-2.5 text-right">Total</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-200">
                    {statementData.orders.length === 0 ? (
                      <tr>
                        <td
                          colSpan="7"
                          className="py-8 text-center text-gray-400 text-xs"
                        >
                          Este cliente aún no tiene notas confirmadas o entregadas.
                        </td>
                      </tr>
                    ) : (
                      statementData.orders.flatMap((order, orderIdx) => {
                        const rowBg =
                          orderIdx % 2 === 0 ? 'bg-white' : 'bg-sky-50';
                        const hasIva = order.includeIva !== false;
                        return order.items.map((line, lineIdx) => {
                          const prod = inventory.find(
                            (p) => p.id === line.productId
                          );
                          const displayName =
                            prod?.name || line.productName || 'Artículo';
                          const sizeText = line.size || prod?.size || '—';
                          const colorText = line.color || prod?.color || '—';
                          const lineTotal =
                            line.qty * line.unitPrice * (hasIva ? 1 + IVA_RATE : 1);
                          return (
                            <tr
                              key={`${order.id}-${lineIdx}`}
                              className={`${rowBg} hover:brightness-95 transition-all`}
                            >
                              <td className="py-2 px-2.5 font-bold text-[#714B67] whitespace-nowrap">
                                {lineIdx === 0 ? order.id : ''}
                                {lineIdx === 0 && (
                                  <span className="block text-[10px] font-normal text-gray-500">
                                    {order.date}
                                    {!hasIva ? ' • S/IVA' : ''}
                                  </span>
                                )}
                              </td>
                              <td className="py-2 px-2.5 font-medium text-gray-900">
                                {displayName}
                              </td>
                              <td className="py-2 px-2 text-gray-600 whitespace-nowrap">
                                {sizeText}
                              </td>
                              <td className="py-2 px-2 text-gray-600 whitespace-nowrap">
                                {colorText}
                              </td>
                              <td className="py-2 px-2 text-center font-bold text-gray-900">
                                {line.qty}
                              </td>
                              <td className="py-2 px-2.5 text-right text-gray-600 whitespace-nowrap">
                                {formatMXN(line.unitPrice)}
                              </td>
                              <td className="py-2 px-2.5 text-right font-bold text-gray-900 whitespace-nowrap">
                                {formatMXN(lineTotal)}
                              </td>
                            </tr>
                          );
                        });
                      })
                    )}
                  </tbody>
                  {statementData.orders.length > 0 && (
                    <tfoot>
                      <tr className="bg-gray-100 border-t-2 border-gray-300 font-extrabold text-gray-900">
                        <td colSpan="6" className="py-2.5 px-3 text-right uppercase text-xs">
                          Suma Total Entregas:
                        </td>
                        <td className="py-2.5 px-2.5 text-right whitespace-nowrap">
                          {formatMXN(statementData.totalOrdered)}
                        </td>
                      </tr>
                    </tfoot>
                  )}
                </table>
              </div>
            </div>

            {/* DERECHA: DEPÓSITOS Y ABONOS CON CÓDIGO DE COLOR (AMARILLO / AZUL / VERDE) */}
            <div className="xl:col-span-5 bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden flex flex-col">
              <div className="p-3.5 border-b bg-gray-50 flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h3 className="text-sm font-bold text-gray-900">
                    Depósitos y Abonos ({statementData.payments.length})
                  </h3>
                  <div className="flex flex-wrap gap-2 mt-1 text-[10px] font-bold">
                    <span className="px-1.5 py-0.5 rounded bg-amber-100 text-amber-900 border border-amber-300">
                      Amarillo: Proveedor
                    </span>
                    <span className="px-1.5 py-0.5 rounded bg-blue-100 text-blue-900 border border-blue-300">
                      Azul: Renta
                    </span>
                    <span className="px-1.5 py-0.5 rounded bg-emerald-100 text-emerald-900 border border-emerald-300">
                      Verde: Efectivo
                    </span>
                  </div>
                </div>
                <span className="text-xs font-extrabold text-[#017E84] bg-white border px-2.5 py-1 rounded-lg">
                  Total: {formatMXN(statementData.totalPaid)}
                </span>
              </div>
              <div className="overflow-x-auto flex-1">
                <table className="w-full text-left border-collapse text-xs sm:text-sm">
                  <thead>
                    <tr className="bg-gray-100 border-b text-[11px] uppercase text-gray-600 font-bold">
                      <th className="py-2.5 px-2.5">Fecha</th>
                      <th className="py-2.5 px-2.5">Concepto / Destino</th>
                      <th className="py-2.5 px-2.5 text-right">Monto</th>
                      <th className="py-2.5 px-2 text-center">Borrar</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-200">
                    {statementData.payments.length === 0 ? (
                      <tr>
                        <td
                          colSpan="4"
                          className="py-8 text-center text-gray-400 text-xs"
                        >
                          Aún no hay depósitos registrados para este cliente.
                        </td>
                      </tr>
                    ) : (
                      statementData.payments.map((pay) => {
                        const cat = pay.category || pay.method || 'Transferencia';
                        const rowColorClass =
                          cat === 'Pago a Proveedor'
                            ? 'bg-amber-100/80'
                            : cat === 'Renta'
                            ? 'bg-blue-100/80'
                            : cat === 'Efectivo'
                            ? 'bg-emerald-100/80'
                            : 'bg-white';
                        return (
                          <tr key={pay.id} className={rowColorClass}>
                            <td className="py-2 px-2.5 text-xs text-gray-700 whitespace-nowrap font-medium">
                              {pay.date}
                            </td>
                            <td className="py-2 px-2.5 text-xs">
                              <span className="font-bold text-gray-900 block">
                                {cat}
                              </span>
                              <span className="text-[11px] text-gray-600">
                                {pay.orderId || 'Abono general'}
                                {pay.reference ? ` • ${pay.reference}` : ''}
                              </span>
                            </td>
                            <td className="py-2 px-2.5 text-right font-extrabold text-gray-900 whitespace-nowrap">
                              {formatMXN(pay.amount)}
                            </td>
                            <td className="py-2 px-2 text-center">
                              <button
                                type="button"
                                onClick={() => handleDeleteCustomerPayment(pay.id)}
                                title="Eliminar depósito"
                                className="p-1 text-gray-500 hover:text-red-600 rounded"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </td>
                          </tr>
                        );
                      })
                    )}
                  </tbody>
                  {statementData.payments.length > 0 && (
                    <tfoot>
                      <tr className="bg-gray-100 border-t-2 border-gray-300 font-extrabold text-gray-900">
                        <td colSpan="2" className="py-2.5 px-3 text-right uppercase text-xs">
                          Suma Total Depósitos:
                        </td>
                        <td className="py-2.5 px-2.5 text-right text-[#017E84] whitespace-nowrap">
                          {formatMXN(statementData.totalPaid)}
                        </td>
                        <td />
                      </tr>
                    </tfoot>
                  )}
                </table>
              </div>
            </div>
          </div>
        </div>
      )}

      {viewSection === 'pedidos' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
          <div className="lg:col-span-2 bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-sm">
                <thead>
                  <tr className="bg-gray-50 border-b border-gray-200 text-xs uppercase text-gray-500 font-bold">
                    <th className="py-3 px-4">Folio</th>
                    <th className="py-3 px-4">Cliente / Boutique</th>
                    <th className="py-3 px-4">Fecha</th>
                    <th className="py-3 px-4 text-right">Total c/IVA</th>
                    <th className="py-3 px-4 text-center">Estado</th>
                    <th className="py-3 px-4 text-center">Eliminar</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {sales.map((order) => {
                    const subtotal = order.items.reduce(
                      (s, it) => s + it.qty * it.unitPrice,
                      0
                    );
                    const taxRate = order.includeIva === false ? 0 : IVA_RATE;
                    const total = subtotal * (1 + taxRate);
                    const isSelected = selectedOrder?.id === order.id;
                    return (
                      <tr
                        key={order.id}
                        onClick={() => setSelectedOrder(order)}
                        className={`cursor-pointer transition-colors ${
                          isSelected ? 'bg-[#017E84]/10' : 'hover:bg-gray-50'
                        }`}
                      >
                        <td className="py-3 px-4 font-bold text-[#714B67]">
                          {order.id}
                        </td>
                        <td className="py-3 px-4 font-medium text-gray-900">
                          {order.customer}
                        </td>
                        <td className="py-3 px-4 text-xs text-gray-500">
                          {order.date}
                        </td>
                        <td className="py-3 px-4 text-right font-bold text-gray-900">
                          {formatMXN(total)}
                          {order.includeIva === false && (
                            <span className="block text-[10px] font-normal text-gray-400">
                              Sin IVA
                            </span>
                          )}
                        </td>
                        <td className="py-3 px-4 text-center">
                          <span
                            className={`text-xs font-semibold px-2.5 py-1 rounded-full ${
                              order.status === 'Entregado / Pagado'
                                ? 'bg-emerald-100 text-emerald-700'
                                : order.status === 'Confirmado'
                                ? 'bg-teal-100 text-teal-800'
                                : 'bg-amber-100 text-amber-800'
                            }`}
                          >
                            {order.status}
                          </span>
                        </td>
                        <td
                          className="py-3 px-4 text-center"
                          onClick={(e) => e.stopPropagation()}
                        >
                          <button
                            type="button"
                            onClick={() => setDeleteSaleTarget(order)}
                            title="Eliminar orden de venta"
                            className="p-1.5 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>

          <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-5">
            {!selectedOrder ? (
              <div className="text-center py-12 text-gray-400">
                <FileText className="w-10 h-10 mx-auto mb-2 opacity-50" />
                <p className="text-sm font-medium">
                  Selecciona un pedido de la lista para ver su desglose, confirmar venta o imprimir nota.
                </p>
              </div>
            ) : (
              <div className="space-y-4">
                <div className="flex items-start justify-between border-b pb-3">
                  <div>
                    <span className="text-xs font-bold text-[#017E84]">
                      {selectedOrder.id}
                    </span>
                    <h3 className="text-lg font-extrabold text-gray-900">
                      {selectedOrder.customer}
                    </h3>
                    <p className="text-xs text-gray-500">
                      Tel: {selectedOrder.contact || 'N/A'} • Fecha: {selectedOrder.date}
                    </p>
                  </div>
                  <div className="flex items-center gap-1">
                    <button
                      onClick={() => window.print()}
                      title="Imprimir Nota de Venta"
                      className="p-2 bg-gray-100 hover:bg-gray-200 rounded-lg text-gray-700"
                    >
                      <Printer className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => setDeleteSaleTarget(selectedOrder)}
                      title="Eliminar Pedido"
                      className="p-2 bg-red-50 hover:bg-red-600 text-red-600 hover:text-white rounded-lg transition-colors"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                <div className="space-y-2">
                  <p className="text-xs font-bold uppercase text-gray-400">
                    Sombreros / Artículos en el Pedido
                  </p>
                  {selectedOrder.items.map((line, i) => {
                    const prod = inventory.find((p) => p.id === line.productId);
                    const displayName = prod?.name || line.productName || 'Artículo';
                    const sizeText = line.size || prod?.size || '—';
                    const colorText = line.color || prod?.color || '—';
                    return (
                      <div
                        key={i}
                        className="flex items-center justify-between text-sm bg-gray-50 p-2.5 rounded-lg"
                      >
                        <div>
                          <p className="font-semibold text-gray-800">
                            {displayName}
                          </p>
                          <p className="text-xs text-gray-500">
                            Talla: {sizeText} • Color: {colorText} • {line.qty} uds × {formatMXN(line.unitPrice)}
                          </p>
                        </div>
                        <span className="font-bold text-gray-900">
                          {formatMXN(line.qty * line.unitPrice)}
                        </span>
                      </div>
                    );
                  })}
                </div>

                {selectedOrder.notes && (
                  <p className="text-xs bg-amber-50 text-amber-900 p-2.5 rounded-lg border border-amber-200">
                    <strong>Notas:</strong> {selectedOrder.notes}
                  </p>
                )}

                {(() => {
                  const sub = selectedOrder.items.reduce(
                    (s, it) => s + it.qty * it.unitPrice,
                    0
                  );
                  const hasIva = selectedOrder.includeIva !== false;
                  const iva = hasIva ? sub * IVA_RATE : 0;
                  const tot = sub + iva;
                  return (
                    <div className="border-t pt-3 space-y-1 text-sm">
                      <div className="flex justify-between text-gray-600">
                        <span>Subtotal:</span>
                        <span>{formatMXN(sub)}</span>
                      </div>
                      <div className="flex justify-between text-gray-600">
                        <span>{hasIva ? 'IVA (16%):' : 'IVA (No aplica):'}</span>
                        <span>{formatMXN(iva)}</span>
                      </div>
                      <div className="flex justify-between text-base font-extrabold text-gray-900 pt-1">
                        <span>Total Neto:</span>
                        <span>{formatMXN(tot)}</span>
                      </div>
                    </div>
                  );
                })()}

                <div className="pt-2">
                  {selectedOrder.status === 'Cotización' && (
                    <button
                      onClick={() => advanceOrderStatus(selectedOrder)}
                      className="w-full py-2.5 bg-[#714B67] hover:bg-[#5c3c53] text-white font-bold rounded-lg text-sm flex items-center justify-center gap-2 shadow"
                    >
                      <span>Confirmar Pedido y Descontar Stock</span>
                      <ArrowRight className="w-4 h-4" />
                    </button>
                  )}
                  {selectedOrder.status === 'Confirmado' && (
                    <button
                      onClick={() => advanceOrderStatus(selectedOrder)}
                      className="w-full py-2.5 bg-[#017E84] hover:bg-[#016368] text-white font-bold rounded-lg text-sm flex items-center justify-center gap-2 shadow"
                    >
                      <CheckCircle2 className="w-4 h-4" />
                      <span>Marcar como Entregado / Pagado</span>
                    </button>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {showNewModal && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-xl max-w-2xl w-full p-6 shadow-2xl max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b pb-3 mb-4">
              <h3 className="text-lg font-bold text-gray-900">
                Nueva Cotización / Pedido de Sombreros
              </h3>
              <button
                onClick={() => setShowNewModal(false)}
                className="text-gray-400 hover:text-gray-600"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreateOrder} className="space-y-4 text-sm">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-gray-700 mb-1">
                    Cliente (Escribe nuevo o elige guardado) *
                  </label>
                  <input
                    type="text"
                    required
                    list="saved-customers-list"
                    placeholder="Ej. Sombreros del Norte S.A."
                    value={newCustomer}
                    onChange={(e) => handleSelectSavedCustomer(e.target.value)}
                    className="w-full border border-gray-300 rounded-lg px-3 py-2"
                  />
                  <datalist id="saved-customers-list">
                    {(customers || []).map((c) => (
                      <option key={c.id} value={c.name} />
                    ))}
                  </datalist>
                </div>
                <div>
                  <label className="block font-semibold text-gray-700 mb-1">
                    Teléfono / WhatsApp
                  </label>
                  <input
                    type="text"
                    placeholder="Ej. 477-123-4567"
                    value={newContact}
                    onChange={(e) => setNewContact(e.target.value)}
                    className="w-full border border-gray-300 rounded-lg px-3 py-2"
                  />
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between mb-2">
                  <label className="font-semibold text-gray-700">
                    Modelos / Artículos Solicitados
                  </label>
                  <button
                    type="button"
                    onClick={addLineItem}
                    className="text-xs font-bold text-[#017E84] hover:underline flex items-center gap-1"
                  >
                    <Plus className="w-3.5 h-3.5" /> Agregar Modelo
                  </button>
                </div>

                <div className="space-y-2">
                  {newItems.map((line, idx) => {
                    const lineTotal =
                      (Number(line.qty) || 0) * (Number(line.unitPrice) || 0);
                    return (
                      <div
                        key={idx}
                        className="bg-gray-50 p-3 rounded-lg border border-gray-200/80 space-y-2"
                      >
                        <div className="grid grid-cols-12 gap-2 items-center">
                          <div className="col-span-11 sm:col-span-5">
                            <label className="block text-[10px] font-bold uppercase text-gray-400 mb-0.5">
                              Modelo
                            </label>
                            <select
                              value={line.productId}
                              onChange={(e) =>
                                updateLineItem(idx, 'productId', e.target.value)
                              }
                              className="w-full border border-gray-300 rounded-md px-2 py-1.5 text-xs bg-white"
                            >
                              {sellableHats.map((p) => (
                                <option key={p.id} value={p.id}>
                                  {p.name} (Disp: {p.stock})
                                </option>
                              ))}
                              <option value="CUSTOM">
                                + Escribir modelo / artículo libre...
                              </option>
                            </select>
                          </div>

                          <div className="col-span-6 sm:col-span-2">
                            <label className="block text-[10px] font-bold uppercase text-gray-400 mb-0.5">
                              Talla
                            </label>
                            <input
                              type="text"
                              value={line.size || ''}
                              onChange={(e) =>
                                updateLineItem(idx, 'size', e.target.value)
                              }
                              className="w-full border border-gray-300 rounded-md px-2 py-1.5 text-xs bg-white"
                              placeholder="Ej. 58 (M)"
                            />
                          </div>

                          <div className="col-span-6 sm:col-span-2">
                            <label className="block text-[10px] font-bold uppercase text-gray-400 mb-0.5">
                              Color
                            </label>
                            <input
                              type="text"
                              value={line.color || ''}
                              onChange={(e) =>
                                updateLineItem(idx, 'color', e.target.value)
                              }
                              className="w-full border border-gray-300 rounded-md px-2 py-1.5 text-xs bg-white"
                              placeholder="Ej. Negro"
                            />
                          </div>

                          <div className="col-span-4 sm:col-span-1">
                            <label className="block text-[10px] font-bold uppercase text-gray-400 mb-0.5">
                              Cant.
                            </label>
                            <input
                              type="number"
                              min="1"
                              value={line.qty}
                              onChange={(e) =>
                                updateLineItem(idx, 'qty', e.target.value)
                              }
                              className="w-full border border-gray-300 rounded-md px-1.5 py-1.5 text-xs text-center bg-white"
                              placeholder="Cant."
                            />
                          </div>

                          <div className="col-span-6 sm:col-span-2">
                            <label className="block text-[10px] font-bold uppercase text-gray-400 mb-0.5">
                              P. Unit. ($)
                            </label>
                            <input
                              type="number"
                              min="0"
                              step="0.01"
                              value={line.unitPrice}
                              onChange={(e) =>
                                updateLineItem(idx, 'unitPrice', e.target.value)
                              }
                              className="w-full border border-gray-300 rounded-md px-2 py-1.5 text-xs text-right bg-white font-bold"
                              placeholder="56.00"
                            />
                          </div>
                        </div>

                        <div className="flex flex-wrap items-center justify-between gap-2 pt-1 border-t border-gray-200/70">
                          {line.productId === 'CUSTOM' ? (
                            <input
                              type="text"
                              required
                              placeholder="Escribe el nombre del modelo o artículo..."
                              value={line.customName || ''}
                              onChange={(e) =>
                                updateLineItem(idx, 'customName', e.target.value)
                              }
                              className="flex-1 min-w-[180px] border border-gray-300 rounded-md px-2.5 py-1.5 text-xs bg-white"
                            />
                          ) : (
                            <span className="text-[11px] text-gray-500">
                              Base unitario $56.00 (editable)
                            </span>
                          )}

                          <div className="flex items-center gap-3 ml-auto">
                            <span className="text-xs font-extrabold text-gray-900">
                              Total renglón: {formatMXN(lineTotal)}
                            </span>
                            <button
                              type="button"
                              onClick={() => removeLineItem(idx)}
                              className="text-red-500 hover:text-red-700 p-1"
                              title="Quitar renglón"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              <div className="bg-teal-50/70 border border-teal-200 rounded-lg p-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs">
                <label className="flex items-center gap-2 font-bold text-teal-900 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={newIncludeIva}
                    onChange={(e) => setNewIncludeIva(e.target.checked)}
                    className="rounded text-[#017E84]"
                  />
                  <span>Incluir IVA (16%) en esta cotización / pedido</span>
                </label>
                <div className="text-right">
                  <span className="block text-[11px] text-teal-800">
                    {newIncludeIva ? 'Total estimado (c/IVA):' : 'Total estimado (Sin IVA):'}
                  </span>
                  <span className="text-base font-extrabold text-[#017E84]">
                    {formatMXN(draftSubtotal * (newIncludeIva ? 1 + IVA_RATE : 1))}
                  </span>
                </div>
              </div>

              <div>
                <label className="block font-semibold text-gray-700 mb-1">
                  Notas de Entrega / Empaque
                </label>
                <input
                  type="text"
                  placeholder="Ej. Corrida surtida tallas 56 a 60"
                  value={newNotes}
                  onChange={(e) => setNewNotes(e.target.value)}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2"
                />
              </div>

              <div className="flex justify-end gap-2 pt-3 border-t">
                <button
                  type="button"
                  onClick={() => setShowNewModal(false)}
                  className="px-4 py-2 bg-gray-100 rounded-lg font-medium text-gray-700"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-[#017E84] text-white rounded-lg font-semibold"
                >
                  Guardar Cotización
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {deleteSaleTarget && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-xl max-w-sm w-full p-5 shadow-2xl border border-gray-100">
            <h3 className="text-base font-bold text-gray-900 mb-2">
              ¿Eliminar orden de venta {deleteSaleTarget.id}?
            </h3>
            <p className="text-sm text-gray-600 mb-4">
              Se eliminará este pedido de <strong>{deleteSaleTarget.customer}</strong> del registro de ventas.
            </p>
            <div className="flex justify-end gap-2">
              <button
                onClick={() => setDeleteSaleTarget(null)}
                className="px-3.5 py-2 text-xs font-semibold bg-gray-100 rounded-lg"
              >
                Cancelar
              </button>
              <button
                onClick={handleConfirmDeleteSale}
                className="px-3.5 py-2 text-xs font-semibold bg-red-600 text-white rounded-lg"
              >
                Sí, eliminar
              </button>
            </div>
          </div>
        </div>
      )}

      {showCustomerModal && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-xl max-w-md w-full p-6 shadow-2xl">
            <div className="flex items-center justify-between border-b pb-3 mb-4">
              <h3 className="text-lg font-bold text-gray-900">
                {editingCustomer ? 'Editar Cliente' : 'Agregar Nuevo Cliente'}
              </h3>
              <button
                onClick={() => setShowCustomerModal(false)}
                className="text-gray-400 hover:text-gray-600"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveCustomerRecord} className="space-y-4 text-sm">
              <div>
                <label className="block font-semibold text-gray-700 mb-1">
                  Nombre del Cliente o Boutique *
                </label>
                <input
                  type="text"
                  required
                  placeholder="Ej. Sombrerería El Vaquero"
                  value={customerForm.name}
                  onChange={(e) =>
                    setCustomerForm({ ...customerForm, name: e.target.value })
                  }
                  className="w-full border border-gray-300 rounded-lg px-3 py-2"
                />
              </div>

              <div>
                <label className="block font-semibold text-gray-700 mb-1">
                  Teléfono / WhatsApp
                </label>
                <input
                  type="text"
                  placeholder="Ej. 477-123-4567"
                  value={customerForm.contact}
                  onChange={(e) =>
                    setCustomerForm({
                      ...customerForm,
                      contact: e.target.value
                    })
                  }
                  className="w-full border border-gray-300 rounded-lg px-3 py-2"
                />
              </div>

              <div>
                <label className="block font-semibold text-gray-700 mb-1">
                  Ciudad / Estado / Notas
                </label>
                <input
                  type="text"
                  placeholder="Ej. León, Gto. / Mayoreo"
                  value={customerForm.city}
                  onChange={(e) =>
                    setCustomerForm({ ...customerForm, city: e.target.value })
                  }
                  className="w-full border border-gray-300 rounded-lg px-3 py-2"
                />
              </div>

              <div className="flex justify-end gap-2 pt-3 border-t">
                <button
                  type="button"
                  onClick={() => setShowCustomerModal(false)}
                  className="px-4 py-2 bg-gray-100 rounded-lg font-medium text-gray-700"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-[#714B67] text-white rounded-lg font-semibold"
                >
                  Guardar Cliente
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {deleteCustomerTarget && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-xl max-w-sm w-full p-5 shadow-2xl border border-gray-100">
            <h3 className="text-base font-bold text-gray-900 mb-2">
              ¿Eliminar cliente "{deleteCustomerTarget.name}"?
            </h3>
            <p className="text-sm text-gray-600 mb-4">
              Se quitará del directorio de clientes guardados (sus pedidos anteriores se conservan).
            </p>
            <div className="flex justify-end gap-2">
              <button
                onClick={() => setDeleteCustomerTarget(null)}
                className="px-3.5 py-2 text-xs font-semibold bg-gray-100 rounded-lg"
              >
                Cancelar
              </button>
              <button
                onClick={handleConfirmDeleteCustomer}
                className="px-3.5 py-2 text-xs font-semibold bg-red-600 text-white rounded-lg"
              >
                Sí, eliminar
              </button>
            </div>
          </div>
        </div>
      )}

      {showPaymentModal && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-xl max-w-md w-full p-6 shadow-2xl">
            <div className="flex items-center justify-between border-b pb-3 mb-4">
              <h3 className="text-lg font-bold text-gray-900">
                Registrar Depósito / Pago de Cliente
              </h3>
              <button
                onClick={() => setShowPaymentModal(false)}
                className="text-gray-400 hover:text-gray-600"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveCustomerPayment} className="space-y-4 text-sm">
              <div>
                <label className="block font-semibold text-gray-700 mb-1">
                  Cliente *
                </label>
                <select
                  required
                  value={paymentForm.customer}
                  onChange={(e) =>
                    setPaymentForm({
                      ...paymentForm,
                      customer: e.target.value,
                      orderId: ''
                    })
                  }
                  className="w-full border border-gray-300 rounded-lg px-3 py-2"
                >
                  {allStatementCustomers.map((name) => (
                    <option key={name} value={name}>
                      {name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block font-semibold text-gray-700 mb-1">
                  Nota / Pedido al que aplica (Opcional)
                </label>
                <select
                  value={paymentForm.orderId}
                  onChange={(e) =>
                    setPaymentForm({ ...paymentForm, orderId: e.target.value })
                  }
                  className="w-full border border-gray-300 rounded-lg px-3 py-2"
                >
                  <option value="">Abono general a la cuenta</option>
                  {sales
                    .filter(
                      (s) =>
                        s.customer.toLowerCase() ===
                          (paymentForm.customer || '').toLowerCase() &&
                        s.status !== 'Cotización' &&
                        s.status !== 'Cancelado'
                    )
                    .map((o) => (
                      <option key={o.id} value={o.id}>
                        {o.id} ({o.date})
                      </option>
                    ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-gray-700 mb-1">
                    Fecha del Depósito *
                  </label>
                  <input
                    type="date"
                    required
                    value={paymentForm.date}
                    onChange={(e) =>
                      setPaymentForm({ ...paymentForm, date: e.target.value })
                    }
                    className="w-full border border-gray-300 rounded-lg px-3 py-2"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-gray-700 mb-1">
                    Monto ($ MXN) *
                  </label>
                  <input
                    type="number"
                    min="0.01"
                    step="0.01"
                    required
                    placeholder="0.00"
                    value={paymentForm.amount}
                    onChange={(e) =>
                      setPaymentForm({ ...paymentForm, amount: e.target.value })
                    }
                    className="w-full border border-gray-300 rounded-lg px-3 py-2 font-bold text-[#017E84]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-gray-700 mb-1">
                    Tipo / Destino (Color)
                  </label>
                  <select
                    value={paymentForm.category}
                    onChange={(e) =>
                      setPaymentForm({
                        ...paymentForm,
                        category: e.target.value,
                        method:
                          e.target.value === 'Efectivo'
                            ? 'Efectivo'
                            : paymentForm.method
                      })
                    }
                    className="w-full border border-gray-300 rounded-lg px-3 py-2 font-semibold"
                  >
                    <option value="Transferencia">Transferencia / Normal</option>
                    <option value="Efectivo">Efectivo (Verde)</option>
                    <option value="Pago a Proveedor">
                      Pago a Proveedor (Amarillo)
                    </option>
                    <option value="Renta">Renta (Azul)</option>
                  </select>
                </div>
                <div>
                  <label className="block font-semibold text-gray-700 mb-1">
                    Referencia / Nota
                  </label>
                  <input
                    type="text"
                    placeholder="Ej. Folio SPEI, banco..."
                    value={paymentForm.reference}
                    onChange={(e) =>
                      setPaymentForm({
                        ...paymentForm,
                        reference: e.target.value
                      })
                    }
                    className="w-full border border-gray-300 rounded-lg px-3 py-2"
                  />
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-3 border-t">
                <button
                  type="button"
                  onClick={() => setShowPaymentModal(false)}
                  className="px-4 py-2 bg-gray-100 rounded-lg font-medium text-gray-700"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-[#2E8540] text-white rounded-lg font-semibold"
                >
                  Guardar Depósito
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

// ============================================================================
// MÓDULO 3: COMPRAS, PROVEEDORES Y GASTOS GENERALES
// ============================================================================
function PurchasesModule({
  purchases,
  setPurchases,
  inventory,
  setInventory,
  suppliers,
  setSuppliers,
  expenses,
  setExpenses,
  notify
}) {
  const [section, setSection] = useState('ordenes');
  const [showExpenseModal, setShowExpenseModal] = useState(false);
  const [expenseForm, setExpenseForm] = useState({
    concept: '',
    category: 'Operativo / Taller',
    amount: '',
    date: new Date().toISOString().slice(0, 10)
  });

  const handleReceivePurchase = (po) => {
    const updatedInv = inventory.map((item) => {
      const line = po.items.find((l) => l.productId === item.id);
      if (line) {
        return { ...item, stock: item.stock + line.qty };
      }
      return item;
    });
    setInventory(updatedInv);
    setPurchases(
      purchases.map((p) => (p.id === po.id ? { ...p, status: 'Recibido' } : p))
    );
    notify(`Orden ${po.id} marcada como Recibida. Stock actualizado.`);
  };

  const handleSaveExpense = (e) => {
    e.preventDefault();
    const amt = Number(expenseForm.amount);
    if (!expenseForm.concept.trim() || !amt || amt <= 0) return;
    const created = {
      id: `GAS-${Date.now().toString().slice(-5)}`,
      concept: expenseForm.concept.trim(),
      category: expenseForm.category,
      amount: amt,
      date: expenseForm.date
    };
    setExpenses([created, ...(expenses || [])]);
    setExpenseForm({
      concept: '',
      category: 'Operativo / Taller',
      amount: '',
      date: new Date().toISOString().slice(0, 10)
    });
    setShowExpenseModal(false);
    notify(`Gasto de ${formatMXN(amt)} registrado.`);
  };

  return (
    <div className="space-y-5">
      <div className="bg-white p-4 rounded-xl border border-gray-200 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold text-gray-900">
            Compras, Proveedores y Gastos — Leyenda Hats
          </h1>
          <p className="text-xs text-gray-500">
            Control de órdenes de compra de insumos y gastos operativos del taller.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="inline-flex bg-gray-100 p-1 rounded-lg border border-gray-200">
            <button
              onClick={() => setSection('ordenes')}
              className={`px-3 py-1.5 rounded-md text-xs font-semibold ${
                section === 'ordenes'
                  ? 'bg-[#714B67] text-white'
                  : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              Órdenes ({purchases.length})
            </button>
            <button
              onClick={() => setSection('gastos')}
              className={`px-3 py-1.5 rounded-md text-xs font-semibold ${
                section === 'gastos'
                  ? 'bg-[#017E84] text-white'
                  : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              Gastos ({(expenses || []).length})
            </button>
          </div>

          <button
            onClick={() => setShowExpenseModal(true)}
            className="bg-[#017E84] hover:bg-[#016368] text-white px-3.5 py-2 rounded-lg text-xs font-bold flex items-center gap-1.5 shadow-sm"
          >
            <Plus className="w-4 h-4" />
            <span>Registrar Gasto</span>
          </button>
        </div>
      </div>

      {section === 'ordenes' && (
        <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="bg-gray-50 border-b border-gray-200 text-xs uppercase text-gray-500 font-bold">
                  <th className="py-3 px-4">Folio</th>
                  <th className="py-3 px-4">Proveedor</th>
                  <th className="py-3 px-4">Fecha</th>
                  <th className="py-3 px-4 text-right">Total</th>
                  <th className="py-3 px-4 text-center">Estado</th>
                  <th className="py-3 px-4 text-right">Acción</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {purchases.map((po) => {
                  const total = po.items.reduce(
                    (s, it) => s + it.qty * it.unitCost,
                    0
                  );
                  return (
                    <tr key={po.id} className="hover:bg-gray-50">
                      <td className="py-3 px-4 font-bold text-[#714B67]">
                        {po.id}
                      </td>
                      <td className="py-3 px-4 font-medium text-gray-900">
                        {po.supplier}
                      </td>
                      <td className="py-3 px-4 text-xs text-gray-500">
                        {po.date}
                      </td>
                      <td className="py-3 px-4 text-right font-bold text-gray-900">
                        {formatMXN(total)}
                      </td>
                      <td className="py-3 px-4 text-center">
                        <span
                          className={`text-xs font-semibold px-2.5 py-1 rounded-full ${
                            po.status === 'Recibido'
                              ? 'bg-emerald-100 text-emerald-700'
                              : 'bg-amber-100 text-amber-800'
                          }`}
                        >
                          {po.status}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-right">
                        {po.status === 'Orden Enviada' ? (
                          <button
                            onClick={() => handleReceivePurchase(po)}
                            className="text-xs font-bold bg-[#017E84] text-white px-3 py-1.5 rounded-lg hover:bg-[#016368]"
                          >
                            Recibir Stock
                          </button>
                        ) : (
                          <span className="text-xs text-gray-400">Completado</span>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {section === 'gastos' && (
        <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="bg-gray-50 border-b border-gray-200 text-xs uppercase text-gray-500 font-bold">
                  <th className="py-3 px-4">Fecha</th>
                  <th className="py-3 px-4">Concepto</th>
                  <th className="py-3 px-4">Categoría</th>
                  <th className="py-3 px-4 text-right">Monto</th>
                  <th className="py-3 px-4 text-center">Borrar</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {(expenses || []).length === 0 ? (
                  <tr>
                    <td colSpan="5" className="py-8 text-center text-gray-400 text-sm">
                      No hay gastos registrados todavía.
                    </td>
                  </tr>
                ) : (
                  (expenses || []).map((ex) => (
                    <tr key={ex.id} className="hover:bg-gray-50">
                      <td className="py-3 px-4 text-xs text-gray-500">{ex.date}</td>
                      <td className="py-3 px-4 font-bold text-gray-900">{ex.concept}</td>
                      <td className="py-3 px-4 text-xs text-gray-600">{ex.category}</td>
                      <td className="py-3 px-4 text-right font-bold text-red-600">
                        {formatMXN(ex.amount)}
                      </td>
                      <td className="py-3 px-4 text-center">
                        <button
                          onClick={() => {
                            setExpenses(expenses.filter((item) => item.id !== ex.id));
                            notify('Gasto eliminado.');
                          }}
                          className="p-1 text-gray-400 hover:text-red-600 rounded"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {showExpenseModal && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-xl max-w-md w-full p-6 shadow-2xl">
            <div className="flex items-center justify-between border-b pb-3 mb-4">
              <h3 className="text-lg font-bold text-gray-900">Registrar Gasto</h3>
              <button
                onClick={() => setShowExpenseModal(false)}
                className="text-gray-400 hover:text-gray-600"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleSaveExpense} className="space-y-3 text-sm">
              <div>
                <label className="block font-semibold text-gray-700 mb-1">
                  Concepto *
                </label>
                <input
                  type="text"
                  required
                  value={expenseForm.concept}
                  onChange={(e) =>
                    setExpenseForm({ ...expenseForm, concept: e.target.value })
                  }
                  className="w-full border border-gray-300 rounded-lg px-3 py-2"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-gray-700 mb-1">
                    Monto ($) *
                  </label>
                  <input
                    type="number"
                    min="0.01"
                    step="0.01"
                    required
                    value={expenseForm.amount}
                    onChange={(e) =>
                      setExpenseForm({ ...expenseForm, amount: e.target.value })
                    }
                    className="w-full border border-gray-300 rounded-lg px-3 py-2"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-gray-700 mb-1">
                    Fecha *
                  </label>
                  <input
                    type="date"
                    required
                    value={expenseForm.date}
                    onChange={(e) =>
                      setExpenseForm({ ...expenseForm, date: e.target.value })
                    }
                    className="w-full border border-gray-300 rounded-lg px-3 py-2"
                  />
                </div>
              </div>
              <div>
                <label className="block font-semibold text-gray-700 mb-1">
                  Categoría
                </label>
                <select
                  value={expenseForm.category}
                  onChange={(e) =>
                    setExpenseForm({ ...expenseForm, category: e.target.value })
                  }
                  className="w-full border border-gray-300 rounded-lg px-3 py-2"
                >
                  <option value="Operativo / Taller">Operativo / Taller</option>
                  <option value="Servicios (Luz/Agua/Gas)">
                    Servicios (Luz/Agua/Gas)
                  </option>
                  <option value="Fletes y Paquetería">Fletes y Paquetería</option>
                  <option value="Otro">Otro</option>
                </select>
              </div>
              <div className="flex justify-end gap-2 pt-3 border-t">
                <button
                  type="button"
                  onClick={() => setShowExpenseModal(false)}
                  className="px-4 py-2 bg-gray-100 rounded-lg font-medium text-gray-700"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-[#017E84] text-white rounded-lg font-semibold"
                >
                  Guardar Gasto
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

// ============================================================================
// MÓDULO 4: PERSONAL, PUESTOS Y DIRECTORIO DE TALLER
// ============================================================================
function EmployeesModule({
  employees,
  setEmployees,
  jobPositions,
  setJobPositions,
  notify
}) {
  const [showModal, setShowModal] = useState(false);
  const [editingEmployee, setEditingEmployee] = useState(null);
  const [form, setForm] = useState({
    name: '',
    role: jobPositions[0]?.title || 'Maestro Hormador',
    department: 'Producción / Taller',
    payType: 'Sueldo Fijo Semanal',
    rate: 2500,
    phone: '',
    status: 'Activo'
  });

  const openNewModal = () => {
    setEditingEmployee(null);
    setForm({
      name: '',
      role: jobPositions[0]?.title || 'Maestro Hormador',
      department: 'Producción / Taller',
      payType: 'Sueldo Fijo Semanal',
      rate: 2500,
      phone: '',
      status: 'Activo'
    });
    setShowModal(true);
  };

  const openEditModal = (emp) => {
    setEditingEmployee(emp);
    setForm({
      name: emp.name || '',
      role: emp.role || jobPositions[0]?.title || 'Maestro Hormador',
      department: emp.department || 'Producción / Taller',
      payType: emp.payType || 'Sueldo Fijo Semanal',
      rate: emp.rate || 0,
      phone: emp.phone || '',
      status: emp.status || 'Activo'
    });
    setShowModal(true);
  };

  const handleSaveEmployee = (e) => {
    e.preventDefault();
    if (!form.name.trim()) return;

    if (editingEmployee) {
      setEmployees(
        employees.map((emp) =>
          emp.id === editingEmployee.id
            ? {
                ...emp,
                name: form.name.trim(),
                role: form.role,
                department: form.department,
                payType: form.payType,
                rate: Number(form.rate),
                phone: form.phone.trim(),
                status: form.status
              }
            : emp
        )
      );
      notify(`Trabajador "${form.name.trim()}" actualizado.`);
    } else {
      const created = {
        ...form,
        id: `EMP-${String(employees.length + 1).padStart(2, '0')}-${Date.now()
          .toString()
          .slice(-2)}`,
        name: form.name.trim(),
        rate: Number(form.rate),
        phone: form.phone.trim(),
        hireDate: new Date().toISOString().slice(0, 10)
      };
      setEmployees([created, ...employees]);
      notify(`Trabajador "${created.name}" registrado.`);
    }

    setShowModal(false);
    setEditingEmployee(null);
  };

  const toggleStatus = (empId) => {
    setEmployees(
      employees.map((e) =>
        e.id === empId
          ? { ...e, status: e.status === 'Activo' ? 'Inactivo' : 'Activo' }
          : e
      )
    );
  };

  return (
    <div className="space-y-5">
      <div className="bg-white p-4 rounded-xl border border-gray-200 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold text-gray-900">
            Personal y Puestos de Taller — Leyenda Hats
          </h1>
          <p className="text-xs text-gray-500">
            Directorio de trabajadores, puestos, tipo de pago y tarifas base.
          </p>
        </div>

        <button
          onClick={openNewModal}
          className="bg-[#2C7A7B] hover:bg-[#236162] text-white px-4 py-2 rounded-lg text-sm font-semibold flex items-center justify-center gap-2 shadow-sm"
        >
          <Plus className="w-4 h-4" />
          <span>Nuevo Trabajador</span>
        </button>
      </div>

      <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-sm">
            <thead>
              <tr className="bg-gray-50 border-b border-gray-200 text-xs uppercase text-gray-500 font-bold">
                <th className="py-3 px-4">Nombre</th>
                <th className="py-3 px-4">Puesto / Departamento</th>
                <th className="py-3 px-4">Tipo de Pago</th>
                <th className="py-3 px-4 text-right">Tarifa Base</th>
                <th className="py-3 px-4 text-center">Estado</th>
                <th className="py-3 px-4 text-right">Acciones</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {employees.map((emp) => (
                <tr key={emp.id} className="hover:bg-gray-50">
                  <td className="py-3 px-4 font-bold text-gray-900">
                    {emp.name}
                    <span className="block text-[11px] font-normal text-gray-400">
                      Tel: {emp.phone || '—'}
                    </span>
                  </td>
                  <td className="py-3 px-4">
                    <span className="font-semibold text-gray-800 block">
                      {emp.role}
                    </span>
                    <span className="text-xs text-gray-500">{emp.department}</span>
                  </td>
                  <td className="py-3 px-4 text-xs text-gray-600">{emp.payType}</td>
                  <td className="py-3 px-4 text-right font-bold text-gray-900">
                    {formatMXN(emp.rate)}
                    <span className="text-[11px] font-normal text-gray-400 ml-1">
                      {emp.payType === 'Destajo / Pieza' ? '/pza' : '/sem'}
                    </span>
                  </td>
                  <td className="py-3 px-4 text-center">
                    <button
                      onClick={() => toggleStatus(emp.id)}
                      className={`text-xs font-bold px-2.5 py-1 rounded-full ${
                        emp.status === 'Activo'
                          ? 'bg-emerald-100 text-emerald-700'
                          : 'bg-gray-100 text-gray-500'
                      }`}
                    >
                      {emp.status}
                    </button>
                  </td>
                  <td className="py-3 px-4 text-right">
                    <button
                      type="button"
                      onClick={() => openEditModal(emp)}
                      title="Editar trabajador"
                      className="p-1.5 text-gray-500 hover:text-[#2C7A7B] rounded hover:bg-gray-100 inline-flex items-center gap-1 text-xs font-semibold"
                    >
                      <Edit3 className="w-4 h-4" />
                      <span className="hidden sm:inline">Editar</span>
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {showModal && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-xl max-w-md w-full p-6 shadow-2xl">
            <div className="flex items-center justify-between border-b pb-3 mb-4">
              <h3 className="text-lg font-bold text-gray-900">
                {editingEmployee ? 'Editar Trabajador' : 'Registrar Trabajador'}
              </h3>
              <button
                onClick={() => {
                  setShowModal(false);
                  setEditingEmployee(null);
                }}
                className="text-gray-400 hover:text-gray-600"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleSaveEmployee} className="space-y-3 text-sm">
              <div>
                <label className="block font-semibold text-gray-700 mb-1">
                  Nombre Completo *
                </label>
                <input
                  type="text"
                  required
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2"
                />
              </div>
              <div>
                <label className="block font-semibold text-gray-700 mb-1">
                  Puesto
                </label>
                <select
                  value={form.role}
                  onChange={(e) => setForm({ ...form, role: e.target.value })}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2"
                >
                  {jobPositions.map((pos) => (
                    <option key={pos.id} value={pos.title}>
                      {pos.title}
                    </option>
                  ))}
                </select>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-gray-700 mb-1">
                    Tipo de Pago
                  </label>
                  <select
                    value={form.payType}
                    onChange={(e) => setForm({ ...form, payType: e.target.value })}
                    className="w-full border border-gray-300 rounded-lg px-3 py-2"
                  >
                    <option value="Sueldo Fijo Semanal">
                      Sueldo Fijo Semanal
                    </option>
                    <option value="Destajo / Pieza">Destajo / Pieza</option>
                  </select>
                </div>
                <div>
                  <label className="block font-semibold text-gray-700 mb-1">
                    Tarifa ($)
                  </label>
                  <input
                    type="number"
                    min="0"
                    step="0.01"
                    value={form.rate}
                    onChange={(e) =>
                      setForm({ ...form, rate: Number(e.target.value) })
                    }
                    className="w-full border border-gray-300 rounded-lg px-3 py-2"
                  />
                </div>
              </div>
              <div>
                <label className="block font-semibold text-gray-700 mb-1">
                  Teléfono
                </label>
                <input
                  type="text"
                  value={form.phone}
                  onChange={(e) => setForm({ ...form, phone: e.target.value })}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2"
                />
              </div>
              <div className="flex justify-end gap-2 pt-3 border-t">
                <button
                  type="button"
                  onClick={() => {
                    setShowModal(false);
                    setEditingEmployee(null);
                  }}
                  className="px-4 py-2 bg-gray-100 rounded-lg font-medium text-gray-700"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-[#2C7A7B] text-white rounded-lg font-semibold"
                >
                  {editingEmployee ? 'Guardar Cambios' : 'Guardar'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

// ============================================================================
// MÓDULO 5: PASE DE LISTA Y ASISTENCIA DIARIA
// ============================================================================
function AttendanceModule({ attendance, setAttendance, employees, notify }) {
  const getTodayISO = () => {
    const now = new Date();
    const offset = now.getTimezoneOffset() * 60000;
    return new Date(now.getTime() - offset).toISOString().slice(0, 10);
  };

  const [selectedDate, setSelectedDate] = useState(getTodayISO);
  const activeEmployees = employees.filter((e) => e.status === 'Activo');

  const shiftDate = (days) => {
    const d = new Date(`${selectedDate}T12:00:00`);
    d.setDate(d.getDate() + days);
    const offset = d.getTimezoneOffset() * 60000;
    setSelectedDate(new Date(d.getTime() - offset).toISOString().slice(0, 10));
  };

  const getStatusFor = (empId) => {
    const found = attendance.find(
      (a) => a.employeeId === empId && a.date === selectedDate
    );
    return found ? found.status : 'Sin registrar';
  };

  const setEmployeeAttendance = (empId, status) => {
    const existingIdx = attendance.findIndex(
      (a) => a.employeeId === empId && a.date === selectedDate
    );
    if (existingIdx >= 0) {
      const updated = [...attendance];
      updated[existingIdx] = { ...updated[existingIdx], status };
      setAttendance(updated);
    } else {
      setAttendance([
        ...attendance,
        {
          id: `ATT-${Date.now()}-${empId}`,
          employeeId: empId,
          date: selectedDate,
          status
        }
      ]);
    }
  };

  const markAllPresent = () => {
    const filtered = attendance.filter((a) => a.date !== selectedDate);
    const created = activeEmployees.map((emp) => ({
      id: `ATT-${Date.now()}-${emp.id}`,
      employeeId: emp.id,
      date: selectedDate,
      status: 'Presente'
    }));
    setAttendance([...filtered, ...created]);
    notify(`Asistencia completa registrada para el ${selectedDate}.`);
  };

  return (
    <div className="space-y-5">
      <div className="bg-white p-4 rounded-xl border border-gray-200 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold text-gray-900">
            Pase de Lista y Asistencia — Leyenda Hats
          </h1>
          <p className="text-xs text-gray-500">
            Registra asistencias, retardos y faltas diarias vinculadas a la nómina semanal.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={() => shiftDate(-1)}
            className="px-2.5 py-1.5 bg-gray-100 hover:bg-gray-200 rounded-lg text-xs font-bold"
          >
            ◀ Ant.
          </button>
          <input
            type="date"
            value={selectedDate}
            onChange={(e) => setSelectedDate(e.target.value)}
            className="border border-gray-300 rounded-lg px-3 py-1.5 text-xs sm:text-sm font-bold"
          />
          <button
            onClick={() => shiftDate(1)}
            className="px-2.5 py-1.5 bg-gray-100 hover:bg-gray-200 rounded-lg text-xs font-bold"
          >
            Sig. ▶
          </button>
          <button
            onClick={() => setSelectedDate(getTodayISO())}
            className="px-2.5 py-1.5 bg-blue-50 text-blue-700 hover:bg-blue-100 rounded-lg text-xs font-bold"
          >
            Hoy
          </button>
          <button
            onClick={markAllPresent}
            className="bg-[#2563EB] hover:bg-[#1d4ed8] text-white px-3.5 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1.5 shadow-sm"
          >
            <CheckCircle2 className="w-4 h-4" />
            <span>Todos Presentes</span>
          </button>
        </div>
      </div>

      <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-sm">
            <thead>
              <tr className="bg-gray-50 border-b border-gray-200 text-xs uppercase text-gray-500 font-bold">
                <th className="py-3 px-4">Trabajador</th>
                <th className="py-3 px-4">Puesto</th>
                <th className="py-3 px-4 text-center">Estado ({selectedDate})</th>
                <th className="py-3 px-4 text-right">Marcar Asistencia</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {activeEmployees.map((emp) => {
                const st = getStatusFor(emp.id);
                return (
                  <tr key={emp.id} className="hover:bg-gray-50">
                    <td className="py-3 px-4 font-bold text-gray-900">
                      {emp.name}
                    </td>
                    <td className="py-3 px-4 text-xs text-gray-500">
                      {emp.role}
                    </td>
                    <td className="py-3 px-4 text-center">
                      <span
                        className={`text-xs font-bold px-2.5 py-1 rounded-full ${
                          st === 'Presente'
                            ? 'bg-emerald-100 text-emerald-700'
                            : st === 'Retardo'
                            ? 'bg-amber-100 text-amber-800'
                            : st === 'Falta'
                            ? 'bg-red-100 text-red-700'
                            : 'bg-gray-100 text-gray-500'
                        }`}
                      >
                        {st}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-right">
                      <div className="inline-flex gap-1.5">
                        {['Presente', 'Retardo', 'Falta'].map((option) => (
                          <button
                            key={option}
                            onClick={() =>
                              setEmployeeAttendance(emp.id, option)
                            }
                            className={`px-2.5 py-1 rounded text-xs font-bold border transition-colors ${
                              st === option
                                ? option === 'Presente'
                                  ? 'bg-emerald-600 text-white border-emerald-600'
                                  : option === 'Retardo'
                                  ? 'bg-amber-500 text-white border-amber-500'
                                  : 'bg-red-600 text-white border-red-600'
                                : 'bg-white text-gray-700 border-gray-300 hover:bg-gray-100'
                            }`}
                          >
                            {option}
                          </button>
                        ))}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

// ============================================================================
// MÓDULO 6: NÓMINA SEMANAL (FRACCIONES POR DESTAJO + ETIQUETA TÉRMICA) Y AGUINALDO
// ============================================================================
function PayrollModule({
  payrolls,
  setPayrolls,
  employees,
  attendance,
  processes,
  setProcesses,
  loans,
  setLoans,
  notify
}) {
  const [payrollTab, setPayrollTab] = useState('semanal');
  const [historySearch, setHistorySearch] = useState('');
  const [selectedPayrollId, setSelectedPayrollId] = useState(
    payrolls[payrolls.length - 1]?.id || ''
  );
  const [receiptModal, setReceiptModal] = useState(null);
  const [labelSize, setLabelSize] = useState('100x50');

  const [showNewWeekModal, setShowNewWeekModal] = useState(false);
  const [weekStartInput, setWeekStartInput] = useState('');
  const [weekEndInput, setWeekEndInput] = useState('');
  const [weekLabelInput, setWeekLabelInput] = useState('');
  const [deletePayrollTarget, setDeletePayrollTarget] = useState(null);

  const [showProcessCatalogModal, setShowProcessCatalogModal] = useState(false);
  const [newProcName, setNewProcName] = useState('');
  const [newProcRate, setNewProcRate] = useState(15);

  const [pieceworkModalEmpId, setPieceworkModalEmpId] = useState(null);

  const [aguinaldoYear, setAguinaldoYear] = useState(new Date().getFullYear());
  const [aguinaldoOverrides, setAguinaldoOverrides] = useState({});
  const [aguinaldoReceiptModal, setAguinaldoReceiptModal] = useState(null);

  const currentPayroll =
    payrolls.find((p) => p.id === selectedPayrollId) ||
    payrolls[payrolls.length - 1];

  const toLocalISO = (dateObj) => {
    const offset = dateObj.getTimezoneOffset() * 60000;
    return new Date(dateObj.getTime() - offset).toISOString().slice(0, 10);
  };

  const buildPeriodLabel = (startISO, endISO) => {
    if (!startISO || !endISO) return 'Semana Nueva';
    const s = new Date(`${startISO}T12:00:00`);
    const e = new Date(`${endISO}T12:00:00`);
    const fmt = (d) =>
      d.toLocaleDateString('es-MX', { day: '2-digit', month: 'short' });
    return `Semana (${fmt(s)} al ${fmt(e)} ${e.getFullYear()})`;
  };

  const openNewWeekModal = () => {
    const today = new Date();
    const day = today.getDay();
    const diffToMonday = day === 0 ? -6 : 1 - day;
    const monday = new Date(today);
    monday.setDate(today.getDate() + diffToMonday);
    const saturday = new Date(monday);
    saturday.setDate(monday.getDate() + 5);

    const startISO = toLocalISO(monday);
    const endISO = toLocalISO(saturday);
    setWeekStartInput(startISO);
    setWeekEndInput(endISO);
    setWeekLabelInput(buildPeriodLabel(startISO, endISO));
    setShowNewWeekModal(true);
  };

  const handleWeekDatesChange = (startISO, endISO) => {
    setWeekStartInput(startISO);
    setWeekEndInput(endISO);
    setWeekLabelInput(buildPeriodLabel(startISO, endISO));
  };

  const handleCreateNewWeek = (e) => {
    e.preventDefault();
    const activeEmps = employees.filter((emp) => emp.status === 'Activo');
    const entries = activeEmps.map((emp) => {
      const empAtt = attendance.filter(
        (a) =>
          a.employeeId === emp.id &&
          a.date >= weekStartInput &&
          a.date <= weekEndInput
      );
      const faltas = empAtt.filter((a) => a.status === 'Falta').length;
      const attended = empAtt.filter(
        (a) => a.status === 'Presente' || a.status === 'Retardo'
      ).length;

      const empActiveLoans = (loans || []).filter(
        (l) => l.employeeId === emp.id && l.status === 'Activo'
      );
      const loanDeduction = empActiveLoans.reduce((sum, l) => {
        const remaining = Math.max(0, l.totalAmount - l.paidAmount);
        if (l.fullOnSaturday !== false) return sum + remaining;
        return sum + Math.min(remaining, l.weeklyDeduction || remaining);
      }, 0);

      const absenceDeduction =
        emp.payType === 'Sueldo Fijo Semanal'
          ? Math.round(faltas * (emp.rate / 6))
          : 0;

      return {
        employeeId: emp.id,
        unitsWorked:
          emp.payType === 'Destajo / Pieza'
            ? 0
            : attended > 0
            ? Math.min(6, attended)
            : 6,
        processCounts: {},
        bonus: 0,
        absenceDeduction,
        loanDeduction,
        deductions: absenceDeduction + loanDeduction
      };
    });

    const newWeek = {
      id: `PAY-${Date.now().toString().slice(-6)}`,
      period: weekLabelInput.trim() || buildPeriodLabel(weekStartInput, weekEndInput),
      startDate: weekStartInput,
      endDate: weekEndInput,
      status: 'Borrador',
      entries
    };

    setPayrolls([...payrolls, newWeek]);
    setSelectedPayrollId(newWeek.id);
    setShowNewWeekModal(false);
    notify(`Periodo "${newWeek.period}" creado.`);
  };

  const handleConfirmDeletePayroll = () => {
    if (!deletePayrollTarget) return;
    const remaining = payrolls.filter((p) => p.id !== deletePayrollTarget.id);
    setPayrolls(remaining);
    setSelectedPayrollId(remaining[remaining.length - 1]?.id || '');
    setDeletePayrollTarget(null);
    notify('Periodo semanal eliminado.');
  };

  const updateEntry = (employeeId, field, value) => {
    if (!currentPayroll || currentPayroll.status !== 'Borrador') return;
    setPayrolls(
      payrolls.map((p) => {
        if (p.id !== currentPayroll.id) return p;
        return {
          ...p,
          entries: p.entries.map((ent) =>
            ent.employeeId === employeeId
              ? { ...ent, [field]: Number(value) }
              : ent
          )
        };
      })
    );
  };

  const handleAddProcess = (e) => {
    e.preventDefault();
    const cleanName = newProcName.trim();
    const rateNum = Number(newProcRate);
    if (!cleanName || rateNum <= 0) return;
    const created = {
      id: `PROC-${String((processes || []).length + 1).padStart(2, '0')}-${String(
        Date.now()
      ).slice(-2)}`,
      name: cleanName,
      rate: rateNum
    };
    setProcesses([...(processes || []), created]);
    setNewProcName('');
    setNewProcRate(15);
    notify(
      `Proceso "${cleanName}" (${formatMXN(rateNum)}/pza) agregado y disponible para todos los trabajadores.`
    );
  };

  const handleUpdateProcessRate = (procId, newRate) => {
    setProcesses(
      (processes || []).map((pr) =>
        pr.id === procId ? { ...pr, rate: Number(newRate) || 0 } : pr
      )
    );
  };

  const handleDeleteProcess = (procId) => {
    setProcesses((processes || []).filter((pr) => pr.id !== procId));
    notify('Proceso eliminado del catálogo.');
  };

  const updateEmployeeProcessCount = (employeeId, procId, qty) => {
    if (!currentPayroll || currentPayroll.status !== 'Borrador') return;
    const numericQty = Math.max(0, Number(qty) || 0);

    setPayrolls(
      payrolls.map((p) => {
        if (p.id !== currentPayroll.id) return p;
        return {
          ...p,
          entries: p.entries.map((ent) => {
            if (ent.employeeId !== employeeId) return ent;
            const nextCounts = {
              ...(ent.processCounts || {}),
              [procId]: numericQty
            };
            const totalPieces = Object.values(nextCounts).reduce(
              (acc, v) => acc + (Number(v) || 0),
              0
            );
            const emp = employees.find((e) => e.id === employeeId);
            return {
              ...ent,
              processCounts: nextCounts,
              unitsWorked:
                emp?.payType === 'Destajo / Pieza'
                  ? totalPieces
                  : ent.unitsWorked
            };
          })
        };
      })
    );
  };

  const handleSyncAttendanceToPayroll = () => {
    if (!currentPayroll || currentPayroll.status !== 'Borrador') return;

    setPayrolls(
      payrolls.map((p) => {
        if (p.id !== currentPayroll.id) return p;
        return {
          ...p,
          entries: p.entries.map((ent) => {
            const emp = employees.find((e) => e.id === ent.employeeId);
            if (!emp) return ent;
            const empAtt = attendance.filter((a) => {
              if (a.employeeId !== emp.id) return false;
              if (p.startDate && p.endDate) {
                return a.date >= p.startDate && a.date <= p.endDate;
              }
              return true;
            });
            const faltasCount = empAtt.filter((a) => a.status === 'Falta').length;
            const attendedDays = Math.min(
              6,
              Math.max(
                0,
                empAtt.filter(
                  (a) => a.status === 'Presente' || a.status === 'Retardo'
                ).length
              )
            );

            const empActiveLoans = (loans || []).filter(
              (l) => l.employeeId === emp.id && l.status === 'Activo'
            );
            const loanDeduction = empActiveLoans.reduce((sum, l) => {
              const remaining = Math.max(0, l.totalAmount - l.paidAmount);
              if (l.fullOnSaturday !== false) return sum + remaining;
              return sum + Math.min(remaining, l.weeklyDeduction || remaining);
            }, 0);

            if (emp.payType === 'Sueldo Fijo Semanal') {
              const dailyRate = emp.rate / 6;
              const absenceDed = Math.round(faltasCount * dailyRate);
              return {
                ...ent,
                unitsWorked: attendedDays > 0 ? attendedDays : ent.unitsWorked,
                absenceDeduction: absenceDed,
                loanDeduction,
                deductions: absenceDed + loanDeduction
              };
            }
            return {
              ...ent,
              absenceDeduction: 0,
              loanDeduction,
              deductions: loanDeduction
            };
          })
        };
      })
    );
    notify('Asistencias, faltas y descuentos de préstamos actualizados.');
  };

  const computedRows = useMemo(() => {
    if (!currentPayroll) return [];
    return currentPayroll.entries
      .map((entry) => {
        const emp = employees.find((e) => e.id === entry.employeeId);
        if (!emp) return null;

        const counts = entry.processCounts || {};
        const processBreakdown = (processes || [])
          .map((pr) => {
            const qty = Number(counts[pr.id]) || 0;
            return {
              ...pr,
              qty,
              subtotal: qty * pr.rate
            };
          })
          .filter((item) => item.qty > 0);

        const pieceworkTotal = processBreakdown.reduce(
          (sum, item) => sum + item.subtotal,
          0
        );
        const totalPiecesCount = processBreakdown.reduce(
          (sum, item) => sum + item.qty,
          0
        );

        const baseAmount =
          emp.payType === 'Destajo / Pieza'
            ? processBreakdown.length > 0
              ? pieceworkTotal
              : emp.rate * (entry.unitsWorked || 0)
            : (emp.rate / 6) * (entry.unitsWorked || 0) + pieceworkTotal;

        const netPay =
          baseAmount + (entry.bonus || 0) - (entry.deductions || 0);

        const empAtt = attendance.filter((a) => {
          if (a.employeeId !== emp.id) return false;
          if (currentPayroll.startDate && currentPayroll.endDate) {
            return (
              a.date >= currentPayroll.startDate &&
              a.date <= currentPayroll.endDate
            );
          }
          return true;
        });
        const attPresent = empAtt.filter(
          (a) => a.status === 'Presente' || a.status === 'Retardo'
        ).length;
        const attFaltas = empAtt.filter((a) => a.status === 'Falta').length;

        return {
          ...entry,
          emp,
          processBreakdown,
          pieceworkTotal,
          totalPiecesCount,
          baseAmount,
          netPay,
          attPresent,
          attFaltas
        };
      })
      .filter(Boolean);
  }, [currentPayroll, employees, attendance, processes]);

  const totalWeeklyNet = computedRows.reduce((s, r) => s + r.netPay, 0);

  const paidPayrollsHistory = useMemo(() => {
    return payrolls
      .filter((p) => p.status === 'Pagada')
      .map((p) => {
        const rows = p.entries
          .map((entry) => {
            const emp = employees.find((e) => e.id === entry.employeeId);
            if (!emp) return null;
            const counts = entry.processCounts || {};
            const processBreakdown = (processes || [])
              .map((pr) => {
                const qty = Number(counts[pr.id]) || 0;
                return { ...pr, qty, subtotal: qty * pr.rate };
              })
              .filter((item) => item.qty > 0);
            const pieceworkTotal = processBreakdown.reduce(
              (sum, item) => sum + item.subtotal,
              0
            );
            const totalPiecesCount = processBreakdown.reduce(
              (sum, item) => sum + item.qty,
              0
            );
            const baseAmount =
              emp.payType === 'Destajo / Pieza'
                ? processBreakdown.length > 0
                  ? pieceworkTotal
                  : emp.rate * (entry.unitsWorked || 0)
                : (emp.rate / 6) * (entry.unitsWorked || 0) + pieceworkTotal;
            const netPay =
              baseAmount + (entry.bonus || 0) - (entry.deductions || 0);
            return {
              ...entry,
              emp,
              processBreakdown,
              totalPiecesCount,
              baseAmount,
              netPay
            };
          })
          .filter(Boolean);
        const totalPaid = rows.reduce((sum, r) => sum + r.netPay, 0);
        return { ...p, rows, totalPaid };
      })
      .reverse();
  }, [payrolls, employees, processes]);

  const totalHistoricalPaid = paidPayrollsHistory.reduce(
    (sum, p) => sum + p.totalPaid,
    0
  );

  const approvePayroll = () => {
    if (!currentPayroll) return;

    if (loans && setLoans) {
      const updatedLoans = loans.map((loan) => {
        if (loan.status !== 'Activo') return loan;
        const entry = currentPayroll.entries.find(
          (e) => e.employeeId === loan.employeeId
        );
        if (!entry || entry.deductions <= 0) return loan;

        const remaining = Math.max(0, loan.totalAmount - loan.paidAmount);
        const targetDiscount =
          loan.fullOnSaturday !== false
            ? remaining
            : Math.min(remaining, loan.weeklyDeduction || remaining);
        const applied = Math.min(
          remaining,
          entry.loanDeduction !== undefined
            ? Math.min(entry.loanDeduction, entry.deductions)
            : Math.min(targetDiscount, entry.deductions)
        );
        if (applied <= 0) return loan;

        const nextPaid = loan.paidAmount + applied;
        const isLiquidated = nextPaid >= loan.totalAmount;
        return {
          ...loan,
          paidAmount: nextPaid,
          status: isLiquidated ? 'Liquidado' : 'Activo',
          history: [
            ...(loan.history || []),
            {
              date: new Date().toISOString().slice(0, 10),
              amount: applied,
              note: `Descuento vía ${currentPayroll.period}`
            }
          ]
        };
      });
      setLoans(updatedLoans);
    }

    setPayrolls(
      payrolls.map((p) =>
        p.id === currentPayroll.id ? { ...p, status: 'Pagada' } : p
      )
    );
    notify(
      `Nómina ${currentPayroll.period} aprobada y abonos de préstamos descontados.`
    );
  };

  const aguinaldoRows = useMemo(() => {
    const yearStart = new Date(`${aguinaldoYear}-01-01T00:00:00`);
    const yearEnd = new Date(`${aguinaldoYear}-12-31T23:59:59`);

    return employees
      .filter((e) => e.status === 'Activo')
      .map((emp) => {
        const override = aguinaldoOverrides[emp.id] || {};
        const dailySalary =
          override.dailySalary !== undefined
            ? Number(override.dailySalary)
            : emp.payType === 'Sueldo Fijo Semanal'
            ? emp.rate / 7
            : (emp.rate * 45) / 7;

        const hire = new Date(
          `${emp.hireDate || `${aguinaldoYear}-01-01`}T00:00:00`
        );
        let autoDaysWorked = 365;
        if (hire > yearEnd) {
          autoDaysWorked = 0;
        } else if (hire > yearStart) {
          const diffMs = yearEnd - hire;
          autoDaysWorked = Math.min(
            365,
            Math.max(1, Math.floor(diffMs / (1000 * 60 * 60 * 24)) + 1)
          );
        }

        const daysWorked =
          override.daysWorked !== undefined
            ? Number(override.daysWorked)
            : autoDaysWorked;

        const legalDays =
          override.legalDays !== undefined ? Number(override.legalDays) : 15;

        const proportionalDays = (daysWorked / 365) * legalDays;
        const aguinaldoAmount = dailySalary * proportionalDays;

        return {
          emp,
          dailySalary,
          daysWorked,
          legalDays,
          proportionalDays,
          aguinaldoAmount
        };
      });
  }, [employees, aguinaldoYear, aguinaldoOverrides]);

  const totalAguinaldoPayout = aguinaldoRows.reduce(
    (sum, r) => sum + r.aguinaldoAmount,
    0
  );

  const updateAguinaldoField = (empId, field, value) => {
    setAguinaldoOverrides((prev) => ({
      ...prev,
      [empId]: {
        ...(prev[empId] || {}),
        [field]: Number(value)
      }
    }));
  };

  return (
    <div className="space-y-5">
      <div className="bg-white p-4 rounded-xl border border-gray-200 shadow-sm flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold text-gray-900">
            Nómina Semanal y Aguinaldo — Leyenda Hats
          </h1>
          <p className="text-xs text-gray-500">
            Pago semanal con etiqueta térmica para sobre de raya y cálculo proporcional de aguinaldo (LFT).
          </p>
        </div>

        <div className="inline-flex bg-gray-100 p-1 rounded-lg border border-gray-200 self-start lg:self-auto">
          <button
            onClick={() => setPayrollTab('semanal')}
            className={`px-3.5 py-1.5 rounded-md text-xs sm:text-sm font-semibold transition-all ${
              payrollTab === 'semanal'
                ? 'bg-[#2E8540] text-white shadow-sm'
                : 'text-gray-600 hover:text-gray-900'
            }`}
          >
            Nómina Semanal
          </button>
          <button
            onClick={() => setPayrollTab('historial')}
            className={`px-3.5 py-1.5 rounded-md text-xs sm:text-sm font-semibold transition-all flex items-center gap-1.5 ${
              payrollTab === 'historial'
                ? 'bg-[#017E84] text-white shadow-sm'
                : 'text-gray-600 hover:text-gray-900'
            }`}
          >
            <Clock className="w-4 h-4" />
            <span>Historial Pagadas ({paidPayrollsHistory.length})</span>
          </button>
          <button
            onClick={() => setPayrollTab('aguinaldo')}
            className={`px-3.5 py-1.5 rounded-md text-xs sm:text-sm font-semibold transition-all flex items-center gap-1.5 ${
              payrollTab === 'aguinaldo'
                ? 'bg-[#714B67] text-white shadow-sm'
                : 'text-gray-600 hover:text-gray-900'
            }`}
          >
            <Award className="w-4 h-4" />
            <span>Cálculo de Aguinaldo (LFT)</span>
          </button>
        </div>
      </div>

      {payrollTab === 'semanal' && (
        <>
          <div className="bg-white p-4 rounded-xl border border-gray-200 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="text-xs font-semibold text-gray-600">
              Selecciona el periodo semanal o administra las fracciones/procesos de destajo:
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <button
                onClick={() => setShowProcessCatalogModal(true)}
                className="bg-[#714B67] hover:bg-[#5c3c53] text-white px-3.5 py-2 rounded-lg text-xs sm:text-sm font-semibold flex items-center gap-1.5 shadow-sm"
              >
                <Layers className="w-4 h-4" />
                <span>Fracciones / Procesos ({(processes || []).length})</span>
              </button>

              {payrolls.length > 0 && (
                <select
                  value={currentPayroll?.id || ''}
                  onChange={(e) => setSelectedPayrollId(e.target.value)}
                  className="border border-gray-300 rounded-lg px-3 py-2 text-xs sm:text-sm font-semibold text-gray-800 bg-gray-50 max-w-full"
                >
                  {payrolls.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.period} ({p.status})
                    </option>
                  ))}
                </select>
              )}

              <button
                onClick={openNewWeekModal}
                className="bg-[#017E84] hover:bg-[#016368] text-white px-3.5 py-2 rounded-lg text-xs sm:text-sm font-semibold flex items-center gap-1.5"
              >
                <Plus className="w-4 h-4" />
                <span>Nueva Semana</span>
              </button>

              {currentPayroll && (
                <button
                  onClick={() => setDeletePayrollTarget(currentPayroll)}
                  title="Eliminar este periodo semanal"
                  className="p-2 rounded-lg bg-red-50 text-red-600 hover:bg-red-600 hover:text-white transition-colors"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              )}
            </div>
          </div>

          {!currentPayroll && (
            <div className="bg-white p-8 rounded-xl border border-gray-200 text-center space-y-3">
              <p className="text-sm text-gray-600">
                No hay semanas registradas todavía. Crea tu primera semana con fechas reales.
              </p>
              <button
                onClick={openNewWeekModal}
                className="bg-[#017E84] text-white px-4 py-2 rounded-lg text-sm font-semibold inline-flex items-center gap-1.5"
              >
                <Plus className="w-4 h-4" />
                <span>Crear Primera Semana</span>
              </button>
            </div>
          )}

          {currentPayroll && (
            <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
              <div className="p-4 border-b border-gray-200 flex flex-wrap items-center justify-between gap-3 bg-gray-50/70">
                <div className="flex flex-wrap items-center gap-3">
                  <span className="font-bold text-gray-900">
                    {currentPayroll.period}
                  </span>
                  <span
                    className={`text-xs font-bold px-2.5 py-1 rounded-full ${
                      currentPayroll.status === 'Pagada'
                        ? 'bg-emerald-100 text-emerald-700'
                        : 'bg-amber-100 text-amber-800'
                    }`}
                  >
                    {currentPayroll.status}
                  </span>

                  {currentPayroll.status === 'Borrador' && (
                    <button
                      onClick={handleSyncAttendanceToPayroll}
                      className="text-xs font-bold text-[#714B67] bg-purple-100 hover:bg-purple-200 px-3 py-1.5 rounded-lg flex items-center gap-1 transition-colors"
                    >
                      <ClipboardCheck className="w-3.5 h-3.5" />
                      <span>Sincronizar Asistencias y Préstamos</span>
                    </button>
                  )}
                </div>

                <div className="flex items-center gap-4">
                  <div className="text-right">
                    <span className="text-xs text-gray-500 block">
                      Total a Dispersar:
                    </span>
                    <span className="text-lg font-extrabold text-[#2E8540]">
                      {formatMXN(totalWeeklyNet)}
                    </span>
                  </div>

                  {currentPayroll.status === 'Borrador' && (
                    <button
                      onClick={approvePayroll}
                      className="bg-[#2E8540] hover:bg-[#236932] text-white px-4 py-2 rounded-lg text-xs sm:text-sm font-bold flex items-center gap-1.5 shadow"
                    >
                      <CheckCircle2 className="w-4 h-4" />
                      <span>Aprobar y Pagar</span>
                    </button>
                  )}
                </div>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-sm">
                  <thead>
                    <tr className="bg-gray-50 border-b border-gray-200 text-xs uppercase text-gray-500 font-bold">
                      <th className="py-3 px-4">Empleado / Puesto</th>
                      <th className="py-3 px-4 text-center">Asist. / Faltas</th>
                      <th className="py-3 px-4 text-center">
                        Días / Fracciones Destajo
                      </th>
                      <th className="py-3 px-4 text-right">Percepción Base</th>
                      <th className="py-3 px-4 text-right">Bono (+)</th>
                      <th className="py-3 px-4 text-right">Deducción (-)</th>
                      <th className="py-3 px-4 text-right">Neto a Pagar</th>
                      <th className="py-3 px-4 text-center">Etiqueta</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100">
                    {computedRows.map((row) => {
                      const editable = currentPayroll.status === 'Borrador';
                      return (
                        <tr key={row.employeeId} className="hover:bg-gray-50">
                          <td className="py-3 px-4">
                            <p className="font-bold text-gray-900">
                              {row.emp.name}
                            </p>
                            <p className="text-xs text-gray-500">
                              {row.emp.role} • {formatMXN(row.emp.rate)}
                              {row.emp.payType === 'Destajo / Pieza'
                                ? '/pza'
                                : '/sem'}
                            </p>
                          </td>
                          <td className="py-3 px-4 text-center text-xs">
                            <span className="font-bold text-emerald-700">
                              {row.attPresent}P
                            </span>{' '}
                            /{' '}
                            <span className="font-bold text-red-600">
                              {row.attFaltas}F
                            </span>
                          </td>
                          <td className="py-3 px-4 text-center">
                            {row.emp.payType === 'Destajo / Pieza' ? (
                              <div className="flex flex-col items-center gap-1">
                                <button
                                  type="button"
                                  onClick={() =>
                                    setPieceworkModalEmpId(row.employeeId)
                                  }
                                  className="px-2.5 py-1 bg-purple-100 hover:bg-purple-200 text-[#714B67] rounded-lg text-xs font-bold"
                                >
                                  {editable
                                    ? 'Capturar Fracciones'
                                    : 'Ver Fracciones'}
                                </button>
                                <span className="text-[11px] text-gray-500">
                                  {row.totalPiecesCount || row.unitsWorked || 0}{' '}
                                  pzas
                                </span>
                              </div>
                            ) : (
                              <div className="flex flex-col items-center gap-1">
                                <div className="inline-flex items-center gap-1">
                                  <input
                                    type="number"
                                    min="0"
                                    max="7"
                                    disabled={!editable}
                                    value={row.unitsWorked}
                                    onChange={(e) =>
                                      updateEntry(
                                        row.employeeId,
                                        'unitsWorked',
                                        e.target.value
                                      )
                                    }
                                    className="w-14 border border-gray-300 rounded px-1.5 py-1 text-center text-xs font-bold disabled:bg-gray-100"
                                  />
                                  <span className="text-[11px] text-gray-500">
                                    días
                                  </span>
                                </div>
                                <button
                                  type="button"
                                  onClick={() =>
                                    setPieceworkModalEmpId(row.employeeId)
                                  }
                                  className="text-[11px] font-bold text-[#714B67] hover:underline"
                                >
                                  {row.totalPiecesCount > 0
                                    ? `+${row.totalPiecesCount} pzas extra`
                                    : '+ Fracciones extra'}
                                </button>
                              </div>
                            )}
                          </td>
                          <td className="py-3 px-4 text-right font-semibold text-gray-800">
                            {formatMXN(row.baseAmount)}
                          </td>
                          <td className="py-3 px-4 text-right">
                            <input
                              type="number"
                              min="0"
                              step="0.01"
                              disabled={!editable}
                              value={row.bonus || 0}
                              onChange={(e) =>
                                updateEntry(
                                  row.employeeId,
                                  'bonus',
                                  e.target.value
                                )
                              }
                              className="w-20 border border-gray-300 rounded px-2 py-1 text-right text-xs font-semibold disabled:bg-gray-100"
                            />
                          </td>
                          <td className="py-3 px-4 text-right">
                            <input
                              type="number"
                              min="0"
                              step="0.01"
                              disabled={!editable}
                              value={row.deductions || 0}
                              onChange={(e) =>
                                updateEntry(
                                  row.employeeId,
                                  'deductions',
                                  e.target.value
                                )
                              }
                              className="w-20 border border-gray-300 rounded px-2 py-1 text-right text-xs font-semibold text-red-600 disabled:bg-gray-100"
                            />
                            {(row.loanDeduction || 0) > 0 && (
                              <span className="block text-[10px] text-amber-700 font-semibold mt-0.5">
                                Préstamo: {formatMXN(row.loanDeduction)}
                              </span>
                            )}
                          </td>
                          <td className="py-3 px-4 text-right font-extrabold text-[#2E8540]">
                            {formatMXN(row.netPay)}
                          </td>
                          <td className="py-3 px-4 text-center">
                            <button
                              type="button"
                              onClick={() =>
                                setReceiptModal({
                                  ...row,
                                  period: currentPayroll.period,
                                  endDate: currentPayroll.endDate
                                })
                              }
                              title="Imprimir Etiqueta Térmica"
                              className="p-1.5 text-gray-500 hover:text-[#714B67] rounded hover:bg-gray-100"
                            >
                              <Printer className="w-4 h-4" />
                            </button>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </>
      )}

      {payrollTab === 'historial' && (
        <div className="space-y-4">
          <div className="bg-white p-4 rounded-xl border border-gray-200 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="relative flex-1 max-w-md">
              <Search className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder="Buscar trabajador o semana en el historial..."
                value={historySearch}
                onChange={(e) => setHistorySearch(e.target.value)}
                className="w-full pl-9 pr-3 py-2 border border-gray-300 rounded-lg text-sm"
              />
            </div>
            <div className="text-right">
              <span className="text-xs text-gray-500 block">
                Total Histórico Pagado ({paidPayrollsHistory.length} semanas):
              </span>
              <span className="text-xl font-extrabold text-[#017E84]">
                {formatMXN(totalHistoricalPaid)}
              </span>
            </div>
          </div>

          {paidPayrollsHistory.length === 0 ? (
            <div className="bg-white rounded-xl border border-gray-200 p-10 text-center space-y-2">
              <Clock className="w-10 h-10 text-gray-300 mx-auto" />
              <p className="text-sm font-bold text-gray-800">
                Aún no hay nóminas pagadas en el historial
              </p>
              <p className="text-xs text-gray-500">
                Cuando apruebes y pagues una semana en la pestaña "Nómina Semanal", aparecerá aquí guardada para consulta y reimpresión de etiquetas.
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {paidPayrollsHistory
                .filter((p) => {
                  const q = historySearch.trim().toLowerCase();
                  if (!q) return true;
                  return (
                    p.period.toLowerCase().includes(q) ||
                    p.rows.some((r) => r.emp.name.toLowerCase().includes(q))
                  );
                })
                .map((p) => (
                  <div
                    key={p.id}
                    className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden"
                  >
                    <div className="p-4 border-b border-gray-200 bg-gray-50/80 flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <span className="font-bold text-gray-900">
                          {p.period}
                        </span>
                        <span className="ml-2 text-xs font-bold px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-700">
                          ✓ Pagada
                        </span>
                      </div>
                      <div className="text-right">
                        <span className="text-xs text-gray-500 mr-2">
                          Total dispersado:
                        </span>
                        <span className="text-base font-extrabold text-[#2E8540]">
                          {formatMXN(p.totalPaid)}
                        </span>
                      </div>
                    </div>
                    <div className="overflow-x-auto">
                      <table className="w-full text-left border-collapse text-sm">
                        <thead>
                          <tr className="bg-gray-50 border-b border-gray-200 text-xs uppercase text-gray-500 font-bold">
                            <th className="py-2.5 px-4">Trabajador</th>
                            <th className="py-2.5 px-4 text-right">Percepción</th>
                            <th className="py-2.5 px-4 text-right">Bono (+)</th>
                            <th className="py-2.5 px-4 text-right">Deducción (-)</th>
                            <th className="py-2.5 px-4 text-right">Neto Pagado</th>
                            <th className="py-2.5 px-4 text-center">Etiqueta</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-100">
                          {p.rows
                            .filter((r) => {
                              const q = historySearch.trim().toLowerCase();
                              if (!q) return true;
                              return (
                                p.period.toLowerCase().includes(q) ||
                                r.emp.name.toLowerCase().includes(q)
                              );
                            })
                            .map((row) => (
                              <tr key={row.employeeId} className="hover:bg-gray-50">
                                <td className="py-2.5 px-4 font-bold text-gray-900">
                                  {row.emp.name}
                                  <span className="block text-[11px] font-normal text-gray-500">
                                    {row.emp.role}
                                  </span>
                                </td>
                                <td className="py-2.5 px-4 text-right text-gray-700">
                                  {formatMXN(row.baseAmount)}
                                </td>
                                <td className="py-2.5 px-4 text-right text-gray-700">
                                  {formatMXN(row.bonus || 0)}
                                </td>
                                <td className="py-2.5 px-4 text-right text-red-600">
                                  {formatMXN(row.deductions || 0)}
                                </td>
                                <td className="py-2.5 px-4 text-right font-extrabold text-[#2E8540]">
                                  {formatMXN(row.netPay)}
                                </td>
                                <td className="py-2.5 px-4 text-center">
                                  <button
                                    onClick={() =>
                                      setReceiptModal({
                                        ...row,
                                        period: p.period,
                                        endDate: p.endDate
                                      })
                                    }
                                    title="Reimprimir Etiqueta Térmica"
                                    className="p-1.5 text-gray-500 hover:text-[#714B67] rounded hover:bg-gray-100"
                                  >
                                    <Printer className="w-4 h-4" />
                                  </button>
                                </td>
                              </tr>
                            ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                ))}
            </div>
          )}
        </div>
      )}

      {payrollTab === 'aguinaldo' && (
        <div className="space-y-4">
          <div className="bg-white p-4 rounded-xl border border-gray-200 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <label className="text-xs font-bold uppercase text-gray-500">
                Ejercicio Fiscal:
              </label>
              <select
                value={aguinaldoYear}
                onChange={(e) => setAguinaldoYear(Number(e.target.value))}
                className="border border-gray-300 rounded-lg px-3 py-1.5 text-sm font-bold text-gray-800 bg-gray-50"
              >
                {[2025, 2026, 2027].map((yr) => (
                  <option key={yr} value={yr}>
                    Año {yr}
                  </option>
                ))}
              </select>
            </div>

            <div className="flex items-center gap-4">
              <div className="text-right">
                <span className="text-xs text-gray-500 block">
                  Reserva Total Aguinaldos {aguinaldoYear}:
                </span>
                <span className="text-xl font-extrabold text-[#714B67]">
                  {formatMXN(totalAguinaldoPayout)}
                </span>
              </div>
              <button
                onClick={() => window.print()}
                className="bg-[#714B67] hover:bg-[#5c3c53] text-white px-4 py-2 rounded-lg text-xs font-bold flex items-center gap-1.5 shadow"
              >
                <Printer className="w-4 h-4" />
                <span>Imprimir Relación</span>
              </button>
            </div>
          </div>

          <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-sm">
                <thead>
                  <tr className="bg-gray-50 border-b border-gray-200 text-xs uppercase text-gray-500 font-bold">
                    <th className="py-3 px-4">Trabajador</th>
                    <th className="py-3 px-4">Fecha Ingreso</th>
                    <th className="py-3 px-4 text-right">Salario Diario</th>
                    <th className="py-3 px-4 text-center">Días Año</th>
                    <th className="py-3 px-4 text-center">Días Ley</th>
                    <th className="py-3 px-4 text-center">Proporcional</th>
                    <th className="py-3 px-4 text-right">Aguinaldo Neto</th>
                    <th className="py-3 px-4 text-center">Recibo</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {aguinaldoRows.map((row) => (
                    <tr key={row.emp.id} className="hover:bg-gray-50">
                      <td className="py-3 px-4">
                        <p className="font-bold text-gray-900">
                          {row.emp.name}
                        </p>
                        <p className="text-xs text-gray-500">{row.emp.role}</p>
                      </td>
                      <td className="py-3 px-4 text-xs text-gray-600">
                        {row.emp.hireDate || `${aguinaldoYear}-01-01`}
                      </td>
                      <td className="py-3 px-4 text-right">
                        <input
                          type="number"
                          min="0"
                          step="0.01"
                          value={Math.round(row.dailySalary * 100) / 100}
                          onChange={(e) =>
                            updateAguinaldoField(
                              row.emp.id,
                              'dailySalary',
                              e.target.value
                            )
                          }
                          className="w-24 border border-gray-300 rounded px-2 py-1 text-right text-xs font-semibold"
                        />
                      </td>
                      <td className="py-3 px-4 text-center">
                        <input
                          type="number"
                          min="0"
                          max="365"
                          value={row.daysWorked}
                          onChange={(e) =>
                            updateAguinaldoField(
                              row.emp.id,
                              'daysWorked',
                              e.target.value
                            )
                          }
                          className="w-16 border border-gray-300 rounded px-2 py-1 text-center text-xs font-bold"
                        />
                      </td>
                      <td className="py-3 px-4 text-center">
                        <input
                          type="number"
                          min="15"
                          max="60"
                          value={row.legalDays}
                          onChange={(e) =>
                            updateAguinaldoField(
                              row.emp.id,
                              'legalDays',
                              e.target.value
                            )
                          }
                          className="w-14 border border-gray-300 rounded px-2 py-1 text-center text-xs font-bold"
                        />
                      </td>
                      <td className="py-3 px-4 text-center text-xs font-bold text-[#714B67]">
                        {row.proportionalDays.toFixed(2)} días
                      </td>
                      <td className="py-3 px-4 text-right font-extrabold text-[#2E8540] text-base">
                        {formatMXN(row.aguinaldoAmount)}
                      </td>
                      <td className="py-3 px-4 text-center">
                        <button
                          onClick={() =>
                            setAguinaldoReceiptModal({
                              ...row,
                              year: aguinaldoYear
                            })
                          }
                          title="Imprimir Recibo de Aguinaldo"
                          className="p-1.5 text-gray-500 hover:text-[#714B67] rounded hover:bg-gray-100"
                        >
                          <Printer className="w-4 h-4" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {receiptModal &&
        (() => {
          const sueldoBase = receiptModal.baseAmount || 0;
          const bonoVal = receiptModal.bonus || 0;
          const prestamosVal = receiptModal.loanDeduction || 0;
          const faltasVal =
            receiptModal.absenceDeduction !== undefined
              ? receiptModal.absenceDeduction
              : Math.max(0, (receiptModal.deductions || 0) - prestamosVal);

          const formatPayDateEs = (isoDate) => {
            if (!isoDate) return receiptModal.period;
            const d = new Date(`${isoDate}T12:00:00`);
            if (isNaN(d.getTime())) return isoDate;
            const day = String(d.getDate()).padStart(2, '0');
            const month = d
              .toLocaleDateString('es-MX', { month: 'long' })
              .toUpperCase();
            const year = d.getFullYear();
            return `${day}-${month}-${year}`;
          };

          const isSmallLabel = labelSize === '76x51';

          return (
            <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4">
              <style>{`
                @media print {
                  body * { visibility: hidden !important; }
                  #thermal-payroll-label, #thermal-payroll-label * {
                    visibility: visible !important;
                  }
                  #thermal-payroll-label {
                    position: fixed !important;
                    left: 0 !important;
                    top: 0 !important;
                    width: ${isSmallLabel ? '76mm' : '100mm'} !important;
                    height: ${isSmallLabel ? '51mm' : '50mm'} !important;
                    margin: 0 !important;
                    padding: ${isSmallLabel ? '2.5mm 3mm' : '3mm 4mm'} !important;
                    border: none !important;
                    box-shadow: none !important;
                    background: #ffffff !important;
                  }
                }
              `}</style>

              <div className="bg-white rounded-2xl max-w-lg w-full p-5 sm:p-6 shadow-2xl border border-gray-200 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2 border-b pb-3">
                  <div>
                    <h3 className="text-base font-extrabold text-gray-900">
                      Etiqueta Térmica de Raya Semanal
                    </h3>
                    <p className="text-xs text-gray-500">
                      Lista para impresora térmica y pegar en sobre de pago
                    </p>
                  </div>

                  <div className="inline-flex bg-gray-100 p-1 rounded-lg border text-xs">
                    <button
                      type="button"
                      onClick={() => setLabelSize('100x50')}
                      className={`px-2.5 py-1 rounded font-bold ${
                        labelSize === '100x50'
                          ? 'bg-[#714B67] text-white'
                          : 'text-gray-600'
                      }`}
                    >
                      4×2" (100×50 mm)
                    </button>
                    <button
                      type="button"
                      onClick={() => setLabelSize('76x51')}
                      className={`px-2.5 py-1 rounded font-bold ${
                        labelSize === '76x51'
                          ? 'bg-[#714B67] text-white'
                          : 'text-gray-600'
                      }`}
                    >
                      3×2" (76×51 mm)
                    </button>
                  </div>
                </div>

                <div className="bg-gray-100 p-4 rounded-xl flex items-center justify-center border border-dashed border-gray-300">
                  <div
                    id="thermal-payroll-label"
                    style={{
                      width: isSmallLabel ? '76mm' : '100mm',
                      minHeight: isSmallLabel ? '51mm' : '50mm'
                    }}
                    className="bg-white text-black border-2 border-black rounded-md px-3.5 py-2.5 shadow-sm flex flex-col justify-between font-mono select-none"
                  >
                    <div className="flex items-center justify-between border-b border-black pb-1 mb-1">
                      <div className="flex items-center gap-1.5">
                        <LeyendaHatsLogo className="w-7 h-7" />
                        <div className="leading-tight">
                          <p className="text-[11px] font-black tracking-wider">
                            LEYENDA HATS
                          </p>
                          <p className="text-[7px] font-bold tracking-widest">
                            RECIBO DE RAYA
                          </p>
                        </div>
                      </div>
                      <span className="text-[8px] font-bold border border-black px-1 py-0.5">
                        {receiptModal.emp.payType === 'Destajo / Pieza'
                          ? `${
                              receiptModal.totalPiecesCount ||
                              receiptModal.unitsWorked
                            } PZAS`
                          : `${receiptModal.unitsWorked} DÍAS`}
                      </span>
                    </div>

                    <div className="space-y-0.5 text-[10.5px] leading-snug">
                      <div className="flex justify-between gap-1">
                        <span className="font-bold">TRABAJADOR:</span>
                        <span className="font-black uppercase text-right truncate">
                          {receiptModal.emp.name}
                        </span>
                      </div>
                      <div className="flex justify-between gap-1">
                        <span className="font-bold">FECHA DE PAGO:</span>
                        <span className="font-bold">
                          {formatPayDateEs(receiptModal.endDate)}
                        </span>
                      </div>
                      <div className="flex justify-between gap-1">
                        <span className="font-bold">SUELDO:</span>
                        <span className="font-bold">
                          {formatMXN(sueldoBase)}
                        </span>
                      </div>
                      {bonoVal > 0 && (
                        <div className="flex justify-between gap-1">
                          <span className="font-bold">BONO:</span>
                          <span className="font-bold">
                            +{formatMXN(bonoVal)}
                          </span>
                        </div>
                      )}
                      <div className="flex justify-between gap-1">
                        <span className="font-bold">PRÉSTAMOS:</span>
                        <span className="font-bold">
                          {formatMXN(prestamosVal)}
                        </span>
                      </div>
                      <div className="flex justify-between gap-1">
                        <span className="font-bold">FALTAS:</span>
                        <span className="font-bold">
                          {faltasVal > 0 ? formatMXN(faltasVal) : '$ 0.00'}
                        </span>
                      </div>
                    </div>

                    <div className="border-t-2 border-black pt-1 mt-1 flex justify-between items-center text-[12px]">
                      <span className="font-black">TOTAL PAGADO:</span>
                      <span className="font-black text-[13px]">
                        {formatMXN(receiptModal.netPay)}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="flex justify-end gap-2 pt-2">
                  <button
                    onClick={() => window.print()}
                    className="px-4 py-2 bg-[#714B67] hover:bg-[#5c3c53] text-white rounded-lg text-xs font-bold flex items-center gap-1.5 shadow"
                  >
                    <Printer className="w-4 h-4" /> Imprimir Etiqueta
                  </button>
                  <button
                    onClick={() => setReceiptModal(null)}
                    className="px-4 py-2 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-lg text-xs font-bold"
                  >
                    Cerrar
                  </button>
                </div>
              </div>
            </div>
          );
        })()}

      {showProcessCatalogModal && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-xl max-w-lg w-full p-6 shadow-2xl max-h-[90vh] overflow-y-auto space-y-4">
            <div className="flex items-center justify-between border-b pb-3">
              <div>
                <h3 className="text-lg font-bold text-gray-900">
                  Catálogo de Fracciones / Procesos de Taller
                </h3>
                <p className="text-xs text-gray-500">
                  Cada proceso dado de alta aquí aparecerá disponible para todos los trabajadores en nómina.
                </p>
              </div>
              <button
                onClick={() => setShowProcessCatalogModal(false)}
                className="text-gray-400 hover:text-gray-600"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form
              onSubmit={handleAddProcess}
              className="grid grid-cols-12 gap-2 items-end bg-purple-50/70 p-3 rounded-xl border border-purple-200 text-xs"
            >
              <div className="col-span-6">
                <label className="block font-bold text-gray-700 mb-1">
                  Nombre del Proceso / Fracción *
                </label>
                <input
                  type="text"
                  required
                  placeholder="Ej. Hormado, Alineado, Ribeteado..."
                  value={newProcName}
                  onChange={(e) => setNewProcName(e.target.value)}
                  className="w-full border border-gray-300 rounded-lg px-2.5 py-2 bg-white"
                />
              </div>
              <div className="col-span-3">
                <label className="block font-bold text-gray-700 mb-1">
                  Costo x Pieza ($)
                </label>
                <input
                  type="number"
                  min="0.01"
                  step="0.01"
                  required
                  value={newProcRate}
                  onChange={(e) => setNewProcRate(e.target.value)}
                  className="w-full border border-gray-300 rounded-lg px-2.5 py-2 bg-white font-bold text-right"
                />
              </div>
              <div className="col-span-3">
                <button
                  type="submit"
                  className="w-full py-2 bg-[#714B67] hover:bg-[#5c3c53] text-white rounded-lg font-bold flex items-center justify-center gap-1"
                >
                  <Plus className="w-3.5 h-3.5" /> Agregar
                </button>
              </div>
            </form>

            <div className="border rounded-xl overflow-hidden">
              <table className="w-full text-left border-collapse text-sm">
                <thead>
                  <tr className="bg-gray-50 border-b text-xs uppercase text-gray-500 font-bold">
                    <th className="py-2.5 px-3">Proceso / Fracción</th>
                    <th className="py-2.5 px-3 text-right">Tarifa x Pieza</th>
                    <th className="py-2.5 px-3 text-center">Borrar</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {(processes || []).map((pr) => (
                    <tr key={pr.id} className="hover:bg-gray-50">
                      <td className="py-2.5 px-3 font-bold text-gray-900">
                        {pr.name}
                      </td>
                      <td className="py-2.5 px-3 text-right">
                        <div className="inline-flex items-center gap-1">
                          <span className="text-xs text-gray-400">$</span>
                          <input
                            type="number"
                            min="0"
                            step="0.01"
                            value={pr.rate}
                            onChange={(e) =>
                              handleUpdateProcessRate(pr.id, e.target.value)
                            }
                            className="w-20 border border-gray-300 rounded px-2 py-1 text-right text-xs font-bold"
                          />
                        </div>
                      </td>
                      <td className="py-2.5 px-3 text-center">
                        <button
                          type="button"
                          onClick={() => handleDeleteProcess(pr.id)}
                          className="p-1 text-gray-400 hover:text-red-600 rounded"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="flex justify-end pt-2">
              <button
                onClick={() => setShowProcessCatalogModal(false)}
                className="px-4 py-2 bg-gray-800 text-white rounded-lg text-xs font-bold"
              >
                Listo
              </button>
            </div>
          </div>
        </div>
      )}

      {pieceworkModalEmpId &&
        currentPayroll &&
        (() => {
          const targetRow = computedRows.find(
            (r) => r.employeeId === pieceworkModalEmpId
          );
          if (!targetRow) return null;
          const editable = currentPayroll.status === 'Borrador';
          const counts = targetRow.processCounts || {};

          return (
            <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
              <div className="bg-white rounded-xl max-w-lg w-full p-6 shadow-2xl max-h-[90vh] overflow-y-auto space-y-4">
                <div className="flex items-start justify-between border-b pb-3">
                  <div>
                    <span className="text-[11px] font-bold uppercase text-[#714B67]">
                      Desglose de Fracciones • {currentPayroll.period}
                    </span>
                    <h3 className="text-lg font-extrabold text-gray-900">
                      {targetRow.emp.name}
                    </h3>
                    <p className="text-xs text-gray-500">
                      Captura la cantidad de piezas realizadas en cada proceso durante la semana:
                    </p>
                  </div>
                  <button
                    onClick={() => setPieceworkModalEmpId(null)}
                    className="text-gray-400 hover:text-gray-600"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>

                <div className="border rounded-xl overflow-hidden">
                  <table className="w-full text-left border-collapse text-sm">
                    <thead>
                      <tr className="bg-gray-50 border-b text-xs uppercase text-gray-500 font-bold">
                        <th className="py-2.5 px-3">Proceso / Fracción</th>
                        <th className="py-2.5 px-3 text-right">Tarifa</th>
                        <th className="py-2.5 px-3 text-center">Piezas</th>
                        <th className="py-2.5 px-3 text-right">Subtotal</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100">
                      {(processes || []).map((pr) => {
                        const qty = Number(counts[pr.id]) || 0;
                        const sub = qty * pr.rate;
                        return (
                          <tr
                            key={pr.id}
                            className={qty > 0 ? 'bg-purple-50/40' : ''}
                          >
                            <td className="py-2.5 px-3 font-bold text-gray-900">
                              {pr.name}
                            </td>
                            <td className="py-2.5 px-3 text-right text-xs text-gray-600">
                              {formatMXN(pr.rate)}
                            </td>
                            <td className="py-2.5 px-3 text-center">
                              <input
                                type="number"
                                min="0"
                                disabled={!editable}
                                value={qty}
                                onChange={(e) =>
                                  updateEmployeeProcessCount(
                                    targetRow.employeeId,
                                    pr.id,
                                    e.target.value
                                  )
                                }
                                className="w-20 border border-gray-300 rounded-md px-2 py-1 text-center text-xs font-extrabold disabled:bg-gray-100"
                              />
                            </td>
                            <td className="py-2.5 px-3 text-right font-bold text-gray-900">
                              {formatMXN(sub)}
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>

                <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-3.5 flex items-center justify-between">
                  <div>
                    <span className="text-xs font-semibold text-emerald-900 block">
                      Total Piezas: {targetRow.totalPiecesCount} uds
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        setPieceworkModalEmpId(null);
                        setShowProcessCatalogModal(true);
                      }}
                      className="text-[11px] font-bold text-[#714B67] hover:underline mt-0.5"
                    >
                      + Agregar nuevo proceso al catálogo
                    </button>
                  </div>
                  <div className="text-right">
                    <span className="text-[11px] text-emerald-800 block">
                      Total Destajo Semana:
                    </span>
                    <span className="text-lg font-extrabold text-[#2E8540]">
                      {formatMXN(targetRow.pieceworkTotal)}
                    </span>
                  </div>
                </div>

                <div className="flex justify-end pt-1">
                  <button
                    onClick={() => setPieceworkModalEmpId(null)}
                    className="px-4 py-2 bg-[#714B67] hover:bg-[#5c3c53] text-white rounded-lg text-xs font-bold"
                  >
                    Guardar y Volver a Nómina
                  </button>
                </div>
              </div>
            </div>
          );
        })()}

      {showNewWeekModal && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-xl max-w-md w-full p-5 sm:p-6 shadow-2xl border border-gray-100">
            <div className="flex items-center justify-between border-b pb-3 mb-4">
              <h3 className="text-lg font-bold text-gray-900">
                Crear Nueva Semana de Nómina
              </h3>
              <button
                onClick={() => setShowNewWeekModal(false)}
                className="text-gray-400 hover:text-gray-600"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreateNewWeek} className="space-y-4 text-sm">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-gray-700 mb-1">
                    Fecha Inicio (Lunes) *
                  </label>
                  <input
                    type="date"
                    required
                    value={weekStartInput}
                    onChange={(e) => {
                      const newStart = e.target.value;
                      if (!newStart) return;
                      const d = new Date(`${newStart}T12:00:00`);
                      d.setDate(d.getDate() + 5);
                      handleWeekDatesChange(newStart, toLocalISO(d));
                    }}
                    className="w-full border border-gray-300 rounded-lg px-3 py-2"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-gray-700 mb-1">
                    Fecha Pago (Sábado) *
                  </label>
                  <input
                    type="date"
                    required
                    value={weekEndInput}
                    onChange={(e) =>
                      handleWeekDatesChange(weekStartInput, e.target.value)
                    }
                    className="w-full border border-gray-300 rounded-lg px-3 py-2"
                  />
                </div>
              </div>

              <div>
                <label className="block font-semibold text-gray-700 mb-1">
                  Nombre del Periodo
                </label>
                <input
                  type="text"
                  required
                  value={weekLabelInput}
                  onChange={(e) => setWeekLabelInput(e.target.value)}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 font-medium"
                />
                <p className="text-[11px] text-gray-500 mt-1">
                  Se tomarán automáticamente las asistencias, faltas y préstamos acumulados.
                </p>
              </div>

              <div className="flex justify-end gap-2 pt-3 border-t">
                <button
                  type="button"
                  onClick={() => setShowNewWeekModal(false)}
                  className="px-4 py-2 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-lg font-medium"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-[#017E84] hover:bg-[#016368] text-white rounded-lg font-semibold"
                >
                  Crear Semana
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {deletePayrollTarget && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-xl max-w-sm w-full p-5 shadow-2xl border border-gray-100">
            <h3 className="text-base font-bold text-gray-900 mb-2">
              ¿Eliminar {deletePayrollTarget.period}?
            </h3>
            <p className="text-sm text-gray-600 mb-4">
              Se eliminará este periodo semanal de tu historial de nómina.
            </p>
            <div className="flex justify-end gap-2">
              <button
                onClick={() => setDeletePayrollTarget(null)}
                className="px-3.5 py-2 text-xs font-semibold bg-gray-100 text-gray-700 rounded-lg"
              >
                Cancelar
              </button>
              <button
                onClick={handleConfirmDeletePayroll}
                className="px-3.5 py-2 text-xs font-semibold bg-red-600 text-white rounded-lg"
              >
                Sí, eliminar
              </button>
            </div>
          </div>
        </div>
      )}

      {aguinaldoReceiptModal && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-xl max-w-md w-full p-6 shadow-2xl border border-gray-200">
            <div className="text-center border-b pb-3 mb-4">
              <p className="text-xs font-extrabold uppercase tracking-widest text-[#714B67]">
                LEYENDA HATS — FÁBRICA DE SOMBREROS
              </p>
              <h3 className="text-lg font-extrabold text-gray-900">
                Recibo de Pago de Aguinaldo {aguinaldoReceiptModal.year}
              </h3>
              <p className="text-xs text-gray-500">
                Fundamento: Art. 87 Ley Federal del Trabajo
              </p>
            </div>

            <div className="space-y-2 text-sm mb-4">
              <div className="flex justify-between">
                <span className="text-gray-500">Trabajador:</span>
                <span className="font-bold text-gray-900">
                  {aguinaldoReceiptModal.emp.name}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-500">Puesto:</span>
                <span className="text-gray-800">
                  {aguinaldoReceiptModal.emp.role}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-500">Fecha de Ingreso:</span>
                <span className="text-gray-800">
                  {aguinaldoReceiptModal.emp.hireDate || '2025-01-01'}
                </span>
              </div>
            </div>

            <div className="bg-gray-50 p-3.5 rounded-lg space-y-1.5 text-sm border">
              <div className="flex justify-between">
                <span>Salario Diario Base:</span>
                <span className="font-semibold">
                  {formatMXN(aguinaldoReceiptModal.dailySalary)}
                </span>
              </div>
              <div className="flex justify-between">
                <span>Días Laborados en {aguinaldoReceiptModal.year}:</span>
                <span>{aguinaldoReceiptModal.daysWorked} días</span>
              </div>
              <div className="flex justify-between">
                <span>Días de Aguinaldo Proporcional:</span>
                <span>
                  {aguinaldoReceiptModal.proportionalDays.toFixed(2)} días
                </span>
              </div>
              <div className="flex justify-between font-extrabold text-base text-[#2E8540] border-t pt-2 mt-1">
                <span>Total Aguinaldo a Pagar:</span>
                <span>
                  {formatMXN(aguinaldoReceiptModal.aguinaldoAmount)}
                </span>
              </div>
            </div>

            <div className="mt-6 pt-6 border-t border-dashed text-center text-xs text-gray-400">
              Recibí de conformidad — Firma del Trabajador
            </div>

            <div className="flex justify-end gap-2 mt-5">
              <button
                onClick={() => window.print()}
                className="px-4 py-2 bg-[#714B67] text-white rounded-lg text-xs font-bold flex items-center gap-1.5"
              >
                <Printer className="w-3.5 h-3.5" /> Imprimir
              </button>
              <button
                onClick={() => setAguinaldoReceiptModal(null)}
                className="px-4 py-2 bg-gray-100 text-gray-700 rounded-lg text-xs font-bold"
              >
                Cerrar
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// ============================================================================
// MÓDULO 6B: PRÉSTAMOS, VALES DIARIOS ACUMULADOS Y DESCUENTO TOTAL EL SÁBADO
// ============================================================================
function LoansModule({ loans, setLoans, employees, notify }) {
  const [filterStatus, setFilterStatus] = useState('Activo');
  const [showNewLoanModal, setShowNewLoanModal] = useState(false);
  const [paymentModalLoan, setPaymentModalLoan] = useState(null);
  const [directPaymentAmount, setDirectPaymentAmount] = useState(0);
  const [deleteLoanTarget, setDeleteLoanTarget] = useState(null);

  const activeEmployees = employees.filter((e) => e.status === 'Activo');

  const getLocalToday = () => {
    const now = new Date();
    const offset = now.getTimezoneOffset() * 60000;
    return new Date(now.getTime() - offset).toISOString().slice(0, 10);
  };

  const [loanForm, setLoanForm] = useState({
    employeeId: activeEmployees[0]?.id || '',
    date: getLocalToday(),
    concept: 'Vale / Adelanto del día',
    amount: 300,
    fullOnSaturday: true,
    weeklyDeduction: 300
  });

  const openCreateLoan = () => {
    setLoanForm({
      employeeId: activeEmployees[0]?.id || '',
      date: getLocalToday(),
      concept: 'Vale / Adelanto del día',
      amount: 300,
      fullOnSaturday: true,
      weeklyDeduction: 300
    });
    setShowNewLoanModal(true);
  };

  const handleSaveLoan = (e) => {
    e.preventDefault();
    const addedAmount = Number(loanForm.amount);
    if (!loanForm.employeeId || addedAmount <= 0) return;

    const emp = employees.find((item) => item.id === loanForm.employeeId);
    const conceptText = loanForm.concept.trim() || 'Vale / Adelanto del día';
    const existingActiveLoan = loans.find(
      (l) => l.employeeId === loanForm.employeeId && l.status === 'Activo'
    );

    if (existingActiveLoan) {
      const nextTotal = existingActiveLoan.totalAmount + addedAmount;
      const nextRemaining = nextTotal - existingActiveLoan.paidAmount;
      const nextWeekly = loanForm.fullOnSaturday
        ? nextRemaining
        : Number(loanForm.weeklyDeduction) || existingActiveLoan.weeklyDeduction;

      setLoans(
        loans.map((l) =>
          l.id === existingActiveLoan.id
            ? {
                ...l,
                totalAmount: nextTotal,
                fullOnSaturday: loanForm.fullOnSaturday,
                weeklyDeduction: nextWeekly,
                date: loanForm.date,
                advances: [
                  ...(l.advances || [
                    {
                      date: l.date,
                      amount: l.totalAmount,
                      concept: l.concept || 'Préstamo inicial'
                    }
                  ]),
                  {
                    date: loanForm.date,
                    amount: addedAmount,
                    concept: conceptText
                  }
                ]
              }
            : l
        )
      );
      notify(
        `+${formatMXN(addedAmount)} sumados a ${emp?.name || 'trabajador'}. Acumulado a descontar el sábado: ${formatMXN(nextRemaining)}.`
      );
    } else {
      const created = {
        id: `VALE-${String(loans.length + 1).padStart(3, '0')}`,
        employeeId: loanForm.employeeId,
        date: loanForm.date,
        concept: conceptText,
        totalAmount: addedAmount,
        fullOnSaturday: loanForm.fullOnSaturday,
        weeklyDeduction: loanForm.fullOnSaturday
          ? addedAmount
          : Number(loanForm.weeklyDeduction) || addedAmount,
        paidAmount: 0,
        status: 'Activo',
        advances: [
          {
            date: loanForm.date,
            amount: addedAmount,
            concept: conceptText
          }
        ],
        history: []
      };

      setLoans([created, ...loans]);
      notify(
        `Préstamo de ${formatMXN(addedAmount)} registrado para ${emp?.name || 'trabajador'}.`
      );
    }

    setShowNewLoanModal(false);
  };

  const openDirectPayment = (loan) => {
    const remaining = Math.max(0, loan.totalAmount - loan.paidAmount);
    setPaymentModalLoan(loan);
    setDirectPaymentAmount(remaining);
  };

  const handleConfirmDirectPayment = (e) => {
    e.preventDefault();
    if (!paymentModalLoan || directPaymentAmount <= 0) return;

    const remaining = Math.max(
      0,
      paymentModalLoan.totalAmount - paymentModalLoan.paidAmount
    );
    const applied = Math.min(remaining, Number(directPaymentAmount));
    const nextPaid = paymentModalLoan.paidAmount + applied;
    const isLiquidated = nextPaid >= paymentModalLoan.totalAmount;

    setLoans(
      loans.map((l) =>
        l.id === paymentModalLoan.id
          ? {
              ...l,
              paidAmount: nextPaid,
              status: isLiquidated ? 'Liquidado' : 'Activo',
              history: [
                ...(l.history || []),
                {
                  date: getLocalToday(),
                  amount: applied,
                  note: 'Abono directo en efectivo'
                }
              ]
            }
          : l
      )
    );
    notify(
      isLiquidated
        ? '¡Cuenta de préstamos liquidada por completo!'
        : `Abono de ${formatMXN(applied)} registrado.`
    );
    setPaymentModalLoan(null);
  };

  const handleConfirmDeleteLoan = () => {
    if (!deleteLoanTarget) return;
    setLoans(loans.filter((l) => l.id !== deleteLoanTarget.id));
    notify('Registro de préstamo eliminado.');
    setDeleteLoanTarget(null);
  };

  const filteredLoans = loans.filter((l) =>
    filterStatus === 'Todos' ? true : l.status === filterStatus
  );

  const totalLent = loans.reduce((s, l) => s + l.totalAmount, 0);
  const totalRecovered = loans.reduce((s, l) => s + l.paidAmount, 0);
  const totalPending = loans
    .filter((l) => l.status === 'Activo')
    .reduce((s, l) => s + Math.max(0, l.totalAmount - l.paidAmount), 0);

  const existingLoanForSelectedEmp = loans.find(
    (l) => l.employeeId === loanForm.employeeId && l.status === 'Activo'
  );

  return (
    <div className="space-y-5">
      <div className="bg-white p-4 rounded-xl border border-gray-200 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold text-gray-900">
            Préstamos y Vales Diarios — Leyenda Hats
          </h1>
          <p className="text-xs text-gray-500">
            Si prestas varios días a la misma persona se suman en una sola cuenta y el sábado (día de pago) se descuenta el 100% de su sueldo.
          </p>
        </div>

        <button
          onClick={openCreateLoan}
          className="bg-[#B45309] hover:bg-[#92400E] text-white px-4 py-2.5 rounded-lg text-sm font-semibold flex items-center justify-center gap-2 shadow-sm"
        >
          <Plus className="w-4 h-4" />
          <span>Registrar Préstamo / Vale del Día</span>
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white p-4 rounded-xl border border-gray-200 shadow-sm">
          <span className="text-xs font-bold uppercase text-gray-400">
            Total a Descontar este Sábado
          </span>
          <p className="text-2xl font-extrabold text-amber-700 mt-1">
            {formatMXN(totalPending)}
          </p>
        </div>

        <div className="bg-white p-4 rounded-xl border border-gray-200 shadow-sm">
          <span className="text-xs font-bold uppercase text-gray-400">
            Total Descontado en Nóminas
          </span>
          <p className="text-2xl font-extrabold text-emerald-700 mt-1">
            {formatMXN(totalRecovered)}
          </p>
        </div>

        <div className="bg-white p-4 rounded-xl border border-gray-200 shadow-sm">
          <span className="text-xs font-bold uppercase text-gray-400">
            Histórico Total Prestado
          </span>
          <p className="text-2xl font-extrabold text-gray-900 mt-1">
            {formatMXN(totalLent)}
          </p>
        </div>
      </div>

      <div className="bg-white p-3 rounded-xl border border-gray-200 shadow-sm flex gap-2">
        {['Activo', 'Liquidado', 'Todos'].map((st) => (
          <button
            key={st}
            onClick={() => setFilterStatus(st)}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition-colors ${
              filterStatus === st
                ? 'bg-[#714B67] text-white'
                : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
            }`}
          >
            {st === 'Activo'
              ? `Por Descontar (${loans.filter((l) => l.status === 'Activo').length})`
              : st === 'Liquidado'
              ? `Liquidados (${loans.filter((l) => l.status === 'Liquidado').length})`
              : `Todos (${loans.length})`}
          </button>
        ))}
      </div>

      {filteredLoans.length === 0 ? (
        <div className="bg-white rounded-xl border border-gray-200 p-10 text-center space-y-2">
          <HandCoins className="w-10 h-10 text-amber-500 mx-auto opacity-70" />
          <p className="text-sm font-bold text-gray-800">
            No hay préstamos o vales en esta vista
          </p>
          <p className="text-xs text-gray-500">
            Cada adelanto que registres se irá sumando por trabajador para descontarse completo el sábado en Nómina.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filteredLoans.map((loan) => {
            const emp = employees.find((e) => e.id === loan.employeeId);
            const remaining = Math.max(0, loan.totalAmount - loan.paidAmount);
            const pct =
              loan.totalAmount > 0
                ? Math.min(100, Math.round((loan.paidAmount / loan.totalAmount) * 100))
                : 0;
            const saturdayDiscount =
              loan.fullOnSaturday !== false
                ? remaining
                : Math.min(remaining, loan.weeklyDeduction || remaining);
            const advancesList = loan.advances || [
              {
                date: loan.date,
                amount: loan.totalAmount,
                concept: loan.concept || 'Préstamo'
              }
            ];

            return (
              <div
                key={loan.id}
                className="bg-white rounded-xl border border-gray-200 shadow-sm p-5 flex flex-col justify-between space-y-4"
              >
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <span className="text-xs font-bold text-[#B45309]">
                        {loan.id}
                      </span>
                      <h3 className="text-base font-extrabold text-gray-900">
                        {emp?.name || 'Trabajador'}
                      </h3>
                      <p className="text-xs text-gray-500">{emp?.role || ''}</p>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <span
                        className={`text-xs font-bold px-2.5 py-1 rounded-full ${
                          loan.status === 'Liquidado'
                            ? 'bg-emerald-100 text-emerald-700'
                            : 'bg-amber-100 text-amber-800'
                        }`}
                      >
                        {loan.status === 'Liquidado'
                          ? 'Liquidado'
                          : 'Acumulado Semana'}
                      </span>
                      <button
                        onClick={() => setDeleteLoanTarget(loan)}
                        title="Eliminar registro"
                        className="p-1.5 text-gray-400 hover:text-red-600 rounded-lg hover:bg-gray-100"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>

                  <div className="mt-3 bg-amber-50/70 border border-amber-200/80 rounded-lg p-3 space-y-1.5">
                    <p className="text-[11px] font-bold uppercase text-amber-900">
                      Desglose de Préstamos / Vales Sumados:
                    </p>
                    {advancesList.map((adv, idx) => (
                      <div
                        key={idx}
                        className="flex justify-between text-xs text-gray-700"
                      >
                        <span>
                          <strong>{adv.date}</strong> — {adv.concept}
                        </span>
                        <span className="font-bold text-gray-900">
                          {formatMXN(adv.amount)}
                        </span>
                      </div>
                    ))}
                  </div>

                  <div className="mt-4 space-y-1.5">
                    <div className="flex justify-between text-xs font-semibold">
                      <span className="text-gray-600">
                        Descontado: {formatMXN(loan.paidAmount)} ({pct}%)
                      </span>
                      <span className="text-gray-900">
                        Total Acumulado: {formatMXN(loan.totalAmount)}
                      </span>
                    </div>
                    <div className="w-full h-2.5 bg-gray-100 rounded-full overflow-hidden">
                      <div
                        className={`h-full transition-all ${
                          loan.status === 'Liquidado'
                            ? 'bg-emerald-500'
                            : 'bg-amber-500'
                        }`}
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-2 mt-4 bg-gray-50 p-3 rounded-lg text-xs">
                    <div>
                      <span className="text-gray-500 block">
                        Deducción Sábado (Nómina):
                      </span>
                      <span className="font-bold text-red-600">
                        {loan.status === 'Activo'
                          ? `${formatMXN(saturdayDiscount)} (100% total)`
                          : '$0.00'}
                      </span>
                    </div>
                    <div className="text-right">
                      <span className="text-gray-500 block">Saldo Pendiente:</span>
                      <span className="font-extrabold text-gray-900 text-sm">
                        {formatMXN(remaining)}
                      </span>
                    </div>
                  </div>

                  {loan.history && loan.history.length > 0 && (
                    <div className="mt-3 pt-2 border-t border-gray-100 space-y-1">
                      <p className="text-[11px] font-bold uppercase text-gray-400">
                        Cobros Aplicados
                      </p>
                      {loan.history.slice(-3).map((h, i) => (
                        <div
                          key={i}
                          className="flex justify-between text-xs text-gray-600"
                        >
                          <span>
                            {h.date} — {h.note}
                          </span>
                          <span className="font-bold text-emerald-700">
                            -{formatMXN(h.amount)}
                          </span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {loan.status === 'Activo' && (
                  <div className="pt-2 border-t flex justify-end">
                    <button
                      onClick={() => openDirectPayment(loan)}
                      className="text-xs font-bold bg-[#017E84] hover:bg-[#016368] text-white px-3.5 py-2 rounded-lg flex items-center gap-1.5"
                    >
                      <DollarSign className="w-3.5 h-3.5" />
                      <span>Abono en Efectivo</span>
                    </button>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {showNewLoanModal && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-xl max-w-md w-full p-6 shadow-2xl">
            <div className="flex items-center justify-between border-b pb-3 mb-4">
              <h3 className="text-lg font-bold text-gray-900">
                Registrar Préstamo / Vale del Día
              </h3>
              <button
                onClick={() => setShowNewLoanModal(false)}
                className="text-gray-400 hover:text-gray-600"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveLoan} className="space-y-4 text-sm">
              <div>
                <label className="block font-semibold text-gray-700 mb-1">
                  Trabajador *
                </label>
                <select
                  required
                  value={loanForm.employeeId}
                  onChange={(e) =>
                    setLoanForm({ ...loanForm, employeeId: e.target.value })
                  }
                  className="w-full border border-gray-300 rounded-lg px-3 py-2"
                >
                  {activeEmployees.map((emp) => (
                    <option key={emp.id} value={emp.id}>
                      {emp.name} ({emp.role})
                    </option>
                  ))}
                </select>
              </div>

              {existingLoanForSelectedEmp && (
                <div className="bg-blue-50 border border-blue-200 rounded-lg p-3 text-xs text-blue-900">
                  Este trabajador ya tiene{' '}
                  <strong>
                    {formatMXN(
                      existingLoanForSelectedEmp.totalAmount -
                        existingLoanForSelectedEmp.paidAmount
                    )}
                  </strong>{' '}
                  acumulados en la semana. Este nuevo monto se{' '}
                  <strong>sumará automáticamente</strong> a su cuenta para cobrarse completo el sábado.
                </div>
              )}

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-gray-700 mb-1">
                    Fecha del Préstamo *
                  </label>
                  <input
                    type="date"
                    required
                    value={loanForm.date}
                    onChange={(e) =>
                      setLoanForm({ ...loanForm, date: e.target.value })
                    }
                    className="w-full border border-gray-300 rounded-lg px-3 py-2"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-gray-700 mb-1">
                    Monto de Hoy ($ MXN) *
                  </label>
                  <input
                    type="number"
                    min="1"
                    step="0.01"
                    required
                    value={loanForm.amount}
                    onChange={(e) =>
                      setLoanForm({
                        ...loanForm,
                        amount: Number(e.target.value)
                      })
                    }
                    className="w-full border border-gray-300 rounded-lg px-3 py-2 font-bold text-amber-800"
                  />
                </div>
              </div>

              <div>
                <label className="block font-semibold text-gray-700 mb-1">
                  Concepto / Nota
                </label>
                <input
                  type="text"
                  placeholder="Ej. Vale martes, comida, transporte..."
                  value={loanForm.concept}
                  onChange={(e) =>
                    setLoanForm({ ...loanForm, concept: e.target.value })
                  }
                  className="w-full border border-gray-300 rounded-lg px-3 py-2"
                />
              </div>

              <div className="bg-amber-50 border border-amber-200 rounded-lg p-3 text-xs text-amber-950 space-y-2">
                <label className="flex items-center gap-2 font-bold cursor-pointer">
                  <input
                    type="checkbox"
                    checked={loanForm.fullOnSaturday}
                    onChange={(e) =>
                      setLoanForm({
                        ...loanForm,
                        fullOnSaturday: e.target.checked
                      })
                    }
                    className="rounded text-[#B45309]"
                  />
                  <span>
                    Cobrar el 100% total acumulado el Sábado (día de pago)
                  </span>
                </label>
                {!loanForm.fullOnSaturday && (
                  <div className="pt-1">
                    <label className="block font-semibold mb-1">
                      O definir abono fijo por semana ($):
                    </label>
                    <input
                      type="number"
                      min="1"
                      step="0.01"
                      value={loanForm.weeklyDeduction}
                      onChange={(e) =>
                        setLoanForm({
                          ...loanForm,
                          weeklyDeduction: Number(e.target.value)
                        })
                      }
                      className="w-full border border-gray-300 rounded px-2.5 py-1.5 bg-white font-bold"
                    />
                  </div>
                )}
              </div>

              <div className="flex justify-end gap-2 pt-3 border-t">
                <button
                  type="button"
                  onClick={() => setShowNewLoanModal(false)}
                  className="px-4 py-2 bg-gray-100 rounded-lg text-gray-700 font-medium"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-[#B45309] text-white rounded-lg font-semibold"
                >
                  Guardar Préstamo
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {paymentModalLoan && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-xl max-w-sm w-full p-5 shadow-2xl">
            <h3 className="text-base font-bold text-gray-900 mb-1">
              Registrar Abono en Efectivo
            </h3>
            <p className="text-xs text-gray-500 mb-4">
              Saldo acumulado pendiente:{' '}
              <strong>
                {formatMXN(
                  paymentModalLoan.totalAmount - paymentModalLoan.paidAmount
                )}
              </strong>
            </p>
            <form onSubmit={handleConfirmDirectPayment} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-gray-700 mb-1">
                  Monto Recibido ($ MXN)
                </label>
                <input
                  type="number"
                  min="1"
                  max={
                    paymentModalLoan.totalAmount - paymentModalLoan.paidAmount
                  }
                  step="0.01"
                  required
                  value={directPaymentAmount}
                  onChange={(e) =>
                    setDirectPaymentAmount(Number(e.target.value))
                  }
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 text-base font-extrabold text-emerald-700"
                />
              </div>
              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setPaymentModalLoan(null)}
                  className="px-3.5 py-2 text-xs font-semibold bg-gray-100 rounded-lg"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 text-xs font-bold bg-[#017E84] text-white rounded-lg"
                >
                  Aplicar Abono
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {deleteLoanTarget && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-xl max-w-sm w-full p-5 shadow-2xl">
            <h3 className="font-bold text-gray-900 mb-2">
              ¿Eliminar registro {deleteLoanTarget.id}?
            </h3>
            <p className="text-sm text-gray-600 mb-4">
              Se eliminará este registro de préstamos del historial.
            </p>
            <div className="flex justify-end gap-2">
              <button
                onClick={() => setDeleteLoanTarget(null)}
                className="px-3 py-1.5 text-xs font-semibold bg-gray-100 rounded-lg"
              >
                Cancelar
              </button>
              <button
                onClick={handleConfirmDeleteLoan}
                className="px-3 py-1.5 text-xs font-semibold bg-red-600 text-white rounded-lg"
              >
                Eliminar
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// ============================================================================
// MÓDULO 7: REPORTES EJECUTIVOS (MARGEN POR SOMBRERO Y FLUJO DE CAJA)
// ============================================================================
function ReportsModule({
  inventory,
  sales,
  purchases,
  expenses,
  employees,
  payrolls,
  attendance,
  processes
}) {
  const finishedHats = inventory.filter(
    (it) => it.category === 'Sombrero Terminado'
  );

  const confirmedSales = sales.filter(
    (s) => s.status !== 'Cotización' && s.status !== 'Cancelado'
  );

  const incomeSubtotal = confirmedSales.reduce(
    (acc, o) => acc + o.items.reduce((s, it) => s + it.qty * it.unitPrice, 0),
    0
  );

  const purchaseExpense = purchases
    .filter((p) => p.status === 'Recibido')
    .reduce(
      (acc, po) => acc + po.items.reduce((s, it) => s + it.qty * it.unitCost, 0),
      0
    );

  const generalExpense = (expenses || []).reduce(
    (acc, ex) => acc + Number(ex.amount || 0),
    0
  );

  const payrollExpense = payrolls.reduce((acc, p) => {
    const sumP = p.entries.reduce((s, ent) => {
      const emp = employees.find((e) => e.id === ent.employeeId);
      if (!emp) return s;
      const pieceworkTotal =
        ent.processCounts && Object.keys(ent.processCounts).length > 0
          ? (processes || []).reduce(
              (sumPr, pr) =>
                sumPr + (Number(ent.processCounts[pr.id]) || 0) * pr.rate,
              0
            )
          : emp.payType === 'Destajo / Pieza'
          ? emp.rate * (ent.unitsWorked || 0)
          : 0;
      const base =
        emp.payType === 'Destajo / Pieza'
          ? pieceworkTotal
          : (emp.rate / 6) * (ent.unitsWorked || 0) + pieceworkTotal;
      return s + base + (ent.bonus || 0) - (ent.deductions || 0);
    }, 0);
    return acc + sumP;
  }, 0);

  const operatingMargin =
    incomeSubtotal - purchaseExpense - generalExpense - payrollExpense;

  const totalAttendanceRecords = attendance.length;
  const totalPresentRecords = attendance.filter(
    (a) => a.status === 'Presente' || a.status === 'Retardo'
  ).length;
  const attendanceRate =
    totalAttendanceRecords > 0
      ? Math.round((totalPresentRecords / totalAttendanceRecords) * 100)
      : 100;

  return (
    <div className="space-y-6">
      <div className="bg-white p-4 rounded-xl border border-gray-200 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold text-gray-900">
            Reportes Financieros y Rentabilidad — Leyenda Hats
          </h1>
          <p className="text-xs text-gray-500">
            Análisis de utilidad por modelo de sombrero, puntualidad y balance operativo.
          </p>
        </div>

        <button
          onClick={() => window.print()}
          className="bg-gray-800 hover:bg-gray-900 text-white px-4 py-2 rounded-lg text-xs font-bold flex items-center gap-2 self-start sm:self-auto"
        >
          <Printer className="w-4 h-4" />
          <span>Imprimir Reporte Ejecutivo</span>
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white p-5 rounded-xl border border-gray-200 shadow-sm">
          <span className="text-xs font-bold uppercase text-gray-400">
            Ingresos por Ventas (Neto)
          </span>
          <p className="text-2xl font-extrabold text-[#017E84] mt-1">
            {formatMXN(incomeSubtotal)}
          </p>
        </div>

        <div className="bg-white p-5 rounded-xl border border-gray-200 shadow-sm">
          <span className="text-xs font-bold uppercase text-gray-400">
            Egresos (Insumos + Gastos + Nómina)
          </span>
          <p className="text-2xl font-extrabold text-[#714B67] mt-1">
            {formatMXN(purchaseExpense + generalExpense + payrollExpense)}
          </p>
        </div>

        <div className="bg-white p-5 rounded-xl border border-gray-200 shadow-sm">
          <span className="text-xs font-bold uppercase text-gray-400">
            Balance Operativo Estimado
          </span>
          <p
            className={`text-2xl font-extrabold mt-1 ${
              operatingMargin >= 0 ? 'text-emerald-700' : 'text-red-600'
            }`}
          >
            {formatMXN(operatingMargin)}
          </p>
        </div>

        <div className="bg-white p-5 rounded-xl border border-gray-200 shadow-sm">
          <span className="text-xs font-bold uppercase text-gray-400">
            Índice de Asistencia Taller
          </span>
          <p className="text-2xl font-extrabold text-blue-700 mt-1">
            {attendanceRate}%
          </p>
        </div>
      </div>

      <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
        <div className="p-4 border-b border-gray-200">
          <h3 className="font-bold text-gray-900 flex items-center gap-2">
            <Tag className="w-4 h-4 text-[#714B67]" />
            Rentabilidad y Margen Bruto por Modelo de Sombrero
          </h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-sm">
            <thead>
              <tr className="bg-gray-50 border-b border-gray-200 text-xs uppercase text-gray-500 font-bold">
                <th className="py-3 px-4">Modelo de Sombrero</th>
                <th className="py-3 px-4 text-right">Costo Fabricación</th>
                <th className="py-3 px-4 text-right">Precio Venta</th>
                <th className="py-3 px-4 text-right">Utilidad x Pieza</th>
                <th className="py-3 px-4 text-center">Margen %</th>
                <th className="py-3 px-4 text-right">Valor en Almacén</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {finishedHats.map((hat) => {
                const profit = hat.price - hat.cost;
                const marginPct =
                  hat.price > 0 ? Math.round((profit / hat.price) * 100) : 0;
                return (
                  <tr key={hat.id} className="hover:bg-gray-50">
                    <td className="py-3 px-4 font-bold text-gray-900">
                      {hat.name}{' '}
                      <span className="text-xs font-normal text-gray-400">
                        ({hat.color})
                      </span>
                    </td>
                    <td className="py-3 px-4 text-right text-gray-600">
                      {formatMXN(hat.cost)}
                    </td>
                    <td className="py-3 px-4 text-right font-semibold text-gray-900">
                      {formatMXN(hat.price)}
                    </td>
                    <td className="py-3 px-4 text-right font-bold text-emerald-700">
                      {formatMXN(profit)}
                    </td>
                    <td className="py-3 px-4 text-center">
                      <span className="bg-emerald-100 text-emerald-800 font-bold text-xs px-2.5 py-0.5 rounded-full">
                        {marginPct}%
                      </span>
                    </td>
                    <td className="py-3 px-4 text-right font-bold text-gray-800">
                      {formatMXN(hat.cost * hat.stock)}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
