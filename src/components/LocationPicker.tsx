import React, { useState, useEffect } from 'react';
import { MapContainer, TileLayer, Marker, useMapEvents, Circle, useMap } from 'react-leaflet';
import { TextField, Button, Box, InputAdornment, IconButton } from '@mui/material';
import 'leaflet/dist/leaflet.css';
import L from 'leaflet';

// Fix for default marker icon in Next.js/Leaflet
delete (L.Icon.Default.prototype as any)._getIconUrl;
L.Icon.Default.mergeOptions({
    iconRetinaUrl: require('leaflet/dist/images/marker-icon-2x.png'),
    iconUrl: require('leaflet/dist/images/marker-icon.png'),
    shadowUrl: require('leaflet/dist/images/marker-shadow.png'),
});

interface LocationPickerProps {
    latitude: number | null;
    longitude: number | null;
    radius: number;
    onChange: (lat: number, lng: number) => void;
}

const MapRecenter = ({ lat, lng }: { lat: number, lng: number }) => {
    const map = useMap();
    useEffect(() => {
        if (lat && lng) {
            map.flyTo([lat, lng], 17);
        }
    }, [lat, lng, map]);
    return null;
};

const LocationMarker = ({ position, onChange }: { position: L.LatLngExpression | null, onChange: (lat: number, lng: number) => void }) => {
    const map = useMapEvents({
        click(e) {
            onChange(e.latlng.lat, e.latlng.lng);
            map.flyTo(e.latlng, map.getZoom());
        },
    });

    return position ? <Marker position={position}></Marker> : null;
};

const LocationPicker: React.FC<LocationPickerProps> = ({ latitude, longitude, radius, onChange }) => {
    // Default center (Telkom University) if no location selected
    const defaultCenter: [number, number] = [-6.974580, 107.630910];
    const center: [number, number] = latitude && longitude ? [latitude, longitude] : defaultCenter;

    const [searchQuery, setSearchQuery] = useState('');
    const [isSearching, setIsSearching] = useState(false);

    const handleSearch = async () => {
        if (!searchQuery) return;
        setIsSearching(true);
        try {
            const response = await fetch(`https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(searchQuery)}`);
            const data = await response.json();
            if (data && data.length > 0) {
                const { lat, lon } = data[0];
                onChange(parseFloat(lat), parseFloat(lon));
            } else {
                alert('Location not found');
            }
        } catch (error) {
            console.error('Search error:', error);
            alert('Error searching location');
        } finally {
            setIsSearching(false);
        }
    };

    return (
        <div style={{ width: '100%', marginBottom: '16px' }}>
            <Box sx={{ display: 'flex', gap: 1, mb: 1 }}>
                <TextField
                    fullWidth
                    size="small"
                    placeholder="Search location (e.g. Gedung Panambulai)..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    onKeyPress={(e) => e.key === 'Enter' && handleSearch()}
                    InputProps={{
                        endAdornment: (
                            <InputAdornment position="end">
                                <IconButton onClick={handleSearch} edge="end">
                                    <span className="material-symbols-outlined" style={{ fontSize: 20 }}>search</span>
                                </IconButton>
                            </InputAdornment>
                        ),
                    }}
                />
                <Button variant="contained" onClick={handleSearch} disabled={isSearching}>
                    {isSearching ? 'Searching...' : 'Search'}
                </Button>
            </Box>
            <div style={{ height: '300px', width: '100%', borderRadius: '8px', overflow: 'hidden', border: '1px solid #ccc' }}>
                <MapContainer center={center} zoom={16} style={{ height: '100%', width: '100%' }} scrollWheelZoom={false}>
                    <TileLayer
                        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                    />
                    {latitude && longitude && <MapRecenter lat={latitude} lng={longitude} />}
                    <LocationMarker
                        position={latitude && longitude ? [latitude, longitude] : null}
                        onChange={onChange}
                    />
                    {latitude && longitude && (
                        <Circle
                            center={[latitude, longitude]}
                            radius={radius || 100}
                            pathOptions={{ color: 'blue', fillColor: 'blue', fillOpacity: 0.2 }}
                        />
                    )}
                </MapContainer>
            </div>
        </div>
    );
};

export default LocationPicker;
