from fastapi import FastAPI, Body
import modelo
import controlador


app = FastAPI()
modelo.crear_tablas()

@app.post("/paseadores")
def crear_paseador(datos:dict = Body()):
    return controlador.crear_paseador(datos)

@app.get("/paseadores")
def consulta_paseadores():
    return controlador.consultar_paseadores_controlador()

@app.get("/paseadores/{nombre}")
def consultar_paseador(nombre: str):
    return controlador.consultar_paseador_controlador(nombre)

@app.put("/paseadores/{id}")
def actualizar_paseador(id:int, datos:dict=Body()):
    controlador.actualizar_paseador_controlador(id,datos)

@app.delete("/paseadores/{id}")
def eliminar_paseador(id:int):
    return controlador.eliminar_paseador_controlador(id)

#mascotas

@app.post("/macotas")
def crear_mascota(datos:dict = Body()):
    return controlador.crear_paseador(datos)

@app.get("/mascotas")
def consulta_macotas():
    return controlador.consultar_mascotas_controlador()

@app.get("/macotas/{nombre}")
def consultar_macota(nombre: str):
    return controlador.consultar_mascota_controlador(nombre)

@app.put("/mascotas/{id}")
def actualizar_mascota(id:int, datos:dict=Body()):
    controlador.actualizar_mascota_controlador(id,datos)

@app.delete("/macotas/{id}")
def eliminar_mascota(id:int):
    return controlador.eliminar_mascota_controlador(id)


#citas

@app.post("/citas")
def crear_citas(datos:dict = Body()):
    return controlador.guarda_cita_controlador(datos)


@app.get("/citas")
def consultar_citas():
    return controlador.consulta_citas_controlador()

@app.get("/citas/{id}")
def consultar_cita(id:int):
    return controlador.consultar_cita_controlador(id)

app.add_middleware(CORSMiddleware,allow_origins=["*"],allow_methods=["*"],allow_headers=["*"])

#tarea hacer  actualizar y eliminar 