import { AveryTemplate } from '../types';

export const AVERY_5160: AveryTemplate = {
  name: 'Avery 5160',
  width: 612, // 8.5 inches in points
  height: 756, // Available height for positioning calculations
  rows: 10,
  columns: 3,
  marginTop: 0, // Set to 0 points
  marginLeft: 18, // ~0.25 inches
  marginRight: 18,
  marginBottom: 54, // Increased to 0.75 inches (54 points)
  gutterX: 9, // space between columns
  gutterY: 0, // space between rows
};

export const calculateLabelDimensions = (template: AveryTemplate) => {
  const availableWidth = template.width - template.marginLeft - template.marginRight;
  const availableHeight = template.height - template.marginTop - template.marginBottom;
  
  const labelWidth = (availableWidth - (template.columns - 1) * template.gutterX) / template.columns;
  const labelHeight = (availableHeight - (template.rows - 1) * template.gutterY) / template.rows;
  
  return { labelWidth, labelHeight };
};

export const getLabelPosition = (row: number, column: number, template: AveryTemplate) => {
  const { labelWidth, labelHeight } = calculateLabelDimensions(template);
  
  const x = template.marginLeft + (column - 1) * (labelWidth + template.gutterX);
  // Calculate Y position from top of page
  const y = template.height - template.marginTop - row * labelHeight - (row - 1) * template.gutterY;
  
  return { x, y, width: labelWidth, height: labelHeight };
};

export const getMaxLabelsFromPosition = (startRow: number, startColumn: number, template: AveryTemplate) => {
  const totalLabels = template.rows * template.columns;
  const currentPosition = (startRow - 1) * template.columns + (startColumn - 1);
  return totalLabels - currentPosition;
};

export const getNextPosition = (currentRow: number, currentColumn: number, labelCount: number, template: AveryTemplate) => {
  let row = currentRow;
  let column = currentColumn;
  
  for (let i = 0; i < labelCount; i++) {
    row++;
    if (row > template.rows) {
      row = 1;
      column++;
      if (column > template.columns) {
        column = 1;
      }
    }
  }
  
  return { row, column };
};