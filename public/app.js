import { renderDashboard } from "./views/dashboard.js";
import { renderSpeseCosti } from "./views/spese_costi.js";
import { renderLogin } from "./views/login.js";
import { renderRegister } from "./views/register.js";
import { renderOnboarding } from "./views/onboarding.js";
import { renderSettings } from "./views/settings.js";
import { renderCalendar } from "./views/calendar.js";
import { renderNotFound } from "./views/utils/notFound.js";
import { PROXY_URL } from './views/utils/utils.js';

// ChoreFlow [v1] - All base feature must be working
// Author: Andrea Marcucci 

document.addEventListener('DOMContentLoaded', () => {
    window.addEventListener('hashchange', router);
    router();
});

const routes = {
    dashboard: renderDashboard,
    spesa_costi: renderSpeseCosti,
    calendario: renderCalendar,
    impostazioni: renderSettings,
    login: renderLogin,
    register: renderRegister,
    onboarding: renderOnboarding,
    notfound: renderNotFound
};

const hiddenNavRoutes = ['login', 'register', 'onboarding', 'notfound'];
const legalRoutes = ['cookie', 'privacy', 'termini'];

async function router() {
    // Controllo sull # dello URL
    if (!window.location.hash || window.location.hash === '#') {
        window.location.hash = '#dashboard';
        return;
    }
    
    const route = window.location.hash.slice(1);
    const isAuthRoute = hiddenNavRoutes.includes(route);
    const isAuthenticated = await checkAuth();

    // Controlla se la route apppartiene a legalRoutes (non richiede il token di accesso)
    if (legalRoutes.includes(route)) {
        window.location.href = `legal/${route}.html`;
        return;
    }

    // Attiva/Disattiva la nav in caso di schermate di login/register
    if (!hiddenNavRoutes.includes(route)) {
        document.body.classList.remove('hide-navbar', 'auth-page');
    }

    // Controllo dell'autenticazione, se il proxy da 401 rifare login
    if (!isAuthRoute) {
        if (!isAuthenticated) {
            window.location.hash = '#login';
            localStorage.clear();
            return;
        }
    }

    const render = routes[route];

    // Colora la tab selezionata nella nav 
    document.querySelectorAll('.navbar a').forEach(a => {
        const targetRoute = a.getAttribute('href').slice(1);
        if (targetRoute == route)
            a.classList.add('active');
        else 
            a.classList.remove('active');
    });

    if (render)
        document.querySelector('#app').replaceChildren(render());
    else 
        window.location.hash = '#notfound';
}

// Ping al proxy per verificare la validità del token
async function checkAuth() {
    try {
        const response = await fetch(`${PROXY_URL}/api/`, {
            method: 'GET',
            credentials: 'include'
        });

        return response.ok;
    } catch (error) {
        return false;
    }
}
