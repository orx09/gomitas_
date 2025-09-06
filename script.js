// Variables globales
let cart = {};
let cartCount = 0;
let cartTotal = 0;

// Elementos del DOM
const cartSidebar = document.getElementById('cartSidebar');
const overlay = document.getElementById('overlay');
const cartCountElement = document.querySelector('.cart-count');
const cartItemsElement = document.getElementById('cartItems');
const cartTotalElement = document.getElementById('cartTotal');
const checkoutBtn = document.querySelector('.checkout-btn');

// Inicializar la aplicación
document.addEventListener('DOMContentLoaded', function() {
    initializeApp();
    addScrollEffects();
    addHoverEffects();
});

// Inicializar aplicación
function initializeApp() {
    updateCartDisplay();
    
    // Animaciones de entrada para las tarjetas de productos
    const productCards = document.querySelectorAll('.product-card');
    productCards.forEach((card, index) => {
        card.style.animationDelay = `${index * 0.1}s`;
    });
}

// Aumentar cantidad
function increaseQty(productId) {
    const qtyElement = document.getElementById(`${productId}-qty`);
    let currentQty = parseInt(qtyElement.textContent);
    currentQty++;
    qtyElement.textContent = currentQty;
    
    // Efecto visual
    qtyElement.style.transform = 'scale(1.2)';
    setTimeout(() => {
        qtyElement.style.transform = 'scale(1)';
    }, 200);
}

// Disminuir cantidad
function decreaseQty(productId) {
    const qtyElement = document.getElementById(`${productId}-qty`);
    let currentQty = parseInt(qtyElement.textContent);
    if (currentQty > 0) {
        currentQty--;
        qtyElement.textContent = currentQty;
        
        // Efecto visual
        qtyElement.style.transform = 'scale(1.2)';
        setTimeout(() => {
            qtyElement.style.transform = 'scale(1)';
        }, 200);
    }
}

// Agregar al carrito
function addToCart(productName, productId) {
    const qty = parseInt(document.getElementById(`${productId}-qty`).textContent);
    const typeRadio = document.querySelector(`input[name="${productId}_type"]:checked`);
    
    if (qty === 0) {
        showNotification('⚠️ Selecciona una cantidad primero', 'warning');
        return;
    }
    
    const type = typeRadio ? typeRadio.value : 'normal';
    const typeLabel = type === 'enchilada' ? '🌶️ Enchilada' : '😊 Normal';
    const cartKey = `${productName}-${type}`;
    
    // Si ya existe en el carrito, sumar la cantidad
    if (cart[cartKey]) {
        cart[cartKey].quantity += qty;
    } else {
        cart[cartKey] = {
            name: productName,
            type: typeLabel,
            quantity: qty,
            price: 15,
            emoji: getProductEmoji(productName)
        };
    }
    
    // Resetear cantidad en la tarjeta del producto
    document.getElementById(`${productId}-qty`).textContent = '0';
    
    // Actualizar carrito
    updateCartDisplay();
    
    // Mostrar notificación
    showNotification(`✅ ${qty} ${productName} ${typeLabel} agregado al carrito!`, 'success');
    
    // Efecto en el botón del carrito
    const cartBtn = document.querySelector('.cart-btn');
    cartBtn.style.transform = 'scale(1.1)';
    setTimeout(() => {
        cartBtn.style.transform = 'scale(1)';
    }, 200);
}

// Obtener emoji del producto
function getProductEmoji(productName) {
    const emojis = {
        'Panditas': '🐼',
        'Tiburoncitos': '🦈',
        'Viboritas': '🐍',
        'Pingüinos': '🐧',
        'Donitas': '🍩',
        'Dientes': '🦷'
    };
    return emojis[productName] || '🍬';
}

// Actualizar display del carrito
function updateCartDisplay() {
    cartCount = 0;
    cartTotal = 0;
    
    // Calcular totales
    Object.values(cart).forEach(item => {
        cartCount += item.quantity;
        cartTotal += item.quantity * item.price;
    });
    
    // Actualizar contador en el header
    cartCountElement.textContent = cartCount;
    cartTotalElement.textContent = cartTotal;
    
    // Actualizar contenido del carrito
    if (cartCount === 0) {
        cartItemsElement.innerHTML = '<p class="empty-cart">Tu carrito está vacío 😢</p>';
        checkoutBtn.disabled = true;
    } else {
        let cartHTML = '';
        Object.entries(cart).forEach(([key, item]) => {
            cartHTML += `
                <div class="cart-item">
                    <div class="item-info">
                        <h4>${item.emoji} ${item.name}</h4>
                        <p>${item.type} • Cantidad: ${item.quantity} • $${item.quantity * item.price}</p>
                    </div>
                    <div class="item-controls">
                        <button class="remove-item" onclick="removeFromCart('${key}')">
                            <i class="fas fa-trash"></i>
                        </button>
                    </div>
                </div>
            `;
        });
        cartItemsElement.innerHTML = cartHTML;
        checkoutBtn.disabled = false;
    }
    
    // Animación del contador
    if (cartCount > 0) {
        cartCountElement.style.display = 'flex';
    } else {
        cartCountElement.style.display = 'none';
    }
}

// Remover del carrito
function removeFromCart(cartKey) {
    delete cart[cartKey];
    updateCartDisplay();
    showNotification('🗑️ Producto eliminado del carrito', 'info');
}

// Toggle carrito
function toggleCart() {
    const isOpen = cartSidebar.classList.contains('open');
    
    if (isOpen) {
        cartSidebar.classList.remove('open');
        overlay.classList.remove('active');
        document.body.style.overflow = 'auto';
    } else {
        cartSidebar.classList.add('open');
        overlay.classList.add('active');
        document.body.style.overflow = 'hidden';
    }
}

// Checkout - Enviar a WhatsApp
function checkout() {
    if (cartCount === 0) return;
    
    let message = '🍭 *¡Hola! Quiero hacer un pedido de Gomitas Enchiladas* 🌶️\n\n';
    message += '📋 *MI PEDIDO:*\n';
    
    Object.values(cart).forEach(item => {
        message += `${item.emoji} *${item.name}* - ${item.type}\n`;
        message += `   Cantidad: ${item.quantity} bolsitas\n`;
        message += `   Subtotal: $${item.quantity * item.price}\n\n`;
    });
    
    message += `💰 *TOTAL: $${cartTotal} pesos*\n\n`;
    message += '📍 ¿Podrías decirme cómo puedo recibirlas?\n';
    message += '¡Gracias! 😊';
    
    // Codificar el mensaje para URL
    const encodedMessage = encodeURIComponent(message);
    const whatsappURL = `https://wa.me/527124339422?text=${encodedMessage}`;
    
    // Abrir WhatsApp
    window.open(whatsappURL, '_blank');
    
    // Mostrar confirmación
    showNotification('📱 Redirigiendo a WhatsApp...', 'success');
    
    // Cerrar carrito después de un momento
    setTimeout(() => {
        toggleCart();
    }, 1000);
}

// Sistema de notificaciones
function showNotification(message, type = 'info') {
    // Crear elemento de notificación
    const notification = document.createElement('div');
    notification.className = `notification ${type}`;
    notification.innerHTML = `
        <div class="notification-content">
            <span>${message}</span>
            <button class="notification-close" onclick="this.parentElement.parentElement.remove()">×</button>
        </div>
    `;
    
    // Estilos para la notificación
    notification.style.cssText = `
        position: fixed;
        top: 100px;
        right: 20px;
        background: ${type === 'success' ? '#2ecc71' : type === 'warning' ? '#f39c12' : '#3498db'};
        color: white;
        padding: 15px 20px;
        border-radius: 10px;
        box-shadow: 0 10px 30px rgba(0,0,0,0.2);
        z-index: 3000;
        transform: translateX(400px);
        transition: transform 0.3s ease;
        max-width: 300px;
        font-weight: 500;
    `;
    
    notification.querySelector('.notification-content').style.cssText = `
        display: flex;
        justify-content: space-between;
        align-items: center;
        gap: 15px;
    `;
    
    notification.querySelector('.notification-close').style.cssText = `
        background: none;
        border: none;
        color: white;
        font-size: 1.2rem;
        cursor: pointer;
        font-weight: bold;
    `;
    
    // Agregar al DOM
    document.body.appendChild(notification);
    
    // Animación de entrada
    setTimeout(() => {
        notification.style.transform = 'translateX(0)';
    }, 100);
    
    // Auto-remover después de 3 segundos
    setTimeout(() => {
        notification.style.transform = 'translateX(400px)';
        setTimeout(() => {
            if (notification.parentElement) {
                notification.remove();
            }
        }, 300);
    }, 3000);
}

// Efectos de scroll
function addScrollEffects() {
    window.addEventListener('scroll', () => {
        const header = document.querySelector('.header');
        if (window.scrollY > 50) {
            header.style.background = 'rgba(255, 255, 255, 0.95)';
            header.style.backdropFilter = 'blur(10px)';
        } else {
            header.style.background = 'white';
        }
    });
    
    // Intersection Observer para animaciones
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.style.opacity = '1';
                entry.target.style.transform = 'translateY(0)';
            }
        });
    }, { threshold: 0.1 });
    
    document.querySelectorAll('.product-card').forEach(card => {
        card.style.opacity = '0';
        card.style.transform = 'translateY(50px)';
        card.style.transition = 'opacity 0.6s ease, transform 0.6s ease';
        observer.observe(card);
    });
}

// Efectos hover adicionales
function addHoverEffects() {
    const productCards = document.querySelectorAll('.product-card');
    
    productCards.forEach(card => {
        card.addEventListener('mouseenter', () => {
            const emoji = card.querySelector('.product-emoji');
            emoji.style.transform = 'scale(1.1) rotate(10deg)';
        });
        
        card.addEventListener('mouseleave', () => {
            const emoji = card.querySelector('.product-emoji');
            emoji.style.transform = 'scale(1) rotate(0deg)';
        });
    });
}

// Funciones de utilidad adicionales
function formatPrice(price) {
    return `$${price}`;
}

function animateNumber(element, start, end, duration = 500) {
    let startTime = null;
    
    function animate(currentTime) {
        if (startTime === null) startTime = currentTime;
        const timeElapsed = currentTime - startTime;
        const progress = Math.min(timeElapsed / duration, 1);
        
        const currentValue = Math.floor(progress * (end - start) + start);
        element.textContent = currentValue;
        
        if (progress < 1) {
            requestAnimationFrame(animate);
        }
    }
    
    requestAnimationFrame(animate);
}

// Event listeners adicionales
document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && cartSidebar.classList.contains('open')) {
        toggleCart();
    }
});

// Prevenir zoom en iOS
document.addEventListener('touchstart', (e) => {
    if (e.touches.length > 1) {
        e.preventDefault();
    }
});

// Smooth scrolling para navegación
function smoothScrollTo(targetId) {
    const target = document.getElementById(targetId);
    if (target) {
        target.scrollIntoView({
            behavior: 'smooth',
            block: 'start'
        });
    }
}

// Funcionalidad para compartir
function shareWebsite() {
    if (navigator.share) {
        navigator.share({
            title: '🍭 Gomitas Enchiladas',
            text: '¡Las mejores gomitas enchiladas del barrio! 🌶️',
            url: window.location.href
        });
    } else {
        // Fallback para navegadores sin soporte
        const url = window.location.href;
        navigator.clipboard.writeText(url).then(() => {
            showNotification('🔗 Link copiado al portapapeles', 'success');
        });
    }
}

// Optimización de rendimiento
function debounce(func, wait) {
    let timeout;
    return function executedFunction(...args) {
        const later = () => {
            clearTimeout(timeout);
            func(...args);
        };
        clearTimeout(timeout);
        timeout = setTimeout(later, wait);
    };
}

// Loading states
function showLoading(element) {
    element.disabled = true;
    element.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Cargando...';
}

function hideLoading(element, originalText) {
    element.disabled = false;
    element.innerHTML = originalText;
}

console.log('🍭 Gomitas Enchiladas - Sistema cargado correctamente! 🌶️');