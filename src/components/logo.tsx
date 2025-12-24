import { Camera } from 'lucide-react';

export function Logo() {
  return (
    <div className="flex items-center gap-2 font-semibold">
      <Camera className="h-6 w-6 text-primary" />
      <span className="text-lg">Kiwi Traffic Watch</span>
    </div>
  );
}
