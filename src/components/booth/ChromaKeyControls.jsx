import React, { useState } from 'react';
import { Settings, Paintbrush, Sliders, Monitor } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Slider } from '@/components/ui/slider';
import { Switch } from '@/components/ui/switch';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover';
import { Label } from '@/components/ui/label';
import { translations } from '../translations';

export default function ChromaKeyControls({ settings, onSettingsChange, orientation, onOrientationChange, disabled, language = 'nl' }) {
  const [isOpen, setIsOpen] = useState(false);
  
  const t = translations[language];

  const handleColorChange = (e) => {
    onSettingsChange({ ...settings, keyColor: e.target.value });
  };

  const handleSensitivityChange = (value) => {
    onSettingsChange({ ...settings, sensitivity: value[0] });
  };

  const handleSmoothingChange = (value) => {
    onSettingsChange({ ...settings, smoothing: value[0] });
  };

  // Convert hex color to RGB
  const hexToRgb = (hex) => {
    const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
    return result ? {
      r: parseInt(result[1], 16),
      g: parseInt(result[2], 16),
      b: parseInt(result[3], 16)
    } : { r: 0, g: 255, b: 0 };
  };

  const rgb = hexToRgb(settings.keyColor);

  return (
    <Popover open={isOpen} onOpenChange={setIsOpen}>
      <PopoverTrigger asChild>
        <Button
          variant="outline"
          size="lg"
          disabled={disabled}
          className="bg-gray-800 border-[#831f82] hover:bg-gray-700 text-white h-16 px-6 hover:border-[#8b6faf]"
        >
          <Settings className="w-5 h-5 mr-3" />
          {t.greenScreenSettings}
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-80 bg-gray-900 border-gray-700 text-white" align="end">
        <div className="space-y-6">
          <div>
            <h3 className="font-semibold text-lg mb-4 flex items-center gap-2">
              <Sliders className="w-5 h-5 text-[#831f82]" />
              {t.chromaKeySettings}
            </h3>
          </div>

          <div className="space-y-2">
            <Label className="flex items-center gap-2 text-sm">
              <Paintbrush className="w-4 h-4 text-[#8b6faf]" />
              {t.keyColor}
            </Label>
            <div className="flex gap-3 items-center">
              <input
                type="color"
                value={settings.keyColor}
                onChange={handleColorChange}
                className="w-20 h-12 rounded cursor-pointer border-2 border-[#831f82]"
              />
              <div className="flex-1 text-xs text-gray-400">
                RGB: {rgb.r}, {rgb.g}, {rgb.b}
              </div>
            </div>
            <p className="text-xs text-gray-400 mt-1">
              {t.keyColorInstructions}
            </p>
          </div>

          <div className="space-y-2">
            <Label className="text-sm">
              {t.sensitivity}: {settings.sensitivity}
            </Label>
            <Slider
              value={[settings.sensitivity]}
              onValueChange={handleSensitivityChange}
              min={10}
              max={150}
              step={1}
              className="w-full"
            />
            <p className="text-xs text-gray-400">
              {t.sensitivityHelp}
            </p>
          </div>

          <div className="space-y-2">
            <Label className="text-sm">
              {t.smoothing}: {settings.smoothing}
            </Label>
            <Slider
              value={[settings.smoothing]}
              onValueChange={handleSmoothingChange}
              min={0}
              max={50}
              step={1}
              className="w-full"
            />
            <p className="text-xs text-gray-400">
              {t.smoothingHelp}
            </p>
          </div>

          <div className="pt-4 border-t border-gray-700 space-y-4">
            <div className="flex items-center justify-between">
              <Label className="flex items-center gap-2 text-sm">
                <Monitor className="w-4 h-4 text-[#8b6faf]" />
                Orientation Mode
              </Label>
              <div className="flex items-center gap-2">
                <span className="text-xs text-gray-400">Portrait</span>
                <Switch
                  checked={orientation === 'landscape'}
                  onCheckedChange={(checked) => onOrientationChange(checked ? 'landscape' : 'portrait')}
                />
                <span className="text-xs text-gray-400">Landscape</span>
              </div>
            </div>

            <Button
              onClick={() => onSettingsChange({
                keyColor: '#00ff00',
                sensitivity: 50,
                smoothing: 10
              })}
              variant="outline"
              className="w-full border-[#831f82] hover:bg-[#831f82] hover:text-white"
            >
              {t.resetDefaults}
            </Button>
          </div>
        </div>
      </PopoverContent>
    </Popover>
  );
}