"use client";

import { useEffect, useRef, useState } from "react";
import type { Map as LeafletMapType, Marker as LeafletMarkerType } from "leaflet";
import { isCoordinatesInBounds, DEFAULT_SERVICE_BOUNDARY } from "@/lib/reports/bounds";
import { Skeleton } from "@/components/ui/skeleton";

interface LeafletMapProps {
  latitude: number;
  longitude: number;
  onChange?: (lat: number, lng: number) => void;
  readOnly?: boolean;
  zoom?: number;
  height?: string;
  showBoundaryNotice?: boolean;
}

export function LeafletMap({
  latitude,
  longitude,
  onChange,
  readOnly = false,
  zoom = 13,
  height = "360px",
  showBoundaryNotice = true,
}: LeafletMapProps) {
  const mapContainerRef = useRef<HTMLDivElement>(null);
  const mapInstanceRef = useRef<LeafletMapType | null>(null);
  const markerRef = useRef<LeafletMarkerType | null>(null);

  const [isLocating, setIsLocating] = useState(false);
  const [geoError, setGeoError] = useState<string | null>(null);
  const [mapReady, setMapReady] = useState(false);

  const isInBounds = isCoordinatesInBounds(latitude, longitude);

  const hasActiveMapPane = (map: LeafletMapType | null): map is LeafletMapType => {
    if (!map) return false;
    return Boolean((map as unknown as { _mapPane?: HTMLElement })._mapPane);
  };

  // Initialize Leaflet map client-side
  useEffect(() => {
    let isMounted = true;
    let resizeObserver: ResizeObserver | null = null;
    const container = mapContainerRef.current;

    async function initMap() {
      if (!container || mapInstanceRef.current) return;

      // Clear any stale _leaflet_id or leftover DOM nodes from StrictMode/HMR
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      if ((container as any)._leaflet_id) {
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        delete (container as any)._leaflet_id;
      }
      container.innerHTML = "";

      // Import Leaflet dynamically to avoid SSR window errors
      const L = (await import("leaflet")).default;
      // Import Leaflet CSS
      await import("leaflet/dist/leaflet.css");

      if (!isMounted || !mapContainerRef.current || mapInstanceRef.current) return;

      // Custom SVG Marker Icon pointing straight down
      const customPinIcon = L.divIcon({
        className: "custom-leaflet-marker",
        html: `
          <div style="width: 34px; height: 44px; display: flex; align-items: center; justify-content: center; cursor: pointer;">
            <svg width="34" height="44" viewBox="0 0 34 44" fill="none" xmlns="http://www.w3.org/2000/svg" style="filter: drop-shadow(0 4px 7px rgba(0,0,0,0.35));">
              <!-- Teardrop pin pointing straight down to (17, 42) -->
              <path d="M17 1C8.716 1 2 7.716 2 16C2 26.5 17 42 17 42C17 42 32 26.5 32 16C32 7.716 25.284 1 17 1Z" fill="#0891B2" stroke="#FFFFFF" stroke-width="2.5" stroke-linejoin="round"/>
              <!-- Inner white circular disc -->
              <circle cx="17" cy="16" r="6" fill="#FFFFFF"/>
              <!-- Inner cyan dot -->
              <circle cx="17" cy="16" r="3" fill="#0891B2"/>
            </svg>
          </div>
        `,
        iconSize: [34, 44],
        iconAnchor: [17, 42],
        popupAnchor: [0, -42],
      });

      // Create map instance (zoomAnimation disabled to avoid Leaflet _leaflet_pos async teardown crashes in React 19/HMR)
      const tileUrl =
        process.env.NEXT_PUBLIC_MAP_TILE_URL || "https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png";

      const map = L.map(container, {
        center: [latitude, longitude],
        zoom,
        zoomControl: false, // Unified floating smooth zoom controls
        attributionControl: false, // Rendered cleanly inside our bottom status bar to avoid overlap
        fadeAnimation: true,
        zoomAnimation: false,
        markerZoomAnimation: false,
        zoomSnap: 0.25,
        zoomDelta: 0.75,
        wheelPxPerZoomLevel: 100,
        wheelDebounceTime: 40,
        inertia: true,
        inertiaDeceleration: 3000,
        easeLinearity: 0.2,
      });

      // Add OpenStreetMap tile layer
      L.tileLayer(tileUrl, {
        attribution:
          '&copy; <a href="https://www.openstreetmap.org/copyright" target="_blank">OpenStreetMap</a> contributors',
        maxZoom: 19,
      }).addTo(map);

      // Optional: Add visual boundary polygon
      if (showBoundaryNotice) {
        const bounds = DEFAULT_SERVICE_BOUNDARY;
        L.rectangle(
          [
            [bounds.minLat, bounds.minLng],
            [bounds.maxLat, bounds.maxLng],
          ],
          {
            color: "#0891B2",
            weight: 1.5,
            fillColor: "#06b6d4",
            fillOpacity: 0.06,
            dashArray: "4, 4",
          }
        ).addTo(map);
      }

      // Add Draggable Marker
      const marker = L.marker([latitude, longitude], {
        icon: customPinIcon,
        draggable: !readOnly,
      }).addTo(map);

      // Marker drag event
      if (!readOnly && onChange) {
        marker.on("dragend", () => {
          const pos = marker.getLatLng();
          onChange(pos.lat, pos.lng);
        });

        // Click on map to reposition marker
        map.on("click", (e) => {
          const { lat, lng } = e.latlng;
          marker.setLatLng([lat, lng]);
          onChange(lat, lng);
        });
      }

      if (!isMounted) {
        try {
          map.stop();
          map.off();
          map.remove();
        } catch {
          // Ignore unmount race
        }
        return;
      }

      mapInstanceRef.current = map;
      markerRef.current = marker;
      setMapReady(true);

      if (typeof ResizeObserver !== "undefined") {
        resizeObserver = new ResizeObserver(() => {
          if (isMounted && hasActiveMapPane(mapInstanceRef.current)) {
            try {
              mapInstanceRef.current.invalidateSize({ animate: false });
            } catch {
              // Ignore resize during teardown
            }
          }
        });
        resizeObserver.observe(container);
      }
    }

    initMap();

    return () => {
      isMounted = false;
      resizeObserver?.disconnect();
      setMapReady(false);
      if (mapInstanceRef.current) {
        try {
          mapInstanceRef.current.stop();
          mapInstanceRef.current.off();
          mapInstanceRef.current.remove();
        } catch {
          // Ignore Leaflet unmount animation errors
        }
        mapInstanceRef.current = null;
        markerRef.current = null;
      }
      if (container) {
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        if ((container as any)._leaflet_id) {
          // eslint-disable-next-line @typescript-eslint/no-explicit-any
          delete (container as any)._leaflet_id;
        }
        container.innerHTML = "";
      }
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []); // Run on mount

  // Synchronize marker position when external coordinates change
  useEffect(() => {
    if (!mapReady || !markerRef.current || !hasActiveMapPane(mapInstanceRef.current)) return;

    try {
      const currentPos = markerRef.current.getLatLng();
      if (Math.abs(currentPos.lat - latitude) > 0.0001 || Math.abs(currentPos.lng - longitude) > 0.0001) {
        markerRef.current.setLatLng([latitude, longitude]);
        mapInstanceRef.current.setView(
          [latitude, longitude],
          Math.max(mapInstanceRef.current.getZoom(), 14),
          { animate: false }
        );
      }
    } catch {
      // Guard against concurrent position update during teardown
    }
  }, [latitude, longitude, mapReady]);

  // Browser Geolocation Trigger
  const handleLocateMe = () => {
    if (!navigator.geolocation) {
      setGeoError("خدمة تحديد الموقع الجغرافي غير مدعومة في متصفحك.");
      return;
    }

    setIsLocating(true);
    setGeoError(null);

    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setIsLocating(false);
        const lat = pos.coords.latitude;
        const lng = pos.coords.longitude;

        if (onChange) {
          onChange(lat, lng);
        }

        if (hasActiveMapPane(mapInstanceRef.current) && markerRef.current) {
          try {
            markerRef.current.setLatLng([lat, lng]);
            mapInstanceRef.current.setView([lat, lng], 15, { animate: false });
          } catch {
            // Ignore teardown race
          }
        }
      },
      (err) => {
        setIsLocating(false);
        if (err.code === err.PERMISSION_DENIED) {
          setGeoError("تم رفض إذن الوصول للموقع. يرجى تفعيل إذن الموقع في المتصفح أو تحريك المؤشر يدوياً.");
        } else {
          setGeoError("تعذر التقاط موقعك الجغرافي حالياً. يرجى اختيار الموقع على الخريطة مباشرة.");
        }
      },
      { enableHighAccuracy: true, timeout: 10000, maximumAge: 0 }
    );
  };

  return (
    <div className="relative w-full rounded-2xl overflow-hidden border border-slate-200 bg-slate-50 shadow-xs">
      {!mapReady && (
        <Skeleton className="absolute inset-0 z-20 w-full h-full rounded-2xl pointer-events-none transition-opacity duration-300" />
      )}
      {/* Map canvas container */}
      <div ref={mapContainerRef} style={{ height }} className="w-full z-0" />

      {/* Floating Smooth Zoom Controls (Top Left) */}
      <div className="absolute top-3 left-3 z-10 flex flex-col items-center bg-white/95 backdrop-blur-xs rounded-2xl border border-slate-200/90 shadow-md p-1 gap-1">
        <button
          type="button"
          onClick={() => {
            if (hasActiveMapPane(mapInstanceRef.current)) {
              try {
                mapInstanceRef.current.zoomIn(0.75, { animate: false });
              } catch {}
            }
          }}
          title="تكبير الخريطة"
          aria-label="تكبير الخريطة"
          className="h-8 w-8 rounded-xl flex items-center justify-center text-slate-700 hover:text-[#0891B2] hover:bg-cyan-50 active:scale-90 transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0891B2]/50"
        >
          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.4} d="M12 4v16m8-8H4" />
          </svg>
        </button>
        <div className="w-5 h-[1px] bg-slate-200/80" />
        <button
          type="button"
          onClick={() => {
            if (hasActiveMapPane(mapInstanceRef.current)) {
              try {
                mapInstanceRef.current.zoomOut(0.75, { animate: false });
              } catch {}
            }
          }}
          title="تصغير الخريطة"
          aria-label="تصغير الخريطة"
          className="h-8 w-8 rounded-xl flex items-center justify-center text-slate-700 hover:text-[#0891B2] hover:bg-cyan-50 active:scale-90 transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0891B2]/50"
        >
          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.4} d="M20 12H4" />
          </svg>
        </button>
      </div>

      {/* Map Action Toolbar Overlay */}
      {!readOnly && (
        <div className="absolute top-3 right-3 z-10 flex flex-col gap-2">
          <button
            type="button"
            onClick={handleLocateMe}
            disabled={isLocating}
            className="inline-flex items-center gap-1.5 rounded-xl bg-white/95 backdrop-blur-xs px-3.5 py-2 text-xs font-bold text-slate-800 shadow-md border border-slate-200/80 hover:bg-cyan-50 hover:text-[#0891B2] hover:border-cyan-300 disabled:opacity-50 transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0891B2]/50"
          >
            <svg
              className={`w-3.5 h-3.5 text-[#0891B2] ${isLocating ? "animate-spin" : ""}`}
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2.2}
                d="M12 2v2m0 16v2M2 12h2m16 0h2m-4.93-4.93l-1.41 1.41M6.34 17.66l-1.41 1.41m12.73 0l-1.41-1.41M6.34 6.34L4.93 4.93M12 8a4 4 0 100 8 4 4 0 000-8z"
              />
            </svg>
            <span>{isLocating ? "جاري التحديد..." : "موقعي الحالي"}</span>
          </button>
        </div>
      )}

      {/* Boundary, Coordinate & Attribution Status Bar */}
      <div className="absolute bottom-2 left-2 right-2 z-10 flex flex-wrap items-center justify-between gap-2 rounded-xl bg-white/95 backdrop-blur-xs px-3 py-1.5 text-[11px] text-slate-700 border border-slate-200 shadow-xs">
        <div className="flex items-center gap-2">
          <span className="font-semibold text-slate-500">الإحداثيات:</span>
          <span className="font-mono font-bold text-slate-800" dir="ltr">
            {latitude.toFixed(5)}, {longitude.toFixed(5)}
          </span>
        </div>

        <div className="flex items-center gap-3">
          {isInBounds ? (
            <span className="inline-flex items-center gap-1.5 font-semibold text-emerald-700">
              <span className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
              ضمن نطاق الخدمة المعتمد
            </span>
          ) : (
            <span className="inline-flex items-center gap-1.5 font-semibold text-amber-700">
              <span className="h-2 w-2 rounded-full bg-amber-500" />
              خارج نطاق الخدمة المعتمد
            </span>
          )}
          <a
            href="https://www.openstreetmap.org/copyright"
            target="_blank"
            rel="noopener noreferrer"
            className="text-[10px] text-slate-400 hover:text-slate-600 hidden sm:inline"
            dir="ltr"
          >
            © OSM
          </a>
        </div>
      </div>

      {/* Geolocation Error Alert */}
      {geoError && (
        <div className="absolute top-14 right-3 left-3 z-10 rounded-xl bg-red-50/95 border border-red-200 p-2.5 text-xs text-red-800 shadow-sm flex items-center justify-between">
          <span>{geoError}</span>
          <button
            type="button"
            onClick={() => setGeoError(null)}
            className="text-red-500 hover:text-red-800 font-bold px-1"
          >
            ✕
          </button>
        </div>
      )}
    </div>
  );
}

