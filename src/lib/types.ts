export type Region = {
  id: string;
  name: string;
};

export type Camera = {
  id: string;
  name: string;
  description: string;
  direction: string;
  highway: string;
  region: Region;
  latitude: number;
  longitude: number;
  imageUrl: string;
  offline: boolean;
  underMaintenance: boolean;
};
