// Estrutura das suas matérias
const meusEstudos = [
    {
        periodo: "3º Período",
        materias: ["Microeconomia", "Macroeconomia", "Estatística Econômica"]
    },
    {
        periodo: "4º Período",
        materias: ["Econometria", "História Econômica", "Contabilidade Social"]
    }
];

let materiaAtual = null;

// Elementos da interface
const periodsList = document.getElementById('periods-list');
const subjectTitle = document.getElementById('subject-title');
const notesArea = document.getElementById('notes-area');
const saveBtn = document.getElementById('save-btn');
const saveStatus = document.getElementById('save-status');

// Função para renderizar a barra lateral
function carregarMenu() {
    meusEstudos.forEach(grupo => {
        const groupDiv = document.createElement('div');
        groupDiv.className = 'period-group';

        const title = document.createElement('div');
        title.className = 'period-title';
        title.textContent = grupo.periodo;
        groupDiv.appendChild(title);

        grupo.materias.forEach(materia => {
            const btn = document.createElement('button');
            btn.className = 'subject-btn';
            btn.textContent = materia;
            btn.onclick = () => abrirMateria(materia, btn);
            groupDiv.appendChild(btn);
        });

        periodsList.appendChild(groupDiv);
    });
}

// Função para abrir uma matéria e carregar anotações salvas
function abrirMateria(materia, botaoAtivo) {
    materiaAtual = materia;
    
    // Atualiza visual do botão ativo
    document.querySelectorAll('.subject-btn').forEach(btn => btn.classList.remove('active'));
    botaoAtivo.classList.add('active');

    // Mostra a área de edição
    subjectTitle.textContent = materia;
    notesArea.classList.remove('hidden');
    saveBtn.classList.remove('hidden');
    saveStatus.textContent = '';

    // Busca anotações salvas no localStorage
    const anotacoesSalvas = localStorage.getItem(`anotacoes_${materia}`);
    if (anotacoesSalvas) {
        notesArea.value = anotacoesSalvas;
    } else {
        notesArea.value = '';
    }
}

// Função para salvar as anotações
function salvarAnotacoes() {
    if (!materiaAtual) return;

    const conteudo = notesArea.value;
    localStorage.setItem(`anotacoes_${materiaAtual}`, conteudo);
    
    // Feedback visual
    saveStatus.textContent = 'Anotações salvas com sucesso!';
    setTimeout(() => {
        saveStatus.textContent = '';
    }, 3000);
}

// Event Listeners
saveBtn.addEventListener('click', salvarAnotacoes);

// Opcional: Salvar com Ctrl+S
document.addEventListener('keydown', function(e) {
    if (e.ctrlKey && e.key === 's') {
        e.preventDefault();
        salvarAnotacoes();
    }
});

// Inicializa a página
carregarMenu();