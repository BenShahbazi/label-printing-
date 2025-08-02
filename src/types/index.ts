export interface Settings {
  monitorFolder: string;
  defaultPrinter: string;
  template: string;
}

export interface LabelData {
  barcode: string;
  text: string;
  description?: string;
}

export interface LabelPosition {
  row: number;
  column: number;
}

export interface AveryTemplate {
  name: string;
  width: number;
  height: number;
  rows: number;
  columns: number;
  marginTop: number;
  marginLeft: number;
  marginRight: number;
  marginBottom: number;
  gutterX: number;
  gutterY: number;
}