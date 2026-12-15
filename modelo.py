import sqlite3


def conectar():
    conexion = sqlite3.connect("paseadores.db")
    conexion.row_factory = sqlite3.Row
    return conexion


def crear_tablas():
    conexion = conectar()
    conexion.execute("""
        CREATE TABLE IF NOT EXISTS paseadores (
            id       INTEGER PRIMARY KEY AUTOINCREMENT,
            nombre   TEXT    NOT NULL,
            telefono TEXT    NOT NULL,
            zona     TEXT    NOT NULL,
            precio   INTEGER NOT NULL
        )
    """)


    conexion.execute("""
        CREATE TABLE IF NOT EXISTS mascotas (
            id     INTEGER PRIMARY KEY AUTOINCREMENT,
            nombre TEXT    NOT NULL,
            raza   TEXT    NOT NULL,
            edad   INTEGER NOT NULL,
            dueno  TEXT    NOT NULL
      )
    """)
    conexion.execute("""
        CREATE TABLE IF NOT EXISTS citas (
            id          INTEGER PRIMARY KEY AUTOINCREMENT,
            mascota_id  INTEGER NOT NULL,
            paseador_id INTEGER NOT NULL,
            fecha       TEXT    NOT NULL,
            estado      TEXT    NOT NULL DEFAULT 'pendiente',
            FOREIGN KEY (mascota_id)  REFERENCES mascotas(id),
            FOREIGN KEY (paseador_id) REFERENCES paseadores(id)
        )
    """)
    conexion.close()



def guardar_paseador(nombre,telefono,zona,precio):
    conexion=conectar()
    cursor= conexion.execute("INSERT INTO paseadores(nombre,telefono,zona,precio) VALUES(?,?,?,?)",
    (nombre,telefono,zona,precio))
    conexion.commit()
    conexion.close()
    return cursor.lastrowid


def consultar_pasead):ores_modelo(
    conexion=conectar()
    registro_paseadores=conexion.execute("SELECT * FROM  paseadores").fetchall()
    conexion.close()
    lista_paseadores=[]
    for rp in registro_paseadores:
        lista_paseadores.append(dict(rp))
    return lista_paseadores


def consultar_paseador_modelo(nombre):
    conexion=conectar()
    registro_paseador=conexion.execute("SELECT * FROM paseadores WHERE nombre = ?",
                                       (nombre,)).fetchone()
    conexion.close()
    if registro_paseador is None:
        return None
    return dict(registro_paseador)

def actualizar_paseador_modelo(id,nombre,telefono,zona,precio):
    conexion=conectar()
    conexion.execute("UPDATE paseadores SET nombre=?,telefono=?,zona=?,precio=? WHERE id=?",
                     (nombre,telefono,zona,precio,id))

    conexion.commit()
    conexin.oclose()

def eliminar_paseador_modelo(id):
    conexion=conectar()
    conexion.execute("DELETE FROM citas WHERE paseador_id=?",
                     (id,))
    conexion.execute("DELETE FROM paseadores WHERE id=?",
                         (id,))
    conexion.commit()
    conexion.close()

#MASCOTAS

def guardar_mascota(nombre,raza,edad,dueno,):
    conexion=conectar()
    cursor= conexion.execute("INSERT INTO mas(nombre,telefono,zona,precio) VALUES(?,?,?,?)",
    (nombre,telefono,zona,precio))
    conexion.commit()
    conexion.close()
    return cursor.lastrowid

def consultar_pasead):ores_modelo(

def consultar_mascota_modelo(nombre):
    conexion=conectar()
    registro_mascota=conexion.execute("SELECT * FROM mascota WHERE nombre = ?",
                                       (nombre,)).fetchone()
    conexion.close()
    if registro_mascota is None:
        return None
    return dict(registro_mascota)

def actualizar_mascota_modelo(id,nombre,raza,edad,dueno):
    conexion=conectar()
    conexion.execute("UPDATE mascota SET nombre=?,raza=?,edad=?,dueno=? WHERE id=?",
                     (nombre,raza,edad,dueno,id))

    conexion.commit()
    conexin.oclose()

def eliminar_mascota_modelo(id):
    conexion=conectar()
    conexion.execute("DELETE FROM citas WHERE mascota_id=?",
                     (id,))
    conexion.execute("DELETE FROM mascota WHERE id=?",
                         (id,))
    conexion.commit()
    conexion.close()

    #modelo

def guardar_cita_modelo(mascota_id,paseador_id,fecha):
    conexion=conectar()
    cursor= conexion.execute("INSERT INTO citas(mascota_id,paseador_id,fecha) VALUES(?,?,?)",
    (mascota_id,paseador_id,fecha))
    conexion.commit()
    conexion.close()
    return cursor.lastrowid


def consultar_citas_modelo():
    conexion=conectar()
    registro_citas=conexion.execute("""
                    SELECT citas.id,citas.fecha,citas.estado,
                            mascotas.nombre As mascota,
                            mascotas.dueno As dueno,
                            paseadores,nombre As paseador
                    FROM  citas
                    JOIN mascotas ON citas.mascotas_id = mascotas.id
                    JOIN paseador ON citas.paseador_id= paseadores.id """).fetchall()
    conexion.close()
    lista_citas=[]
    for rm in registro_citas:
        lista_citas.append(dict(rm))
    return lista_citas   

    def consultar_cita_modelo(cita_id):
    conexion=conectar()
    registro_cita=conexion.execute("SELECT * FROM citas WHERE id = ?",
                                       (cita_id,)).fetchone()
    conexion.close()
    if registro_cita is None:
        return None
    return dict(registro_cita)