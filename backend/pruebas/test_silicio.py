"""Pruebas de Silicio. Ejecutar desde backend/:  python -m pytest -q"""

import sys
from pathlib import Path

import pytest
from fastapi.testclient import TestClient

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))

from app import app  # noqa: E402
from catalogo.dispositivos import DISPOSITIVOS  # noqa: E402
from catalogo.piezas import PIEZAS  # noqa: E402
from catalogo.placa import ACTIVIDADES, BUSES, NODOS  # noqa: E402
from catalogo.reactivos import CASOS, PAREJAS  # noqa: E402
from servicios import EntradaInvalida, buses, escenarios, evaluacion, explorador, programas  # noqa: E402

api = TestClient(app)


# ---------- Datos coherentes ----------
def test_cada_dispositivo_describe_todas_las_piezas():
    ids = {p["id"] for p in PIEZAS}
    for d in DISPOSITIVOS:
        assert set(d["piezas"]) == ids, d["id"]


def test_buses_y_actividades_usan_nodos_existentes():
    nodos = {n["id"] for n in NODOS}
    assert all(b["a"] in nodos and b["b"] in nodos for b in BUSES)
    assert all(a["nodo"] in nodos for a in ACTIVIDADES)


# ---------- Módulo 1 ----------
def test_laptop_no_tiene_disco_extra():
    d = explorador.ver_dispositivo("laptop_ligera")
    assert "hdd" in d["ausentes"]
    assert all("hdd" not in p["comunica_con"] for p in d["piezas"])


def test_ficha_trae_modelo_del_aparato():
    f = explorador.ficha("servidor_rack", "ram")
    assert "ECC" in f["modelo"] and f["dispositivo"] == "Servidor de rack"


def test_ficha_de_pieza_ausente():
    with pytest.raises(EntradaInvalida):
        explorador.ficha("consola_portatil", "hdd")


def test_busqueda_ignora_acentos_y_usa_modelo():
    assert "gpu" in explorador.buscar("torre_gamer", "grafico")["ids"]
    assert "ram" in explorador.buscar("servidor_rack", "ecc")["ids"]


def test_clasificacion_arm_es_risc():
    assert explorador.ver_dispositivo("laptop_ligera")["arquitectura"]["isa"] == "RISC"


# ---------- Módulo 2 ----------
def test_trafico_holgado():
    r = buses.trafico(["camara", "musica", "descarga"])
    assert not r["saturado"] and all(a["porcentaje"] == 100 for a in r["actividades"])


def test_trafico_saturado_frena_lo_mas_pesado():
    r = buses.trafico(["copia_m2", "memoria_usb", "ssd_sata", "camara"])
    assert r["saturado"] and r["uso_porcentaje"] == 100
    por_id = {a["id"]: a for a in r["actividades"]}
    assert por_id["camara"]["porcentaje"] == 100
    assert por_id["copia_m2"]["frenada"]
    assert sum(a["recibe"] for a in r["actividades"]) == pytest.approx(7.9, abs=0.01)


@pytest.mark.parametrize("activas", [[], ["inventada"]])
def test_trafico_valida(activas):
    with pytest.raises(EntradaInvalida):
        buses.trafico(activas)


# ---------- Módulo 3 ----------
def test_comparar_minimo_tres_distintas():
    with pytest.raises(EntradaInvalida):
        programas.comparar(["oficina", "oficina", "video"])


def test_comparar_detecta_limites():
    r = programas.comparar(["videojuegos", "oficina", "simulacion"])
    juego = next(a for a in r["aplicaciones"] if a["id"] == "videojuegos")
    assert juego["dominante"] == "gpu"
    assert r["mas_exige"]["cpu"] == "simulacion"
    oficina = next(a for a in r["aplicaciones"] if a["id"] == "oficina")
    assert all(l["estado"] == "holgado" for l in oficina["lecturas"])


# ---------- Módulo 4 ----------
EQUIPO = {"formato": "minipc", "cpu": 2, "ram": 2, "almacenamiento": 2, "gpu": 1, "red": 2, "proteccion": 1}


@pytest.mark.parametrize("presupuesto", ["bajo", "medio", "alto"])
@pytest.mark.parametrize("escenario", ["hogar", "oficina", "laboratorio", "centro_datos", "comercio", "escuela"])
def test_propuesta_nunca_pasa_del_presupuesto(escenario, presupuesto):
    r = escenarios.evaluar(escenario, "pesada", "alta", "local", "fijo", presupuesto, EQUIPO)
    assert r["costo_propuesta"] <= r["presupuesto"]["max"]


def test_presupuesto_bajo_avisa_recortes():
    r = escenarios.evaluar("laboratorio", "pesada", "alta", "local", "fijo", "bajo", EQUIPO)
    assert r["sacrificios"] and "recortó" in r["notas_propuesta"][-1]


def test_comparacion_marca_faltantes_y_formato():
    r = escenarios.evaluar("escuela", "ligera", "baja", "nube", "movil", "medio", EQUIPO)
    por = {f["recurso"]: f for f in r["filas"]}
    assert por["formato"]["estado"] == "falta"  # se mueve: necesita laptop
    assert r["ajuste"] < 100


def test_equipo_que_sobra():
    grande = {**EQUIPO, "cpu": 4, "ram": 3, "gpu": 4}
    r = escenarios.evaluar("comercio", "ligera", "baja", "nube", "fijo", "medio", grande)
    assert any(f["estado"] == "sobra" for f in r["filas"])
    assert r["presupuesto"]["estado"] == "encima"


def test_ambientes_valida():
    with pytest.raises(EntradaInvalida):
        escenarios.evaluar("hogar", "ligera", "baja", "nube", "fijo", "carisimo", EQUIPO)
    with pytest.raises(EntradaInvalida):
        escenarios.evaluar("hogar", "ligera", "baja", "nube", "fijo", "bajo", {**EQUIPO, "cpu": 9})


def test_arquitecturas_todas():
    assert len(explorador.arquitecturas()) == 5


# ---------- Módulo 5 ----------
def test_actividades_no_revelan_respuestas():
    a = evaluacion.actividades()
    assert all("correcta" not in c and "explicacion" not in c for c in a["casos"])


def test_parejas_no_repetidas():
    with pytest.raises(EntradaInvalida):
        evaluacion.revisar_parejas({p: "f_ejecuta" for p in PAREJAS})


def test_resultado_perfecto():
    r = evaluacion.resultado(dict(PAREJAS), {i: c["correcta"] for i, c in enumerate(CASOS)})
    assert r["porcentaje"] == 100 and r["nivel"].startswith("Arquitect")


# ---------- API ----------
def test_api_error_legible():
    r = api.post("/api/aplicaciones/comparar", json={"ids": ["oficina"]})
    assert r.status_code == 422 and "al menos" in r.json()["error"]


def test_api_formato_incorrecto():
    r = api.post("/api/evaluacion/caso", json={"caso": "uno", "opcion": 1})
    assert r.status_code == 422 and "caso" in r.json()["error"]


def test_api_dispositivo_inexistente():
    assert api.get("/api/dispositivos/tostadora").status_code == 422


def test_resultado_desglose_y_repaso():
    from catalogo.reactivos import TEMA_CASOS
    casos = {i: c["correcta"] for i, c in enumerate(CASOS)}
    casos[3] = (CASOS[3]["correcta"] + 1) % len(CASOS[3]["opciones"])  # falla el caso del chipset
    r = evaluacion.resultado(dict(PAREJAS), casos)
    temas = {t["id"]: t for t in r["temas"]}
    assert sum(t["total"] for t in r["temas"]) == r["total"]
    assert temas["chipset"]["aciertos"] == temas["chipset"]["total"] - 1
    assert r["a_reforzar"] == "chipset"
    assert len(r["repaso"]) == 1 and r["repaso"][0]["tema"] == TEMA_CASOS[3]
    assert r["siguiente_nivel"] is None or r["siguiente_nivel"]["minimo"] > r["porcentaje"]


def test_resultado_perfecto_sin_repaso():
    r = evaluacion.resultado(dict(PAREJAS), {i: c["correcta"] for i, c in enumerate(CASOS)})
    assert r["repaso"] == [] and r["a_reforzar"] is None and r["siguiente_nivel"] is None
