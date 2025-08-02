import React, { useCallback, useState } from 'react';
import { useEffect } from 'react';
import { Upload, FileText, AlertCircle, CheckCircle } from 'lucide-react';
import { extractPDFContent } from '../utils/pdfProcessor';
import { LabelData } from '../types';
import { useElectron } from '../hooks/useElectron';

interface FileUploadProps {
  onFileProcessed: (labelData: LabelData | null) => void;
}

export const FileUpload: React.FC<FileUploadProps> = ({ onFileProcessed }) => {
  const [isDragging, setIsDragging] = useState(false);
  const [status, setStatus] = useState<'idle' | 'processing' | 'success' | 'error' | 'ignored'>('idle');
  const [message, setMessage] = useState('');
  const { isElectron, electronAPI } = useElectron();

  useEffect(() => {
    if (isElectron && electronAPI) {
      const handleFileAdded = async (event: any, filePath: string) => {
        setStatus('processing');
        setMessage(`Processing: ${filePath.split(/[\\/]/).pop()}`);
        
        try {
          const fileResult = await electronAPI.readFile(filePath);
          if (fileResult.success && fileResult.data && fileResult.name) {
            const file = new File([fileResult.data], fileResult.name, { type: 'application/pdf' });
            await handleFile(file);
          } else {
            setStatus('error');
            setMessage('Error reading file from folder');
          }
        } catch (error) {
          setStatus('error');
          setMessage('Error processing monitored file');
        }
      };

      const handleWatchError = (event: any, error: string) => {
        setStatus('error');
        setMessage(`Folder monitoring error: ${error}`);
      };

      electronAPI.onFileAdded(handleFileAdded);
      electronAPI.onFolderWatchError(handleWatchError);

      return () => {
        electronAPI.removeAllListeners('file-added');
        electronAPI.removeAllListeners('folder-watch-error');
      };
    }
  }, [isElectron, electronAPI]);

  const handleFile = async (file: File) => {
    if (!file.type.includes('pdf')) {
      setStatus('error');
      setMessage('Please upload a PDF file only');
      return;
    }

    setStatus('processing');
    setMessage('Processing PDF...');

    try {
      const labelData = await extractPDFContent(file);
      
      if (labelData) {
        setStatus('success');
        setMessage(`Barcode extracted: ${labelData.barcode}`);
        onFileProcessed(labelData);
      } else {
        setStatus('ignored');
        setMessage('PDF contains more than barcode content - ignored');
        onFileProcessed(null);
      }
    } catch (error) {
      setStatus('error');
      setMessage('Error processing PDF file');
      onFileProcessed(null);
    }
  };

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    
    const files = Array.from(e.dataTransfer.files);
    if (files.length > 0) {
      handleFile(files[0]);
    }
  }, []);

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (files && files.length > 0) {
      handleFile(files[0]);
    }
  };

  const getStatusIcon = () => {
    switch (status) {
      case 'processing':
        return <div className="w-5 h-5 border-2 border-blue-600 border-t-transparent rounded-full animate-spin" />;
      case 'success':
        return <CheckCircle className="w-5 h-5 text-green-600" />;
      case 'error':
      case 'ignored':
        return <AlertCircle className="w-5 h-5 text-yellow-600" />;
      default:
        return <Upload className="w-8 h-8 text-gray-400" />;
    }
  };

  const getStatusColor = () => {
    switch (status) {
      case 'success':
        return 'border-green-300 bg-green-50';
      case 'error':
        return 'border-red-300 bg-red-50';
      case 'ignored':
        return 'border-yellow-300 bg-yellow-50';
      case 'processing':
        return 'border-blue-300 bg-blue-50';
      default:
        return isDragging ? 'border-blue-400 bg-blue-50' : 'border-gray-300 bg-gray-50';
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-2 text-sm text-gray-600">
        <FileText className="w-4 h-4" />
        <span>{isElectron ? 'Folder Monitor' : 'Folder Monitor Simulation'}</span>
      </div>
      
      <div
        onDrop={handleDrop}
        onDragOver={(e) => {
          e.preventDefault();
          setIsDragging(true);
        }}
        onDragLeave={() => setIsDragging(false)}
        className={`border-2 border-dashed rounded-lg p-8 text-center transition-all ${getStatusColor()}`}
      >
        <div className="flex flex-col items-center space-y-4">
          {getStatusIcon()}
          
          {status === 'idle' ? (
            <>
              <p className="text-gray-600">
                {isElectron ? 'Monitoring folder for PDF files or d' : 'D'}rop a PDF file here or{' '}
                <label className="text-blue-600 hover:text-blue-700 cursor-pointer underline">
                  browse to upload
                  <input
                    type="file"
                    accept=".pdf"
                    onChange={handleFileSelect}
                    className="hidden"
                  />
                </label>
              </p>
              <p className="text-sm text-gray-500">
                {isElectron 
                  ? 'PDF files added to the monitored folder will be automatically processed'
                  : 'Only PDF files with barcode content will be processed'
                }
              </p>
            </>
          ) : (
            <p className={`text-sm font-medium ${
              status === 'success' ? 'text-green-700' :
              status === 'error' ? 'text-red-700' :
              status === 'ignored' ? 'text-yellow-700' :
              'text-blue-700'
            }`}>
              {message}
            </p>
          )}
        </div>
      </div>
    </div>
  );
};