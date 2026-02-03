// ============================================
// CONFIGURAÇÃO E CONSTANTES
// ============================================
// Detecta se está acessando de localhost ou IP externo
const API_BASE_URL = window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1'
  ? 'http://127.0.0.1:8000'
  : `http://${window.location.hostname}:8000`;
const SECTIONS = {
    form: 'form-section',
    loading: 'loading-section',
    result: 'result-section',
    error: 'error-section'
};

let currentData = null;

// ============================================
// INICIALIZAÇÃO
// ============================================
document.addEventListener('DOMContentLoaded', () => {
    initApp();
    setupServiceWorker();
});

function initApp() {
    // Form submission
    const form = document.getElementById('rota-form');
    form.addEventListener('submit', handleFormSubmit);

    // Button clicks
    document.getElementById('btn-novo').addEventListener('click', resetForm);
    document.getElementById('btn-retry').addEventListener('click', resetForm);

    // Carregar exemplo ao abrir
    prefillExample();
}

function prefillExample() {
    document.getElementById('origem').value = 'Av. Paulista, 1000, São Paulo, SP';
    document.getElementById('destinos').value = 
        `Rua da Consolação, 200, São Paulo, SP
Praça da Sé, São Paulo, SP
Avenida Ibirapuera, São Paulo, SP`;
}

// ============================================
// FORM SUBMISSION
// ============================================
async function handleFormSubmit(e) {
    e.preventDefault();

    const origem = document.getElementById('origem').value.trim();
    const destinosText = document.getElementById('destinos').value.trim();

    if (!origem || !destinosText) {
        showError('Por favor, preencha a origem e os destinos.');
        return;
    }

    const destinos = destinosText
        .split('\n')
        .map(d => d.trim())
        .filter(d => d.length > 0);

    if (destinos.length === 0) {
        showError('Por favor, adicione pelo menos um destino.');
        return;
    }

    // Mostrar loading
    showSection(SECTIONS.loading);

    try {
        // Fazer requisição POST
        console.log('Conectando em:', `${API_BASE_URL}/rota/gerar`);
        const response = await fetch(`${API_BASE_URL}/rota/gerar`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                origem,
                destinos
            })
        });

        if (!response.ok) {
            throw new Error(`HTTP ${response.status}`);
        }

        const data = await response.json();
        currentData = data;
        displayResult(data);
        showSection(SECTIONS.result);

    } catch (error) {
        console.error('Erro:', error);
        showError(
            error.message.includes('Failed to fetch')
                ? `Não consegui conectar ao servidor em ${API_BASE_URL}. Verifique se:\n1. A API está rodando\n2. Você está na mesma rede\n3. O firewall permite a conexão`
                : `Erro: ${error.message}`
        );
    }
}

// ============================================
// EXIBIÇÃO DE RESULTADOS
// ============================================
function displayResult(data) {
    // Stats
    document.getElementById('stat-distance').textContent = `${data.distancia_km} km`;
    document.getElementById('stat-time').textContent = `${data.tempo_min} min`;
    document.getElementById('stat-stops').textContent = data.rota.length;

    // Rota
    const routeList = document.getElementById('route-list');
    routeList.innerHTML = '';

    data.rota.forEach((item, index) => {
        const routeItem = document.createElement('div');
        routeItem.className = 'route-item';
        routeItem.innerHTML = `
            <div class="route-index">${index + 1}</div>
            <div class="route-info">
                <div class="route-address">${escapeHtml(item.endereco)}</div>
                <div class="route-coords">${item.lat.toFixed(4)}, ${item.lng.toFixed(4)}</div>
            </div>
        `;
        routeList.appendChild(routeItem);
    });

    // Google Maps link
    const mapsBtn = document.getElementById('btn-maps');
    mapsBtn.href = data.google_maps_url;
}

// ============================================
// NAVEGAÇÃO ENTRE SEÇÕES
// ============================================
function showSection(sectionId) {
    // Ocultar todas as seções
    Object.values(SECTIONS).forEach(id => {
        document.getElementById(id).classList.remove('active');
    });

    // Mostrar seção desejada
    document.getElementById(sectionId).classList.add('active');
}

function showError(message) {
    document.getElementById('error-message').textContent = message;
    showSection(SECTIONS.error);
}

function resetForm() {
    document.getElementById('rota-form').reset();
    prefillExample();
    showSection(SECTIONS.form);
}

// ============================================
// UTILITÁRIOS
// ============================================
function escapeHtml(text) {
    const map = {
        '&': '&amp;',
        '<': '&lt;',
        '>': '&gt;',
        '"': '&quot;',
        "'": '&#039;'
    };
    return text.replace(/[&<>"']/g, m => map[m]);
}

// ============================================
// SERVICE WORKER (PWA)
// ============================================
function setupServiceWorker() {
    if ('serviceWorker' in navigator) {
        navigator.serviceWorker.register('sw.js')
            .then(reg => console.log('Service Worker registrado:', reg))
            .catch(err => console.log('Erro ao registrar SW:', err));
    }

    // Install prompt para PWA
    let deferredPrompt;
    window.addEventListener('beforeinstallprompt', (e) => {
        e.preventDefault();
        deferredPrompt = e;
        // Você pode mostrar um botão "Instalar App" aqui se quiser
    });
}

// ============================================
// THEME DETECTION
// ============================================
function applyTheme() {
    const isDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
    document.documentElement.setAttribute('data-theme', isDark ? 'dark' : 'light');
}

window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', applyTheme);
applyTheme();

// ============================================
// COPY TO CLIPBOARD
// ============================================
function copyToClipboard(text) {
    navigator.clipboard.writeText(text).then(() => {
        console.log('Copiado para área de transferência!');
    });
}

// ============================================
// SHARE API (se disponível)
// ============================================
function shareResult() {
    if (navigator.share && currentData) {
        navigator.share({
            title: 'DeliRoute - Rota Otimizada',
            text: `Rota otimizada: ${currentData.distancia_km} km em ${currentData.tempo_min} min`,
            url: window.location.href
        }).catch(err => console.log('Erro ao compartilhar:', err));
    }
}
