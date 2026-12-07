import React, { useEffect, useRef } from 'react';
import L from 'leaflet';

const PickupMap = ({ city = 'Bengaluru', address = '', isPrivate = false }) => {
  const mapContainerRef = useRef(null);
  const mapInstanceRef = useRef(null);

  // Indian metropolitan coordinates
  const cityCoordinates = {
    'bengaluru': [12.9716, 77.5946],
    'bangalore': [12.9716, 77.5946],
    'mumbai': [19.0760, 72.8777],
    'delhi': [28.6139, 77.2090],
    'delhi ncr': [28.6139, 77.2090],
    'new delhi': [28.6139, 77.2090],
    'hyderabad': [17.3850, 78.4867],
    'chennai': [13.0827, 80.2707],
    'pune': [18.5204, 73.8567],
    'kolkata': [22.5726, 88.3639],
    'ahmedabad': [23.0225, 72.5714]
  };

  const coords = cityCoordinates[city.toLowerCase()] || [12.9716, 77.5946];

  useEffect(() => {
    if (!mapContainerRef.current) return;

    if (!mapInstanceRef.current) {
      // Initialize map
      const map = L.map(mapContainerRef.current, {
        center: coords,
        zoom: isPrivate ? 12 : 14,
        zoomControl: false
      });

      L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
      }).addTo(map);

      // Custom marker icon
      const customIcon = L.divIcon({
        className: 'custom-map-marker',
        html: `<div style="background-color: #183D32; color: white; width: 32px; height: 32px; border-radius: 50%; display: flex; align-items: center; justify-content: center; box-shadow: 0 4px 10px rgba(0,0,0,0.3); border: 2px solid white; font-size: 16px;">📍</div>`,
        iconSize: [32, 32],
        iconAnchor: [16, 32]
      });

      const marker = L.marker(coords, { icon: customIcon }).addTo(map);
      marker.bindPopup(
        isPrivate
          ? `<b>${city} Area</b><br/>Exact street address hidden until request is approved.`
          : `<b>Pickup Location</b><br/>${address || city}`
      );

      mapInstanceRef.current = map;
    } else {
      mapInstanceRef.current.setView(coords, isPrivate ? 12 : 14);
    }

    return () => {
      if (mapInstanceRef.current) {
        mapInstanceRef.current.remove();
        mapInstanceRef.current = null;
      }
    };
  }, [city, address, isPrivate]);

  return (
    <div className="relative w-full h-64 rounded-xl overflow-hidden border border-surface-border shadow-inner">
      <div ref={mapContainerRef} className="w-full h-full" />
      {isPrivate && (
        <div className="absolute bottom-2 left-2 right-2 bg-white/90 backdrop-blur-sm p-2 rounded-lg border border-surface-border text-[11px] text-ink-muted text-center z-[1000]">
          🔒 Approximate neighborhood shown. Detailed gate instructions unlocked for approved recipient.
        </div>
      )}
    </div>
  );
};

export default PickupMap;
