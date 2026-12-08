"""Módulo 4 · Ambientes: calcula lo que necesita un lugar, arma una propuesta que respete el presupuesto
elegido y compara contra el equipo que armó la persona."""

from catalogo.escenarios import (
    COSTO_BASE, CRITICIDADES, DATOS, ESCENARIOS, FORMATOS, INTENSIDADES, MOVILIDAD, OPCIONES, PRESUPUESTOS, RECURSOS,
)
from servicios import EntradaInvalida

_POR_ID = {e["id"]: e for e in ESCENARIOS}
_MAXIMO = {r: max(OPCIONES[r]) for r in OPCIONES}
# Fuera de un centro de datos no tiene sentido pasar de estos niveles (32 núcleos de servidor, RAM ECC, etc.)
_TOPE_ESCRITORIO = {"cpu": 4, "ram": 3, "almacenamiento": 4, "gpu": 4, "red": 3, "proteccion": 3}
_RECORTE = ["proteccion", "gpu", "almacenamiento", "red", "ram", "cpu"]


def _en_frase(nombre: str) -> str:
    return nombre if nombre.split()[0].isupper() else nombre[0].lower() + nombre[1:]


def catalogo() -> dict:
    return {
        "escenarios": [
            {"id": e["id"], "nombre": e["nombre"], "descripcion": e["descripcion"],
             "presupuestos": e["presupuestos"], "formato": e["formato"]}
            for e in ESCENARIOS
        ],
        "recursos": RECURSOS,
        "opciones": {r: [{"nivel": n, "nombre": o[0], "precio": o[1]} for n, o in niveles.items()] for r, niveles in OPCIONES.items()},
        "formatos": {k: {"nombre": v[0], "precio": v[1], "nota": v[2]} for k, v in FORMATOS.items()},
        "costo_base": COSTO_BASE,
        "intensidades": INTENSIDADES,
        "criticidades": CRITICIDADES,
        "datos": DATOS,
        "movilidad": MOVILIDAD,
        "presupuestos": PRESUPUESTOS,
    }


def costo(equipo: dict) -> int:
    return COSTO_BASE + FORMATOS[equipo["formato"]][1] + sum(OPCIONES[r][equipo[r]][1] for r in RECURSOS)


def _requerido(esc: dict, intensidad: str, criticidad: str, datos: str, movilidad: str) -> tuple[dict, list[str]]:
    req = dict(esc["base"])
    motivos = []
    servidor = esc["id"] == "centro_datos"
    if intensidad == "media":
        req["cpu"] += 1
        req["ram"] += 1
        motivos.append("La intensidad media pide un nivel más de procesador y de memoria.")
    elif intensidad == "pesada":
        req["cpu"] += 2 if not servidor else 1
        req["ram"] += 1
        req["almacenamiento"] += 1
        if not servidor:
            req["gpu"] = 3
            motivos.append("El trabajo pesado (simulación, video, CAD) necesita GPU dedicada y más núcleos.")
        else:
            motivos.append("Muchos usuarios a la vez piden más núcleos, memoria y discos.")
    if criticidad == "media":
        req["proteccion"] = max(req["proteccion"], 2)
        motivos.append("Si un apagón interrumpe el trabajo, hace falta al menos un no-break.")
    elif criticidad == "alta":
        req["proteccion"] = max(req["proteccion"], 4 if servidor else 3)
        motivos.append("Como una falla cuesta dinero o información, se duplican los discos.")
    if datos == "local":
        req["almacenamiento"] += 1
        motivos.append("Los datos viven en el equipo, así que se necesita más espacio.")
    elif datos == "nube":
        req["red"] += 1
        motivos.append("Con los datos en la nube, la red es lo que más importa.")
    tope = _MAXIMO if servidor else _TOPE_ESCRITORIO
    req = {r: min(v, tope[r]) for r, v in req.items()}

    formato = esc["formato"]
    if movilidad == "movil" and not servidor:
        formato = "laptop"
        motivos.append("Como se mueve de lugar, el formato debe ser laptop.")
    req["formato"] = formato
    return req, motivos


def _proponer(esc: dict, req: dict, rango: list[int]) -> tuple[dict, list[str], list[str]]:
    """Devuelve (propuesta, notas, sacrificios). La propuesta nunca pasa del máximo del presupuesto."""
    propuesta = dict(req)
    notas, sacrificios = [], []
    completo = costo(propuesta)
    if completo > rango[1]:
        # No alcanza: se recorta lo menos importante, un nivel a la vez, hasta caber
        for recurso in _RECORTE * 4:
            if costo(propuesta) <= rango[1]:
                break
            if propuesta[recurso] > 1:
                propuesta[recurso] -= 1
                if recurso not in sacrificios:
                    sacrificios.append(recurso)
        if costo(propuesta) > rango[1]:
            notas.append("Ni recortando se llega a este presupuesto; esta es la opción más barata posible.")
        notas.append(f"Lo que este lugar necesita completo cuesta unos ${completo:,}. Para respetar tu presupuesto "
                     f"se recortó: {', '.join(_en_frase(RECURSOS[r]) for r in sacrificios)}.")
        return propuesta, notas, sacrificios
    tope = _MAXIMO if esc["id"] == "centro_datos" else _TOPE_ESCRITORIO
    mejorados = []
    for recurso in esc["prioridad"]:
        if propuesta[recurso] >= tope[recurso]:
            continue
        intento = {**propuesta, recurso: propuesta[recurso] + 1}
        if costo(intento) <= rango[1]:
            propuesta = intento
            mejorados.append(_en_frase(RECURSOS[recurso]))
    if mejorados:
        notas.append(f"Como el presupuesto alcanza, se mejoró un nivel lo que más aprovecha este lugar: {', '.join(mejorados)}.")
    if costo(propuesta) < rango[0]:
        notas.append("La propuesta queda por debajo del presupuesto: no hace falta gastar más para estas necesidades.")
    return propuesta, notas, sacrificios


def _estado(tuyo: int, necesita: int) -> str:
    if tuyo < necesita:
        return "falta"
    if tuyo == necesita:
        return "justo"
    if tuyo == necesita + 1:
        return "margen"
    return "sobra"


def evaluar(escenario: str, intensidad: str, criticidad: str, datos: str, movilidad: str,
            presupuesto: str, mi_equipo: dict) -> dict:
    if escenario not in _POR_ID:
        raise EntradaInvalida("Elige un ambiente de servicio.")
    for valor, catalogo_valido, mensaje in [
        (intensidad, INTENSIDADES, "Indica qué tan pesado es el trabajo."),
        (criticidad, CRITICIDADES, "Indica qué pasa si el equipo se apaga."),
        (datos, DATOS, "Indica dónde se guardan los datos."),
        (movilidad, MOVILIDAD, "Indica si el equipo se mueve."),
        (presupuesto, PRESUPUESTOS, "Elige un presupuesto: bajo, medio o alto."),
    ]:
        if valor not in catalogo_valido:
            raise EntradaInvalida(mensaje)
    if not isinstance(mi_equipo, dict) or mi_equipo.get("formato") not in FORMATOS:
        raise EntradaInvalida("Elige el formato de tu equipo.")
    for r in RECURSOS:
        if mi_equipo.get(r) not in OPCIONES[r]:
            raise EntradaInvalida(f"Elige una opción de {RECURSOS[r].lower()} para tu equipo.")

    esc = _POR_ID[escenario]
    rango = esc["presupuestos"][presupuesto]
    req, motivos = _requerido(esc, intensidad, criticidad, datos, movilidad)
    propuesta, notas, sacrificios = _proponer(esc, req, rango)
    tuyo = {k: mi_equipo[k] for k in ["formato", *RECURSOS]}

    filas = []
    ajuste = 100
    for r, nombre in RECURSOS.items():
        estado = _estado(tuyo[r], req[r])
        if estado == "falta":
            ajuste -= 15 * (req[r] - tuyo[r])
            mensaje = f"Te falta: elegiste {OPCIONES[r][tuyo[r]][0]} y este lugar necesita al menos {OPCIONES[r][req[r]][0]}."
        elif estado == "sobra":
            ajuste -= 5
            mensaje = f"Te sobra: {OPCIONES[r][tuyo[r]][0]} es mucho más de lo necesario; podrías ahorrar."
        elif estado == "margen":
            mensaje = "Bien: cubre lo necesario y deja un poco de margen."
        else:
            mensaje = "Justo lo que se necesita."
        filas.append({
            "recurso": r, "nombre": nombre, "estado": estado, "mensaje": mensaje,
            "necesita": OPCIONES[r][req[r]][0], "tuyo": OPCIONES[r][tuyo[r]][0], "propuesta": OPCIONES[r][propuesta[r]][0],
            "nivel_necesita": req[r], "nivel_tuyo": tuyo[r], "nivel_propuesta": propuesta[r], "nivel_max": _MAXIMO[r],
        })

    pedido, elegido = req["formato"], tuyo["formato"]
    if elegido == pedido:
        estado_f, mensaje_f = "justo", FORMATOS[pedido][2]
    elif pedido in ("laptop", "rack"):
        estado_f = "falta"
        mensaje_f = f"Este lugar necesita {FORMATOS[pedido][0].lower()}: {FORMATOS[pedido][2][0].lower()}{FORMATOS[pedido][2][1:]}"
        ajuste -= 10
    elif elegido == "rack":
        estado_f, mensaje_f = "sobra", "Un servidor de rack es demasiado para este lugar."
        ajuste -= 5
    else:
        estado_f = "margen"
        mensaje_f = f"Funciona, aunque lo más común aquí es {FORMATOS[pedido][0].lower()}."
    filas.insert(0, {
        "recurso": "formato", "nombre": "Formato", "estado": estado_f, "mensaje": mensaje_f,
        "necesita": FORMATOS[pedido][0], "tuyo": FORMATOS[elegido][0], "propuesta": FORMATOS[propuesta["formato"]][0],
    })

    costo_tuyo = costo(tuyo)
    costo_propuesta = costo(propuesta)
    if costo_tuyo > rango[1]:
        estado_presupuesto = "encima"
        ajuste -= 15
    elif costo_tuyo < rango[0]:
        estado_presupuesto = "debajo"
    else:
        estado_presupuesto = "dentro"
    ajuste = max(0, min(100, ajuste))

    faltan = [_en_frase(f["nombre"]) for f in filas if f["estado"] == "falta"]
    if not faltan and estado_presupuesto != "encima":
        veredicto = "¡Tu equipo sirve para este lugar!"
    elif faltan:
        veredicto = f"A tu equipo le falta: {', '.join(faltan)}."
    else:
        veredicto = "Tu equipo cumple, pero se pasa del presupuesto elegido."

    return {
        "escenario": esc["nombre"],
        "presupuesto": {"nivel": PRESUPUESTOS[presupuesto], "min": rango[0], "max": rango[1], "estado": estado_presupuesto},
        "motivos": motivos,
        "notas_propuesta": notas,
        "filas": filas,
        "costo_tuyo": costo_tuyo,
        "costo_propuesta": costo_propuesta,
        "propuesta_en_presupuesto": costo_propuesta <= rango[1],
        "propuesta": propuesta,
        "sacrificios": [RECURSOS[r] for r in sacrificios],
        "ajuste": ajuste,
        "veredicto": veredicto,
        "arquitectura": esc["arquitectura"],
        "perifericos": esc["perifericos"],
    }
