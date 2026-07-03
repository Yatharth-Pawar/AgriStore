"use client";
import { useEffect, useState } from "react";
import type { Address } from "@/lib/types";

export function DeliveryMap({ address }: { address: Address }) {
  const [Comp, setComp] = useState<React.ComponentType<{ address: Address }> | null>(null);
  useEffect(() => {
    let cancelled = false;
    (async () => {
      const [{ MapContainer, TileLayer, Marker, Popup }, L] = await Promise.all([
        import("react-leaflet"),
        import("leaflet"),
      ]);
      // Fix marker icons
      delete (L.Icon.Default.prototype as unknown as { _getIconUrl?: unknown })._getIconUrl;
      L.Icon.Default.mergeOptions({
        iconRetinaUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png",
        iconUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png",
        shadowUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png",
      });

      const Inner = ({ address }: { address: Address }) => {
        const lat = address.lat ?? 20.5937;
        const lng = address.lng ?? 78.9629;
        return (
          <MapContainer center={[lat, lng]} zoom={13} style={{ height: 380, width: "100%", borderRadius: 16 }}>
            <TileLayer
              attribution='&copy; OpenStreetMap contributors'
              url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
            />
            <Marker position={[lat, lng]}>
              <Popup>
                <div style={{ minWidth: 160 }}>
                  <div style={{ fontWeight: 600 }}>{address.fullName}</div>
                  <div>{address.line1}</div>
                  <div>{address.city} — {address.pincode}</div>
                </div>
              </Popup>
            </Marker>
          </MapContainer>
        );
      };
      if (!cancelled) setComp(() => Inner);
    })();
    return () => { cancelled = true; };
  }, []);

  if (!Comp) {
    return <div className="grid h-[380px] place-items-center rounded-2xl bg-secondary/50 text-sm text-muted-foreground">Loading map…</div>;
  }
  return <Comp address={address} />;
}
