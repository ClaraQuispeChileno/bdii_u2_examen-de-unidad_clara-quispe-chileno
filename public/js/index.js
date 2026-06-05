/**
 * LANDING PAGE — index.js
 * =======================
 * Funcionalidad moderna en Vanilla JS.
 * Preparado para integracion con Supabase como CMS dinamico.
 * 
 * Estructura:
 * 1. Configuracion de Supabase (placeholder)
 * 2. Contenido por defecto (fallback offline)
 * 3. Renderizado de secciones dinamicas
 * 4. Interacciones UI (menu, scroll, formularios, animaciones)
 */

/* =========================================================
   1. CONFIGURACION SUPABASE
   ========================================================= */

// Credenciales del proyecto Supabase
const SUPABASE_URL = 'https://cgfukplkbufdimaaroez.supabase.co';
const SUPABASE_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImNnZnVrcGxrYnVmZGltYWFyb2V6Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODA1NDIwMjEsImV4cCI6MjA5NjExODAyMX0.i3B4I6bXuPmA9FHK-qClKD6qnYtoC3W3ZZlui6JTzfg';

import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';
const supabase = createClient(SUPABASE_URL, SUPABASE_KEY);

/* =========================================================
   2. CONTENIDO POR DEFECTO (Fallback)
   ========================================================= */

const defaultContent = {
    hero: {
        badge: 'Nueva plataforma 2026',
        title: 'Transforma tu vision en realidad digital',
        subtitle: 'Disenamos experiencias web modernas, rapidas y escalables. Conectamos tu marca con el mundo a traves de tecnologia de vanguardia.'
    },
    features: [
        {
            id: 1,
            icon: 'rocket',
            title: 'Despliegue Rapido',
            description: 'Lanza tu proyecto en tiempo record con nuestra infraestructura optimizada y pipelines de CI/CD automatizados.'
        },
        {
            id: 2,
            icon: 'shield',
            title: 'Seguridad Total',
            description: 'Proteccion de datos de nivel empresarial con encriptacion, autenticacion segura y cumplimiento normativo.'
        },
        {
            id: 3,
            icon: 'bar-chart-3',
            title: 'Analytics Avanzado',
            description: 'Mide el impacto de tu negocio con dashboards en tiempo real y reportes personalizados de conversion.'
        },
        {
            id: 4,
            icon: 'smartphone',
            title: '100% Responsive',
            description: 'Experiencia perfecta en cualquier dispositivo. Desde moviles hasta pantallas 4K, siempre se ve impecable.'
        },
        {
            id: 5,
            icon: 'globe',
            title: 'Multi-region',
            description: 'Presencia global con CDNs distribuidos que garantizan latencia minima para tus usuarios en cualquier pais.'
        },
        {
            id: 6,
            icon: 'users',
            title: 'Colaboracion Real',
            description: 'Equipos trabajando en sincronia con herramientas de edicion colaborativa y comentarios en tiempo real.'
        }
    ],
    testimonials: [
        {
            id: 1,
            name: 'Maria Gonzalez',
            role: 'CEO, TechFlow',
            quote: 'El equipo supero todas nuestras expectativas. En solo 3 semanas tuvimos una plataforma robusta que aumento nuestras conversiones en un 40%.',
            initials: 'MG'
        },
        {
            id: 2,
            name: 'Carlos Mendez',
            role: 'Director de Marketing, Vento',
            quote: 'La atencion al detalle y la capacidad de escuchar nuestras necesidades hicieron la diferencia. Un verdadero socio estrategico.',
            initials: 'CM'
        },
        {
            id: 3,
            name: 'Ana Lucia Torres',
            role: 'Founder, EcoStart',
            quote: 'Finalmente encontramos un equipo que entiende que el diseno no es solo estetica, sino solucion de problemas. Excelente trabajo.',
            initials: 'AT'
        }
    ]
};

/* =========================================================
   3. RENDERIZADO DE SECCIONES
   ========================================================= */

function renderFeatures(features) {
    const grid = document.getElementById('featuresGrid');
    if (!grid) return;
    
    grid.innerHTML = features.map(f => `
        <div class="feature-card animate-in">
            <div class="feature-card__icon">
                <i data-lucide="${f.icon}"></i>
            </div>
            <h3 class="feature-card__title">${escapeHtml(f.title)}</h3>
            <p class="feature-card__desc">${escapeHtml(f.description)}</p>
        </div>
    `).join('');
    
    // Re-inicializar iconos nuevos
    if (window.lucide) lucide.createIcons();
    observeAnimations();
}

function renderTestimonials(testimonials) {
    const grid = document.getElementById('testimonialsGrid');
    if (!grid) return;
    
    grid.innerHTML = testimonials.map(t => `
        <div class="testimonial-card animate-in">
            <p class="testimonial-card__quote">${escapeHtml(t.quote)}</p>
            <div class="testimonial-card__author">
                <div class="testimonial-card__avatar">${escapeHtml(t.initials)}</div>
                <div>
                    <div class="testimonial-card__name">${escapeHtml(t.name)}</div>
                    <div class="testimonial-card__role">${escapeHtml(t.role)}</div>
                </div>
            </div>
        </div>
    `).join('');
    
    observeAnimations();
}

function escapeHtml(str) {
    if (!str) return '';
    const div = document.createElement('div');
    div.textContent = str;
    return div.innerHTML;
}

async function loadContent() {
    // Si Supabase no esta configurado, usa contenido local inmediatamente
    if (!supabase) {
        renderFeatures(defaultContent.features);
        renderTestimonials(defaultContent.testimonials);
        return;
    }

    try {
        // Cargar Hero Content
        const { data: heroData } = await supabase
            .from('site_content')
            .select('*')
            .eq('section', 'hero');
        
        if (heroData?.length) {
            const hero = {};
            heroData.forEach(row => hero[row.key] = row.value);
            if (hero.badge) document.getElementById('heroBadgeText').textContent = hero.badge;
            if (hero.title) document.getElementById('heroTitle').innerHTML = hero.title;
            if (hero.subtitle) document.getElementById('heroSubtitle').textContent = hero.subtitle;
        }

        // Cargar Features
        const { data: featuresData } = await supabase
            .from('features')
            .select('*')
            .eq('is_active', true)
            .order('display_order', { ascending: true });
        
        renderFeatures(featuresData?.length ? featuresData : defaultContent.features);

        // Cargar Testimonials
        const { data: testimonialsData } = await supabase
            .from('testimonials')
            .select('*')
            .eq('is_active', true)
            .order('display_order', { ascending: true });
        
        renderTestimonials(testimonialsData?.length ? testimonialsData : defaultContent.testimonials);

    } catch (err) {
        console.warn('No se pudo cargar contenido dinamico. Usando fallback local.', err);
        renderFeatures(defaultContent.features);
        renderTestimonials(defaultContent.testimonials);
    }
}

/* =========================================================
   4. INTERACCIONES UI
   ========================================================= */

function initLucide() {
    if (window.lucide) lucide.createIcons();
}

function initNavbar() {
    const navbar = document.getElementById('navbar');
    const toggle = document.getElementById('navbarToggle');
    const menu = document.getElementById('navbarMenu');
    const links = menu.querySelectorAll('.navbar__link');

    // Scroll: fondo solido
    window.addEventListener('scroll', () => {
        navbar.classList.toggle('is-scrolled', window.scrollY > 50);
    }, { passive: true });

    // Toggle mobile
    toggle.addEventListener('click', () => {
        const isOpen = menu.classList.toggle('is-open');
        toggle.setAttribute('aria-label', isOpen ? 'Cerrar menu' : 'Abrir menu');
        toggle.innerHTML = isOpen 
            ? '<i data-lucide="x"></i>' 
            : '<i data-lucide="menu"></i>';
        initLucide();
    });

    // Cerrar menu al hacer click en link
    links.forEach(link => {
        link.addEventListener('click', () => {
            menu.classList.remove('is-open');
            toggle.setAttribute('aria-label', 'Abrir menu');
            toggle.innerHTML = '<i data-lucide="menu"></i>';
            initLucide();
        });
    });

    // Active link on scroll
    const sections = document.querySelectorAll('section[id]');
    window.addEventListener('scroll', () => {
        let current = '';
        sections.forEach(section => {
            const sectionTop = section.offsetTop - 120;
            if (window.scrollY >= sectionTop) {
                current = section.getAttribute('id');
            }
        });
        links.forEach(link => {
            link.classList.remove('active');
            if (link.getAttribute('href') === `#${current}`) {
                link.classList.add('active');
            }
        });
    }, { passive: true });
}

function observeAnimations() {
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('is-visible');
                observer.unobserve(entry.target);
            }
        });
    }, { threshold: 0.1, rootMargin: '0px 0px -50px 0px' });

    document.querySelectorAll('.animate-in').forEach(el => observer.observe(el));
}

function animateCounters() {
    const counters = document.querySelectorAll('.stat-item__number[data-target]');
    
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                const el = entry.target;
                const target = parseInt(el.dataset.target, 10);
                const duration = 2000;
                const start = performance.now();
                
                function update(now) {
                    const progress = Math.min((now - start) / duration, 1);
                    const ease = 1 - Math.pow(1 - progress, 3); // easeOutCubic
                    el.textContent = Math.floor(ease * target);
                    if (progress < 1) requestAnimationFrame(update);
                }
                
                requestAnimationFrame(update);
                observer.unobserve(el);
            }
        });
    }, { threshold: 0.5 });

    counters.forEach(c => observer.observe(c));
}

function initGmailCompose() {
    const btn = document.getElementById('gmailBtn');
    const nameInput = document.getElementById('gmailName');
    const subjectInput = document.getElementById('gmailSubject');
    const bodyInput = document.getElementById('gmailBody');
    
    if (!btn) return;

    btn.addEventListener('click', () => {
        const name = encodeURIComponent(nameInput.value.trim());
        const subject = encodeURIComponent(subjectInput.value.trim() || 'Consulta desde landing page');
        const body = encodeURIComponent(bodyInput.value.trim());
        
        const to = 'hola@tuempresa.com';
        
        let mailto = `mailto:${to}?subject=${subject}`;
        if (body) {
            const fullBody = name ? `Hola, soy ${decodeURIComponent(name)}.\n\n${decodeURIComponent(body)}` : decodeURIComponent(body);
            mailto += `&body=${encodeURIComponent(fullBody)}`;
        }
        
        window.open(mailto, '_blank');
    });
}

function initLoginModal() {
    const modal = document.getElementById('loginModal');
    if (!modal) return;

    const openTriggers = document.querySelectorAll('[data-open-modal]');
    const closeTriggers = modal.querySelectorAll('[data-close-modal]');
    const form = document.getElementById('modalLoginForm');

    function openModal() {
        modal.classList.add('is-open');
        modal.setAttribute('aria-hidden', 'false');
        document.body.style.overflow = 'hidden';
    }

    function closeModal() {
        modal.classList.remove('is-open');
        modal.setAttribute('aria-hidden', 'true');
        document.body.style.overflow = '';
    }

    openTriggers.forEach(t => t.addEventListener('click', openModal));
    closeTriggers.forEach(t => t.addEventListener('click', closeModal));

    // Cerrar con Escape
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && modal.classList.contains('is-open')) {
            closeModal();
        }
    });

    // Login rapido desde modal
    if (form) {
        form.addEventListener('submit', async (e) => {
            e.preventDefault();
            const email = form.querySelector('#modalEmail').value.trim();
            const password = form.querySelector('#modalPassword').value;
            
            if (!email || !password) return;

            const btn = form.querySelector('button[type="submit"]');
            const originalText = btn.textContent;
            btn.textContent = 'Verificando...';
            btn.disabled = true;

            try {
                const { data, error } = await supabase.auth.signInWithPassword({ email, password });
                if (error) throw error;
                window.location.href = 'dashboard.html';
            } catch (err) {
                console.error('Login error:', err);
                alert(err.message || 'Error al iniciar sesion. Verifica tus credenciales.');
            } finally {
                btn.textContent = originalText;
                btn.disabled = false;
            }
        });
    }
}

function setToggleIcon(btn, name) {
    if (!window.lucide || !lucide.icons[name]) return;
    btn.innerHTML = lucide.icons[name].toSvg({ width: 18, height: 18 });
}

function initTogglePassword() {
    document.querySelectorAll('.auth__toggle-pass').forEach(btn => {
        setToggleIcon(btn, 'eye');

        btn.addEventListener('click', () => {
            const targetId = btn.dataset.target;
            const input = document.getElementById(targetId);
            if (!input) return;
            
            const isPassword = input.type === 'password';
            input.type = isPassword ? 'text' : 'password';
            setToggleIcon(btn, isPassword ? 'eye-off' : 'eye');
        });
    });
}

function initNewsletterForm() {
    const form = document.getElementById('newsletterForm');
    
    form.addEventListener('submit', async (e) => {
        e.preventDefault();
        const input = form.querySelector('input[type="email"]');
        const email = input.value.trim();
        
        if (!email) return;

        const btn = form.querySelector('button');
        const originalText = btn.textContent;
        btn.textContent = '...';
        btn.disabled = true;

        try {
            if (supabase) {
                const { error } = await supabase
                    .from('newsletter')
                    .insert([{
                        email: email,
                        subscribed_at: new Date().toISOString(),
                        is_active: true
                    }]);
                
                if (error) throw error;
            } else {
                console.log('Newsletter signup (modo local):', email);
                await new Promise(r => setTimeout(r, 800));
            }

            input.value = '';
            btn.textContent = '¡Listo!';
            setTimeout(() => {
                btn.textContent = originalText;
                btn.disabled = false;
            }, 2000);

        } catch (err) {
            console.error('Error en newsletter:', err);
            alert('No se pudo completar la suscripcion. Intenta mas tarde.');
            btn.textContent = originalText;
            btn.disabled = false;
        }
    });
}

function initSmoothScroll() {
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function(e) {
            const href = this.getAttribute('href');
            if (href === '#') return;
            const target = document.querySelector(href);
            if (target) {
                e.preventDefault();
                target.scrollIntoView({ behavior: 'smooth', block: 'start' });
            }
        });
    });
}

/* =========================================================
   INICIALIZACION GLOBAL
   ========================================================= */

document.addEventListener('DOMContentLoaded', () => {
    initLucide();
    initNavbar();
    initSmoothScroll();
    initGmailCompose();
    initLoginModal();
    initTogglePassword();
    initNewsletterForm();
    observeAnimations();
    animateCounters();
    loadContent();
});
