# Paseando tu mascota

Sitio web para el servicio de paseos en Bogota, conectado a una API FastAPI.

## Ejecutar la API

```powershell
py -m pip install -r requirements.txt
py -m uvicorn main:app --reload
```

La API queda en `http://127.0.0.1:8000`; la documentacion interactiva esta en `/docs`.

Abre `paseando-tu-mascota/index.html` en el navegador. Para listar paseadores, inscribirlos y guardar citas, deja la API ejecutandose.

La base SQLite se crea localmente y no se publica en el repositorio.

Para modificar o eliminar registros, abre `paseando-tu-mascota/admin.html` mientras la API esta activa.
