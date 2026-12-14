import React, { useEffect } from 'react';
import { MapContainer, TileLayer, Marker, Tooltip, useMap } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';

const PIN = new L.DivIcon({
    className: '',
    html: `<svg xmlns="http://www.w3.org/2000/svg" width="32" height="40" viewBox="0 0 32 40"><path d="M16 1C7.7 1 1 7.7 1 16c0 10.5 15 23 15 23s15-12.5 15-23C31 7.7 24.3 1 16 1z" fill="#181b3a" stroke="white" stroke-width="2"/><circle cx="16" cy="16" r="5" fill="white"/></svg>`,
    iconSize: [32, 40],
    iconAnchor: [16, 40],
    tooltipAnchor: [0, -40],
});

// Al centro il punto mediano: i luoghi fuori città non spostano la vista dal centro abitato
const middle = (values) => [...values].sort((a, b) => a - b)[Math.floor(values.length / 2)];

function CenterOn({ locations }) {
    const map = useMap();
    useEffect(() => {
        map.setView([middle(locations.map((l) => l.latitude)), middle(locations.map((l) => l.longitude))], 14);
    }, [locations, map]);
    return null;
}

export function MapView({ locations, height = '500px', onLocationClick }) {
    return (
        <div className="relative w-full rounded-xl overflow-hidden" style={{ height, zIndex: 0 }}>
            <MapContainer center={[locations[0].latitude, locations[0].longitude]} zoom={14} style={{ height: '100%', width: '100%' }}>
                <CenterOn locations={locations} />
                <TileLayer
                    attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                    url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                />
                {locations.map((location) => (
                    <Marker
                        key={location.id}
                        position={[location.latitude, location.longitude]}
                        icon={PIN}
                        alt={location.title}
                        eventHandlers={{ click: () => onLocationClick(location) }}
                    >
                        <Tooltip direction="top">{location.title}</Tooltip>
                    </Marker>
                ))}
            </MapContainer>
        </div>
    );
}

export default MapView;
