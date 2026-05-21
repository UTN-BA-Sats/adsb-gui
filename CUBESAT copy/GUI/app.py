from pathlib import Path
import pandas as pd
from flask import Flask, render_template

BASE_DIR = Path(__file__).resolve().parent
DATA_FILE = BASE_DIR / "data" / "flights.csv"

REQUIRED_COLUMNS = {
    "flight_id",
    "timestamp",
    "origin",
    "destination",
    "latitude",
    "longitude",
}

def validate_and_load_flights(csv_path):
    csv_path = Path(csv_path)

    if not csv_path.exists():
        raise FileNotFoundError("No existe el archivo")
    
    if not csv_path.is_file():
        raise ValueError("La ruta no es un archivo")

    dataframe = pd.read_csv(csv_path)

    if dataframe.empty:
         raise ValueError("El archivo esta vacio")
    
    if not all(col in dataframe.columns for col in REQUIRED_COLUMNS):
            raise ValueError("Faltan columnas obligatorias")

    return dataframe

def build_coordinate(row):
    return {
        "timestamp": row["timestamp"],
        "latitude": row["latitude"],
        "longitude": row["longitude"],
    }


def prepare_flights(dataframe):
    # Ordenamos primero para que cada vuelo conserve sus puntos en secuencia temporal
    sorted_dataframe = dataframe.sort_values(
        ["flight_id", "timestamp"],ascending=[True, True],
    )

    flight_data = []

    for flight_id, flight_group in sorted_dataframe.groupby("flight_id"):

        first_row = flight_group.iloc[0]

        coordinates =[
            build_coordinate(row)
            for _, row in flight_group.iterrows()
            ]

        flight = {
            "flight_id": flight_id,
            "origin": first_row["origin"],
            "destination": first_row["destination"],
            "coordinates": coordinates,
        }

        flight_data.append(flight)

    return flight_data


app = Flask(__name__)

@app.route("/")
def home():

    flights_table = validate_and_load_flights(DATA_FILE)

    flights_data = prepare_flights(flights_table)
    print(flights_data)
    return render_template("index.html", flights=flights_data)

@app.errorhandler(404)

def pagina_no_encontrada(error):
    return render_template("error_404.html"), 404

if __name__ == "__main__":
    app.run(debug=True, port=5001)
