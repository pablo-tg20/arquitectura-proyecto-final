"""Módulo 5 · Evaluación: emparejar piezas con funciones y resolver casos de taller."""

from catalogo.reactivos import CASOS, FUNCIONES, NIVELES, ORDEN_FUNCIONES, PAREJAS, TEMA_CASOS, TEMAS
from servicios import EntradaInvalida


def actividades() -> dict:
    return {
        "piezas": list(PAREJAS),
        "funciones": [{"id": f, "texto": FUNCIONES[f]} for f in ORDEN_FUNCIONES],
        "casos": [{"numero": i, **{k: c[k] for k in ("titulo", "texto", "pregunta", "opciones")}} for i, c in enumerate(CASOS)],
    }


def revisar_parejas(respuestas: dict[str, str]) -> dict:
    if set(respuestas) != set(PAREJAS):
        raise EntradaInvalida("Une cada pieza con una función antes de revisar.")
    if any(f not in FUNCIONES for f in respuestas.values()):
        raise EntradaInvalida("Alguna función no existe.")
    if len(set(respuestas.values())) != len(respuestas):
        raise EntradaInvalida("Cada función solo puede usarse una vez.")
    detalle = {pieza: respuestas[pieza] == PAREJAS[pieza] for pieza in PAREJAS}
    return {"correctas": sum(detalle.values()), "total": len(PAREJAS), "detalle": detalle}


def revisar_caso(numero: int, opcion: int) -> dict:
    if not (0 <= numero < len(CASOS)):
        raise EntradaInvalida("Ese caso no existe.")
    caso = CASOS[numero]
    if not (0 <= opcion < len(caso["opciones"])):
        raise EntradaInvalida("Elige una de las opciones.")
    return {"correcta": opcion == caso["correcta"], "opcion_correcta": caso["correcta"], "explicacion": caso["explicacion"]}


def resultado(parejas: dict[str, str], casos: dict[int, int]) -> dict:
    p = revisar_parejas(parejas)
    if set(casos) != set(range(len(CASOS))):
        raise EntradaInvalida(f"Resuelve los {len(CASOS)} casos antes de ver tu resultado.")
    revisados = {n: revisar_caso(n, o) for n, o in casos.items()}
    aciertos_casos = sum(r["correcta"] for r in revisados.values())
    puntos = p["correctas"] + aciertos_casos
    total = len(PAREJAS) + len(CASOS)
    porcentaje = round(puntos * 100 / total)
    minimo, nivel, mensaje = next(n for n in NIVELES if porcentaje >= n[0])
    siguiente = next((n for n in reversed(NIVELES) if n[0] > porcentaje), None)

    # Desglose por tema: las parejas cuentan para "componentes"; cada caso para su módulo
    cuenta = {t: [0, 0] for t in TEMAS}
    cuenta["componentes"] = [p["correctas"], len(PAREJAS)]
    for n, r in revisados.items():
        cuenta[TEMA_CASOS[n]][0] += r["correcta"]
        cuenta[TEMA_CASOS[n]][1] += 1
    temas = [
        {"id": t, "nombre": TEMAS[t], "aciertos": a, "total": tot, "porcentaje": round(a * 100 / tot)}
        for t, (a, tot) in cuenta.items()
    ]
    ordenados = sorted(temas, key=lambda t: (-t["porcentaje"], -t["total"]))

    # Lo que conviene repasar: parejas y casos fallados, con la respuesta correcta
    repaso = [
        {"tipo": "pareja", "tema": "componentes", "titulo": pieza,
         "tu_respuesta": FUNCIONES.get(parejas[pieza], ""), "correcta": FUNCIONES[PAREJAS[pieza]], "explicacion": None}
        for pieza, ok in p["detalle"].items() if not ok
    ] + [
        {"tipo": "caso", "tema": TEMA_CASOS[n], "titulo": CASOS[n]["titulo"],
         "tu_respuesta": CASOS[n]["opciones"][casos[n]], "correcta": CASOS[n]["opciones"][CASOS[n]["correcta"]],
         "explicacion": CASOS[n]["explicacion"]}
        for n in sorted(revisados) if not revisados[n]["correcta"]
    ]
    return {
        "parejas": p["correctas"], "casos": aciertos_casos, "puntos": puntos, "total": total,
        "porcentaje": porcentaje, "nivel": nivel, "mensaje": mensaje,
        "siguiente_nivel": {"nombre": siguiente[1], "minimo": siguiente[0]} if siguiente else None,
        "temas": temas, "fuerte": ordenados[0]["id"], "a_reforzar": ordenados[-1]["id"] if ordenados[-1]["porcentaje"] < 100 else None,
        "repaso": repaso,
    }
