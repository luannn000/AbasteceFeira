import { Injectable } from '@nestjs/common';
import * as XLSX from 'xlsx';

@Injectable()
export class XlsxService {
  async readXlsx<T>(buffer: Buffer) {
    const workbook = XLSX.read(buffer, { type: 'buffer' });
    const sheet = workbook.Sheets[workbook.SheetNames[0]];
    const rows = XLSX.utils.sheet_to_json<T>(sheet, {
      range: 9,
    });

    return rows;
  }

  excelDateToJs(serial: number): Date {
    // 25569 = dias entre 01/01/1900 e 01/01/1970 (epoch do JS)
    return new Date((serial - 25569) * 86400 * 1000);
  }
}
