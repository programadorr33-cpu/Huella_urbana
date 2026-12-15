from fastapi import HTTPException,sqlite3
import modelo
import sqlite3

def revisar(datos,campos):
    for campo in campos:
        if campo not in datos:
            raise HTTPException(status_code=400, detail="No hay información "+campo)

def crear_paseador(datos):
    revisar(datos, ["nombre","telefono","zona","precio"])

    nuevo_id=modelo.guardar_paseador(datos["nombre"],datos["telefono"],datos["zona"],datos["precio"])
    return {"mensaje":"Se creo el registro de forma correcta","id":nuevo_id}

def consultar_paseadores_controlador():
    return modelo.consultar_paseadores_modelo()


def consultar_paseador_controlador(nombre):
    paseador= modelo.consultar_paseador_modelo(nombre)
    if paseador is None:
        raise HTTPException(status_code=404, detail= "El paseador no se encontro an bd")
    return paseador

def actualizar_paseador_controlador(id, datos):
    revisar(datos,["nombre","telefono","zona","precio"])
    modelo.actualizar_paseador_modelo(id,datos,["nombre"],datos["telefono"],datos["zona"],datos["precio"])
    return {"mensaje":"Datos actualizados"}

def eliminar_paseador_controlador(id):
    modelo.eliminar_paseador_modelo(id)
    return{"mesaje": "Paseador eliminado"}

#mascotas

def crear_mascota(datos):
    revisar(datos, ["nombre","raza","edad","dueno"])

    nuevo_id=modelo.guardar_mascota(datos["nombre"],datos["raza"],edad["dueno"],)
    return {"mensaje":"Se creo el registro de forma correcta","id":nuevo_id}

def consultar_mascotas_controlador():
    return modelo.consultar_macotas_modelo()


def consultar_mascota_controlador(nombre):
    mascota= modelo.consultar_mascota_modelo(nombre)
    if paseador is None:
        raise HTTPException(status_code=404, detail= "El mascota no se encontro an bd")
    return mascotas

def actualizar_mascota_controlador(id, datos):
    revisar(datos,["nombre","raza","edad","dueno"])
    modelo.actualizar_mascota_modelo(id,datos,["nombre"],datos["raza"],datos["edad"],datos["dueno"])
    return {"mensaje":"Datos actualizados"}

def eliminar_mascota_controlador(id):
    modelo.eliminar_mascota_modelo(id)
    return{"mesaje": "mascota eliminado"}


#citas

def guarda_cita_controlador(datos):
    revisar(datos,["mascota_id,paseador_id,fecha"])
    nuevo_id=modelo.guardar_cita_modelo(datos["mascota_id"],datos["paseador_id"],datos["fecha"])
  except sqlite3.IntegrityError:
    raise HTTPException (status_code=400 ,detail="La mascota o el paseador no estan registrados")

  return{"mensaje":"Cita creada"}


def consulta_citas():
    return modelo.consultar_citas_modelo()


def consultar_cita_controlador(id):
    cita= modelo.consultar_cita_modelo(id)
    if cita is None:
        raise HTTPException(status_code=404, detail= "No exite cita con ese id")
    return cita