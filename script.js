// 1. Importar as ferramentas do Firebase (Realtime Database)
import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.0/firebase-app.js";
import { getDatabase, ref, set, get, child } from "https://www.gstatic.com/firebasejs/10.12.0/firebase-database.js";

// 2. Configuração real do seu projeto StudyPlace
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

// 3. Inicializar o Firebase e o Banco de Dados
const app = initializeApp(firebaseConfig);
const db = getDatabase(app);

// --- Estrutura das suas matérias ---
const meusEstudos = [
    {
        periodo: "Ciências Econômicas",
        materias: ["Microeconomia", "Macroeconomia", "Econometria"]
    },
    {
        periodo: "Mercado Financeiro",
        materias: ["Teoria de Markowitz e Fronteira Eficiente", "Análise Fundamentalista", "Portfolio Management"]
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

// 4. Função para abrir a matéria e buscar do banco de dados na nuvem
async function abrirMateria(materia, botaoAtivo) {
    materiaAtual = materia;
    
    // Atualiza visual do botão ativo
    document.querySelectorAll('.subject-btn').forEach(btn => btn.classList.remove('active'));
    botaoAtivo.classList.add('active');

    // Mostra a área de edição
    subjectTitle.textContent = materia;
    notesArea.classList.remove('hidden');
    saveBtn.classList.remove('hidden');
    
    saveStatus.textContent = 'Carregando anotações...';
    saveStatus.style.color = '#38bdf8'; // Azul enquanto carrega
    notesArea.value = ''; // Limpa a tela enquanto carrega

    try {
        const dbRef = ref(db);
        // Busca os dados no caminho anotacoes/NomeDaMateria
        const snapshot = await get(child(dbRef, `anotacoes/${materiaAtual}`));

        if (snapshot.exists()) {
            notesArea.value = snapshot.val().conteudo;
        }
        saveStatus.textContent = '';
    } catch (error) {
        console.error("Erro ao buscar:", error);
        saveStatus.textContent = 'Erro ao carregar dados.';
        saveStatus.style.color = '#ef4444'; // Vermelho de erro
    }
}

// 5. Função para salvar no banco de dados na nuvem
async function salvarAnotacoes() {
    if (!materiaAtual) return;

    saveStatus.textContent = 'Salvando na nuvem...';
    saveStatus.style.color = '#38bdf8';

    const texto = notesArea.value;

    try {
        // Salva os dados no caminho anotacoes/NomeDaMateria
        await set(ref(db, `anotacoes/${materiaAtual}`), {
            conteudo: texto,
            ultimaAtualizacao: new Date().toISOString()
        });
        
        saveStatus.textContent = 'Sincronizado na nuvem com sucesso!';
        saveStatus.style.color = '#10b981'; // Verde de sucesso
        setTimeout(() => saveStatus.textContent = '', 3000);
    } catch (error) {
        console.error("Erro ao salvar:", error);
        saveStatus.textContent = 'Erro ao salvar. Verifique o console.';
        saveStatus.style.color = '#ef4444';
    }
}

// Event Listeners
saveBtn.addEventListener('click', salvarAnotacoes);

// Salvar usando o atalho Ctrl+S no teclado
document.addEventListener('keydown', function(e) {
    if (e.ctrlKey && e.key === 's') {
        e.preventDefault();
        salvarAnotacoes();
    }
});

// Inicializa a página
carregarMenu();