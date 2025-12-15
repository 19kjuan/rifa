// Global Variables
let currentStep = 1;
let quantity = 25;
const pricePerTicket = 850;
let selectedPaymentMethod = 'nequi';
let customerData = {};

// Initialize on page load
document.addEventListener('DOMContentLoaded', function() {
    initCheckout();
    loadCartFromURL();
});

// Initialize Checkout
function initCheckout() {
    updateSummary();
    setupEventListeners();
}

// Load cart data from URL parameters
function loadCartFromURL() {
    const urlParams = new URLSearchParams(window.location.search);
    const qtyParam = urlParams.get('qty');
    
    if (qtyParam) {
        quantity = parseInt(qtyParam);
        document.getElementById('quantity').value = quantity;
        updateSummary();
    }
}

// Setup Event Listeners
function setupEventListeners() {
    // Quantity input change
    const quantityInput = document.getElementById('quantity');
    quantityInput.addEventListener('change', function() {
        quantity = parseInt(this.value);
        updateSummary();
    });

    // Form validation on input
    const formInputs = document.querySelectorAll('.checkout-form input');
    formInputs.forEach(input => {
        input.addEventListener('blur', validateInput);
    });

    // Promo code enter key
    const promoInput = document.getElementById('promoCode');
    promoInput.addEventListener('keypress', function(e) {
        if (e.key === 'Enter') {
            applyPromoCode();
        }
    });
}

// Quantity Controls
function increaseQuantity() {
    const input = document.getElementById('quantity');
    quantity = parseInt(input.value) + 1;
    if (quantity > 1000) quantity = 1000;
    input.value = quantity;
    updateSummary();
}

function decreaseQuantity() {
    const input = document.getElementById('quantity');
    quantity = parseInt(input.value) - 1;
    if (quantity < 1) quantity = 1;
    input.value = quantity;
    updateSummary();
}

// Update Order Summary
function updateSummary() {
    const subtotal = quantity * pricePerTicket;
    const total = subtotal; // Add discount logic here if needed
    
    // Update sidebar summary
    document.getElementById('summaryQuantity').textContent = `${quantity} entrada${quantity > 1 ? 's' : ''}`;
    document.getElementById('subtotal').textContent = `$${subtotal.toLocaleString()} COP`;
    document.getElementById('total').textContent = `$${total.toLocaleString()} COP`;
    
    // Update payment step summary (if exists)
    const paymentQuantity = document.getElementById('paymentQuantity');
    const paymentSubtotal = document.getElementById('paymentSubtotal');
    const paymentTotal = document.getElementById('paymentTotal');
    if (paymentQuantity) {
        paymentQuantity.textContent = quantity;
    }
    if (paymentSubtotal) {
        paymentSubtotal.textContent = `$ ${subtotal.toLocaleString()}`;
    }
    if (paymentTotal) {
        paymentTotal.textContent = `$ ${total.toLocaleString()}`;
    }
}

// Step Navigation
function goToStep(step) {
    // Validate current step before proceeding
    if (step > currentStep && !validateCurrentStep()) {
        return;
    }

    // Hide all sections
    const sections = document.querySelectorAll('.checkout-section');
    sections.forEach(section => section.classList.remove('active'));

    // Show target section
    const targetSection = getStepSection(step);
    
    if (targetSection) {
        targetSection.classList.add('active');
    }

    // Update progress steps
    updateProgressSteps(step);

    // Update current step
    currentStep = step;
    
    // Update summary when going to payment step
    if (step === 3) {
        updateSummary();
    }

    // Scroll to top
    window.scrollTo({ top: 0, behavior: 'smooth' });
}

function getStepSection(step) {
    switch(step) {
        case 1:
            return document.querySelector('.cart-section');
        case 2:
            return document.querySelector('.info-section');
        case 3:
            return document.querySelector('.payment-section');
        default:
            return document.querySelector('.cart-section');
    }
}

function updateProgressSteps(step) {
    const steps = document.querySelectorAll('.progress-steps .step');
    steps.forEach((stepEl, index) => {
        if (index < step) {
            stepEl.classList.add('active');
        } else {
            stepEl.classList.remove('active');
        }
    });
}

// Validation
function validateCurrentStep() {
    switch(currentStep) {
        case 1:
            return validateCart();
        case 2:
            return validateCustomerInfo();
        case 3:
            return true;
        default:
            return true;
    }
}

function validateCart() {
    if (quantity < 1) {
        showNotification('La cantidad debe ser mayor a 0', 'error');
        return false;
    }
    return true;
}

function validateCustomerInfo() {
    const firstName = document.getElementById('firstName').value.trim();
    const lastName = document.getElementById('lastName').value.trim();
    const email = document.getElementById('email').value.trim();
    const confirmEmail = document.getElementById('confirmEmail').value.trim();
    const phone = document.getElementById('phone').value.trim();
    const documentNumber = document.getElementById('document').value.trim();
    const address = document.getElementById('address').value.trim();
    const city = document.getElementById('city').value.trim();

    if (!firstName || !lastName || !email || !confirmEmail || !phone || !documentNumber || !address || !city) {
        showNotification('Por favor completa todos los campos requeridos', 'error');
        return false;
    }

    if (!isValidEmail(email)) {
        showNotification('Por favor ingresa un correo electrónico válido', 'error');
        return false;
    }

    if (email !== confirmEmail) {
        showNotification('Los correos electrónicos no coinciden', 'error');
        document.getElementById('confirmEmail').style.borderColor = '#f44336';
        return false;
    }

    // Store customer data
    customerData = {
        firstName,
        lastName,
        email,
        phone,
        document: documentNumber,
        address,
        city
    };

    return true;
}

function validateInput(event) {
    const input = event.target;
    const value = input.value.trim();

    if (input.hasAttribute('required') && !value) {
        input.style.borderColor = '#f44336';
    } else if (input.type === 'email' && !isValidEmail(value)) {
        input.style.borderColor = '#f44336';
    } else if (input.id === 'confirmEmail') {
        // Validar que coincida con el email
        const email = document.getElementById('email').value.trim();
        if (value && value !== email) {
            input.style.borderColor = '#f44336';
        } else {
            input.style.borderColor = '#4CAF50';
        }
    } else {
        input.style.borderColor = '#e0e0e0';
    }
}

function isValidEmail(email) {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
}

function validateAndContinue() {
    if (validateCustomerInfo()) {
        goToStep(3);
    }
}

// Payment Method Selection (Old function - kept for compatibility)
function selectPaymentMethod(method) {
    selectedPaymentMethod = method;
    
    const methods = document.querySelectorAll('.payment-method');
    methods.forEach(m => m.classList.remove('active'));
    
    event.target.closest('.payment-method').classList.add('active');
}

// New Payment Method Functions
function changePaymentMethod(method) {
    selectedPaymentMethod = method;
    
    // Update account number based on method
    const accountNumber = document.getElementById('accountNumber');
    const paymentMethodInfo = document.getElementById('paymentMethodInfo');
    
    if (!method) {
        paymentMethodInfo.style.display = 'none';
        return;
    }
    
    paymentMethodInfo.style.display = 'block';
    
    const accountNumbers = {
        'nequi': '3005631548 - Celular',
        'bancolombia': '12345678901 - Ahorros',
        'daviplata': '3001234567 - Celular',
        'efectivo': 'Contactar por WhatsApp'
    };
    
    accountNumber.value = accountNumbers[method] || 'No disponible';
}

function copyAccountNumber() {
    const accountNumber = document.getElementById('accountNumber');
    accountNumber.select();
    accountNumber.setSelectionRange(0, 99999);
    
    try {
        document.execCommand('copy');
        showNotification('Número de cuenta copiado al portapapeles', 'success');
    } catch (err) {
        showNotification('Error al copiar', 'error');
    }
}

function viewFullQR() {
    // Create modal with full size QR
    const modal = document.createElement('div');
    modal.className = 'modal';
    modal.innerHTML = `
        <div class="modal-content" style="max-width: 400px; text-align: center;">
            <span class="close" onclick="this.parentElement.parentElement.remove()">&times;</span>
            <h2>Código QR</h2>
            <div style="padding: 2rem;">
                <div class="qr-placeholder" style="width: 280px; height: 280px; margin: 0 auto;">
                    <i class="fas fa-qrcode"></i>
                    <p>Escanea para pagar</p>
                </div>
            </div>
        </div>
    `;
    
    document.body.appendChild(modal);
    modal.style.display = 'block';
    
    modal.addEventListener('click', function(e) {
        if (e.target === modal) {
            modal.remove();
        }
    });
}

function downloadQR() {
    showNotification('Función de descarga de QR en desarrollo', 'info');
}

// File Upload Handling
let uploadedFile = null;

function handleFileUpload(input) {
    const file = input.files[0];
    if (!file) return;
    
    if (!file.type.startsWith('image/')) {
        showNotification('Por favor selecciona una imagen válida', 'error');
        input.value = '';
        return;
    }
    
    // Check file size (max 5MB)
    if (file.size > 5 * 1024 * 1024) {
        showNotification('La imagen es muy grande. Máximo 5MB', 'error');
        input.value = '';
        return;
    }
    
    uploadedFile = file;
    
    // Preview image
    const reader = new FileReader();
    reader.onload = function(e) {
        document.getElementById('previewImage').src = e.target.result;
        document.getElementById('fileUploadBox').style.display = 'none';
        document.getElementById('filePreview').style.display = 'block';
    };
    reader.readAsDataURL(file);
    
    showNotification('Comprobante cargado correctamente', 'success');
}

function removeFile() {
    uploadedFile = null;
    document.getElementById('paymentProof').value = '';
    document.getElementById('fileUploadBox').style.display = 'block';
    document.getElementById('filePreview').style.display = 'none';
}

// Promo Code
function applyPromoCode() {
    const promoInput = document.getElementById('promoCode');
    const code = promoInput.value.trim().toUpperCase();

    if (!code) {
        showNotification('Por favor ingresa un código de descuento', 'error');
        return;
    }

    // Mock promo code validation
    const validCodes = {
        'DESCUENTO10': 10,
        'PROMO20': 20,
        'ESPECIAL15': 15
    };

    if (validCodes[code]) {
        const discount = validCodes[code];
        const subtotal = quantity * pricePerTicket;
        const discountAmount = (subtotal * discount) / 100;
        const total = subtotal - discountAmount;

        document.querySelector('.discount').textContent = `-$${discountAmount.toLocaleString()} COP`;
        document.getElementById('total').textContent = `$${total.toLocaleString()} COP`;
        
        showNotification(`¡Código aplicado! ${discount}% de descuento`, 'success');
        promoInput.disabled = true;
    } else {
        showNotification('Código de descuento inválido', 'error');
    }
}

// Process Payment
function processPayment() {
    // Validate payment method selection
    const paymentMethod = document.getElementById('paymentMethodDropdown').value;
    if (!paymentMethod) {
        showNotification('Por favor selecciona un método de pago', 'error');
        return;
    }
    
    // Validate payment proof upload
    if (!uploadedFile) {
        showNotification('Por favor adjunta el comprobante de pago', 'error');
        return;
    }
    
    // Show loading
    const confirmBtn = document.querySelector('.confirm-btn');
    const originalText = confirmBtn.innerHTML;
    confirmBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Enviando...';
    confirmBtn.disabled = true;

    // Simulate payment processing
    setTimeout(() => {
        confirmBtn.innerHTML = originalText;
        confirmBtn.disabled = false;

        // Generate order number
        const orderNumber = generateOrderNumber();
        document.getElementById('orderNumber').textContent = orderNumber;

        // Show success modal
        showSuccessModal();

        // Send confirmation email (mock)
        sendConfirmationEmail();
        
        // Log payment data
        console.log('Payment processed:', {
            customer: customerData,
            quantity: quantity,
            paymentMethod: selectedPaymentMethod,
            proofFile: uploadedFile.name
        });
    }, 3000);
}

function generateOrderNumber() {
    const timestamp = Date.now();
    const random = Math.floor(Math.random() * 1000);
    return `#ORD-${timestamp.toString().slice(-6)}${random}`;
}

function sendConfirmationEmail() {
    // Mock email sending
    console.log('Sending confirmation email to:', customerData.email);
    console.log('Order details:', {
        customer: customerData,
        quantity: quantity,
        total: quantity * pricePerTicket,
        paymentMethod: selectedPaymentMethod
    });
}

// Modals
function showSuccessModal() {
    const modal = document.getElementById('successModal');
    modal.style.display = 'block';

    // Close modal on outside click
    modal.addEventListener('click', function(event) {
        if (event.target === modal) {
            closeSuccessModal();
        }
    });
}

function closeSuccessModal() {
    const modal = document.getElementById('successModal');
    modal.style.display = 'none';
}

// Navigation
function goBack() {
    if (confirm('¿Estás seguro de que quieres salir del checkout?')) {
        window.location.href = 'index.html';
    }
}

function returnHome() {
    window.location.href = 'index.html';
}

function contactWhatsApp() {
    const message = '¡Hola! Necesito ayuda con mi compra en el checkout.';
    const whatsappUrl = `https://wa.me/573046034639?text=${encodeURIComponent(message)}`;
    window.open(whatsappUrl, '_blank');
}

// Notification System
function showNotification(message, type = 'info') {
    // Remove existing notifications
    const existingNotifications = document.querySelectorAll('.notification');
    existingNotifications.forEach(notification => notification.remove());
    
    // Create notification element
    const notification = document.createElement('div');
    notification.className = `notification notification-${type}`;
    notification.innerHTML = `
        <div class="notification-content">
            <i class="fas ${type === 'success' ? 'fa-check-circle' : type === 'error' ? 'fa-exclamation-circle' : 'fa-info-circle'}"></i>
            <span>${message}</span>
            <button class="notification-close">
                <i class="fas fa-times"></i>
            </button>
        </div>
    `;
    
    // Add styles
    notification.style.cssText = `
        position: fixed;
        top: 100px;
        right: 20px;
        background: ${type === 'success' ? '#4CAF50' : type === 'error' ? '#f44336' : '#2196F3'};
        color: white;
        padding: 1rem 1.5rem;
        border-radius: 8px;
        box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
        z-index: 10000;
        max-width: 400px;
        animation: slideInRight 0.3s ease;
    `;
    
    // Add to document
    document.body.appendChild(notification);
    
    // Close button functionality
    const closeBtn = notification.querySelector('.notification-close');
    closeBtn.addEventListener('click', () => {
        notification.style.animation = 'slideOutRight 0.3s ease';
        setTimeout(() => notification.remove(), 300);
    });
    
    // Auto remove after 5 seconds
    setTimeout(() => {
        if (notification.parentNode) {
            notification.style.animation = 'slideOutRight 0.3s ease';
            setTimeout(() => notification.remove(), 300);
        }
    }, 5000);
}

// Add CSS animations
const style = document.createElement('style');
style.textContent = `
    @keyframes slideInRight {
        from {
            transform: translateX(100%);
            opacity: 0;
        }
        to {
            transform: translateX(0);
            opacity: 1;
        }
    }
    
    @keyframes slideOutRight {
        from {
            transform: translateX(0);
            opacity: 1;
        }
        to {
            transform: translateX(100%);
            opacity: 0;
        }
    }
    
    .notification-content {
        display: flex;
        align-items: center;
        gap: 10px;
    }
    
    .notification-close {
        background: none;
        border: none;
        color: white;
        cursor: pointer;
        padding: 0;
        margin-left: auto;
    }
`;
document.head.appendChild(style);
