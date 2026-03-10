import React, { useEffect } from 'react';
import { MapContainer, TileLayer, Marker, Popup, useMap } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';

// Fix for default marker icons in Leaflet with Webpack/Vite
import icon from 'leaflet/dist/images/marker-icon.png';
import iconShadow from 'leaflet/dist/images/marker-shadow.png';

let DefaultIcon = L.icon({
    iconUrl: icon,
    shadowUrl: iconShadow,
    iconSize: [25, 41],
    iconAnchor: [12, 41]
});

L.Marker.prototype.options.icon = DefaultIcon;

// Helper component to auto-resize and center map when markers change
const MapAutoCenter = ({ markers }) => {
    const map = useMap();

    useEffect(() => {
        if (markers && markers.length > 0) {
            const group = new L.featureGroup(markers.map(m => L.marker([m.lat, m.lng])));
            map.fitBounds(group.getBounds().pad(0.5));
        }
    }, [markers, map]);

    return null;
};

const MapComponent = ({ markers = [], height = "400px" }) => {
    // Default center if no markers
    const center = markers.length > 0 ? [markers[0].lat, markers[0].lng] : [12.9716, 77.5946];

    return (
        <div style={{ height, width: '100%', borderRadius: '1.5rem', overflow: 'hidden', border: '1px solid #f3f4f6' }}>
            <MapContainer
                center={center}
                zoom={13}
                style={{ height: '100%', width: '100%' }}
                scrollWheelZoom={false}
            >
                <TileLayer
                    attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                    url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                />
                {markers.map((marker, idx) => (
                    <Marker key={idx} position={[marker.lat, marker.lng]}>
                        <Popup>
                            <div className="p-1">
                                <p className="font-bold text-gray-900">{marker.name}</p>
                                <p className="text-xs text-gray-500">{marker.role}</p>
                            </div>
                        </Popup>
                    </Marker>
                ))}
                <MapAutoCenter markers={markers} />
            </MapContainer>
        </div>
    );
};

export default MapComponent;
