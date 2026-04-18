// database.js - Persistência com localStorage (substitua o conteúdo original)

// Chaves usadas no localStorage
const STORAGE_AVALIACOES = 'protocolo_correa_avaliacoes';
const STORAGE_RESPOSTAS_PREFIX = 'protocolo_correa_respostas_'; // + idAvaliacao

// Abre o "banco" (simula inicialização para compatibilidade)
async function openDB() {
    console.log('localStorage pronto');
    return true;
}

// Obtém todas as avaliações
async function listarAvaliacoes() {
    const data = localStorage.getItem(STORAGE_AVALIACOES);
    if (!data) return [];
    try {
        const avaliacoes = JSON.parse(data);
        // Garantir que cada avaliação tenha um id numérico
        return avaliacoes.map(a => ({ ...a, id: Number(a.id) }));
    } catch (e) {
        console.error('Erro ao parsear avaliações', e);
        return [];
    }
}

// Salva uma nova avaliação ou atualiza existente
async function salvarAvaliacao(avaliacao) {
    let avaliacoes = await listarAvaliacoes();
    
    if (avaliacao.id) {
        // Atualizar existente
        const index = avaliacoes.findIndex(a => a.id === avaliacao.id);
        if (index !== -1) {
            avaliacoes[index] = { ...avaliacao, id: Number(avaliacao.id) };
        } else {
            avaliacoes.push({ ...avaliacao, id: Number(avaliacao.id) });
        }
    } else {
        // Criar nova: gerar id incremental
        const nextId = avaliacoes.length > 0 ? Math.max(...avaliacoes.map(a => a.id)) + 1 : 1;
        const nova = { ...avaliacao, id: nextId };
        avaliacoes.push(nova);
        localStorage.setItem(STORAGE_AVALIACOES, JSON.stringify(avaliacoes));
        return nextId;
    }
    
    localStorage.setItem(STORAGE_AVALIACOES, JSON.stringify(avaliacoes));
    return avaliacao.id;
}

// Deleta uma avaliação e suas respostas
async function deletarAvaliacao(id) {
    let avaliacoes = await listarAvaliacoes();
    const novas = avaliacoes.filter(a => a.id !== id);
    localStorage.setItem(STORAGE_AVALIACOES, JSON.stringify(novas));
    // Remove respostas associadas
    localStorage.removeItem(`${STORAGE_RESPOSTAS_PREFIX}${id}`);
}

// Salva a resposta de uma pergunta específica
async function salvarResposta(idAvaliacao, perguntaId, resposta) {
    const key = `${STORAGE_RESPOSTAS_PREFIX}${idAvaliacao}`;
    let respostas = {};
    const existing = localStorage.getItem(key);
    if (existing) {
        try {
            respostas = JSON.parse(existing);
        } catch (e) {}
    }
    
    // Normaliza a resposta para garantir os campos
    respostas[perguntaId] = {
        valor: resposta.valor || '',
        observacao: resposta.observacao || '',
        outroTexto: resposta.outroTexto || '',
        imagem: resposta.imagem || null,
        imagens: Array.isArray(resposta.imagens) ? resposta.imagens : [],
        timestamp: Date.now()
    };
    
    localStorage.setItem(key, JSON.stringify(respostas));
}

// Carrega todas as respostas de uma avaliação
async function carregarRespostas(idAvaliacao) {
    const key = `${STORAGE_RESPOSTAS_PREFIX}${idAvaliacao}`;
    const data = localStorage.getItem(key);
    if (!data) return {};
    
    try {
        const respostasObj = JSON.parse(data);
        // Retorna um array de objetos no formato esperado pelo app.js
        return Object.entries(respostasObj).map(([perguntaId, resposta]) => ({
            perguntaId: perguntaId,
            valor: resposta.valor,
            observacao: resposta.observacao,
            outroTexto: resposta.outroTexto,
            imagem: resposta.imagem,
            imagens: resposta.imagens
        }));
    } catch (e) {
        console.error('Erro ao carregar respostas', e);
        return {};
    }
}

// Função auxiliar para limpar todos os dados (útil para testes)
async function limparTodosDados() {
    const keys = Object.keys(localStorage);
    keys.forEach(key => {
        if (key.startsWith('protocolo_correa_')) {
            localStorage.removeItem(key);
        }
    });
}