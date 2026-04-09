from fastapi import FastAPI, Request
from fastapi.responses import HTMLResponse
from fastapi.staticfiles import StaticFiles
from fastapi.templating import Jinja2Templates
import requests

app = FastAPI()

#configuração de pastas estáticas e templates
app.mount("/static", StaticFiles(directory="static"), name="static")
templates = Jinja2Templates(directory="templates")

@app.get("/", response_class=HTMLResponse)
async def read_item(request: Request):
    return templates.TemplateResponse(request=request, name="index.html")

# ==========================================
# 🧠 SISTEMA DE CACHE E PREÇOS
# ==========================================
cache_precos = {"dados": None, "ultima_atualizacao": 0}
TEMPO_DE_CACHE = 60 

@app.get("/api/precos")
async def get_multiplos_precos(moedas: str = "bitcoin,ethereum,solana,binancecoin"):
    agora = time.time()
    
    #VERIFICA O CACHE: Se faz menos de 60s, devolve da memória
    if cache_precos["dados"] and (agora - cache_precos["ultima_atualizacao"] < TEMPO_DE_CACHE):
        return cache_precos["dados"]

    #CHAVE DA API
    API_KEY = "CG-vgmBLJYWimHFCrM1uENExF3d"
    
    #BUSCA NA API REAL (Agora com a chave embutida)
    url = f"https://api.coingecko.com/api/v3/simple/price?ids={moedas}&vs_currencies=brl,usd&include_24hr_change=true&x_cg_demo_api_key={API_KEY}"
    
    try:
        response = requests.get(url)
        data = response.json()
        
        # Só salva no cache se a API não retornar um erro de limite
        if "error" not in data and "status" not in data:
            cache_precos["dados"] = data
            cache_precos["ultima_atualizacao"] = agora
            
        return data
    except Exception as e:
        return {"error": str(e)}


#ROTA PARA O GRÁFICO E ANÁLISE
@app.get("/api/historico/{coin}")
async def get_historico(coin: str):
    
    # CHAVE DA API
    API_KEY = "CG-vgmBLJYWimHFCrM1uENExF3d"
    
    url = f"https://api.coingecko.com/api/v3/coins/{coin}/market_chart?vs_currency=brl&days=7&x_cg_demo_api_key={API_KEY}"
    
    try:
        response = requests.get(url)
        return response.json()
    except Exception as e:
        return {"error": str(e)}
    
#ROTA DE DADOS GLOBAIS (ANÁLISE E SENTIMENTO) ---
@app.get("/api/mercado")
async def get_dados_mercado():
    try:
        #Índice de Medo e Ganância (Alternative.me)
        url_fng = "https://api.alternative.me/fng/"
        resp_fng = requests.get(url_fng).json()
        fng_value = resp_fng['data'][0]['value']
        fng_classification = resp_fng['data'][0]['value_classification']

        #Dados Globais de Volume e Dominância (CoinGecko)
        url_global = "https://api.coingecko.com/api/v3/global"
        resp_global = requests.get(url_global).json()
        
        btc_dominance = resp_global['data']['market_cap_percentage']['btc']
        total_volume_usd = resp_global['data']['total_volume']['usd']

        #tudo junto para o nosso Front-end
        return {
            "fng_value": fng_value,
            "fng_class": fng_classification,
            "btc_dominance": btc_dominance,
            "total_volume_usd": total_volume_usd
        }
    except Exception as e:
        return {"error": str(e)}