# Ejecución del proyecto sin Docker

El proyecto tiene dos aplicaciones:
- `back/`: API construida con FastAPI (Python) y SQLite.
- `front/`: interfaz web hecha con Vite + React (Node con pnpm).

## Prerrequisitos backend
Sobre root:
```bash
python -m pip install -r requirements.txt
python back/scripts/seed_sqlite.py
```
El script `seed_sqlite.py` genera la base de datos en `back/data/app.db` a partir de los datos que están en en `back/seed_data/`.

## Correr backend
```bash
cd back
uvicorn app:app --port 8000 --reload
```
El backend estará disponible en `http://localhost:8000`. Una previsualización de sus endpoints estarán disponibles en `http://localhost:8000/docs`

Nota importante: el front tiene quemado el puerto del que va a consumir a ser el 8000.

## Correr frontend
```bash
cd front
pnpm install            
pnpm dev
```
La interfaz estará disponible en `http://localhost:5173`, y consumirá del back en puerto 8000.

Nota importante: el CORS del backend está configurado para permitir únicamente peticiones del puerto 5173.

## Script en bash
En el root hay un archivo `run-local.sh`. Este puede ser usado para reproducir los pasos anteriores de forma automática.
