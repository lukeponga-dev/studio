"use client";

import type { Camera, Region } from '@/lib/types';
import { useState, useMemo, useCallback, useId } from 'react';
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarInset,
  SidebarMenu,
  SidebarMenuItem,
  SidebarMenuButton,
  SidebarTrigger,
} from '@/components/ui/sidebar';
import { Button } from '@/components/ui/button';
import {
  Bot,
  Camera as CameraIcon,
  Heart,
  List,
  Map as MapIcon,
  RefreshCw,
  X,
} from 'lucide-react';
import { Logo } from './logo';
import { Separator } from './ui/separator';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { useFavorites } from '@/hooks/use-favorites';
import { CameraList } from './camera-list';
import { CameraMap } from './camera-map';
import { CameraDetailsSheet } from './camera-details-sheet';
import { ScrollArea } from './ui/scroll-area';
import { TrafficAnalysisDialog } from './traffic-analysis-dialog';

type DashboardClientProps = {
  cameras: Camera[];
  regions: Region[];
  highways: string[];
};

export function DashboardClient({ cameras, regions, highways }: DashboardClientProps) {
  const [view, setView] = useState<'list' | 'map'>('list');
  const [selectedRegion, setSelectedRegion] = useState<string>('all');
  const [selectedCamera, setSelectedCamera] = useState<Camera | null>(null);
  const [showFavorites, setShowFavorites] = useState(false);
  const { favorites, toggleFavorite, isLoaded } = useFavorites();
  const [isAnalysisDialogOpen, setAnalysisDialogOpen] = useState(false);
  const regionSelectId = useId();

  const handleRefresh = () => {
    // In a real app, this would re-fetch data.
    // For now, we can just close the details sheet as a visual cue.
    setSelectedCamera(null);
  };
  
  const filteredCameras = useMemo(() => {
    let filtered = cameras;

    if (showFavorites) {
        filtered = filtered.filter(camera => favorites.includes(camera.id));
    } else if (selectedRegion !== 'all') {
        filtered = filtered.filter((camera) => camera.region.id === selectedRegion);
    }
    
    return filtered;
  }, [cameras, selectedRegion, showFavorites, favorites]);

  const favoriteCameras = useMemo(() => {
    return cameras.filter(camera => favorites.includes(camera.id));
  }, [cameras, favorites]);


  const handleSelectCamera = useCallback((camera: Camera | null) => {
    setSelectedCamera(camera);
  }, []);

  return (
    <div className="flex h-screen w-full bg-background">
      <Sidebar variant="sidebar" collapsible="icon">
        <SidebarHeader>
          <Logo />
        </SidebarHeader>
        <Separator />
        <SidebarContent>
          <ScrollArea>
            <SidebarMenu>
              <SidebarMenuItem>
                <SidebarMenuButton
                  onClick={() => setView('list')}
                  isActive={view === 'list'}
                  tooltip="List View"
                >
                  <List />
                  <span>List View</span>
                </SidebarMenuButton>
              </SidebarMenuItem>
              <SidebarMenuItem>
                <SidebarMenuButton
                  onClick={() => setView('map')}
                  isActive={view === 'map'}
                  tooltip="Map View"
                >
                  <MapIcon />
                  <span>Map View</span>
                </SidebarMenuButton>
              </SidebarMenuItem>
            </SidebarMenu>

            <Separator />
            
            <SidebarGroup>
              <SidebarGroupLabel>Filters</SidebarGroupLabel>
              <div className="px-2">
                <Select
                  value={selectedRegion}
                  onValueChange={(value) => {
                    setSelectedRegion(value);
                    setShowFavorites(false);
                  }}
                  name="region-select"
                  autoComplete="off"
                >
                  <SelectTrigger disabled={showFavorites} id={regionSelectId}>
                    <SelectValue placeholder="Select Region" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Regions</SelectItem>
                    {regions.map((region) => (
                      <SelectItem key={region.id} value={region.id}>
                        {region.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </SidebarGroup>

            <Separator />
            
            <SidebarGroup>
                <SidebarGroupLabel>
                    Favorites
                </SidebarGroupLabel>
                <SidebarMenu>
                    <SidebarMenuItem>
                        <SidebarMenuButton 
                            onClick={() => {
                                setShowFavorites(s => !s);
                                setSelectedRegion('all');
                            }} 
                            isActive={showFavorites}
                        >
                            <Heart className={showFavorites ? 'fill-red-500 text-red-500' : ''}/>
                            <span>My Favorites</span>
                        </SidebarMenuButton>
                    </SidebarMenuItem>
                    {isLoaded && favoriteCameras.length > 0 && (
                        <div className="mt-2 space-y-1 px-2 text-sm">
                            {favoriteCameras.map(cam => (
                                <button key={cam.id} onClick={() => handleSelectCamera(cam)} className="block w-full text-left p-1 rounded hover:bg-sidebar-accent">
                                    <span className="truncate">{cam.name}</span>
                                </button>
                            ))}
                        </div>
                    )}
                </SidebarMenu>
            </SidebarGroup>
          </ScrollArea>
        </SidebarContent>
      </Sidebar>

      <SidebarInset>
        <header className="flex h-14 items-center gap-4 border-b bg-card px-4 lg:h-[60px] lg:px-6">
          <SidebarTrigger className="md:hidden" />
          <div className="flex-1">
            <h1 className="text-lg font-semibold md:text-2xl">
              {showFavorites ? 'Favorite Cameras' : selectedRegion === 'all' ? 'All Cameras' : regions.find(r => r.id === selectedRegion)?.name}
            </h1>
          </div>
          <Button variant="ghost" size="icon" onClick={() => setAnalysisDialogOpen(true)}>
            <Bot className="h-5 w-5" />
            <span className="sr-only">Traffic Analysis</span>
          </Button>
          <Button variant="ghost" size="icon" onClick={handleRefresh}>
            <RefreshCw className="h-5 w-5" />
            <span className="sr-only">Refresh</span>
          </Button>
        </header>

        <main className="flex flex-1 flex-col" style={{ height: 'calc(100vh - 60px)' }}>
            {view === 'list' && (
              <CameraList cameras={filteredCameras} onSelectCamera={handleSelectCamera} />
            )}
            {view === 'map' && (
              <CameraMap cameras={filteredCameras} onSelectCamera={handleSelectCamera} />
            )}
        </main>
      </SidebarInset>
      
      <CameraDetailsSheet
        camera={selectedCamera}
        onOpenChange={(isOpen) => !isOpen && setSelectedCamera(null)}
        isFavorite={selectedCamera ? favorites.includes(selectedCamera.id) : false}
        onToggleFavorite={toggleFavorite}
      />
      <TrafficAnalysisDialog
        isOpen={isAnalysisDialogOpen}
        onClose={() => setAnalysisDialogOpen(false)}
        cameras={cameras}
        highways={highways}
      />
    </div>
  );
}
