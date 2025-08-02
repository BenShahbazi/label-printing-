import JsBarcode from 'jsbarcode';

export const generateBarcode = (text: string): string => {
  // Create a canvas element for barcode generation
  const canvas = document.createElement('canvas');
  
  try {
    // Generate Code 39 barcode using JsBarcode
    JsBarcode(canvas, text, {
      format: "CODE39",
      width: 2,
      height: 100,
      displayValue: true,
      fontSize: 12,
      fontOptions: "normal",
      font: "Helvetica",
      textAlign: "center",
      textPosition: "bottom",
      textMargin: 2,
      background: "#ffffff",
      lineColor: "#000000",
      margin: 10
    });
    
    return canvas.toDataURL();
  } catch (error) {
    console.error('Error generating barcode:', error);
    return '';
  }
};

export const createBarcodeCanvas = (text: string, width: number = 300, height: number = 80): string => {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  
  try {
    JsBarcode(canvas, text, {
      format: "CODE39",
      width: 2,
      height: height * 0.6,
      displayValue: true,
      fontSize: 12,
      fontOptions: "normal",
      font: "Helvetica",
      textAlign: "center",
      textPosition: "bottom",
      textMargin: 2,
      background: "#ffffff",
      lineColor: "#000000",
      margin: 5
    });
    
    return canvas.toDataURL();
  } catch (error) {
    console.error('Error creating barcode canvas:', error);
    return '';
  }
};

export const generateBarcodeForPDF = (text: string): Promise<string> => {
  return new Promise((resolve, reject) => {
    const canvas = document.createElement('canvas');
    
    try {
      JsBarcode(canvas, text, {
        format: "CODE39",
        width: 2,
        height: 50,
        displayValue: false, // We'll add text separately in PDF
        background: "#ffffff",
        lineColor: "#000000",
        margin: 0
      });
      
      resolve(canvas.toDataURL());
    } catch (error) {
      reject(error);
    }
  });
};