import React from 'react';
import Button from './Button';

interface ExportButtonsProps {
  onExportExcel?: () => void;
  onExportPDF?: () => void;
  className?: string;
}

const ExportButtons: React.FC<ExportButtonsProps> = ({ onExportExcel, onExportPDF, className = '' }) => {
  return (
    <div className={`flex space-x-2 ${className}`}>
      {onExportExcel && (
        <Button variant="outline" size="sm" onClick={onExportExcel}>
          Exportar Excel
        </Button>
      )}
      {onExportPDF && (
        <Button variant="outline" size="sm" onClick={onExportPDF}>
          Exportar PDF
        </Button>
      )}
    </div>
  );
};

export default ExportButtons;