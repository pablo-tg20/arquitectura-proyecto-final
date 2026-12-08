"""Módulo 2 · Chipset: mapa de buses y simulación de tráfico compartido en el enlace del chipset."""

from catalogo.placa import ACTIVIDADES, BUSES, CONTROLADORES, DIRECTOS, ENLACE_CHIPSET, NODOS
from servicios import EntradaInvalida

_NOMBRE = {n["id"]: n["nombre"] for n in NODOS}
_ACTIVIDAD = {a["id"]: a for a in ACTIVIDADES}


def mapa() -> dict:
    nodos = []
    for n in NODOS:
        lineas = []
        for b in BUSES:
            if n["id"] in (b["a"], b["b"]):
                otro = b["b"] if b["a"] == n["id"] else b["a"]
                lineas.append({"id": otro, "nombre": _NOMBRE[otro], "bus": b["nombre"], "ancho_banda": b["ancho_banda"]})
        nodos.append({**n, "lineas": lineas})
    return {
        "nodos": nodos,
        "buses": [{**b, "id": f"{b['a']}-{b['b']}"} for b in BUSES],
        "controladores": CONTROLADORES,
        "actividades": ACTIVIDADES,
        "enlace": ENLACE_CHIPSET,
    }


def _repartir(demandas: dict[str, float], capacidad: float) -> dict[str, float]:
    """Reparto justo: quien pide poco recibe todo; lo que sobra se divide entre los que piden más."""
    asignado = {}
    pendientes = sorted(demandas.items(), key=lambda par: par[1])
    restante = capacidad
    while pendientes:
        parte = restante / len(pendientes)
        actividad, demanda = pendientes[0]
        if demanda <= parte:
            asignado[actividad] = demanda
            restante -= demanda
            pendientes.pop(0)
        else:
            for actividad, _ in pendientes:
                asignado[actividad] = parte
            break
    return asignado


def trafico(activas: list[str]) -> dict:
    activas = list(dict.fromkeys(activas or []))
    if not activas:
        raise EntradaInvalida("Enciende al menos una actividad.")
    if any(a not in _ACTIVIDAD for a in activas):
        raise EntradaInvalida("Alguna actividad no existe.")

    demandas = {a: _ACTIVIDAD[a]["demanda"] for a in activas}
    total = sum(demandas.values())
    asignado = _repartir(demandas, ENLACE_CHIPSET)
    saturado = total > ENLACE_CHIPSET

    detalle = []
    for a in activas:
        act = _ACTIVIDAD[a]
        recibe = asignado[a]
        detalle.append({
            "id": a, "nombre": act["nombre"], "nodo": act["nodo"], "controlador": _NOMBRE[act["nodo"]],
            "pide": act["demanda"], "recibe": round(recibe, 3),
            "porcentaje": round(recibe * 100 / act["demanda"]),
            "frenada": recibe < act["demanda"] - 1e-9,
        })

    uso = min(total / ENLACE_CHIPSET, 1)
    if saturado:
        frenadas = [f"«{d['nombre']}»" for d in detalle if d["frenada"]]
        mensaje = (f"El enlace se llenó: se pidieron {total:.2f} GB/s y solo caben {ENLACE_CHIPSET} GB/s. "
                   f"Se frena lo que más pide: {', '.join(frenadas)}.")
    elif uso > 0.6:
        mensaje = "El enlace va bastante ocupado, pero todavía alcanza para todas las actividades."
    else:
        mensaje = "El enlace va holgado: cada actividad recibe todo lo que pide."

    return {
        "enlace": ENLACE_CHIPSET,
        "total_pedido": round(total, 3),
        "uso_porcentaje": round(uso * 100),
        "saturado": saturado,
        "actividades": detalle,
        "mensaje": mensaje,
        "directos": DIRECTOS,
    }
