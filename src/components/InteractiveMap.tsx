import React, { useEffect, useRef } from 'react';
import L from 'leaflet';
import { Complaint, LocationCoords } from '../types';

interface InteractiveMapProps {
  center: LocationCoords;
  zoom?: number;
  complaints?: Complaint[];
  selectedComplaintId?: string | null;
  onSelectComplaint?: (complaint: Complaint) => void;
  isPinSelectable?: boolean;
  onPinChange?: (newCoords: LocationCoords) => void;
  className?: string;
}

export const InteractiveMap: React.FC<InteractiveMapProps> = ({
  center,
  zoom = 14,
  complaints = [],
  selectedComplaintId,
  onSelectComplaint,
  isPinSelectable = false,
  onPinChange,
  className = 'h-72 w-full rounded-xl overflow-hidden',
}) => {
  const mapContainerRef = useRef<HTMLDivElement | null>(null);
  const mapInstanceRef = useRef<L.Map | null>(null);
  const markersGroupRef = useRef<L.LayerGroup | null>(null);
  const currentPinMarkerRef = useRef<L.Marker | null>(null);

  // Initialize Map
  useEffect(() => {
    if (!mapContainerRef.current) return;

    if (!mapInstanceRef.current) {
      const map = L.map(mapContainerRef.current, {
        center: [center.lat, center.lng],
        zoom: zoom,
        zoomControl: true,
      });

      L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
        maxZoom: 19,
      }).addTo(map);

      markersGroupRef.current = L.layerGroup().addTo(map);
      mapInstanceRef.current = map;

      // Handle map clicks if pin selectable
      if (isPinSelectable && onPinChange) {
        map.on('click', (e: L.LeafletMouseEvent) => {
          onPinChange({ lat: e.latlng.lat, lng: e.latlng.lng });
        });
      }
    }

    return () => {
      // Cleanup on unmount
      if (mapInstanceRef.current) {
        mapInstanceRef.current.remove();
        mapInstanceRef.current = null;
      }
    };
  }, []);

  // Update center & view
  useEffect(() => {
    if (mapInstanceRef.current) {
      mapInstanceRef.current.setView([center.lat, center.lng], zoom, {
        animate: true,
      });
    }
  }, [center.lat, center.lng, zoom]);

  // Update markers
  useEffect(() => {
    if (!mapInstanceRef.current || !markersGroupRef.current) return;

    markersGroupRef.current.clearLayers();

    // If pin selectable mode (e.g. reporting new issue)
    if (isPinSelectable) {
      const pinIcon = L.divIcon({
        className: 'custom-selected-pin',
        html: `
          <div class="relative flex items-center justify-center">
            <span class="absolute w-8 h-8 bg-red-500/30 rounded-full animate-ping"></span>
            <div class="w-8 h-8 bg-gradient-to-tr from-rose-600 to-red-500 rounded-full border-2 border-white shadow-xl flex items-center justify-center text-white font-bold text-xs">
              📍
            </div>
          </div>
        `,
        iconSize: [32, 32],
        iconAnchor: [16, 16],
      });

      const pinMarker = L.marker([center.lat, center.lng], {
        icon: pinIcon,
        draggable: true,
      });

      pinMarker.on('dragend', (e) => {
        const target = e.target as L.Marker;
        const pos = target.getLatLng();
        if (onPinChange) {
          onPinChange({ lat: pos.lat, lng: pos.lng });
        }
      });

      pinMarker.addTo(markersGroupRef.current);
      currentPinMarkerRef.current = pinMarker;
    }

    // Render list of complaints
    complaints.forEach((comp) => {
      let pinColor = 'bg-blue-600';
      let badgeColor = 'bg-blue-100 text-blue-800 border-blue-300';
      let priorityText = 'Cat 3';
      let isPulsing = false;

      if (comp.finalPriority === 'category_1') {
        pinColor = 'bg-rose-600';
        badgeColor = 'bg-rose-100 text-rose-800 border-rose-300';
        priorityText = 'Cat 1';
        isPulsing = true;
      } else if (comp.finalPriority === 'category_2') {
        pinColor = 'bg-amber-500';
        badgeColor = 'bg-amber-100 text-amber-800 border-amber-300';
        priorityText = 'Cat 2';
      }

      if (comp.status === 'resolved' || comp.status === 'closed') {
        pinColor = 'bg-emerald-600';
      }

      const isSelected = selectedComplaintId === comp.id;

      const markerHtml = `
        <div class="cursor-pointer relative group">
          ${isPulsing && comp.status !== 'resolved' ? '<span class="absolute -inset-1 bg-red-500 rounded-full animate-ping opacity-75"></span>' : ''}
          <div class="relative w-8 h-8 ${pinColor} ${isSelected ? 'ring-4 ring-white shadow-2xl scale-125' : 'shadow-md'} text-white rounded-full border-2 border-white flex items-center justify-center text-[10px] font-black transition-transform duration-200">
            ${priorityText}
          </div>
          ${comp.crowdImpactScore >= 70 ? `<span class="absolute -top-1 -right-1 bg-purple-600 text-white text-[9px] font-bold px-1 rounded-full border border-white">🔥${comp.duplicateCount || 1}</span>` : ''}
        </div>
      `;

      const customIcon = L.divIcon({
        className: 'custom-civic-pin',
        html: markerHtml,
        iconSize: [32, 32],
        iconAnchor: [16, 16],
      });

      const marker = L.marker([comp.location.coordinates.lat, comp.location.coordinates.lng], {
        icon: customIcon,
      });

      const popupContent = `
        <div class="p-2 min-w-[200px] text-slate-800">
          <div class="flex items-center justify-between gap-2 mb-1">
            <span class="font-mono text-xs font-bold text-slate-600">${comp.id}</span>
            <span class="text-[10px] uppercase font-bold px-1.5 py-0.5 rounded border ${badgeColor}">${comp.status}</span>
          </div>
          <p class="font-bold text-sm text-slate-900 leading-tight mb-1">${comp.issueTitle}</p>
          <p class="text-xs text-slate-500 mb-2 truncate">${comp.location.address}</p>
          <div class="flex items-center justify-between text-[11px] font-medium text-slate-600 pt-1 border-t border-slate-100">
            <span>Crowd Score: <b class="${comp.crowdImpactScore >= 75 ? 'text-rose-600' : 'text-slate-800'}">${comp.crowdImpactScore}/100</b></span>
            <span class="text-emerald-700 font-semibold">${comp.assignedAuthority.ward}</span>
          </div>
        </div>
      `;

      marker.bindPopup(popupContent);

      marker.on('click', () => {
        if (onSelectComplaint) {
          onSelectComplaint(comp);
        }
      });

      marker.addTo(markersGroupRef.current!);
    });
  }, [complaints, selectedComplaintId, isPinSelectable, center.lat, center.lng]);

  return (
    <div className="relative w-full h-full">
      <div ref={mapContainerRef} className={className} />
      {isPinSelectable && (
        <div className="absolute top-3 right-3 z-[1000] bg-white/95 backdrop-blur-sm shadow-md border border-slate-200 rounded-lg px-2.5 py-1.5 text-xs font-medium text-slate-700 flex items-center gap-1.5 pointer-events-none">
          <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
          Click or Drag Pin to Refine Location
        </div>
      )}
    </div>
  );
};
