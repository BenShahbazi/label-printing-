import { LabelData } from '../types';
import { AVERY_5160, getLabelPosition } from './averyTemplate';
import { generateBarcodeForPDF } from './barcodeGenerator';
import * as pdfjsLib from 'pdfjs-dist';
import pdfjsWorker from 'pdfjs-dist/build/pdf.worker.mjs?url';

// Configure PDF.js worker with Vite URL import
pdfjsLib.GlobalWorkerOptions.workerSrc = pdfjsWorker;

export const extractPDFContent = async (file: File): Promise<LabelData | null> => {
  try {
    // Convert file to array buffer
    const arrayBuffer = await file.arrayBuffer();
    
    // Load PDF document
    const pdf = await pdfjsLib.getDocument({ data: arrayBuffer }).promise;
    
    let fullText = '';
    
    // Extract text from all pages
    for (let pageNum = 1; pageNum <= pdf.numPages; pageNum++) {
      const page = await pdf.getPage(pageNum);
      const textContent = await page.getTextContent();
      
      // Combine all text items
      const pageText = textContent.items
        .map((item: any) => item.str)
        .join(' ');
      
      fullText += pageText + ' ';
    }
    
    const text = fullText.trim();
    console.log('Extracted PDF text:', text);
    
    // Split text into words and filter out empty ones
    const words = text.split(/\s+/).filter(word => word.trim().length > 0);
    
    // Process the content if it's not too large (likely a product label)
    if (words.length <= 50 && text.length < 1000) {
      let barcodeContent = '';
      let descriptionText = '';
      
      // Look for potential barcode patterns (numbers, model numbers, etc.)
      for (const word of words) {
        const cleanWord = word.trim().replace(/[^A-Z0-9]/g, '');
        // Look for patterns like "96920" or similar product codes
        if (cleanWord.length >= 4 && cleanWord.length <= 20 && /\d/.test(cleanWord) && !barcodeContent) {
          barcodeContent = cleanWord;
          break;
        }
      }
      
      // Use the full text as description, cleaned up
      descriptionText = text.trim();
      
      // Remove the barcode from the description if it exists
      if (barcodeContent && descriptionText.includes(barcodeContent)) {
        descriptionText = descriptionText.replace(new RegExp(barcodeContent, 'g'), '').trim();
        // Clean up any extra whitespace or punctuation left behind
        descriptionText = descriptionText.replace(/\s+/g, ' ').replace(/^\W+|\W+$/g, '').trim();
      }
      
      // Format "New" to be on second line and bold
      if (descriptionText.includes('New')) {
        descriptionText = descriptionText.replace(/\s+New\s*$/i, '\n**New**');
      }
      
      // If no clear barcode found, try to extract from filename
      if (!barcodeContent) {
        // Look for any number sequence in the text
        const numberMatch = text.match(/\d{4,}/);
        if (numberMatch) {
          barcodeContent = numberMatch[0];
        } else {
          barcodeContent = file.name
          .replace('.pdf', '')
          .replace(/[^A-Z0-9]/gi, '')
          .toUpperCase();
        }
      }
      
      // Ensure we have valid barcode content
      if (barcodeContent && barcodeContent.length >= 3) {
        return {
          barcode: barcodeContent.substring(0, 20), // Limit length for Code 39
          text: barcodeContent,
          description: descriptionText
        };
      }
    }
    
    // If PDF has too much content or no recognizable barcode, ignore it
    return null;
    
  } catch (error) {
    console.error('Error parsing PDF:', error);
    
    // Fallback: try to extract from filename
    const fallbackContent = file.name
      .replace('.pdf', '')
      .replace(/[^A-Z0-9]/gi, '')
      .toUpperCase();
    
    if (fallbackContent.length >= 3) {
      return {
        barcode: fallbackContent.substring(0, 20),
        text: fallbackContent.substring(0, 20),
        description: fallbackContent.substring(0, 20)
      };
    }
    
    return null;
  }
};

export const createLabelPDF = async (
  labelData: LabelData,
  startRow: number,
  startColumn: number,
  labelCount: number
): Promise<Blob> => {
  const { PDFDocument, rgb } = await import('pdf-lib');
  
  const pdfDoc = await PDFDocument.create();
  const page = pdfDoc.addPage([AVERY_5160.width, AVERY_5160.height]);
  
  // Generate barcode image
  const barcodeDataUrl = await generateBarcodeForPDF(labelData.barcode);
  const barcodeImageBytes = await fetch(barcodeDataUrl).then(res => res.arrayBuffer());
  const barcodeImage = await pdfDoc.embedPng(barcodeImageBytes);
  
  // Embed Helvetica font
  const helveticaFont = await pdfDoc.embedFont('Helvetica');
  
  // Calculate label positions and add labels
  let currentRow = startRow;
  let currentColumn = startColumn;
  
  for (let i = 0; i < labelCount; i++) {
    const position = getLabelPosition(currentRow, currentColumn, AVERY_5160);
    
    // Calculate barcode dimensions (maintain aspect ratio)
    const barcodeWidth = position.width * 0.729; // 72.9% of label width (81% * 0.9)
    const barcodeHeight = 19; // Height for barcode
    
    // Center barcode horizontally in label
    const barcodeX = position.x + (position.width - barcodeWidth) / 2;
    const barcodeY = position.y - position.height / 2 + 27.5; // Position barcode in upper part of label
    
    // Draw barcode
    page.drawImage(barcodeImage, {
      x: barcodeX,
      y: barcodeY,
      width: barcodeWidth,
      height: barcodeHeight,
    });
    
    // Add text below barcode (Helvetica 12pt)
    const textY = barcodeY - 9.5;
    const fontSize = 7.5; // Reduced by 25% from 10pt
    const barcodeTextWidth = helveticaFont.widthOfTextAtSize(labelData.text, fontSize);
    const barcodeTextX = position.x + (position.width - barcodeTextWidth) / 2; // Center text
    
    page.drawText(labelData.text, {
      x: barcodeTextX,
      y: textY,
      size: fontSize,
      color: rgb(0, 0, 0),
      font: helveticaFont,
    });
    
    // Add description text below barcode text if it exists and is different
    if (labelData.description && labelData.description !== labelData.text) {
      const descriptionY = textY - 9.5;
      const descriptionSize = 6; // Smaller description text
      
      // Split description into lines and render each line
      const descriptionLines = labelData.description.split('\n').map(line => 
        line.replace(/\*\*(.*?)\*\*/g, '$1') // Remove markdown formatting for PDF
      );
      let currentY = descriptionY;
      
      for (let index = 0; index < descriptionLines.length; index++) {
        const line = descriptionLines[index];
        if (line.trim()) {
          const isBold = labelData.description.split('\n')[index]?.includes('**');
          const lineWidth = helveticaFont.widthOfTextAtSize(line.trim(), descriptionSize);
          const lineX = position.x + (position.width - lineWidth) / 2; // Center each line
          
          page.drawText(line.trim(), {
            x: lineX,
            y: currentY,
            size: descriptionSize,
            color: rgb(0, 0, 0),
            font: isBold ? await pdfDoc.embedFont('Helvetica-Bold') : helveticaFont,
          });
          
          currentY -= 8; // Move to next line
        }
      }
    }
    
    // Move to next position
    currentRow++;
    if (currentRow > AVERY_5160.rows) {
      currentRow = 1;
      currentColumn++;
      if (currentColumn > AVERY_5160.columns) {
        currentColumn = 1;
      }
    }
  }
  
  const pdfBytes = await pdfDoc.save();
  return new Blob([pdfBytes], { type: 'application/pdf' });
};