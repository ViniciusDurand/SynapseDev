/* ========================================================
   VARIÁVEIS GLOBAIS E ESTADO INICIAL
   ======================================================== */
let userXP = parseInt(localStorage.getItem('nexus_xp')) || 0;
let userLevel = parseInt(localStorage.getItem('nexus_lvl')) || 1;
let pendingLockAction = null;
let pendingLockElement = null;

/* ========================================================
   SISTEMA DE GAMIFICAÇÃO (LEVEL & XP)
   ======================================================== */
function updateStats() {
    const nextLevelXP = userLevel * 500;
    document.getElementById('user-xp').innerText = userXP;
    document.getElementById('user-level').innerText = userLevel;
    document.getElementById('next-lvl-xp').innerText = nextLevelXP;
    const progressPercentage = (userXP / nextLevelXP) * 100;
    document.getElementById('xp-fill').style.width = Math.min(progressPercentage, 100) + "%";
    
    if (userXP >= nextLevelXP) {
        userLevel++;
        userXP = 0; 
        localStorage.setItem('nexus_lvl', userLevel);
        localStorage.setItem('nexus_xp', userXP);
        alert("CRITICAL UPDATE // LEVEL UP!\nSua dedicação rendeu frutos. Você alcançou o RANK " + userLevel);
        updateStats();
    }
}

function completeTask(checkbox) {
    if (checkbox.checked) {
        userXP += 50; 
    } else {
        userXP = Math.max(0, userXP - 50); 
    }
    localStorage.setItem('nexus_xp', userXP);
    localStorage.setItem('task_' + checkbox.id, checkbox.checked);
    updateStats();
}

/* ========================================================
   SISTEMA DE RESET DIÁRIO E DATA AUTOMÁTICA
   ======================================================== */
function setupSystem() {
    const now = new Date();
    const dayIndex = now.getDay();
    const todayStr = now.toDateString(); 
    const lastDate = localStorage.getItem('nexus_lastDate');

    if (lastDate !== todayStr) {
        document.querySelectorAll('.daily-task').forEach(checkbox => {
            checkbox.checked = false;
            localStorage.setItem('task_' + checkbox.id, 'false');
        });
        localStorage.setItem('nexus_lastDate', todayStr);
    }

    document.querySelectorAll('.task-check').forEach(checkbox => {
        if (localStorage.getItem('task_' + checkbox.id) === 'true') {
            checkbox.checked = true;
        }
    });

    document.getElementById('current-date').innerText = now.toLocaleDateString('pt-BR');
    const daysName = ['DOMINGO', 'SEGUNDA-FEIRA', 'TERÇA-FEIRA', 'QUARTA-FEIRA', 'QUINTA-FEIRA', 'SEXTA-FEIRA', 'SÁBADO'];
    document.getElementById('current-day-text').innerText = daysName[dayIndex];
    
    document.querySelectorAll('.day-card').forEach(card => card.classList.remove('active-day'));
    const todayCard = document.getElementById('day-' + dayIndex);
    if(todayCard) todayCard.classList.add('active-day');
}

/* ========================================================
   NAVEGAÇÃO E LOCK (BLINDADO)
   ======================================================== */
function openTab(tabId, element) {
    if (element.getAttribute('data-locked') === 'true') {
        element.classList.add('access-denied');
        setTimeout(() => element.classList.remove('access-denied'), 400);
        return;
    }
    document.getElementById('quarantine-overlay').classList.remove('active');
    document.querySelectorAll('.tab-content').forEach(tab => tab.classList.remove('active'));
    document.querySelectorAll('.nav-btn').forEach(btn => btn.classList.remove('active'));
    document.getElementById(tabId).classList.add('active');
    element.classList.add('active');
}

function toggleLock(event, iconElement) {
    event.stopPropagation(); 
    let btn = iconElement.parentElement;
    let isLocked = btn.getAttribute('data-locked') === 'true';
    let savedPass = localStorage.getItem('nexus_pass');

    pendingLockElement = iconElement;
    let modal = document.getElementById('pass-modal');
    let title = document.getElementById('pass-title');
    let input = document.getElementById('pass-input');
    input.value = '';

    if (isLocked) {
        pendingLockAction = 'unlock';
        title.innerText = "RESTRICTED AREA // INSERIR SENHA";
        modal.classList.add('active');
        setTimeout(() => input.focus(), 100);
    } else {
        if (!savedPass) {
            pendingLockAction = 'create';
            title.innerText = "CRITICAL SETUP // CRIAR SENHA";
            modal.classList.add('active');
            setTimeout(() => input.focus(), 100);
        } else {
            btn.setAttribute('data-locked', 'true');
            iconElement.className = 'fas fa-lock lock-icon locked';
            if(btn.classList.contains('active')) {
                document.getElementById('quarantine-overlay').classList.add('active');
            }
        }
    }
}

function processPassword() {
    let input = document.getElementById('pass-input').value;
    let modal = document.getElementById('pass-modal');
    let savedPass = localStorage.getItem('nexus_pass');
    let iconElement = pendingLockElement;
    if (!iconElement) return;
    let btn = iconElement.parentElement;

    if (!input) return;

    if (pendingLockAction === 'create') {
        localStorage.setItem('nexus_pass', input);
        alert("CHAVE DEFINIDA // Protocolo de segurança ativado.");
        modal.classList.remove('active');
        btn.setAttribute('data-locked', 'true');
        iconElement.className = 'fas fa-lock lock-icon locked';
        if(btn.classList.contains('active')) document.getElementById('quarantine-overlay').classList.add('active');
    } else if (pendingLockAction === 'unlock') {
        if (input === savedPass) {
            modal.classList.remove('active');
            btn.setAttribute('data-locked', 'false');
            iconElement.className = 'fas fa-unlock lock-icon';
            if(btn.classList.contains('active')) document.getElementById('quarantine-overlay').classList.remove('active');
        } else {
            alert("ACESSO NEGADO // Chave incorreta.");
        }
    }
}

function closePassModal() {
    document.getElementById('pass-modal').classList.remove('active');
}

/* ========================================================
   INICIALIZAÇÃO E CONTROLES
   ======================================================== */
document.addEventListener('DOMContentLoaded', () => {
    setupSystem();
    updateStats();
    
    const listasTarefas = ['segunda', 'terca', 'quarta', 'quinta', 'sexta', 'sabado', 'domingo'];
    listasTarefas.forEach(idLista => {
        let el = document.getElementById(idLista);
        if(el) {
            new Sortable(el, { group: 'shared', animation: 250, ghostClass: 'tech-ghost', dragClass: 'tech-drag' });
        }
    });

    let containerDias = document.getElementById('dias-container');
    if(containerDias) {
        new Sortable(containerDias, { animation: 350, handle: '.drag-handle', ghostClass: 'day-ghost' });
    }
});

if (window.electronAPI) {
    document.getElementById('btn-minimize').addEventListener('click', () => window.electronAPI.minimize());
    document.getElementById('btn-maximize').addEventListener('click', () => window.electronAPI.maximize());
    document.getElementById('btn-close').addEventListener('click', () => window.electronAPI.close());
}