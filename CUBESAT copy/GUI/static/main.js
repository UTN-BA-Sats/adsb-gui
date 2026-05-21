// Lee el JSON que Flask dejó embebido en el HTML.
const flightsDataElement = document.getElementById("flights-data");
let flights = [];

if (flightsDataElement) {
    try {
        const parsedFlights = JSON.parse(flightsDataElement.textContent);
        flights = Array.isArray(parsedFlights) ? parsedFlights : [];
    } catch (error) {
        console.error("No se pudieron leer los vuelos del template.", error);
    }
}

const defaultCenter = [-35.2, -59.4];
const map = L.map("map", {
    zoomControl: true,
    minZoom: 4,
}).setView(defaultCenter, 6);

L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
    attribution: "&copy; OpenStreetMap contributors",
}).addTo(map);

const flightLayers = new Map();
const baseBounds = L.latLngBounds([]);
let selectedFlightId = null;
let selectedLastMarker = null;

const titleElement = document.getElementById("flight-title");
const summaryElement = document.getElementById("flight-summary");
const originElement = document.getElementById("detail-origin");
const destinationElement = document.getElementById("detail-destination");
const positionElement = document.getElementById("detail-position");
const timestampElement = document.getElementById("detail-timestamp");
const flightListElement = document.getElementById("flight-list");

const formatCoordinate = (value) => {
    if (typeof value !== "number" || Number.isNaN(value)) {
        return "-";
    }

    return value.toFixed(4);
};

const createFlightButton = (flight) => {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "flight-button";
    button.dataset.flightId = flight.flight_id;
    button.innerHTML = `
        <strong>${flight.flight_id}</strong>
        <span>${flight.origin} → ${flight.destination}</span>
        <span>${flight.coordinates.length} registros</span>
    `;
    button.addEventListener("click", () => selectFlight(flight.flight_id));
    return button;
};

const updateDetailPanel = (flight) => {
    const lastCoordinate = flight.coordinates.at(-1);

    titleElement.textContent = flight.flight_id;
    summaryElement.textContent = `${flight.origin} hacia ${flight.destination}`;
    originElement.textContent = flight.origin;
    destinationElement.textContent = flight.destination;
    positionElement.textContent = lastCoordinate
        ? `${formatCoordinate(lastCoordinate.latitude)}, ${formatCoordinate(lastCoordinate.longitude)}`
        : "-";
    timestampElement.textContent = lastCoordinate?.timestamp ?? "-";
};

const updateActiveButton = (flightId) => {
    const buttons = flightListElement.querySelectorAll(".flight-button");
    buttons.forEach((button) => {
        button.classList.toggle("active", button.dataset.flightId === flightId);
    });
};

const resetSelectedMarker = () => {
    if (selectedLastMarker) {
        map.removeLayer(selectedLastMarker);
        selectedLastMarker = null;
    }
};

function selectFlight(flightId) {
    const nextEntry = flightLayers.get(flightId);
    if (!nextEntry) {
        return;
    }

    if (selectedFlightId && flightLayers.has(selectedFlightId)) {
        const previousEntry = flightLayers.get(selectedFlightId);
        previousEntry.polyline.setStyle({
            color: "#5f7a96",
            weight: 4,
            opacity: 0.72,
        });
    }

    selectedFlightId = flightId;
    nextEntry.polyline.setStyle({
        color: "#ff6b35",
        weight: 6,
        opacity: 1,
    });

    updateDetailPanel(nextEntry.flight);
    updateActiveButton(flightId);
    resetSelectedMarker();

    const lastCoordinate = nextEntry.flight.coordinates.at(-1);
    if (lastCoordinate) {
        selectedLastMarker = L.circleMarker(
            [lastCoordinate.latitude, lastCoordinate.longitude],
            {
                radius: 8,
                color: "#ff6b35",
                weight: 3,
                fillColor: "#ffffff",
                fillOpacity: 1,
            },
        )
            .addTo(map)
            .bindPopup(
                `<strong>${nextEntry.flight.flight_id}</strong><br>` +
                `Ultima posicion: ${formatCoordinate(lastCoordinate.latitude)}, ` +
                `${formatCoordinate(lastCoordinate.longitude)}`
            );
    }

    map.fitBounds(nextEntry.polyline.getBounds(), {
        padding: [40, 40],
        maxZoom: 8,
    });
}

if (flights.length === 0) {
    summaryElement.textContent = "No hay vuelos disponibles para mostrar.";
} else {
    flights.forEach((flight) => {
        // JS transforma cada lista de coordenadas en puntos que Leaflet puede dibujar en el mapa.
        const latLngs = flight.coordinates
            .filter((coordinate) =>
                typeof coordinate.latitude === "number" &&
                typeof coordinate.longitude === "number"
            )
            .map((coordinate) => [coordinate.latitude, coordinate.longitude]);

        if (latLngs.length === 0) {
            return;
        }

        const polyline = L.polyline(latLngs, {
            color: "#5f7a96",
            weight: 4,
            opacity: 0.72,
        }).addTo(map);

        polyline.bindPopup(
            `<strong>${flight.flight_id}</strong><br>${flight.origin} → ${flight.destination}`
        );
        polyline.on("click", () => selectFlight(flight.flight_id));

        latLngs.forEach((point) => baseBounds.extend(point));
        // Guardamos la referencia por id para reencontrar rapido la ruta cuando el usuario hace click.
        flightLayers.set(flight.flight_id, { flight, polyline });
        flightListElement.appendChild(createFlightButton(flight));
    });

    if (baseBounds.isValid()) {
        map.fitBounds(baseBounds, {
            padding: [32, 32],
        });
    }

    const firstFlightId = flightLayers.keys().next().value;
    if (firstFlightId) {
        selectFlight(firstFlightId);
    }
}
