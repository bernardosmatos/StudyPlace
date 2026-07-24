import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.0/firebase-app.js";
import { getDatabase, ref, set, get, child, push } from "https://www.gstatic.com/firebasejs/10.12.0/firebase-database.js";

const firebaseConfig = {
  apiKey: "AIzaSyAeHyrL_nzqBLpJEwTF_8oKmJBRZtjRAY4",
  authDomain: "studyplace-59a46.firebaseapp.com",
  databaseURL: "https://studyplace-59a46-default-rtdb.firebaseio.com",
  projectId: "studyplace-59a46",
  storageBucket: "studyplace-59a46.firebasestorage.app",
  messagingSenderId: "461654158817",
  appId: "1:461654158817:web:7e60c025bb8241e671b6a0",
  measurementId: "G-Z1E2L2F49E"
};

const app = initializeApp(firebaseConfig);
const db = getDatabase(app);

let meusEstudos = [];
let materiaAtual = null;
let aulaAtualId = null;

const periodsList = document.getElementById('periods-list');
const subjectTitle = document.getElementById('subject-title');
const subjectEyebrow = document.getElementById('subject-eyebrow');
const breadcrumbSubject = document.getElementById('breadcrumb-subject');
const lectureTitle = document.getElementById('lecture-title');
const notesArea = document.getElementById('notes-area');
const editorToolbar = document.getElementById('editor-toolbar');
const saveBtn = document.getElementById('save-btn');
const newLectureBtn = document.getElementById('new-lecture-btn');
const saveStatus = document.getElementById('save-status');
const lecturesListDiv = document.getElementById('lectures-list');
const lecturesItemsDiv = document.getElementById('lectures-items');


// --- CARREGAR GRADE E MENU ---
async function carregarGrade() {
    try {
        const snapshot = await get(child(ref(db), 'configuracoes/grade'));
        if (snapshot.exists()) meusEstudos = snapshot.val();
        renderizarMenu();
    } catch (error) { console.error(error); }
}

function renderizarMenu() {
    periodsList.innerHTML = ''; 
    
    meusEstudos.forEach((grupo, indexPeriodo) => {
        const groupDiv = document.createElement('div');
        groupDiv.className = 'nav-section';
        
        const headerDiv = document.createElement('div');
        headerDiv.className = 'nav-label-container';
        
        const title = document.createElement('div');
        title.className = 'nav-label';
        title.textContent = grupo.periodo;
        
        const periodActions = document.createElement('div');
        periodActions.className = 'period-actions';

        const editPeriodBtn = document.createElement('button');
        editPeriodBtn.className = 'action-btn';
        editPeriodBtn.innerHTML = '✏️';
        editPeriodBtn.title = 'Editar Período';
        editPeriodBtn.onclick = (e) => { e.stopPropagation(); editarPeriodo(indexPeriodo); };

        const deletePeriodBtn = document.createElement('button');
        deletePeriodBtn.className = 'action-btn';
        deletePeriodBtn.innerHTML = '🗑️';
        deletePeriodBtn.title = 'Excluir Período';
        deletePeriodBtn.onclick = (e) => { e.stopPropagation(); excluirPeriodo(indexPeriodo); };

        periodActions.appendChild(editPeriodBtn);
        periodActions.appendChild(deletePeriodBtn);

        const collapseIcon = document.createElement('div');
        collapseIcon.className = 'collapse-icon';
        collapseIcon.textContent = '▼';
        
        headerDiv.appendChild(title);
        headerDiv.appendChild(periodActions);
        headerDiv.appendChild(collapseIcon);
        groupDiv.appendChild(headerDiv);

        const contentDiv = document.createElement('div');
        contentDiv.className = 'period-content';

        headerDiv.onclick = () => {
            contentDiv.classList.toggle('hidden');
            collapseIcon.classList.toggle('collapsed');
        };

        if (!grupo.materias) grupo.materias = [];

        grupo.materias.forEach((materia, indexMateria) => {
            const btn = document.createElement('div');
            btn.className = 'nav-item';
            
            const nameSpan = document.createElement('span');
            nameSpan.className = 'subject-name';
            nameSpan.textContent = materia;
            nameSpan.onclick = () => abrirMateria(materia, grupo.periodo, btn);

            const actionsDiv = document.createElement('div');
            actionsDiv.className = 'subject-actions';

            const editBtn = document.createElement('button');
            editBtn.className = 'action-btn';
            editBtn.innerHTML = '✏️';
            editBtn.title = 'Editar Matéria';
            editBtn.onclick = (e) => { e.stopPropagation(); editarMateria(indexPeriodo, indexMateria); };

            const deleteBtn = document.createElement('button');
            deleteBtn.className = 'action-btn';
            deleteBtn.innerHTML = '🗑️';
            deleteBtn.title = 'Excluir Matéria';
            deleteBtn.onclick = (e) => { e.stopPropagation(); excluirMateria(indexPeriodo, indexMateria); };

            actionsDiv.appendChild(editBtn);
            actionsDiv.appendChild(deleteBtn);

            btn.appendChild(nameSpan);
            btn.appendChild(actionsDiv);
            contentDiv.appendChild(btn);
        });

        const addSubjectBtn = document.createElement('div');
        addSubjectBtn.className = 'nav-item';
        addSubjectBtn.style.color = 'var(--gold-dim)';
        addSubjectBtn.style.fontSize = '13px';
        addSubjectBtn.textContent = '+ Nova Matéria';
        addSubjectBtn.onclick = () => adicionarMateria(indexPeriodo);
        contentDiv.appendChild(addSubjectBtn);

        groupDiv.appendChild(contentDiv);
        periodsList.appendChild(groupDiv);
    });
}

// --- ADIÇÃO E EDIÇÃO NA GRADE ---
async function adicionarPeriodo() {
    const nome = prompt("Nome do novo período:");
    if (!nome) return;
    meusEstudos.push({ periodo: nome, materias: [] });
    await set(ref(db, 'configuracoes/grade'), meusEstudos);
    renderizarMenu();
}

async function editarPeriodo(indexPeriodo) {
    const periodoAntigo = meusEstudos[indexPeriodo].periodo;
    const novoNome = prompt(`Renomear "${periodoAntigo}" para:`, periodoAntigo);
    if (!novoNome || novoNome.trim() === '' || novoNome === periodoAntigo) return;
    meusEstudos[indexPeriodo].periodo = novoNome.trim();
    await set(ref(db, 'configuracoes/grade'), meusEstudos);
    renderizarMenu();
}

async function excluirPeriodo(indexPeriodo) {
    const periodo = meusEstudos[indexPeriodo];
    if (!confirm(`Excluir "${periodo.periodo}" e tudo dentro dele?`)) return;
    if (periodo.materias) {
        for (let materia of periodo.materias) {
            await set(ref(db, `anotacoes/${materia}`), null);
            if (materiaAtual === materia) limparAreaPrincipal();
        }
    }
    meusEstudos.splice(indexPeriodo, 1);
    await set(ref(db, 'configuracoes/grade'), meusEstudos);
    renderizarMenu();
}

async function adicionarMateria(indexPeriodo) {
    const nome = prompt("Nome da matéria:");
    if (!nome) return;
    if (!meusEstudos[indexPeriodo].materias) meusEstudos[indexPeriodo].materias = [];
    meusEstudos[indexPeriodo].materias.push(nome);
    await set(ref(db, 'configuracoes/grade'), meusEstudos);
    renderizarMenu();
}

async function editarMateria(indexPeriodo, indexMateria) {
    const materiaAntiga = meusEstudos[indexPeriodo].materias[indexMateria];
    const novoNome = prompt(`Renomear "${materiaAntiga}" para:`, materiaAntiga);
    if (!novoNome || novoNome.trim() === '' || novoNome === materiaAntiga) return;

    meusEstudos[indexPeriodo].materias[indexMateria] = novoNome.trim();
    await set(ref(db, 'configuracoes/grade'), meusEstudos);

    try {
        const snapshot = await get(child(ref(db), `anotacoes/${materiaAntiga}`));
        if (snapshot.exists()) {
            await set(ref(db, `anotacoes/${novoNome}`), snapshot.val());
            await set(ref(db, `anotacoes/${materiaAntiga}`), null);
        }
    } catch (e) { console.error("Erro:", e); }

    if (materiaAtual === materiaAntiga) {
        materiaAtual = novoNome;
        subjectTitle.textContent = novoNome;
        breadcrumbSubject.textContent = novoNome;
    }
    renderizarMenu();
}

async function excluirMateria(indexPeriodo, indexMateria) {
    const materiaParaExcluir = meusEstudos[indexPeriodo].materias[indexMateria];
    if (!confirm(`Excluir a matéria "${materiaParaExcluir}" e todas as aulas?`)) return;
    meusEstudos[indexPeriodo].materias.splice(indexMateria, 1);
    await set(ref(db, 'configuracoes/grade'), meusEstudos);
    await set(ref(db, `anotacoes/${materiaParaExcluir}`), null);
    if (materiaAtual === materiaParaExcluir) limparAreaPrincipal();
    renderizarMenu();
}

function limparAreaPrincipal() {
    materiaAtual = null;
    subjectTitle.textContent = "Nenhuma matéria selecionada";
    subjectEyebrow.textContent = "Matéria";
    breadcrumbSubject.textContent = "Selecione uma matéria";
    lecturesListDiv.classList.add('hidden');
    editorToolbar.classList.add('hidden');
    notesArea.classList.add('hidden');
    saveBtn.classList.add('hidden');
    newLectureBtn.classList.add('hidden');
    lectureTitle.classList.add('hidden');
}


// --- LÓGICA DE AULAS ---
async function abrirMateria(materia, periodo, botaoAtivo) {
    materiaAtual = materia;
    aulaAtualId = null;
    
    document.querySelectorAll('.nav-item').forEach(btn => btn.classList.remove('active'));
    botaoAtivo.classList.add('active');

    subjectTitle.textContent = materia;
    subjectEyebrow.textContent = periodo;
    breadcrumbSubject.textContent = materia;
    
    lectureTitle.classList.add('hidden');
    notesArea.classList.add('hidden');
    editorToolbar.classList.add('hidden');
    saveBtn.classList.add('hidden');
    
    newLectureBtn.classList.remove('hidden');
    lecturesListDiv.classList.remove('hidden');
    lecturesItemsDiv.innerHTML = '<span class="text-muted">Carregando aulas...</span>';

    buscarAulasDaMateria();
}

async function buscarAulasDaMateria() {
    try {
        const snapshot = await get(child(ref(db), `anotacoes/${materiaAtual}`));
        lecturesItemsDiv.innerHTML = '';

        if (snapshot.exists()) {
            const aulas = snapshot.val();
            const aulasOrdenadas = Object.entries(aulas).sort((a, b) => {
                return new Date(a[1].ultimaAtualizacao) - new Date(b[1].ultimaAtualizacao);
            });

            for (const [id, dados] of aulasOrdenadas) {
                if(!dados.titulo) continue; 
                const badge = document.createElement('div');
                badge.className = 'badge';
                badge.textContent = dados.titulo;
                badge.onclick = () => carregarAula(id, dados, badge);
                lecturesItemsDiv.appendChild(badge);
            }
        } 
        if (lecturesItemsDiv.innerHTML === '') {
            lecturesItemsDiv.innerHTML = '<span class="text-muted">Nenhuma aula. Clique em + Nova Aula no topo.</span>';
        }
    } catch (error) {
        lecturesItemsDiv.innerHTML = '<span style="color: var(--danger);">Erro ao buscar.</span>';
    }
}

function carregarAula(id, dados, badgeAtivo) {
    aulaAtualId = id;
    
    document.querySelectorAll('.badge').forEach(b => b.classList.remove('active'));
    if(badgeAtivo) badgeAtivo.classList.add('active');

    lectureTitle.value = dados.titulo;
    notesArea.innerHTML = dados.conteudo;
    
    lectureTitle.classList.remove('hidden');
    notesArea.classList.remove('hidden');
    editorToolbar.classList.remove('hidden');
    saveBtn.classList.remove('hidden');
}

function iniciarNovaAula() {
    aulaAtualId = push(ref(db, `anotacoes/${materiaAtual}`)).key; 
    document.querySelectorAll('.badge').forEach(b => b.classList.remove('active'));
    
    const hoje = new Date();
    const dataFormatada = hoje.toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' });
    
    lectureTitle.value = `${dataFormatada} - `;
    notesArea.innerHTML = '';
    
    lectureTitle.classList.remove('hidden');
    notesArea.classList.remove('hidden');
    editorToolbar.classList.remove('hidden');
    saveBtn.classList.remove('hidden');
    lectureTitle.focus();
}

async function salvarAnotacoes() {
    if (!materiaAtual || !aulaAtualId) return;

    saveStatus.textContent = 'Sincronizando com a nuvem...';
    const tituloDaAula = lectureTitle.value || 'Aula sem título';
    const texto = notesArea.innerHTML; 
    const momentoSalvo = new Date();

    try {
        await set(ref(db, `anotacoes/${materiaAtual}/${aulaAtualId}`), {
            titulo: tituloDaAula,
            conteudo: texto,
            ultimaAtualizacao: momentoSalvo.toISOString()
        });
        
        const hora = momentoSalvo.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
        saveStatus.textContent = `✅ Salvo às ${hora}`;
        setTimeout(() => saveStatus.textContent = '', 5000);
        buscarAulasDaMateria(); 
    } catch (error) {
        saveStatus.textContent = 'Erro ao salvar.';
        saveStatus.style.color = 'var(--danger)';
    }
}

// --- LÓGICA DO EDITOR (FORMATAÇÃO) ---
window.formatarTexto = function(comando, valor = null) {
    notesArea.focus();

    if (comando === 'formatBlock') {
        const blocoAtual = document.queryCommandValue('formatBlock');
        if (blocoAtual && blocoAtual.toLowerCase() === valor.toLowerCase()) {
            document.execCommand('formatBlock', false, 'div');
            return;
        }
    } 
    else if (comando === 'backColor') {
        const corAtual = document.queryCommandValue('backColor');
        if (corAtual && corAtual !== 'rgba(0, 0, 0, 0)' && corAtual !== 'transparent' && corAtual !== 'inherit') {
            document.execCommand('backColor', false, 'transparent');
            return;
        }
    }

    document.execCommand(comando, false, valor);
};

// --- INSERIR IMAGENS REDIMENSIONÁVEIS ---
window.inserirImagem = function(event) {
    const arquivo = event.target.files[0];
    if (arquivo) {
        const leitor = new FileReader();
        leitor.onload = function(e) {
            const base64DaImagem = e.target.result;
            notesArea.focus();
            const imgHTML = `<div class="img-wrapper" contenteditable="false"><img src="${base64DaImagem}"></div><br>`;
            document.execCommand('insertHTML', false, imgHTML);
        };
        leitor.readAsDataURL(arquivo);
    }
    event.target.value = '';
};

// --- FERRAMENTA DE SELEÇÃO E ESTADO ATIVO (ESTILO PAINT) ---
let isSelectToolActive = false;
let isDrawingSelection = false;
let selectStartX, selectStartY;
let selectionBox = null;
let activeBox = null; // Armazena a caixa atualmente selecionada

const btnSelectTool = document.getElementById('btn-select-tool');

// Remove seleção de todas as caixas
function deselectAllBoxes() {
    document.querySelectorAll('.movable-box').forEach(box => {
        box.classList.remove('active-box');
    });
    activeBox = null;
}

window.toggleSelectionMode = function() {
    isSelectToolActive = !isSelectToolActive;
    btnSelectTool.classList.toggle('active-tool');
    
    if (isSelectToolActive) {
        notesArea.contentEditable = "false";
        notesArea.style.cursor = "crosshair";
        notesArea.classList.add('no-select'); 
        deselectAllBoxes();
    } else {
        notesArea.contentEditable = "true";
        notesArea.style.cursor = "text";
        notesArea.classList.remove('no-select'); 
        if(selectionBox) {
            selectionBox.remove();
            selectionBox = null;
        }
    }
};

notesArea.addEventListener('mousedown', (e) => {
    // Verifica se clicou em uma caixa móvel existente para ativá-la
    const clicouNaCaixa = e.target.closest('.movable-box');

    if (clicouNaCaixa) {
        deselectAllBoxes();
        clicouNaCaixa.classList.add('active-box');
        activeBox = clicouNaCaixa;
    } else {
        // Se clicou fora de qualquer caixa, desativa tudo
        deselectAllBoxes();
        
        // Se a ferramenta de desenho estiver ligada, começa a desenhar a nova seleção
        if (isSelectToolActive && e.target === notesArea) {
            isDrawingSelection = true;
            
            const rect = notesArea.getBoundingClientRect();
            selectStartX = e.clientX - rect.left + notesArea.scrollLeft;
            selectStartY = e.clientY - rect.top + notesArea.scrollTop;

            if(selectionBox) selectionBox.remove();
            
            selectionBox = document.createElement('div');
            selectionBox.className = 'marquee-box';
            selectionBox.style.left = selectStartX + 'px';
            selectionBox.style.top = selectStartY + 'px';
            selectionBox.style.width = '0px';
            selectionBox.style.height = '0px';
            
            notesArea.appendChild(selectionBox);
            e.preventDefault(); 
        }
    }
});

notesArea.addEventListener('mousemove', (e) => {
    if (isDrawingSelection && selectionBox) {
        const rect = notesArea.getBoundingClientRect();
        const currentX = e.clientX - rect.left + notesArea.scrollLeft;
        const currentY = e.clientY - rect.top + notesArea.scrollTop;

        const width = Math.abs(currentX - selectStartX);
        const height = Math.abs(currentY - selectStartY);
        const left = Math.min(currentX, selectStartX);
        const top = Math.min(currentY, selectStartY);

        selectionBox.style.width = width + 'px';
        selectionBox.style.height = height + 'px';
        selectionBox.style.left = left + 'px';
        selectionBox.style.top = top + 'px';
    }
});

notesArea.addEventListener('mouseup', () => {
    if (isDrawingSelection && selectionBox) {
        isDrawingSelection = false;
        const rectSel = selectionBox.getBoundingClientRect();
        
        const elementosCapturados = [];
        const filhos = Array.from(notesArea.children);
        
        filhos.forEach(el => {
            if (el === selectionBox) return;
            const r = el.getBoundingClientRect();
            if (r.left < rectSel.right && r.right > rectSel.left && r.top < rectSel.bottom && r.bottom > rectSel.top) {
                elementosCapturados.push(el);
            }
        });

        if (elementosCapturados.length > 0) {
            const movableBox = document.createElement('div');
            movableBox.className = 'movable-box active-box'; // Já nasce ativa
            movableBox.style.left = selectionBox.style.left;
            movableBox.style.top = selectionBox.style.top;
            
            const rotHandle = document.createElement('div');
            rotHandle.className = 'rotate-handle';
            rotHandle.innerHTML = '↻';
            movableBox.appendChild(rotHandle);

            elementosCapturados.forEach(el => {
                movableBox.appendChild(el);
            });

            notesArea.appendChild(movableBox);
            
            // Define a nova caixa como a ativa atual
            deselectAllBoxes();
            movableBox.classList.add('active-box');
            activeBox = movableBox;
        }

        selectionBox.remove();
        selectionBox = null;
        toggleSelectionMode(); 
    }
});

// Deletar a caixa selecionada usando teclado (Delete ou Backspace)
document.addEventListener('keydown', (e) => {
    if (activeBox && (e.key === 'Delete' || e.key === 'Backspace')) {
        // Evita apagar a caixa se o usuário estiver digitando texto dentro de um input/span
        if (e.target.tagName !== 'INPUT' && !e.target.isContentEditable) {
            e.preventDefault();
            activeBox.remove();
            activeBox = null;
            salvarAnotacoes();
        }
    }
});

// --- FÍSICA DE ARRASTO E ROTAÇÃO DAS CAIXAS ---
let isDraggingBox = false;
let isRotatingBox = false;
let currentMovable = null;
let boxStartX, boxStartY, initialBoxLeft, initialBoxTop;
let centerX, centerY, startAngle, initialRotation = 0;

notesArea.addEventListener('mousedown', (e) => {
    if (e.target.classList.contains('rotate-handle')) {
        isRotatingBox = true;
        currentMovable = e.target.closest('.movable-box');
        
        const rect = currentMovable.getBoundingClientRect();
        centerX = rect.left + rect.width / 2;
        centerY = rect.top + rect.height / 2;
        startAngle = Math.atan2(e.clientY - centerY, e.clientX - centerX);
        
        const st = window.getComputedStyle(currentMovable);
        const tr = st.getPropertyValue("-webkit-transform") || st.getPropertyValue("transform");
        initialRotation = 0;
        if(tr !== 'none') {
            const values = tr.split('(')[1].split(')')[0].split(',');
            const a = values[0];
            const b = values[1];
            initialRotation = Math.round(Math.atan2(b, a) * (180/Math.PI));
        }
        e.preventDefault();
    } 
    else if (e.target.closest('.movable-box') && !e.target.classList.contains('rotate-handle') && e.target.tagName !== 'INPUT') {
        isDraggingBox = true;
        currentMovable = e.target.closest('.movable-box');
        boxStartX = e.clientX;
        boxStartY = e.clientY;
        initialBoxLeft = parseFloat(currentMovable.style.left || 0);
        initialBoxTop = parseFloat(currentMovable.style.top || 0);
    }
});

document.addEventListener('mousemove', (e) => {
    if (isDraggingBox && currentMovable) {
        const dx = e.clientX - boxStartX;
        const dy = e.clientY - boxStartY;
        currentMovable.style.left = `${initialBoxLeft + dx}px`;
        currentMovable.style.top = `${initialBoxTop + dy}px`;
    } else if (isRotatingBox && currentMovable) {
        const angle = Math.atan2(e.clientY - centerY, e.clientX - centerX);
        let deg = (angle - startAngle) * (180 / Math.PI);
        currentMovable.style.transform = `rotate(${initialRotation + deg}deg)`;
    }
});

document.addEventListener('mouseup', () => {
    if((isDraggingBox || isRotatingBox) && materiaAtual && aulaAtualId) {
        salvarAnotacoes();
    }
    isDraggingBox = false;
    isRotatingBox = false;
    currentMovable = null;
});


// --- MENU E TEMPLATES DE FÓRMULAS ---
window.toggleFormulaMenu = function(event) {
    event.stopPropagation(); 
    document.getElementById('formula-menu').classList.toggle('hidden');
};

document.addEventListener('click', () => {
    const formulaMenu = document.getElementById('formula-menu');
    if (formulaMenu && !formulaMenu.classList.contains('hidden')) {
        formulaMenu.classList.add('hidden');
    }
});

const templatesMatematicos = {
    'fracao': `<span class="math-fraction" contenteditable="false"><span class="math-num" contenteditable="true" data-placeholder="x"></span><span class="math-den" contenteditable="true" data-placeholder="y"></span></span>&nbsp;`,
    'raiz': `<span class="math-block" contenteditable="false"><span class="math-symbol">√</span><span class="math-input" contenteditable="true" data-placeholder="x"></span></span>&nbsp;`,
    'integral': `<span class="math-block" contenteditable="false"><span class="math-symbol">∫</span><span class="math-input" contenteditable="true" data-placeholder="f(x) dx"></span></span>&nbsp;`,
    'somatorio': `<span class="math-block" contenteditable="false"><span class="math-symbol">∑</span><span class="math-input" contenteditable="true" data-placeholder="x_i"></span></span>&nbsp;`,
    'capm': `<span class="math-block" contenteditable="false">E(R) = <span class="math-input" contenteditable="true" data-placeholder="Rf"></span> + <span class="math-input" contenteditable="true" data-placeholder="β"></span> * [ <span class="math-input" contenteditable="true" data-placeholder="Rm"></span> - <span class="math-input" contenteditable="true" data-placeholder="Rf"></span> ]</span>&nbsp;`,
    'markowitz': `<span class="math-block" contenteditable="false">E(Rp) = <span class="math-symbol">∑</span> (<span class="math-input" contenteditable="true" data-placeholder="w_i"></span> * <span class="math-input" contenteditable="true" data-placeholder="E(R_i)"></span>)</span>&nbsp;`
};

window.inserirTemplateMath = function(tipo) {
    const htmlTemplate = templatesMatematicos[tipo];
    if (htmlTemplate) {
        notesArea.focus();
        document.execCommand('insertHTML', false, htmlTemplate);
        document.getElementById('formula-menu').classList.add('hidden');
    }
};

// --- EVENTOS FINAIS ---
document.getElementById('add-period-btn').addEventListener('click', adicionarPeriodo);
newLectureBtn.addEventListener('click', iniciarNovaAula);
saveBtn.addEventListener('click', salvarAnotacoes);
document.addEventListener('keydown', function(e) { if (e.ctrlKey && e.key === 's') { e.preventDefault(); salvarAnotacoes(); }});

carregarGrade();