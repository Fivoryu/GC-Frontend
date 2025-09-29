import React, { useState } from 'react';
import Table from './Table';
import Pagination from './Pagination';

interface DataGridProps {
  columns: any[];
  data: any[];
  pageSize?: number;
  onRowClick?: (row: any) => void;
}

const DataGrid: React.FC<DataGridProps> = ({ columns, data, pageSize = 10, onRowClick }) => {
  const [currentPage, setCurrentPage] = useState(1);
  const totalPages = Math.ceil(data.length / pageSize);
  const startIndex = (currentPage - 1) * pageSize;
  const paginatedData = data.slice(startIndex, startIndex + pageSize);

  return (
    <div>
      <Table columns={columns} data={paginatedData} onRowClick={onRowClick} />
      {totalPages > 1 && (
        <div className="mt-4">
          <Pagination
            currentPage={currentPage}
            totalPages={totalPages}
            onPageChange={setCurrentPage}
          />
        </div>
      )}
    </div>
  );
};

export default DataGrid;