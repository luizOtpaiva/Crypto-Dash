//VARIÁVEIS
let moedasMonitoradas = ['bitcoin', 'ethereum', 'solana', 'binancecoin'];
const nomesMoedas = { 'bitcoin': 'Bitcoin', 'ethereum': 'Ethereum', 'solana': 'Solana', 'binancecoin': 'Binance Coin' };
let precosAtuais = {}; 
let graficoAtual = null;

const formatadorBRL = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' });

//BUSCA DE PREÇOS E RENDERIZAÇÃO DOS CARDS
async function buscarPrecos() {
    try {
        const url = `/api/precos?moedas=${moedasMonitoradas.join(',')}`;
        const resposta = await fetch(url);
        const dados = await resposta.json();
        const grid = document.getElementById('grid-moedas');
        grid.innerHTML = '';

        for (const [idMoeda, info] of Object.entries(dados)) {
            if (idMoeda === 'error') continue;

            const preco = info.brl;
            const variacao = info.usd_24h_change;
            precosAtuais[idMoeda] = preco; 
            
            let corVariacao = "text-red-500 bg-red-50 dark:bg-red-900/30";
            let icone = "fa-arrow-trend-down";
            let sinal = "";
            
            if (variacao > 0) {
                corVariacao = "text-emerald-500 bg-emerald-50 dark:bg-emerald-900/30";
                icone = "fa-arrow-trend-up";
                sinal = "+";
            }

            const nomeExibicao = nomesMoedas[idMoeda] || idMoeda.toUpperCase();

            const cardHTML = `
                <div onclick="carregarGrafico('${idMoeda}', '${nomeExibicao}')" 
                     class="bg-white dark:bg-slate-800 rounded-2xl p-6 shadow-sm border border-slate-100 dark:border-slate-700 hover:border-blue-400 transition-all cursor-pointer group">
                    <div class="flex justify-between items-start mb-4">
                        <span class="text-slate-500 dark:text-slate-400 font-semibold text-sm uppercase tracking-wide group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors">${nomeExibicao}</span>
                        <div class="px-2 py-1 rounded text-xs font-bold ${corVariacao} flex items-center gap-1">
                            <i class="fa-solid ${icone}"></i> ${sinal}${variacao.toFixed(2)}%
                        </div>
                    </div>
                    <h2 class="text-3xl font-black">${formatadorBRL.format(preco)}</h2>
                </div>
            `;
            grid.innerHTML += cardHTML;
        }

        const agora = new Date();
        document.getElementById('ultima-atualizacao').innerHTML = `<i class="fa-solid fa-clock mr-2"></i>Atualizado às ${agora.toLocaleTimeString()}`;
        
        calcularConversao(); // Atualiza a calculadora

    } catch (erro) {
        console.error("Erro ao buscar preços:", erro);
    }
}

//ADICIONAR NOVA MOEDA

function adicionarMoeda() {
    const input = document.getElementById('input-busca');
    const novaMoeda = input.value.trim().toLowerCase(); 

    if (novaMoeda !== '' && !moedasMonitoradas.includes(novaMoeda)) {
        moedasMonitoradas.push(novaMoeda); 
        nomesMoedas[novaMoeda] = novaMoeda.toUpperCase(); 
        
        // Adiciona a moeda nova no select do conversor
        const select = document.getElementById('calc-moeda');
        const novaOption = document.createElement('option');
        novaOption.value = novaMoeda;
        novaOption.text = novaMoeda.toUpperCase();
        select.appendChild(novaOption);

        buscarPrecos(); 
        input.value = ''; 
    }
}

//CALCULADORA CONVERSOR
function calcularConversao() {
    const valorReais = parseFloat(document.getElementById('calc-input').value);
    const moedaAlvo = document.getElementById('calc-moeda').value;
    const resultadoSpan = document.getElementById('calc-resultado');

    if (isNaN(valorReais) || valorReais <= 0 || !precosAtuais[moedaAlvo]) {
        resultadoSpan.innerText = "0.000000";
        return;
    }

    const valorConvertido = valorReais / precosAtuais[moedaAlvo];
    resultadoSpan.innerText = valorConvertido.toFixed(6); 
}

//TEMA DARK / LIGHT
function toggleTema() {
    const htmlTag = document.documentElement;
    const iconeTema = document.getElementById('icone-tema');

    htmlTag.classList.toggle('dark'); 

    if (htmlTag.classList.contains('dark')) {
        iconeTema.classList.remove('fa-moon');
        iconeTema.classList.add('fa-sun', 'text-yellow-400');
    } else {
        iconeTema.classList.remove('fa-sun', 'text-yellow-400');
        iconeTema.classList.add('fa-moon');
    }
}


//GRÁFICO
async function carregarGrafico(idMoeda, nomeMoeda) {
    document.getElementById('titulo-grafico').innerText = `Carregando ${nomeMoeda}...`;
    try {
        const response = await fetch(`/api/historico/${idMoeda}`);
        const data = await response.json();
        
        if(data.error) throw new Error(data.error);

        const precos = data.prices;
        const labelsData = [];
        const valoresEixoY = [];

        precos.forEach(ponto => {
            const dataObj = new Date(ponto[0]);
            labelsData.push(`${dataObj.getDate()}/${dataObj.getMonth()+1} ${dataObj.getHours()}:00`);
            valoresEixoY.push(ponto[1]);
        });
        document.getElementById('titulo-grafico').innerText = `Tendência: ${nomeMoeda}`;
        desenharGrafico(labelsData, valoresEixoY);
    } catch (erro) {
        console.error("Erro ao carregar histórico", erro);
        document.getElementById('titulo-grafico').innerText = "Erro ao carregar gráfico. Tente novamente.";
    }
}

function desenharGrafico(labels, valores) {
    const ctx = document.getElementById('meuGrafico').getContext('2d');
    if (graficoAtual) graficoAtual.destroy();

    let gradient = ctx.createLinearGradient(0, 0, 0, 400);
    gradient.addColorStop(0, 'rgba(37, 99, 235, 0.2)');
    gradient.addColorStop(1, 'rgba(37, 99, 235, 0)');

    graficoAtual = new Chart(ctx, {
        type: 'line',
        data: {
            labels: labels,
            datasets: [{ label: 'Preço R$', data: valores, borderColor: '#2563eb', backgroundColor: gradient, borderWidth: 3, pointRadius: 0, fill: true, tension: 0.4 }]
        },
        options: { responsive: true, maintainAspectRatio: false, plugins: { legend: { display: false } }, scales: { x: { grid: { display: false } } } }
    });
}

//NAVEGAÇÃO DE ABAS (SPA)
function mudarAba(abaId) {
    const todasAsTelas = document.querySelectorAll('.aba-conteudo');
    todasAsTelas.forEach(tela => {
        tela.classList.remove('block');
        tela.classList.add('hidden');
    });

    const telaDestino = document.getElementById(`view-${abaId}`);
    if (telaDestino) {
        telaDestino.classList.remove('hidden');
        telaDestino.classList.add('block');
    }

    const menus = ['painel', 'analise', 'transacoes'];
    menus.forEach(menu => {
        const btn = document.getElementById(`menu-${menu}`);
        //Remove classes ativas
        btn.classList.remove('bg-blue-50', 'dark:bg-blue-900/30', 'text-blue-600', 'dark:text-blue-400');
        //Adiciona classes inativas
        btn.classList.add('text-slate-400');
    });

    const btnAtivo = document.getElementById(`menu-${abaId}`);
    if (btnAtivo) {
        btnAtivo.classList.remove('text-slate-400');
        btnAtivo.classList.add('bg-blue-50', 'dark:bg-blue-900/30', 'text-blue-600', 'dark:text-blue-400');
    }
}

//DADOS GLOBAIS (ABA DE ANÁLISE)
const traducaoFng = {
    "Extreme Fear": "Medo Extremo", "Fear": "Medo", "Neutral": "Neutro",
    "Greed": "Ganância", "Extreme Greed": "Ganância Extrema"
};

async function buscarDadosMercado() {
    try {
        const resposta = await fetch('/api/mercado');
        const dados = await resposta.json();
        if(dados.error) throw new Error(dados.error);

        const statusTraduzido = traducaoFng[dados.fng_class] || dados.fng_class;
        let corStatus = "text-orange-500";
        if (dados.fng_value < 50) corStatus = "text-red-500";
        
        document.getElementById('valor-fng').innerHTML = `${dados.fng_value} / 100 <span class="text-xs ${corStatus}">(${statusTraduzido})</span>`;
        document.getElementById('valor-dominancia').innerText = `${dados.btc_dominance.toFixed(1)}%`;
        const volumeBilhoes = (dados.total_volume_usd / 1e9).toFixed(1);
        document.getElementById('valor-volume').innerText = `$ ${volumeBilhoes} Bilhões`;

    } catch (erro) {
        console.error("Erro ao buscar dados gerais do mercado:", erro);
    }
}

// 8. SISTEMA DE LOGIN (LocalStorage)
function verificarAutenticacao() {
    const usuarioSalvo = localStorage.getItem('cryptoUsuario');
    const telaLogin = document.getElementById('tela-login');
    
    if (usuarioSalvo) {
        const usuario = JSON.parse(usuarioSalvo);
        telaLogin.classList.add('hidden');
        
        const inicial = usuario.nome.charAt(0).toUpperCase();
        document.getElementById('icone-perfil-topo').innerText = inicial;
        document.getElementById('icone-perfil-grande').innerText = inicial;
        document.getElementById('texto-nome-perfil').innerText = usuario.nome;
        document.getElementById('texto-email-perfil').innerText = usuario.email;
        
        document.getElementById('saudacao-painel').innerText = `Bem-vindo(a), ${usuario.nome}!`;
    } else {
        telaLogin.classList.remove('hidden');
    }
}

function entrar() {
    const inputNome = document.getElementById('input-nome').value;
    const inputEmail = document.getElementById('input-email').value;

    if (inputNome.trim() === '' || inputEmail.trim() === '') {
        alert("Por favor, preencha seu Nome e E-mail.");
        return;
    }

    const usuario = { nome: inputNome, email: inputEmail };
    localStorage.setItem('cryptoUsuario', JSON.stringify(usuario));
    verificarAutenticacao();
}

function sair() {
    localStorage.removeItem('cryptoUsuario');
    document.getElementById('dropdown-perfil').classList.add('hidden');
    verificarAutenticacao();
}

function togglePerfil() {
    document.getElementById('dropdown-perfil').classList.toggle('hidden');
}


//INICIALIZAÇÃO GERAL DA PÁGINA
verificarAutenticacao();
buscarPrecos();
buscarDadosMercado();

//Atualizações automáticas
setInterval(buscarPrecos, 20000);
setInterval(buscarDadosMercado, 60000);

//Carrega o primeiro gráfico com atraso de 1 segundo
setTimeout(() => { carregarGrafico('bitcoin', 'Bitcoin'); }, 1000);