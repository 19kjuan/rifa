// DOM Content Loaded
document.addEventListener('DOMContentLoaded', function() {
    // Initialize all functionality
    initPackageButtons();
    initProgressBar();
    initTicketConsultation();
    initSocialButtons();
    initModals();
    initAnimations();
});

// Package Buttons Functionality
function initPackageButtons() {
    const packageButtons = document.querySelectorAll('.package-btn');
    
    packageButtons.forEach(button => {
        button.addEventListener('click', function() {
            const tickets = this.getAttribute('data-tickets');
            
            // Redirect to checkout with quantity parameter
            window.location.href = `checkout.html?qty=${tickets}`;
        });
    });
}

// Show Purchase Modal - Now redirects to checkout
function showPurchaseModal(tickets, price) {
    // Redirect to checkout with quantity parameter
    window.location.href = `checkout.html?qty=${tickets}`;
}

// Process Purchase
function processPurchase(tickets, price) {
    // Simulate payment processing
    const modal = document.querySelector('.modal');
    const modalContent = modal.querySelector('.modal-content');
    
    modalContent.innerHTML = `
        <span class="close" onclick="this.parentElement.parentElement.remove()">&times;</span>
        <h2>Procesando Pago...</h2>
        <div class="loading-spinner"></div>
        <p>Por favor espera mientras procesamos tu compra...</p>
    `;
    
    // Add loading spinner styles
    const style = document.createElement('style');
    style.textContent = `
        .loading-spinner {
            width: 40px;
            height: 40px;
            border: 4px solid #f3f3f3;
            border-top: 4px solid #667eea;
            border-radius: 50%;
            animation: spin 1s linear infinite;
            margin: 1rem auto;
        }
        
        @keyframes spin {
            0% { transform: rotate(0deg); }
            100% { transform: rotate(360deg); }
        }
        
        .modal-buttons {
            display: flex;
            gap: 1rem;
            margin-top: 1rem;
        }
        
        .btn-cancel, .btn-confirm {
            flex: 1;
            padding: 0.8rem;
            border: none;
            border-radius: 10px;
            font-weight: 600;
            cursor: pointer;
            transition: all 0.3s ease;
        }
        
        .btn-cancel {
            background: #e0e0e0;
            color: #666;
        }
        
        .btn-confirm {
            background: linear-gradient(45deg, #4CAF50, #8BC34A);
            color: white;
        }
        
        .btn-cancel:hover, .btn-confirm:hover {
            transform: scale(1.05);
        }
    `;
    document.head.appendChild(style);
    
    // Simulate processing delay
    setTimeout(() => {
        modalContent.innerHTML = `
            <span class="close" onclick="this.parentElement.parentElement.remove()">&times;</span>
            <h2>¡Compra Exitosa! 🎉</h2>
            <p>Has comprado ${tickets} entradas exitosamente.</p>
            <p>Te hemos enviado un correo de confirmación con los números de tus entradas.</p>
            <button class="btn-confirm" onclick="this.parentElement.parentElement.remove()">Cerrar</button>
        `;
        
        // Show success notification
        showNotification('¡Compra realizada exitosamente!', 'success');
    }, 3000);
}

// Buy Custom Amount
function buyCustomAmount() {
    const quantity = document.getElementById('customQuantity').value;
    const pricePerTicket = 850; // COP per ticket
    const totalPrice = quantity * pricePerTicket;
    
    if (quantity < 1) {
        showNotification('La cantidad debe ser mayor a 0', 'error');
        return;
    }
    
    showPurchaseModal(quantity, totalPrice);
}

// Progress Bar Animation
function initProgressBar() {
    const progressFill = document.querySelector('.progress-fill');
    const progressText = document.querySelector('.progress-text');
    
    // Animate progress bar on load
    setTimeout(() => {
        progressFill.style.width = '47.1%';
    }, 500);
    
    // Simulate progress updates
    setInterval(() => {
        const currentProgress = parseFloat(progressText.textContent);
        if (currentProgress < 100) {
            const newProgress = Math.min(currentProgress + Math.random() * 0.5, 100);
            progressFill.style.width = newProgress.toFixed(1) + '%';
            progressText.textContent = newProgress.toFixed(1) + '%';
            
            if (newProgress >= 100) {
                showNotification('¡La rifa ha llegado al 100%! Pronto anunciaremos el ganador.', 'success');
            }
        }
    }, 30000); // Update every 30 seconds
}

// Ticket Consultation
function initTicketConsultation() {
    const consultBtn = document.querySelector('.consult-btn');
    const emailInput = document.getElementById('consultationEmail');
    
    consultBtn.addEventListener('click', function() {
        const email = emailInput.value.trim();
        
        if (!email) {
            showNotification('Por favor ingresa tu correo electrónico', 'error');
            return;
        }
        
        if (!isValidEmail(email)) {
            showNotification('Por favor ingresa un correo electrónico válido', 'error');
            return;
        }
        
        consultTickets(email);
    });
    
    emailInput.addEventListener('keypress', function(e) {
        if (e.key === 'Enter') {
            consultBtn.click();
        }
    });
}

// Consult Tickets Function
function consultTickets(email) {
    const consultBtn = document.querySelector('.consult-btn');
    const originalText = consultBtn.innerHTML;
    
    consultBtn.innerHTML = '<div class="loading-spinner"></div> Consultando...';
    consultBtn.disabled = true;
    
    // Simulate API call
    setTimeout(() => {
        // Mock ticket data
        const mockTickets = [
            { number: '1234', date: '2024-01-15', amount: '$12.750' },
            { number: '5678', date: '2024-01-16', amount: '$17.000' },
            { number: '9012', date: '2024-01-17', amount: '$21.250' }
        ];
        
        showTicketResults(email, mockTickets);
        
        consultBtn.innerHTML = originalText;
        consultBtn.disabled = false;
    }, 2000);
}

// Show Ticket Results
function showTicketResults(email, tickets) {
    const modal = document.createElement('div');
    modal.className = 'modal';
    
    let ticketsHtml = '';
    if (tickets.length > 0) {
        ticketsHtml = `
            <div class="tickets-results">
                <h3>Tus Entradas:</h3>
                ${tickets.map(ticket => `
                    <div class="ticket-result">
                        <div class="ticket-number">${ticket.number}</div>
                        <div class="ticket-info">
                            <div>Fecha: ${ticket.date}</div>
                            <div>Valor: ${ticket.amount}</div>
                        </div>
                    </div>
                `).join('')}
            </div>
        `;
    } else {
        ticketsHtml = '<p>No se encontraron entradas para este correo electrónico.</p>';
    }
    
    modal.innerHTML = `
        <div class="modal-content">
            <span class="close" onclick="this.parentElement.parentElement.remove()">&times;</span>
            <h2>Resultados de Consulta</h2>
            <p><strong>Correo:</strong> ${email}</p>
            ${ticketsHtml}
            <button class="btn-confirm" onclick="this.parentElement.parentElement.remove()">Cerrar</button>
        </div>
    `;
    
    // Add styles for ticket results
    const style = document.createElement('style');
    style.textContent = `
        .tickets-results {
            margin: 1rem 0;
        }
        
        .ticket-result {
            display: flex;
            justify-content: space-between;
            align-items: center;
            padding: 1rem;
            margin: 0.5rem 0;
            background: #f8f9fa;
            border-radius: 10px;
            border-left: 4px solid #4CAF50;
        }
        
        .ticket-number {
            font-size: 1.2rem;
            font-weight: 700;
            color: #2c3e50;
        }
        
        .ticket-info {
            text-align: right;
            font-size: 0.9rem;
            color: #666;
        }
    `;
    document.head.appendChild(style);
    
    document.body.appendChild(modal);
    modal.style.display = 'block';
}

// Social Buttons
function initSocialButtons() {
    // Instagram button
    const instagramBtn = document.querySelector('.instagram-btn');
    instagramBtn.addEventListener('click', openInstagram);
    
    // WhatsApp button
    const whatsappBtn = document.querySelector('.whatsapp-btn');
    whatsappBtn.addEventListener('click', openWhatsApp);
}

function openInstagram() {
    window.open('https://instagram.com/19k_juan.j', '_blank');
}

function openWhatsApp() {
    window.open('https://wa.me/573046034639', '_blank');
}

// Modals
function initModals() {
    // Close modal when clicking outside
    window.addEventListener('click', function(event) {
        const modals = document.querySelectorAll('.modal');
        modals.forEach(modal => {
            if (event.target === modal) {
                modal.remove();
            }
        });
    });
}

// Referral Modal Functions
function openReferralModal() {
    const modal = document.getElementById('referralModal');
    modal.style.display = 'block';
}

function closeReferralModal() {
    const modal = document.getElementById('referralModal');
    modal.style.display = 'none';
}

function generateReferralLink() {
    const documentInput = document.getElementById('documentInput');
    const documentValue = documentInput.value.trim();
    
    if (!documentValue) {
        showNotification('Por favor ingresa tu número de documento', 'error');
        documentInput.focus();
        return;
    }
    
    if (documentValue.length < 5) {
        showNotification('El número de documento debe tener al menos 5 caracteres', 'error');
        documentInput.focus();
        return;
    }
    
    // Generate referral code based on document
    const referralCode = btoa(documentValue).substring(0, 10).toUpperCase();
    const referralLink = `https://caimandelmagdalena.com/ref/${referralCode}`;
    
    // Show generated link modal
    const modal = document.createElement('div');
    modal.className = 'modal';
    modal.innerHTML = `
        <div class="modal-content">
            <span class="close" onclick="this.parentElement.parentElement.remove()">&times;</span>
            <h2>¡Link Generado! 🎉</h2>
            <p>Tu enlace de referidos ha sido generado exitosamente.</p>
            <div class="referral-link">
                <input type="text" id="generatedLink" value="${referralLink}" readonly>
                <button onclick="copyGeneratedLink()">Copiar</button>
            </div>
            <div class="share-options" style="margin-top: 1.5rem;">
                <p style="font-weight: 600; margin-bottom: 1rem;">Compartir en:</p>
                <div style="display: flex; gap: 1rem; justify-content: center;">
                    <button onclick="shareWhatsApp('${referralLink}')" style="background: #25D366; color: white; border: none; padding: 0.8rem 1.5rem; border-radius: 8px; cursor: pointer; font-weight: 600;">
                        <i class="fab fa-whatsapp"></i> WhatsApp
                    </button>
                    <button onclick="shareInstagram('${referralLink}')" style="background: linear-gradient(45deg, #f09433, #dc2743); color: white; border: none; padding: 0.8rem 1.5rem; border-radius: 8px; cursor: pointer; font-weight: 600;">
                        <i class="fab fa-instagram"></i> Instagram
                    </button>
                </div>
            </div>
        </div>
    `;
    
    document.body.appendChild(modal);
    modal.style.display = 'block';
    
    // Close the referral modal
    closeReferralModal();
    
    // Show success notification
    showNotification('Link de referidos generado exitosamente', 'success');
}

function copyGeneratedLink() {
    const linkInput = document.getElementById('generatedLink');
    linkInput.select();
    linkInput.setSelectionRange(0, 99999); // For mobile devices
    
    try {
        document.execCommand('copy');
        showNotification('Enlace copiado al portapapeles', 'success');
    } catch (err) {
        showNotification('Error al copiar el enlace', 'error');
    }
}

function shareWhatsApp(link) {
    const message = `¡Hola! 🎉 Te invito a participar en la rifa del iPhone 16 Pro Max. Usa mi link de referido: ${link}`;
    const whatsappUrl = `https://wa.me/?text=${encodeURIComponent(message)}`;
    window.open(whatsappUrl, '_blank');
}

function shareInstagram(link) {
    // Instagram doesn't have a direct share URL, so we copy to clipboard
    const linkInput = document.getElementById('generatedLink');
    linkInput.select();
    linkInput.setSelectionRange(0, 99999);
    
    try {
        document.execCommand('copy');
        showNotification('Link copiado. Compártelo en tu historia de Instagram', 'success');
    } catch (err) {
        showNotification('Error al copiar el enlace', 'error');
    }
}

function copyReferralLink() {
    const referralInput = document.getElementById('referralLink');
    referralInput.select();
    referralInput.setSelectionRange(0, 99999); // For mobile devices
    
    try {
        document.execCommand('copy');
        showNotification('Enlace copiado al portapapeles', 'success');
    } catch (err) {
        showNotification('Error al copiar el enlace', 'error');
    }
}

// Creator Button
function openCreator() {
    window.open('https://creativozen.com', '_blank');
}

// Email Validation
function isValidEmail(email) {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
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

// Animations
function initAnimations() {
    // Animate elements on scroll
    const observerOptions = {
        threshold: 0.1,
        rootMargin: '0px 0px -50px 0px'
    };
    
    const observer = new IntersectionObserver(function(entries) {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('animate-in');
            }
        });
    }, observerOptions);
    
    // Observe elements for animation
    const animatedElements = document.querySelectorAll('.action-card, .ticket-item, .package-btn');
    animatedElements.forEach(el => {
        observer.observe(el);
    });
}

// Add CSS animations dynamically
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
    
    .animate-in {
        animation: fadeInUp 0.6s ease forwards;
    }
    
    @keyframes fadeInUp {
        from {
            opacity: 0;
            transform: translateY(30px);
        }
        to {
            opacity: 1;
            transform: translateY(0);
        }
    }
    
    .package-btn.active {
        border-color: #4CAF50 !important;
        background: linear-gradient(135deg, #E8F5E8, #F1F8E9) !important;
        transform: scale(1.02);
    }
`;
document.head.appendChild(style);