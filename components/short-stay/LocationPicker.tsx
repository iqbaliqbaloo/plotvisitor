"use client";

import { useState } from "react";
import {
  APIProvider,
  Map,
  Marker,
  useMapsLibrary,
} from "@vis.gl/react-google-maps";
import { LocateFixed, MapPin, Search } from "lucide-react";

export type PropertyCoordinates = {
  lat: number;
  lng: number;
};

type Props = {
  position: PropertyCoordinates | null;
  onChange: (position: PropertyCoordinates) => void;
  onAddressChange: (address: string, city: string, area: string) => void;
};

const LAHORE = { lat: 31.5204, lng: 74.3587 };

function MapContent({
  position,
  onChange,
  onAddressChange,
}: Props) {
  const geocodingLibrary = useMapsLibrary("geocoding");

  const [search, setSearch] = useState("");
  const [center, setCenter] =
    useState<PropertyCoordinates>(position ?? LAHORE);
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);

  async function reverseLookup(point: PropertyCoordinates) {
    if (!geocodingLibrary) return;

    try {
      const geocoder = new geocodingLibrary.Geocoder();

      const response = await geocoder.geocode({
        location: point,
      });

      if (response.results.length > 0) {
        applyGoogleAddress(response.results[0]);
      }
    } catch {
      setMessage(
        "Pin saved. Please enter the complete address manually."
      );
    }
  }

  function applyGoogleAddress(result: {
    formatted_address: string;
    address_components: Array<{
      long_name: string;
      types: string[];
    }>;
  }) {
    const parts = result.address_components;

    const findPart = (...types: string[]) =>
      parts.find((part) =>
        types.some((type) => part.types.includes(type))
      )?.long_name ?? "";

    const city = findPart(
      "locality",
      "administrative_area_level_2",
      "postal_town"
    );

    const area = findPart(
      "sublocality_level_1",
      "neighborhood",
      "sublocality",
      "administrative_area_level_3"
    );

    onAddressChange(result.formatted_address, city, area);
  }
  function selectPoint(point: PropertyCoordinates) {
    // Clear old address details before looking up the new pin.
    onAddressChange("", "", "");
    onChange(point);
    setCenter(point);
    setMessage("Location selected. Adjust the pin if needed.");
    void reverseLookup(point);
  }

  async function searchAddress(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!search.trim()) return;

    if (!geocodingLibrary) {
      setMessage("Google Maps is still loading.");
      return;
    }

    setBusy(true);
    setMessage("");

    try {
      const geocoder = new geocodingLibrary.Geocoder();

      const response = await geocoder.geocode({
        address: search.trim(),
        componentRestrictions: {
          country: "PK",
        },
      });

      if (!response.results.length) {
        setMessage("Address not found. Try another search.");
        return;
      }

      const result = response.results[0];
      const point = {
        lat: result.geometry.location.lat(),
        lng: result.geometry.location.lng(),
      };

      onChange(point);
      applyGoogleAddress(result);
      setCenter(point);
      setMessage("Location found. Move the pin to your exact property.");
    } catch {
      setMessage(
        "Address search failed. Check that Geocoding is enabled."
      );
    } finally {
      setBusy(false);
    }
  }

  function useCurrentLocation() {
    if (!navigator.geolocation) {
      setMessage("Location is not supported by this browser.");
      return;
    }

    setMessage("Finding your current location...");

    navigator.geolocation.getCurrentPosition(
      (result) => {
        selectPoint({
          lat: result.coords.latitude,
          lng: result.coords.longitude,
        });
      },
      () => {
        setMessage(
          "Location unavailable. Allow location access or select on map."
        );
      },
      {
        enableHighAccuracy: true,
        timeout: 12000,
      }
    );
  }

  return (
    <div className="space-y-4">
      <form
        onSubmit={searchAddress}
        className="flex flex-col gap-2 sm:flex-row"
      >
        <input
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          placeholder="Search address, building or area in Pakistan"
          aria-label="Search property location"
          className="min-w-0 flex-1 rounded-xl border border-gray-300 px-4 py-3 outline-none focus:border-[#B58A2A]"
        />

        <button
          type="submit"
          disabled={busy || !search.trim()}
          className="flex items-center justify-center gap-2 rounded-xl bg-[#102B4D] px-5 py-3 font-medium text-white disabled:opacity-50"
        >
          <Search size={17} />
          {busy ? "Searching..." : "Search"}
        </button>
      </form>

      <div className="h-[340px] overflow-hidden rounded-xl border border-gray-200 sm:h-[400px]">
        <Map
          center={center}
          onCenterChanged={(event) => setCenter(event.detail.center)}
          defaultZoom={14}
          gestureHandling="greedy"
          onClick={(event) => {
            if (event.detail.latLng) {
              selectPoint(event.detail.latLng);
            }
          }}
        >
          {position && (
            <Marker
              position={position}
              draggable
              onDragEnd={(event) => {
                const point = event.latLng;
                if (point) {
                  selectPoint({
                    lat: point.lat(),
                    lng: point.lng(),
                  });
                }
              }}
            />
          )}
        </Map>
      </div>

      <button
        type="button"
        onClick={useCurrentLocation}
        className="flex items-center gap-2 rounded-xl border border-gray-300 px-4 py-3 text-sm font-medium text-[#102B4D] hover:bg-gray-50"
      >
        <LocateFixed size={18} />
        Use My Current Location
      </button>

      <p className="flex items-start gap-2 text-sm text-gray-600">
        <MapPin size={17} className="mt-0.5 shrink-0 text-[#B58A2A]" />
        Click the map to place a pin, or drag the pin to adjust it.
      </p>

      {position && (
        <div className="rounded-xl bg-[#FFF8E8] p-4 text-sm text-[#102B4D]">
          <p className="font-semibold">Property pin selected</p>
          <p className="mt-1">
            {position.lat.toFixed(6)}, {position.lng.toFixed(6)}
          </p>
        </div>
      )}

      {message && (
        <p role="status" className="text-sm text-gray-600">
          {message}
        </p>
      )}
    </div>
  );
}

export default function LocationPicker(props: Props) {
  const apiKey = process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY;

  if (!apiKey) {
    return (
      <p className="rounded-xl border p-4 text-sm text-red-700">
        Google Maps API key is missing.
      </p>
    );
  }

  return (
    <APIProvider apiKey={apiKey}>
      <MapContent {...props} />
    </APIProvider>
  );
}