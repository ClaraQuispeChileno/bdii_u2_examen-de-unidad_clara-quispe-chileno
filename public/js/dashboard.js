/**
 * DASHBOARD — dashboard.js
 * =========================
 * Panel de usuario con sesion activa.
 * Muestra datos del perfil, permite editar y cerrar sesion.
 */

/* =========================================================
   CONFIGURACION SUPABASE
   ========================================================= */

const SUPABASE_URL = 'https://cgfukplkbufdimaaroez.supabase.co';
const SUPABASE_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImNnZnVrcGxrYnVmZGltYWFyb2V6Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODA1NDIwMjEsImV4cCI6MjA5NjExODAyMX0.i3B4I6bXuPmA9FHK-qClKD6qnYtoC3W3ZZlui6JTzfg';

import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';
const supabase = createClient(SUPABASE_URL, SUPABASE_KEY);

/* =========================================================
   ESTADO GLOBAL
   ========================================================= */

let currentUser = null;
let currentProfile = null;

/* =========================================================
   UTILIDADES
   ========================================================= */

function showError(id, msg) {
    const el = document.getElementById(id);
    if (!el) return;
    el.classList.add('is-visible');
    const span = el.querySelector('span');
    if (span) span.textContent = msg;
}

function hideSuccess(id) {
    const el = document.getElementById(id);
    if (el) el.classList.remove('is-visible');
}

function formatDate(dateStr) {
    if (!dateStr) return '--';
    const d = new Date(dateStr);
    return d.toLocaleDateString('es-ES', { day: 'numeric', month: 'long', year: 'numeric' });
}

function getInitials(name) {
    if (!name) return '?';
    return name.split(' ').map(w => w[0]).join('').toUpperCase().slice(0, 2);
}

/* =========================================================
   SESION Y AUTENTICACION
   ========================================================= */

async function checkSession() {
    const { data: { session }, error } = await supabase.auth.getSession();

    if (error || !session) {
        window.location.href = 'auth.html';
        return;
    }

    currentUser = session.user;
    await loadProfile();
    renderUserData();
    initUI();
}

async function loadProfile() {
    if (!currentUser) return;

    const { data, error } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', currentUser.id)
        .single();

    if (data) {
        currentProfile = data;
    } else {
        // Si no existe en profiles, crear desde auth
        currentProfile = {
            id: currentUser.id,
            full_name: currentUser.user_metadata?.full_name || '',
            email: currentUser.email,
            role: currentUser.user_metadata?.role || 'user',
            avatar_url: '',
            created_at: currentUser.created_at
        };
    }
}

function renderUserData() {
    const profile = currentProfile || {};
    const meta = currentUser?.user_metadata || {};

    const name = profile.full_name || meta.full_name || 'Usuario';
    const email = profile.email || currentUser?.email || '--';
    const role = profile.role || meta.role || 'user';
    const created = profile.created_at || currentUser?.created_at;
    const verified = currentUser?.email_confirmed_at;
    const initials = getInitials(name);

    // Sidebar
    document.querySelector('.sidebar__logo').textContent = 'ExaNet';

    // Topbar
    const topbarName = document.getElementById('topbarUserName');
    const topbarAvatar = document.getElementById('topbarAvatar');
    if (topbarName) topbarName.textContent = name;
    if (topbarAvatar) topbarAvatar.textContent = initials;

    // Welcome
    const welcomeName = document.getElementById('welcomeName');
    if (welcomeName) welcomeName.textContent = name.split(' ')[0];

    // Stats
    document.getElementById('statAccountStatus').textContent = 'Activa';
    document.getElementById('statRole').textContent = role === 'admin' ? 'Administrador' : role === 'editor' ? 'Editor' : 'Usuario';
    document.getElementById('statSince').textContent = formatDate(created);
    document.getElementById('statVerified').textContent = verified ? 'Si' : 'No';

    // Account info
    document.getElementById('infoUserId').textContent = currentUser?.id || '--';
    document.getElementById('infoEmail').textContent = email;
    document.getElementById('infoFullName').textContent = name;
    document.getElementById('infoRole').textContent = role;

    // Activity
    const activityTime = document.getElementById('activityRegistered');
    if (activityTime) activityTime.textContent = formatDate(created);

    // Profile form
    document.getElementById('profileName').value = name;
    document.getElementById('profileEmail').value = email;
    document.getElementById('profileRoleDisplay').value = role;
    document.getElementById('profileDateDisplay').value = formatDate(created);
    document.getElementById('profileAvatarUrl').value = profile.avatar_url || '';

    // Page title
    document.getElementById('pageTitle').textContent = 'Resumen';
}

/* =========================================================
   NAVEGACION SECCIONES
   ========================================================= */

function initNavigation() {
    const links = document.querySelectorAll('.sidebar__link[data-section]');
    const sections = document.querySelectorAll('.dash-section');
    const pageTitle = document.getElementById('pageTitle');
    const sidebar = document.getElementById('sidebar');

    const titles = {
        overview: 'Resumen',
        profile: 'Mi Perfil',
        settings: 'Configuracion'
    };

    links.forEach(link => {
        link.addEventListener('click', (e) => {
            e.preventDefault();
            const section = link.dataset.section;

            // Active link
            links.forEach(l => l.classList.remove('is-active'));
            link.classList.add('is-active');

            // Show section
            sections.forEach(s => s.classList.remove('is-visible'));
            const target = document.getElementById(`section${section.charAt(0).toUpperCase() + section.slice(1)}`);
            if (target) target.classList.add('is-visible');

            // Update title
            if (pageTitle) pageTitle.textContent = titles[section] || 'Dashboard';

            // Close mobile sidebar
            sidebar.classList.remove('is-open');
        });
    });
}

function initSidebar() {
    const openBtn = document.getElementById('sidebarOpen');
    const closeBtn = document.getElementById('sidebarClose');
    const sidebar = document.getElementById('sidebar');

    if (openBtn) {
        openBtn.addEventListener('click', () => sidebar.classList.add('is-open'));
    }

    if (closeBtn) {
        closeBtn.addEventListener('click', () => sidebar.classList.remove('is-open'));
    }

    // Close on outside click
    document.addEventListener('click', (e) => {
        if (sidebar.classList.contains('is-open') && !sidebar.contains(e.target) && !openBtn?.contains(e.target)) {
            sidebar.classList.remove('is-open');
        }
    });
}

/* =========================================================
   ACCIONES: LOGOUT
   ========================================================= */

function initLogout() {
    const logoutBtns = [
        document.getElementById('sidebarLogout'),
        document.getElementById('topbarLogout')
    ];

    logoutBtns.forEach(btn => {
        if (btn) {
            btn.addEventListener('click', async () => {
                await supabase.auth.signOut();
                localStorage.removeItem('exanet_session');
                window.location.href = 'index.html';
            });
        }
    });
}

/* =========================================================
   ACCIONES: EDITAR PERFIL
   ========================================================= */

function initProfileForm() {
    const form = document.getElementById('profileForm');
    if (!form) return;

    form.addEventListener('submit', async (e) => {
        e.preventDefault();
        hideSuccess('profileSuccess');

        const name = document.getElementById('profileName').value.trim();
        const avatarUrl = document.getElementById('profileAvatarUrl').value.trim();
        const btn = document.getElementById('profileSaveBtn');
        const text = document.getElementById('profileSaveText');

        if (!name || name.length < 2) {
            document.getElementById('profileName').classList.add('is-invalid');
            return;
        }

        btn.disabled = true;
        text.textContent = 'Guardando...';

        try {
            // Actualizar profile
            const { error: profileError } = await supabase
                .from('profiles')
                .update({
                    full_name: name,
                    avatar_url: avatarUrl,
                    updated_at: new Date().toISOString()
                })
                .eq('id', currentUser.id);

            if (profileError) throw profileError;

            // Actualizar metadata de auth
            const { error: authError } = await supabase.auth.updateUser({
                data: { full_name: name }
            });

            if (authError) throw authError;

            // Recargar datos
            currentProfile.full_name = name;
            currentProfile.avatar_url = avatarUrl;
            renderUserData();

            document.getElementById('profileSuccess').classList.add('is-visible');
            setTimeout(() => hideSuccess('profileSuccess'), 4000);

        } catch (err) {
            console.error(err);
            alert('Error al actualizar perfil: ' + (err.message || 'Intenta de nuevo.'));
        } finally {
            btn.disabled = false;
            text.textContent = 'Guardar cambios';
        }
    });
}

/* =========================================================
   ACCIONES: CAMBIAR CONTRASENA
   ========================================================= */

function initPasswordForm() {
    const form = document.getElementById('passwordForm');
    if (!form) return;

    form.addEventListener('submit', async (e) => {
        e.preventDefault();
        hideSuccess('passwordSuccess');

        const newPass = document.getElementById('newPassword').value;
        const confirmPass = document.getElementById('confirmPassword').value;
        const btn = document.getElementById('passwordBtn');
        const text = document.getElementById('passwordText');

        if (newPass.length < 6) {
            document.getElementById('newPassword').classList.add('is-invalid');
            return;
        }

        if (newPass !== confirmPass) {
            document.getElementById('confirmPassword').classList.add('is-invalid');
            return;
        }

        btn.disabled = true;
        text.textContent = 'Actualizando...';

        try {
            const { error } = await supabase.auth.updateUser({ password: newPass });
            if (error) throw error;

            document.getElementById('passwordSuccess').classList.add('is-visible');
            form.reset();
            setTimeout(() => hideSuccess('passwordSuccess'), 4000);

        } catch (err) {
            console.error(err);
            alert('Error al cambiar contrasena: ' + (err.message || 'Intenta de nuevo.'));
        } finally {
            btn.disabled = false;
            text.textContent = 'Actualizar contrasena';
        }
    });
}

/* =========================================================
   ACCIONES: ELIMINAR CUENTA
   ========================================================= */

function initDeleteAccount() {
    const btn = document.getElementById('deleteAccountBtn');
    if (!btn) return;

    btn.addEventListener('click', async () => {
        const confirmed = confirm('¿Estas seguro de que quieres eliminar tu cuenta? Esta accion no se puede deshacer.');
        if (!confirmed) return;

        try {
            // Eliminar perfil
            const { error: profileError } = await supabase
                .from('profiles')
                .delete()
                .eq('id', currentUser.id);

            if (profileError) throw profileError;

            // Cerrar sesion
            await supabase.auth.signOut();
            localStorage.removeItem('exanet_session');
            alert('Cuenta eliminada correctamente.');
            window.location.href = 'index.html';

        } catch (err) {
            console.error(err);
            alert('Error al eliminar cuenta: ' + (err.message || 'Intenta de nuevo.'));
        }
    });
}

/* =========================================================
   INICIALIZACION UI
   ========================================================= */

function initUI() {
    if (window.lucide) lucide.createIcons();
    initNavigation();
    initSidebar();
    initLogout();
    initProfileForm();
    initPasswordForm();
    initDeleteAccount();
}

/* =========================================================
   ARRANQUE
   ========================================================= */

document.addEventListener('DOMContentLoaded', () => {
    checkSession();
});
