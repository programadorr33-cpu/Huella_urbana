from pathlib import Path
import sqlite3
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field

DB_PATH = Path(__file__).with_name("paseadores.db")
app = FastAPI()
app.add_middleware(CORSMiddleware, allow_origins=["*"], allow_methods=["*"], allow_headers=["*"])


def conectar():
    db = sqlite3.connect(DB_PATH)
    db.row_factory = sqlite3.Row
    db.execute("PRAGMA foreign_keys = ON")
    return db


def crear_tablas():
    with conectar() as db:
        db.executescript("""
        CREATE TABLE IF NOT EXISTS paseadores (
          id INTEGER PRIMARY KEY AUTOINCREMENT, nombre TEXT NOT NULL, telefono TEXT NOT NULL,
          zona TEXT NOT NULL, precio INTEGER NOT NULL);
        CREATE TABLE IF NOT EXISTS mascotas (
          id INTEGER PRIMARY KEY AUTOINCREMENT, nombre TEXT NOT NULL, raza TEXT NOT NULL,
          edad INTEGER NOT NULL, dueno TEXT NOT NULL);
        CREATE TABLE IF NOT EXISTS citas (
          id INTEGER PRIMARY KEY AUTOINCREMENT, mascota_id INTEGER NOT NULL, paseador_id INTEGER NOT NULL,
          fecha TEXT NOT NULL, estado TEXT NOT NULL DEFAULT 'pendiente',
          FOREIGN KEY (mascota_id) REFERENCES mascotas(id) ON DELETE CASCADE,
          FOREIGN KEY (paseador_id) REFERENCES paseadores(id) ON DELETE CASCADE);
        """)
        columnas = {fila["name"] for fila in db.execute("PRAGMA table_info(citas)")}
        nuevas_columnas = {
            "hora": "TEXT NOT NULL DEFAULT ''", "servicio": "TEXT NOT NULL DEFAULT ''",
            "telefono": "TEXT NOT NULL DEFAULT ''", "correo": "TEXT NOT NULL DEFAULT ''",
            "tipo_mascota": "TEXT NOT NULL DEFAULT ''", "tamano": "TEXT NOT NULL DEFAULT ''",
            "comentarios": "TEXT NOT NULL DEFAULT ''"
        }
        for nombre, tipo in nuevas_columnas.items():
            if nombre not in columnas:
                db.execute(f"ALTER TABLE citas ADD COLUMN {nombre} {tipo}")


class Paseador(BaseModel):
    nombre: str
    telefono: str
    zona: str
    precio: int = Field(ge=0)


class Mascota(BaseModel):
    nombre: str
    raza: str
    edad: int = Field(ge=0)
    dueno: str


class Cita(BaseModel):
    mascota_id: int
    paseador_id: int
    fecha: str
    estado: str = "pendiente"
    hora: str = ""
    servicio: str = ""


class ReservaWeb(BaseModel):
    dueno: str
    telefono: str
    correo: str
    nombre_mascota: str
    tipo_mascota: str
    tamano: str = ""
    servicio: str
    fecha: str
    hora: str
    comentarios: str = ""
    paseador_id: int


crear_tablas()


def filas(sql, valores=()):
    with conectar() as db:
        return [dict(r) for r in db.execute(sql, valores).fetchall()]


def fila(sql, valores=()):
    resultado = filas(sql, valores)
    return resultado[0] if resultado else None


def exigir(registro, entidad):
    if registro is None:
        raise HTTPException(404, f"{entidad} no encontrado")
    return registro


def guardar(sql, valores):
    try:
        with conectar() as db:
            cursor = db.execute(sql, valores)
            return cursor.lastrowid
    except sqlite3.IntegrityError as error:
        raise HTTPException(400, "La mascota o el paseador no están registrados") from error


@app.get("/paseadores")
def consultar_paseadores():
    return filas("SELECT * FROM paseadores ORDER BY id")


@app.post("/paseadores")
def crear_paseador(datos: Paseador):
    return {"id": guardar("INSERT INTO paseadores(nombre,telefono,zona,precio) VALUES(?,?,?,?)", tuple(datos.dict().values()))}


@app.get("/paseadores/{id}")
def consultar_paseador(id: int):
    return exigir(fila("SELECT * FROM paseadores WHERE id=?", (id,)), "Paseador")


@app.put("/paseadores/{id}")
def actualizar_paseador(id: int, datos: Paseador):
    consultar_paseador(id)
    with conectar() as db:
        db.execute("UPDATE paseadores SET nombre=?,telefono=?,zona=?,precio=? WHERE id=?", (*datos.dict().values(), id))
    return {"mensaje": "Paseador actualizado"}


@app.delete("/paseadores/{id}")
def eliminar_paseador(id: int):
    consultar_paseador(id)
    with conectar() as db:
        db.execute("DELETE FROM citas WHERE paseador_id=?", (id,))
        db.execute("DELETE FROM paseadores WHERE id=?", (id,))
    return {"mensaje": "Paseador eliminado"}


@app.get("/mascotas")
def consultar_mascotas():
    return filas("SELECT * FROM mascotas ORDER BY id")


@app.post("/mascotas")
def crear_mascota(datos: Mascota):
    return {"id": guardar("INSERT INTO mascotas(nombre,raza,edad,dueno) VALUES(?,?,?,?)", tuple(datos.dict().values()))}


@app.get("/mascotas/{id}")
def consultar_mascota(id: int):
    return exigir(fila("SELECT * FROM mascotas WHERE id=?", (id,)), "Mascota")


@app.put("/mascotas/{id}")
def actualizar_mascota(id: int, datos: Mascota):
    consultar_mascota(id)
    with conectar() as db:
        db.execute("UPDATE mascotas SET nombre=?,raza=?,edad=?,dueno=? WHERE id=?", (*datos.dict().values(), id))
    return {"mensaje": "Mascota actualizada"}


@app.delete("/mascotas/{id}")
def eliminar_mascota(id: int):
    consultar_mascota(id)
    with conectar() as db:
        db.execute("DELETE FROM citas WHERE mascota_id=?", (id,))
        db.execute("DELETE FROM mascotas WHERE id=?", (id,))
    return {"mensaje": "Mascota eliminada"}


@app.post("/reservas")
def crear_reserva_web(datos: ReservaWeb):
    try:
        with conectar() as db:
            mascota = db.execute(
                "INSERT INTO mascotas(nombre,raza,edad,dueno) VALUES(?,?,?,?)",
                (datos.nombre_mascota, datos.tipo_mascota, 0, datos.dueno)
            )
            cita = db.execute(
                """INSERT INTO citas(mascota_id,paseador_id,fecha,hora,servicio,telefono,correo,
                   tipo_mascota,tamano,comentarios) VALUES(?,?,?,?,?,?,?,?,?,?)""",
                (mascota.lastrowid, datos.paseador_id, datos.fecha, datos.hora, datos.servicio,
                 datos.telefono, datos.correo, datos.tipo_mascota, datos.tamano, datos.comentarios)
            )
            return {"id": cita.lastrowid, "estado": "pendiente", "mensaje": "Solicitud de paseo registrada"}
    except sqlite3.IntegrityError as error:
        raise HTTPException(400, "El paseador seleccionado ya no está disponible") from error


@app.get("/citas")
def consultar_citas():
    return filas("""SELECT c.id,c.mascota_id,c.paseador_id,c.fecha,c.estado,c.hora,c.servicio,c.tipo_mascota,c.tamano,
        m.nombre AS mascota,m.dueno AS dueno,p.nombre AS paseador
        FROM citas c JOIN mascotas m ON c.mascota_id=m.id
        JOIN paseadores p ON c.paseador_id=p.id ORDER BY c.id""")


@app.post("/citas")
def crear_cita(datos: Cita):
    nuevo_id = guardar(
        "INSERT INTO citas(mascota_id,paseador_id,fecha,estado,hora,servicio) VALUES(?,?,?,?,?,?)",
        (datos.mascota_id, datos.paseador_id, datos.fecha, datos.estado, datos.hora, datos.servicio)
    )
    return {"id": nuevo_id, "mensaje": "Cita creada"}


@app.get("/citas/{id}")
def consultar_cita(id: int):
    registro = fila(
        "SELECT id,mascota_id,paseador_id,fecha,estado,hora,servicio,tipo_mascota,tamano FROM citas WHERE id=?",
        (id,)
    )
    return exigir(registro, "Cita")


@app.put("/citas/{id}")
def actualizar_cita(id: int, datos: Cita):
    consultar_cita(id)
    guardar(
        "UPDATE citas SET mascota_id=?,paseador_id=?,fecha=?,estado=?,hora=?,servicio=? WHERE id=?",
        (datos.mascota_id, datos.paseador_id, datos.fecha, datos.estado, datos.hora, datos.servicio, id)
    )
    return {"mensaje": "Cita actualizada"}


@app.delete("/citas/{id}")
def eliminar_cita(id: int):
    consultar_cita(id)
    with conectar() as db:
        db.execute("DELETE FROM citas WHERE id=?", (id,))
    return {"mensaje": "Cita eliminada"}

