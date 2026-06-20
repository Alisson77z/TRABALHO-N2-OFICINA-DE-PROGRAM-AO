/* =========================================================
   JOGO DA MEMÓRIA - LÓGICA PRINCIPAL EM JAVASCRIPT
   =========================================================
   Este arquivo contém toda a lógica do jogo:
   - Criação e embaralhamento das cartas
   - Controle de cliques
   - Verificação de pares
   - Contadores de tentativas, pares e tempo
   - Verificação de vitória
========================================================= */


/* ---------------------------------------------------------
   1. VARIÁVEIS E DADOS PRINCIPAIS DO JOGO
--------------------------------------------------------- */

// Array com os emojis que serão usados (8 emojis = 8 pares)
const emojisBase = ["🐶", "🐱", "🐭", "🐹", "🐰", "🦊", "🐻", "🐼"];

// Array que vai guardar as 16 cartas (8 emojis duplicados)
let cartas = [];

// Guarda as cartas que estão viradas no momento (no máximo 2)
let cartasViradas = [];

// Impede cliques enquanto o jogo está verificando um par
let podeClicar = true;

// Contadores do jogo
let tentativas = 0;
let paresEncontrados = 0;

// Variáveis do temporizador
let tempoEmSegundos = 0;
let intervaloTempo = null;


/* ---------------------------------------------------------
   2. ELEMENTOS DO HTML (capturados pelo JavaScript)
--------------------------------------------------------- */

const tabuleiro = document.getElementById("tabuleiro");
const elementoTentativas = document.getElementById("tentativas");
const elementoPares = document.getElementById("pares");
const elementoTempo = document.getElementById("tempo");
const botaoReiniciar = document.getElementById("btnReiniciar");
const mensagemVitoria = document.getElementById("mensagemVitoria");
const resumoVitoria = document.getElementById("resumoVitoria");


/* ---------------------------------------------------------
   3. FUNÇÃO PARA EMBARALHAR AS CARTAS
   (Algoritmo conhecido como "Fisher-Yates Shuffle")
--------------------------------------------------------- */

function embaralharCartas(array) {
    // Percorre o array de trás para frente
    for (let i = array.length - 1; i > 0; i--) {
        // Escolhe um índice aleatório entre 0 e i
        const j = Math.floor(Math.random() * (i + 1));

        // Troca a posição do item atual com o item sorteado
        const temp = array[i];
        array[i] = array[j];
        array[j] = temp;
    }
    return array;
}


/* ---------------------------------------------------------
   4. FUNÇÃO PARA CRIAR O TABULEIRO DO JOGO
--------------------------------------------------------- */

function criarTabuleiro() {
    // Junta os emojis duplicados para formar os 8 pares (16 cartas)
    cartas = [...emojisBase, ...emojisBase];

    // Embaralha o array de cartas
    cartas = embaralharCartas(cartas);

    // Limpa o tabuleiro antes de criar as cartas novamente
    tabuleiro.innerHTML = "";

    // Cria cada carta na tela usando o array "cartas"
    cartas.forEach((emoji, indice) => {
        // Cria o elemento (div) que vai representar a carta
        const carta = document.createElement("div");
        carta.classList.add("carta");

        // Guarda o emoji e a posição da carta como atributos (data-attributes)
        carta.setAttribute("data-emoji", emoji);
        carta.setAttribute("data-indice", indice);

        // Adiciona o evento de clique na carta
        carta.addEventListener("click", () => virarCarta(carta));

        // Insere a carta dentro do tabuleiro
        tabuleiro.appendChild(carta);
    });
}


/* ---------------------------------------------------------
   5. FUNÇÃO PARA VIRAR UMA CARTA AO CLICAR
--------------------------------------------------------- */

function virarCarta(carta) {
    // Impede cliques se o jogo estiver bloqueado (verificando par)
    if (!podeClicar) return;

    // Impede clicar em uma carta já virada ou já encontrada
    if (carta.classList.contains("virada") || carta.classList.contains("encontrada")) {
        return;
    }

    // Impede clicar em mais de duas cartas ao mesmo tempo
    if (cartasViradas.length === 2) return;

    // Revela o emoji da carta na tela
    carta.classList.add("virada");
    carta.textContent = carta.getAttribute("data-emoji");

    // Adiciona a carta no array de cartas viradas
    cartasViradas.push(carta);

    // Quando duas cartas estiverem viradas, faz a verificação
    if (cartasViradas.length === 2) {
        tentativas++;
        atualizarTentativas();
        verificarPar();
    }
}


/* ---------------------------------------------------------
   6. FUNÇÃO PARA VERIFICAR SE AS DUAS CARTAS FORMAM UM PAR
--------------------------------------------------------- */

function verificarPar() {
    podeClicar = false; // bloqueia novos cliques durante a verificação

    const [carta1, carta2] = cartasViradas;

    const emoji1 = carta1.getAttribute("data-emoji");
    const emoji2 = carta2.getAttribute("data-emoji");

    if (emoji1 === emoji2) {
        // Caso os emojis sejam iguais: as cartas permanecem reveladas
        carta1.classList.add("encontrada");
        carta2.classList.add("encontrada");

        paresEncontrados++;
        atualizarPares();

        cartasViradas = [];
        podeClicar = true;

        // Verifica se o jogador já encontrou todos os pares
        verificarVitoria();

    } else {
        // Caso sejam diferentes: espera um pequeno intervalo e esconde novamente
        setTimeout(() => {
            carta1.classList.remove("virada");
            carta2.classList.remove("virada");

            carta1.textContent = "";
            carta2.textContent = "";

            cartasViradas = [];
            podeClicar = true;
        }, 800); // 800 milissegundos = pequeno intervalo de espera
    }
}


/* ---------------------------------------------------------
   7. FUNÇÕES PARA ATUALIZAR OS CONTADORES NA TELA
--------------------------------------------------------- */

function atualizarTentativas() {
    elementoTentativas.textContent = tentativas;
}

function atualizarPares() {
    elementoPares.textContent = paresEncontrados;
}


/* ---------------------------------------------------------
   8. FUNÇÕES DO TEMPORIZADOR (CRONÔMETRO)
--------------------------------------------------------- */

function iniciarTemporizador() {
    // Garante que não existam dois temporizadores rodando juntos
    clearInterval(intervaloTempo);

    tempoEmSegundos = 0;
    elementoTempo.textContent = formatarTempo(tempoEmSegundos);

    // Atualiza o tempo a cada 1 segundo
    intervaloTempo = setInterval(() => {
        tempoEmSegundos++;
        elementoTempo.textContent = formatarTempo(tempoEmSegundos);
    }, 1000);
}

// Função simples para formatar o tempo em minutos:segundos (mm:ss)
function formatarTempo(segundosTotais) {
    const minutos = Math.floor(segundosTotais / 60);
    const segundos = segundosTotais % 60;

    // O padStart garante que sempre apareçam dois dígitos (ex: 05:09)
    const minutosFormatados = String(minutos).padStart(2, "0");
    const segundosFormatados = String(segundos).padStart(2, "0");

    return `${minutosFormatados}:${segundosFormatados}`;
}


/* ---------------------------------------------------------
   9. FUNÇÃO PARA VERIFICAR A VITÓRIA
--------------------------------------------------------- */

function verificarVitoria() {
    // Se o jogador encontrou os 8 pares, o jogo termina
    if (paresEncontrados === emojisBase.length) {

        // Para o temporizador
        clearInterval(intervaloTempo);

        // Monta o texto com o resumo da partida
        resumoVitoria.textContent =
            `Tempo: ${formatarTempo(tempoEmSegundos)} | ` +
            `Tentativas: ${tentativas} | ` +
            `Pares encontrados: ${paresEncontrados}`;

        // Exibe a mensagem de vitória na tela
        mensagemVitoria.classList.remove("escondido");
    }
}


/* ---------------------------------------------------------
   10. FUNÇÃO PARA REINICIAR O JOGO
--------------------------------------------------------- */

function reiniciarJogo() {
    // Reseta todas as variáveis do jogo
    tentativas = 0;
    paresEncontrados = 0;
    cartasViradas = [];
    podeClicar = true;

    // Atualiza os contadores na tela
    atualizarTentativas();
    atualizarPares();

    // Esconde a mensagem de vitória, se estiver visível
    mensagemVitoria.classList.add("escondido");

    // Cria o tabuleiro novamente (com as cartas embaralhadas)
    criarTabuleiro();

    // Reinicia o temporizador
    iniciarTemporizador();
}


/* ---------------------------------------------------------
   11. EVENTOS PRINCIPAIS E INÍCIO DO JOGO
--------------------------------------------------------- */

// Evento de clique no botão "Reiniciar Jogo"
botaoReiniciar.addEventListener("click", reiniciarJogo);

// Inicia o jogo automaticamente quando a página é carregada
reiniciarJogo();
