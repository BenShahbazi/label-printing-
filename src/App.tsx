import React, { useState } from 'react';
import { useEffect } from 'react';
import { Settings as SettingsIcon, Monitor, Printer } from 'lucide-react';
import { Settings } from './components/Settings';
import { FileUpload } from './components/FileUpload';
import { BarcodeDisplay } from './components/BarcodeDisplay';
import { LabelControls } from './components/LabelControls';
import { Settings as SettingsType, LabelData } from './types';
import { useElectron } from './hooks/useElectron';

function App() {
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [settings, setSettings] = useState<SettingsType>({
    monitorFolder: 'C:\\Users\\Username\\Downloads',
    defaultPrinter: '',
    template: 'Avery 5160',
  });
  const [labelData, setLabelData] = useState<LabelData | null>(null);
  const [isMonitoring, setIsMonitoring] = useState(true);
  const { isElectron, electronAPI } = useElectron();

  useEffect(() => {
    if (isElectron && electronAPI) {
      // Load available printers
      electronAPI.getPrinters().then(printers => {
        if (printers.length > 0 && !settings.defaultPrinter) {
          setSettings(prev => ({ ...prev, defaultPrinter: printers[0] }));
        }
      });

      // Start folder monitoring if folder is set
      if (settings.monitorFolder) {
        electronAPI.startFolderMonitoring(settings.monitorFolder);
      }
    }
  }, [isElectron, electronAPI]);

  useEffect(() => {
    if (isElectron && electronAPI && settings.monitorFolder) {
      electronAPI.startFolderMonitoring(settings.monitorFolder).then(result => {
        setIsMonitoring(result.success);
      });
    }
  }, [settings.monitorFolder, isElectron, electronAPI]);

  const handlePrint = (nextRow: number, nextColumn: number) => {
    console.log(`Next label position: Row ${nextRow}, Column ${nextColumn}`);
    // In a real app, this would update the default position for next use
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Menu Bar */}
      <div className="bg-white border-b border-gray-200 px-6 py-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <h1 className="text-xl font-semibold text-gray-900">
              PDF Label Printer {isElectron ? '(Desktop)' : '(Web)'}
            </h1>
            <div className="flex items-center gap-2 text-sm">
              <Monitor className="w-4 h-4" />
              <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                (isElectron ? isMonitoring : true)
                  ? 'bg-green-100 text-green-700' 
                  : 'bg-gray-100 text-gray-700'
              }`}>
                {(isElectron ? isMonitoring : true) ? 'Monitoring' : 'Stopped'}
              </span>
            </div>
          </div>
          
          <div className="flex items-center gap-2">
            <button
              onClick={() => setIsSettingsOpen(true)}
              className="flex items-center gap-2 px-4 py-2 text-gray-700 hover:bg-gray-100 rounded-md transition-colors"
            >
              <SettingsIcon className="w-4 h-4" />
              Settings
            </button>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-6 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Left Column */}
          <div className="space-y-8">
            <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
              <h2 className="text-lg font-semibold text-gray-900 mb-6">File Monitor</h2>
              <FileUpload onFileProcessed={setLabelData} />
            </div>

            <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
              <h2 className="text-lg font-semibold text-gray-900 mb-6">Barcode Preview</h2>
              <BarcodeDisplay labelData={labelData} />
            </div>
          </div>

          {/* Right Column */}
          <div className="space-y-8">
            <LabelControls
              labelData={labelData}
              settings={settings}
              onPrint={handlePrint}
            />

            {/* Status Information */}
            <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">System Status</h3>
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-sm text-gray-600">Monitor Folder</span>
                  <span className="text-sm font-medium text-gray-900">{settings.monitorFolder}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-gray-600">Default Printer</span>
                  <span className="text-sm font-medium text-gray-900">
                    {settings.defaultPrinter || 'Not configured'}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-gray-600">Label Template</span>
                  <span className="text-sm font-medium text-gray-900">{settings.template}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-gray-600">Barcode Format</span>
                  <span className="text-sm font-medium text-gray-900">Code 39</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Settings Modal */}
      <Settings
        isOpen={isSettingsOpen}
        onClose={() => setIsSettingsOpen(false)}
        settings={settings}
        onSettingsChange={setSettings}
      />
    </div>
  );
}

export default App;