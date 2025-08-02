import React from 'react';
import { Settings as SettingsType } from '../types';
import { X, Folder, Printer, FileText } from 'lucide-react';
import { useElectron } from '../hooks/useElectron';

interface SettingsProps {
  isOpen: boolean;
  onClose: () => void;
  settings: SettingsType;
  onSettingsChange: (settings: SettingsType) => void;
}

export const Settings: React.FC<SettingsProps> = ({
  isOpen,
  onClose,
  settings,
  onSettingsChange,
}) => {
  const { isElectron, electronAPI } = useElectron();

  if (!isOpen) return null;

  const handleChange = (key: keyof SettingsType, value: string) => {
    onSettingsChange({ ...settings, [key]: value });
  };

  const handleSelectFolder = async () => {
    if (isElectron && electronAPI) {
      const folderPath = await electronAPI.selectFolder();
      if (folderPath) {
        handleChange('monitorFolder', folderPath);
      }
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg shadow-xl w-96 max-h-[80vh] overflow-y-auto">
        <div className="flex items-center justify-between p-6 border-b">
          <h2 className="text-xl font-semibold text-gray-900">Settings</h2>
          <button
            onClick={onClose}
            className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
        
        <div className="p-6 space-y-6">
          <div>
            <label className="flex items-center gap-2 text-sm font-medium text-gray-700 mb-2">
              <Folder className="w-4 h-4" />
              Monitor Folder
            </label>
            <div className="flex gap-2">
              <input
                type="text"
                value={settings.monitorFolder}
                onChange={(e) => handleChange('monitorFolder', e.target.value)}
                className="flex-1 px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                placeholder="Select folder to monitor..."
                readOnly={isElectron}
              />
              {isElectron && (
                <button
                  onClick={handleSelectFolder}
                  className="px-3 py-2 bg-gray-100 border border-gray-300 rounded-md hover:bg-gray-200 transition-colors"
                >
                  Browse
                </button>
              )}
            </div>
            <p className="text-xs text-gray-500 mt-1">
              {isElectron ? 'Click Browse to select folder' : 'Default: Downloads folder'}
            </p>
          </div>

          <div>
            <label className="flex items-center gap-2 text-sm font-medium text-gray-700 mb-2">
              <Printer className="w-4 h-4" />
              Default Printer
            </label>
            <select
              value={settings.defaultPrinter}
              onChange={(e) => handleChange('defaultPrinter', e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            >
              <option value="">Select printer...</option>
              <option value="HP LaserJet Pro">HP LaserJet Pro</option>
              <option value="Canon PIXMA">Canon PIXMA</option>
              <option value="Brother HL-L2350DW">Brother HL-L2350DW</option>
              <option value="Epson EcoTank">Epson EcoTank</option>
            </select>
          </div>

          <div>
            <label className="flex items-center gap-2 text-sm font-medium text-gray-700 mb-2">
              <FileText className="w-4 h-4" />
              Label Template
            </label>
            <select
              value={settings.template}
              onChange={(e) => handleChange('template', e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            >
              <option value="Avery 5160">Avery 5160 (3×10 labels)</option>
              <option value="Avery 5161">Avery 5161 (2×10 labels)</option>
              <option value="Avery 5162">Avery 5162 (2×7 labels)</option>
            </select>
            <p className="text-xs text-gray-500 mt-1">
              Currently supports Avery 5160 format
            </p>
          </div>
        </div>

        <div className="p-6 border-t bg-gray-50 flex justify-end gap-3">
          <button
            onClick={onClose}
            className="px-4 py-2 text-gray-700 bg-white border border-gray-300 rounded-md hover:bg-gray-50 transition-colors"
          >
            Cancel
          </button>
          <button
            onClick={onClose}
            className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors"
          >
            Save Settings
          </button>
        </div>
      </div>
    </div>
  );
};