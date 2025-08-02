import React, { useEffect, useState } from 'react';
import { LabelData } from '../types';
import { generateBarcode } from '../utils/barcodeGenerator';

interface BarcodeDisplayProps {
  labelData: LabelData | null;
}

export const BarcodeDisplay: React.FC<BarcodeDisplayProps> = ({ labelData }) => {
  const [barcodeImage, setBarcodeImage] = useState<string>('');

  useEffect(() => {
    if (labelData) {
      const barcodeDataUrl = generateBarcode(labelData.barcode);
      setBarcodeImage(barcodeDataUrl);
    } else {
      setBarcodeImage('');
    }
  }, [labelData]);

  if (!labelData) {
    return (
      <div className="bg-gray-50 border-2 border-dashed border-gray-300 rounded-lg p-8 text-center">
        <p className="text-gray-500">No barcode data available</p>
        <p className="text-sm text-gray-400 mt-1">Upload a PDF file to see barcode preview</p>
      </div>
    );
  }

  return (
    <div className="bg-white border border-gray-200 rounded-lg p-6 text-center">
      <h3 className="text-sm font-medium text-gray-700 mb-4">Label Preview</h3>
      {barcodeImage && (
        <div className="flex flex-col items-center space-y-4">
          <img
            src={barcodeImage}
            alt="Barcode"
            className="border border-gray-200 rounded"
          />
          <div className="text-center">
            <p className="text-lg font-mono font-semibold">{labelData.barcode}</p>
            {labelData.description && (
              <div className="text-xs text-gray-600 mt-1 whitespace-pre-line">
                {labelData.description.split('\n').map((line, index) => (
                  <div key={index}>
                    {line.includes('**') ? (
                      <span dangerouslySetInnerHTML={{
                        __html: line.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
                      }} />
                    ) : (
                      line
                    )}
                  </div>
                ))}
              </div>
            )}
            <p className="text-sm text-gray-600">Code 39 Format • 36pt • Helvetica 12pt</p>
          </div>
        </div>
      )}
    </div>
  );
};