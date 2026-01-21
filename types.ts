
export interface Patient {
  id: string;
  name: string;
  source?: 'manual' | 'pdf';
}

export interface ExtractionResult {
  patients: Patient[];
}

export enum LabelType {
  A = 'A',
  B = 'B',
  C = 'C',
  D = 'D',
  E = 'E',
  F = 'F',
  G = 'G',
  H = 'H'
}

export interface LabelSettings {
  width: number;
  height: number;
  numLabels: number;
  fontSizeScale: number;
  showLetter: boolean;
}

export interface LabelSizeOption {
  id: string;
  name: string;
  width: string;
  height: string;
}

export const LABEL_SIZES: LabelSizeOption[] = [
  { id: 'standard', name: 'Padrão (50x30mm)', width: '50mm', height: '30mm' },
];
