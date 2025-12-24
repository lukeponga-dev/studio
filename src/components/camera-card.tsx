"use client";

import type { Camera } from '@/lib/types';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import Image from 'next/image';
import { PlaceHolderImages } from '@/lib/placeholder-images';
import { Badge } from './ui/badge';
import { Camera as CameraIcon, AlertTriangle, Wrench } from 'lucide-react';

interface CameraCardProps {
  camera: Camera;
  onSelectCamera: (camera: Camera) => void;
}

export function CameraCard({ camera, onSelectCamera }: CameraCardProps) {
  const placeholder = PlaceHolderImages.find(p => p.id === camera.id);

  return (
    <Card
      className="overflow-hidden cursor-pointer hover:shadow-lg hover:border-primary/50 transition-all duration-300"
      onClick={() => onSelectCamera(camera)}
    >
      <CardHeader className="p-0">
        <div className="relative aspect-video">
          <Image
            src={placeholder?.imageUrl ?? `https://picsum.photos/seed/${camera.id}/400/300`}
            alt={camera.name}
            data-ai-hint={placeholder?.imageHint ?? 'road traffic'}
            fill
            className="object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
          <CardTitle className="absolute bottom-2 left-4 text-primary-foreground text-lg">
            {camera.name}
          </CardTitle>
          <div className="absolute top-2 right-2 flex gap-2">
            {camera.offline && (
              <Badge variant="destructive" className="bg-orange-500 text-white">
                <AlertTriangle className="mr-1 h-3 w-3" /> Offline
              </Badge>
            )}
            {camera.underMaintenance && (
              <Badge variant="destructive" className="bg-yellow-500 text-black">
                <Wrench className="mr-1 h-3 w-3" /> Maint.
              </Badge>
            )}
          </div>
        </div>
      </CardHeader>
      <CardContent className="p-4">
        <p className="text-sm text-muted-foreground truncate">{camera.description}</p>
        <div className="mt-2 flex justify-between items-center text-xs">
          <Badge variant="secondary">{camera.region.name}</Badge>
          <Badge variant="outline">{camera.highway}</Badge>
        </div>
      </CardContent>
    </Card>
  );
}
