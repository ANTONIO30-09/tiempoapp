import React from 'react';
import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet';
import './configurarIconosLeaflet';
import { CENTRO_COCHABAMBA } from './constantesMapa';

const ETIQUETA_MODALIDAD = {
  presencial: 'Presencial',
  remota: 'Remota',
  ambas: 'Presencial o remota',
};

export default function MapaPublicaciones({ publicaciones }) {
  const conUbicacion = (publicaciones || []).filter(
    (p) => p.latitud != null && p.longitud != null
  );

  return (
    <div className="space-y-2">
      <div
        className="h-[28rem] w-full rounded-xl overflow-hidden border border-edge"
        data-testid="mapa-publicaciones"
      >
        <MapContainer
          center={CENTRO_COCHABAMBA}
          zoom={12}
          style={{ height: '100%', width: '100%' }}
        >
          <TileLayer
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          />
          {conUbicacion.map((pub) => (
            <Marker key={pub.id} position={[pub.latitud, pub.longitud]}>
              <Popup>
                <div className="space-y-1">
                  <p className="font-semibold text-white">{pub.titulo}</p>
                  <p className="text-xs text-zinc-300">
                    {ETIQUETA_MODALIDAD[pub.modalidad] || pub.modalidad} · {pub.horas_estimadas} h
                  </p>
                  {pub.autor && (
                    <p className="text-xs text-zinc-500">
                      {pub.autor.nombre} {pub.autor.apellido}
                    </p>
                  )}
                </div>
              </Popup>
            </Marker>
          ))}
        </MapContainer>
      </div>
      {publicaciones && publicaciones.length > 0 && conUbicacion.length === 0 && (
        <p className="text-sm text-zinc-500">
          Ninguna de las publicaciones listadas tiene una ubicación marcada todavía.
        </p>
      )}
    </div>
  );
}
