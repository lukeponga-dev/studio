"use client";

import { useState } from 'react';
import type { Camera } from '@/lib/types';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { summarizeRouteTraffic, alertUserToSlowTraffic } from '@/ai/flows';
import type { SummarizeRouteTrafficInput, AlertUserToSlowTrafficInput } from '@/ai/flows';
import { Alert, AlertDescription, AlertTitle } from './ui/alert';
import { Loader2, Sparkles, Siren } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { PlaceHolderImages } from '@/lib/placeholder-images';

interface TrafficAnalysisDialogProps {
  isOpen: boolean;
  onClose: () => void;
  cameras: Camera[];
  highways: string[];
}

type AnalysisResult = {
  summary: string;
  alert: {
    shouldAlertUser: boolean;
    alertMessage: string;
  };
};

export function TrafficAnalysisDialog({
  isOpen,
  onClose,
  cameras,
  highways,
}: TrafficAnalysisDialogProps) {
  const [selectedHighway, setSelectedHighway] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [result, setResult] = useState<AnalysisResult | null>(null);
  const { toast } = useToast();

  const toDataURL = (url: string) =>
    fetch(url)
      .then((response) => response.blob())
      .then(
        (blob) =>
          new Promise<string>((resolve, reject) => {
            const reader = new FileReader();
            reader.onloadend = () => resolve(reader.result as string);
            reader.onerror = reject;
            reader.readAsDataURL(blob);
          })
      );

  const handleAnalyze = async () => {
    if (!selectedHighway) return;

    setIsLoading(true);
    setResult(null);

    const routeCameras = cameras.filter(c => c.highway === selectedHighway);

    if (routeCameras.length === 0) {
      toast({
        variant: 'destructive',
        title: 'No Cameras Found',
        description: `No cameras available for highway ${selectedHighway}.`,
      });
      setIsLoading(false);
      return;
    }

    try {
      const cameraDetails = routeCameras.map(c => {
        const placeholder = PlaceHolderImages.find(p => p.id === c.id);
        return {
            name: c.name,
            description: c.description,
            imageUrl: placeholder?.imageUrl ?? c.imageUrl,
        }
      });
      
      const summaryPromise = summarizeRouteTraffic({
        routeDescription: `Traffic on ${selectedHighway}`,
        cameraDetails: cameraDetails,
      });
      
      const cameraImageUrls = await Promise.all(
        routeCameras.slice(0, 5).map(c => {
            const placeholder = PlaceHolderImages.find(p => p.id === c.id);
            return toDataURL(placeholder?.imageUrl ?? c.imageUrl).catch(() => '');
        })
      );

      const alertPromise = alertUserToSlowTraffic({
        routeDescription: `Traffic on ${selectedHighway}`,
        cameraImageUrls: cameraImageUrls.filter(url => url),
        cameraDescriptions: routeCameras.slice(0, 5).map(c => c.description),
      });

      const [summaryResult, alertResult] = await Promise.all([summaryPromise, alertPromise]);

      setResult({
        summary: summaryResult.trafficSummary,
        alert: alertResult,
      });
    } catch (error) {
      console.error('Traffic analysis failed:', error);
      toast({
        variant: 'destructive',
        title: 'Analysis Failed',
        description: 'Could not analyze traffic conditions. Please try again.',
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleOpenChange = (open: boolean) => {
    if (!open) {
      onClose();
      setResult(null);
      setSelectedHighway(null);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={handleOpenChange}>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>AI Traffic Analysis</DialogTitle>
          <DialogDescription>
            Select a highway to get an AI-powered traffic summary and alerts.
          </DialogDescription>
        </DialogHeader>
        <div className="grid gap-4 py-4">
          <Select onValueChange={setSelectedHighway} value={selectedHighway ?? undefined}>
            <SelectTrigger>
              <SelectValue placeholder="Select a highway" />
            </SelectTrigger>
            <SelectContent>
              {highways.map(h => (
                <SelectItem key={h} value={h}>
                  {h}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        {isLoading && (
          <div className="flex items-center justify-center p-8">
            <Loader2 className="h-8 w-8 animate-spin text-primary" />
          </div>
        )}

        {result && (
          <div className="space-y-4">
            {result.alert.shouldAlertUser && (
              <Alert variant="destructive">
                <Siren className="h-4 w-4" />
                <AlertTitle>Traffic Alert!</AlertTitle>
                <AlertDescription>{result.alert.alertMessage}</AlertDescription>
              </Alert>
            )}
            <Alert>
              <Sparkles className="h-4 w-4" />
              <AlertTitle>Traffic Summary</AlertTitle>
              <AlertDescription>{result.summary}</AlertDescription>
            </Alert>
          </div>
        )}

        <DialogFooter>
          <Button onClick={handleAnalyze} disabled={!selectedHighway || isLoading}>
            {isLoading ? 'Analyzing...' : 'Analyze Traffic'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
