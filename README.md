# 🚀 CryptoDash - Painel Profissional de Criptomoedas

![Status do Projeto](https://img.shields.io/badge/Status-Concluído-success)
![Python](https://img.shields.io/badge/Python-3.10+-blue)
![FastAPI](https://img.shields.io/badge/FastAPI-0.100+-00a393)
![JavaScript](https://img.shields.io/badge/JavaScript-Vanilla-F7DF1E)

O **CryptoDash** é uma aplicação web (Single Page Application - SPA) de rastreamento de criptomoedas em tempo real. Ele permite o monitoramento de preços, análise de histórico de mercado com gráficos interativos e indicadores de sentimento global.

## ✨ Funcionalidades

* **Visão Geral em Tempo Real:** Monitoramento simultâneo do preço atual e variação (24h) das principais criptomoedas (Bitcoin, Ethereum, Solana, Binance Coin).
* **Gráficos Interativos:** Geração instantânea de gráficos de linha mostrando o histórico de preços dos últimos 7 dias, alimentados pelo `Chart.js`.
* **Análise de Sentimento (APIs Externas):**
  * Índice de Medo e Ganância (Fear & Greed Index).
  * Dominância do Bitcoin.
  * Volume Global de negociações em 24h.
* **Sistema de Autenticação (Simulado):** Tela de login inicial com persistência de dados utilizando o `localStorage` do navegador, mantendo a sessão do usuário ativa entre visitas.
* **Arquitetura SPA:** Navegação fluida entre abas (Painel, Análise e Transações) sem recarregar a página.

## 🛠️ Tecnologias Utilizadas

**Back-end:**
* **[Python](https://www.python.org/)** - Lógica central.
* **[FastAPI](https://fastapi.tiangolo.com/)** - Criação de rotas e consumo ágil de APIs.
* **[Uvicorn](https://www.uvicorn.org/)** - Servidor ASGI super rápido.
* **Requests** - Integração com APIs externas.

**Front-end:**
* **HTML5 & Vanilla JavaScript** - Estrutura e manipulação do DOM.
* **[Tailwind CSS](https://tailwindcss.com/) (via CDN)** - Estilização limpa, responsiva e moderna.
* **[Chart.js](https://www.chartjs.org/)** - Renderização de gráficos dinâmicos.
* **FontAwesome** - Ícones da interface.

**Integrações de Dados (APIs):**
* [CoinGecko API](https://www.coingecko.com/en/api) (Preços, Histórico, Dominância e Volume).
* [Alternative.me API](https://alternative.me/crypto/fear-and-greed-index/) (Índice de Medo e Ganância).

## 📂 Estrutura do Projeto

```text
cryptodash/
├── main.py              # Servidor back-end e rotas FastAPI
├── requirements.txt     # Dependências do Python
├── static/
│   └── frontPreco.js    # Lógica de interface, gráficos e requisições do front-end
└── templates/
    └── index.html       # Estrutura visual da aplicação (SPA)
```
## 🚀 Como rodar o projeto localmente

Siga os passos abaixo para testar o projeto na sua máquina:

**1. Clone o repositório:**
```bash
git clone [https://github.com/SEU-USUARIO/cryptodash.git](https://github.com/SEU-USUARIO/cryptodash.git)
cd cryptodash
python -m venv venv
# Ative o ambiente (Windows)
venv\Scripts\activate
# Ative o ambiente (Linux/Mac)
source venv/bin/activate
```
**2. Instale as dependências:** 
```bash
pip install fastapi uvicorn requests jinja2
```
**3. Inicie o servidor local:**
```bash
uvicorn main:app --reload
```
