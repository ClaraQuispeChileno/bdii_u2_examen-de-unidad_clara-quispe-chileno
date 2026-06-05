/**
 * AUTH PAGE — auth.js
 * ===================
 * Maneja el login y registro con Supabase Auth.
 * Tambien soporta modo offline para desarrollo local.
 */

/* =========================================================
   CONFIGURACION SUPABASE (compartida con index.js)
   ========================================================= */

const SUPABASE_URL = 'https://cgfukplkbufdimaaroez.supabase.co';
const SUPABASE_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImNnZnVrcGxrYnVmZGltYWFyb2V6Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODA1NDIwMjEsImV4cCI6MjA5NjExODAyMX0.i3B4I6bXuPmA9FHK-qClKD6qnYtoC3W3ZZlui6JTzfg';

import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';
const supabase = createClient(SUPABASE_URL, SUPABASE_KEY);

/* =========================================================
   UTILIDADES
   ========================================================= */

function showError(msg) {
    const el = document.getElementById('authError');
    const text = document.getElementById('authErrorText');
    if (!el || !text) return;
    text.textContent = msg;
    el.classList.add('is-visible');
}

function hideError() {
    const el = document.getElementById('authError');
    if (el) el.classList.remove('is-visible');
}

function setLoading(btn, textEl, loading) {
    if (!btn) return;
    btn.disabled = loading;
    if (textEl) {
        textEl.dataset.original = textEl.dataset.original || textEl.textContent;
        textEl.textContent = loading ? 'Procesando...' : textEl.dataset.original;
    }
}

function validateEmail(email) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

/* =========================================================
   TABS LOGIN / REGISTER
   ========================================================= */

function initTabs() {
    const tabs = document.querySelectorAll('.auth__tab');
    const forms = document.querySelectorAll('.auth__form');

    tabs.forEach(tab => {
        tab.addEventListener('click', () => {
            const target = tab.dataset.tab;

            // Activar tab
            tabs.forEach(t => t.classList.remove('is-active'));
            tab.classList.add('is-active');

            // Mostrar form correspondiente
            forms.forEach(f => {
                f.classList.toggle('is-visible', f.id === `${target}Form`);
            });

            hideError();
        });
    });

    // Detectar parametro URL para abrir tab directamente
    const params = new URLSearchParams(window.location.search);
    if (params.get('tab') === 'register') {
        tabs.forEach(t => t.classList.remove('is-active'));
        document.querySelector('[data-tab="register"]').classList.add('is-active');
        forms.forEach(f => f.classList.remove('is-visible'));
        document.getElementById('registerForm').classList.add('is-visible');
    }
}

/* =========================================================
   LOGIN
   ========================================================= */

function initLogin() {
    const form = document.getElementById('loginForm');
    if (!form) return;

    form.addEventListener('submit', async (e) => {
        e.preventDefault();
        hideError();

        const email = form.querySelector('#loginEmail').value.trim();
        const password = form.querySelector('#loginPassword').value;
        const btn = document.getElementById('loginBtn');
        const text = document.getElementById('loginText');
        const success = document.getElementById('loginSuccess');

        // Validacion
        if (!validateEmail(email)) {
            form.querySelector('#loginEmail').classList.add('is-invalid');
            return;
        }
        if (password.length < 6) {
            form.querySelector('#loginPassword').classList.add('is-invalid');
            return;
        }

        setLoading(btn, text, true);

        try {
            if (supabase) {
                const { data, error } = await supabase.auth.signInWithPassword({ email, password });
                if (error) throw error;

                // Guardar datos locales de sesion
                localStorage.setItem('exanet_session', JSON.stringify(data.session));
                
                success.classList.add('is-visible');
                setTimeout(() => {
                    window.location.href = 'dashboard.html';
                }, 1500);
            } else {
                // Modo local/demo
                console.log('Login simulado:', { email });
                await new Promise(r => setTimeout(r, 1200));
                success.classList.add('is-visible');
                setTimeout(() => {
                    alert('Login exitoso (modo local). Conecta Supabase para autenticacion real.');
                    window.location.href = 'index.html';
                }, 800);
            }
        } catch (err) {
            console.error(err);
            showError(err.message || 'Correo o contrasena incorrectos.');
        } finally {
            setLoading(btn, text, false);
        }
    });
}

/* =========================================================
   REGISTRO
   ========================================================= */

function initRegister() {
    const form = document.getElementById('registerForm');
    if (!form) return;

    form.addEventListener('submit', async (e) => {
        e.preventDefault();
        hideError();

        const name = form.querySelector('#regName').value.trim();
        const email = form.querySelector('#regEmail').value.trim();
        const password = form.querySelector('#regPassword').value;
        const terms = form.querySelector('#regTerms').checked;
        const btn = document.getElementById('registerBtn');
        const text = document.getElementById('registerText');
        const success = document.getElementById('registerSuccess');

        // Reset errores
        form.querySelectorAll('.form__input').forEach(i => i.classList.remove('is-invalid'));

        // Validacion
        let hasError = false;
        if (!name || name.length < 2) {
            form.querySelector('#regName').classList.add('is-invalid');
            hasError = true;
        }
        if (!validateEmail(email)) {
            form.querySelector('#regEmail').classList.add('is-invalid');
            hasError = true;
        }
        if (password.length < 6) {
            form.querySelector('#regPassword').classList.add('is-invalid');
            hasError = true;
        }
        if (!terms) {
            showError('Debes aceptar los terminos y condiciones.');
            hasError = true;
        }
        if (hasError) return;

        setLoading(btn, text, true);

        try {
            if (supabase) {
                // 1. Crear usuario en Auth
                const { data, error } = await supabase.auth.signUp({
                    email,
                    password,
                    options: {
                        data: { full_name: name }
                    }
                });
                if (error) throw error;

                // 2. Crear perfil en tabla profiles (si el trigger no lo hace)
                if (data.user) {
                    await supabase.from('profiles').insert([{
                        id: data.user.id,
                        full_name: name,
                        email: email,
                        role: 'user'
                    }]);
                }

                success.classList.add('is-visible');
                form.reset();
                setTimeout(() => {
                    window.location.href = 'dashboard.html';
                }, 1500);
            } else {
                // Modo local/demo
                console.log('Registro simulado:', { name, email });
                await new Promise(r => setTimeout(r, 1200));
                success.classList.add('is-visible');
                form.reset();
            }
        } catch (err) {
            console.error(err);
            let msg = err.message || 'No se pudo crear la cuenta. Intenta con otro correo.';
            if (msg.toLowerCase().includes('rate limit')) {
                msg = 'Limite de correos excedido. Si usas Supabase gratuito, desactiva "Confirm email" en Authentication > Providers > Email, o espera unos minutos e intenta de nuevo.';
            }
            showError(msg);
        } finally {
            setLoading(btn, text, false);
        }
    });
}

/* =========================================================
   TOGGLE PASSWORD
   ========================================================= */

function setToggleIcon(btn, name) {
    if (!window.lucide || !lucide.icons[name]) return;
    btn.innerHTML = lucide.icons[name].toSvg({ width: 18, height: 18 });
}

function initTogglePassword() {
    document.querySelectorAll('.auth__toggle-pass').forEach(btn => {
        // Icono inicial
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

/* =========================================================
   INICIALIZACION
   ========================================================= */

document.addEventListener('DOMContentLoaded', () => {
    if (window.lucide) lucide.createIcons();
    initTabs();
    initLogin();
    initRegister();
    initTogglePassword();
});
