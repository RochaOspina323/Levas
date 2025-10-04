// Global variables
let animationId;
let isRunning = false;
let speed = 1;
let angle = 0;
let cycleCount = 0;

// DOM elements
const startBtn = document.getElementById('startBtn');
const stopBtn = document.getElementById('stopBtn');
const speedSlider = document.getElementById('speedSlider');
const speedValue = document.getElementById('speedValue');
const motorStatus = document.getElementById('motorStatus');
const rpmValue = document.getElementById('rpmValue');
const cycleCountElement = document.getElementById('cycleCount');
const canvas = document.getElementById('mechanismCanvas');
const ctx = canvas ? canvas.getContext('2d') : null;

// Initialize when DOM is loaded
document.addEventListener('DOMContentLoaded', function() {
    initializeNavigation();
    initializeSimulation();
    initializeCharts();
    initializeModal();
    initializeSmoothScrolling();
});

// Navigation functionality
function initializeNavigation() {
    const hamburger = document.querySelector('.hamburger');
    const navMenu = document.querySelector('.nav-menu');
    const navLinks = document.querySelectorAll('.nav-link');

    if (hamburger && navMenu) {
        hamburger.addEventListener('click', () => {
            hamburger.classList.toggle('active');
            navMenu.classList.toggle('active');
        });

        navLinks.forEach(link => {
            link.addEventListener('click', () => {
                hamburger.classList.remove('active');
                navMenu.classList.remove('active');
            });
        });
    }

    // Navbar scroll effect
    window.addEventListener('scroll', () => {
        const navbar = document.querySelector('.navbar');
        if (navbar) {
            if (window.scrollY > 100) {
                navbar.style.background = 'rgba(255, 255, 255, 0.98)';
                navbar.style.boxShadow = '0 2px 20px rgba(0, 0, 0, 0.1)';
            } else {
                navbar.style.background = 'rgba(255, 255, 255, 0.95)';
                navbar.style.boxShadow = 'none';
            }
        }
    });
}

// Smooth scrolling
function initializeSmoothScrolling() {
    const navLinks = document.querySelectorAll('.nav-link');
    
    navLinks.forEach(link => {
        link.addEventListener('click', (e) => {
            e.preventDefault();
            const targetId = link.getAttribute('href').substring(1);
            const targetSection = document.getElementById(targetId);
            
            if (targetSection) {
                const offsetTop = targetSection.offsetTop - 70;
                window.scrollTo({
                    top: offsetTop,
                    behavior: 'smooth'
                });
            }
        });
    });
}

function scrollToSection(sectionId) {
    const section = document.getElementById(sectionId);
    if (section) {
        const offsetTop = section.offsetTop - 70;
        window.scrollTo({
            top: offsetTop,
            behavior: 'smooth'
        });
    }
}

// Simulation functionality
function initializeSimulation() {
    if (!canvas || !ctx) return;

    // Set canvas size
    resizeCanvas();
    window.addEventListener('resize', resizeCanvas);

    // Control buttons
    if (startBtn) {
        startBtn.addEventListener('click', startSimulation);
    }
    if (stopBtn) {
        stopBtn.addEventListener('click', stopSimulation);
    }

    // Speed control
    if (speedSlider) {
        speedSlider.addEventListener('input', (e) => {
            speed = parseFloat(e.target.value);
            if (speedValue) {
                speedValue.textContent = speed + 'x';
            }
            if (rpmValue) {
                rpmValue.textContent = Math.round(60 * speed);
            }
        });
    }

    // Start simulation by default
    startSimulation();
}

function resizeCanvas() {
    if (!canvas) return;
    
    const container = canvas.parentElement;
    const rect = container.getBoundingClientRect();
    canvas.width = rect.width;
    canvas.height = 500;
}

function startSimulation() {
    if (isRunning) return;
    
    isRunning = true;
    if (startBtn) {
        startBtn.classList.add('active');
        startBtn.innerHTML = '<i class="fas fa-play"></i> Funcionando';
    }
    if (stopBtn) {
        stopBtn.classList.remove('active');
    }
    if (motorStatus) {
        motorStatus.textContent = 'Funcionando';
    }
    
    animate();
}

function stopSimulation() {
    if (!isRunning) return;
    
    isRunning = false;
    if (animationId) {
        cancelAnimationFrame(animationId);
    }
    
    if (startBtn) {
        startBtn.classList.remove('active');
        startBtn.innerHTML = '<i class="fas fa-play"></i> Iniciar';
    }
    if (stopBtn) {
        stopBtn.classList.add('active');
    }
    if (motorStatus) {
        motorStatus.textContent = 'Detenido';
    }
}

function animate() {
    if (!isRunning || !ctx) return;
    
    // Clear canvas
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    
    // Update angle
    angle += 0.02 * speed;
    
    // Update cycle count
    if (angle >= Math.PI * 2) {
        angle = 0;
        cycleCount++;
        if (cycleCountElement) {
            cycleCountElement.textContent = cycleCount;
        }
    }
    
    // Draw the mechanical system
    drawMechanicalSystem();
    
    animationId = requestAnimationFrame(animate);
}

function drawMechanicalSystem() {
    const centerX = canvas.width / 2;
    const centerY = canvas.height / 2;
    
    // Draw main shaft
    ctx.strokeStyle = '#4a5568';
    ctx.lineWidth = 8;
    ctx.beginPath();
    ctx.moveTo(centerX - 200, centerY);
    ctx.lineTo(centerX + 200, centerY);
    ctx.stroke();
    
    // Draw motor
    ctx.fillStyle = '#2563eb';
    ctx.fillRect(centerX - 220, centerY - 20, 40, 40);
    ctx.fillStyle = 'white';
    ctx.font = '12px Inter';
    ctx.textAlign = 'center';
    ctx.fillText('M', centerX - 200, centerY + 5);
    
    // Draw cams and mechanisms
    drawCamMechanism(centerX - 100, centerY, angle, 1);
    drawCamMechanism(centerX, centerY, angle + Math.PI / 3, 2);
    drawCamMechanism(centerX + 100, centerY, angle + 2 * Math.PI / 3, 3);
}

function drawCamMechanism(x, y, camAngle, type) {
    // Draw cam
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(camAngle);
    
    ctx.fillStyle = '#e53e3e';
    ctx.beginPath();
    ctx.arc(0, 0, 15, 0, Math.PI * 2);
    ctx.fill();
    
    // Cam profile (eccentric)
    ctx.fillStyle = '#c53030';
    ctx.beginPath();
    ctx.arc(5, 0, 8, 0, Math.PI * 2);
    ctx.fill();
    
    ctx.restore();
    
    // Calculate cam follower position
    const camRadius = 15;
    const eccentricity = 5;
    const followerY = y - camRadius - eccentricity * Math.sin(camAngle) - 50;
    
    // Draw mechanism based on type
    switch(type) {
        case 1:
            drawLeverMechanism1(x, followerY, camAngle);
            break;
        case 2:
            drawRackPinionMechanism(x, followerY, camAngle);
            break;
        case 3:
            drawLeverMechanism2(x, followerY, camAngle);
            break;
    }
}

function drawLeverMechanism1(x, followerY, angle) {
    const leverAngle = Math.sin(angle) * 0.5;
    
    // Draw puppet body
    ctx.fillStyle = '#4a5568';
    ctx.fillRect(x - 10, followerY - 40, 20, 60);
    
    // Draw fulcrum
    ctx.fillStyle = '#2d3748';
    ctx.beginPath();
    ctx.moveTo(x - 15, followerY - 10);
    ctx.lineTo(x + 15, followerY - 10);
    ctx.lineTo(x, followerY + 5);
    ctx.closePath();
    ctx.fill();
    
    // Draw lever arm
    ctx.save();
    ctx.translate(x, followerY - 10);
    ctx.rotate(leverAngle);
    
    ctx.strokeStyle = '#2d3748';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(-30, 0);
    ctx.lineTo(30, 0);
    ctx.stroke();
    
    // Draw hands
    ctx.fillStyle = '#ffd700';
    ctx.beginPath();
    ctx.arc(-30, 0, 5, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(30, 0, 5, 0, Math.PI * 2);
    ctx.fill();
    
    ctx.restore();
    
    // Label
    ctx.fillStyle = '#1a202c';
    ctx.font = '14px Inter';
    ctx.textAlign = 'center';
    ctx.fillText('Palanca 1er Grado', x, followerY + 80);
}

function drawRackPinionMechanism(x, followerY, angle) {
    // Draw puppet body
    ctx.fillStyle = '#4a5568';
    ctx.fillRect(x - 10, followerY - 40, 20, 60);
    
    // Draw pinion
    ctx.save();
    ctx.translate(x - 30, followerY - 20);
    ctx.rotate(angle);
    
    ctx.strokeStyle = '#2563eb';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(0, 0, 12, 0, Math.PI * 2);
    ctx.stroke();
    
    // Draw gear teeth
    for (let i = 0; i < 8; i++) {
        const toothAngle = (i / 8) * Math.PI * 2;
        ctx.save();
        ctx.rotate(toothAngle);
        ctx.fillStyle = '#2563eb';
        ctx.fillRect(-2, -15, 4, 6);
        ctx.restore();
    }
    
    ctx.restore();
    
    // Draw rack (arm)
    const rackOffset = Math.sin(angle) * 20;
    ctx.fillStyle = '#2d3748';
    ctx.fillRect(x - 5, followerY - 25, 40 + rackOffset, 8);
    
    // Draw hand
    ctx.fillStyle = '#ffd700';
    ctx.beginPath();
    ctx.arc(x + 35 + rackOffset, followerY - 21, 6, 0, Math.PI * 2);
    ctx.fill();
    
    // Label
    ctx.fillStyle = '#1a202c';
    ctx.font = '14px Inter';
    ctx.textAlign = 'center';
    ctx.fillText('Piñón-Cremallera', x, followerY + 80);
}

function drawLeverMechanism2(x, followerY, angle) {
    const leverAngle = Math.sin(angle) * 0.8; // Amplified motion
    
    // Draw puppet body
    ctx.fillStyle = '#4a5568';
    ctx.fillRect(x - 10, followerY - 40, 20, 60);
    
    // Draw fulcrum at shoulder
    ctx.fillStyle = '#2d3748';
    ctx.beginPath();
    ctx.arc(x - 8, followerY - 30, 4, 0, Math.PI * 2);
    ctx.fill();
    
    // Draw lever arm (amplified)
    ctx.save();
    ctx.translate(x - 8, followerY - 30);
    ctx.rotate(leverAngle);
    
    ctx.strokeStyle = '#2d3748';
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(50, 0);
    ctx.stroke();
    
    // Draw hand
    ctx.fillStyle = '#ffd700';
    ctx.beginPath();
    ctx.arc(50, 0, 7, 0, Math.PI * 2);
    ctx.fill();
    
    ctx.restore();
    
    // Label
    ctx.fillStyle = '#1a202c';
    ctx.font = '14px Inter';
    ctx.textAlign = 'center';
    ctx.fillText('Palanca 2do Grado', x, followerY + 80);
}

// Charts functionality
function initializeCharts() {
    drawEfficiencyChart();
    drawAmplitudeChart();
}

function drawEfficiencyChart() {
    const canvas = document.getElementById('efficiencyChart');
    if (!canvas) return;
    
    const ctx = canvas.getContext('2d');
    const width = canvas.width;
    const height = canvas.height;
    
    // Clear canvas
    ctx.clearRect(0, 0, width, height);
    
    // Data
    const mechanisms = ['Palanca 1°', 'Piñón-Cremallera', 'Palanca 2°'];
    const efficiencies = [85, 95, 78];
    const colors = ['#3b82f6', '#10b981', '#f59e0b'];
    
    // Draw bars
    const barWidth = width / mechanisms.length * 0.6;
    const barSpacing = width / mechanisms.length;
    
    efficiencies.forEach((efficiency, index) => {
        const barHeight = (efficiency / 100) * (height - 60);
        const x = index * barSpacing + (barSpacing - barWidth) / 2;
        const y = height - barHeight - 30;
        
        // Draw bar
        ctx.fillStyle = colors[index];
        ctx.fillRect(x, y, barWidth, barHeight);
        
        // Draw value
        ctx.fillStyle = '#1a202c';
        ctx.font = '14px Inter';
        ctx.textAlign = 'center';
        ctx.fillText(efficiency + '%', x + barWidth / 2, y - 5);
        
        // Draw label
        ctx.font = '12px Inter';
        ctx.fillText(mechanisms[index], x + barWidth / 2, height - 10);
    });
}

function drawAmplitudeChart() {
    const canvas = document.getElementById('amplitudeChart');
    if (!canvas) return;
    
    const ctx = canvas.getContext('2d');
    const width = canvas.width;
    const height = canvas.height;
    
    // Clear canvas
    ctx.clearRect(0, 0, width, height);
    
    // Data
    const mechanisms = ['Palanca 1°', 'Piñón-Cremallera', 'Palanca 2°'];
    const amplitudes = [30, 45, 60]; // degrees or mm
    const colors = ['#3b82f6', '#10b981', '#f59e0b'];
    
    // Draw bars
    const barWidth = width / mechanisms.length * 0.6;
    const barSpacing = width / mechanisms.length;
    const maxAmplitude = Math.max(...amplitudes);
    
    amplitudes.forEach((amplitude, index) => {
        const barHeight = (amplitude / maxAmplitude) * (height - 60);
        const x = index * barSpacing + (barSpacing - barWidth) / 2;
        const y = height - barHeight - 30;
        
        // Draw bar
        ctx.fillStyle = colors[index];
        ctx.fillRect(x, y, barWidth, barHeight);
        
        // Draw value
        ctx.fillStyle = '#1a202c';
        ctx.font = '14px Inter';
        ctx.textAlign = 'center';
        const unit = index === 1 ? 'mm' : '°';
        ctx.fillText(amplitude + unit, x + barWidth / 2, y - 5);
        
        // Draw label
        ctx.font = '12px Inter';
        ctx.fillText(mechanisms[index], x + barWidth / 2, height - 10);
    });
}

// Modal functionality
function initializeModal() {
    const modal = document.getElementById('mechanismModal');
    const closeBtn = document.querySelector('.close');
    
    if (closeBtn) {
        closeBtn.addEventListener('click', closeModal);
    }
    
    if (modal) {
        modal.addEventListener('click', (e) => {
            if (e.target === modal) {
                closeModal();
            }
        });
    }
}

function showMechanismDetail(mechanismType) {
    const modal = document.getElementById('mechanismModal');
    const modalContent = document.getElementById('modalContent');
    
    if (!modal || !modalContent) return;
    
    let content = '';
    
    switch(mechanismType) {
        case 1:
            content = `
                <h2>Palanca de Primer Grado</h2>
                <div style="margin: 2rem 0;">
                    <div class="lever-system" style="margin: 0 auto; width: 200px; height: 120px; position: relative;">
                        <div class="fulcrum" style="position: absolute; bottom: 0; left: 50%; transform: translateX(-50%); width: 0; height: 0; border-left: 20px solid transparent; border-right: 20px solid transparent; border-bottom: 25px solid #2563eb;"></div>
                        <div class="lever-arm oscillating-lever" style="position: absolute; top: 30px; left: 20px; width: 160px; height: 6px; background: #4a5568; border-radius: 3px; transform-origin: 50% center;"></div>
                    </div>
                </div>
                <h3>Características Principales</h3>
                <ul>
                    <li><strong>Fulcro:</strong> Ubicado entre la fuerza aplicada y la resistencia</li>
                    <li><strong>Ventaja Mecánica:</strong> Puede ser mayor, menor o igual a 1</li>
                    <li><strong>Movimiento:</strong> Oscilatorio suave y controlado</li>
                    <li><strong>Aplicación:</strong> Movimiento sincronizado de las manos del muñeco</li>
                </ul>
                <h3>Funcionamiento</h3>
                <p>El eje de levas transmite movimiento al extremo de la palanca, generando un movimiento oscilatorio en el otro extremo donde se encuentran las manos del muñeco. La posición central del fulcro permite un control preciso del movimiento.</p>
                <h3>Ventajas</h3>
                <ul>
                    <li>Simplicidad constructiva</li>
                    <li>Movimiento suave y predecible</li>
                    <li>Fácil ajuste de amplitud</li>
                    <li>Bajo mantenimiento</li>
                </ul>
            `;
            break;
        case 2:
            content = `
                <h2>Sistema Piñón-Cremallera</h2>
                <div style="margin: 2rem 0;">
                    <div class="rack-pinion-system" style="margin: 0 auto; width: 200px; height: 120px; position: relative;">
                        <div class="pinion rotating-gear" style="position: absolute; top: 30px; left: 30px; width: 40px; height: 40px; background: #2563eb; border-radius: 50%; border: 4px solid #1e40af;"></div>
                        <div class="rack sliding-rack" style="position: absolute; top: 46px; right: 20px; width: 100px; height: 8px; background: #4a5568; border-radius: 4px;"></div>
                    </div>
                </div>
                <h3>Características Principales</h3>
                <ul>
                    <li><strong>Conversión:</strong> Movimiento rotativo a lineal</li>
                    <li><strong>Eficiencia:</strong> Superior al 90%</li>
                    <li><strong>Precisión:</strong> Transmisión exacta sin deslizamiento</li>
                    <li><strong>Aplicación:</strong> Desplazamiento lineal del brazo del muñeco</li>
                </ul>
                <h3>Funcionamiento</h3>
                <p>El piñón, conectado al eje de levas, gira continuamente engranando con la cremallera que está unida al brazo del muñeco. Esto convierte el movimiento rotativo en un desplazamiento lineal alternativo.</p>
                <h3>Especificaciones Técnicas</h3>
                <ul>
                    <li>Módulo del engranaje: 1</li>
                    <li>Número de dientes: 20</li>
                    <li>Carrera de la cremallera: 40mm</li>
                    <li>Material: Acero templado</li>
                </ul>
                <h3>Ventajas</h3>
                <ul>
                    <li>Alta eficiencia mecánica</li>
                    <li>Movimiento lineal directo</li>
                    <li>Transmisión precisa</li>
                    <li>Durabilidad excepcional</li>
                </ul>
            `;
            break;
        case 3:
            content = `
                <h2>Palanca de Segundo Grado</h2>
                <div style="margin: 2rem 0;">
                    <div class="lever-system-2" style="margin: 0 auto; width: 200px; height: 120px; position: relative;">
                        <div class="fulcrum-2" style="position: absolute; bottom: 20px; left: 30px; width: 0; height: 0; border-left: 15px solid transparent; border-right: 15px solid transparent; border-bottom: 20px solid #2563eb;"></div>
                        <div class="lever-arm-2 amplified-lever" style="position: absolute; top: 40px; left: 45px; width: 120px; height: 6px; background: #4a5568; border-radius: 3px; transform-origin: 0% center;"></div>
                    </div>
                </div>
                <h3>Características Principales</h3>
                <ul>
                    <li><strong>Configuración:</strong> Resistencia entre fulcro y fuerza aplicada</li>
                    <li><strong>Ventaja Mecánica:</strong> Siempre mayor a 1</li>
                    <li><strong>Movimiento:</strong> Angular amplificado</li>
                    <li><strong>Aplicación:</strong> Movimiento dramático del brazo del muñeco</li>
                </ul>
                <h3>Funcionamiento</h3>
                <p>El fulcro se ubica en el hombro del muñeco, la resistencia (peso del brazo) en el centro, y la fuerza se aplica en el extremo. Esta configuración amplifica el movimiento, creando un efecto visual impactante.</p>
                <h3>Análisis Mecánico</h3>
                <ul>
                    <li>Relación de brazos: 3:1</li>
                    <li>Amplificación de movimiento: 300%</li>
                    <li>Ángulo máximo: ±60°</li>
                    <li>Fuerza requerida: Mínima</li>
                </ul>
                <h3>Ventajas</h3>
                <ul>
                    <li>Amplificación de fuerza</li>
                    <li>Movimiento amplio y visible</li>
                    <li>Efecto visual dramático</li>
                    <li>Construcción robusta</li>
                </ul>
            `;
            break;
    }
    
    modalContent.innerHTML = content;
    modal.style.display = 'block';
    document.body.style.overflow = 'hidden';
}

function closeModal() {
    const modal = document.getElementById('mechanismModal');
    if (modal) {
        modal.style.display = 'none';
        document.body.style.overflow = 'auto';
    }
}

// Intersection Observer for animations
const observerOptions = {
    threshold: 0.1,
    rootMargin: '0px 0px -50px 0px'
};

const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            entry.target.style.opacity = '1';
            entry.target.style.transform = 'translateY(0)';
        }
    });
}, observerOptions);

// Observe elements for scroll animations
document.addEventListener('DOMContentLoaded', () => {
    const animatedElements = document.querySelectorAll('.stat-card, .detail-card, .mechanism-card, .team-member, .achievement-item');
    
    animatedElements.forEach(el => {
        el.style.opacity = '0';
        el.style.transform = 'translateY(30px)';
        el.style.transition = 'opacity 0.6s ease, transform 0.6s ease';
        observer.observe(el);
    });
});

// Utility functions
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

// Performance optimization
const debouncedResize = debounce(() => {
    if (canvas) {
        resizeCanvas();
    }
}, 250);

window.addEventListener('resize', debouncedResize);