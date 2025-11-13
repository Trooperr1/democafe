// Arabic translations
export default {
  translation: {
    // Common
    common: {
      save: 'حفظ',
      cancel: 'إلغاء',
      delete: 'حذف',
      edit: 'تعديل',
      add: 'إضافة',
      search: 'بحث',
      back: 'رجوع',
      confirm: 'تأكيد',
      yes: 'نعم',
      no: 'لا',
      loading: 'جاري التحميل...',
      error: 'خطأ',
      success: 'نجح',
      total: 'المجموع',
      price: 'السعر',
      quantity: 'الكمية',
      date: 'التاريخ',
      time: 'الوقت',
      name: 'الاسم',
      category: 'الفئة',
      close: 'إغلاق',
    },

    // Authentication
    auth: {
      login: 'تسجيل الدخول',
      logout: 'تسجيل الخروج',
      enterPin: 'أدخل رمز PIN',
      invalidPin: 'رمز PIN غير صحيح',
      welcome: 'مرحباً',
    },

    // Navigation
    nav: {
      pos: 'نقطة البيع',
      products: 'المنتجات',
      reports: 'التقارير',
      settings: 'الإعدادات',
      employees: 'الموظفون',
      inventory: 'المخزون',
    },

    // POS/Checkout
    pos: {
      title: 'نظام نقطة البيع',
      cart: 'السلة',
      emptyCart: 'السلة فارغة',
      addToCart: 'إضافة إلى السلة',
      removeFromCart: 'إزالة من السلة',
      subtotal: 'المجموع الفرعي',
      total: 'المجموع الكلي',
      amountPaid: 'المبلغ المدفوع',
      change: 'الباقي',
      completeSale: 'إتمام البيع',
      newSale: 'عملية بيع جديدة',
      printReceipt: 'طباعة الإيصال',
      selectProduct: 'اختر منتج',
      enterAmount: 'أدخل المبلغ',
      insufficientAmount: 'المبلغ غير كافٍ',
      saleCompleted: 'تم إتمام البيع',
      receipt: 'إيصال',
      receiptNumber: 'رقم الإيصال',
    },

    // Products
    products: {
      title: 'المنتجات',
      addProduct: 'إضافة منتج جديد',
      editProduct: 'تعديل المنتج',
      deleteProduct: 'حذف المنتج',
      productName: 'اسم المنتج',
      productNameAr: 'اسم المنتج (عربي)',
      price: 'السعر',
      category: 'الفئة',
      stock: 'المخزون',
      lowStockThreshold: 'حد التنبيه',
      barcode: 'الباركود',
      inStock: 'متوفر',
      outOfStock: 'غير متوفر',
      lowStock: 'مخزون منخفض',
      confirmDelete: 'هل أنت متأكد من حذف هذا المنتج؟',
    },

    // Inventory
    inventory: {
      title: 'المخزون',
      lowStockAlert: 'تنبيه المخزون المنخفض',
      updateStock: 'تحديث المخزون',
      currentStock: 'المخزون الحالي',
      adjustment: 'التعديل',
      increase: 'زيادة',
      decrease: 'نقصان',
      reason: 'السبب',
    },

    // Reports
    reports: {
      title: 'التقارير',
      dailySales: 'المبيعات اليومية',
      salesReport: 'تقرير المبيعات',
      selectDate: 'اختر التاريخ',
      startDate: 'تاريخ البداية',
      endDate: 'تاريخ النهاية',
      totalSales: 'إجمالي المبيعات',
      transactions: 'المعاملات',
      itemsSold: 'المنتجات المباعة',
      exportPdf: 'تصدير PDF',
      exportExcel: 'تصدير Excel',
      cashier: 'الكاشير',
      transactionDetails: 'تفاصيل المعاملة',
      noData: 'لا توجد بيانات',
    },

    // Shifts
    shifts: {
      title: 'الورديات',
      startShift: 'بدء الوردية',
      endShift: 'إنهاء الوردية',
      currentShift: 'الوردية الحالية',
      shiftStarted: 'بدأت الوردية',
      shiftEnded: 'انتهت الوردية',
      startingCash: 'النقد الابتدائي',
      endingCash: 'النقد النهائي',
      expectedCash: 'النقد المتوقع',
      difference: 'الفرق',
      notes: 'ملاحظات',
      reconciliation: 'التسوية',
      enterStartingCash: 'أدخل النقد الابتدائي',
      enterEndingCash: 'أدخل النقد النهائي',
    },

    // Employees
    employees: {
      title: 'الموظفون',
      addEmployee: 'إضافة موظف جديد',
      editEmployee: 'تعديل الموظف',
      deleteEmployee: 'حذف الموظف',
      employeeName: 'اسم الموظف',
      pin: 'رمز PIN',
      role: 'الدور',
      admin: 'مدير',
      cashier: 'كاشير',
      confirmDelete: 'هل أنت متأكد من حذف هذا الموظف؟',
    },

    // Settings
    settings: {
      title: 'الإعدادات',
      cafeName: 'اسم المقهى',
      cafeNameAr: 'اسم المقهى (عربي)',
      address: 'العنوان',
      phone: 'رقم الهاتف',
      language: 'اللغة',
      kurdish: 'كردي',
      arabic: 'عربي',
      currency: 'العملة',
      receiptFooter: 'تذييل الإيصال',
      lowStockAlert: 'تنبيه المخزون المنخفض',
      settingsSaved: 'تم حفظ الإعدادات',
    },

    // Messages
    messages: {
      confirmDelete: 'هل أنت متأكد من الحذف؟',
      actionSuccess: 'تمت العملية بنجاح',
      actionFailed: 'فشلت العملية',
      startShiftFirst: 'ابدأ الوردية أولاً',
      noActiveShift: 'لا توجد وردية نشطة',
    },
  },
};
