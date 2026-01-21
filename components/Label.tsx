
import React from 'react';
import { Patient, LabelSettings } from '../types';

interface LabelProps {
  patient: Patient;
  labelName: string;
  settings: LabelSettings;
}

const Label: React.FC<LabelProps> = ({ patient, labelName, settings }) => {
  // Se labelName for vazio, não renderiza o identificador lateral
  const hasLabel = labelName && labelName !== "__";

  return (
    <div
      style={{
        width: `${settings.width}mm`,
        height: `${settings.height / 2}mm`, // Metade da etiqueta física (15mm)
      }}
      className="flex items-center bg-white border-b border-black last:border-b-0 break-inside-avoid overflow-hidden box-border font-sans text-black"
    >
      {/* Coluna da Esquerda: Identificador - Rotacionado */}
      <div className="w-[20%] h-full flex items-center justify-center border-r-[2px] border-black">
        {hasLabel && (
          <div className="transform -rotate-90 whitespace-nowrap flex flex-col items-center">
            <span
              style={{ fontSize: `${2.2 * settings.fontSizeScale}rem` }}
              className="font-black leading-none tracking-tighter"
            >
              {labelName}
            </span>
          </div>
        )}
      </div>

      {/* Coluna da Direita: ID e Nome */}
      <div className="w-[80%] h-full flex flex-col justify-center px-2 py-0.5 leading-tight">
        <div
          style={{ fontSize: `${1.4 * settings.fontSizeScale}rem` }}
          className="font-black leading-none mb-0.5"
        >
          {patient.id}
        </div>
        <div
          style={{ fontSize: `${0.85 * settings.fontSizeScale}rem` }}
          className="font-bold uppercase line-clamp-1"
        >
          {patient.name}
        </div>
      </div>
    </div>
  );
};

export default Label;
