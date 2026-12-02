import type { Language } from './gym-data';
import type { OrderStatus, StoreCategory, TaskPriority, TaskStatus, WeekdayKey } from './platform-types';

export interface PlatformCopy {
  common: {
    backHome: string;
    portal: string;
    store: string;
    admin: string;
    login: string;
    logout: string;
    loading: string;
    save: string;
    cancel: string;
    delete: string;
    active: string;
    inactive: string;
    memberBadge: string;
    adminBadge: string;
    coachBadge: string;
    coachNav: string;
  };
  auth: {
    kicker: string;
    loginTitle: string;
    registerTitle: string;
    subtitle: string;
    tabLogin: string;
    tabRegister: string;
    socialDivider: string;
    googleBtn: string;
    facebookBtn: string;
    githubBtn: string;
    nameLabel: string;
    phoneLabel: string;
    goalLabel: string;
    emailLabel: string;
    passwordLabel: string;
    submitLogin: string;
    submitRegister: string;
    verifyTitle: string;
    verifyBody: string;
    verifyResend: string;
    verifyRefresh: string;
    verifySentNotice: string;
    providerDisabledNote: string;
  };
  gpay: {
    modalTitle: string;
    modalSubtitle: string;
    amountLabel: string;
    officialPayLabel: string;
    sandboxTitle: string;
    sandboxDesc: string;
    cardLabel: string;
    confirmTestPay: string;
    processing: string;
    successTitle: string;
  };
  portal: {
    title: string;
    subtitle: string;
    tabs: {
      overview: string;
      tasks: string;
      diet: string;
      workouts: string;
      payments: string;
    };
    subscriptionTitle: string;
    currentPlan: string;
    noPlan: string;
    renewsOn: string;
    payWithGPay: string;
    changePlanTitle: string;
    tasksTitle: string;
    tasksEmpty: string;
    dietTitle: string;
    dietEmpty: string;
    meals: {
      breakfast: string;
      lunch: string;
      snack: string;
      dinner: string;
      notes: string;
    };
    workoutsTitle: string;
    workoutsAdd: string;
    workoutForm: {
      title: string;
      muscleGroup: string;
      dayLabel: string;
      sets: string;
      reps: string;
      weightKg: string;
      notes: string;
      submit: string;
    };
    workoutsEmpty: string;
    paymentsTitle: string;
    paymentsEmpty: string;
  };
  store: {
    kicker: string;
    title: string;
    subtitle: string;
    lockedTitle: string;
    lockedDesc: string;
    lockedCta: string;
    allCategories: string;
    categories: Record<StoreCategory, string>;
    inStock: string;
    outOfStock: string;
    addToCart: string;
    cartTitle: string;
    cartEmpty: string;
    total: string;
    checkoutGPay: string;
    myOrdersTitle: string;
    myOrdersEmpty: string;
    orderSuccess: string;
  };
  admin: {
    kicker: string;
    coachKicker: string;
    title: string;
    coachTitle: string;
    subtitle: string;
    coachSubtitle: string;
    loginGateTitle: string;
    loginGateDesc: string;
    restrictedTitle: string;
    restrictedDesc: string;
    roleLabels: {
      member: string;
      coach: string;
      admin: string;
      owner: string;
    };
    assignRoleLabel: string;
    coachAthletesTab: string;
    coachReadOnlyNotice: string;
    memberWorkoutsTitle: string;
    tabs: {
      overview: string;
      clients: string;
      tasks: string;
      diets: string;
      store: string;
    };
    kpis: {
      clients: string;
      activeSubs: string;
      revenue: string;
      orders: string;
    };
    addClientTitle: string;
    assignTaskTitle: string;
    dietEditorTitle: string;
    seedCatalogBtn: string;
    addProductTitle: string;
    editProductBtn: string;
    saveProductBtn: string;
    productUpdated: string;
    ordersTitle: string;
    paymentsTitle: string;
    viewDetailBtn: string;
    dispatchedBadge: string;
    orderDetail: {
      backToOrders: string;
      printOrder: string;
      title: string;
      orderNumber: string;
      memberInfo: string;
      paymentInfo: string;
      dispatchProgress: string;
      productCol: string;
      qtyCol: string;
      unitPriceCol: string;
      subtotalCol: string;
      dispatchCol: string;
      dispatchedStatus: string;
      pendingDispatchStatus: string;
      markDispatched: string;
      unmarkDispatched: string;
      markAllDispatched: string;
      unmarkAll: string;
      dispatchNotesLabel: string;
      dispatchNotesPlaceholder: string;
      saveNotes: string;
      notesSaved: string;
      orderNotFound: string;
      totalPaid: string;
      dispatchedByLabel: string;
      receivedByLabel: string;
    };
  };
  weekdays: Record<WeekdayKey, string>;
  priorities: Record<TaskPriority, string>;
  taskStatuses: Record<TaskStatus, string>;
  orderStatuses: Record<OrderStatus, string>;
}

export const PLATFORM_COPY: Record<Language, PlatformCopy> = {
  es: {
    common: {
      backHome: 'Inicio',
      portal: 'Mi Portal',
      store: 'Tienda',
      admin: 'Admin',
      login: 'Iniciar Sesión',
      logout: 'Cerrar Sesión',
      loading: 'Cargando...',
      save: 'Guardar',
      cancel: 'Cancelar',
      delete: 'Eliminar',
      active: 'Activa',
      inactive: 'Inactiva',
      memberBadge: 'Miembro',
      adminBadge: 'Administrador',
      coachBadge: 'Coach',
      coachNav: 'Coach',
    },
    auth: {
      kicker: 'ACCESO DANKO GYM',
      loginTitle: 'INICIA SESIÓN EN TU CUENTA',
      registerTitle: 'CREA TU CUENTA DE MIEMBRO',
      subtitle:
        'Gestiona tu membresía con Google Pay, consulta tu dieta semanal, registra entrenamientos y compra en la tienda exclusiva.',
      tabLogin: 'Iniciar Sesión',
      tabRegister: 'Registrarse',
      socialDivider: 'O continúa con redes sociales',
      googleBtn: 'Continuar con Google',
      facebookBtn: 'Facebook',
      githubBtn: 'GitHub',
      nameLabel: 'Nombre completo',
      phoneLabel: 'Teléfono / WhatsApp',
      goalLabel: 'Objetivo principal',
      emailLabel: 'Correo electrónico',
      passwordLabel: 'Contraseña',
      submitLogin: 'Entrar al Portal',
      submitRegister: 'Crear Cuenta',
      verifyTitle: 'Verifica tu correo electrónico',
      verifyBody:
        'Enviamos un enlace de confirmación a tu correo. Haz clic en el enlace y luego presiona "Ya verifiqué" para activar tu cuenta.',
      verifyResend: 'Reenviar correo',
      verifyRefresh: 'Ya verifiqué',
      verifySentNotice: 'Correo de verificación enviado.',
      providerDisabledNote:
        'Si este proveedor social aún no está habilitado en Firebase Console, usa Google o correo y contraseña.',
    },
    gpay: {
      modalTitle: 'Pago seguro con Google Pay',
      modalSubtitle: 'Procesamiento instantáneo para suscripciones y tienda Danko Gym',
      amountLabel: 'Total a pagar',
      officialPayLabel: 'Pagar con Google Pay',
      sandboxTitle: 'Checkout de Prueba Google Pay (Modo Test)',
      sandboxDesc:
        'Tu navegador actual no tiene una billetera Google Wallet iniciada. Selecciona una tarjeta de prueba para completar la transacción en entorno TEST:',
      cardLabel: 'Método de prueba',
      confirmTestPay: 'Confirmar pago con Google Pay',
      processing: 'Procesando con Google Pay...',
      successTitle: 'Pago confirmado',
    },
    portal: {
      title: 'PORTAL DEL ATLETA',
      subtitle: 'Tu centro de control para suscripción, tareas del coach, dieta diaria y entrenamientos.',
      tabs: {
        overview: 'Resumen & Plan',
        tasks: 'Tareas',
        diet: 'Dieta Semanal',
        workouts: 'Entrenamientos',
        payments: 'Pagos',
      },
      subscriptionTitle: 'Estado de Membresía',
      currentPlan: 'Plan actual',
      noPlan: 'Sin membresía activa',
      renewsOn: 'Próxima renovación',
      payWithGPay: 'Activar o Renovar con Google Pay',
      changePlanTitle: 'Elegir o Actualizar Suscripción',
      tasksTitle: 'Tareas Asignadas por tu Coach',
      tasksEmpty: 'Aún no tienes tareas asignadas por el administrador.',
      dietTitle: 'Plan de Alimentación Diario (Lunes a Domingo)',
      dietEmpty: 'Tu entrenador aún no ha publicado tu dieta semanal.',
      meals: {
        breakfast: 'Desayuno',
        lunch: 'Almuerzo',
        snack: 'Merienda',
        dinner: 'Cena',
        notes: 'Indicaciones',
      },
      workoutsTitle: 'Mis Entrenamientos y Marcas',
      workoutsAdd: 'Registrar Ejercicio',
      workoutForm: {
        title: 'Ejercicio',
        muscleGroup: 'Grupo Muscular',
        dayLabel: 'Día',
        sets: 'Series',
        reps: 'Reps',
        weightKg: 'Peso (kg)',
        notes: 'Notas',
        submit: 'Guardar Ejercicio',
      },
      workoutsEmpty: 'Registra tu primer ejercicio para llevar control de cargas y series.',
      paymentsTitle: 'Historial de Pagos Google Pay',
      paymentsEmpty: 'No hay transacciones registradas todavía.',
    },
    store: {
      kicker: 'TIENDA EXCLUSIVA DE MIEMBROS',
      title: 'EQUIPAMIENTO Y SUPLEMENTACIÓN DANKO',
      subtitle: 'Productos oficiales disponibles únicamente para miembros registrados con pago directo por Google Pay.',
      lockedTitle: 'Tienda exclusiva para miembros activos',
      lockedDesc: 'Inicia sesión o regístrate en Danko Gym para desbloquear precios de miembro y comprar con Google Pay.',
      lockedCta: 'Iniciar Sesión para Comprar',
      allCategories: 'Todos',
      categories: {
        supplements: 'Suplementos',
        gear: 'Equipamiento',
        apparel: 'Indumentaria',
      },
      inStock: 'En stock',
      outOfStock: 'Agotado',
      addToCart: 'Agregar al Carrito',
      cartTitle: 'Tu Carrito',
      cartEmpty: 'Tu carrito está vacío.',
      total: 'Total',
      checkoutGPay: 'Pagar Pedido con Google Pay',
      myOrdersTitle: 'Mis Pedidos de Tienda',
      myOrdersEmpty: 'Aún no has realizado pedidos en la tienda.',
      orderSuccess: 'Pedido confirmado y pagado con Google Pay.',
    },
    admin: {
      kicker: 'PANEL DE ADMINISTRACIÓN',
      coachKicker: 'PANEL DE ENTRENAMIENTO · COACH',
      title: 'GESTIÓN INTEGRAL DANKO GYM',
      coachTitle: 'CONSOLA DE COACH DANKO GYM',
      subtitle: 'Control de clientes, suscripciones, pagos Google Pay, tareas, dietas semanales y tienda.',
      coachSubtitle: 'Gestión de atletas, asignación de rutinas/tareas, dietas semanales y seguimiento de entrenamientos.',
      loginGateTitle: 'Acceso Administrativo o Coach',
      loginGateDesc: 'Inicia sesión con tu cuenta de administrador o coach asignado para gestionar el gimnasio.',
      restrictedTitle: 'Acceso Restringido',
      restrictedDesc: 'Tu cuenta actual no tiene permisos suficientes para acceder a esta sección.',
      roleLabels: {
        member: 'Miembro',
        coach: 'Coach (Solo Entreno/Dietas)',
        admin: 'Admin (Acceso Total)',
        owner: 'Admin Principal',
      },
      assignRoleLabel: 'Rol de acceso',
      coachAthletesTab: 'Atletas & Entrenos',
      coachReadOnlyNotice:
        'Modo Coach activo: tienes acceso completo para asignar tareas, editar dietas semanales y revisar entrenamientos de los atletas.',
      memberWorkoutsTitle: 'Registros Recientes de Entrenamientos',
      tabs: {
        overview: 'Resumen & Pagos',
        clients: 'Clientes',
        tasks: 'Enviar Tareas',
        diets: 'Dietas Semanales',
        store: 'Tienda & Pedidos',
      },
      kpis: {
        clients: 'Clientes Registrados',
        activeSubs: 'Suscripciones Activas',
        revenue: 'Ingresos Google Pay',
        orders: 'Pedidos Tienda',
      },
      addClientTitle: 'Incluir Nuevo Cliente',
      assignTaskTitle: 'Enviar Tarea a Cliente',
      dietEditorTitle: 'Programar Dieta Diaria por Semana',
      seedCatalogBtn: 'Cargar Catálogo Oficial',
      addProductTitle: 'Agregar Producto a Tienda',
      editProductBtn: 'Editar',
      saveProductBtn: 'Guardar Cambios',
      productUpdated: 'Producto actualizado correctamente.',
      ordersTitle: 'Pedidos de Miembros',
      paymentsTitle: 'Libro de Pagos Google Pay',
      viewDetailBtn: 'Ver Detalle',
      dispatchedBadge: 'despachados',
      orderDetail: {
        backToOrders: 'Volver a Pedidos',
        printOrder: 'Imprimir Pedido',
        title: 'Detalle y Despacho de Pedido',
        orderNumber: 'Pedido',
        memberInfo: 'Datos del Miembro',
        paymentInfo: 'Pago Google Pay',
        dispatchProgress: 'Progreso de despacho',
        productCol: 'Producto',
        qtyCol: 'Cant.',
        unitPriceCol: 'Precio Unit.',
        subtotalCol: 'Subtotal',
        dispatchCol: 'Despacho',
        dispatchedStatus: 'Despachado',
        pendingDispatchStatus: 'Pendiente',
        markDispatched: 'Marcar despachado',
        unmarkDispatched: 'Despachado ✓',
        markAllDispatched: 'Marcar Todo Despachado',
        unmarkAll: 'Desmarcar Todo',
        dispatchNotesLabel: 'Notas de entrega / despacho',
        dispatchNotesPlaceholder: 'Ej. Entregado en recepción, talla L verificada...',
        saveNotes: 'Guardar Notas',
        notesSaved: 'Notas de despacho guardadas.',
        orderNotFound: 'No se encontró este pedido en Firestore.',
        totalPaid: 'Total Pagado',
        dispatchedByLabel: 'Despachado por (Staff Danko Gym)',
        receivedByLabel: 'Recibido conforme (Miembro)',
      },
    },
    weekdays: {
      mon: 'Lunes',
      tue: 'Martes',
      wed: 'Miércoles',
      thu: 'Jueves',
      fri: 'Viernes',
      sat: 'Sábado',
      sun: 'Domingo',
    },
    priorities: {
      low: 'Baja',
      medium: 'Media',
      high: 'Alta',
    },
    taskStatuses: {
      pending: 'Pendiente',
      in_progress: 'En progreso',
      completed: 'Completada',
    },
    orderStatuses: {
      paid: 'Pagado',
      preparing: 'Preparando',
      ready: 'Listo para recoger',
      delivered: 'Entregado',
    },
  },
  en: {
    common: {
      backHome: 'Home',
      portal: 'My Portal',
      store: 'Store',
      admin: 'Admin',
      login: 'Sign In',
      logout: 'Sign Out',
      loading: 'Loading...',
      save: 'Save',
      cancel: 'Cancel',
      delete: 'Delete',
      active: 'Active',
      inactive: 'Inactive',
      memberBadge: 'Member',
      adminBadge: 'Admin',
      coachBadge: 'Coach',
      coachNav: 'Coach',
    },
    auth: {
      kicker: 'DANKO GYM ACCESS',
      loginTitle: 'SIGN IN TO YOUR ACCOUNT',
      registerTitle: 'CREATE YOUR MEMBER ACCOUNT',
      subtitle:
        'Manage your subscription with Google Pay, view weekly diet plans, log workouts, and shop the members-only store.',
      tabLogin: 'Sign In',
      tabRegister: 'Register',
      socialDivider: 'Or continue with social login',
      googleBtn: 'Continue with Google',
      facebookBtn: 'Facebook',
      githubBtn: 'GitHub',
      nameLabel: 'Full name',
      phoneLabel: 'Phone / WhatsApp',
      goalLabel: 'Primary goal',
      emailLabel: 'Email address',
      passwordLabel: 'Password',
      submitLogin: 'Enter Portal',
      submitRegister: 'Create Account',
      verifyTitle: 'Verify your email address',
      verifyBody:
        'We sent a confirmation link to your email. Click the link and then press "I verified" to activate your account.',
      verifyResend: 'Resend email',
      verifyRefresh: 'I verified',
      verifySentNotice: 'Verification email sent.',
      providerDisabledNote:
        'If this social provider is not yet enabled in Firebase Console, use Google or Email & Password.',
    },
    gpay: {
      modalTitle: 'Secure Google Pay Checkout',
      modalSubtitle: 'Instant checkout for Danko Gym subscriptions & store orders',
      amountLabel: 'Total due',
      officialPayLabel: 'Pay with Google Pay',
      sandboxTitle: 'Google Pay Test Checkout (TEST Mode)',
      sandboxDesc:
        'Your current browser does not have an active Google Wallet session. Select a test card to complete this TEST payment:',
      cardLabel: 'Test payment method',
      confirmTestPay: 'Confirm Google Pay Payment',
      processing: 'Processing with Google Pay...',
      successTitle: 'Payment confirmed',
    },
    portal: {
      title: 'ATHLETE PORTAL',
      subtitle: 'Manage your membership, coach tasks, weekly daily diets, and workout logs.',
      tabs: {
        overview: 'Plan & Status',
        tasks: 'Tasks',
        diet: 'Weekly Diet',
        workouts: 'Workouts',
        payments: 'Payments',
      },
      subscriptionTitle: 'Membership Status',
      currentPlan: 'Current plan',
      noPlan: 'No active membership',
      renewsOn: 'Next renewal',
      payWithGPay: 'Activate or Renew with Google Pay',
      changePlanTitle: 'Select or Upgrade Subscription',
      tasksTitle: 'Tasks Assigned by Your Coach',
      tasksEmpty: 'No tasks assigned yet.',
      dietTitle: 'Daily Meal Schedule (Monday to Sunday)',
      dietEmpty: 'Your coach has not published a weekly diet plan yet.',
      meals: {
        breakfast: 'Breakfast',
        lunch: 'Lunch',
        snack: 'Snack',
        dinner: 'Dinner',
        notes: 'Notes',
      },
      workoutsTitle: 'My Workouts & Personal Records',
      workoutsAdd: 'Log Exercise',
      workoutForm: {
        title: 'Exercise',
        muscleGroup: 'Muscle Group',
        dayLabel: 'Day',
        sets: 'Sets',
        reps: 'Reps',
        weightKg: 'Weight (kg)',
        notes: 'Notes',
        submit: 'Save Exercise',
      },
      workoutsEmpty: 'Log your first exercise to track sets, reps, and weights.',
      paymentsTitle: 'Google Pay Payment History',
      paymentsEmpty: 'No payments recorded yet.',
    },
    store: {
      kicker: 'MEMBERS-ONLY STORE',
      title: 'DANKO GEAR & SUPPLEMENTS',
      subtitle: 'Official gear available exclusively to signed-in members with Google Pay checkout.',
      lockedTitle: 'Members-only store access',
      lockedDesc: 'Sign in or register at Danko Gym to unlock member pricing and check out with Google Pay.',
      lockedCta: 'Sign In to Shop',
      allCategories: 'All',
      categories: {
        supplements: 'Supplements',
        gear: 'Gear',
        apparel: 'Apparel',
      },
      inStock: 'In stock',
      outOfStock: 'Out of stock',
      addToCart: 'Add to Cart',
      cartTitle: 'Your Cart',
      cartEmpty: 'Your cart is empty.',
      total: 'Total',
      checkoutGPay: 'Pay Order with Google Pay',
      myOrdersTitle: 'My Store Orders',
      myOrdersEmpty: 'You have not placed any store orders yet.',
      orderSuccess: 'Order confirmed and paid via Google Pay.',
    },
    admin: {
      kicker: 'ADMIN CONSOLE',
      coachKicker: 'COACH CONSOLE',
      title: 'DANKO GYM MANAGEMENT',
      coachTitle: 'DANKO GYM COACH WORKSPACE',
      subtitle: 'Manage clients, subscriptions, Google Pay ledger, tasks, weekly diets, and store.',
      coachSubtitle: 'Manage athlete tasks, weekly meal schedules, and track member workout progress.',
      loginGateTitle: 'Admin or Coach Sign-In Required',
      loginGateDesc: 'Sign in with an administrator or assigned coach account to manage gym operations.',
      restrictedTitle: 'Restricted Access',
      restrictedDesc: 'Your current account does not have permission to access this section.',
      roleLabels: {
        member: 'Member',
        coach: 'Coach (Training & Diets)',
        admin: 'Admin (Full Access)',
        owner: 'Primary Admin',
      },
      assignRoleLabel: 'Access role',
      coachAthletesTab: 'Athletes & Workouts',
      coachReadOnlyNotice:
        'Coach mode active: you can assign athlete tasks, manage weekly diets, and monitor member workout logs.',
      memberWorkoutsTitle: 'Recent Athlete Workout Logs',
      tabs: {
        overview: 'Overview & Payments',
        clients: 'Clients',
        tasks: 'Send Tasks',
        diets: 'Weekly Diets',
        store: 'Store & Orders',
      },
      kpis: {
        clients: 'Registered Clients',
        activeSubs: 'Active Subscriptions',
        revenue: 'Google Pay Revenue',
        orders: 'Store Orders',
      },
      addClientTitle: 'Include New Client',
      assignTaskTitle: 'Send Task to Client',
      dietEditorTitle: 'Schedule Weekly Daily Diet',
      seedCatalogBtn: 'Seed Official Catalog',
      addProductTitle: 'Add Store Product',
      editProductBtn: 'Edit',
      saveProductBtn: 'Save Changes',
      productUpdated: 'Product updated successfully.',
      ordersTitle: 'Member Orders',
      paymentsTitle: 'Google Pay Ledger',
      viewDetailBtn: 'View Details',
      dispatchedBadge: 'dispatched',
      orderDetail: {
        backToOrders: 'Back to Orders',
        printOrder: 'Print Order',
        title: 'Order Detail & Dispatch',
        orderNumber: 'Order',
        memberInfo: 'Member Details',
        paymentInfo: 'Google Pay Payment',
        dispatchProgress: 'Dispatch progress',
        productCol: 'Product',
        qtyCol: 'Qty',
        unitPriceCol: 'Unit Price',
        subtotalCol: 'Subtotal',
        dispatchCol: 'Dispatch',
        dispatchedStatus: 'Dispatched',
        pendingDispatchStatus: 'Pending',
        markDispatched: 'Mark dispatched',
        unmarkDispatched: 'Dispatched ✓',
        markAllDispatched: 'Mark All Dispatched',
        unmarkAll: 'Unmark All',
        dispatchNotesLabel: 'Delivery / dispatch notes',
        dispatchNotesPlaceholder: 'E.g., Handed over at front desk, size L verified...',
        saveNotes: 'Save Notes',
        notesSaved: 'Dispatch notes saved.',
        orderNotFound: 'Order not found in Firestore.',
        totalPaid: 'Total Paid',
        dispatchedByLabel: 'Dispatched by (Danko Gym Staff)',
        receivedByLabel: 'Received by (Member)',
      },
    },
    weekdays: {
      mon: 'Monday',
      tue: 'Tuesday',
      wed: 'Wednesday',
      thu: 'Thursday',
      fri: 'Friday',
      sat: 'Saturday',
      sun: 'Sunday',
    },
    priorities: {
      low: 'Low',
      medium: 'Medium',
      high: 'High',
    },
    taskStatuses: {
      pending: 'Pending',
      in_progress: 'In progress',
      completed: 'Completed',
    },
    orderStatuses: {
      paid: 'Paid',
      preparing: 'Preparing',
      ready: 'Ready for pickup',
      delivered: 'Delivered',
    },
  },
  fr: {
    common: {
      backHome: 'Accueil',
      portal: 'Mon Portail',
      store: 'Boutique',
      admin: 'Admin',
      login: 'Connexion',
      logout: 'Déconnexion',
      loading: 'Chargement...',
      save: 'Enregistrer',
      cancel: 'Annuler',
      delete: 'Supprimer',
      active: 'Actif',
      inactive: 'Inactif',
      memberBadge: 'Membre',
      adminBadge: 'Admin',
      coachBadge: 'Coach',
      coachNav: 'Coach',
    },
    auth: {
      kicker: 'ACCÈS DANKO GYM',
      loginTitle: 'CONNEXION À VOTRE COMPTE',
      registerTitle: 'CRÉER UN COMPTE MEMBRE',
      subtitle:
        'Gérez votre abonnement avec Google Pay, consultez votre plan alimentaire hebdomadaire et accédez à la boutique.',
      tabLogin: 'Connexion',
      tabRegister: 'Inscription',
      socialDivider: 'Ou continuer avec les réseaux sociaux',
      googleBtn: 'Continuer avec Google',
      facebookBtn: 'Facebook',
      githubBtn: 'GitHub',
      nameLabel: 'Nom complet',
      phoneLabel: 'Téléphone / WhatsApp',
      goalLabel: 'Objectif principal',
      emailLabel: 'Adresse e-mail',
      passwordLabel: 'Mot de passe',
      submitLogin: 'Accéder au Portail',
      submitRegister: 'Créer un Compte',
      verifyTitle: 'Vérifiez votre e-mail',
      verifyBody:
        'Un lien de confirmation a été envoyé. Cliquez dessus puis appuyez sur « J’ai vérifié » pour activer votre compte.',
      verifyResend: 'Renvoyer',
      verifyRefresh: 'J’ai vérifié',
      verifySentNotice: 'E-mail de vérification envoyé.',
      providerDisabledNote:
        'Si ce fournisseur social n’est pas encore activé dans Firebase Console, utilisez Google ou E-mail.',
    },
    gpay: {
      modalTitle: 'Paiement sécurisé Google Pay',
      modalSubtitle: 'Paiement instantané pour abonnements et boutique Danko Gym',
      amountLabel: 'Total à payer',
      officialPayLabel: 'Payer avec Google Pay',
      sandboxTitle: 'Paiement Test Google Pay (Mode TEST)',
      sandboxDesc:
        'Votre navigateur actuel n’a pas de portefeuille Google Wallet actif. Choisissez une carte de test :',
      cardLabel: 'Carte de test',
      confirmTestPay: 'Confirmer avec Google Pay',
      processing: 'Traitement Google Pay...',
      successTitle: 'Paiement confirmé',
    },
    portal: {
      title: 'PORTAIL ATHLÈTE',
      subtitle: 'Suivez votre abonnement, tâches du coach, régime quotidien et séances d’entraînement.',
      tabs: {
        overview: 'Abonnement',
        tasks: 'Tâches',
        diet: 'Régime Hebdo',
        workouts: 'Entraînements',
        payments: 'Paiements',
      },
      subscriptionTitle: 'Statut d’Abonnement',
      currentPlan: 'Formule actuelle',
      noPlan: 'Aucun abonnement actif',
      renewsOn: 'Prochain renouvellement',
      payWithGPay: 'Activer ou Renouveler via Google Pay',
      changePlanTitle: 'Choisir un Abonnement',
      tasksTitle: 'Tâches Assignées par votre Coach',
      tasksEmpty: 'Aucune tâche assignée pour le moment.',
      dietTitle: 'Plan Alimentaire Quotidien (Lundi à Dimanche)',
      dietEmpty: 'Votre coach n’a pas encore publié votre programme alimentaire.',
      meals: {
        breakfast: 'Petit-déjeuner',
        lunch: 'Déjeuner',
        snack: 'Collation',
        dinner: 'Dîner',
        notes: 'Notes',
      },
      workoutsTitle: 'Mes Entraînements',
      workoutsAdd: 'Ajouter un Exercice',
      workoutForm: {
        title: 'Exercice',
        muscleGroup: 'Groupe Musculaire',
        dayLabel: 'Jour',
        sets: 'Séries',
        reps: 'Répétitions',
        weightKg: 'Poids (kg)',
        notes: 'Notes',
        submit: 'Enregistrer',
      },
      workoutsEmpty: 'Ajoutez votre premier exercice pour suivre vos charges.',
      paymentsTitle: 'Historique Google Pay',
      paymentsEmpty: 'Aucune transaction enregistrée.',
    },
    store: {
      kicker: 'BOUTIQUE RÉSERVÉE AUX MEMBRES',
      title: 'ÉQUIPEMENT & NUTRITION DANKO',
      subtitle: 'Articles officiels réservés aux membres connectés avec paiement Google Pay.',
      lockedTitle: 'Boutique réservée aux membres',
      lockedDesc: 'Connectez-vous ou inscrivez-vous pour accéder à la boutique et payer avec Google Pay.',
      lockedCta: 'Se connecter pour acheter',
      allCategories: 'Tous',
      categories: {
        supplements: 'Suppléments',
        gear: 'Équipement',
        apparel: 'Vêtements',
      },
      inStock: 'En stock',
      outOfStock: 'Épuisé',
      addToCart: 'Ajouter au Panier',
      cartTitle: 'Votre Panier',
      cartEmpty: 'Votre panier est vide.',
      total: 'Total',
      checkoutGPay: 'Payer avec Google Pay',
      myOrdersTitle: 'Mes Commandes',
      myOrdersEmpty: 'Aucune commande passée pour le moment.',
      orderSuccess: 'Commande confirmée via Google Pay.',
    },
    admin: {
      kicker: 'CONSOLE ADMIN',
      coachKicker: 'ESPACE COACH',
      title: 'GESTION DANKO GYM',
      coachTitle: 'CONSOLE COACH DANKO GYM',
      subtitle: 'Clients, abonnements, paiements Google Pay, tâches, régimes hebdomadaires et boutique.',
      coachSubtitle: 'Suivi des athlètes, tâches d’entraînement, plans alimentaires et séances enregistrées.',
      loginGateTitle: 'Connexion Admin ou Coach Requise',
      loginGateDesc: 'Connectez-vous avec un compte administrateur ou coach attribué.',
      restrictedTitle: 'Accès Restreint',
      restrictedDesc: 'Ce compte ne dispose pas des autorisations nécessaires pour cette section.',
      roleLabels: {
        member: 'Membre',
        coach: 'Coach (Séances & Régimes)',
        admin: 'Admin (Accès Complet)',
        owner: 'Admin Principal',
      },
      assignRoleLabel: 'Rôle',
      coachAthletesTab: 'Athlètes & Séances',
      coachReadOnlyNotice:
        'Mode Coach actif : vous pouvez assigner des tâches, gérer les régimes hebdomadaires et consulter les séances.',
      memberWorkoutsTitle: 'Séances Récentes des Athlètes',
      tabs: {
        overview: 'Résumé & Paiements',
        clients: 'Clients',
        tasks: 'Tâches',
        diets: 'Régimes Hebdo',
        store: 'Boutique & Commandes',
      },
      kpis: {
        clients: 'Clients Inscrits',
        activeSubs: 'Abonnements Actifs',
        revenue: 'Revenus Google Pay',
        orders: 'Commandes Boutique',
      },
      addClientTitle: 'Inclure un Nouveau Client',
      assignTaskTitle: 'Envoyer une Tâche',
      dietEditorTitle: 'Programmer Régime par Semaine',
      seedCatalogBtn: 'Charger Catalogue Initial',
      addProductTitle: 'Ajouter un Produit',
      editProductBtn: 'Modifier',
      saveProductBtn: 'Enregistrer',
      productUpdated: 'Produit mis à jour.',
      ordersTitle: 'Commandes Membres',
      paymentsTitle: 'Registre Google Pay',
      viewDetailBtn: 'Voir Détails',
      dispatchedBadge: 'expédiés',
      orderDetail: {
        backToOrders: 'Retour aux Commandes',
        printOrder: 'Imprimer la Commande',
        title: 'Détail et Expédition de Commande',
        orderNumber: 'Commande',
        memberInfo: 'Informations Membre',
        paymentInfo: 'Paiement Google Pay',
        dispatchProgress: 'Progression de livraison',
        productCol: 'Produit',
        qtyCol: 'Qté',
        unitPriceCol: 'Prix Unit.',
        subtotalCol: 'Sous-total',
        dispatchCol: 'Livraison',
        dispatchedStatus: 'Expédié',
        pendingDispatchStatus: 'En attente',
        markDispatched: 'Marquer expédié',
        unmarkDispatched: 'Expédié ✓',
        markAllDispatched: 'Tout Marquer Expédié',
        unmarkAll: 'Tout Décocher',
        dispatchNotesLabel: 'Notes de livraison / remise',
        dispatchNotesPlaceholder: 'Ex. Remis à l’accueil, taille L vérifiée...',
        saveNotes: 'Enregistrer Notes',
        notesSaved: 'Notes enregistrées.',
        orderNotFound: 'Commande introuvable dans Firestore.',
        totalPaid: 'Total Payé',
        dispatchedByLabel: 'Remis par (Staff Danko Gym)',
        receivedByLabel: 'Reçu par (Membre)',
      },
    },
    weekdays: {
      mon: 'Lundi',
      tue: 'Mardi',
      wed: 'Mercredi',
      thu: 'Jeudi',
      fri: 'Vendredi',
      sat: 'Samedi',
      sun: 'Dimanche',
    },
    priorities: {
      low: 'Basse',
      medium: 'Moyenne',
      high: 'Haute',
    },
    taskStatuses: {
      pending: 'En attente',
      in_progress: 'En cours',
      completed: 'Terminée',
    },
    orderStatuses: {
      paid: 'Payé',
      preparing: 'En préparation',
      ready: 'Prêt au retrait',
      delivered: 'Livré',
    },
  },
  ht: {
    common: {
      backHome: 'Akèy',
      portal: 'Pòtay Mwen',
      store: 'Boutik',
      admin: 'Admin',
      login: 'Konekte',
      logout: 'Dekonekte',
      loading: 'Ap chaje...',
      save: 'Anrejistre',
      cancel: 'Anile',
      delete: 'Efase',
      active: 'Aktif',
      inactive: 'Inaktif',
      memberBadge: 'Manm',
      adminBadge: 'Admin',
      coachBadge: 'Antrenè',
      coachNav: 'Antrenè',
    },
    auth: {
      kicker: 'AKSÈ DANKO GYM',
      loginTitle: 'KONEKTE NAN KONT OU',
      registerTitle: 'KREYE KONT MANM OU',
      subtitle:
        'Jere abònman ou ak Google Pay, gade rejim chak semèn ou, swiv antrennman ou epi achte nan boutik manm yo.',
      tabLogin: 'Konekte',
      tabRegister: 'Enskri',
      socialDivider: 'Oswa kontinye ak rezo sosyal',
      googleBtn: 'Kontinye ak Google',
      facebookBtn: 'Facebook',
      githubBtn: 'GitHub',
      nameLabel: 'Non konplè',
      phoneLabel: 'Telefòn / WhatsApp',
      goalLabel: 'Objektif prensipal',
      emailLabel: 'Adrès imèl',
      passwordLabel: 'Modpas',
      submitLogin: 'Antre nan Pòtay',
      submitRegister: 'Kreye Kont',
      verifyTitle: 'Verifye imèl ou',
      verifyBody:
        'Nou voye yon lyen konfimasyon nan imèl ou. Klike sou lyen an epi peze "Mwen verifye" pou aktive kont ou.',
      verifyResend: 'Revoye imèl',
      verifyRefresh: 'Mwen verifye',
      verifySentNotice: 'Imèl verifikasyon an voye.',
      providerDisabledNote:
        'Si founisè sosyal sa a poko aktive nan Firebase Console, itilize Google oswa Imèl ak Modpas.',
    },
    gpay: {
      modalTitle: 'Peman Sekirize ak Google Pay',
      modalSubtitle: 'Peman rapid pou abònman ak boutik Danko Gym',
      amountLabel: 'Total pou peye',
      officialPayLabel: 'Peye ak Google Pay',
      sandboxTitle: 'Peman Tès Google Pay (Mòd TEST)',
      sandboxDesc:
        'Navigatè ou a pa gen Google Wallet konekte kounye a. Chwazi yon kat tès pou konfime peman sa a:',
      cardLabel: 'Kat tès',
      confirmTestPay: 'Konfime ak Google Pay',
      processing: 'Ap trete ak Google Pay...',
      successTitle: 'Peman konfime',
    },
    portal: {
      title: 'PÒTAY ATLÈT',
      subtitle: 'Jere abònman ou, travay antrenè a, rejim chak jou ak antrennman ou yo.',
      tabs: {
        overview: 'Plan & Estati',
        tasks: 'Travay',
        diet: 'Rejim Semèn',
        workouts: 'Antrennman',
        payments: 'Peman',
      },
      subscriptionTitle: 'Estati Abònman',
      currentPlan: 'Plan aktyèl',
      noPlan: 'Pa gen abònman aktif',
      renewsOn: 'Pwochen renouvèlman',
      payWithGPay: 'Aktive oswa Renouvle ak Google Pay',
      changePlanTitle: 'Chwazi oswa Chanje Abònman',
      tasksTitle: 'Travay Antrenè a Voye',
      tasksEmpty: 'Pa gen travay ki asiyen pou kounye a.',
      dietTitle: 'Rejim Manje Chak Jou (Lendi rive Dimanch)',
      dietEmpty: 'Antrenè ou a poko pibliye rejim semèn nan.',
      meals: {
        breakfast: 'Dejene',
        lunch: 'Dine',
        snack: 'Goute',
        dinner: 'Soupe',
        notes: 'Nòt',
      },
      workoutsTitle: 'Antrennman Mwen yo',
      workoutsAdd: 'Ajoute Egzèsis',
      workoutForm: {
        title: 'Egzèsis',
        muscleGroup: 'Gwoup Misk',
        dayLabel: 'Jou',
        sets: 'Seri',
        reps: 'Repetisyon',
        weightKg: 'Pwa (kg)',
        notes: 'Nòt',
        submit: 'Anrejistre Egzèsis',
      },
      workoutsEmpty: 'Anrejistre premye egzèsis ou pou swiv pwa ak seri.',
      paymentsTitle: 'Istwa Peman Google Pay',
      paymentsEmpty: 'Pa gen peman anrejistre ankò.',
    },
    store: {
      kicker: 'BOUTIK POU MANM SÈLMAN',
      title: 'EKIPMAN AK SIPLEMAN DANKO',
      subtitle: 'Pwodui ofisyèl ki disponib sèlman pou manm ki konekte ak peman Google Pay.',
      lockedTitle: 'Boutik rezève pou manm yo',
      lockedDesc: 'Konekte oswa enskri nan Danko Gym pou achte ak Google Pay.',
      lockedCta: 'Konekte pou Achte',
      allCategories: 'Tout',
      categories: {
        supplements: 'Sipleman',
        gear: 'Ekipman',
        apparel: 'Rad',
      },
      inStock: 'Disponib',
      outOfStock: 'Epwize',
      addToCart: 'Ajoute nan Panye',
      cartTitle: 'Panye Ou',
      cartEmpty: 'Panye ou vid.',
      total: 'Total',
      checkoutGPay: 'Peye Kòmand ak Google Pay',
      myOrdersTitle: 'Kòmand Mwen yo',
      myOrdersEmpty: 'Ou poko fè okenn kòmand nan boutik la.',
      orderSuccess: 'Kòmand konfime ak Google Pay.',
    },
    admin: {
      kicker: 'PANO ADMIN',
      coachKicker: 'PANO ANTRENÈ · COACH',
      title: 'JESYON DANKO GYM',
      coachTitle: 'KONSÒL ANTRENÈ DANKO GYM',
      subtitle: 'Kliyan, abònman, peman Google Pay, travay, rejim chak semèn ak boutik.',
      coachSubtitle: 'Jesyon atlèt, travay antrennman, rejim chak semèn ak swivi egzèsis manm yo.',
      loginGateTitle: 'Koneksyon Admin oswa Antrenè Obligatwa',
      loginGateDesc: 'Konekte ak kont administratè oswa antrenè ou pou jere jimnastik la.',
      restrictedTitle: 'Aksè Limite',
      restrictedDesc: 'Kont sa a pa gen pèmisyon pou seksyon sa a.',
      roleLabels: {
        member: 'Manm',
        coach: 'Antrenè (Antrennman & Rejim)',
        admin: 'Admin (Aksè Konplè)',
        owner: 'Admin Prensipal',
      },
      assignRoleLabel: 'Wòl aksè',
      coachAthletesTab: 'Atlèt & Antrennman',
      coachReadOnlyNotice:
        'Mòd Antrenè aktif: ou ka voye travay, jere rejim chak semèn epi gade antrennman atlèt yo.',
      memberWorkoutsTitle: 'Dènye Antrennman Manm yo',
      tabs: {
        overview: 'Rezime & Peman',
        clients: 'Kliyan',
        tasks: 'Voye Travay',
        diets: 'Rejim Semèn',
        store: 'Boutik & Kòmand',
      },
      kpis: {
        clients: 'Kliyan Enskri',
        activeSubs: 'Abònman Aktif',
        revenue: 'Revni Google Pay',
        orders: 'Kòmand Boutik',
      },
      addClientTitle: 'Ajoute Nouvo Kliyan',
      assignTaskTitle: 'Voye Travay bay Kliyan',
      dietEditorTitle: 'Pwograme Rejim Chak Jou pa Semèn',
      seedCatalogBtn: 'Chaje Katalòg Ofisyèl',
      addProductTitle: 'Ajoute Pwodui nan Boutik',
      editProductBtn: 'Modifye',
      saveProductBtn: 'Anrejistre',
      productUpdated: 'Pwodui a mete ajou.',
      ordersTitle: 'Kòmand Manm yo',
      paymentsTitle: 'Rejis Peman Google Pay',
      viewDetailBtn: 'Gade Detay',
      dispatchedBadge: 'livre',
      orderDetail: {
        backToOrders: 'Retounen nan Kòmand yo',
        printOrder: 'Enprime Kòmand lan',
        title: 'Detay ak Livrezon Kòmand',
        orderNumber: 'Kòmand',
        memberInfo: 'Enfòmasyon Manm',
        paymentInfo: 'Peman Google Pay',
        dispatchProgress: 'Pwogrè livrezon',
        productCol: 'Pwodui',
        qtyCol: 'Kantite',
        unitPriceCol: 'Pri Inite',
        subtotalCol: 'Sou-total',
        dispatchCol: 'Livrezon',
        dispatchedStatus: 'Livre',
        pendingDispatchStatus: 'An atant',
        markDispatched: 'Make kòm livre',
        unmarkDispatched: 'Livre ✓',
        markAllDispatched: 'Make Tout Livre',
        unmarkAll: 'Demake Tout',
        dispatchNotesLabel: 'Nòt livrezon',
        dispatchNotesPlaceholder: 'Egz. Remèt nan resepsyon, tay L verifye...',
        saveNotes: 'Anrejistre Nòt',
        notesSaved: 'Nòt livrezon anrejistre.',
        orderNotFound: 'Kòmand sa a pa jwenn nan Firestore.',
        totalPaid: 'Total Peye',
        dispatchedByLabel: 'Livre pa (Ekip Danko Gym)',
        receivedByLabel: 'Resevwa pa (Manm)',
      },
    },
    weekdays: {
      mon: 'Lendi',
      tue: 'Madi',
      wed: 'Mèkredi',
      thu: 'Jedi',
      fri: 'Vandredi',
      sat: 'Samdi',
      sun: 'Dimanch',
    },
    priorities: {
      low: 'Ba',
      medium: 'Mwayen',
      high: 'Wo',
    },
    taskStatuses: {
      pending: 'An atant',
      in_progress: 'An kou',
      completed: 'Konplete',
    },
    orderStatuses: {
      paid: 'Peye',
      preparing: 'Ap prepare',
      ready: 'Prè pou pran',
      delivered: 'Livre',
    },
  },
};
