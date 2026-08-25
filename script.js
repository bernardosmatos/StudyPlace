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
let meuRascunhoGlobal = ""; 

const periodsList = document.getElementById('periods-list');
const subjectTitle = document.getElementById('subject-title');
const subjectEyebrow = document.getElementById('subject-eyebrow');
const breadcrumbSubject = document.getElementById('breadcrumb-subject');
const lectureTitle = document.getElementById('lecture-title');
const notesArea = document.getElementById('notes-area');
const saveBtn = document.getElementById('save-btn');
const newLectureBtn = document.getElementById('new-lecture-btn');
const saveStatus = document.getElementById('save-status');
const lecturesItemsDiv = document.getElementById('lectures-items');


// --- FUNÇÃO DA ABA MODAL PREMIUM ---
function customPrompt(titleText, placeholderText = '', defaultValue = '') {
    return new Promise((resolve) => {
        const modal = document.getElementById('custom-modal');
        const title = document.getElementById('modal-title');
        const input = document.getElementById('modal-input');
        const confirmBtn = document.getElementById('modal-confirm');
        const cancelBtn = document.getElementById('modal-cancel');

        title.textContent = titleText;
        input.placeholder = placeholderText;
        input.value = defaultValue;
        modal.classList.remove('hidden');
        input.focus();

        const cleanup = () => {
            modal.classList.add('hidden');
            confirmBtn.onclick = null;
            cancelBtn.onclick = null;
            input.onkeydown = null;
        };

        confirmBtn.onclick = () => { resolve(input.value); cleanup(); };
        cancelBtn.onclick = () => { resolve(null); cleanup(); };
        input.onkeydown = (e) => {
            if (e.key === 'Enter') confirmBtn.click();
            if (e.key === 'Escape') cancelBtn.click();
        };
    });
}

// --- CARREGAR GRADE, RASCUNHO E MENU ---
async function carregarGrade() {
    try {
        const snapshot = await get(child(ref(db), 'configuracoes/grade'));
        if (snapshot.exists()) meusEstudos = snapshot.val();
        
        const snapshotRascunho = await get(child(ref(db), 'configuracoes/rascunho'));
        if(snapshotRascunho.exists()) meuRascunhoGlobal = snapshotRascunho.val();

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
        editPeriodBtn.onclick = (e) => { e.stopPropagation(); editarPeriodo(indexPeriodo); };

        const deletePeriodBtn = document.createElement('button');
        deletePeriodBtn.className = 'action-btn';
        deletePeriodBtn.innerHTML = '🗑️';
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
            editBtn.onclick = (e) => { e.stopPropagation(); editarMateria(indexPeriodo, indexMateria); };
            const deleteBtn = document.createElement('button');
            deleteBtn.className = 'action-btn';
            deleteBtn.innerHTML = '🗑️';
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
    const nome = await customPrompt("Nome do novo período:", "Ex: 5º Período");
    if (!nome) return;
    meusEstudos.push({ periodo: nome, materias: [] });
    await set(ref(db, 'configuracoes/grade'), meusEstudos);
    renderizarMenu();
}
async function editarPeriodo(indexPeriodo) {
    const periodoAntigo = meusEstudos[indexPeriodo].periodo;
    const novoNome = await customPrompt("Renomear Período:", "", periodoAntigo);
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
    const nome = await customPrompt("Nome da nova matéria:", "Ex: Macroeconomia");
    if (!nome) return;
    if (!meusEstudos[indexPeriodo].materias) meusEstudos[indexPeriodo].materias = [];
    meusEstudos[indexPeriodo].materias.push(nome);
    await set(ref(db, 'configuracoes/grade'), meusEstudos);
    renderizarMenu();
}
async function editarMateria(indexPeriodo, indexMateria) {
    const materiaAntiga = meusEstudos[indexPeriodo].materias[indexMateria];
    const novoNome = await customPrompt("Renomear Matéria:", "", materiaAntiga);
    if (!novoNome || novoNome.trim() === '' || novoNome === materiaAntiga) return;
    meusEstudos[indexPeriodo].materias[indexMateria] = novoNome.trim();
    await set(ref(db, 'configuracoes/grade'), meusEstudos);
    try {
        const snapshot = await get(child(ref(db), `anotacoes/${materiaAntiga}`));
        if (snapshot.exists()) {
            await set(ref(db, `anotacoes/${novoNome}`), snapshot.val());
            await set(ref(db, `anotacoes/${materiaAntiga}`), null);
        }
    } catch (e) {}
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
    document.getElementById('lectures-list').classList.add('hidden');
    document.getElementById('editor-toolbar').classList.add('hidden');
    notesArea.classList.add('hidden');
    saveBtn.classList.add('hidden');
    newLectureBtn.classList.add('hidden');
    lectureTitle.classList.add('hidden');
}


// --- LÓGICA DE AULAS (Aulas Anteriores Organizadas por Data) ---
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
    document.getElementById('editor-toolbar').classList.add('hidden');
    saveBtn.classList.add('hidden');
    newLectureBtn.classList.remove('hidden');
    document.getElementById('lectures-list').classList.remove('hidden');
    lecturesItemsDiv.innerHTML = '<span class="text-muted">Carregando aulas...</span>';
    buscarAulasDaMateria();
}

async function buscarAulasDaMateria() {
    try {
        const snapshot = await get(child(ref(db), `anotacoes/${materiaAtual}`));
        lecturesItemsDiv.innerHTML = '';
        if (snapshot.exists()) {
            const aulasOrdenadas = Object.entries(snapshot.val()).sort((a, b) => new Date(b[1].ultimaAtualizacao) - new Date(a[1].ultimaAtualizacao));
            
            for (const [id, dados] of aulasOrdenadas) {
                if(!dados.titulo) continue; 
                
                const dateObj = new Date(dados.ultimaAtualizacao);
                const dataStr = dateObj.toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit', year: 'numeric' });
                const horaStr = dateObj.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });

                const card = document.createElement('div');
                card.className = 'lecture-card';
                
                const timeDiv = document.createElement('div');
                timeDiv.className = 'lecture-time';
                // ADICIONADO: Botão de Lixeira diretamente no card da aula
                timeDiv.innerHTML = `<span>📅 ${dataStr} &nbsp; ⏰ ${horaStr}</span>`;
                
                const deleteBtn = document.createElement('button');
                deleteBtn.className = 'delete-lecture-btn';
                deleteBtn.innerHTML = '🗑️';
                deleteBtn.title = 'Excluir Aula';
                deleteBtn.onclick = (e) => {
                    e.stopPropagation(); // Evita que a aula abra ao tentar excluir
                    excluirAula(id, dados.titulo);
                };
                timeDiv.appendChild(deleteBtn);
                
                const titleDiv = document.createElement('div');
                titleDiv.className = 'lecture-name';
                titleDiv.textContent = dados.titulo;

                card.appendChild(timeDiv);
                card.appendChild(titleDiv);
                
                card.onclick = () => carregarAula(id, dados, card);
                lecturesItemsDiv.appendChild(card);
            }
        } 
        if (lecturesItemsDiv.innerHTML === '') lecturesItemsDiv.innerHTML = '<span class="text-muted">Nenhuma aula.</span>';
    } catch (error) {}
}

// ADICIONADO: Função para deletar definitivamente a aula
async function excluirAula(idAula, tituloAula) {
    if (!confirm(`Tem certeza que deseja excluir permanentemente a aula "${tituloAula}"?`)) return;
    
    try {
        await set(ref(db, `anotacoes/${materiaAtual}/${idAula}`), null);
        
        // Se a aula excluída é a que está aberta no editor, a gente limpa a tela
        if (aulaAtualId === idAula) {
            lectureTitle.value = '';
            notesArea.innerHTML = '';
            lectureTitle.classList.add('hidden');
            notesArea.classList.add('hidden');
            document.getElementById('editor-toolbar').classList.add('hidden');
            saveBtn.classList.add('hidden');
            aulaAtualId = null;
        }
        
        buscarAulasDaMateria();
    } catch (error) {
        console.error("Erro ao excluir aula", error);
    }
}

function carregarAula(id, dados, badgeAtivo) {
    aulaAtualId = id;
    document.querySelectorAll('.lecture-card').forEach(b => b.classList.remove('active'));
    if(badgeAtivo) badgeAtivo.classList.add('active');
    lectureTitle.value = dados.titulo;
    notesArea.innerHTML = dados.conteudo;
    lectureTitle.classList.remove('hidden');
    notesArea.classList.remove('hidden');
    document.getElementById('editor-toolbar').classList.remove('hidden');
    saveBtn.classList.remove('hidden');
}

function iniciarNovaAula() {
    aulaAtualId = push(ref(db, `anotacoes/${materiaAtual}`)).key; 
    document.querySelectorAll('.lecture-card').forEach(b => b.classList.remove('active'));
    const hoje = new Date();
    lectureTitle.value = `${hoje.toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' })} - `;
    notesArea.innerHTML = '';
    lectureTitle.classList.remove('hidden');
    notesArea.classList.remove('hidden');
    document.getElementById('editor-toolbar').classList.remove('hidden');
    saveBtn.classList.remove('hidden');
    lectureTitle.focus();
}


// --- AUTO-SAVE & SALVAR MANUAIS ---
let autoSaveTimeout = null;

function triggerAutoSave() {
    if (!materiaAtual || !aulaAtualId) return;
    saveStatus.textContent = 'Salvando automático...';
    saveStatus.style.color = 'var(--text-muted)';
    clearTimeout(autoSaveTimeout);
    
    autoSaveTimeout = setTimeout(() => {
        salvarAnotacoes(true);
    }, 2000); 
}

notesArea.addEventListener('input', triggerAutoSave);
lectureTitle.addEventListener('input', triggerAutoSave);

async function salvarAnotacoes(silencioso = false) {
    if (!materiaAtual || !aulaAtualId) return;
    
    if (!silencioso) {
        saveStatus.textContent = 'Sincronizando com a nuvem...';
        saveStatus.style.color = 'var(--success)';
    }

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
        
        saveStatus.textContent = silencioso ? `✅ Salvo auto às ${hora}` : `✅ Salvo às ${hora}`;
        saveStatus.style.color = 'var(--success)';
        
        if (!silencioso) {
            setTimeout(() => saveStatus.textContent = '', 5000);
        }
        buscarAulasDaMateria(); 
    } catch (error) {
        saveStatus.textContent = 'Erro ao salvar.';
        saveStatus.style.color = 'var(--danger)';
    }
}


// ==========================================
// NOVA LÓGICA DE COLAR (INTELIGÊNCIA PARA PDF)
// ==========================================
function handlePaste(e) {
    e.preventDefault();
    let clipboardData = e.originalEvent ? e.originalEvent.clipboardData : e.clipboardData;
    let htmlData = clipboardData.getData('text/html');
    let textData = clipboardData.getData('text/plain');

    const colarTextoPuro = (texto) => {
        let linhas = texto.split(/\r\n|\n|\r/);
        let blocos = [];
        
        for (let linha of linhas) {
            if (linha.trim() === '') {
                blocos.push({ tipo: 'br' });
                continue;
            }
            
            let espacos = linha.match(/^\s+/);
            let recuo = espacos ? espacos[0].replace(/\t/g, '    ').length * 20 : 0; 
            
            let isTopico = /^\s*([a-zA-Z0-9]{1,4}[.)]|-|>|•)\s/.test(linha);
            
            if (blocos.length > 0 && blocos[blocos.length - 1].tipo === 'texto') {
                if (!isTopico && recuo === 0) {
                    blocos[blocos.length - 1].texto += ' ' + linha.trim();
                    continue;
                }
            }
            
            blocos.push({ tipo: 'texto', recuo: recuo, texto: linha.trim() });
        }
        
        let htmlFormatado = blocos.map(b => {
            if (b.tipo === 'br') return '<br>';
            if (b.recuo > 0) return `<div style="margin-left: ${b.recuo}px">${b.texto}</div>`;
            return `<div>${b.texto}</div>`;
        }).join('');
        
        document.execCommand('insertHTML', false, htmlFormatado);
    };

    if (htmlData) {
        let tempDiv = document.createElement('div');
        tempDiv.innerHTML = htmlData;

        let temEstruturaReal = tempDiv.querySelector('p, br, li, h1, h2, h3, table');
        
        if (!temEstruturaReal && textData) {
            colarTextoPuro(textData);
            return;
        }

        let elements = tempDiv.getElementsByTagName('*');
        for (let i = 0; i < elements.length; i++) {
            elements[i].removeAttribute('style'); 
            elements[i].removeAttribute('class');
            elements[i].removeAttribute('id');
            elements[i].removeAttribute('bgcolor');
            elements[i].removeAttribute('color');
        }

        document.execCommand('insertHTML', false, tempDiv.innerHTML);
    } else if (textData) {
        colarTextoPuro(textData);
    }
}

notesArea.addEventListener('paste', handlePaste);
document.getElementById('draft-textarea').addEventListener('paste', handlePaste);


// ==========================================
// LÓGICA DA TECLA TAB (RECUO/INDENTAÇÃO)
// ==========================================
function handleTab(e) {
    if (e.key === 'Tab') {
        e.preventDefault(); 
        if (e.shiftKey) {
            document.execCommand('outdent', false, null);
        } else {
            document.execCommand('indent', false, null);
        }
    }
}

notesArea.addEventListener('keydown', handleTab);
document.getElementById('draft-textarea').addEventListener('keydown', handleTab);


// ==========================================
// SUPER TOOLBAR E RASCUNHO (TEMPLATE)
// ==========================================

const btnDraft = document.getElementById('btn-draft');

btnDraft.addEventListener('contextmenu', (e) => {
    e.preventDefault(); 
    document.getElementById('draft-textarea').innerHTML = meuRascunhoGlobal;
    document.getElementById('draft-modal').classList.remove('hidden');
});

document.getElementById('draft-cancel').addEventListener('click', () => {
    document.getElementById('draft-modal').classList.add('hidden');
});

document.getElementById('draft-confirm').addEventListener('click', async () => {
    meuRascunhoGlobal = document.getElementById('draft-textarea').innerHTML;
    await set(ref(db, 'configuracoes/rascunho'), meuRascunhoGlobal);
    document.getElementById('draft-modal').classList.add('hidden');
});

btnDraft.addEventListener('click', () => {
    if (!meuRascunhoGlobal || meuRascunhoGlobal.trim() === '') {
        alert("O seu Rascunho está vazio. Clique com o BOTAO DIREITO neste ícone para configurá-lo primeiro.");
        return;
    }
    notesArea.focus();
    document.execCommand('insertHTML', false, meuRascunhoGlobal);
});

// Formatação Básica
window.formatarTexto = function(comando, valor = null) {
    notesArea.focus();
    if (comando === 'formatBlock') {
        const blocoAtual = document.queryCommandValue('formatBlock');
        if (blocoAtual && blocoAtual.toLowerCase() === valor.toLowerCase()) {
            document.execCommand('formatBlock', false, 'div');
            return;
        }
    } else if (comando === 'backColor') {
        const corAtual = document.queryCommandValue('backColor');
        if (corAtual && corAtual !== 'rgba(0, 0, 0, 0)' && corAtual !== 'transparent') {
            document.execCommand('backColor', false, 'transparent');
            return;
        }
    }
    document.execCommand(comando, false, valor);
};

window.toggleRuledLines = function() {
    notesArea.classList.toggle('ruled-lines');
    document.getElementById('btn-lines').classList.toggle('active-tool');
};

window.inserirLink = async function() {
    const url = await customPrompt("Digite a URL do Link:", "https://...");
    if(url) {
        notesArea.focus();
        document.execCommand('createLink', false, url);
    }
};

window.inserirChecklist = function() {
    notesArea.focus();
    const html = `<input type="checkbox" style="width: 16px; height: 16px; cursor: pointer; accent-color: var(--gold); margin-right: 6px; vertical-align: middle;">&nbsp;`;
    document.execCommand('insertHTML', false, html);
};

window.inserirImagem = function(event) {
    const arquivo = event.target.files[0];
    if (arquivo) {
        const leitor = new FileReader();
        leitor.onload = function(e) {
            notesArea.focus();
            const imgHTML = `<div class="img-wrapper" contenteditable="false"><img src="${e.target.result}"></div><br>`;
            document.execCommand('insertHTML', false, imgHTML);
        };
        leitor.readAsDataURL(arquivo);
    }
    event.target.value = '';
};

// Dropdowns (Formas Geométricas e Fórmulas)
function closeAllDropdowns() {
    document.querySelectorAll('.dropdown-menu').forEach(menu => menu.classList.add('hidden'));
}
document.addEventListener('click', closeAllDropdowns);

window.toggleFormulaMenu = function(event) {
    event.stopPropagation();
    closeAllDropdowns();
    document.getElementById('formula-menu').classList.remove('hidden');
};

window.toggleShapesMenu = function(event) {
    event.stopPropagation();
    closeAllDropdowns();
    document.getElementById('shapes-menu').classList.remove('hidden');
};

const templatesMatematicos = {
    'fracao': `<span class="math-fraction" contenteditable="false"><span class="math-num" contenteditable="true" data-placeholder="x"></span><span class="math-den" contenteditable="true" data-placeholder="y"></span></span>&nbsp;`,
    'raiz': `<span class="math-block" contenteditable="false"><span class="math-symbol">√</span><span class="math-input" contenteditable="true" data-placeholder="x"></span></span>&nbsp;`,
    'integral': `<span class="math-block" contenteditable="false"><span class="math-symbol">∫</span><span class="math-input" contenteditable="true" data-placeholder="f(x) dx"></span></span>&nbsp;`,
    'somatorio': `<span class="math-block" contenteditable="false"><span class="math-symbol">∑</span><span class="math-input" contenteditable="true" data-placeholder="x_i"></span></span>&nbsp;`,
    'capm': `<span class="math-block" contenteditable="false">E(R) = <span class="math-input" contenteditable="true" data-placeholder="Rf"></span> + <span class="math-input" contenteditable="true" data-placeholder="β"></span> * [ <span class="math-input" contenteditable="true" data-placeholder="Rm"></span> - <span class="math-input" contenteditable="true" data-placeholder="Rf"></span> ]</span>&nbsp;`,
    'markowitz': `<span class="math-block" contenteditable="false">E(Rp) = <span class="math-symbol">∑</span> (<span class="math-input" contenteditable="true" data-placeholder="w_i"></span> * <span class="math-input" contenteditable="true" data-placeholder="E(R_i)"></span>)</span>&nbsp;`
};

window.inserirTemplateMath = function(tipo) {
    if (templatesMatematicos[tipo]) {
        notesArea.focus();
        document.execCommand('insertHTML', false, templatesMatematicos[tipo]);
        closeAllDropdowns();
    }
};

window.inserirForma = function(tipo) {
    let svg = '';
    let startHeight = '100px';
    if(tipo === 'quadrado') svg = `<rect width="100%" height="100%" fill="var(--gold-dim)"/>`;
    if(tipo === 'circulo') svg = `<circle cx="50%" cy="50%" r="50%" fill="var(--gold-dim)"/>`;
    if(tipo === 'triangulo') svg = `<polygon points="50,0 100,100 0,100" fill="var(--gold-dim)"/>`;
    if(tipo === 'linha') { svg = `<line x1="0" y1="50%" x2="100%" y2="50%" stroke="var(--text-primary)" stroke-width="4"/>`; startHeight = '20px'; }

    const html = `&nbsp;<span class="shape-wrapper" contenteditable="false" style="width:100px; height:${startHeight};"><svg width="100%" height="100%" preserveAspectRatio="none">${svg}</svg></span>&nbsp;`;
    notesArea.focus();
    document.execCommand('insertHTML', false, html);
    closeAllDropdowns();
};

// ==========================================
// FERRAMENTA DE SELEÇÃO (ESTILO PAINT)
// ==========================================
let isSelectToolActive = false, isDrawingSelection = false, isDraggingSelection = false, isRotatingBox = false;
let selectStartX, selectStartY, marqueeBox = null, activeSelectionBox = null; 
let dragStartX, dragStartY, initialBoxLeft, initialBoxTop, centerX, centerY, startAngle, initialRotation = 0;

function commitPaintSelection() {
    if (activeSelectionBox) {
        activeSelectionBox.classList.remove('active-paint-selection');
        activeSelectionBox = null;
        salvarAnotacoes(true);
    }
}

window.toggleSelectionMode = function() {
    isSelectToolActive = !isSelectToolActive;
    document.getElementById('btn-select-tool').classList.toggle('active-tool');
    
    if (isSelectToolActive) {
        notesArea.contentEditable = "false";
        notesArea.style.cursor = "crosshair";
        notesArea.classList.add('no-select'); 
    } else {
        notesArea.contentEditable = "true";
        notesArea.style.cursor = "text";
        notesArea.classList.remove('no-select'); 
        commitPaintSelection();
        if (marqueeBox) { marqueeBox.remove(); marqueeBox = null; }
    }
};

function intersect(r1, r2) {
    return !(r2.left > r1.right || r2.right < r1.left || r2.top > r1.bottom || r2.bottom < r1.top);
}

function extractIntersecting(container, rectSel) {
    let captured = [];
    Array.from(container.childNodes).forEach(node => {
        if (node === marqueeBox) return;

        if (node.nodeType === Node.ELEMENT_NODE && node.classList.contains('paint-selection-group')) {
            const rect = node.getBoundingClientRect();
            if (intersect(rect, rectSel)) {
                node.style.position = 'absolute';
                node.style.left = (rect.left - rectSel.left) + 'px';
                node.style.top = (rect.top - rectSel.top) + 'px';
                node.classList.remove('paint-selection-group', 'active-paint-selection');
                const handle = node.querySelector('.rotate-handle');
                if (handle) handle.remove();
                captured.push(node);
            }
            return;
        }

        if (node.nodeType === Node.TEXT_NODE) {
            if (node.nodeValue.trim() !== '') {
                const range = document.createRange();
                range.selectNode(node);
                const rect = range.getBoundingClientRect();
                if (rect.width > 0 && rect.height > 0 && intersect(rect, rectSel)) captured.push(node);
            }
        } else if (node.nodeType === Node.ELEMENT_NODE) {
            if (node.tagName === 'BR') return;
            const style = window.getComputedStyle(node);
            if (style.display === 'block' || style.display === 'flex') {
                const childrenCaptured = extractIntersecting(node, rectSel);
                if (childrenCaptured.length > 0) {
                    const wrapper = document.createElement('div');
                    childrenCaptured.forEach(c => wrapper.appendChild(c));
                    captured.push(wrapper);
                    if (node.textContent.trim() === '' && node.querySelectorAll('img, svg, span, div, input').length === 0) node.remove();
                }
            } else {
                const rect = node.getBoundingClientRect();
                if (rect.width > 0 && rect.height > 0 && intersect(rect, rectSel)) captured.push(node);
            }
        }
    });
    return captured;
}

notesArea.addEventListener('mousedown', (e) => {
    if (!isSelectToolActive) return;

    if (e.target.classList.contains('rotate-handle')) {
        isRotatingBox = true;
        const rect = activeSelectionBox.getBoundingClientRect();
        centerX = rect.left + rect.width / 2;
        centerY = rect.top + rect.height / 2;
        startAngle = Math.atan2(e.clientY - centerY, e.clientX - centerX);
        const st = window.getComputedStyle(activeSelectionBox);
        const tr = st.getPropertyValue("-webkit-transform") || st.getPropertyValue("transform");
        initialRotation = 0;
        if(tr !== 'none') {
            const values = tr.split('(')[1].split(')')[0].split(',');
            initialRotation = Math.round(Math.atan2(values[1], values[0]) * (180/Math.PI));
        }
        e.preventDefault();
        return;
    }

    const clickedGroup = e.target.closest('.paint-selection-group');
    if (clickedGroup) {
        if (activeSelectionBox && activeSelectionBox !== clickedGroup) commitPaintSelection();
        activeSelectionBox = clickedGroup;
        activeSelectionBox.classList.add('active-paint-selection');
        isDraggingSelection = true;
        dragStartX = e.clientX;
        dragStartY = e.clientY;
        initialBoxLeft = parseFloat(activeSelectionBox.style.left || 0);
        initialBoxTop = parseFloat(activeSelectionBox.style.top || 0);
        e.preventDefault();
        return;
    }

    if (activeSelectionBox && !activeSelectionBox.contains(e.target)) commitPaintSelection();

    isDrawingSelection = true;
    const rect = notesArea.getBoundingClientRect();
    selectStartX = e.clientX - rect.left + notesArea.scrollLeft;
    selectStartY = e.clientY - rect.top + notesArea.scrollTop;

    if (marqueeBox) marqueeBox.remove();
    marqueeBox = document.createElement('div');
    marqueeBox.className = 'marquee-box';
    marqueeBox.style.left = selectStartX + 'px';
    marqueeBox.style.top = selectStartY + 'px';
    marqueeBox.style.width = '0px';
    marqueeBox.style.height = '0px';
    notesArea.appendChild(marqueeBox);
    e.preventDefault();
});

notesArea.addEventListener('mousemove', (e) => {
    if (isDrawingSelection && marqueeBox) {
        const rect = notesArea.getBoundingClientRect();
        const currentX = e.clientX - rect.left + notesArea.scrollLeft;
        const currentY = e.clientY - rect.top + notesArea.scrollTop;
        marqueeBox.style.width = Math.abs(currentX - selectStartX) + 'px';
        marqueeBox.style.height = Math.abs(currentY - selectStartY) + 'px';
        marqueeBox.style.left = Math.min(currentX, selectStartX) + 'px';
        marqueeBox.style.top = Math.min(currentY, selectStartY) + 'px';
    } else if (isDraggingSelection && activeSelectionBox) {
        activeSelectionBox.style.left = `${initialBoxLeft + (e.clientX - dragStartX)}px`;
        activeSelectionBox.style.top = `${initialBoxTop + (e.clientY - dragStartY)}px`;
    } else if (isRotatingBox && activeSelectionBox) {
        const angle = Math.atan2(e.clientY - centerY, e.clientX - centerX);
        activeSelectionBox.style.transform = `rotate(${initialRotation + (angle - startAngle) * (180 / Math.PI)}deg)`;
    }
});

notesArea.addEventListener('mouseup', () => {
    if (isDrawingSelection && marqueeBox) {
        isDrawingSelection = false;
        const rectSel = marqueeBox.getBoundingClientRect();
        const elementosCapturados = extractIntersecting(notesArea, rectSel);

        if (elementosCapturados.length > 0) {
            const paintGroup = document.createElement('div');
            paintGroup.className = 'paint-selection-group active-paint-selection'; 
            paintGroup.style.left = marqueeBox.style.left;
            paintGroup.style.top = marqueeBox.style.top;
            paintGroup.style.width = marqueeBox.style.width;
            paintGroup.style.height = marqueeBox.style.height;
            
            const rotHandle = document.createElement('div');
            rotHandle.className = 'rotate-handle';
            rotHandle.innerHTML = '↻';
            paintGroup.appendChild(rotHandle);

            elementosCapturados.forEach(node => paintGroup.appendChild(node));
            notesArea.appendChild(paintGroup);
            activeSelectionBox = paintGroup;
        }
        marqueeBox.remove();
        marqueeBox = null;
    }
    
    if (isDraggingSelection || isRotatingBox) {
        isDraggingSelection = false;
        isRotatingBox = false;
        salvarAnotacoes(true); 
    }
});

document.addEventListener('keydown', (e) => {
    if (activeSelectionBox && (e.key === 'Delete' || e.key === 'Backspace')) {
        e.preventDefault();
        activeSelectionBox.remove();
        activeSelectionBox = null;
        salvarAnotacoes(true); 
    }
});

document.getElementById('toggle-sidebar-btn').addEventListener('click', () => {
    document.querySelector('.sidebar').classList.toggle('collapsed');
    document.querySelector('.main').classList.toggle('expanded');
});

document.getElementById('add-period-btn').addEventListener('click', adicionarPeriodo);
newLectureBtn.addEventListener('click', iniciarNovaAula);
saveBtn.addEventListener('click', salvarAnotacoes);
document.addEventListener('keydown', function(e) { if (e.ctrlKey && e.key === 's') { e.preventDefault(); salvarAnotacoes(); }});

carregarGrade();