import { useEffect, useMemo, useState } from 'react';
import { MapContainer, Marker, TileLayer, useMap, useMapEvents } from 'react-leaflet';
import L from 'leaflet';
import { Crosshair, Home, Briefcase, MapPin, X } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import useBodyScrollLock from '../hooks/useBodyScrollLock';

const CUSTOM_PIN_ICON = L.divIcon({
  className: 'qb-map-pin',
  html: `<div style="width:28px;height:28px;border-radius:9999px;background:#E31837;border:3px solid #FFFFFF;box-shadow:0 4px 12px rgba(0,0,0,0.35);display:flex;align-items:center;justify-content:center;"><div style="width:8px;height:8px;border-radius:9999px;background:#FFFFFF;"></div></div>`,
  iconSize: [28, 28],
  iconAnchor: [14, 28],
});

function MapController({ coords, onPick }) {
  const map = useMap();

  useEffect(() => {
    const timer = setTimeout(() => {
      map.invalidateSize();
    }, 220);
    return () => clearTimeout(timer);
  }, [map]);

  useEffect(() => {
    map.setView([coords.lat, coords.lng], map.getZoom(), { animate: true });
  }, [coords.lat, coords.lng, map]);

  useMapEvents({
    click(e) {
      onPick({ lat: e.latlng.lat, lng: e.latlng.lng });
    },
  });

  return null;
}

export default function NewAddressModal() {
  const { isAddressModalOpen, setIsAddressModalOpen, addLocalAddress, setDeliveryType } = useCart();
  const { user, saveAddress } = useAuth();
  const { showToast } = useToast();

  useBodyScrollLock(isAddressModalOpen);

  const [label, setLabel] = useState('Home');
  const [address, setAddress] = useState('');
  const [street, setStreet] = useState('');
  const [area, setArea] = useState('');
  const [floor, setFloor] = useState('');
  const [coords, setCoords] = useState({ lat: 31.5204, lng: 74.3587 });
  const [locating, setLocating] = useState(false);
  const [saving, setSaving] = useState(false);

  const labels = useMemo(
    () => [
      { id: 'Home', icon: Home },
      { id: 'Office', icon: Briefcase },
      { id: 'Other', icon: MapPin },
    ],
    []
  );

  if (!isAddressModalOpen) return null;

  const handleLocateMe = () => {
    if (!navigator.geolocation) {
      showToast('Geolocation is not supported in this browser', 'error');
      return;
    }
    setLocating(true);
    navigator.geolocation.getCurrentPosition(
      (position) => {
        const nextCoords = {
          lat: Number(position.coords.latitude.toFixed(5)),
          lng: Number(position.coords.longitude.toFixed(5)),
        };
        setCoords(nextCoords);
        if (!address.trim()) {
          setAddress(`Pinned Location (${nextCoords.lat}, ${nextCoords.lng})`);
        }
        showToast('Pin moved to your current location', 'success');
        setLocating(false);
      },
      () => {
        showToast('Unable to access location. Tap on the map to place a pin.', 'error');
        setLocating(false);
      },
      { timeout: 8000 }
    );
  };

  const handleMapPick = (picked) => {
    const rounded = {
      lat: Number(picked.lat.toFixed(5)),
      lng: Number(picked.lng.toFixed(5)),
    };
    setCoords(rounded);
    if (!address.trim()) {
      setAddress(`Pinned Spot (${rounded.lat}, ${rounded.lng})`);
    }
  };

  const handleSave = async (e) => {
    e.preventDefault();
    if (!address.trim()) {
      showToast('Please enter your street address', 'error');
      return;
    }

    const payload = {
      label,
      address: address.trim(),
      street: street.trim(),
      area: area.trim(),
      floor: floor.trim(),
      lat: coords.lat,
      lng: coords.lng,
    };

    setSaving(true);
    try {
      if (user) {
        await saveAddress(payload);
      }
      addLocalAddress(payload);
      setDeliveryType('delivery');
      showToast('Delivery address saved!', 'success');
      setIsAddressModalOpen(false);
      setAddress('');
      setStreet('');
      setArea('');
      setFloor('');
    } catch (error) {
      showToast(error?.response?.data?.message || 'Failed to save address', 'error');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-black/55 backdrop-blur-[2px] flex items-end sm:items-center justify-center p-0 sm:p-5"
      onClick={() => setIsAddressModalOpen(false)}
      role="dialog"
      aria-modal="true"
      data-testid="new-address-modal"
    >
      <div
        className="bg-white rounded-t-2xl sm:rounded-3xl max-w-4xl w-full max-h-[92dvh] overflow-hidden shadow-2xl flex flex-col lg:grid lg:grid-cols-2 animate-sheet-up sm:animate-fade-up relative"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top on Mobile / Right on Desktop: Interactive Leaflet Map */}
        <div className="order-1 lg:order-2 relative h-52 sm:h-64 lg:h-auto lg:min-h-[380px] shrink-0 bg-gray-100">
          <button
            type="button"
            onClick={() => setIsAddressModalOpen(false)}
            className="absolute top-3 right-3 sm:top-4 sm:right-4 z-[1000] w-10 h-10 rounded-full bg-[#E31837] hover:bg-[#C1122D] text-white flex items-center justify-center shadow-md active:scale-90 transition-transform"
            aria-label="Close modal"
          >
            <X className="w-5 h-5 stroke-[2.5]" />
          </button>

          <button
            type="button"
            onClick={handleLocateMe}
            disabled={locating}
            className="absolute bottom-3 left-3 sm:bottom-4 sm:left-4 z-[1000] flex items-center gap-2 px-4 min-h-[40px] py-2 rounded-xl bg-white hover:bg-[#F8F9FA] text-[#0078AE] font-extrabold text-xs uppercase tracking-wide shadow-lg border border-gray-200 transition-colors active:scale-95"
            data-testid="locate-me-btn"
          >
            <Crosshair className="w-4 h-4" />
            {locating ? 'LOCATING...' : 'LOCATE ME'}
          </button>

          <div className="absolute top-3 left-3 sm:top-4 sm:left-4 z-[1000] bg-white/95 backdrop-blur-sm px-2.5 sm:px-3 py-1.5 rounded-lg shadow text-[10px] sm:text-[11px] font-bold text-[#1A1A1A] max-w-[70%] truncate">
            Tap map to drop pin ({coords.lat}, {coords.lng})
          </div>

          <MapContainer
            center={[coords.lat, coords.lng]}
            zoom={13}
            scrollWheelZoom
            className="w-full h-full z-10"
          >
            <TileLayer
              attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
              url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
            />
            <Marker position={[coords.lat, coords.lng]} icon={CUSTOM_PIN_ICON} />
            <MapController coords={coords} onPick={handleMapPick} />
          </MapContainer>
        </div>

        {/* Bottom on Mobile / Left on Desktop: Form */}
        <form
          onSubmit={handleSave}
          className="order-2 lg:order-1 flex-1 min-h-0 flex flex-col overflow-hidden"
        >
          <div className="flex-1 overflow-y-auto p-4 sm:p-6">
            <h2 className="text-base sm:text-lg font-black uppercase tracking-tight text-[#1A1A1A] mb-4">
              Add Delivery Address
            </h2>

            {/* Label Pills */}
            <div className="flex items-center gap-2 mb-4 flex-wrap">
              {labels.map(({ id, icon: Icon }) => {
                const active = label === id;
                return (
                  <button
                    key={id}
                    type="button"
                    onClick={() => setLabel(id)}
                    className={`flex items-center gap-1.5 px-4 min-h-[40px] py-2 rounded-full text-xs font-extrabold uppercase tracking-wide border transition-all active:scale-95 ${
                      active
                        ? 'bg-[#0078AE] text-white border-[#0078AE]'
                        : 'bg-[#F8F9FA] text-[#1A1A1A] border-gray-200 hover:border-[#0078AE]'
                    }`}
                  >
                    <Icon className="w-3.5 h-3.5" />
                    {id}
                  </button>
                );
              })}
            </div>

            <div className="space-y-3">
              <div>
                <label className="block text-xs font-extrabold uppercase tracking-wide text-gray-600 mb-1">
                  Full Address *
                </label>
                <input
                  type="text"
                  required
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  placeholder="House 24-A, Block K, Gulberg III, Lahore"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#F8F9FA] border border-gray-300 focus:bg-white focus:border-[#0078AE] outline-none text-base sm:text-sm"
                  data-testid="address-input"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-extrabold uppercase tracking-wide text-gray-600 mb-1">
                    Street / Road
                  </label>
                  <input
                    type="text"
                    value={street}
                    onChange={(e) => setStreet(e.target.value)}
                    placeholder="Street 12"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#F8F9FA] border border-gray-300 focus:bg-white focus:border-[#0078AE] outline-none text-base sm:text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-extrabold uppercase tracking-wide text-gray-600 mb-1">
                    Area / Sector
                  </label>
                  <input
                    type="text"
                    value={area}
                    onChange={(e) => setArea(e.target.value)}
                    placeholder="DHA Phase 5"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#F8F9FA] border border-gray-300 focus:bg-white focus:border-[#0078AE] outline-none text-base sm:text-sm"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-extrabold uppercase tracking-wide text-gray-600 mb-1">
                  Floor / Apartment / Landmark
                </label>
                <input
                  type="text"
                  value={floor}
                  onChange={(e) => setFloor(e.target.value)}
                  placeholder="2nd Floor, near Liberty Roundabout"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#F8F9FA] border border-gray-300 focus:bg-white focus:border-[#0078AE] outline-none text-base sm:text-sm"
                />
              </div>
            </div>
          </div>

          <div className="sticky bottom-0 shrink-0 px-4 sm:px-6 py-3 sm:py-4 border-t border-gray-100 bg-white">
            <button
              type="submit"
              disabled={saving}
              className="w-full min-h-[48px] py-3 rounded-xl bg-[#0078AE] hover:bg-[#006290] disabled:opacity-60 text-white font-black text-sm uppercase tracking-wider shadow-md transition-colors active:scale-[0.99]"
              data-testid="save-address-btn"
            >
              {saving ? 'SAVING...' : 'SAVE ADDRESS'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
