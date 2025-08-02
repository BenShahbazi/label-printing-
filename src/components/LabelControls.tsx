import React, { useState, useEffect } from 'react';
import { Settings, Printer, Hash, Grid, AlertTriangle } from 'lucide-react';
import { LabelData } from '../types';
import { AVERY_5160, getMaxLabelsFromPosition, getNextPosition } from '../utils/averyTemplate';
import { createLabelPDF } from '../utils/pdfProcessor';
import { useElectron } from '../hooks/useElectron';

interface LabelControlsProps {
  labelData: LabelData | null;
  settings: any;
  onPrint: (nextRow: number, nextColumn: number) => void;
}

export const LabelControls: React.FC<LabelControlsProps> = ({
  labelData,
  settings,
  onPrint,
}) => {
  const [labelCount, setLabelCount] = useState(1);
  const [startRow, setStartRow] = useState(1);
  const [startColumn, setStartColumn] = useState(1);
  const [maxLabels, setMaxLabels] = useState(30);
  const [warning, setWarning] = useState('');
  const { isElectron, electronAPI } = useElectron();

  useEffect(() => {
    const max = getMaxLabelsFromPosition(startRow, startColumn, AVERY_5160);
    setMaxLabels(max);
    
    if (labelCount > max) {
      setLabelCount(max);
      setWarning(`Number of labels adjusted to ${max} based on starting position`);
    } else {
      setWarning('');
    }
  }, [startRow, startColumn, labelCount]);

  const handlePrint = async () => {
    if (!labelData) return;

    try {
      const pdfBlob = await createLabelPDF(labelData, startRow, startColumn, labelCount);
      
      if (isElectron && electronAPI) {
        // Use Electron's save dialog
        const arrayBuffer = await pdfBlob.arrayBuffer();
        const fileName = `labels_${labelData.barcode}_${Date.now()}.pdf`;
        const result = await electronAPI.savePDF(arrayBuffer, fileName);
        
        if (!result.success) {
          console.error('Save error:', result.error);
          return;
        }
      } else {
        // Fallback to browser download
        const url = URL.createObjectURL(pdfBlob);
        const link = document.createElement('a');
        link.href = url;
        link.download = `labels_${labelData.barcode}_${Date.now()}.pdf`;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        URL.revokeObjectURL(url);
      }

      // Calculate next position
      const nextPosition = getNextPosition(startRow, startColumn, labelCount, AVERY_5160);
      onPrint(nextPosition.row, nextPosition.column);
      
      // Update form with next position
      setStartRow(nextPosition.row);
      setStartColumn(nextPosition.column);
    } catch (error) {
      console.error('Print error:', error);
    }
  };

  const handlePrintToPrinter = async () => {
    if (!labelData || !isElectron || !electronAPI) return;

    try {
      const pdfBlob = await createLabelPDF(labelData, startRow, startColumn, labelCount);
      const arrayBuffer = await pdfBlob.arrayBuffer();
      
      const result = await electronAPI.printPDF(arrayBuffer, settings.defaultPrinter);
      
      if (result.success) {
        // Calculate next position
        const nextPosition = getNextPosition(startRow, startColumn, labelCount, AVERY_5160);
        onPrint(nextPosition.row, nextPosition.column);
        
        // Update form with next position
        setStartRow(nextPosition.row);
        setStartColumn(nextPosition.column);
      } else {
        console.error('Print error:', result.error);
      }
    } catch (error) {
      console.error('Print error:', error);
    }
  };

  return (
    <div className="bg-white border border-gray-200 rounded-lg p-6">
      <h3 className="text-lg font-semibold text-gray-900 mb-6 flex items-center gap-2">
        <Grid className="w-5 h-5" />
        Label Settings
      </h3>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            <Hash className="w-4 h-4 inline mr-1" />
            Number of Labels
          </label>
          <input
            type="number"
            min="1"
            max={maxLabels}
            value={labelCount}
            onChange={(e) => setLabelCount(Math.max(1, Math.min(maxLabels, parseInt(e.target.value) || 1)))}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            disabled={!labelData}
          />
          <p className="text-xs text-gray-500 mt-1">Max: {maxLabels} from current position</p>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Starting Row
          </label>
          <input
            type="number"
            min="1"
            max="10"
            value={startRow}
            onChange={(e) => setStartRow(Math.max(1, Math.min(10, parseInt(e.target.value) || 1)))}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            disabled={!labelData}
          />
          <p className="text-xs text-gray-500 mt-1">Range: 1-10</p>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Starting Column
          </label>
          <input
            type="number"
            min="1"
            max="3"
            value={startColumn}
            onChange={(e) => setStartColumn(Math.max(1, Math.min(3, parseInt(e.target.value) || 1)))}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            disabled={!labelData}
          />
          <p className="text-xs text-gray-500 mt-1">Range: 1-3</p>
        </div>
      </div>

      {warning && (
        <div className="flex items-center gap-2 p-3 bg-yellow-50 border border-yellow-200 rounded-md mb-6">
          <AlertTriangle className="w-4 h-4 text-yellow-600" />
          <p className="text-sm text-yellow-700">{warning}</p>
        </div>
      )}

      <div className="flex items-center justify-between">
        <div className="text-sm text-gray-600">
          <p>Template: Avery 5160 (3×10 labels)</p>
          <p>Printer: {settings.defaultPrinter || 'Not selected'}</p>
        </div>
        
        <div className="flex gap-2">
          <button
            onClick={handlePrint}
            disabled={!labelData}
            className="flex items-center gap-2 px-4 py-3 bg-gray-600 text-white rounded-md hover:bg-gray-700 disabled:bg-gray-300 disabled:cursor-not-allowed transition-colors"
          >
            Save PDF
          </button>
          
          {isElectron && (
            <button
              onClick={handlePrintToPrinter}
              disabled={!labelData || !settings.defaultPrinter}
              className="flex items-center gap-2 px-4 py-3 bg-blue-600 text-white rounded-md hover:bg-blue-700 disabled:bg-gray-300 disabled:cursor-not-allowed transition-colors"
            >
              <Printer className="w-4 h-4" />
              Print Labels
            </button>
          )}
        </div>
      </div>
    </div>
  );
};