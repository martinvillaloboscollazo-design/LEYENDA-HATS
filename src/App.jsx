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

const SHARED_DOC_PATH = ['artifacts', cloudAppId, 'public', 'data', 'erp_state', 'leyenda_hats_main'];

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

const INITIAL_ATTENDANCE = [];

const INITIAL_PAYROLLS = [];

const INITIAL_LOANS = [];

const formatMXN = (amount) =>
  new Intl.NumberFormat('es-MX', {
    style: 'currency',
    currency: 'MXN'
  }).format(amount || 0);

const IVA_RATE = 0.16;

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

  const [loans, setLoans] = useState(() => {
    const saved = localStorage.getItem('sombreros_erp_loans_v1');
    return saved ? JSON.parse(saved) : INITIAL_LOANS;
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

    const sharedDocRef = doc(db, SHARED_DOC_PATH[0], SHARED_DOC_PATH[1], SHARED_DOC_PATH[2], SHARED_DOC_PATH[3], SHARED_DOC_PATH[4], SHARED_DOC_PATH[5]);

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
          if (remoteData.loans) setLoans(remoteData.loans);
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
            loans,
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
    localStorage.setItem('sombreros_erp_loans_v1', JSON.stringify(loans));

    if (!db || !cloudUser || !hasLoadedInitialCloudRef.current) return;
    if (isRemoteUpdateRef.current) return;

    setCloudStatus('saving');
    const sharedDocRef = doc(db, SHARED_DOC_PATH[0], SHARED_DOC_PATH[1], SHARED_DOC_PATH[2], SHARED_DOC_PATH[3], SHARED_DOC_PATH[4], SHARED_DOC_PATH[5]);

    const timer = setTimeout(() => {
      setDoc(sharedDocRef, {
        inventory,
        sales,
        purchases,
        employees,
        payrolls,
        jobPositions,
        attendance,
        loans,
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
    loans,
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
    setLoans(INITIAL_LOANS);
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
      loans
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
          if (parsed.loans) setLoans(parsed.loans);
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
        return acc + sub * (1 + IVA_RATE);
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
        const base =
          emp.payType === 'Destajo / Pieza'
            ? emp.rate * ent.unitsWorked
            : (emp.rate / 6) * ent.unitsWorked;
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
      subtitle: 'Proveedores y Almacén',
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
              className="flex items-center gap-2 cursor-pointer"
            >
              <span className="font-bold tracking-wider text-base sm:text-lg flex items-center gap-1.5">
                <span className="bg-white text-[#714B67] px-2 py-0.5 rounded text-xs font-extrabold">
                  ERP
                </span>
                LEYENDA HATS
              </span>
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
            <div className="bg-white rounded-2xl p-6 sm:p-8 shadow-sm border border-gray-200/80 flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div>
                <p className="text-xs font-bold uppercase tracking-widest text-[#017E84] mb-1">
                  ERP Fábrica & Comercializadora de Sombreros
                </p>
                <h1 className="text-2xl sm:text-3xl font-extrabold text-gray-900">
                  LEYENDA HATS — Panel Central
                </h1>
                <p className="text-sm text-gray-500 mt-1">
                  Selecciona un módulo para gestionar almacén, ventas, compras, personal, nómina y aguinaldos.
                </p>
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
            notify={notify}
          />
        )}

        {activeApp === 'compras' && (
          <PurchasesModule
            purchases={purchases}
            setPurchases={setPurchases}
            inventory={inventory}
            setInventory={setInventory}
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
            employees={employees}
            payrolls={payrolls}
            attendance={attendance}
          />
        )}
      </main>
    </div>
  );
}

// ============================================================================
// MÓDULO 1: INVENTARIO (SOMBREROS TERMINADOS E INSUMOS DE TALLER)
// ============================================================================
function InventoryModule({ inventory, setInventory, notify }) {
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('Todos');
  const [showModal, setShowModal] = useState(false);
  const [editingItem, setEditingItem] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);

  const [formData, setFormData] = useState({
    sku: '',
    name: '',
    category: 'Sombrero Terminado',
    size: '58 (M)',
    color: '',
    cost: 0,
    price: 0,
    stock: 0,
    minStock: 5
  });

  const filteredItems = inventory.filter((item) => {
    const matchesSearch =
      item.name.toLowerCase().includes(search.toLowerCase()) ||
      item.sku.toLowerCase().includes(search.toLowerCase()) ||
      item.color.toLowerCase().includes(search.toLowerCase());
    const matchesCat =
      categoryFilter === 'Todos' || item.category === categoryFilter;
    return matchesSearch && matchesCat;
  });

  const openCreateModal = () => {
    setEditingItem(null);
    setFormData({
      sku: `SOM-${String(inventory.length + 1).padStart(3, '0')}`,
      name: '',
      category: 'Sombrero Terminado',
      size: '58 (M)',
      color: 'Negro',
      cost: 300,
      price: 690,
      stock: 10,
      minStock: 5
    });
    setShowModal(true);
  };

  const openEditModal = (item) => {
    setEditingItem(item);
    setFormData({ ...item });
    setShowModal(true);
  };

  const handleSave = (e) => {
    e.preventDefault();
    if (!formData.name.trim()) return;

    if (editingItem) {
      setInventory(
        inventory.map((it) =>
          it.id === editingItem.id ? { ...formData, id: editingItem.id } : it
        )
      );
      notify(`Producto "${formData.name}" actualizado.`);
    } else {
      const newItem = {
        ...formData,
        id: `ITEM-${Date.now()}`
      };
      setInventory([newItem, ...inventory]);
      notify(`"${formData.name}" agregado al inventario.`);
    }
    setShowModal(false);
  };

  const adjustStock = (id, delta) => {
    setInventory(
      inventory.map((item) => {
        if (item.id === id) {
          const nextStock = Math.max(0, item.stock + delta);
          return { ...item, stock: nextStock };
        }
        return item;
      })
    );
  };

  const confirmDelete = () => {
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
            Inventario de Sombreros e Insumos
          </h1>
          <p className="text-xs text-gray-500">
            Control de tallas, colores, campanas de lana, tafiletes y existencias mínimas.
          </p>
        </div>

        <button
          onClick={openCreateModal}
          className="bg-[#714B67] hover:bg-[#5c3c53] text-white px-4 py-2.5 rounded-lg text-sm font-semibold flex items-center justify-center gap-2 shadow-sm transition-colors"
        >
          <Plus className="w-4 h-4" />
          <span>Nuevo Producto / Insumo</span>
        </button>
      </div>

      <div className="bg-white p-4 rounded-xl border border-gray-200 shadow-sm flex flex-col md:flex-row gap-3 justify-between">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-gray-400 absolute left-3 top-3" />
          <input
            type="text"
            placeholder="Buscar por modelo de sombrero, SKU o color..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-9 pr-4 py-2 text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#714B67]"
          />
        </div>

        <div className="flex gap-2 overflow-x-auto pb-1 md:pb-0">
          {['Todos', 'Sombrero Terminado', 'Materia Prima / Insumo'].map((cat) => (
            <button
              key={cat}
              onClick={() => setCategoryFilter(cat)}
              className={`px-3 py-2 rounded-lg text-xs font-semibold whitespace-nowrap transition-colors ${
                categoryFilter === cat
                  ? 'bg-[#017E84] text-white'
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
                <th className="py-3 px-4">SKU / Modelo</th>
                <th className="py-3 px-4">Categoría</th>
                <th className="py-3 px-4">Talla / Color</th>
                <th className="py-3 px-4 text-right">Costo Prod.</th>
                <th className="py-3 px-4 text-right">Precio Venta</th>
                <th className="py-3 px-4 text-center">Existencia</th>
                <th className="py-3 px-4 text-right">Acciones</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {filteredItems.map((item) => {
                const isLow = item.stock <= item.minStock;
                return (
                  <tr key={item.id} className="hover:bg-gray-50/80 transition-colors">
                    <td className="py-3 px-4">
                      <p className="font-bold text-gray-900">{item.name}</p>
                      <p className="text-xs text-gray-400 font-mono">{item.sku}</p>
                    </td>
                    <td className="py-3 px-4">
                      <span
                        className={`text-xs font-semibold px-2.5 py-1 rounded-full ${
                          item.category === 'Sombrero Terminado'
                            ? 'bg-purple-100 text-[#714B67]'
                            : 'bg-amber-100 text-amber-800'
                        }`}
                      >
                        {item.category}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-xs text-gray-600">
                      <span className="font-semibold">{item.size}</span> • {item.color}
                    </td>
                    <td className="py-3 px-4 text-right font-medium text-gray-700">
                      {formatMXN(item.cost)}
                    </td>
                    <td className="py-3 px-4 text-right font-bold text-gray-900">
                      {item.price > 0 ? formatMXN(item.price) : '—'}
                    </td>
                    <td className="py-3 px-4">
                      <div className="flex items-center justify-center gap-2">
                        <button
                          onClick={() => adjustStock(item.id, -1)}
                          className="w-7 h-7 rounded bg-gray-100 hover:bg-gray-200 font-bold text-gray-700 flex items-center justify-center"
                          title="Restar 1 unidad"
                        >
                          -
                        </button>
                        <span
                          className={`min-w-[3.2rem] text-center font-extrabold px-2 py-1 rounded-md text-xs ${
                            isLow
                              ? 'bg-red-100 text-red-700'
                              : 'bg-emerald-100 text-emerald-800'
                          }`}
                        >
                          {item.stock} uds
                        </span>
                        <button
                          onClick={() => adjustStock(item.id, 1)}
                          className="w-7 h-7 rounded bg-gray-100 hover:bg-gray-200 font-bold text-gray-700 flex items-center justify-center"
                          title="Sumar 1 unidad"
                        >
                          +
                        </button>
                      </div>
                    </td>
                    <td className="py-3 px-4 text-right">
                      <div className="inline-flex items-center gap-1">
                        <button
                          onClick={() => openEditModal(item)}
                          className="p-2 text-gray-500 hover:text-[#017E84] rounded-lg hover:bg-gray-100"
                          title="Editar"
                        >
                          <Edit3 className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => setDeleteTarget(item)}
                          className="p-2 text-gray-500 hover:text-red-600 rounded-lg hover:bg-gray-100"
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

      {showModal && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-xl max-w-lg w-full p-6 shadow-2xl max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b pb-3 mb-4">
              <h3 className="text-lg font-bold text-gray-900">
                {editingItem ? 'Editar Producto' : 'Registrar Nuevo Producto / Insumo'}
              </h3>
              <button
                onClick={() => setShowModal(false)}
                className="text-gray-400 hover:text-gray-600"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSave} className="space-y-4 text-sm">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-gray-700 mb-1">
                    Código SKU
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.sku}
                    onChange={(e) =>
                      setFormData({ ...formData, sku: e.target.value })
                    }
                    className="w-full border border-gray-300 rounded-lg px-3 py-2"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-gray-700 mb-1">
                    Categoría
                  </label>
                  <select
                    value={formData.category}
                    onChange={(e) =>
                      setFormData({ ...formData, category: e.target.value })
                    }
                    className="w-full border border-gray-300 rounded-lg px-3 py-2"
                  >
                    <option value="Sombrero Terminado">Sombrero Terminado</option>
                    <option value="Materia Prima / Insumo">
                      Materia Prima / Insumo
                    </option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block font-semibold text-gray-700 mb-1">
                  Nombre del Modelo o Insumo
                </label>
                <input
                  type="text"
                  required
                  placeholder="Ej. Sombrero Vaquero Bangora Copa Alta"
                  value={formData.name}
                  onChange={(e) =>
                    setFormData({ ...formData, name: e.target.value })
                  }
                  className="w-full border border-gray-300 rounded-lg px-3 py-2"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-gray-700 mb-1">
                    Talla / Medida
                  </label>
                  <input
                    type="text"
                    placeholder="Ej. 58 (M) o Única"
                    value={formData.size}
                    onChange={(e) =>
                      setFormData({ ...formData, size: e.target.value })
                    }
                    className="w-full border border-gray-300 rounded-lg px-3 py-2"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-gray-700 mb-1">
                    Color / Acabado
                  </label>
                  <input
                    type="text"
                    placeholder="Ej. Negro, Hueso, Camel"
                    value={formData.color}
                    onChange={(e) =>
                      setFormData({ ...formData, color: e.target.value })
                    }
                    className="w-full border border-gray-300 rounded-lg px-3 py-2"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div>
                  <label className="block font-semibold text-gray-700 mb-1">
                    Costo ($ MXN)
                  </label>
                  <input
                    type="number"
                    min="0"
                    step="0.01"
                    value={formData.cost}
                    onChange={(e) =>
                      setFormData({ ...formData, cost: Number(e.target.value) })
                    }
                    className="w-full border border-gray-300 rounded-lg px-3 py-2"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-gray-700 mb-1">
                    Precio Venta
                  </label>
                  <input
                    type="number"
                    min="0"
                    step="0.01"
                    value={formData.price}
                    onChange={(e) =>
                      setFormData({ ...formData, price: Number(e.target.value) })
                    }
                    className="w-full border border-gray-300 rounded-lg px-3 py-2"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-gray-700 mb-1">
                    Stock Actual
                  </label>
                  <input
                    type="number"
                    min="0"
                    value={formData.stock}
                    onChange={(e) =>
                      setFormData({ ...formData, stock: Number(e.target.value) })
                    }
                    className="w-full border border-gray-300 rounded-lg px-3 py-2"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-gray-700 mb-1">
                    Stock Mínimo
                  </label>
                  <input
                    type="number"
                    min="0"
                    value={formData.minStock}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        minStock: Number(e.target.value)
                      })
                    }
                    className="w-full border border-gray-300 rounded-lg px-3 py-2"
                  />
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-3 border-t">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="px-4 py-2 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-lg font-medium"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-[#714B67] hover:bg-[#5c3c53] text-white rounded-lg font-semibold"
                >
                  Guardar en Inventario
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
              ¿Eliminar {deleteTarget.name}?
            </h3>
            <p className="text-sm text-gray-600 mb-4">
              Esta acción quitará el artículo del catálogo de inventario.
            </p>
            <div className="flex justify-end gap-2">
              <button
                onClick={() => setDeleteTarget(null)}
                className="px-3 py-1.5 text-sm bg-gray-100 rounded-lg"
              >
                Cancelar
              </button>
              <button
                onClick={confirmDelete}
                className="px-3 py-1.5 text-sm bg-red-600 text-white rounded-lg font-semibold"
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
// MÓDULO 2: VENTAS (COTIZACIONES, PEDIDOS Y DESCUENTO AUTOMÁTICO DE STOCK)
// ============================================================================
function SalesModule({ sales, setSales, inventory, setInventory, notify }) {
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [showNewModal, setShowNewModal] = useState(false);

  const sellableHats = inventory.filter(
    (it) => it.category === 'Sombrero Terminado' || it.price > 0
  );

  const [newCustomer, setNewCustomer] = useState('');
  const [newContact, setNewContact] = useState('');
  const [newNotes, setNewNotes] = useState('');
  const [newItems, setNewItems] = useState([
    { productId: sellableHats[0]?.id || '', qty: 6, unitPrice: sellableHats[0]?.price || 0 }
  ]);

  const handleOpenNewOrder = () => {
    const first = sellableHats[0];
    setNewCustomer('');
    setNewContact('');
    setNewNotes('');
    setNewItems(
      first ? [{ productId: first.id, qty: 6, unitPrice: first.price }] : []
    );
    setShowNewModal(true);
  };

  const addLineItem = () => {
    const first = sellableHats[0];
    if (!first) return;
    setNewItems([
      ...newItems,
      { productId: first.id, qty: 1, unitPrice: first.price }
    ]);
  };

  const updateLineItem = (idx, field, value) => {
    const updated = [...newItems];
    if (field === 'productId') {
      const prod = inventory.find((p) => p.id === value);
      updated[idx] = {
        ...updated[idx],
        productId: value,
        unitPrice: prod ? prod.price : 0
      };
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
    if (!newCustomer.trim() || newItems.length === 0) return;

    const orderId = `SO-2026-${String(sales.length + 1).padStart(3, '0')}`;
    const created = {
      id: orderId,
      customer: newCustomer,
      contact: newContact,
      date: new Date().toISOString().slice(0, 10),
      status: 'Cotización',
      notes: newNotes,
      items: newItems
    };
    setSales([created, ...sales]);
    setShowNewModal(false);
    setSelectedOrder(created);
    notify(`Cotización ${orderId} creada para ${newCustomer}.`);
  };

  const advanceOrderStatus = (order) => {
    if (order.status === 'Cotización') {
      for (const line of order.items) {
        const prod = inventory.find((p) => p.id === line.productId);
        if (!prod || prod.stock < line.qty) {
          notify(
            `Stock insuficiente de "${prod?.name || 'producto'}". Disponibles: ${prod?.stock || 0} uds.`,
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

  return (
    <div className="space-y-5">
      <div className="bg-white p-4 rounded-xl border border-gray-200 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold text-gray-900">
            Ventas y Pedidos de Sombreros
          </h1>
          <p className="text-xs text-gray-500">
            Flujo comercial: Cotización → Pedido Confirmado (descuenta almacén) → Entregado / Pagado.
          </p>
        </div>

        <button
          onClick={handleOpenNewOrder}
          className="bg-[#017E84] hover:bg-[#016368] text-white px-4 py-2.5 rounded-lg text-sm font-semibold flex items-center justify-center gap-2 shadow-sm"
        >
          <Plus className="w-4 h-4" />
          <span>Nueva Cotización / Pedido</span>
        </button>
      </div>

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
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {sales.map((order) => {
                  const subtotal = order.items.reduce(
                    (s, it) => s + it.qty * it.unitPrice,
                    0
                  );
                  const total = subtotal * (1 + IVA_RATE);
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
                <button
                  onClick={() => window.print()}
                  title="Imprimir Nota de Venta"
                  className="p-2 bg-gray-100 hover:bg-gray-200 rounded-lg text-gray-700"
                >
                  <Printer className="w-4 h-4" />
                </button>
              </div>

              <div className="space-y-2">
                <p className="text-xs font-bold uppercase text-gray-400">
                  Sombreros en el Pedido
                </p>
                {selectedOrder.items.map((line, i) => {
                  const prod = inventory.find((p) => p.id === line.productId);
                  return (
                    <div
                      key={i}
                      className="flex items-center justify-between text-sm bg-gray-50 p-2.5 rounded-lg"
                    >
                      <div>
                        <p className="font-semibold text-gray-800">
                          {prod?.name || 'Artículo'}
                        </p>
                        <p className="text-xs text-gray-500">
                          {line.qty} uds × {formatMXN(line.unitPrice)}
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
                const iva = sub * IVA_RATE;
                const tot = sub + iva;
                return (
                  <div className="border-t pt-3 space-y-1 text-sm">
                    <div className="flex justify-between text-gray-600">
                      <span>Subtotal:</span>
                      <span>{formatMXN(sub)}</span>
                    </div>
                    <div className="flex justify-between text-gray-600">
                      <span>IVA (16%):</span>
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
                    <span>Registrar Entrega y Pago Completo</span>
                  </button>
                )}
                {selectedOrder.status === 'Entregado / Pagado' && (
                  <div className="text-center py-2 bg-emerald-50 text-emerald-700 font-bold text-xs rounded-lg border border-emerald-200">
                    ✓ Operación Cerrada y Pagada
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </div>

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
                    Cliente o Sombrerería *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="Ej. Sombreros del Norte S.A."
                    value={newCustomer}
                    onChange={(e) => setNewCustomer(e.target.value)}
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
                    value={newContact}
                    onChange={(e) => setNewContact(e.target.value)}
                    className="w-full border border-gray-300 rounded-lg px-3 py-2"
                  />
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between mb-2">
                  <label className="font-semibold text-gray-700">
                    Modelos Solicitados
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
                  {newItems.map((line, idx) => (
                    <div
                      key={idx}
                      className="grid grid-cols-12 gap-2 items-center bg-gray-50 p-2 rounded-lg"
                    >
                      <select
                        value={line.productId}
                        onChange={(e) =>
                          updateLineItem(idx, 'productId', e.target.value)
                        }
                        className="col-span-6 border border-gray-300 rounded-md px-2 py-1.5 text-xs"
                      >
                        {sellableHats.map((p) => (
                          <option key={p.id} value={p.id}>
                            {p.name} (Disp: {p.stock})
                          </option>
                        ))}
                      </select>
                      <input
                        type="number"
                        min="1"
                        value={line.qty}
                        onChange={(e) =>
                          updateLineItem(idx, 'qty', e.target.value)
                        }
                        className="col-span-2 border border-gray-300 rounded-md px-2 py-1.5 text-xs text-center"
                        placeholder="Cant."
                      />
                      <input
                        type="number"
                        min="0"
                        value={line.unitPrice}
                        onChange={(e) =>
                          updateLineItem(idx, 'unitPrice', e.target.value)
                        }
                        className="col-span-3 border border-gray-300 rounded-md px-2 py-1.5 text-xs text-right"
                        placeholder="Precio"
                      />
                      <button
                        type="button"
                        onClick={() => removeLineItem(idx)}
                        className="col-span-1 text-red-500 hover:text-red-700 flex justify-center"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  ))}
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
    </div>
  );
}

// ============================================================================
// MÓDULO 3: COMPRAS (PROVEEDORES DE INSUMOS Y ENTRADA AUTOMÁTICA AL ALMACÉN)
// ============================================================================
function PurchasesModule({
  purchases,
  setPurchases,
  inventory,
  setInventory,
  notify
}) {
  const [showModal, setShowModal] = useState(false);
  const [supplier, setSupplier] = useState('');
  const [poItems, setPoItems] = useState([
    { productId: inventory[0]?.id || '', qty: 20, unitCost: inventory[0]?.cost || 0 }
  ]);

  const handleOpenPO = () => {
    const first = inventory[0];
    setSupplier('');
    setPoItems(
      first ? [{ productId: first.id, qty: 20, unitCost: first.cost }] : []
    );
    setShowModal(true);
  };

  const addPoLine = () => {
    const first = inventory[0];
    if (!first) return;
    setPoItems([...poItems, { productId: first.id, qty: 10, unitCost: first.cost }]);
  };

  const updatePoLine = (idx, field, val) => {
    const copy = [...poItems];
    if (field === 'productId') {
      const prod = inventory.find((p) => p.id === val);
      copy[idx] = { ...copy[idx], productId: val, unitCost: prod ? prod.cost : 0 };
    } else {
      copy[idx] = { ...copy[idx], [field]: Number(val) };
    }
    setPoItems(copy);
  };

  const createPO = (e) => {
    e.preventDefault();
    if (!supplier.trim()) return;
    const id = `PO-2026-${String(purchases.length + 1).padStart(3, '0')}`;
    const created = {
      id,
      supplier,
      date: new Date().toISOString().slice(0, 10),
      status: 'Orden Enviada',
      items: poItems
    };
    setPurchases([created, ...purchases]);
    setShowModal(false);
    notify(`Orden de Compra ${id} enviada a ${supplier}.`);
  };

  const receiveMerchandise = (po) => {
    if (po.status === 'Recibido') return;
    const nextInventory = inventory.map((item) => {
      const line = po.items.find((l) => l.productId === item.id);
      if (line) {
        return {
          ...item,
          stock: item.stock + line.qty,
          cost: line.unitCost > 0 ? line.unitCost : item.cost
        };
      }
      return item;
    });
    setInventory(nextInventory);
    setPurchases(
      purchases.map((p) => (p.id === po.id ? { ...p, status: 'Recibido' } : p))
    );
    notify(`Mercancía de ${po.id} ingresada al inventario.`);
  };

  return (
    <div className="space-y-5">
      <div className="bg-white p-4 rounded-xl border border-gray-200 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold text-gray-900">
            Compras y Abastecimiento de Taller
          </h1>
          <p className="text-xs text-gray-500">
            Compra de campanas de lana, palma, tafiletes, toquillas y surtido de maquila.
          </p>
        </div>

        <button
          onClick={handleOpenPO}
          className="bg-[#714B67] hover:bg-[#5c3c53] text-white px-4 py-2.5 rounded-lg text-sm font-semibold flex items-center justify-center gap-2 shadow-sm"
        >
          <Plus className="w-4 h-4" />
          <span>Nueva Orden de Compra</span>
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {purchases.map((po) => {
          const subtotal = po.items.reduce(
            (sum, it) => sum + it.qty * it.unitCost,
            0
          );
          const total = subtotal * (1 + IVA_RATE);
          return (
            <div
              key={po.id}
              className="bg-white rounded-xl border border-gray-200 shadow-sm p-5 flex flex-col justify-between space-y-4"
            >
              <div>
                <div className="flex items-center justify-between mb-2">
                  <span className="font-bold text-sm text-[#714B67]">{po.id}</span>
                  <span
                    className={`text-xs font-bold px-2.5 py-1 rounded-full ${
                      po.status === 'Recibido'
                        ? 'bg-emerald-100 text-emerald-700'
                        : 'bg-amber-100 text-amber-800'
                    }`}
                  >
                    {po.status}
                  </span>
                </div>
                <h3 className="font-extrabold text-gray-900 text-base">
                  {po.supplier}
                </h3>
                <p className="text-xs text-gray-500 mb-3">Fecha: {po.date}</p>

                <div className="space-y-1.5 border-t border-b py-2.5 text-xs">
                  {po.items.map((line, i) => {
                    const prod = inventory.find((p) => p.id === line.productId);
                    return (
                      <div key={i} className="flex justify-between">
                        <span className="text-gray-700">
                          <strong>{line.qty}x</strong> {prod?.name || 'Insumo'}
                        </span>
                        <span className="font-semibold text-gray-900">
                          {formatMXN(line.qty * line.unitCost)}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>

              <div className="flex items-center justify-between pt-1">
                <div>
                  <span className="text-xs text-gray-500 block">Total c/IVA:</span>
                  <span className="text-lg font-extrabold text-gray-900">
                    {formatMXN(total)}
                  </span>
                </div>

                {po.status === 'Orden Enviada' ? (
                  <button
                    onClick={() => receiveMerchandise(po)}
                    className="bg-[#017E84] hover:bg-[#016368] text-white px-4 py-2 rounded-lg text-xs font-bold flex items-center gap-1.5 shadow"
                  >
                    <CheckCircle2 className="w-4 h-4" />
                    <span>Recibir Mercancía (+Stock)</span>
                  </button>
                ) : (
                  <span className="text-xs font-semibold text-emerald-700">
                    ✓ Ingresado a Almacén
                  </span>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {showModal && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-xl max-w-xl w-full p-6 shadow-2xl max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b pb-3 mb-4">
              <h3 className="text-lg font-bold text-gray-900">
                Crear Orden de Compra a Proveedor
              </h3>
              <button
                onClick={() => setShowModal(false)}
                className="text-gray-400 hover:text-gray-600"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={createPO} className="space-y-4 text-sm">
              <div>
                <label className="block font-semibold text-gray-700 mb-1">
                  Nombre del Proveedor *
                </label>
                <input
                  type="text"
                  required
                  placeholder="Ej. Fieltros y Campanas de San Francisco"
                  value={supplier}
                  onChange={(e) => setSupplier(e.target.value)}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2"
                />
              </div>

              <div>
                <div className="flex items-center justify-between mb-2">
                  <label className="font-semibold text-gray-700">
                    Insumos / Artículos a Solicitar
                  </label>
                  <button
                    type="button"
                    onClick={addPoLine}
                    className="text-xs font-bold text-[#714B67] hover:underline"
                  >
                    + Agregar Fila
                  </button>
                </div>

                <div className="space-y-2">
                  {poItems.map((line, idx) => (
                    <div
                      key={idx}
                      className="grid grid-cols-12 gap-2 items-center bg-gray-50 p-2 rounded-lg"
                    >
                      <select
                        value={line.productId}
                        onChange={(e) =>
                          updatePoLine(idx, 'productId', e.target.value)
                        }
                        className="col-span-6 border border-gray-300 rounded-md px-2 py-1.5 text-xs"
                      >
                        {inventory.map((p) => (
                          <option key={p.id} value={p.id}>
                            {p.name}
                          </option>
                        ))}
                      </select>
                      <input
                        type="number"
                        min="1"
                        value={line.qty}
                        onChange={(e) => updatePoLine(idx, 'qty', e.target.value)}
                        className="col-span-3 border border-gray-300 rounded-md px-2 py-1.5 text-xs text-center"
                        placeholder="Cant."
                      />
                      <input
                        type="number"
                        min="0"
                        step="0.01"
                        value={line.unitCost}
                        onChange={(e) =>
                          updatePoLine(idx, 'unitCost', e.target.value)
                        }
                        className="col-span-3 border border-gray-300 rounded-md px-2 py-1.5 text-xs text-right"
                        placeholder="Costo Unit."
                      />
                    </div>
                  ))}
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-3 border-t">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="px-4 py-2 bg-gray-100 rounded-lg text-gray-700 font-medium"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-[#714B67] text-white rounded-lg font-semibold"
                >
                  Emitir Orden de Compra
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
// MÓDULO 4: PERSONAL Y CATÁLOGO DE PUESTOS DE TALLER
// ============================================================================
function EmployeesModule({
  employees,
  setEmployees,
  jobPositions,
  setJobPositions,
  notify
}) {
  const [subTab, setSubTab] = useState('empleados');
  const [showEmpModal, setShowEmpModal] = useState(false);
  const [editingEmp, setEditingEmp] = useState(null);
  const [deleteEmpTarget, setDeleteEmpTarget] = useState(null);

  const [empForm, setEmpForm] = useState({
    name: '',
    positionId: jobPositions[0]?.id || '',
    role: jobPositions[0]?.title || '',
    department: jobPositions[0]?.department || 'Producción / Taller',
    payType: 'Sueldo Fijo Semanal',
    rate: 2500,
    hireDate: '2026-01-15',
    phone: '',
    status: 'Activo'
  });

  const [showPosModal, setShowPosModal] = useState(false);
  const [editingPos, setEditingPos] = useState(null);
  const [deletePosTarget, setDeletePosTarget] = useState(null);
  const [posForm, setPosForm] = useState({
    title: '',
    department: 'Producción / Taller',
    defaultPayType: 'Sueldo Fijo Semanal',
    defaultRate: 2500,
    description: ''
  });

  const openNewEmpModal = () => {
    const defaultPos = jobPositions[0];
    setEditingEmp(null);
    setEmpForm({
      name: '',
      positionId: defaultPos?.id || '',
      role: defaultPos?.title || '',
      department: defaultPos?.department || 'Producción / Taller',
      payType: defaultPos?.defaultPayType || 'Sueldo Fijo Semanal',
      rate: defaultPos?.defaultRate || 2500,
      hireDate: new Date().toISOString().slice(0, 10),
      phone: '',
      status: 'Activo'
    });
    setShowEmpModal(true);
  };

  const openEditEmpModal = (emp) => {
    setEditingEmp(emp);
    setEmpForm({
      ...emp,
      hireDate: emp.hireDate || '2025-01-01',
      positionId: emp.positionId || ''
    });
    setShowEmpModal(true);
  };

  const handleSelectPositionInEmpForm = (posId) => {
    const foundPos = jobPositions.find((p) => p.id === posId);
    if (foundPos) {
      setEmpForm({
        ...empForm,
        positionId: foundPos.id,
        role: foundPos.title,
        department: foundPos.department,
        payType: foundPos.defaultPayType,
        rate: foundPos.defaultRate
      });
    } else {
      setEmpForm({ ...empForm, positionId: '' });
    }
  };

  const handleSaveEmp = (e) => {
    e.preventDefault();
    if (!empForm.name.trim()) return;

    if (editingEmp) {
      setEmployees(
        employees.map((item) =>
          item.id === editingEmp.id ? { ...empForm, id: editingEmp.id } : item
        )
      );
      notify(`Ficha de ${empForm.name} actualizada.`);
    } else {
      const created = {
        ...empForm,
        id: `EMP-${String(employees.length + 1).padStart(2, '0')}`
      };
      setEmployees([...employees, created]);
      notify(`${empForm.name} dado de alta en Leyenda Hats.`);
    }
    setShowEmpModal(false);
  };

  const toggleStatus = (id) => {
    setEmployees(
      employees.map((e) =>
        e.id === id
          ? { ...e, status: e.status === 'Activo' ? 'Inactivo' : 'Activo' }
          : e
      )
    );
  };

  const confirmDeleteEmp = () => {
    if (!deleteEmpTarget) return;
    setEmployees(employees.filter((e) => e.id !== deleteEmpTarget.id));
    notify(`Trabajador ${deleteEmpTarget.name} eliminado del padrón.`);
    setDeleteEmpTarget(null);
  };

  const openNewPosModal = () => {
    setEditingPos(null);
    setPosForm({
      title: '',
      department: 'Producción / Taller',
      defaultPayType: 'Sueldo Fijo Semanal',
      defaultRate: 2600,
      description: ''
    });
    setShowPosModal(true);
  };

  const openEditPosModal = (pos) => {
    setEditingPos(pos);
    setPosForm({ ...pos });
    setShowPosModal(true);
  };

  const handleSavePos = (e) => {
    e.preventDefault();
    if (!posForm.title.trim()) return;

    if (editingPos) {
      setJobPositions(
        jobPositions.map((p) =>
          p.id === editingPos.id ? { ...posForm, id: editingPos.id } : p
        )
      );
      notify(`Puesto "${posForm.title}" actualizado.`);
    } else {
      const created = {
        ...posForm,
        id: `POS-${String(jobPositions.length + 1).padStart(2, '0')}`
      };
      setJobPositions([...jobPositions, created]);
      notify(`Puesto "${posForm.title}" agregado al catálogo.`);
    }
    setShowPosModal(false);
  };

  const confirmDeletePos = () => {
    if (!deletePosTarget) return;
    setJobPositions(jobPositions.filter((p) => p.id !== deletePosTarget.id));
    notify(`Puesto "${deletePosTarget.title}" eliminado.`);
    setDeletePosTarget(null);
  };

  return (
    <div className="space-y-5">
      <div className="bg-white p-4 rounded-xl border border-gray-200 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold text-gray-900">
            Directorio de Personal y Puestos — Leyenda Hats
          </h1>
          <p className="text-xs text-gray-500">
            Administra trabajadores, fechas de ingreso (antigüedad para aguinaldo) y catálogo de puestos.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <div className="inline-flex bg-gray-100 p-1 rounded-lg border border-gray-200">
            <button
              onClick={() => setSubTab('empleados')}
              className={`px-3 py-1.5 rounded-md text-xs sm:text-sm font-semibold transition-all ${
                subTab === 'empleados'
                  ? 'bg-[#2C7A7B] text-white shadow-sm'
                  : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              Trabajadores ({employees.length})
            </button>
            <button
              onClick={() => setSubTab('puestos')}
              className={`px-3 py-1.5 rounded-md text-xs sm:text-sm font-semibold transition-all ${
                subTab === 'puestos'
                  ? 'bg-[#714B67] text-white shadow-sm'
                  : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              Catálogo de Puestos ({jobPositions.length})
            </button>
          </div>

          {subTab === 'empleados' ? (
            <button
              onClick={openNewEmpModal}
              className="bg-[#2C7A7B] hover:bg-[#236364] text-white px-4 py-2 rounded-lg text-sm font-semibold flex items-center justify-center gap-2 shadow-sm"
            >
              <Plus className="w-4 h-4" />
              <span>Alta de Trabajador</span>
            </button>
          ) : (
            <button
              onClick={openNewPosModal}
              className="bg-[#714B67] hover:bg-[#5c3c53] text-white px-4 py-2 rounded-lg text-sm font-semibold flex items-center justify-center gap-2 shadow-sm"
            >
              <Plus className="w-4 h-4" />
              <span>Nuevo Puesto</span>
            </button>
          )}
        </div>
      </div>

      {subTab === 'empleados' && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {employees.map((emp) => (
            <div
              key={emp.id}
              className="bg-white rounded-xl border border-gray-200 shadow-sm p-5 flex flex-col justify-between space-y-4"
            >
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-center gap-3">
                  <div className="w-11 h-11 rounded-full bg-[#714B67] text-white font-bold flex items-center justify-center text-base shrink-0">
                    {emp.name
                      .split(' ')
                      .slice(0, 2)
                      .map((n) => n[0])
                      .join('')}
                  </div>
                  <div>
                    <h3 className="font-bold text-gray-900">{emp.name}</h3>
                    <p className="text-xs font-medium text-[#017E84]">{emp.role}</p>
                    <p className="text-[11px] text-gray-400">
                      {emp.department} • Ingreso: {emp.hireDate || '2025-01-01'}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-1">
                  <button
                    onClick={() => openEditEmpModal(emp)}
                    title="Editar trabajador"
                    className="p-1.5 text-gray-400 hover:text-[#017E84] hover:bg-gray-100 rounded-lg"
                  >
                    <Edit3 className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => setDeleteEmpTarget(emp)}
                    title="Eliminar trabajador"
                    className="p-1.5 text-gray-400 hover:text-red-600 hover:bg-gray-100 rounded-lg"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>

              <div className="bg-gray-50 p-3 rounded-lg text-xs space-y-1">
                <div className="flex justify-between">
                  <span className="text-gray-500">Esquema de Pago:</span>
                  <span className="font-semibold text-gray-800">{emp.payType}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-500">Tabulador:</span>
                  <span className="font-bold text-gray-900">
                    {formatMXN(emp.rate)}{' '}
                    {emp.payType === 'Destajo / Pieza' ? '/ sombrero' : '/ semana'}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-500">Teléfono:</span>
                  <span className="text-gray-700">{emp.phone || 'N/A'}</span>
                </div>
              </div>

              <div className="flex items-center justify-between pt-1">
                <span
                  className={`text-xs font-bold px-2.5 py-1 rounded-full ${
                    emp.status === 'Activo'
                      ? 'bg-emerald-100 text-emerald-700'
                      : 'bg-gray-200 text-gray-600'
                  }`}
                >
                  {emp.status}
                </span>
                <button
                  onClick={() => toggleStatus(emp.id)}
                  className="text-xs font-semibold text-gray-600 hover:text-[#714B67] underline"
                >
                  {emp.status === 'Activo' ? 'Dar de baja temporal' : 'Reactivar'}
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {subTab === 'puestos' && (
        <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="bg-gray-50 border-b border-gray-200 text-xs uppercase text-gray-500 font-bold">
                  <th className="py-3 px-4">Puesto / Especialidad</th>
                  <th className="py-3 px-4">Área / Departamento</th>
                  <th className="py-3 px-4">Esquema Base</th>
                  <th className="py-3 px-4 text-right">Tabulador Sugerido</th>
                  <th className="py-3 px-4 text-center">Personal Asignado</th>
                  <th className="py-3 px-4 text-right">Acciones</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {jobPositions.map((pos) => {
                  const assignedCount = employees.filter(
                    (e) => e.role === pos.title || e.positionId === pos.id
                  ).length;
                  return (
                    <tr key={pos.id} className="hover:bg-gray-50">
                      <td className="py-3 px-4">
                        <p className="font-bold text-gray-900 flex items-center gap-1.5">
                          <Briefcase className="w-4 h-4 text-[#714B67]" />
                          {pos.title}
                        </p>
                        <p className="text-xs text-gray-500">{pos.description}</p>
                      </td>
                      <td className="py-3 px-4 text-xs font-medium text-gray-700">
                        {pos.department}
                      </td>
                      <td className="py-3 px-4">
                        <span
                          className={`text-xs font-semibold px-2.5 py-0.5 rounded-full ${
                            pos.defaultPayType === 'Destajo / Pieza'
                              ? 'bg-purple-100 text-[#714B67]'
                              : 'bg-teal-100 text-[#017E84]'
                          }`}
                        >
                          {pos.defaultPayType}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-right font-bold text-gray-900">
                        {formatMXN(pos.defaultRate)}{' '}
                        <span className="text-xs font-normal text-gray-500">
                          {pos.defaultPayType === 'Destajo / Pieza' ? '/ pza' : '/ sem'}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-center">
                        <span className="bg-gray-100 text-gray-800 font-bold text-xs px-2.5 py-1 rounded-full">
                          {assignedCount}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-right">
                        <div className="inline-flex items-center gap-1">
                          <button
                            onClick={() => openEditPosModal(pos)}
                            className="p-2 text-gray-500 hover:text-[#017E84] rounded-lg hover:bg-gray-100"
                            title="Editar puesto"
                          >
                            <Edit3 className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => setDeletePosTarget(pos)}
                            className="p-2 text-gray-500 hover:text-red-600 rounded-lg hover:bg-gray-100"
                            title="Eliminar puesto"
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
      )}

      {showEmpModal && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-xl max-w-md w-full p-6 shadow-2xl max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b pb-3 mb-4">
              <h3 className="text-lg font-bold text-gray-900">
                {editingEmp ? 'Editar Ficha de Trabajador' : 'Registrar Trabajador'}
              </h3>
              <button
                onClick={() => setShowEmpModal(false)}
                className="text-gray-400 hover:text-gray-600"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveEmp} className="space-y-4 text-sm">
              <div>
                <label className="block font-semibold text-gray-700 mb-1">
                  Nombre Completo *
                </label>
                <input
                  type="text"
                  required
                  placeholder="Ej. Juan Carlos Hernández"
                  value={empForm.name}
                  onChange={(e) =>
                    setEmpForm({ ...empForm, name: e.target.value })
                  }
                  className="w-full border border-gray-300 rounded-lg px-3 py-2"
                />
              </div>

              <div>
                <label className="block font-semibold text-gray-700 mb-1">
                  Seleccionar Puesto del Catálogo
                </label>
                <select
                  value={empForm.positionId}
                  onChange={(e) => handleSelectPositionInEmpForm(e.target.value)}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 bg-gray-50"
                >
                  <option value="">-- Puesto personalizado --</option>
                  {jobPositions.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.title} ({p.department})
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-gray-700 mb-1">
                    Nombre del Puesto *
                  </label>
                  <input
                    type="text"
                    required
                    value={empForm.role}
                    onChange={(e) =>
                      setEmpForm({ ...empForm, role: e.target.value })
                    }
                    className="w-full border border-gray-300 rounded-lg px-3 py-2"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-gray-700 mb-1">
                    Área / Departamento
                  </label>
                  <input
                    type="text"
                    value={empForm.department}
                    onChange={(e) =>
                      setEmpForm({ ...empForm, department: e.target.value })
                    }
                    className="w-full border border-gray-300 rounded-lg px-3 py-2"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-gray-700 mb-1">
                    Esquema de Pago
                  </label>
                  <select
                    value={empForm.payType}
                    onChange={(e) =>
                      setEmpForm({ ...empForm, payType: e.target.value })
                    }
                    className="w-full border border-gray-300 rounded-lg px-3 py-2"
                  >
                    <option value="Sueldo Fijo Semanal">Sueldo Fijo Semanal</option>
                    <option value="Destajo / Pieza">Destajo / Pieza</option>
                  </select>
                </div>
                <div>
                  <label className="block font-semibold text-gray-700 mb-1">
                    {empForm.payType === 'Destajo / Pieza'
                      ? 'Tarifa x Pieza ($)'
                      : 'Sueldo Semanal ($)'}
                  </label>
                  <input
                    type="number"
                    min="0"
                    step="0.01"
                    required
                    value={empForm.rate}
                    onChange={(e) =>
                      setEmpForm({ ...empForm, rate: Number(e.target.value) })
                    }
                    className="w-full border border-gray-300 rounded-lg px-3 py-2"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-gray-700 mb-1">
                    Fecha de Ingreso *
                  </label>
                  <input
                    type="date"
                    required
                    value={empForm.hireDate}
                    onChange={(e) =>
                      setEmpForm({ ...empForm, hireDate: e.target.value })
                    }
                    className="w-full border border-gray-300 rounded-lg px-3 py-2"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-gray-700 mb-1">
                    Teléfono
                  </label>
                  <input
                    type="text"
                    placeholder="476-000-0000"
                    value={empForm.phone}
                    onChange={(e) =>
                      setEmpForm({ ...empForm, phone: e.target.value })
                    }
                    className="w-full border border-gray-300 rounded-lg px-3 py-2"
                  />
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-3 border-t">
                <button
                  type="button"
                  onClick={() => setShowEmpModal(false)}
                  className="px-4 py-2 bg-gray-100 rounded-lg text-gray-700 font-medium"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-[#2C7A7B] text-white rounded-lg font-semibold"
                >
                  Guardar Trabajador
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {showPosModal && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-xl max-w-md w-full p-6 shadow-2xl">
            <div className="flex items-center justify-between border-b pb-3 mb-4">
              <h3 className="text-lg font-bold text-gray-900">
                {editingPos ? 'Editar Puesto' : 'Nuevo Puesto de Taller / Oficina'}
              </h3>
              <button
                onClick={() => setShowPosModal(false)}
                className="text-gray-400 hover:text-gray-600"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSavePos} className="space-y-4 text-sm">
              <div>
                <label className="block font-semibold text-gray-700 mb-1">
                  Nombre del Puesto *
                </label>
                <input
                  type="text"
                  required
                  placeholder="Ej. Cortador de Ala y Ribete"
                  value={posForm.title}
                  onChange={(e) =>
                    setPosForm({ ...posForm, title: e.target.value })
                  }
                  className="w-full border border-gray-300 rounded-lg px-3 py-2"
                />
              </div>

              <div>
                <label className="block font-semibold text-gray-700 mb-1">
                  Área / Departamento
                </label>
                <select
                  value={posForm.department}
                  onChange={(e) =>
                    setPosForm({ ...posForm, department: e.target.value })
                  }
                  className="w-full border border-gray-300 rounded-lg px-3 py-2"
                >
                  <option value="Producción / Taller">Producción / Taller</option>
                  <option value="Confección">Confección</option>
                  <option value="Acabados">Acabados</option>
                  <option value="Comercial / Almacén">Comercial / Almacén</option>
                  <option value="Administración">Administración</option>
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-gray-700 mb-1">
                    Esquema Base
                  </label>
                  <select
                    value={posForm.defaultPayType}
                    onChange={(e) =>
                      setPosForm({ ...posForm, defaultPayType: e.target.value })
                    }
                    className="w-full border border-gray-300 rounded-lg px-3 py-2"
                  >
                    <option value="Sueldo Fijo Semanal">Sueldo Fijo Semanal</option>
                    <option value="Destajo / Pieza">Destajo / Pieza</option>
                  </select>
                </div>
                <div>
                  <label className="block font-semibold text-gray-700 mb-1">
                    Tabulador Base ($)
                  </label>
                  <input
                    type="number"
                    min="0"
                    step="0.01"
                    required
                    value={posForm.defaultRate}
                    onChange={(e) =>
                      setPosForm({
                        ...posForm,
                        defaultRate: Number(e.target.value)
                      })
                    }
                    className="w-full border border-gray-300 rounded-lg px-3 py-2"
                  />
                </div>
              </div>

              <div>
                <label className="block font-semibold text-gray-700 mb-1">
                  Descripción de Actividades
                </label>
                <input
                  type="text"
                  placeholder="Ej. Recorte de falda con plantilla y lijado"
                  value={posForm.description}
                  onChange={(e) =>
                    setPosForm({ ...posForm, description: e.target.value })
                  }
                  className="w-full border border-gray-300 rounded-lg px-3 py-2"
                />
              </div>

              <div className="flex justify-end gap-2 pt-3 border-t">
                <button
                  type="button"
                  onClick={() => setShowPosModal(false)}
                  className="px-4 py-2 bg-gray-100 rounded-lg text-gray-700 font-medium"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-[#714B67] text-white rounded-lg font-semibold"
                >
                  Guardar Puesto
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {deleteEmpTarget && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-xl max-w-sm w-full p-5 shadow-2xl">
            <h3 className="font-bold text-gray-900 mb-2">
              ¿Eliminar a {deleteEmpTarget.name}?
            </h3>
            <p className="text-sm text-gray-600 mb-4">
              Se eliminará este trabajador de la lista de personal.
            </p>
            <div className="flex justify-end gap-2">
              <button
                onClick={() => setDeleteEmpTarget(null)}
                className="px-3 py-1.5 text-sm bg-gray-100 rounded-lg"
              >
                Cancelar
              </button>
              <button
                onClick={confirmDeleteEmp}
                className="px-3 py-1.5 text-sm bg-red-600 text-white rounded-lg font-semibold"
              >
                Eliminar
              </button>
            </div>
          </div>
        </div>
      )}

      {deletePosTarget && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-xl max-w-sm w-full p-5 shadow-2xl">
            <h3 className="font-bold text-gray-900 mb-2">
              ¿Eliminar el puesto "{deletePosTarget.title}"?
            </h3>
            <p className="text-sm text-gray-600 mb-4">
              Los trabajadores que ya tienen este puesto conservarán su ficha.
            </p>
            <div className="flex justify-end gap-2">
              <button
                onClick={() => setDeletePosTarget(null)}
                className="px-3 py-1.5 text-sm bg-gray-100 rounded-lg"
              >
                Cancelar
              </button>
              <button
                onClick={confirmDeletePos}
                className="px-3 py-1.5 text-sm bg-red-600 text-white rounded-lg font-semibold"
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
// MÓDULO 5: CONTROL DE ASISTENCIA DIARIA Y RESUMEN SEMANAL
// ============================================================================
function AttendanceModule({ attendance, setAttendance, employees, notify }) {
  const getTodayStr = () => {
    const now = new Date();
    const offset = now.getTimezoneOffset() * 60000;
    return new Date(now.getTime() - offset).toISOString().slice(0, 10);
  };

  const [selectedDate, setSelectedDate] = useState(getTodayStr);
  const [viewMode, setViewMode] = useState('diario');

  const shiftDate = (days) => {
    const base = new Date(`${selectedDate}T12:00:00`);
    base.setDate(base.getDate() + days);
    const offset = base.getTimezoneOffset() * 60000;
    setSelectedDate(new Date(base.getTime() - offset).toISOString().slice(0, 10));
  };

  const formatDateSpanish = (dateStr) => {
    const d = new Date(`${dateStr}T12:00:00`);
    if (isNaN(d.getTime())) return dateStr;
    return d.toLocaleDateString('es-MX', {
      weekday: 'long',
      day: '2-digit',
      month: 'short',
      year: 'numeric'
    });
  };

  const activeEmployees = employees.filter((e) => e.status === 'Activo');

  const getRecord = (employeeId, dateStr) => {
    return attendance.find(
      (a) => a.employeeId === employeeId && a.date === dateStr
    );
  };

  const setEmployeeAttendance = (employeeId, status, customCheckIn) => {
    const existing = getRecord(employeeId, selectedDate);
    const defaultCheckIn =
      status === 'Presente'
        ? '08:00'
        : status === 'Retardo'
        ? '08:25'
        : '';

    const nextRecord = {
      id: existing ? existing.id : `ATT-${Date.now()}-${employeeId}`,
      employeeId,
      date: selectedDate,
      status,
      checkIn:
        customCheckIn !== undefined
          ? customCheckIn
          : existing?.checkIn && status !== 'Falta' && status !== 'Permiso'
          ? existing.checkIn
          : defaultCheckIn,
      notes: existing?.notes || ''
    };

    if (existing) {
      setAttendance(
        attendance.map((a) => (a.id === existing.id ? nextRecord : a))
      );
    } else {
      setAttendance([...attendance, nextRecord]);
    }
  };

  const updateCheckInTime = (employeeId, newTime) => {
    const existing = getRecord(employeeId, selectedDate);
    if (!existing) {
      setEmployeeAttendance(employeeId, 'Presente', newTime);
      return;
    }
    setAttendance(
      attendance.map((a) =>
        a.id === existing.id ? { ...a, checkIn: newTime } : a
      )
    );
  };

  const markAllPresentToday = () => {
    let nextList = [...attendance];
    activeEmployees.forEach((emp) => {
      const idx = nextList.findIndex(
        (a) => a.employeeId === emp.id && a.date === selectedDate
      );
      if (idx >= 0) {
        nextList[idx] = {
          ...nextList[idx],
          status: 'Presente',
          checkIn: nextList[idx].checkIn || '08:00'
        };
      } else {
        nextList.push({
          id: `ATT-${Date.now()}-${emp.id}`,
          employeeId: emp.id,
          date: selectedDate,
          status: 'Presente',
          checkIn: '08:00',
          notes: ''
        });
      }
    });
    setAttendance(nextList);
    notify(`Asistencia completa registrada para el día ${selectedDate}.`);
  };

  const weekDates = useMemo(() => {
    const base = new Date(`${selectedDate}T12:00:00`);
    const result = [];
    for (let i = 6; i >= 0; i--) {
      const d = new Date(base);
      d.setDate(base.getDate() - i);
      const offset = d.getTimezoneOffset() * 60000;
      result.push(new Date(d.getTime() - offset).toISOString().slice(0, 10));
    }
    return result;
  }, [selectedDate]);

  const dailyStats = useMemo(() => {
    let presentes = 0;
    let retardos = 0;
    let faltas = 0;
    let permisos = 0;
    activeEmployees.forEach((emp) => {
      const rec = getRecord(emp.id, selectedDate);
      if (!rec) return;
      if (rec.status === 'Presente') presentes++;
      else if (rec.status === 'Retardo') retardos++;
      else if (rec.status === 'Falta') faltas++;
      else if (rec.status === 'Permiso') permisos++;
    });
    return { presentes, retardos, faltas, permisos };
  }, [attendance, selectedDate, activeEmployees]);

  return (
    <div className="space-y-5">
      <div className="bg-white p-4 rounded-xl border border-gray-200 shadow-sm flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-gray-900">
            Registro de Asistencia — Leyenda Hats
          </h1>
          <p className="text-xs text-gray-500 capitalize">
            Fecha seleccionada: <strong className="text-[#714B67]">{formatDateSpanish(selectedDate)}</strong>
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="inline-flex bg-gray-100 p-1 rounded-lg border border-gray-200">
            <button
              onClick={() => setViewMode('diario')}
              className={`px-3 py-1.5 rounded-md text-xs sm:text-sm font-semibold transition-all ${
                viewMode === 'diario'
                  ? 'bg-[#714B67] text-white shadow-sm'
                  : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              Pase de Lista Diario
            </button>
            <button
              onClick={() => setViewMode('resumen')}
              className={`px-3 py-1.5 rounded-md text-xs sm:text-sm font-semibold transition-all ${
                viewMode === 'resumen'
                  ? 'bg-[#017E84] text-white shadow-sm'
                  : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              Resumen Semanal (7 días)
            </button>
          </div>

          <div className="flex items-center gap-1 bg-gray-50 border border-gray-300 rounded-lg p-1">
            <button
              type="button"
              onClick={() => shiftDate(-1)}
              title="Día anterior"
              className="px-2 py-1 text-xs font-bold text-gray-700 hover:bg-gray-200 rounded"
            >
              ◀ Ant.
            </button>
            <div className="flex items-center gap-1 px-1.5">
              <Calendar className="w-3.5 h-3.5 text-[#714B67]" />
              <input
                type="date"
                value={selectedDate}
                onChange={(e) => e.target.value && setSelectedDate(e.target.value)}
                className="text-xs sm:text-sm font-bold text-gray-800 bg-transparent focus:outline-none"
              />
            </div>
            <button
              type="button"
              onClick={() => shiftDate(1)}
              title="Día siguiente"
              className="px-2 py-1 text-xs font-bold text-gray-700 hover:bg-gray-200 rounded"
            >
              Sig. ▶
            </button>
            <button
              type="button"
              onClick={() => setSelectedDate(getTodayStr())}
              className="ml-1 px-2.5 py-1 text-xs font-bold bg-[#714B67] text-white rounded hover:bg-[#5c3c53]"
            >
              Hoy
            </button>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <div className="bg-white p-3.5 rounded-xl border border-gray-200 shadow-sm">
          <span className="text-xs font-bold text-emerald-700 uppercase">Presentes</span>
          <p className="text-2xl font-extrabold text-gray-900 mt-1">
            {dailyStats.presentes} / {activeEmployees.length}
          </p>
        </div>
        <div className="bg-white p-3.5 rounded-xl border border-gray-200 shadow-sm">
          <span className="text-xs font-bold text-amber-600 uppercase">Retardos</span>
          <p className="text-2xl font-extrabold text-gray-900 mt-1">
            {dailyStats.retardos}
          </p>
        </div>
        <div className="bg-white p-3.5 rounded-xl border border-gray-200 shadow-sm">
          <span className="text-xs font-bold text-red-600 uppercase">Faltas</span>
          <p className="text-2xl font-extrabold text-gray-900 mt-1">
            {dailyStats.faltas}
          </p>
        </div>
        <div className="bg-white p-3.5 rounded-xl border border-gray-200 shadow-sm">
          <span className="text-xs font-bold text-blue-600 uppercase">Permisos</span>
          <p className="text-2xl font-extrabold text-gray-900 mt-1">
            {dailyStats.permisos}
          </p>
        </div>
      </div>

      {viewMode === 'diario' && (
        <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
          <div className="p-4 border-b border-gray-200 flex flex-col sm:flex-row sm:items-center justify-between gap-2 bg-gray-50/70">
            <span className="text-sm font-bold text-gray-800">
              Pase de Lista: {formatDateSpanish(selectedDate)}
            </span>
            <button
              onClick={markAllPresentToday}
              className="bg-emerald-600 hover:bg-emerald-700 text-white px-3.5 py-2 rounded-lg text-xs font-bold flex items-center justify-center gap-1.5 shadow-sm"
            >
              <CheckCircle2 className="w-4 h-4" />
              <span>Marcar Todos Presentes Hoy</span>
            </button>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="bg-gray-50 border-b border-gray-200 text-xs uppercase text-gray-500 font-bold">
                  <th className="py-3 px-4">Trabajador</th>
                  <th className="py-3 px-4">Puesto / Área</th>
                  <th className="py-3 px-4 text-center">Hora Entrada</th>
                  <th className="py-3 px-4 text-center">Estatus de Asistencia</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {activeEmployees.map((emp) => {
                  const rec = getRecord(emp.id, selectedDate);
                  const currentStatus = rec?.status || 'Sin registro';
                  return (
                    <tr key={emp.id} className="hover:bg-gray-50">
                      <td className="py-3 px-4 font-bold text-gray-900">
                        {emp.name}
                      </td>
                      <td className="py-3 px-4 text-xs text-gray-600">
                        {emp.role}
                      </td>
                      <td className="py-3 px-4 text-center">
                        {currentStatus === 'Presente' ||
                        currentStatus === 'Retardo' ? (
                          <div className="inline-flex items-center gap-1 border border-gray-300 rounded px-2 py-1 bg-white">
                            <Clock className="w-3.5 h-3.5 text-gray-400" />
                            <input
                              type="time"
                              value={rec?.checkIn || '08:00'}
                              onChange={(e) =>
                                updateCheckInTime(emp.id, e.target.value)
                              }
                              className="text-xs font-semibold text-gray-800 focus:outline-none"
                            />
                          </div>
                        ) : (
                          <span className="text-xs text-gray-400">—</span>
                        )}
                      </td>
                      <td className="py-3 px-4">
                        <div className="flex flex-wrap items-center justify-center gap-1.5">
                          {[
                            {
                              label: 'Presente',
                              activeClass: 'bg-emerald-600 text-white border-emerald-600'
                            },
                            {
                              label: 'Retardo',
                              activeClass: 'bg-amber-500 text-white border-amber-500'
                            },
                            {
                              label: 'Falta',
                              activeClass: 'bg-red-600 text-white border-red-600'
                            },
                            {
                              label: 'Permiso',
                              activeClass: 'bg-blue-600 text-white border-blue-600'
                            }
                          ].map((btn) => {
                            const isActive = currentStatus === btn.label;
                            return (
                              <button
                                key={btn.label}
                                onClick={() =>
                                  setEmployeeAttendance(emp.id, btn.label)
                                }
                                className={`px-2.5 py-1.5 rounded-lg text-xs font-bold border transition-all ${
                                  isActive
                                    ? btn.activeClass
                                    : 'bg-white text-gray-600 border-gray-300 hover:bg-gray-100'
                                }`}
                              >
                                {btn.label}
                              </button>
                            );
                          })}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {viewMode === 'resumen' && (
        <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
          <div className="p-4 border-b border-gray-200 bg-gray-50/70">
            <span className="text-sm font-bold text-gray-800">
              Sábana de Asistencia (Últimos 7 días hasta {selectedDate})
            </span>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-gray-50 border-b border-gray-200 uppercase text-gray-500 font-bold">
                  <th className="py-3 px-4">Trabajador</th>
                  {weekDates.map((d) => (
                    <th key={d} className="py-3 px-2 text-center">
                      {d.slice(5)}
                    </th>
                  ))}
                  <th className="py-3 px-3 text-center text-emerald-700">Asist.</th>
                  <th className="py-3 px-3 text-center text-red-600">Faltas</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {activeEmployees.map((emp) => {
                  let countPres = 0;
                  let countFaltas = 0;
                  return (
                    <tr key={emp.id} className="hover:bg-gray-50">
                      <td className="py-3 px-4 font-bold text-gray-900">
                        {emp.name}
                      </td>
                      {weekDates.map((d) => {
                        const r = getRecord(emp.id, d);
                        if (r?.status === 'Presente' || r?.status === 'Retardo')
                          countPres++;
                        if (r?.status === 'Falta') countFaltas++;
                        return (
                          <td key={d} className="py-3 px-2 text-center">
                            {!r ? (
                              <span className="text-gray-300">·</span>
                            ) : r.status === 'Presente' ? (
                              <span className="inline-block w-6 h-6 leading-6 rounded-full bg-emerald-100 text-emerald-800 font-bold">
                                P
                              </span>
                            ) : r.status === 'Retardo' ? (
                              <span className="inline-block w-6 h-6 leading-6 rounded-full bg-amber-100 text-amber-800 font-bold">
                                R
                              </span>
                            ) : r.status === 'Falta' ? (
                              <span className="inline-block w-6 h-6 leading-6 rounded-full bg-red-100 text-red-700 font-bold">
                                F
                              </span>
                            ) : (
                              <span className="inline-block w-6 h-6 leading-6 rounded-full bg-blue-100 text-blue-700 font-bold">
                                J
                              </span>
                            )}
                          </td>
                        );
                      })}
                      <td className="py-3 px-3 text-center font-extrabold text-emerald-700">
                        {countPres}
                      </td>
                      <td className="py-3 px-3 text-center font-extrabold text-red-600">
                        {countFaltas}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}

// ============================================================================
// MÓDULO 6: NÓMINA SEMANAL (SUELDO + DESTAJO) Y CÁLCULO DE AGUINALDO (LFT MÉXICO)
// ============================================================================
function PayrollModule({
  payrolls,
  setPayrolls,
  employees,
  attendance,
  loans,
  setLoans,
  notify
}) {
  const [payrollTab, setPayrollTab] = useState('semanal');
  const [selectedPayrollId, setSelectedPayrollId] = useState(
    payrolls[payrolls.length - 1]?.id || ''
  );
  const [receiptModal, setReceiptModal] = useState(null);

  const [showNewWeekModal, setShowNewWeekModal] = useState(false);
  const [weekStartInput, setWeekStartInput] = useState('');
  const [weekEndInput, setWeekEndInput] = useState('');
  const [weekLabelInput, setWeekLabelInput] = useState('');
  const [deletePayrollTarget, setDeletePayrollTarget] = useState(null);

  const [aguinaldoYear, setAguinaldoYear] = useState(new Date().getFullYear());
  const [aguinaldoOverrides, setAguinaldoOverrides] = useState({});
  const [aguinaldoReceiptModal, setAguinaldoReceiptModal] = useState(null);

  const currentPayroll =
    payrolls.find((p) => p.id === selectedPayrollId) || payrolls[payrolls.length - 1];

  const toLocalISO = (d) => {
    const offset = d.getTimezoneOffset() * 60000;
    return new Date(d.getTime() - offset).toISOString().slice(0, 10);
  };

  const getISOWeekNumber = (dateObj) => {
    const d = new Date(Date.UTC(dateObj.getFullYear(), dateObj.getMonth(), dateObj.getDate()));
    const dayNum = d.getUTCDay() || 7;
    d.setUTCDate(d.getUTCDate() + 4 - dayNum);
    const yearStart = new Date(Date.UTC(d.getUTCFullYear(), 0, 1));
    return Math.ceil((((d - yearStart) / 86400000) + 1) / 7);
  };

  const buildPeriodLabel = (startStr, endStr) => {
    const s = new Date(`${startStr}T12:00:00`);
    const e = new Date(`${endStr}T12:00:00`);
    if (isNaN(s.getTime()) || isNaN(e.getTime())) return `${startStr} al ${endStr}`;
    const wk = getISOWeekNumber(s);
    const sFmt = s.toLocaleDateString('es-MX', { day: '2-digit', month: 'short' });
    const eFmt = e.toLocaleDateString('es-MX', { day: '2-digit', month: 'short', year: 'numeric' });
    return `Semana ${wk} (${sFmt} al ${eFmt})`;
  };

  const openNewWeekModal = () => {
    let startDate = new Date();
    if (currentPayroll?.endDate) {
      startDate = new Date(`${currentPayroll.endDate}T12:00:00`);
      startDate.setDate(startDate.getDate() + 1);
    } else {
      const day = startDate.getDay();
      const diffToMonday = day === 0 ? -6 : 1 - day;
      startDate.setDate(startDate.getDate() + diffToMonday);
    }
    const endDate = new Date(startDate);
    // Semana laboral estándar de Lunes a Sábado (6 días, pago el Sábado)
    endDate.setDate(startDate.getDate() + 5);

    const startStr = toLocalISO(startDate);
    const endStr = toLocalISO(endDate);
    setWeekStartInput(startStr);
    setWeekEndInput(endStr);
    setWeekLabelInput(buildPeriodLabel(startStr, endStr));
    setShowNewWeekModal(true);
  };

  const handleWeekDatesChange = (newStart, newEnd) => {
    setWeekStartInput(newStart);
    setWeekEndInput(newEnd);
    if (newStart && newEnd) {
      setWeekLabelInput(buildPeriodLabel(newStart, newEnd));
    }
  };

  const handleCreateNewWeek = (e) => {
    e.preventDefault();
    if (!weekStartInput || !weekEndInput) return;
    const sObj = new Date(`${weekStartInput}T12:00:00`);
    const wkNum = getISOWeekNumber(sObj);
    const yearNum = sObj.getFullYear();
    const newId = `NOM-${yearNum}-W${String(wkNum).padStart(2, '0')}-${String(Date.now()).slice(-2)}`;
    const activeEmps = employees.filter((emp) => emp.status === 'Activo');

    const newPayroll = {
      id: newId,
      startDate: weekStartInput,
      endDate: weekEndInput,
      period: weekLabelInput.trim() || buildPeriodLabel(weekStartInput, weekEndInput),
      status: 'Borrador',
      entries: activeEmps.map((emp) => {
        const rangeAtt = attendance.filter(
          (a) => a.employeeId === emp.id && a.date >= weekStartInput && a.date <= weekEndInput
        );
        const attended = rangeAtt.filter(
          (a) => a.status === 'Presente' || a.status === 'Retardo'
        ).length;
        const faltas = rangeAtt.filter((a) => a.status === 'Falta').length;
        const dailyRate = emp.rate / 6;
        const absenceDeduction =
          emp.payType === 'Sueldo Fijo Semanal' && faltas > 0
            ? Math.round(faltas * dailyRate)
            : 0;

        const empActiveLoans = (loans || []).filter(
          (l) => l.employeeId === emp.id && l.status === 'Activo'
        );
        const loanDeduction = empActiveLoans.reduce((sum, l) => {
          const remaining = Math.max(0, l.totalAmount - l.paidAmount);
          if (l.fullOnSaturday !== false) return sum + remaining;
          return sum + Math.min(remaining, l.weeklyDeduction || remaining);
        }, 0);

        return {
          employeeId: emp.id,
          unitsWorked:
            emp.payType === 'Destajo / Pieza'
              ? 35
              : attended > 0
              ? Math.min(6, attended)
              : 6,
          bonus: 0,
          loanDeduction,
          deductions: absenceDeduction + loanDeduction
        };
      })
    };

    setPayrolls([...payrolls, newPayroll]);
    setSelectedPayrollId(newId);
    setShowNewWeekModal(false);
    notify(`Nómina "${newPayroll.period}" creada con el total de préstamos acumulados.`);
  };

  const handleConfirmDeletePayroll = () => {
    if (!deletePayrollTarget) return;
    const remaining = payrolls.filter((p) => p.id !== deletePayrollTarget.id);
    setPayrolls(remaining);
    if (selectedPayrollId === deletePayrollTarget.id) {
      setSelectedPayrollId(remaining[remaining.length - 1]?.id || '');
    }
    notify(`Semana "${deletePayrollTarget.period}" eliminada.`);
    setDeletePayrollTarget(null);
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
                empAtt.filter((a) => a.status === 'Presente' || a.status === 'Retardo')
                  .length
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
              return {
                ...ent,
                unitsWorked: attendedDays > 0 ? attendedDays : ent.unitsWorked,
                loanDeduction,
                deductions: Math.round(faltasCount * dailyRate) + loanDeduction
              };
            }
            return {
              ...ent,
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
        const baseAmount =
          emp.payType === 'Destajo / Pieza'
            ? emp.rate * entry.unitsWorked
            : (emp.rate / 6) * entry.unitsWorked;
        const netPay = baseAmount + (entry.bonus || 0) - (entry.deductions || 0);

        const empAtt = attendance.filter((a) => {
          if (a.employeeId !== emp.id) return false;
          if (currentPayroll.startDate && currentPayroll.endDate) {
            return a.date >= currentPayroll.startDate && a.date <= currentPayroll.endDate;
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
          baseAmount,
          netPay,
          attPresent,
          attFaltas
        };
      })
      .filter(Boolean);
  }, [currentPayroll, employees, attendance]);

  const totalWeeklyNet = computedRows.reduce((s, r) => s + r.netPay, 0);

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
    notify(`Nómina ${currentPayroll.period} aprobada y abonos de préstamos descontados.`);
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

        const hire = new Date(`${emp.hireDate || `${aguinaldoYear}-01-01`}T00:00:00`);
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
            Pago semanal por sueldo fijo o destajo y cálculo proporcional de aguinaldo anual (LFT).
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
              Selecciona el periodo semanal a consultar o dispersar:
            </div>
            <div className="flex flex-wrap items-center gap-2">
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
                        Días / Sombreros
                      </th>
                      <th className="py-3 px-4 text-right">Percepción Base</th>
                      <th className="py-3 px-4 text-right">Bono (+)</th>
                      <th className="py-3 px-4 text-right">Deducción (-)</th>
                      <th className="py-3 px-4 text-right">Neto a Pagar</th>
                      <th className="py-3 px-4 text-center">Recibo</th>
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
                            <input
                              type="number"
                              min="0"
                              disabled={!editable}
                              value={row.unitsWorked}
                              onChange={(e) =>
                                updateEntry(
                                  row.employeeId,
                                  'unitsWorked',
                                  e.target.value
                                )
                              }
                              className="w-16 border border-gray-300 rounded px-2 py-1 text-center font-semibold disabled:bg-gray-100"
                            />
                            <span className="text-[11px] text-gray-400 block">
                              {row.emp.payType === 'Destajo / Pieza'
                                ? 'sombreros'
                                : 'días'}
                            </span>
                          </td>
                          <td className="py-3 px-4 text-right font-medium text-gray-700">
                            {formatMXN(row.baseAmount)}
                          </td>
                          <td className="py-3 px-4 text-right">
                            <input
                              type="number"
                              min="0"
                              disabled={!editable}
                              value={row.bonus}
                              onChange={(e) =>
                                updateEntry(
                                  row.employeeId,
                                  'bonus',
                                  e.target.value
                                )
                              }
                              className="w-20 border border-gray-300 rounded px-2 py-1 text-right text-emerald-700 font-semibold disabled:bg-gray-100"
                            />
                          </td>
                          <td className="py-3 px-4 text-right">
                            <input
                              type="number"
                              min="0"
                              disabled={!editable}
                              value={row.deductions}
                              onChange={(e) =>
                                updateEntry(
                                  row.employeeId,
                                  'deductions',
                                  e.target.value
                                )
                              }
                              className="w-20 border border-gray-300 rounded px-2 py-1 text-right text-red-600 font-semibold disabled:bg-gray-100"
                            />
                            {row.loanDeduction > 0 && (
                              <span className="text-[10px] text-amber-700 font-semibold block mt-0.5">
                                Incluye {formatMXN(row.loanDeduction)} préstamo
                              </span>
                            )}
                          </td>
                          <td className="py-3 px-4 text-right font-extrabold text-gray-900">
                            {formatMXN(row.netPay)}
                          </td>
                          <td className="py-3 px-4 text-center">
                            <button
                              onClick={() =>
                                setReceiptModal({
                                  ...row,
                                  period: currentPayroll.period,
                                  status: currentPayroll.status
                                })
                              }
                              className="p-2 text-gray-600 hover:text-[#714B67] rounded-lg hover:bg-gray-100"
                              title="Ver Recibo de Nómina"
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

      {payrollTab === 'aguinaldo' && (
        <div className="space-y-4">
          <div className="bg-white p-4 rounded-xl border border-gray-200 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h2 className="font-bold text-gray-900 text-base">
                Proyección y Recibos de Aguinaldo Anual — Leyenda Hats
              </h2>
              <p className="text-xs text-gray-500">
                Cálculo automático conforme a la Ley Federal del Trabajo (mínimo 15 días de salario diario o parte proporcional según fecha de ingreso).
              </p>
            </div>

            <div className="flex items-center gap-3">
              <div className="flex items-center gap-2">
                <label className="text-xs font-bold text-gray-600">Ejercicio:</label>
                <select
                  value={aguinaldoYear}
                  onChange={(e) => setAguinaldoYear(Number(e.target.value))}
                  className="border border-gray-300 rounded-lg px-3 py-1.5 text-sm font-bold bg-gray-50"
                >
                  <option value={2025}>2025</option>
                  <option value={2026}>2026</option>
                  <option value={2027}>2027</option>
                </select>
              </div>

              <div className="bg-purple-50 border border-purple-200 px-3.5 py-2 rounded-lg text-right">
                <span className="text-[11px] font-bold text-[#714B67] block">
                  Total Aguinaldos {aguinaldoYear}
                </span>
                <span className="text-base font-extrabold text-gray-900">
                  {formatMXN(totalAguinaldoPayout)}
                </span>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-sm">
                <thead>
                  <tr className="bg-gray-50 border-b border-gray-200 text-xs uppercase text-gray-500 font-bold">
                    <th className="py-3 px-4">Trabajador / Ingreso</th>
                    <th className="py-3 px-4 text-right">Salario Diario ($)</th>
                    <th className="py-3 px-4 text-center">Días Trab. Año</th>
                    <th className="py-3 px-4 text-center">Días Prestación</th>
                    <th className="py-3 px-4 text-center">Días Proporc.</th>
                    <th className="py-3 px-4 text-right">Aguinaldo Neto</th>
                    <th className="py-3 px-4 text-center">Recibo</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {aguinaldoRows.map((row) => (
                    <tr key={row.emp.id} className="hover:bg-gray-50">
                      <td className="py-3 px-4">
                        <p className="font-bold text-gray-900">{row.emp.name}</p>
                        <p className="text-xs text-gray-500">
                          {row.emp.role} • Ingreso: {row.emp.hireDate || '2025-01-01'}
                        </p>
                      </td>
                      <td className="py-3 px-4 text-right">
                        <input
                          type="number"
                          min="0"
                          step="0.01"
                          value={Number(row.dailySalary.toFixed(2))}
                          onChange={(e) =>
                            updateAguinaldoField(
                              row.emp.id,
                              'dailySalary',
                              e.target.value
                            )
                          }
                          className="w-24 border border-gray-300 rounded px-2 py-1 text-right font-semibold text-gray-800"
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
                          className="w-20 border border-gray-300 rounded px-2 py-1 text-center font-semibold"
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
                          className="w-16 border border-gray-300 rounded px-2 py-1 text-center font-semibold text-[#714B67]"
                        />
                      </td>
                      <td className="py-3 px-4 text-center font-medium text-gray-700">
                        {row.proportionalDays.toFixed(2)} días
                      </td>
                      <td className="py-3 px-4 text-right font-extrabold text-[#2E8540]">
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
                          className="p-2 text-gray-600 hover:text-[#714B67] rounded-lg hover:bg-gray-100"
                          title="Imprimir Recibo de Aguinaldo"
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

      {receiptModal && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-xl max-w-md w-full p-6 shadow-2xl border border-gray-200">
            <div className="text-center border-b pb-3 mb-4">
              <p className="text-xs font-extrabold uppercase tracking-widest text-[#714B67]">
                LEYENDA HATS — FÁBRICA DE SOMBREROS
              </p>
              <h3 className="text-lg font-extrabold text-gray-900">
                Recibo de Nómina Semanal
              </h3>
              <p className="text-xs text-gray-500">{receiptModal.period}</p>
            </div>

            <div className="space-y-2 text-sm mb-4">
              <div className="flex justify-between">
                <span className="text-gray-500">Trabajador:</span>
                <span className="font-bold text-gray-900">
                  {receiptModal.emp.name}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-500">Puesto:</span>
                <span className="text-gray-800">{receiptModal.emp.role}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-500">Esquema:</span>
                <span className="text-gray-800">{receiptModal.emp.payType}</span>
              </div>
            </div>

            <div className="bg-gray-50 p-3.5 rounded-lg space-y-1.5 text-sm border">
              <div className="flex justify-between">
                <span>
                  Percepción Base ({receiptModal.unitsWorked}{' '}
                  {receiptModal.emp.payType === 'Destajo / Pieza'
                    ? 'pzas'
                    : 'días'}
                  ):
                </span>
                <span className="font-semibold">
                  {formatMXN(receiptModal.baseAmount)}
                </span>
              </div>
              <div className="flex justify-between text-emerald-700">
                <span>Bonos / Premios:</span>
                <span>+ {formatMXN(receiptModal.bonus)}</span>
              </div>
              <div className="flex justify-between text-red-600">
                <span>Deducciones / Faltas:</span>
                <span>- {formatMXN(receiptModal.deductions)}</span>
              </div>
              <div className="flex justify-between font-extrabold text-base text-gray-900 border-t pt-2 mt-1">
                <span>Neto Recibido:</span>
                <span>{formatMXN(receiptModal.netPay)}</span>
              </div>
            </div>

            <div className="mt-6 pt-6 border-t border-dashed text-center text-xs text-gray-400">
              Firma de Conformidad del Trabajador
            </div>

            <div className="flex justify-end gap-2 mt-5">
              <button
                onClick={() => window.print()}
                className="px-4 py-2 bg-[#714B67] text-white rounded-lg text-xs font-bold flex items-center gap-1.5"
              >
                <Printer className="w-3.5 h-3.5" /> Imprimir
              </button>
              <button
                onClick={() => setReceiptModal(null)}
                className="px-4 py-2 bg-gray-100 text-gray-700 rounded-lg text-xs font-bold"
              >
                Cerrar
              </button>
            </div>
          </div>
        </div>
      )}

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
                    onChange={(e) => handleWeekDatesChange(weekStartInput, e.target.value)}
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
                  Se tomarán automáticamente las asistencias y faltas registradas entre estas dos fechas.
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
                <span>{aguinaldoReceiptModal.proportionalDays.toFixed(2)} días</span>
              </div>
              <div className="flex justify-between font-extrabold text-base text-[#2E8540] border-t pt-2 mt-1">
                <span>Total Aguinaldo a Pagar:</span>
                <span>{formatMXN(aguinaldoReceiptModal.aguinaldoAmount)}</span>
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
            No hay préstamos acumulados en esta vista
          </p>
          <p className="text-xs text-gray-500">
            Cada préstamo o vale diario que registres se irá sumando al trabajador y se rebajará completo el sábado al generar la nómina.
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
                : 100;
            const advancesList = loan.advances || [
              { date: loan.date, amount: loan.totalAmount, concept: loan.concept }
            ];
            const saturdayDiscount =
              loan.fullOnSaturday !== false
                ? remaining
                : Math.min(remaining, loan.weeklyDeduction || remaining);

            return (
              <div
                key={loan.id}
                className="bg-white rounded-xl border border-gray-200 shadow-sm p-5 flex flex-col justify-between space-y-4"
              >
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <span className="text-xs font-bold text-amber-700">
                        {loan.id} • {advancesList.length}{' '}
                        {advancesList.length === 1 ? 'vale registrado' : 'vales acumulados'}
                      </span>
                      <h3 className="font-extrabold text-gray-900 text-base">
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
                        {loan.status === 'Liquidado' ? 'Liquidado' : 'Acumulado Semana'}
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
                  {existingLoanForSelectedEmp
                    ? 'Sumar a su Cuenta'
                    : 'Guardar Préstamo'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {paymentModalLoan && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-xl max-w-sm w-full p-6 shadow-2xl">
            <h3 className="text-base font-bold text-gray-900 mb-1">
              Registrar Abono Directo
            </h3>
            <p className="text-xs text-gray-500 mb-4">
              Saldo actual pendiente:{' '}
              <strong>
                {formatMXN(
                  paymentModalLoan.totalAmount - paymentModalLoan.paidAmount
                )}
              </strong>
            </p>
            <form onSubmit={handleConfirmDirectPayment} className="space-y-4 text-sm">
              <div>
                <label className="block font-semibold text-gray-700 mb-1">
                  Monto a Abonar ($ MXN)
                </label>
                <input
                  type="number"
                  min="1"
                  max={paymentModalLoan.totalAmount - paymentModalLoan.paidAmount}
                  step="0.01"
                  required
                  value={directPaymentAmount}
                  onChange={(e) => setDirectPaymentAmount(Number(e.target.value))}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 font-bold"
                />
              </div>
              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setPaymentModalLoan(null)}
                  className="px-3.5 py-2 bg-gray-100 rounded-lg text-xs font-semibold"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-3.5 py-2 bg-[#017E84] text-white rounded-lg text-xs font-semibold"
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
            <h3 className="text-base font-bold text-gray-900 mb-2">
              ¿Eliminar registro de préstamo?
            </h3>
            <p className="text-sm text-gray-600 mb-4">
              Se borrará el préstamo {deleteLoanTarget.id} y su historial de abonos.
            </p>
            <div className="flex justify-end gap-2">
              <button
                onClick={() => setDeleteLoanTarget(null)}
                className="px-3.5 py-2 text-xs font-semibold bg-gray-100 rounded-lg"
              >
                Cancelar
              </button>
              <button
                onClick={handleConfirmDeleteLoan}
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
// MÓDULO 7: REPORTES EJECUTIVOS (MARGEN POR SOMBRERO Y FLUJO DE CAJA)
// ============================================================================
function ReportsModule({
  inventory,
  sales,
  purchases,
  employees,
  payrolls,
  attendance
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

  const payrollExpense = payrolls.reduce((acc, p) => {
    const sumP = p.entries.reduce((s, ent) => {
      const emp = employees.find((e) => e.id === ent.employeeId);
      if (!emp) return s;
      const base =
        emp.payType === 'Destajo / Pieza'
          ? emp.rate * ent.unitsWorked
          : (emp.rate / 6) * ent.unitsWorked;
      return s + base + (ent.bonus || 0) - (ent.deductions || 0);
    }, 0);
    return acc + sumP;
  }, 0);

  const operatingMargin = incomeSubtotal - purchaseExpense - payrollExpense;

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
            Ingresos por Ventas (Sin IVA)
          </span>
          <p className="text-2xl font-extrabold text-[#017E84] mt-1">
            {formatMXN(incomeSubtotal)}
          </p>
        </div>

        <div className="bg-white p-5 rounded-xl border border-gray-200 shadow-sm">
          <span className="text-xs font-bold uppercase text-gray-400">
            Egresos (Insumos + Nómina)
          </span>
          <p className="text-2xl font-extrabold text-[#714B67] mt-1">
            {formatMXN(purchaseExpense + payrollExpense)}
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
