"use client";

import type { Camera } from '@/lib/types';
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetDescription,
  SheetFooter
} from '@/components/ui/sheet';
import Image from 'next/image';
import { PlaceHolderImages } from '@/lib/placeholder-images';
import { Badge } from './ui/badge';
import { Button } from './ui/button';
import { Heart, Volume2, X } from 'lucide-react';
import { useTTS } from '@/hooks/use-tts';

interface CameraDetailsSheetProps {
  camera: Camera | null;
  onOpenChange: (open: boolean) => void;
  isFavorite: boolean;
  onToggleFavorite: (cameraId: string) => void;
}

export function CameraDetailsSheet({
  camera,
  onOpenChange,
  isFavorite,
  onToggleFavorite,
}: CameraDetailsSheetProps) {
  const { speak, isSpeaking } = useTTS();
  const placeholder = camera ? PlaceHolderImages.find(p => p.id === camera.id) : null;

  const handleSpeak = () => {
    if (camera) {
      const textToSpeak = `${camera.name}. ${camera.description}. Direction: ${camera.direction}. Highway: ${camera.highway}.`;
      speak(textToSpeak);
    }
  };

  return (
    <Sheet open={!!camera} onOpenChange={onOpenChange}>
      <SheetContent className="sm:max-w-lg w-full p-0 flex flex-col">
        {camera && (
          <>
            <SheetHeader className="p-6 pb-0">
              <SheetTitle>{camera.name}</SheetTitle>
              <SheetDescription>{camera.description}</SheetDescription>
            </SheetHeader>
            <div className="relative aspect-video w-full mt-4">
              <Image
                src={placeholder?.imageUrl ?? `https://picsum.photos/seed/${camera.id}/600/400`}
                alt={camera.name}
                data-ai-hint={placeholder?.imageHint ?? 'road traffic'}
                fill
                className="object-cover"
              />
            </div>
            <div className="p-6 space-y-4 flex-1 overflow-y-auto">
                <div className="flex flex-wrap gap-2">
                    <Badge variant="secondary">Region: {camera.region.name}</Badge>
                    <Badge variant="secondary">Highway: {camera.highway}</Badge>
                    <Badge variant="secondary">Direction: {camera.direction}</Badge>
                </div>
                {camera.offline && (
                    <p className="text-destructive font-medium">This camera is currently offline.</p>
                )}
                {camera.underMaintenance && (
                    <p className="text-yellow-600 dark:text-yellow-400 font-medium">This camera is under maintenance.</p>
                )}
            </div>
            <SheetFooter className="p-6 pt-0 border-t bg-background sticky bottom-0">
                <div className="flex w-full gap-2">
                    <Button variant="outline" size="icon" onClick={handleSpeak} disabled={isSpeaking}>
                        <Volume2 className="h-5 w-5" />
                        <span className="sr-only">Read details aloud</span>
                    </Button>
                    <Button variant={isFavorite ? 'secondary' : 'default'} className="flex-1" onClick={() => onToggleFavorite(camera.id)}>
                        <Heart className={`mr-2 h-4 w-4 ${isFavorite ? 'fill-red-500 text-red-500' : ''}`} />
                        {isFavorite ? 'Remove from Favorites' : 'Add to Favorites'}
                    </Button>
                </div>
            </SheetFooter>
          </>
        )}
      </SheetContent>
    </Sheet>
  );
}
