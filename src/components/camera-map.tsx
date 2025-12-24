"use client";

import { useState } from 'react';
import type { Camera } from '@/lib/types';
import {
  APIProvider,
  Map,
  AdvancedMarker,
  Pin,
  InfoWindow,
} from '@vis.gl/react-google-maps';
import { Button } from './ui/button';
import { Camera as CameraIcon } from 'lucide-react';

interface CameraMapProps {
  cameras: Camera[];
  onSelectCamera: (camera: Camera) => void;
}

export function CameraMap({ cameras, onSelectCamera }: CameraMapProps) {
  const [activeMarker, setActiveMarker] = useState<Camera | null>(null);
  
  // A default center for NZ, can be adjusted
  const defaultCenter = { lat: -41.2865, lng: 174.7762 };

  const apiKey = process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY;

  if (!apiKey) {
    return (
      <div className="flex h-full w-full items-center justify-center bg-muted">
        <div className="text-center p-4">
          <h2 className="text-xl font-semibold">Map Unavailable</h2>
          <p className="text-muted-foreground mt-2">
            Google Maps API key is not configured. Please set the <code className="bg-card p-1 rounded">NEXT_PUBLIC_GOOGLE_MAPS_API_KEY</code> environment variable.
          </p>
        </div>
      </div>
    );
  }

  return (
    <APIProvider apiKey={apiKey}>
      <Map
        mapId="kiwi-traffic-map"
        defaultZoom={5}
        defaultCenter={defaultCenter}
        gestureHandling={'greedy'}
        disableDefaultUI={true}
        className="w-full h-full"
      >
        {cameras.map((camera) => (
          <AdvancedMarker
            key={camera.id}
            position={{ lat: camera.latitude, lng: camera.longitude }}
            onClick={() => setActiveMarker(camera)}
          >
             <Pin
                background={'hsl(var(--primary))'}
                borderColor={'hsl(var(--primary-foreground))'}
                glyphColor={'hsl(var(--primary-foreground))'}
              >
                <CameraIcon className="h-4 w-4" />
             </Pin>
          </AdvancedMarker>
        ))}

        {activeMarker && (
          <InfoWindow
            position={{
              lat: activeMarker.latitude,
              lng: activeMarker.longitude,
            }}
            onCloseClick={() => setActiveMarker(null)}
          >
            <div className="p-1 max-w-xs">
              <h3 className="font-bold">{activeMarker.name}</h3>
              <p className="text-muted-foreground text-xs mt-1">{activeMarker.description}</p>
              <Button size="sm" className="mt-2 w-full" onClick={() => onSelectCamera(activeMarker)}>
                View Details
              </Button>
            </div>
          </InfoWindow>
        )}
      </Map>
    </APIProvider>
  );
}
