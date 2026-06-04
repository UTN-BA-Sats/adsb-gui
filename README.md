# CubeSat GUI

Interfaz web para visualizar rutas de vuelos asociadas al proyecto CubeSat. La aplicacion usa Flask para levantar el servidor, Pandas para leer los datos desde un archivo CSV y Leaflet para mostrar las trayectorias sobre un mapa.

## Estructura del proyecto

```text
GUI/
├── app.py
├── data/
│   └── flights.csv
├── static/
│   ├── main.js
│   └── style.css
├── templates/
│   ├── error_404.html
│   └── index.html
├── .gitignore
├── requirements.txt
└── README.md
```

## Requisitos

- Python 3
- pip

## Instalacion

Desde la raiz del proyecto, primero crear un entorno virtual. Esto sirve para instalar las librerias del proyecto sin mezclarlas con las librerias globales de la computadora:

```bash
python3 -m venv .venv
```

Activar el entorno virtual:

```bash
source .venv/bin/activate
```

Instalar las librerias necesarias usando el archivo `requirements.txt`:

```bash
pip install -r requirements.txt
```

Ese comando instala las dos librerias principales del proyecto:

- Flask
- pandas

## Como ejecutar el proyecto

Con el entorno virtual activado, correr:

```bash
python app.py
```

La aplicacion queda disponible en:

```text
http://127.0.0.1:5001
```

## Datos

El archivo `data/flights.csv` contiene los vuelos que se muestran en el mapa. Debe incluir estas columnas:

```text
flight_id,timestamp,origin,destination,latitude,longitude
```
