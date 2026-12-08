"""Módulo 1 · Componentes: aparatos desarmados, ficha de cada pieza y búsqueda en el catálogo."""

import unicodedata

from catalogo.dispositivos import DISPOSITIVOS
from catalogo.piezas import CATEGORIAS, PIEZAS
from servicios import EntradaInvalida

_PIEZA = {p["id"]: p for p in PIEZAS}
_DISPOSITIVO = {d["id"]: d for d in DISPOSITIVOS}


def _sin_acentos(texto: str) -> str:
    base = unicodedata.normalize("NFD", texto or "")
    return "".join(c for c in base if unicodedata.category(c) != "Mn").lower().strip()


def _dispositivo(dispositivo_id: str) -> dict:
    d = _DISPOSITIVO.get(dispositivo_id)
    if not d:
        raise EntradaInvalida("Elige un aparato de la lista.")
    return d


def lista() -> list:
    return [{k: d[k] for k in ("id", "nombre", "uso", "icono")} for d in DISPOSITIVOS]


def arquitecturas() -> list:
    """Clasificación de todos los aparatos, para compararlos lado a lado."""
    return [{"id": d["id"], "nombre": d["nombre"], **d["arquitectura"]} for d in DISPOSITIVOS]


def ver_dispositivo(dispositivo_id: str) -> dict:
    d = _dispositivo(dispositivo_id)
    presentes = [pid for pid, info in d["piezas"].items() if info]
    ausentes = [pid for pid, info in d["piezas"].items() if not info]
    piezas = [
        {"id": p["id"], "nombre": p["nombre"], "categoria": p["categoria"], "modelo": d["piezas"][p["id"]]["modelo"],
         "comunica_con": [c for c in p["comunica_con"] if c in presentes]}
        for p in PIEZAS if p["id"] in presentes
    ]
    integradas = sum(1 for p in piezas if "ntegrad" in p["modelo"])
    return {
        "id": d["id"], "nombre": d["nombre"], "uso": d["uso"], "arquitectura": d["arquitectura"],
        "piezas": piezas, "ausentes": ausentes, "categorias": CATEGORIAS,
        "resumen": f"{len(piezas)} piezas visibles · {integradas} integradas en otro chip",
    }


def ficha(dispositivo_id: str, pieza_id: str) -> dict:
    d = _dispositivo(dispositivo_id)
    base = _PIEZA.get(pieza_id)
    if not base:
        raise EntradaInvalida("Esa pieza no existe.")
    propia = d["piezas"].get(pieza_id)
    if not propia:
        raise EntradaInvalida(f"{d['nombre']} no tiene esa pieza.")
    relacionadas = [
        {"id": c, "nombre": _PIEZA[c]["nombre"], "categoria": _PIEZA[c]["categoria"], "modelo": d["piezas"][c]["modelo"]}
        for c in base["comunica_con"] if d["piezas"].get(c)
    ]
    return {
        **{k: base[k] for k in ("id", "nombre", "categoria", "funcion", "detalle")},
        "categoria_nombre": CATEGORIAS[base["categoria"]],
        "dispositivo": d["nombre"],
        "modelo": propia["modelo"],
        "specs": propia["specs"],
        "relacionadas": relacionadas,
    }


def buscar(dispositivo_id: str, texto: str = "", categoria: str = "") -> dict:
    d = _dispositivo(dispositivo_id)
    if len(texto or "") > 60:
        raise EntradaInvalida("La búsqueda puede tener máximo 60 caracteres.")
    if categoria and categoria not in CATEGORIAS:
        raise EntradaInvalida("Esa categoría no existe.")
    buscado = _sin_acentos(texto)
    encontrados = []
    for p in PIEZAS:
        info = d["piezas"].get(p["id"])
        if not info or (categoria and p["categoria"] != categoria):
            continue
        pajar = _sin_acentos(" ".join([p["nombre"], p["funcion"], info["modelo"], CATEGORIAS[p["categoria"]]]))
        if buscado and buscado not in pajar:
            continue
        encontrados.append(p["id"])
    return {"ids": encontrados, "total": len(encontrados)}
