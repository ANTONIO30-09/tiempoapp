import React from 'react';
import { MapContainer, TileLayer, Marker, useMapEvents } from 'react-leaflet';
import './configurarIconosLeaflet';
import { CENTRO_COCHABAMBA } from './constantesMapa';

function CapturadorClicks({ onCambiar }) {
  useMapEvents({
    click(e) {
      onCambiar(e.latlng.lat, e.latlng.lng);
    },
  });
  return null;
}

export default function SelectorUbicacionMapa({ latitud, longitud, onCambiar }) {
  const tienePosicion = latitud != null && longitud != null;
  const posicion = tienePosicion ? [latitud, longitud] : null;

  return (
    <div className="space-y-1">
      <div
        className="h-64 w-full rounded-lg overflow-hidden border border-gray-300"
        data-testid="mapa-selector-ubicacion"
      >
        <MapContainer
          center={posicion || CENTRO_COCHABAMBA}
          zoom={13}
          style={{ height: '100%', width: '100%' }}
        >
          <TileLayer
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          />
          <CapturadorClicks onCambiar={onCambiar} />
          {posicion && <Marker position={posicion} />}
        </MapContainer>
      </div>
      <div className="flex items-center justify-between gap-2">
        <p className="text-xs text-gray-500">
          {tienePosicion
            ? `Ubicación seleccionada: ${latitud.toFixed(5)}, ${longitud.toFixed(5)}`
            : 'Haz click en el mapa para marcar dónde ofreces el servicio (opcional).'}
        </p>
        {tienePosicion && (
          <button
            type="button"
            onClick={() => onCambiar(null, null)}
            className="text-xs font-semibold text-red-600 hover:underline shrink-0"
          >
            Quitar ubicación
          </button>
        )}
      </div>
    </div>
  );
}
