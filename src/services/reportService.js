// backend/src/services/reportService.js
import PDFDocument from 'pdfkit';
import ExcelJS from 'exceljs';

export class ReportService {
  static async generatePDFReport(data, title, options = {}) {
    return new Promise((resolve, reject) => {
      try {
        const doc = new PDFDocument(options);
        const chunks = [];
        
        doc.on('data', chunk => chunks.push(chunk));
        doc.on('end', () => resolve(Buffer.concat(chunks)));
        doc.on('error', reject);
        
        // Título
        doc.fontSize(20).text(title, { align: 'center' });
        doc.moveDown();
        doc.fontSize(12).text(`Gerado em: ${new Date().toLocaleString('pt-MZ')}`);
        doc.moveDown();
        
        // Conteúdo
        if (data && data.length > 0) {
          // Tabela simplificada
          const headers = Object.keys(data[0]).slice(0, 5);
          
          // Cabeçalho
          let y = doc.y;
          headers.forEach((header, i) => {
            doc.text(header.toUpperCase(), 50 + (i * 100), y, {
              width: 100,
              align: 'left'
            });
          });
          y += 20;
          
          // Dados
          data.slice(0, 50).forEach(item => {
            headers.forEach((header, i) => {
              const value = item[header] || '-';
              doc.text(String(value).substring(0, 20), 50 + (i * 100), y, {
                width: 100,
                align: 'left'
              });
            });
            y += 20;
            
            if (y > 700) {
              doc.addPage();
              y = 50;
            }
          });
          
          if (data.length > 50) {
            doc.text(`... e mais ${data.length - 50} registros`);
          }
        } else {
          doc.text('Nenhum dado encontrado.');
        }
        
        doc.end();
      } catch (error) {
        reject(error);
      }
    });
  }
  
  static async generateExcelReport(data, title) {
    const workbook = new ExcelJS.Workbook();
    const worksheet = workbook.addWorksheet(title);
    
    if (data && data.length > 0) {
      // Cabeçalhos
      const headers = Object.keys(data[0]);
      const headerRow = worksheet.addRow(headers.map(h => h.toUpperCase()));
      headerRow.font = { bold: true };
      headerRow.fill = {
        type: 'pattern',
        pattern: 'solid',
        fgColor: { argb: 'FF2C5A8C' }
      };
      headerRow.font = { color: { argb: 'FFFFFFFF' } };
      
      // Dados
      data.forEach(item => {
        const row = headers.map(header => {
          const value = item[header];
          if (value instanceof Date) {
            return value.toLocaleDateString('pt-MZ');
          }
          if (typeof value === 'number') {
            return value;
          }
          return value || '-';
        });
        worksheet.addRow(row);
      });
      
      // Ajustar colunas
      worksheet.columns.forEach(column => {
        column.width = 20;
      });
    }
    
    return workbook;
  }
}