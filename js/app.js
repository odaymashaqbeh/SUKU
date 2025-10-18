/**
 * نظام POS الاحترافي - التطبيق الرئيسي (محدّث ومُصلح)
 * Professional POS System - Main Application
 * @version 2.2 - Fixed Version
 */

// ==================== التهيئة الأولية ====================
const POSApp = {
    data: {
        products: [],
        customers: [],
        sales: [],
        cart: [],
        settings: {
            storeName: 'متجر POS الاحترافي',
            currency: 'د.أ',
            taxRate: 16,
            lowStockThreshold: 5
        }
    },
    
    state: {
        currentPage: 'dashboard',
        isDarkMode: false,
        currentPaymentMethod: 'cash',
        selectedCustomer: null,
        discount: 0,
        productsView: 'grid'
    },
    
    charts: {
        sales: null,
        category: null,
        revenue: null,
        inventory: null,
        categoryPerformance: null,
        paymentMethods: null
    }
};

// ==================== تحميل التطبيق ====================
document.addEventListener('DOMContentLoaded', function() {
    console.log('🚀 بدء تحميل نظام POS الاحترافي...');
    
    initLocalStorage();
    loadData();
    initUI();
    loadPage('dashboard');
    
    setTimeout(() => {
        const loadingScreen = document.getElementById('loadingScreen');
        if (loadingScreen) {
            loadingScreen.classList.add('hidden');
        }
    }, 1000);
    
    console.log('✅ تم تحميل النظام بنجاح');
});

// ==================== تهيئة LocalStorage ====================
function initLocalStorage() {
    if (!localStorage.getItem('posData')) {
        const initialData = {
            products: [
                {
                    id: generateId(),
                    name: 'شطيرة فلافل',
                    category: 'food',
                    price: 3.50,
                    stock: 50,
                    barcode: generateBarcode(),
                    description: 'شطيرة فلافل طازجة مع الخضار',
                    sold: 127
                },
                {
                    id: generateId(),
                    name: 'عصير برتقال',
                    category: 'drinks',
                    price: 2.00,
                    stock: 100,
                    barcode: generateBarcode(),
                    description: 'عصير برتقال طازج 100%',
                    sold: 89
                },
                {
                    id: generateId(),
                    name: 'لابتوب Dell',
                    category: 'electronics',
                    price: 750.00,
                    stock: 15,
                    barcode: generateBarcode(),
                    description: 'لابتوب Dell Core i7',
                    sold: 23
                },
                {
                    id: generateId(),
                    name: 'دفتر 100 ورقة',
                    category: 'stationery',
                    price: 1.50,
                    stock: 200,
                    barcode: generateBarcode(),
                    description: 'دفتر مسطر 100 ورقة',
                    sold: 156
                },
                {
                    id: generateId(),
                    name: 'بيتزا مارجريتا',
                    category: 'food',
                    price: 12.00,
                    stock: 30,
                    barcode: generateBarcode(),
                    description: 'بيتزا مارجريتا كبيرة',
                    sold: 78
                },
                {
                    id: generateId(),
                    name: 'قهوة تركية',
                    category: 'drinks',
                    price: 1.50,
                    stock: 80,
                    barcode: generateBarcode(),
                    description: 'قهوة تركية أصلية',
                    sold: 234
                }
            ],
            customers: [
                {
                    id: generateId(),
                    name: 'أحمد محمد',
                    phone: '0791234567',
                    email: 'ahmed@example.com',
                    address: 'عمان - الأردن',
                    totalPurchases: 1250.50,
                    ordersCount: 15,
                    joinDate: new Date(2024, 0, 15).toISOString()
                },
                {
                    id: generateId(),
                    name: 'فاطمة علي',
                    phone: '0797654321',
                    email: 'fatima@example.com',
                    address: 'إربد - الأردن',
                    totalPurchases: 890.00,
                    ordersCount: 12,
                    joinDate: new Date(2024, 1, 20).toISOString()
                }
            ],
            sales: generateSampleSales(),
            settings: POSApp.data.settings
        };
        
        localStorage.setItem('posData', JSON.stringify(initialData));
    }
}

function generateSampleSales() {
    const sales = [];
    const now = new Date();
    
    for (let i = 0; i < 50; i++) {
        const daysAgo = Math.floor(Math.random() * 90);
        const date = new Date(now);
        date.setDate(date.getDate() - daysAgo);
        
        const numItems = Math.floor(Math.random() * 4) + 1;
        const items = [];
        let subtotal = 0;
        
        for (let j = 0; j < numItems; j++) {
            const price = parseFloat((Math.random() * 50 + 5).toFixed(2));
            const quantity = Math.floor(Math.random() * 3) + 1;
            const total = parseFloat((price * quantity).toFixed(2));
            subtotal += total;
            
            items.push({
                name: `منتج ${j + 1}`,
                price: price,
                quantity: quantity,
                total: total
            });
        }
        
        const discount = Math.floor(Math.random() * 20);
        const discountAmount = subtotal * (discount / 100);
        const afterDiscount = subtotal - discountAmount;
        const tax = afterDiscount * 0.16;
        const total = afterDiscount + tax;
        
        sales.push({
            id: generateId(),
            invoiceNumber: `INV-${String(i + 1001).padStart(6, '0')}`,
            date: date.toISOString(),
            customerId: Math.random() > 0.5 ? null : 'customer-' + Math.floor(Math.random() * 3),
            items: items,
            subtotal: subtotal,
            discount: discount,
            discountAmount: discountAmount,
            tax: tax,
            total: total,
            paymentMethod: ['cash', 'card', 'wallet'][Math.floor(Math.random() * 3)]
        });
    }
    
    return sales;
}

// ==================== تحميل وحفظ البيانات ====================
function loadData() {
    try {
        const data = JSON.parse(localStorage.getItem('posData'));
        if (data && data.products && data.customers && data.sales && data.settings) {
            POSApp.data = data;
            
            // التأكد من وجود السلة
            if (!Array.isArray(POSApp.data.cart)) {
                POSApp.data.cart = [];
            }
            
            console.log('✅ تم تحميل البيانات بنجاح:', {
                products: POSApp.data.products.length,
                customers: POSApp.data.customers.length,
                sales: POSApp.data.sales.length
            });
        } else {
            console.warn('⚠️ البيانات غير كاملة، إعادة التهيئة...');
            initLocalStorage();
            loadData();
        }
    } catch (error) {
        console.error('❌ خطأ في تحميل البيانات:', error);
        initLocalStorage();
        loadData();
    }
}

function saveData() {
    try {
        localStorage.setItem('posData', JSON.stringify(POSApp.data));
        console.log('✅ تم حفظ البيانات بنجاح');
    } catch (error) {
        console.error('❌ خطأ في حفظ البيانات:', error);
        showToast('error', 'خطأ', 'فشل حفظ البيانات');
    }
}

// ==================== تهيئة واجهة المستخدم ====================
function initUI() {
    // التأكد من تحميل البيانات أولاً
    if (!POSApp.data || !POSApp.data.products) {
        console.error('❌ البيانات غير محملة في initUI');
        setTimeout(initUI, 100);
        return;
    }
    
    initDarkMode();
    
    // التنقل بين الصفحات
    document.querySelectorAll('.nav-item').forEach(item => {
        item.addEventListener('click', function() {
            const page = this.getAttribute('data-page');
            loadPage(page);
        });
    });
    
    // الأزرار العامة
    const darkModeBtn = document.getElementById('darkModeToggle');
    if (darkModeBtn) darkModeBtn.addEventListener('click', toggleDarkMode);
    
    const settingsBtn = document.getElementById('settingsBtn');
    if (settingsBtn) settingsBtn.addEventListener('click', () => openModal('settingsModal'));
    
    const mobileMenuBtn = document.getElementById('mobileMenuToggle');
    if (mobileMenuBtn) mobileMenuBtn.addEventListener('click', toggleMobileMenu);
    
    // إغلاق النوافذ المنبثقة
    document.querySelectorAll('[data-modal]').forEach(btn => {
        btn.addEventListener('click', function() {
            closeModal(this.getAttribute('data-modal'));
        });
    });
    
    // إغلاق النوافذ عند النقر على الخلفية
    document.querySelectorAll('.modal-overlay').forEach(overlay => {
        overlay.addEventListener('click', function(e) {
            if (e.target === this) {
                const modal = this.closest('.modal');
                if (modal) closeModal(modal.id);
            }
        });
    });
    
    // أزرار إضافة
    const addProductBtn = document.getElementById('addProductBtn');
    if (addProductBtn) addProductBtn.addEventListener('click', () => openProductModal());
    
    const addCustomerBtn = document.getElementById('addCustomerBtn');
    if (addCustomerBtn) addCustomerBtn.addEventListener('click', () => openCustomerModal());
    
    // حفظ النماذج
    const productForm = document.getElementById('productForm');
    if (productForm) productForm.addEventListener('submit', handleProductSubmit);
    
    const customerForm = document.getElementById('customerForm');
    if (customerForm) customerForm.addEventListener('submit', handleCustomerSubmit);
    
    // POS - البحث والفلاتر
    const posSearch = document.getElementById('posSearch');
    if (posSearch) posSearch.addEventListener('input', handlePOSSearch);
    
    // POS - أزرار الفئات
    document.querySelectorAll('.category-btn').forEach(btn => {
        btn.addEventListener('click', function() {
            document.querySelectorAll('.category-btn').forEach(b => b.classList.remove('active'));
            this.classList.add('active');
            const category = this.getAttribute('data-category');
            displayPOSProducts(category);
        });
    });
    
    // السلة
    const clearCartBtn = document.getElementById('clearCart');
    if (clearCartBtn) clearCartBtn.addEventListener('click', clearCart);
    
    const discountInput = document.getElementById('discountInput');
    if (discountInput) discountInput.addEventListener('input', updateCartSummary);
    
    // طرق الدفع
    document.querySelectorAll('.payment-btn').forEach(btn => {
        btn.addEventListener('click', function() {
            document.querySelectorAll('.payment-btn').forEach(b => b.classList.remove('active'));
            this.classList.add('active');
            POSApp.state.currentPaymentMethod = this.getAttribute('data-method');
        });
    });
    
    const checkoutBtn = document.getElementById('checkoutBtn');
    if (checkoutBtn) checkoutBtn.addEventListener('click', handleCheckout);
    
    // المنتجات
    document.querySelectorAll('.view-btn').forEach(btn => {
        btn.addEventListener('click', function() {
            document.querySelectorAll('.view-btn').forEach(b => b.classList.remove('active'));
            this.classList.add('active');
            POSApp.state.productsView = this.getAttribute('data-view');
            displayProducts();
        });
    });
    
    const productsSearch = document.getElementById('productsSearch');
    if (productsSearch) productsSearch.addEventListener('input', filterProducts);
    
    const categoryFilter = document.getElementById('categoryFilter');
    if (categoryFilter) categoryFilter.addEventListener('change', filterProducts);
    
    const stockFilter = document.getElementById('stockFilter');
    if (stockFilter) stockFilter.addEventListener('change', filterProducts);
    
    // العملاء
    const customersSearch = document.getElementById('customersSearch');
    if (customersSearch) customersSearch.addEventListener('input', filterCustomers);
    
    // المبيعات
    const salesSearch = document.getElementById('salesSearch');
    if (salesSearch) salesSearch.addEventListener('input', filterSales);
    
    const paymentMethodFilter = document.getElementById('paymentMethodFilter');
    if (paymentMethodFilter) paymentMethodFilter.addEventListener('change', filterSales);
    
    const dateFilter = document.getElementById('dateFilter');
    if (dateFilter) dateFilter.addEventListener('change', filterSales);
    
    const exportSalesBtn = document.getElementById('exportSales');
    if (exportSalesBtn) exportSalesBtn.addEventListener('click', exportSales);
    
    // التقارير
    const reportPeriod = document.getElementById('reportPeriod');
    if (reportPeriod) reportPeriod.addEventListener('change', updateReports);
    
    const printReportBtn = document.getElementById('printReport');
    if (printReportBtn) printReportBtn.addEventListener('click', printReport);
    
    // لوحة التحكم
    const refreshDashboardBtn = document.getElementById('refreshDashboard');
    if (refreshDashboardBtn) refreshDashboardBtn.addEventListener('click', () => loadPage('dashboard'));
    
    // الإعدادات
    const generateBarcodeBtn = document.getElementById('generateBarcode');
    if (generateBarcodeBtn) {
        generateBarcodeBtn.addEventListener('click', () => {
            const barcodeInput = document.getElementById('productBarcode');
            if (barcodeInput) barcodeInput.value = generateBarcode();
        });
    }
    
    const saveSettingsBtn = document.getElementById('saveSettings');
    if (saveSettingsBtn) saveSettingsBtn.addEventListener('click', saveSettings);
    
    const exportDataBtn = document.getElementById('exportData');
    if (exportDataBtn) exportDataBtn.addEventListener('click', exportAllData);
    
    const importDataBtn = document.getElementById('importData');
    if (importDataBtn) importDataBtn.addEventListener('click', importAllData);
    
    const clearAllDataBtn = document.getElementById('clearAllData');
    if (clearAllDataBtn) clearAllDataBtn.addEventListener('click', clearAllData);
    
    const printInvoiceBtn = document.getElementById('printInvoice');
    if (printInvoiceBtn) printInvoiceBtn.addEventListener('click', () => window.print());
    
    // تحميل قائمة العملاء
    loadCustomerSelect();
    
    // View All Links
    document.querySelectorAll('.view-all').forEach(link => {
        link.addEventListener('click', function(e) {
            e.preventDefault();
            const page = this.getAttribute('data-page');
            if (page) loadPage(page);
        });
    });
    
    console.log('✅ تم تهيئة واجهة المستخدم بنجاح');
}

// ==================== التنقل بين الصفحات ====================
function loadPage(pageName) {
    document.querySelectorAll('.page').forEach(page => page.classList.remove('active'));
    document.querySelectorAll('.nav-item').forEach(item => item.classList.remove('active'));
    
    const page = document.getElementById(pageName + 'Page');
    if (page) {
        page.classList.add('active');
        POSApp.state.currentPage = pageName;
    }
    
    const navItem = document.querySelector(`[data-page="${pageName}"]`);
    if (navItem) navItem.classList.add('active');
    
    switch(pageName) {
        case 'dashboard':
            loadDashboard();
            break;
        case 'pos':
            loadPOS();
            break;
        case 'products':
            displayProducts();
            break;
        case 'customers':
            displayCustomers();
            break;
        case 'sales':
            displaySales();
            break;
        case 'reports':
            loadReports();
            break;
    }
    
    if (window.innerWidth <= 968) {
        const menu = document.querySelector('.navbar-menu');
        if (menu) menu.classList.remove('active');
    }
}

// ==================== لوحة التحكم ====================
function loadDashboard() {
    updateDashboardStats();
    loadDashboardCharts();
    loadRecentTransactions();
    loadTopProducts();
}

function updateDashboardStats() {
    const totalSales = POSApp.data.sales.reduce((sum, sale) => sum + sale.total, 0);
    const totalOrders = POSApp.data.sales.length;
    const totalProducts = POSApp.data.products.length;
    const totalCustomers = POSApp.data.customers.length;
    
    const totalSalesEl = document.getElementById('totalSalesValue');
    const totalOrdersEl = document.getElementById('totalOrdersValue');
    const totalProductsEl = document.getElementById('totalProductsValue');
    const totalCustomersEl = document.getElementById('totalCustomersValue');
    
    if (totalSalesEl) totalSalesEl.textContent = formatCurrency(totalSales);
    if (totalOrdersEl) totalOrdersEl.textContent = totalOrders;
    if (totalProductsEl) totalProductsEl.textContent = totalProducts;
    if (totalCustomersEl) totalCustomersEl.textContent = totalCustomers;
}

function loadDashboardCharts() {
    const salesCtx = document.getElementById('salesChart');
    if (salesCtx) {
        const salesData = getSalesChartData();
        
        if (POSApp.charts.sales) POSApp.charts.sales.destroy();
        
        POSApp.charts.sales = new Chart(salesCtx, {
            type: 'line',
            data: {
                labels: salesData.labels,
                datasets: [{
                    label: 'المبيعات',
                    data: salesData.values,
                    borderColor: '#493628',
                    backgroundColor: 'rgba(73, 54, 40, 0.1)',
                    tension: 0.4,
                    fill: true,
                    borderWidth: 3
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: { display: false },
                    tooltip: {
                        backgroundColor: 'rgba(73, 54, 40, 0.9)',
                        padding: 12,
                        callbacks: {
                            label: (context) => 'المبيعات: ' + formatCurrency(context.parsed.y)
                        }
                    }
                },
                scales: {
                    y: {
                        beginAtZero: true,
                        ticks: {
                            callback: (value) => formatCurrency(value)
                        }
                    }
                }
            }
        });
    }
    
    const categoryCtx = document.getElementById('categoryChart');
    if (categoryCtx) {
        const categoryData = getCategoryChartData();
        
        if (POSApp.charts.category) POSApp.charts.category.destroy();
        
        POSApp.charts.category = new Chart(categoryCtx, {
            type: 'doughnut',
            data: {
                labels: categoryData.labels,
                datasets: [{
                    data: categoryData.values,
                    backgroundColor: ['#493628', '#AB886D', '#D6C0B3', '#E4E0E1'],
                    borderWidth: 0
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: {
                        position: 'bottom',
                        labels: { padding: 15, usePointStyle: true }
                    }
                }
            }
        });
    }
}

function getSalesChartData() {
    const months = ['يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو', 
                    'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر'];
    const monthlySales = new Array(12).fill(0);
    
    POSApp.data.sales.forEach(sale => {
        const month = new Date(sale.date).getMonth();
        monthlySales[month] += sale.total;
    });
    
    return { labels: months, values: monthlySales };
}

function getCategoryChartData() {
    const categories = {
        'food': { label: 'أطعمة', total: 0 },
        'drinks': { label: 'مشروبات', total: 0 },
        'electronics': { label: 'إلكترونيات', total: 0 },
        'stationery': { label: 'قرطاسية', total: 0 }
    };
    
    POSApp.data.sales.forEach(sale => {
        sale.items.forEach(item => {
            const product = POSApp.data.products.find(p => p.name === item.name);
            if (product && categories[product.category]) {
                categories[product.category].total += item.total;
            }
        });
    });
    
    return {
        labels: Object.values(categories).map(c => c.label),
        values: Object.values(categories).map(c => c.total)
    };
}

function loadRecentTransactions() {
    const container = document.getElementById('recentTransactions');
    if (!container) return;
    
    const recentSales = POSApp.data.sales.slice(-5).reverse();
    
    if (recentSales.length === 0) {
        container.innerHTML = '<p style="text-align: center; color: var(--text-secondary); padding: 2rem;">لا توجد معاملات</p>';
        return;
    }
    
    container.innerHTML = recentSales.map(sale => {
        const date = new Date(sale.date);
        const paymentIcons = {
            cash: 'money-bill-wave',
            card: 'credit-card',
            wallet: 'wallet'
        };
        
        return `
            <div class="transaction-item">
                <div class="transaction-info">
                    <div class="transaction-icon" style="background: linear-gradient(135deg, #10b981 0%, #059669 100%); color: white;">
                        <i class="fas fa-${paymentIcons[sale.paymentMethod]}"></i>
                    </div>
                    <div class="transaction-details">
                        <div class="transaction-id">${sale.invoiceNumber}</div>
                        <div class="transaction-date">${formatDate(date)}</div>
                    </div>
                </div>
                <div class="transaction-amount">${formatCurrency(sale.total)}</div>
            </div>
        `;
    }).join('');
}

function loadTopProducts() {
    const container = document.getElementById('topProducts');
    if (!container) return;
    
    const topProducts = [...POSApp.data.products]
        .sort((a, b) => (b.sold || 0) - (a.sold || 0))
        .slice(0, 5);
    
    if (topProducts.length === 0) {
        container.innerHTML = '<p style="text-align: center; color: var(--text-secondary); padding: 2rem;">لا توجد منتجات</p>';
        return;
    }
    
    container.innerHTML = topProducts.map((product, index) => {
        const rankColors = ['#FFD700', '#C0C0C0', '#CD7F32', '#AB886D', '#D6C0B3'];
        
        return `
            <div class="product-item">
                <div class="product-info">
                    <div class="product-rank" style="background: ${rankColors[index]}; color: white;">
                        ${index + 1}
                    </div>
                    <div class="product-details">
                        <div class="product-name">${product.name}</div>
                        <div class="product-sales">${product.sold || 0} مبيعة</div>
                    </div>
                </div>
                <div class="product-revenue">${formatCurrency(product.price * (product.sold || 0))}</div>
            </div>
        `;
    }).join('');
}

// ==================== نقطة البيع POS ====================
function loadPOS() {
    displayPOSProducts();
    updateCartDisplay();
}

function displayPOSProducts(category = 'all') {
    const grid = document.getElementById('posProductsGrid');
    if (!grid) return;
    
    // التحقق من صحة البيانات
    if (!POSApp.data || !POSApp.data.products || !Array.isArray(POSApp.data.products)) {
        grid.innerHTML = '<p style="grid-column: 1/-1; text-align: center; padding: 3rem; color: var(--text-secondary);">جاري تحميل المنتجات...</p>';
        console.error('❌ المنتجات غير محملة');
        return;
    }
    
    let products = POSApp.data.products;
    
    if (category !== 'all') {
        products = products.filter(p => p.category === category);
    }
    
    if (products.length === 0) {
        grid.innerHTML = '<p style="grid-column: 1/-1; text-align: center; padding: 3rem; color: var(--text-secondary);">لا توجد منتجات</p>';
        return;
    }
    
    grid.innerHTML = products.map(product => {
        const isOutOfStock = product.stock === 0;
        const isLowStock = product.stock > 0 && product.stock <= POSApp.data.settings.lowStockThreshold;
        const icon = getCategoryIcon(product.category);
        
        return `
            <div class="pos-product-card ${isOutOfStock ? 'out-of-stock' : ''}" 
                 data-product-id="${product.id}">
                <div class="product-icon">
                    <i class="fas fa-${icon}"></i>
                </div>
                <div class="product-name">${product.name}</div>
                <div class="product-price">${formatCurrency(product.price)}</div>
                <div class="product-stock ${isLowStock ? 'low' : ''}">
                    ${product.stock} متوفر
                </div>
            </div>
        `;
    }).join('');
    
    // ربط الأحداث بالمنتجات بعد إنشائها
    grid.querySelectorAll('.pos-product-card:not(.out-of-stock)').forEach(card => {
        card.addEventListener('click', function() {
            const productId = this.getAttribute('data-product-id');
            addToCart(productId);
        });
    });
}

function handlePOSSearch(e) {
    const searchTerm = e.target.value.toLowerCase();
    
    if (!POSApp.data || !POSApp.data.products) {
        console.error('❌ البيانات غير محملة');
        return;
    }
    
    const products = POSApp.data.products.filter(p => 
        p.name.toLowerCase().includes(searchTerm) ||
        p.barcode.includes(searchTerm)
    );
    
    const grid = document.getElementById('posProductsGrid');
    if (!grid) return;
    
    if (products.length === 0) {
        grid.innerHTML = '<p style="grid-column: 1/-1; text-align: center; padding: 3rem; color: var(--text-secondary);">لا توجد نتائج</p>';
        return;
    }
    
    grid.innerHTML = products.map(product => {
        const isOutOfStock = product.stock === 0;
        const isLowStock = product.stock > 0 && product.stock <= POSApp.data.settings.lowStockThreshold;
        const icon = getCategoryIcon(product.category);
        
        return `
            <div class="pos-product-card ${isOutOfStock ? 'out-of-stock' : ''}" 
                 data-product-id="${product.id}">
                <div class="product-icon">
                    <i class="fas fa-${icon}"></i>
                </div>
                <div class="product-name">${product.name}</div>
                <div class="product-price">${formatCurrency(product.price)}</div>
                <div class="product-stock ${isLowStock ? 'low' : ''}">
                    ${product.stock} متوفر
                </div>
            </div>
        `;
    }).join('');
    
    // ربط الأحداث بالمنتجات بعد إنشائها
    grid.querySelectorAll('.pos-product-card:not(.out-of-stock)').forEach(card => {
        card.addEventListener('click', function() {
            const productId = this.getAttribute('data-product-id');
            addToCart(productId);
        });
    });
}

function addToCart(productId) {
    // التأكد من أن البيانات محملة
    if (!POSApp.data || !POSApp.data.products || !Array.isArray(POSApp.data.products)) {
        console.error('❌ البيانات غير محملة بشكل صحيح');
        showToast('error', 'خطأ', 'فشل تحميل البيانات، يرجى إعادة تحميل الصفحة');
        return;
    }
    
    const product = POSApp.data.products.find(p => p.id === productId);
    
    if (!product) {
        console.error('❌ المنتج غير موجود:', productId);
        showToast('error', 'خطأ', 'المنتج غير موجود');
        return;
    }
    
    if (product.stock === 0) {
        showToast('error', 'تنبيه', 'المنتج غير متوفر في المخزون');
        return;
    }
    
    // تهيئة السلة إذا لم تكن موجودة
    if (!Array.isArray(POSApp.data.cart)) {
        POSApp.data.cart = [];
    }
    
    const existingItem = POSApp.data.cart.find(item => item.productId === productId);
    
    if (existingItem) {
        if (existingItem.quantity < product.stock) {
            existingItem.quantity++;
        } else {
            showToast('error', 'تنبيه', 'الكمية المتوفرة غير كافية');
            return;
        }
    } else {
        POSApp.data.cart.push({
            productId: productId,
            name: product.name,
            price: product.price,
            quantity: 1
        });
    }
    
    updateCartDisplay();
    showToast('success', 'تم الإضافة', `تم إضافة ${product.name} إلى السلة`);
}

function updateCartDisplay() {
    const container = document.getElementById('cartItems');
    const checkoutBtn = document.getElementById('checkoutBtn');
    
    if (!container) return;
    
    // التأكد من وجود السلة
    if (!Array.isArray(POSApp.data.cart)) {
        POSApp.data.cart = [];
    }
    
    if (POSApp.data.cart.length === 0) {
        container.innerHTML = `
            <div class="empty-cart">
                <i class="fas fa-shopping-basket"></i>
                <p>السلة فارغة</p>
                <span>ابدأ بإضافة منتجات</span>
            </div>
        `;
        if (checkoutBtn) checkoutBtn.disabled = true;
        updateCartSummary();
        return;
    }
    
    container.innerHTML = POSApp.data.cart.map(item => {
        const total = item.price * item.quantity;
        
        return `
            <div class="cart-item">
                <div class="cart-item-info">
                    <div class="cart-item-name">${item.name}</div>
                    <div class="cart-item-price">${formatCurrency(item.price)}</div>
                </div>
                <div class="cart-item-controls">
                    <button class="qty-btn" data-action="decrease" data-product-id="${item.productId}">
                        <i class="fas fa-minus"></i>
                    </button>
                    <span class="qty-display">${item.quantity}</span>
                    <button class="qty-btn" data-action="increase" data-product-id="${item.productId}">
                        <i class="fas fa-plus"></i>
                    </button>
                </div>
                <div class="cart-item-total">${formatCurrency(total)}</div>
                <button class="btn-remove-item" data-product-id="${item.productId}">
                    <i class="fas fa-trash"></i>
                </button>
            </div>
        `;
    }).join('');
    
    // ربط الأحداث بأزرار السلة
    container.querySelectorAll('.qty-btn').forEach(btn => {
        btn.addEventListener('click', function() {
            const productId = this.getAttribute('data-product-id');
            const action = this.getAttribute('data-action');
            const change = action === 'increase' ? 1 : -1;
            updateCartItemQty(productId, change);
        });
    });
    
    container.querySelectorAll('.btn-remove-item').forEach(btn => {
        btn.addEventListener('click', function() {
            const productId = this.getAttribute('data-product-id');
            removeFromCart(productId);
        });
    });
    
    if (checkoutBtn) checkoutBtn.disabled = false;
    updateCartSummary();
}

function updateCartItemQty(productId, change) {
    if (!Array.isArray(POSApp.data.cart)) {
        POSApp.data.cart = [];
        return;
    }
    
    const item = POSApp.data.cart.find(i => i.productId === productId);
    const product = POSApp.data.products.find(p => p.id === productId);
    
    if (!item || !product) return;
    
    const newQty = item.quantity + change;
    
    if (newQty <= 0) {
        removeFromCart(productId);
        return;
    }
    
    if (newQty > product.stock) {
        showToast('error', 'تنبيه', 'الكمية المتوفرة غير كافية');
        return;
    }
    
    item.quantity = newQty;
    updateCartDisplay();
}

function removeFromCart(productId) {
    if (!Array.isArray(POSApp.data.cart)) {
        POSApp.data.cart = [];
        return;
    }
    
    POSApp.data.cart = POSApp.data.cart.filter(item => item.productId !== productId);
    updateCartDisplay();
}

function clearCart() {
    if (!Array.isArray(POSApp.data.cart) || POSApp.data.cart.length === 0) return;
    
    if (confirm('هل أنت متأكد من إفراغ السلة؟')) {
        POSApp.data.cart = [];
        const discountInput = document.getElementById('discountInput');
        if (discountInput) discountInput.value = 0;
        POSApp.state.discount = 0;
        updateCartDisplay();
        showToast('success', 'تم الإفراغ', 'تم إفراغ السلة بنجاح');
    }
}

function updateCartSummary() {
    if (!Array.isArray(POSApp.data.cart)) {
        POSApp.data.cart = [];
    }
    
    const subtotal = POSApp.data.cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    const discountInput = document.getElementById('discountInput');
    const discount = parseFloat(discountInput?.value || 0);
    const discountAmount = subtotal * (discount / 100);
    const afterDiscount = subtotal - discountAmount;
    const tax = afterDiscount * (POSApp.data.settings.taxRate / 100);
    const total = afterDiscount + tax;
    
    POSApp.state.discount = discount;
    
    const subtotalEl = document.getElementById('cartSubtotal');
    const taxEl = document.getElementById('cartTax');
    const totalEl = document.getElementById('cartTotal');
    
    if (subtotalEl) subtotalEl.textContent = formatCurrency(subtotal);
    if (taxEl) taxEl.textContent = formatCurrency(tax);
    if (totalEl) totalEl.textContent = formatCurrency(total);
}

function handleCheckout() {
    if (!Array.isArray(POSApp.data.cart) || POSApp.data.cart.length === 0) {
        showToast('error', 'خطأ', 'السلة فارغة');
        return;
    }
    
    const subtotal = POSApp.data.cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    const discount = POSApp.state.discount;
    const discountAmount = subtotal * (discount / 100);
    const afterDiscount = subtotal - discountAmount;
    const tax = afterDiscount * (POSApp.data.settings.taxRate / 100);
    const total = afterDiscount + tax;
    
    const customerSelect = document.getElementById('customerSelect');
    
    const sale = {
        id: generateId(),
        invoiceNumber: `INV-${String(POSApp.data.sales.length + 1001).padStart(6, '0')}`,
        date: new Date().toISOString(),
        customerId: customerSelect?.value || null,
        items: [...POSApp.data.cart],
        subtotal: subtotal,
        discount: discount,
        discountAmount: discountAmount,
        tax: tax,
        total: total,
        paymentMethod: POSApp.state.currentPaymentMethod
    };
    
    // تحديث المخزون
    POSApp.data.cart.forEach(item => {
        const product = POSApp.data.products.find(p => p.id === item.productId);
        if (product) {
            product.stock -= item.quantity;
            product.sold = (product.sold || 0) + item.quantity;
        }
    });
    
    // تحديث بيانات العميل
    if (sale.customerId) {
        const customer = POSApp.data.customers.find(c => c.id === sale.customerId);
        if (customer) {
            customer.totalPurchases += total;
            customer.ordersCount++;
        }
    }
    
    POSApp.data.sales.push(sale);
    saveData();
    
    showInvoice(sale);
    
    POSApp.data.cart = [];
    const discountInput = document.getElementById('discountInput');
    if (discountInput) discountInput.value = 0;
    POSApp.state.discount = 0;
    updateCartDisplay();
    displayPOSProducts();
    
    showToast('success', 'تم الدفع', 'تم إتمام عملية البيع بنجاح');
}

function showInvoice(sale) {
    const customer = POSApp.data.customers.find(c => c.id === sale.customerId);
    const date = new Date(sale.date);
    
    const paymentMethodNames = {
        cash: 'نقدي',
        card: 'بطاقة',
        wallet: 'محفظة'
    };
    
    const invoiceHTML = `
        <div style="max-width: 600px; margin: 0 auto; font-family: 'Cairo', sans-serif;">
            <div style="text-align: center; padding: 2rem 0; border-bottom: 2px solid #493628;">
                <h1 style="color: #493628; margin-bottom: 0.5rem;">فاتورة ضريبية</h1>
                <h2 style="color: #AB886D; font-size: 1.25rem;">${POSApp.data.settings.storeName}</h2>
            </div>
            
            <div style="padding: 1.5rem 0; display: grid; grid-template-columns: 1fr 1fr; gap: 1rem;">
                <div>
                    <p style="margin: 0.5rem 0;"><strong>رقم الفاتورة:</strong> ${sale.invoiceNumber}</p>
                    <p style="margin: 0.5rem 0;"><strong>التاريخ:</strong> ${formatDateTime(date)}</p>
                </div>
                <div style="text-align: left;">
                    <p style="margin: 0.5rem 0;"><strong>العميل:</strong> ${customer ? customer.name : 'عميل عادي'}</p>
                    <p style="margin: 0.5rem 0;"><strong>طريقة الدفع:</strong> ${paymentMethodNames[sale.paymentMethod]}</p>
                </div>
            </div>
            
            <table style="width: 100%; border-collapse: collapse; margin: 1rem 0;">
                <thead>
                    <tr style="background: #f5f3f4; border-bottom: 2px solid #493628;">
                        <th style="padding: 0.75rem; text-align: right;">المنتج</th>
                        <th style="padding: 0.75rem; text-align: center;">السعر</th>
                        <th style="padding: 0.75rem; text-align: center;">الكمية</th>
                        <th style="padding: 0.75rem; text-align: left;">الإجمالي</th>
                    </tr>
                </thead>
                <tbody>
                    ${sale.items.map(item => `
                        <tr style="border-bottom: 1px solid #e4e0e1;">
                            <td style="padding: 0.75rem;">${item.name}</td>
                            <td style="padding: 0.75rem; text-align: center;">${formatCurrency(item.price)}</td>
                            <td style="padding: 0.75rem; text-align: center;">${item.quantity}</td>
                            <td style="padding: 0.75rem; text-align: left;">${formatCurrency(item.price * item.quantity)}</td>
                        </tr>
                    `).join('')}
                </tbody>
            </table>
            
            <div style="padding: 1.5rem; background: #f5f3f4; border-radius: 12px; margin-top: 1rem;">
                <div style="display: flex; justify-content: space-between; margin: 0.5rem 0;">
                    <span>المجموع الفرعي:</span>
                    <span><strong>${formatCurrency(sale.subtotal)}</strong></span>
                </div>
                ${sale.discount > 0 ? `
                    <div style="display: flex; justify-content: space-between; margin: 0.5rem 0; color: #10b981;">
                        <span>الخصم (${sale.discount}%):</span>
                        <span><strong>- ${formatCurrency(sale.discountAmount)}</strong></span>
                    </div>
                ` : ''}
                <div style="display: flex; justify-content: space-between; margin: 0.5rem 0;">
                    <span>الضريبة (${POSApp.data.settings.taxRate}%):</span>
                    <span><strong>${formatCurrency(sale.tax)}</strong></span>
                </div>
                <div style="display: flex; justify-content: space-between; margin-top: 1rem; padding-top: 1rem; border-top: 2px solid #493628; font-size: 1.25rem; color: #493628;">
                    <span><strong>الإجمالي:</strong></span>
                    <span><strong>${formatCurrency(sale.total)}</strong></span>
                </div>
            </div>
            
            <div style="text-align: center; padding: 2rem 0; color: #6b7280;">
                <p style="margin: 0.5rem 0;">شكراً لتعاملكم معنا</p>
                <p style="margin: 0.5rem 0; font-size: 0.9rem;">تم الإصدار بواسطة نظام POS الاحترافي</p>
            </div>
        </div>
    `;
    
    const invoiceContent = document.getElementById('invoiceContent');
    if (invoiceContent) {
        invoiceContent.innerHTML = invoiceHTML;
        openModal('invoiceModal');
    }
}

// ==================== إدارة المنتجات ====================
function displayProducts() {
    filterProducts();
}

function filterProducts() {
    if (!POSApp.data || !POSApp.data.products) {
        console.error('❌ البيانات غير محملة');
        return;
    }
    
    const searchInput = document.getElementById('productsSearch');
    const categoryFilter = document.getElementById('categoryFilter');
    const stockFilter = document.getElementById('stockFilter');
    
    const searchTerm = searchInput?.value.toLowerCase() || '';
    const categoryValue = categoryFilter?.value || 'all';
    const stockValue = stockFilter?.value || 'all';
    
    let products = POSApp.data.products.filter(p => {
        const matchesSearch = p.name.toLowerCase().includes(searchTerm) || 
                            p.barcode.includes(searchTerm);
        const matchesCategory = categoryValue === 'all' || p.category === categoryValue;
        
        let matchesStock = true;
        if (stockValue === 'instock') {
            matchesStock = p.stock > POSApp.data.settings.lowStockThreshold;
        } else if (stockValue === 'lowstock') {
            matchesStock = p.stock > 0 && p.stock <= POSApp.data.settings.lowStockThreshold;
        } else if (stockValue === 'outofstock') {
            matchesStock = p.stock === 0;
        }
        
        return matchesSearch && matchesCategory && matchesStock;
    });
    
    const grid = document.getElementById('productsGrid');
    if (!grid) return;
    
    if (products.length === 0) {
        grid.innerHTML = '<p style="grid-column: 1/-1; text-align: center; padding: 3rem; color: var(--text-secondary);">لا توجد منتجات</p>';
        return;
    }
    
    grid.innerHTML = products.map(product => {
        const icon = getCategoryIcon(product.category);
        const categoryName = getCategoryName(product.category);
        
        let stockBadge = 'in-stock';
        let stockText = 'متوفر';
        if (product.stock === 0) {
            stockBadge = 'out-of-stock';
            stockText = 'غير متوفر';
        } else if (product.stock <= POSApp.data.settings.lowStockThreshold) {
            stockBadge = 'low-stock';
            stockText = 'مخزون منخفض';
        }
        
        return `
            <div class="product-card">
                <span class="product-badge ${stockBadge}">${stockText}</span>
                <div class="product-image">
                    <i class="fas fa-${icon}"></i>
                </div>
                <div class="product-category">${categoryName}</div>
                <h3 class="product-title">${product.name}</h3>
                <p class="product-description">${product.description || 'لا يوجد وصف'}</p>
                <div class="product-details">
                    <div class="product-detail-item">
                        <span class="detail-label">السعر</span>
                        <span class="detail-value">${formatCurrency(product.price)}</span>
                    </div>
                    <div class="product-detail-item">
                        <span class="detail-label">المخزون</span>
                        <span class="detail-value">${product.stock}</span>
                    </div>
                </div>
                <div class="product-actions">
                    <button class="btn btn-secondary btn-sm" data-action="edit" data-product-id="${product.id}">
                        <i class="fas fa-edit"></i> تعديل
                    </button>
                    <button class="btn btn-danger btn-sm" data-action="delete" data-product-id="${product.id}">
                        <i class="fas fa-trash"></i> حذف
                    </button>
                </div>
            </div>
        `;
    }).join('');
    
    // ربط الأحداث بالأزرار
    grid.querySelectorAll('[data-action="edit"]').forEach(btn => {
        btn.addEventListener('click', function() {
            const productId = this.getAttribute('data-product-id');
            editProduct(productId);
        });
    });
    
    grid.querySelectorAll('[data-action="delete"]').forEach(btn => {
        btn.addEventListener('click', function() {
            const productId = this.getAttribute('data-product-id');
            deleteProduct(productId);
        });
    });
}

function openProductModal(productId = null) {
    const modal = document.getElementById('productModal');
    const title = document.getElementById('productModalTitle');
    const form = document.getElementById('productForm');
    
    if (productId) {
        const product = POSApp.data.products.find(p => p.id === productId);
        if (product) {
            if (title) title.innerHTML = '<i class="fas fa-edit"></i> تعديل منتج';
            
            const idInput = document.getElementById('productId');
            const nameInput = document.getElementById('productName');
            const categoryInput = document.getElementById('productCategory');
            const priceInput = document.getElementById('productPrice');
            const stockInput = document.getElementById('productStock');
            const barcodeInput = document.getElementById('productBarcode');
            const descInput = document.getElementById('productDescription');
            
            if (idInput) idInput.value = product.id;
            if (nameInput) nameInput.value = product.name;
            if (categoryInput) categoryInput.value = product.category;
            if (priceInput) priceInput.value = product.price;
            if (stockInput) stockInput.value = product.stock;
            if (barcodeInput) barcodeInput.value = product.barcode;
            if (descInput) descInput.value = product.description || '';
        }
    } else {
        if (title) title.innerHTML = '<i class="fas fa-plus"></i> إضافة منتج';
        if (form) form.reset();
        const idInput = document.getElementById('productId');
        if (idInput) idInput.value = '';
    }
    
    openModal('productModal');
}

function handleProductSubmit(e) {
    e.preventDefault();
    
    const idInput = document.getElementById('productId');
    const nameInput = document.getElementById('productName');
    const categoryInput = document.getElementById('productCategory');
    const priceInput = document.getElementById('productPrice');
    const stockInput = document.getElementById('productStock');
    const barcodeInput = document.getElementById('productBarcode');
    const descInput = document.getElementById('productDescription');
    
    const productId = idInput?.value;
    const productData = {
        name: nameInput?.value,
        category: categoryInput?.value,
        price: parseFloat(priceInput?.value || 0),
        stock: parseInt(stockInput?.value || 0),
        barcode: barcodeInput?.value || generateBarcode(),
        description: descInput?.value,
        sold: 0
    };
    
    if (productId) {
        const product = POSApp.data.products.find(p => p.id === productId);
        if (product) {
            Object.assign(product, productData);
            showToast('success', 'تم التعديل', 'تم تعديل المنتج بنجاح');
        }
    } else {
        POSApp.data.products.push({
            id: generateId(),
            ...productData
        });
        showToast('success', 'تم الإضافة', 'تم إضافة المنتج بنجاح');
    }
    
    saveData();
    closeModal('productModal');
    displayProducts();
    displayPOSProducts();
}

function editProduct(productId) {
    openProductModal(productId);
}

function deleteProduct(productId) {
    if (confirm('هل أنت متأكد من حذف هذا المنتج؟')) {
        POSApp.data.products = POSApp.data.products.filter(p => p.id !== productId);
        saveData();
        displayProducts();
        displayPOSProducts();
        showToast('success', 'تم الحذف', 'تم حذف المنتج بنجاح');
    }
}

// ==================== إدارة العملاء ====================
function displayCustomers() {
    filterCustomers();
}

function filterCustomers() {
    if (!POSApp.data || !POSApp.data.customers) {
        console.error('❌ البيانات غير محملة');
        return;
    }
    
    const searchInput = document.getElementById('customersSearch');
    const searchTerm = searchInput?.value.toLowerCase() || '';
    
    let customers = POSApp.data.customers.filter(c => 
        c.name.toLowerCase().includes(searchTerm) ||
        c.phone.includes(searchTerm) ||
        (c.email && c.email.toLowerCase().includes(searchTerm))
    );
    
    const grid = document.getElementById('customersGrid');
    if (!grid) return;
    
    if (customers.length === 0) {
        grid.innerHTML = '<p style="grid-column: 1/-1; text-align: center; padding: 3rem; color: var(--text-secondary);">لا يوجد عملاء</p>';
        return;
    }
    
    grid.innerHTML = customers.map(customer => {
        const initials = customer.name.split(' ').map(n => n[0]).join('').substring(0, 2);
        const joinDate = new Date(customer.joinDate);
        
        return `
            <div class="customer-card">
                <div class="customer-header">
                    <div class="customer-avatar">${initials}</div>
                    <div class="customer-info">
                        <h3 class="customer-name">${customer.name}</h3>
                        <p class="customer-meta">عضو منذ ${formatDate(joinDate)}</p>
                    </div>
                </div>
                
                <div class="customer-stats">
                    <div class="customer-stat">
                        <div class="stat-value-sm">${customer.ordersCount}</div>
                        <div class="stat-label-sm">طلب</div>
                    </div>
                    <div class="customer-stat">
                        <div class="stat-value-sm">${formatCurrency(customer.totalPurchases)}</div>
                        <div class="stat-label-sm">إجمالي المشتريات</div>
                    </div>
                </div>
                
                <div class="customer-contact">
                    <div class="contact-item">
                        <i class="fas fa-phone"></i>
                        <span>${customer.phone}</span>
                    </div>
                    ${customer.email ? `
                        <div class="contact-item">
                            <i class="fas fa-envelope"></i>
                            <span>${customer.email}</span>
                        </div>
                    ` : ''}
                    ${customer.address ? `
                        <div class="contact-item">
                            <i class="fas fa-map-marker-alt"></i>
                            <span>${customer.address}</span>
                        </div>
                    ` : ''}
                </div>
                
                <div class="customer-actions">
                    <button class="btn btn-secondary btn-sm" data-action="edit-customer" data-customer-id="${customer.id}">
                        <i class="fas fa-edit"></i> تعديل
                    </button>
                    <button class="btn btn-danger btn-sm" data-action="delete-customer" data-customer-id="${customer.id}">
                        <i class="fas fa-trash"></i> حذف
                    </button>
                </div>
            </div>
        `;
    }).join('');
    
    // ربط الأحداث
    grid.querySelectorAll('[data-action="edit-customer"]').forEach(btn => {
        btn.addEventListener('click', function() {
            const customerId = this.getAttribute('data-customer-id');
            editCustomer(customerId);
        });
    });
    
    grid.querySelectorAll('[data-action="delete-customer"]').forEach(btn => {
        btn.addEventListener('click', function() {
            const customerId = this.getAttribute('data-customer-id');
            deleteCustomer(customerId);
        });
    });
}

function loadCustomerSelect() {
    const select = document.getElementById('customerSelect');
    if (!select) return;
    
    if (!POSApp.data || !POSApp.data.customers) {
        select.innerHTML = '<option value="">عميل عادي</option>';
        return;
    }
    
    select.innerHTML = '<option value="">عميل عادي</option>' +
        POSApp.data.customers.map(c => `<option value="${c.id}">${c.name}</option>`).join('');
}

function openCustomerModal(customerId = null) {
    const modal = document.getElementById('customerModal');
    const title = document.getElementById('customerModalTitle');
    const form = document.getElementById('customerForm');
    
    if (customerId) {
        const customer = POSApp.data.customers.find(c => c.id === customerId);
        if (customer) {
            if (title) title.innerHTML = '<i class="fas fa-user-edit"></i> تعديل عميل';
            
            const idInput = document.getElementById('customerId');
            const nameInput = document.getElementById('customerName');
            const phoneInput = document.getElementById('customerPhone');
            const emailInput = document.getElementById('customerEmail');
            const addressInput = document.getElementById('customerAddress');
            
            if (idInput) idInput.value = customer.id;
            if (nameInput) nameInput.value = customer.name;
            if (phoneInput) phoneInput.value = customer.phone;
            if (emailInput) emailInput.value = customer.email || '';
            if (addressInput) addressInput.value = customer.address || '';
        }
    } else {
        if (title) title.innerHTML = '<i class="fas fa-user-plus"></i> إضافة عميل';
        if (form) form.reset();
        const idInput = document.getElementById('customerId');
        if (idInput) idInput.value = '';
    }
    
    openModal('customerModal');
}

function handleCustomerSubmit(e) {
    e.preventDefault();
    
    const idInput = document.getElementById('customerId');
    const nameInput = document.getElementById('customerName');
    const phoneInput = document.getElementById('customerPhone');
    const emailInput = document.getElementById('customerEmail');
    const addressInput = document.getElementById('customerAddress');
    
    const customerId = idInput?.value;
    const customerData = {
        name: nameInput?.value,
        phone: phoneInput?.value,
        email: emailInput?.value,
        address: addressInput?.value
    };
    
    if (customerId) {
        const customer = POSApp.data.customers.find(c => c.id === customerId);
        if (customer) {
            Object.assign(customer, customerData);
            showToast('success', 'تم التعديل', 'تم تعديل بيانات العميل بنجاح');
        }
    } else {
        POSApp.data.customers.push({
            id: generateId(),
            ...customerData,
            totalPurchases: 0,
            ordersCount: 0,
            joinDate: new Date().toISOString()
        });
        showToast('success', 'تم الإضافة', 'تم إضافة العميل بنجاح');
    }
    
    saveData();
    closeModal('customerModal');
    displayCustomers();
    loadCustomerSelect();
}

function editCustomer(customerId) {
    openCustomerModal(customerId);
}

function deleteCustomer(customerId) {
    if (confirm('هل أنت متأكد من حذف هذا العميل؟')) {
        POSApp.data.customers = POSApp.data.customers.filter(c => c.id !== customerId);
        saveData();
        displayCustomers();
        loadCustomerSelect();
        showToast('success', 'تم الحذف', 'تم حذف العميل بنجاح');
    }
}

// ==================== سجل المبيعات ====================
function displaySales() {
    filterSales();
}

function filterSales() {
    if (!POSApp.data || !POSApp.data.sales) {
        console.error('❌ البيانات غير محملة');
        return;
    }
    
    const searchInput = document.getElementById('salesSearch');
    const paymentFilter = document.getElementById('paymentMethodFilter');
    const dateFilterInput = document.getElementById('dateFilter');
    
    const searchTerm = searchInput?.value.toLowerCase() || '';
    const paymentValue = paymentFilter?.value || 'all';
    const dateValue = dateFilterInput?.value || '';
    
    let sales = POSApp.data.sales.filter(s => {
        const matchesSearch = s.invoiceNumber.toLowerCase().includes(searchTerm);
        const matchesPayment = paymentValue === 'all' || s.paymentMethod === paymentValue;
        
        let matchesDate = true;
        if (dateValue) {
            const saleDate = new Date(s.date).toISOString().split('T')[0];
            matchesDate = saleDate === dateValue;
        }
        
        return matchesSearch && matchesPayment && matchesDate;
    });
    
    const tbody = document.getElementById('salesTableBody');
    if (!tbody) return;
    
    if (sales.length === 0) {
        tbody.innerHTML = `
            <tr>
                <td colspan="7" style="text-align: center; padding: 3rem; color: var(--text-secondary);">
                    لا توجد مبيعات
                </td>
            </tr>
        `;
        return;
    }
    
    const reversedSales = [...sales].reverse();
    
    tbody.innerHTML = reversedSales.map(sale => {
        const customer = POSApp.data.customers.find(c => c.id === sale.customerId);
        const date = new Date(sale.date);
        
        const paymentMethodNames = {
            cash: 'نقدي',
            card: 'بطاقة',
            wallet: 'محفظة'
        };
        
        const paymentIcons = {
            cash: 'money-bill-wave',
            card: 'credit-card',
            wallet: 'wallet'
        };
        
        return `
            <tr>
                <td><span class="invoice-number">${sale.invoiceNumber}</span></td>
                <td>${formatDateTime(date)}</td>
                <td>${customer ? customer.name : 'عميل عادي'}</td>
                <td>${sale.items.length} منتج</td>
                <td>
                    <span class="payment-method-badge ${sale.paymentMethod}">
                        <i class="fas fa-${paymentIcons[sale.paymentMethod]}"></i>
                        ${paymentMethodNames[sale.paymentMethod]}
                    </span>
                </td>
                <td><strong>${formatCurrency(sale.total)}</strong></td>
                <td>
                    <div class="action-buttons">
                        <button class="btn btn-secondary btn-sm" data-action="view-sale" data-sale-id="${sale.id}">
                            <i class="fas fa-eye"></i>
                        </button>
                    </div>
                </td>
            </tr>
        `;
    }).join('');
    
    // ربط الأحداث
    tbody.querySelectorAll('[data-action="view-sale"]').forEach(btn => {
        btn.addEventListener('click', function() {
            const saleId = this.getAttribute('data-sale-id');
            viewSaleDetails(saleId);
        });
    });
}

function viewSaleDetails(saleId) {
    const sale = POSApp.data.sales.find(s => s.id === saleId);
    if (sale) {
        showInvoice(sale);
    }
}

function exportSales() {
    if (!POSApp.data || !POSApp.data.sales || POSApp.data.sales.length === 0) {
        showToast('error', 'خطأ', 'لا توجد مبيعات لتصديرها');
        return;
    }
    
    const csv = convertSalesToCSV();
    downloadCSV(csv, `sales_${Date.now()}.csv`);
    showToast('success', 'تم التصدير', 'تم تصدير المبيعات بنجاح');
}

function convertSalesToCSV() {
    const headers = ['رقم الفاتورة', 'التاريخ', 'العميل', 'المنتجات', 'طريقة الدفع', 'المبلغ'];
    const rows = POSApp.data.sales.map(sale => {
        const customer = POSApp.data.customers.find(c => c.id === sale.customerId);
        const date = new Date(sale.date);
        const paymentMethodNames = {
            cash: 'نقدي',
            card: 'بطاقة',
            wallet: 'محفظة'
        };
        
        return [
            sale.invoiceNumber,
            formatDateTime(date),
            customer ? customer.name : 'عميل عادي',
            sale.items.length,
            paymentMethodNames[sale.paymentMethod],
            sale.total
        ].join(',');
    });
    
    return [headers.join(','), ...rows].join('\n');
}

function downloadCSV(csv, filename) {
    const blob = new Blob(['\ufeff' + csv], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = filename;
    link.click();
}

// ==================== التقارير ====================
function loadReports() {
    updateReports();
}

function updateReports() {
    createRevenueChart();
    createInventoryChart();
    createCategoryPerformanceChart();
    createPaymentMethodsChart();
}

function createRevenueChart() {
    const ctx = document.getElementById('revenueChart');
    if (!ctx) return;
    
    const revenueData = getSalesChartData();
    
    if (POSApp.charts.revenue) POSApp.charts.revenue.destroy();
    
    POSApp.charts.revenue = new Chart(ctx, {
        type: 'bar',
        data: {
            labels: revenueData.labels,
            datasets: [{
                label: 'الإيرادات',
                data: revenueData.values,
                backgroundColor: 'rgba(73, 54, 40, 0.8)',
                borderColor: '#493628',
                borderWidth: 2,
                borderRadius: 8
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: { display: false }
            },
            scales: {
                y: {
                    beginAtZero: true,
                    ticks: {
                        callback: (value) => formatCurrency(value)
                    }
                }
            }
        }
    });
}

function createInventoryChart() {
    const ctx = document.getElementById('inventoryChart');
    if (!ctx) return;
    
    const stockData = getStockData();
    
    if (POSApp.charts.inventory) POSApp.charts.inventory.destroy();
    
    POSApp.charts.inventory = new Chart(ctx, {
        type: 'pie',
        data: {
            labels: stockData.labels,
            datasets: [{
                data: stockData.values,
                backgroundColor: ['#10b981', '#f59e0b', '#ef4444'],
                borderWidth: 0
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    position: 'bottom',
                    labels: { padding: 15, usePointStyle: true }
                }
            }
        }
    });
}

function getStockData() {
    let inStock = 0;
    let lowStock = 0;
    let outOfStock = 0;
    
    POSApp.data.products.forEach(p => {
        if (p.stock === 0) {
            outOfStock++;
        } else if (p.stock <= POSApp.data.settings.lowStockThreshold) {
            lowStock++;
        } else {
            inStock++;
        }
    });
    
    return {
        labels: ['متوفر', 'مخزون منخفض', 'غير متوفر'],
        values: [inStock, lowStock, outOfStock]
    };
}

function createCategoryPerformanceChart() {
    const ctx = document.getElementById('categoryPerformanceChart');
    if (!ctx) return;
    
    const categoryData = getCategoryChartData();
    
    if (POSApp.charts.categoryPerformance) POSApp.charts.categoryPerformance.destroy();
    
    POSApp.charts.categoryPerformance = new Chart(ctx, {
        type: 'polarArea',
        data: {
            labels: categoryData.labels,
            datasets: [{
                data: categoryData.values,
                backgroundColor: [
                    'rgba(73, 54, 40, 0.7)',
                    'rgba(171, 136, 109, 0.7)',
                    'rgba(214, 192, 179, 0.7)',
                    'rgba(228, 224, 225, 0.7)'
                ]
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    position: 'bottom',
                    labels: { padding: 15, usePointStyle: true }
                }
            }
        }
    });
}

function createPaymentMethodsChart() {
    const ctx = document.getElementById('paymentMethodsChart');
    if (!ctx) return;
    
    const paymentData = getPaymentMethodsData();
    
    if (POSApp.charts.paymentMethods) POSApp.charts.paymentMethods.destroy();
    
    POSApp.charts.paymentMethods = new Chart(ctx, {
        type: 'doughnut',
        data: {
            labels: paymentData.labels,
            datasets: [{
                data: paymentData.values,
                backgroundColor: ['#10b981', '#3b82f6', '#f59e0b'],
                borderWidth: 0
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    position: 'bottom',
                    labels: { padding: 15, usePointStyle: true }
                }
            }
        }
    });
}

function getPaymentMethodsData() {
    const methods = {
        cash: { label: 'نقدي', count: 0 },
        card: { label: 'بطاقة', count: 0 },
        wallet: { label: 'محفظة', count: 0 }
    };
    
    POSApp.data.sales.forEach(sale => {
        if (methods[sale.paymentMethod]) {
            methods[sale.paymentMethod].count++;
        }
    });
    
    return {
        labels: Object.values(methods).map(m => m.label),
        values: Object.values(methods).map(m => m.count)
    };
}

function printReport() {
    window.print();
}

// ==================== الإعدادات ====================
function saveSettings() {
    const storeNameInput = document.getElementById('storeName');
    const currencyInput = document.getElementById('currency');
    const taxRateInput = document.getElementById('taxRate');
    
    if (storeNameInput) POSApp.data.settings.storeName = storeNameInput.value;
    if (currencyInput) POSApp.data.settings.currency = currencyInput.value;
    if (taxRateInput) POSApp.data.settings.taxRate = parseFloat(taxRateInput.value);
    
    saveData();
    closeModal('settingsModal');
    showToast('success', 'تم الحفظ', 'تم حفظ الإعدادات بنجاح');
}

function exportAllData() {
    const data = JSON.stringify(POSApp.data, null, 2);
    const blob = new Blob([data], { type: 'application/json' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = `pos_backup_${Date.now()}.json`;
    link.click();
    showToast('success', 'تم التصدير', 'تم تصدير البيانات بنجاح');
}

function importAllData() {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = '.json';
    
    input.onchange = function(e) {
        const file = e.target.files[0];
        if (!file) return;
        
        const reader = new FileReader();
        reader.onload = function(event) {
            try {
                const data = JSON.parse(event.target.result);
                POSApp.data = data;
                saveData();
                location.reload();
            } catch (error) {
                showToast('error', 'خطأ', 'فشل استيراد البيانات');
            }
        };
        reader.readAsText(file);
    };
    
    input.click();
}

function clearAllData() {
    if (confirm('هل أنت متأكد من حذف جميع البيانات؟ هذا الإجراء لا يمكن التراجع عنه!')) {
        if (confirm('تأكيد نهائي: سيتم حذف جميع المنتجات والعملاء والمبيعات!')) {
            localStorage.removeItem('posData');
            location.reload();
        }
    }
}

// ==================== Dark Mode ====================
function initDarkMode() {
    const isDark = localStorage.getItem('darkMode') === 'true';
    if (isDark) {
        document.body.setAttribute('data-theme', 'dark');
        POSApp.state.isDarkMode = true;
        const icon = document.querySelector('#darkModeToggle i');
        if (icon) icon.className = 'fas fa-sun';
    }
}

function toggleDarkMode() {
    POSApp.state.isDarkMode = !POSApp.state.isDarkMode;
    
    if (POSApp.state.isDarkMode) {
        document.body.setAttribute('data-theme', 'dark');
        localStorage.setItem('darkMode', 'true');
        const icon = document.querySelector('#darkModeToggle i');
        if (icon) icon.className = 'fas fa-sun';
    } else {
        document.body.removeAttribute('data-theme');
        localStorage.setItem('darkMode', 'false');
        const icon = document.querySelector('#darkModeToggle i');
        if (icon) icon.className = 'fas fa-moon';
    }
}

// ==================== القائمة على الموبايل ====================
function toggleMobileMenu() {
    const menu = document.querySelector('.navbar-menu');
    if (menu) menu.classList.toggle('active');
}

// ==================== النوافذ المنبثقة ====================
function openModal(modalId) {
    const modal = document.getElementById(modalId);
    if (modal) {
        modal.classList.add('active');
        document.body.style.overflow = 'hidden';
    }
}

function closeModal(modalId) {
    const modal = document.getElementById(modalId);
    if (modal) {
        modal.classList.remove('active');
        document.body.style.overflow = '';
    }
}

// ==================== الإشعارات Toast ====================
function showToast(type, title, message) {
    const container = document.getElementById('toastContainer');
    if (!container) {
        console.warn('⚠️ عنصر toastContainer غير موجود');
        console.log(`${type.toUpperCase()}: ${title} - ${message}`);
        return;
    }
    
    const icons = {
        success: 'check-circle',
        error: 'times-circle',
        warning: 'exclamation-triangle',
        info: 'info-circle'
    };
    
    const toast = document.createElement('div');
    toast.className = `toast ${type}`;
    toast.innerHTML = `
        <div class="toast-icon">
            <i class="fas fa-${icons[type]}"></i>
        </div>
        <div class="toast-content">
            <div class="toast-title">${title}</div>
            <div class="toast-message">${message}</div>
        </div>
    `;
    
    container.appendChild(toast);
    
    setTimeout(() => {
        toast.classList.add('removing');
        setTimeout(() => {
            if (container.contains(toast)) {
                container.removeChild(toast);
            }
        }, 300);
    }, 3000);
}

// ==================== دوال مساعدة ====================
function generateId() {
    return 'id_' + Date.now() + '_' + Math.random().toString(36).substring(2, 9);
}

function generateBarcode() {
    return Math.random().toString().substring(2, 15);
}

function formatCurrency(amount) {
    return amount.toFixed(2) + ' ' + POSApp.data.settings.currency;
}

function formatDate(date) {
    return date.toLocaleDateString('ar-JO', {
        year: 'numeric',
        month: 'long',
        day: 'numeric'
    });
}

function formatDateTime(date) {
    return date.toLocaleDateString('ar-JO', {
        year: 'numeric',
        month: 'numeric',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
    });
}

function getCategoryName(category) {
    const names = {
        food: 'أطعمة',
        drinks: 'مشروبات',
        electronics: 'إلكترونيات',
        stationery: 'قرطاسية'
    };
    return names[category] || category;
}

function getCategoryIcon(category) {
    const icons = {
        food: 'utensils',
        drinks: 'coffee',
        electronics: 'laptop',
        stationery: 'pen'
    };
    return icons[category] || 'box';
}

// ==================== تصدير النظام ====================
window.POSApp = POSApp;

console.log('✅ تم تحميل app.js بنجاح - الإصدار 2.2');
// ==================== مسح الباركود - Barcode Scanner ====================

// متغيرات الماسح الضوئي
let barcodeScanner = {
    codeReader: null,
    stream: null,
    isScanning: false
};

// التحقق من نوع الجهاز
function isMobileDevice() {
    return /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent);
}

// فتح ماسح الباركود
async function openBarcodeScanner() {
    // التحقق من نوع الجهاز
    if (!isMobileDevice()) {
        showToast('error', 'غير متاح', 'لا يوجد جهاز مسح باركود متصل بالحاسوب');
        return;
    }
    
    // التحقق من دعم الكاميرا
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        showToast('error', 'خطأ', 'المتصفح لا يدعم الوصول للكاميرا');
        return;
    }
    
    try {
        // فتح النافذة المنبثقة
        openModal('barcodeScannerModal');
        
        // إخفاء نتيجة المسح السابقة
        const resultDiv = document.getElementById('barcodeScannerResult');
        if (resultDiv) resultDiv.style.display = 'none';
        
        // إظهار الفيديو
        const videoElement = document.getElementById('barcodeScannerVideo');
        if (videoElement) videoElement.style.display = 'block';
        
        // طلب الوصول للكاميرا
        const constraints = {
            video: {
                facingMode: 'environment', // الكاميرا الخلفية
                width: { ideal: 1280 },
                height: { ideal: 720 }
            }
        };
        
        barcodeScanner.stream = await navigator.mediaDevices.getUserMedia(constraints);
        
        if (videoElement) {
            videoElement.srcObject = barcodeScanner.stream;
            videoElement.play();
        }
        
        // بدء المسح باستخدام ZXing
        startBarcodeScanning();
        
    } catch (error) {
        console.error('خطأ في فتح الكاميرا:', error);
        
        let errorMessage = 'فشل الوصول إلى الكاميرا';
        if (error.name === 'NotAllowedError') {
            errorMessage = 'يرجى السماح بالوصول إلى الكاميرا';
        } else if (error.name === 'NotFoundError') {
            errorMessage = 'لم يتم العثور على كاميرا';
        }
        
        showToast('error', 'خطأ', errorMessage);
        closeBarcodeScanner();
    }
}

// بدء المسح الضوئي
function startBarcodeScanning() {
    if (typeof ZXing === 'undefined') {
        showToast('error', 'خطأ', 'مكتبة الباركود غير محملة');
        closeBarcodeScanner();
        return;
    }
    
    barcodeScanner.isScanning = true;
    barcodeScanner.codeReader = new ZXing.BrowserMultiFormatReader();
    
    const videoElement = document.getElementById('barcodeScannerVideo');
    
    barcodeScanner.codeReader.decodeFromVideoElement(videoElement, (result, error) => {
        if (result) {
            // تم العثور على باركود
            handleBarcodeScanned(result.text);
        }
        
        // الأخطاء العادية أثناء المسح نتجاهلها
        if (error && !(error instanceof ZXing.NotFoundException)) {
            console.error('خطأ في المسح:', error);
        }
    });
}

// معالجة الباركود الممسوح
function handleBarcodeScanned(barcode) {
    console.log('تم مسح الباركود:', barcode);
    
    // إيقاف المسح
    barcodeScanner.isScanning = false;
    
    // البحث عن المنتج
    const product = POSApp.data.products.find(p => p.barcode === barcode);
    
    if (product) {
        // إخفاء الفيديو وإظهار النتيجة
        const videoElement = document.getElementById('barcodeScannerVideo');
        const resultDiv = document.getElementById('barcodeScannerResult');
        const barcodeValueSpan = document.getElementById('scannedBarcodeValue');
        
        if (videoElement) videoElement.style.display = 'none';
        if (resultDiv) resultDiv.style.display = 'flex';
        if (barcodeValueSpan) barcodeValueSpan.textContent = `المنتج: ${product.name}`;
        
        // إضافة المنتج للسلة
        addToCart(product.id);
        
        // إغلاق النافذة بعد ثانيتين
        setTimeout(() => {
            closeBarcodeScanner();
        }, 2000);
        
    } else {
        // المنتج غير موجود
        showToast('warning', 'غير موجود', `الباركود ${barcode} غير مسجل في النظام`);
        
        // إعادة المسح
        setTimeout(() => {
            if (barcodeScanner.isScanning === false) {
                startBarcodeScanning();
            }
        }, 2000);
    }
}

// إغلاق ماسح الباركود
function closeBarcodeScanner() {
    // إيقاف القارئ
    if (barcodeScanner.codeReader) {
        barcodeScanner.codeReader.reset();
        barcodeScanner.codeReader = null;
    }
    
    // إيقاف البث
    if (barcodeScanner.stream) {
        barcodeScanner.stream.getTracks().forEach(track => track.stop());
        barcodeScanner.stream = null;
    }
    
    barcodeScanner.isScanning = false;
    
    // مسح الفيديو
    const videoElement = document.getElementById('barcodeScannerVideo');
    if (videoElement) {
        videoElement.srcObject = null;
    }
    
    // إغلاق النافذة
    closeModal('barcodeScannerModal');
}

// ربط الأحداث عند تحميل الصفحة
document.addEventListener('DOMContentLoaded', function() {
    // زر فتح الماسح
    const barcodeScanBtn = document.getElementById('barcodeScanBtn');
    if (barcodeScanBtn) {
        barcodeScanBtn.addEventListener('click', openBarcodeScanner);
    }
    
    // زر إغلاق النافذة
    const closeButtons = document.querySelectorAll('[data-modal="barcodeScannerModal"]');
    closeButtons.forEach(btn => {
        btn.addEventListener('click', closeBarcodeScanner);
    });
    
    // إغلاق عند النقر على الخلفية
    const modalOverlay = document.querySelector('#barcodeScannerModal .modal-overlay');
    if (modalOverlay) {
        modalOverlay.addEventListener('click', closeBarcodeScanner);
    }
});
