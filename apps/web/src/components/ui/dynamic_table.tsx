"use client";

import React, { useState, useMemo } from "react";

// --- TYPES & INTERFACES ---

export interface TableColumn<T> {
  key: keyof T;
  label: string | React.ReactNode;
  sticky?: boolean | 'left' | 'right'; 
  sortable?: boolean; 
}

export interface TableCustomStyles {
  container?: string;
  table?: string;
  header?: string;
  headerCell?: string;
  row?: string;
  cell?: string;
  paginationContainer?: string;
  pageButton?: string;
  pageText?: string;
}

export interface DynamicTableProps<T> {
  data?: T[];
  columns?: TableColumn<T>[];
  customStyles?: TableCustomStyles;
  showSearch?: boolean;
  stickyLastRow?: boolean; 
  pagination?: boolean; 
  itemsPerPage?: number; 
  pageSizeOptions?: number[]; 
  tableName?: string | React.ReactNode; 
}

// --- MAIN TABLE COMPONENT ---

function DynamicTable<T extends Record<string, any>>({
  data = [],
  columns = [],
  customStyles = {},
  showSearch = true,
  stickyLastRow = true, 
  pagination = true, 
  itemsPerPage = 10, 
  pageSizeOptions = [5, 10, 25, 50], 
  tableName, 
}: DynamicTableProps<T>) {
  
  const activeData = data;
  const activeColumns = columns;

  const { bodyData, footerData } = useMemo(() => {
    if (!stickyLastRow || activeData.length === 0) {
      return { bodyData: activeData, footerData: null };
    }
    return {
      bodyData: activeData.slice(0, -1),
      footerData: activeData[activeData.length - 1],
    };
  }, [activeData, stickyLastRow]);

  const [searchQuery, setSearchQuery] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [currentItemsPerPage, setCurrentItemsPerPage] = useState(itemsPerPage);
  const [sortConfig, setSortConfig] = useState<{
    key: keyof T;
    direction: "asc" | "desc";
  } | null>(null);

  const filteredData = useMemo(() => {
    if (!searchQuery) return bodyData;
    const lowerQuery = searchQuery.toLowerCase();
    return bodyData.filter((item) =>
      Object.values(item).some((val) => {
        if (val === null || val === undefined) return false;
        if (typeof val === "object" && !React.isValidElement(val)) {
          try { return JSON.stringify(val).toLowerCase().includes(lowerQuery); } 
          catch (e) { return false; }
        }
        return String(val).toLowerCase().includes(lowerQuery);
      })
    );
  }, [bodyData, searchQuery]);

  React.useEffect(() => {
    setCurrentPage(1);
  }, [searchQuery]);

  const sortedData = useMemo(() => {
    if (!sortConfig) return filteredData;
    return [...filteredData].sort((a, b) => {
      const aVal = a[sortConfig.key];
      const bVal = b[sortConfig.key];
      
      if (aVal === bVal) return 0;
      if (aVal === null || aVal === undefined) return sortConfig.direction === "asc" ? 1 : -1;
      if (bVal === null || bVal === undefined) return sortConfig.direction === "asc" ? -1 : 1;

      if (aVal < bVal) return sortConfig.direction === "asc" ? -1 : 1;
      if (aVal > bVal) return sortConfig.direction === "asc" ? 1 : -1;
      return 0;
    });
  }, [filteredData, sortConfig]);

  const totalPages = Math.ceil(sortedData.length / currentItemsPerPage) || 1;
  const paginatedData = useMemo(() => {
    if (!pagination) return sortedData;
    const start = (currentPage - 1) * currentItemsPerPage;
    return sortedData.slice(start, start + currentItemsPerPage);
  }, [sortedData, currentPage, currentItemsPerPage, pagination]);

  const generatePageNumbers = () => {
    const pages = [];
    if (totalPages <= 5) {
      for (let i = 1; i <= totalPages; i++) pages.push(i);
    } else {
      if (currentPage <= 3) {
        pages.push(1, 2, 3, 4, "...", totalPages);
      } else if (currentPage >= totalPages - 2) {
        pages.push(1, "...", totalPages - 3, totalPages - 2, totalPages - 1, totalPages);
      } else {
        pages.push(1, "...", currentPage - 1, currentPage, currentPage + 1, "...", totalPages);
      }
    }
    return pages;
  };

  const handleSort = (key: any, sortable?: boolean) => {
    if (!sortable) return;
    setSortConfig((prev) => {
      if (prev?.key === key && prev?.direction === "asc") return { key, direction: "desc" };
      return { key, direction: "asc" };
    });
    setCurrentPage(1);
  };

  const defaultStyles = {
    container: "w-full bg-white border border-gray-200 rounded-xl max-h-[70vh] overflow-auto relative shadow-sm",
    table: "w-full text-left border-collapse",
    header: "bg-gray-50",
    headerCell: "px-6 py-4 text-xs font-semibold text-gray-500 uppercase tracking-wider border-b border-gray-200 whitespace-nowrap cursor-pointer hover:text-gray-800 transition-colors select-none sticky top-0 z-20 bg-gray-50",
    row: "bg-white hover:bg-gray-50 transition-colors border-b border-gray-100 last:border-none group",
    cell: "px-6 py-4 text-sm text-gray-800 whitespace-nowrap",
    paginationContainer: "flex items-center justify-between px-6 py-4 bg-white border border-gray-200 rounded-xl shadow-sm",
    pageButton: "relative inline-flex items-center px-4 py-2 border border-gray-200 text-sm font-medium rounded-lg text-gray-700 bg-white hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-gray-900 shadow-sm",
    pageText: "text-sm text-gray-500",
  };

  const styles = {
    container: customStyles.container || defaultStyles.container,
    table: customStyles.table || defaultStyles.table,
    header: customStyles.header || defaultStyles.header,
    headerCell: customStyles.headerCell || defaultStyles.headerCell,
    row: customStyles.row || defaultStyles.row,
    cell: customStyles.cell || defaultStyles.cell,
    paginationContainer: customStyles.paginationContainer || defaultStyles.paginationContainer,
    pageButton: customStyles.pageButton || defaultStyles.pageButton,
    pageText: customStyles.pageText || defaultStyles.pageText,
  };

  return (
    <div className="flex flex-col gap-4 w-full max-w-full font-sans">
      
      {(tableName || showSearch) && (
        <div className={`flex flex-col sm:flex-row w-full mb-1 px-3 gap-4 ${tableName ? 'justify-between items-center' : 'justify-end'}`}>
          
          {tableName && (
            <div className="text-xl font-bold text-gray-800 tracking-tight">
              {tableName}
            </div>
          )}

          {showSearch && (
            <div className="relative w-full sm:w-80">
              <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                <svg className="h-4 w-4 text-gray-400" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                </svg>
              </div>
              <input
                type="text"
                placeholder="Search..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="block w-full pl-10 pr-10 py-2.5 bg-gray-50 border border-gray-200 rounded-full text-sm text-gray-900 placeholder-gray-400 focus:outline-none focus:bg-white focus:ring-1 focus:ring-gray-900 focus:border-gray-900 transition-all shadow-sm"
              />
              {searchQuery && (
                <button
                  onClick={() => setSearchQuery("")}
                  className="absolute inset-y-0 right-0 pr-4 flex items-center text-gray-400 hover:text-gray-700 transition-colors focus:outline-none"
                  aria-label="Clear search"
                >
                  <svg className="h-4 w-4" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor">
                    <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.28 7.22a.75.75 0 00-1.06 1.06L8.94 10l-1.72 1.72a.75.75 0 101.06 1.06L10 11.06l1.72 1.72a.75.75 0 101.06-1.06L11.06 10l1.72-1.72a.75.75 0 00-1.06-1.06L10 8.94 8.28 7.22z" clipRule="evenodd" />
                  </svg>
                </button>
              )}
            </div>
          )}
        </div>
      )}

      <div className={styles.container}>
        <table className={styles.table}>
          <thead className={styles.header}>
            <tr>
              {activeColumns.map((col, index) => {
                const isStickyLeft = col.sticky === true || col.sticky === 'left';
                const isStickyRight = col.sticky === 'right';

                return (
                  <th
                    key={`${String(col.key)}-${index}`}
                    onClick={() => handleSort(col.key, col.sortable)}
                    className={`
                      ${styles.headerCell}
                      ${isStickyLeft ? "left-0 bg-gray-50 shadow-[1px_0_0_#e5e7eb] !z-30" : ""}
                      ${isStickyRight ? "right-0 bg-gray-50 shadow-[-1px_0_0_#e5e7eb] !z-30" : ""}
                    `}
                  >
                    <div className="flex items-center gap-2">
                      {col.label}
                      {col.sortable && (
                        <span className="text-gray-400 ml-1">
                          {sortConfig?.key === col.key
                            ? sortConfig.direction === "asc"
                              ? "↑"
                              : "↓"
                            : "↕"}
                        </span>
                      )}
                    </div>
                  </th>
                );
              })}
            </tr>
          </thead>
          <tbody>
            {paginatedData.length > 0 ? (
              paginatedData.map((row, rowIndex) => (
                <tr key={rowIndex} className={styles.row}>
                  {activeColumns.map((col, colIndex) => {
                    const isStickyLeft = col.sticky === true || col.sticky === 'left';
                    const isStickyRight = col.sticky === 'right';
                    const rawValue = row[col.key];
                    let displayValue: React.ReactNode;

                    if (typeof rawValue === "object" && rawValue !== null && !React.isValidElement(rawValue)) {
                      const objValue = rawValue as object;
                      if (objValue instanceof Date) {
                        displayValue = objValue.toLocaleDateString();
                      } else {
                        try { displayValue = JSON.stringify(objValue); } 
                        catch (err) { displayValue = "[Object]"; }
                      }
                    } else {
                      displayValue = rawValue as React.ReactNode;
                    }

                    if (col.key === 'status') {
                      const statusText = String(rawValue ?? "");
                      displayValue = (
                        <span className={`px-2.5 py-1 text-xs font-bold border rounded-full ${
                          statusText === 'Completed' ? 'border-green-300 text-green-700 bg-green-50' :
                          statusText === 'Failed' ? 'border-red-300 text-red-700 bg-red-50' :
                          statusText === 'Pending' ? 'border-amber-300 text-amber-700 bg-amber-50' :
                          'border-gray-300 text-gray-600 bg-gray-50'
                        }`}>
                          {statusText}
                        </span>
                      );
                    }

                    return (
                      <td
                        key={`${String(col.key)}-${colIndex}`}
                        className={`
                          ${styles.cell}
                          ${col.key === 'id' ? 'font-medium text-gray-900' : 'text-gray-600'}
                          ${isStickyLeft ? "sticky left-0 bg-white group-hover:bg-gray-50 z-10 shadow-[1px_0_0_#f3f4f6] transition-colors" : ""}
                          ${isStickyRight ? "sticky right-0 bg-white group-hover:bg-gray-50 z-10 shadow-[-1px_0_0_#f3f4f6] transition-colors" : ""}
                        `}
                      >
                        <div className="flex items-center gap-3">
                          {col.key === 'id' && row.id !== "TOTAL" && (
                            <div className="w-4 h-4 rounded border border-gray-300 flex-shrink-0" />
                          )}
                          {displayValue}
                        </div>
                      </td>
                    );
                  })}
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan={activeColumns.length || 1} className="p-10 text-center text-gray-500">
                  <div className="flex flex-col items-center justify-center">
                    <svg className="w-12 h-12 text-gray-300 mb-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                    </svg>
                    <p>No results found</p>
                  </div>
                </td>
              </tr>
            )}
          </tbody>

          {footerData && (
            <tfoot>
              <tr>
                {activeColumns.map((col, colIndex) => {
                  const isStickyLeft = col.sticky === true || col.sticky === 'left';
                  const isStickyRight = col.sticky === 'right';
                  const rawFooterValue = footerData[col.key];
                  let footerDisplay: React.ReactNode;

                  if (typeof rawFooterValue === "object" && rawFooterValue !== null && !React.isValidElement(rawFooterValue)) {
                    try { footerDisplay = JSON.stringify(rawFooterValue); } 
                    catch (err) { footerDisplay = "[Object]"; }
                  } else {
                    footerDisplay = rawFooterValue as React.ReactNode;
                  }

                  return (
                    <td
                      key={`${String(col.key)}-${colIndex}`}
                      className={`
                        ${styles.cell}
                        sticky bottom-0 bg-gray-50 border-t border-gray-200 font-semibold text-gray-900
                        ${isStickyLeft ? "left-0 !z-30 shadow-[1px_0_0_#e5e7eb]" : ""}
                        ${isStickyRight ? "right-0 !z-30 shadow-[-1px_0_0_#e5e7eb]" : ""}
                        ${!isStickyLeft && !isStickyRight ? "z-20" : ""}
                      `}
                    >
                      <div className="flex items-center gap-3">
                        {footerDisplay}
                      </div>
                    </td>
                  );
                })}
              </tr>
            </tfoot>
          )}
        </table>
      </div>

      {pagination && sortedData.length > 0 && (
        <div className="flex flex-col sm:flex-row gap-4 items-center justify-between px-6 py-4 bg-white border border-gray-200 rounded-xl shadow-sm">
          
          <div className="flex flex-col sm:flex-row items-center gap-4 w-full sm:w-auto">
            <p className={styles.pageText}>
              Showing <span className="font-medium text-gray-900">{((currentPage - 1) * currentItemsPerPage) + 1}</span> to{" "}
              <span className="font-medium text-gray-900">
                {Math.min(currentPage * currentItemsPerPage, sortedData.length)}
              </span>{" "}
              of <span className="font-medium text-gray-900">{sortedData.length}</span> results
            </p>
            
            <div className="flex items-center gap-2">
              <span className={styles.pageText}>Rows per page:</span>
              <select
                value={currentItemsPerPage}
                onChange={(e) => {
                  setCurrentItemsPerPage(Number(e.target.value));
                  setCurrentPage(1);
                }}
                className="border border-gray-200 rounded-lg text-sm text-gray-900 bg-white focus:outline-none focus:ring-1 focus:ring-gray-900 focus:border-gray-900 py-1.5 px-3 shadow-sm cursor-pointer hover:bg-gray-50 transition-colors"
              >
                {pageSizeOptions.map((size) => (
                  <option key={size} value={size}>
                    {size}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="flex items-center gap-1 overflow-x-auto w-full sm:w-auto justify-center sm:justify-end">
            <button
              onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
              disabled={currentPage === 1}
              className={styles.pageButton}
            >
              <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
              </svg>
            </button>
            
            {generatePageNumbers().map((pageNum, idx) => 
              pageNum === "..." ? (
                <span key={`ellipsis-${idx}`} className="px-3 py-2 text-sm text-gray-500 font-medium">
                  ...
                </span>
              ) : (
                <button
                  key={`page-${pageNum}`}
                  onClick={() => setCurrentPage(pageNum as number)}
                  className={`relative inline-flex items-center px-3.5 py-2 border text-sm font-medium rounded-lg transition-colors focus:outline-none shadow-sm ${
                    currentPage === pageNum
                      ? "z-10 bg-gray-900 text-white border-gray-900 hover:bg-black"
                      : "border-gray-200 text-gray-700 bg-white hover:bg-gray-50"
                  }`}
                >
                  {pageNum}
                </button>
              )
            )}

            <button
              onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
              disabled={currentPage === totalPages}
              className={styles.pageButton}
            >
              <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
              </svg>
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

export default DynamicTable;
