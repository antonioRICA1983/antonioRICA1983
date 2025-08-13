import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { Label } from './ui/label';
import { Switch } from './ui/switch';
import { Slider } from './ui/slider';
import { Separator } from './ui/separator';
import { 
  Sun, 
  Moon, 
  Volume2, 
  VolumeX,
  Type,
  Palette,
  Settings as SettingsIcon
} from 'lucide-react';

const SettingsPanel = ({ 
  isOpen, 
  onClose,
  darkMode,
  setDarkMode,
  fontSize,
  setFontSize,
  ttsEnabled,
  setTtsEnabled,
  ttsSettings,
  setTtsSettings
}) => {
  if (!isOpen) return null;

  const handleTTSTest = () => {
    if ('speechSynthesis' in window) {
      const utterance = new SpeechSynthesisUtterance('Teste de narração ativado. Esta é uma mensagem de exemplo.');
      utterance.lang = 'pt-BR';
      utterance.rate = ttsSettings.rate;
      utterance.pitch = ttsSettings.pitch;
      utterance.volume = ttsSettings.volume;
      speechSynthesis.speak(utterance);
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center">
      <Card className="w-full max-w-md mx-4 max-h-[80vh] overflow-y-auto">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <SettingsIcon className="w-5 h-5" />
            Configurações
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* Theme Settings */}
          <div className="space-y-3">
            <Label className="text-base font-semibold">Aparência</Label>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                {darkMode ? <Moon className="w-4 h-4" /> : <Sun className="w-4 h-4" />}
                <Label>Modo Escuro</Label>
              </div>
              <Switch
                checked={darkMode}
                onCheckedChange={setDarkMode}
              />
            </div>
          </div>

          <Separator />

          {/* Font Size Settings */}
          <div className="space-y-3">
            <Label className="text-base font-semibold flex items-center gap-2">
              <Type className="w-4 h-4" />
              Tamanho da Fonte
            </Label>
            <div className="space-y-2">
              <div className="flex justify-between text-sm text-slate-600 dark:text-slate-400">
                <span>Pequena</span>
                <span>Grande</span>
              </div>
              <Slider
                value={[fontSize]}
                onValueChange={(value) => setFontSize(value[0])}
                min={12}
                max={20}
                step={1}
                className="w-full"
              />
              <div className="text-center text-sm text-slate-600 dark:text-slate-400">
                Tamanho atual: {fontSize}px
              </div>
            </div>
          </div>

          <Separator />

          {/* Text-to-Speech Settings */}
          <div className="space-y-3">
            <Label className="text-base font-semibold flex items-center gap-2">
              {ttsEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
              Narração por Voz
            </Label>
            
            <div className="flex items-center justify-between">
              <Label>Ativar Narração</Label>
              <Switch
                checked={ttsEnabled}
                onCheckedChange={setTtsEnabled}
              />
            </div>

            {ttsEnabled && (
              <div className="space-y-4 pt-2">
                {/* Voice Rate */}
                <div className="space-y-2">
                  <Label className="text-sm">Velocidade</Label>
                  <Slider
                    value={[ttsSettings.rate]}
                    onValueChange={(value) => setTtsSettings(prev => ({...prev, rate: value[0]}))}
                    min={0.5}
                    max={2}
                    step={0.1}
                    className="w-full"
                  />
                  <div className="text-xs text-slate-600 dark:text-slate-400 text-center">
                    {ttsSettings.rate}x
                  </div>
                </div>

                {/* Voice Pitch */}
                <div className="space-y-2">
                  <Label className="text-sm">Tom</Label>
                  <Slider
                    value={[ttsSettings.pitch]}
                    onValueChange={(value) => setTtsSettings(prev => ({...prev, pitch: value[0]}))}
                    min={0.5}
                    max={2}
                    step={0.1}
                    className="w-full"
                  />
                  <div className="text-xs text-slate-600 dark:text-slate-400 text-center">
                    {ttsSettings.pitch}
                  </div>
                </div>

                {/* Voice Volume */}
                <div className="space-y-2">
                  <Label className="text-sm">Volume</Label>
                  <Slider
                    value={[ttsSettings.volume]}
                    onValueChange={(value) => setTtsSettings(prev => ({...prev, volume: value[0]}))}
                    min={0}
                    max={1}
                    step={0.1}
                    className="w-full"
                  />
                  <div className="text-xs text-slate-600 dark:text-slate-400 text-center">
                    {Math.round(ttsSettings.volume * 100)}%
                  </div>
                </div>

                {/* Test TTS */}
                <Button 
                  onClick={handleTTSTest} 
                  variant="outline" 
                  size="sm" 
                  className="w-full"
                >
                  <Volume2 className="w-4 h-4 mr-2" />
                  Testar Narração
                </Button>
              </div>
            )}
          </div>

          <Separator />

          {/* Actions */}
          <div className="flex gap-2 pt-4">
            <Button variant="outline" onClick={onClose} className="flex-1">
              Fechar
            </Button>
            <Button onClick={onClose} className="flex-1">
              Salvar
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default SettingsPanel;