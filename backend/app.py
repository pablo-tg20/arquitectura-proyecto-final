"""Servidor de Silicio (FastAPI). Traduce peticiones HTTP a llamadas de `servicios/`.

Arrancar:  python -m uvicorn app:app --reload --port 8010
Documentación interactiva:  http://127.0.0.1:8010/docs
"""

import os

from fastapi import FastAPI, Request
from fastapi.exceptions import RequestValidationError
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from fastapi.staticfiles import StaticFiles
from pydantic import BaseModel, Field

from servicios import EntradaInvalida, buses, escenarios, evaluacion, explorador, programas

app = FastAPI(title="Silicio · Laboratorio de hardware", version="2.0.0")

origenes = ["http://localhost:5180", "http://127.0.0.1:5180"]
origenes += [o.strip().rstrip("/") for o in os.environ.get("SILICIO_ORIGENES", "").split(",") if o.strip()]
app.add_middleware(CORSMiddleware, allow_origins=origenes, allow_methods=["*"], allow_headers=["*"])


@app.exception_handler(EntradaInvalida)
def entrada_invalida(_: Request, error: EntradaInvalida):
    return JSONResponse(status_code=422, content={"error": str(error)})


@app.exception_handler(RequestValidationError)
def cuerpo_invalido(_: Request, error: RequestValidationError):
    campos = ", ".join(str(e["loc"][-1]) for e in error.errors()) or "datos"
    return JSONResponse(status_code=422, content={"error": f"Algún dato no tiene el formato correcto ({campos})."})


class Trafico(BaseModel):
    activas: list[str] = Field(default_factory=list)


class Comparacion(BaseModel):
    ids: list[str] = Field(default_factory=list)


class Evaluacion(BaseModel):
    escenario: str
    intensidad: str
    criticidad: str
    datos: str
    movilidad: str
    presupuesto: str
    mi_equipo: dict[str, str | int]


class Parejas(BaseModel):
    parejas: dict[str, str]


class RespuestaCaso(BaseModel):
    caso: int
    opcion: int


class Entrega(BaseModel):
    parejas: dict[str, str]
    casos: dict[int, int]


@app.get("/api/salud")
def salud():
    return {"ok": True}


# Módulo 1 · Componentes
@app.get("/api/dispositivos")
def dispositivos():
    return {"dispositivos": explorador.lista()}


@app.get("/api/arquitecturas")
def arquitecturas():
    return {"aparatos": explorador.arquitecturas()}


@app.get("/api/dispositivos/{dispositivo_id}")
def dispositivo(dispositivo_id: str):
    return explorador.ver_dispositivo(dispositivo_id)


@app.get("/api/dispositivos/{dispositivo_id}/buscar")
def buscar(dispositivo_id: str, q: str = "", categoria: str = ""):
    return explorador.buscar(dispositivo_id, q, categoria)


@app.get("/api/dispositivos/{dispositivo_id}/piezas/{pieza_id}")
def pieza(dispositivo_id: str, pieza_id: str):
    return explorador.ficha(dispositivo_id, pieza_id)


# Módulo 2 · Chipset
@app.get("/api/chipset/mapa")
def mapa():
    return buses.mapa()


@app.post("/api/chipset/trafico")
def trafico(cuerpo: Trafico):
    return buses.trafico(cuerpo.activas)


# Módulo 3 · Aplicaciones
@app.get("/api/aplicaciones")
def aplicaciones():
    return programas.catalogo()


@app.post("/api/aplicaciones/comparar")
def comparar(cuerpo: Comparacion):
    return programas.comparar(cuerpo.ids)


# Módulo 4 · Ambientes
@app.get("/api/ambientes")
def ambientes():
    return escenarios.catalogo()


@app.post("/api/ambientes/evaluar")
def evaluar(cuerpo: Evaluacion):
    return escenarios.evaluar(cuerpo.escenario, cuerpo.intensidad, cuerpo.criticidad, cuerpo.datos,
                              cuerpo.movilidad, cuerpo.presupuesto, cuerpo.mi_equipo)


# Módulo 5 · Evaluación
@app.get("/api/evaluacion")
def actividades():
    return evaluacion.actividades()


@app.post("/api/evaluacion/parejas")
def parejas(cuerpo: Parejas):
    return evaluacion.revisar_parejas(cuerpo.parejas)


@app.post("/api/evaluacion/caso")
def caso(cuerpo: RespuestaCaso):
    return evaluacion.revisar_caso(cuerpo.caso, cuerpo.opcion)


@app.post("/api/evaluacion/resultado")
def resultado(cuerpo: Entrega):
    return evaluacion.resultado(cuerpo.parejas, cuerpo.casos)


# Producción: si existe la página compilada (frontend/dist), FastAPI la sirve en la misma URL que la API.
# Las rutas /api/* se declaran arriba, así que tienen prioridad sobre los archivos estáticos.
_dist = os.environ.get("SILICIO_DIST") or os.path.join(os.path.dirname(__file__), "..", "frontend", "dist")
if os.path.isdir(_dist):
    app.mount("/", StaticFiles(directory=_dist, html=True), name="pagina")
