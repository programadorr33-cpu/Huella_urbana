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

## Despliegue en Render

El archivo `render.yaml` configura un servicio web para la pagina y la API. La aplicacion usa SQLite en un disco persistente y genera una clave `ADMIN_PASSWORD` al crear el servicio.

Desde Render, crea un Blueprint conectado a este repositorio y revisa el plan y el almacenamiento antes de confirmar. En local, copia `.env.example` como `.env` y cambia la clave. El archivo `.env` esta excluido de Git.

El panel se abre en `/admin.html`; el sitio principal en `/`.
