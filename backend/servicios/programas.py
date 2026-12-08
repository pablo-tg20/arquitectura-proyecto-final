"""Módulo 3 · Aplicaciones: cuánto ocupa cada programa del equipo de referencia y qué equipo le conviene."""

from catalogo.programas import EQUIPO_REFERENCIA, PROGRAMAS, RECURSOS
from servicios import EntradaInvalida

MINIMO = 3
_POR_ID = {p["id"]: p for p in PROGRAMAS}


def catalogo() -> dict:
    return {
        "programas": [{k: p[k] for k in ("id", "nombre", "ejemplo")} for p in PROGRAMAS],
        "recursos": {k: v["nombre"] for k, v in RECURSOS.items()},
        "equipo": EQUIPO_REFERENCIA,
        "minimo": MINIMO,
    }


def _estado(porcentaje: int) -> str:
    if porcentaje >= 90:
        return "al_limite"
    if porcentaje >= 60:
        return "exigido"
    return "holgado"


def comparar(ids: list[str]) -> dict:
    ids = list(dict.fromkeys(ids or []))
    if len(ids) < MINIMO:
        raise EntradaInvalida(f"Elige al menos {MINIMO} aplicaciones distintas.")
    if any(i not in _POR_ID for i in ids):
        raise EntradaInvalida("Alguna de las aplicaciones elegidas no existe.")

    resultado = []
    for i in ids:
        p = _POR_ID[i]
        lecturas = []
        for r, info in RECURSOS.items():
            valor = p["uso"][r]
            porcentaje = round(min(valor / info["capacidad"], 1) * 100)
            lecturas.append({
                "recurso": r, "valor": valor, "unidad": info["unidad"], "porcentaje": porcentaje,
                "estado": _estado(porcentaje), "por_que": p["por_que"][r],
                "minimo": p["minimo"][r], "recomendado": p["recomendado"][r],
            })
        dominante = max(lecturas, key=lambda l: l["porcentaje"])
        al_limite = [RECURSOS[l["recurso"]]["nombre"] for l in lecturas if l["estado"] == "al_limite"]
        resultado.append({
            "id": p["id"], "nombre": p["nombre"], "ejemplo": p["ejemplo"],
            "lecturas": lecturas,
            "dominante": dominante["recurso"],
            "carga_media": round(sum(l["porcentaje"] for l in lecturas) / len(lecturas)),
            "veredicto": (f"En el equipo de referencia llega al límite en: {', '.join(al_limite).lower()}. "
                          "Para usarla seguido conviene la configuración recomendada.") if al_limite
            else "Corre con holgura en el equipo de referencia; incluso la configuración mínima le basta.",
        })

    mas_exige = {}
    for r, info in RECURSOS.items():
        lider = max(resultado, key=lambda a: next(l["porcentaje"] for l in a["lecturas"] if l["recurso"] == r))
        mas_exige[r] = lider["id"]

    pesada = max(resultado, key=lambda a: a["carga_media"])
    ligera = min(resultado, key=lambda a: a["carga_media"])
    return {
        "recursos": {k: v["nombre"] for k, v in RECURSOS.items()},
        "equipo": EQUIPO_REFERENCIA,
        "aplicaciones": resultado,
        "mas_exige": mas_exige,
        "conclusion": (f"{pesada['nombre']} ocupa en promedio el {pesada['carga_media']} % del equipo; "
                       f"{ligera['nombre']}, apenas el {ligera['carga_media']} %."),
    }
