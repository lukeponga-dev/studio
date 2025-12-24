"use client";

import type { Camera } from '@/lib/types';
import { CameraCard } from './camera-card';
import { ScrollArea } from './ui/scroll-area';

interface CameraListProps {
  cameras: Camera[];
  onSelectCamera: (camera: Camera) => void;
}

export function CameraList({ cameras, onSelectCamera }: CameraListProps) {
  if (cameras.length === 0) {
    return (
      <div className="flex h-full items-center justify-center text-muted-foreground">
        <p>No cameras found.</p>
      </div>
    );
  }

  return (
    <ScrollArea className="h-full">
      <div className="grid gap-4 p-4 sm:grid-cols-2 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {cameras.map((camera) => (
          <CameraCard
            key={camera.id}
            camera={camera}
            onSelectCamera={onSelectCamera}
          />
        ))}
      </div>
    </ScrollArea>
  );
}
