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

#NOVA ROTA
@app.get("/api/precos")
async def get_multiplos_precos():
    #moedas que queremos monitorar
    moedas = "bitcoin,ethereum,solana,binancecoin,cardano"
    
    # Passamos todas elas na mesma URL
    url = f"https://api.coingecko.com/api/v3/simple/price?ids={moedas}&vs_currencies=brl,usd&include_24hr_change=true"
    
    try:
        response = requests.get(url)
        data = response.json()
        return data
    except Exception as e:
        return {"error": str(e)}
    
#ROTA PARA O GRÁFICO E ANÁLISE
@app.get("/api/historico/{coin}")
async def get_historico(coin: str):
    #busca o histórico da moeda específica nos últimos 7 dias na CoinGecko
    url = f"https://api.coingecko.com/api/v3/coins/{coin}/market_chart?vs_currency=brl&days=7"
    try:
        response = requests.get(url)
        data = response.json()
        
        #fazer pequenos tratamentos de dados no futuro
        return data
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