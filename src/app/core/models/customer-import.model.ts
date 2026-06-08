/** Error de una fila en la carga masiva (espeja CustomerImportResult.RowError). */
export interface ImportRowError {
  row: number;
  message: string;
}

/** Resultado de la carga masiva de clientes (espeja CustomerImportResult). */
export interface CustomerImportResult {
  totalRows: number;
  created: number;
  errors: ImportRowError[];
}
