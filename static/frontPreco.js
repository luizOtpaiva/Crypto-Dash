const nomesMoedas = {
    'bitcoin': 'Bitcoin',
    'ethereum': 'Ethereum',
    'solana': 'Solana',
    'binancecoin': 'Binance Coin'
};

const formatadorBRL = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' });
let graficoAtual = null;

async function buscarPrecos() {
    try {
        const resposta = await fetch('/api/precos');
        const dados = await resposta.json();
        const grid = document.getElementById('grid-moedas');
        grid.innerHTML = '';

        for (const [idMoeda, info] of Object.entries(dados)) {
            if (idMoeda === 'error') continue;
            if (!nomesMoedas[idMoeda]) continue; //mostra as 4 moedas escolhidas

            const preco = info.brl;
            const variacao = info.usd_24h_change;
            
            let corVariacao = "text-red-500 bg-red-50";
            let icone = "fa-arrow-trend-down";
            let sinal = "";
            
            if (variacao > 0) {
                corVariacao = "text-emerald-500 bg-emerald-50";
                icone = "fa-arrow-trend-up";
                sinal = "+";
            }

            const nomeExibicao = nomesMoedas[idMoeda];

            //VISUAL DO CARD
            const cardHTML = `
                <div onclick="carregarGrafico('${idMoeda}', '${nomeExibicao}')" 
                     class="bg-white rounded-2xl p-6 shadow-[0_2px_10px_-3px_rgba(6,81,237,0.1)] border border-slate-100 hover:border-blue-300 hover:shadow-lg transition-all cursor-pointer group">
                    
                    <div class="flex justify-between items-start mb-4">
                        <span class="text-slate-500 font-semibold text-sm uppercase tracking-wide group-hover:text-blue-600 transition-colors">${nomeExibicao}</span>
                        <div class="px-2 py-1 rounded text-xs font-bold ${corVariacao} flex items-center gap-1">
                            <i class="fa-solid ${icone}"></i> ${sinal}${variacao.toFixed(2)}%
                        </div>
                    </div>
                    
                    <h2 class="text-3xl font-black text-slate-800">${formatadorBRL.format(preco)}</h2>
                </div>
            `;
            grid.innerHTML += cardHTML;
        }

        const agora = new Date();
        document.getElementById('ultima-atualizacao').innerHTML = `<i class="fa-solid fa-clock mr-2"></i>Atualizado às ${agora.toLocaleTimeString()}`;

    } catch (erro) {
        console.error("Erro ao buscar os preços:", erro);
    }
}

//ATUALIZAR O GRÁFICO NA PRÓPRIA TELA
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

        document.getElementById('titulo-grafico').innerText = `Tendência do ${nomeMoeda}`;
        desenharGrafico(labelsData, valoresEixoY);

    } catch (erro) {
        console.error("Erro ao carregar histórico", erro);
        document.getElementById('titulo-grafico').innerText = "Aguarde o limite de taxa (Rate Limit) da API e tente novamente.";
    }
}

function desenharGrafico(labels, valores) {
    const ctx = document.getElementById('meuGrafico').getContext('2d');

    if (graficoAtual) {
        graficoAtual.destroy();
    }

    //Gradiente para o fundo do gráfico 
    let gradient = ctx.createLinearGradient(0, 0, 0, 400);
    gradient.addColorStop(0, 'rgba(37, 99, 235, 0.2)'); //azul mais forte no topo
    gradient.addColorStop(1, 'rgba(37, 99, 235, 0)');   //transparente embaixo

    graficoAtual = new Chart(ctx, {
        type: 'line',
        data: {
            labels: labels,
            datasets: [{
                label: 'Preço R$',
                data: valores,
                borderColor: '#2563eb', //azul Tailwind (blue-600)
                backgroundColor: gradient,
                borderWidth: 3,
                pointRadius: 0,
                pointHoverRadius: 6, //bolinha aparece quando passa o mouse
                fill: true,
                tension: 0.4 //curva suave
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            interaction: {
                intersect: false, //facilita passar o mouse
                mode: 'index',
            },
            plugins: {
                legend: { display: false },
                tooltip: {
                    backgroundColor: '#1e293b',
                    padding: 12,
                    titleFont: { size: 14 },
                    bodyFont: { size: 14, weight: 'bold' },
                    displayColors: false,
                    callbacks: {
                        label: function(context) {
                            return formatadorBRL.format(context.raw);
                        }
                    }
                }
            },
            scales: {
                x: { grid: { display: false }, ticks: { color: '#94a3b8', maxTicksLimit: 6 } },
                y: { grid: { color: '#f1f5f9', borderDash: [5, 5] }, ticks: { color: '#94a3b8' } }
            }
        }
    });
}

// INICIALIZAÇÃO
buscarPrecos();
setInterval(buscarPrecos, 20000); //20s para evitar o Rate Limit!

// Carrega o gráfico do Bitcoin automaticamente ao abrir a página
setTimeout(() => {
    carregarGrafico('bitcoin', 'Bitcoin');
}, 1000);

// SPA

function mudarAba(abaId) {
    //Oculta TODAS as telas principais
    const todasAsTelas = document.querySelectorAll('.aba-conteudo');
    todasAsTelas.forEach(tela => {
        tela.classList.remove('block');
        tela.classList.add('hidden');
    });

    //Mostra apenas a tela que o usuário clicou
    const telaDestino = document.getElementById(`view-${abaId}`);
    if (telaDestino) {
        telaDestino.classList.remove('hidden');
        telaDestino.classList.add('block');
    }

    //Reseta as cores de todos os botões do menu lateral para "inativo" (cinza)
    const menus = ['painel', 'analise', 'transacoes'];
    menus.forEach(menu => {
        const btn = document.getElementById(`menu-${menu}`);
        btn.classList.remove('bg-blue-50', 'text-blue-600');
        btn.classList.add('text-slate-400');
    });

    //Pinta o botão que foi clicado com a cor "ativa" (azul)
    const btnAtivo = document.getElementById(`menu-${abaId}`);
    if (btnAtivo) {
        btnAtivo.classList.remove('text-slate-400');
        btnAtivo.classList.add('bg-blue-50', 'text-blue-600');
    }
}

//DADOS DA ABA DE ANÁLISE (MEDO, DOMINÂNCIA E VOLUME)

//Dicionário para traduzir o status do Medo/Ganância do inglês para o português
const traducaoFng = {
    "Extreme Fear": "Medo Extremo",
    "Fear": "Medo",
    "Neutral": "Neutro",
    "Greed": "Ganância",
    "Extreme Greed": "Ganância Extrema"
};

async function buscarDadosMercado() {
    try {
        const resposta = await fetch('/api/mercado');
        const dados = await resposta.json();
        
        if(dados.error) throw new Error(dados.error);

        //Atualiza Medo e Ganância
        const statusTraduzido = traducaoFng[dados.fng_class] || dados.fng_class;
        
        //Laranja para Ganância, Vermelho/Cinza para Medo
        let corStatus = "text-orange-500";
        if (dados.fng_value < 50) corStatus = "text-red-500";
        
        document.getElementById('valor-fng').innerHTML = `${dados.fng_value} / 100 <span class="text-xs ${corStatus}">(${statusTraduzido})</span>`;
        
        //Atualiza Dominância do Bitcoin
        document.getElementById('valor-dominancia').innerText = `${dados.btc_dominance.toFixed(1)}%`;
        
        //Atualiza Volume Global (Formatando para Bilhões para não ficar um número gigante)
        const volumeBilhoes = (dados.total_volume_usd / 1e9).toFixed(1);
        document.getElementById('valor-volume').innerText = `$ ${volumeBilhoes} Bilhões`;

    } catch (erro) {
        console.error("Erro ao buscar dados gerais do mercado:", erro);
        document.getElementById('valor-fng').innerHTML = "Erro ao carregar";
    }
}

//Executa a busca dos dados do mercado ao abrir a página
buscarDadosMercado();
//Atualiza a cada 1 minuto (60000 ms)
setInterval(buscarDadosMercado, 60000);



// SISTEMA DE LOGIN, PERFIL E MEMÓRIA (LOCALSTORAGE)

function verificarAutenticacao() {
    //Procura na memória do navegador se existe um "cryptoUsuario" salvo
    const usuarioSalvo = localStorage.getItem('cryptoUsuario');
    
    const telaLogin = document.getElementById('tela-login');
    
    if (usuarioSalvo) {
        //caso tenha, converte o texto da memória de volta para um Objeto
        const usuario = JSON.parse(usuarioSalvo);
        
        //escondendo a tela de login
        telaLogin.classList.add('hidden');
        
        //pega a primeira letra do nome para o Ícone
        const inicial = usuario.nome.charAt(0).toUpperCase();
        
        //atualiza a tela com os dados do usuário!
        document.getElementById('icone-perfil-topo').innerText = inicial;
        document.getElementById('icone-perfil-grande').innerText = inicial;
        document.getElementById('texto-nome-perfil').innerText = usuario.nome;
        document.getElementById('texto-email-perfil').innerText = usuario.email;
        
        //muda a saudação no painel
        document.getElementById('saudacao-painel').innerText = `Bem-vindo(a) de volta, ${usuario.nome}!`;
        
    } else {
        //caso nao tenha, garante que a tela de login fique visível
        telaLogin.classList.remove('hidden');
    }
}

function entrar() {
    // Pega o que foi digitado nos campos
    const inputNome = document.getElementById('input-nome').value;
    const inputEmail = document.getElementById('input-email').value;

    // Verifica se a pessoa não deixou em branco
    if (inputNome.trim() === '' || inputEmail.trim() === '') {
        alert("Por favor, preencha seu Nome e E-mail para acessar.");
        return; // Para a função aqui e não loga
    }

    // Cria o usuário
    const usuario = {
        nome: inputNome,
        email: inputEmail
    };

    // salva na memória do navegador, transforma em texto
    localStorage.setItem('cryptoUsuario', JSON.stringify(usuario));

    // chama a verificação novamente para ele esconder a tela e atualizar os nomes
    verificarAutenticacao();
}

function sair() {
    //apaga a memória!
    localStorage.removeItem('cryptoUsuario');
    
    //esconde a janelinha de perfil
    document.getElementById('dropdown-perfil').classList.add('hidden');
    
    //mostra a tela de login novamente
    verificarAutenticacao();
}

function togglePerfil() {
    //abre e fecha a janelinha flutuante do perfil no canto superior direito
    document.getElementById('dropdown-perfil').classList.toggle('hidden');
}

//quando o arquivo carrega, a primeira coisa que ele faz é checar se já está logado
verificarAutenticacao();

