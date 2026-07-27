// backend/src/controllers/reportController.js
import PDFDocument from 'pdfkit';
import ExcelJS from 'exceljs';
import { Deposit } from '../models/Deposit.js';
import { Contribution } from '../models/Contribution.js';
import { SupportRequest } from '../models/SupportRequest.js';
import { Transaction } from '../models/Transaction.js';
import { User } from '../models/User.js';

export const generateDepositReport = async (req, res, next) => {
  try {
    const { startDate, endDate, format = 'pdf' } = req.query;
    
    const deposits = await Deposit.getByDateRange(startDate, endDate);
    
    if (format === 'excel') {
      return await generateExcelReport(res, deposits, 'depósitos');
    }
    
    return await generatePDFReport(res, deposits, 'Relatório de Depósitos');
  } catch (error) {
    next(error);
  }
};

export const generateContributionReport = async (req, res, next) => {
  try {
    const { startDate, endDate, format = 'pdf' } = req.query;
    
    let query = supabase
      .from('contributions')
      .select(`
        *,
        users!user_id(name, email),
        deposits!deposit_id(method, reference)
      `);
    
    if (startDate) {
      query = query.gte('created_at', startDate);
    }
    if (endDate) {
      query = query.lte('created_at', endDate);
    }
    
    const { data: contributions, error } = await query;
    if (error) throw error;
    
    if (format === 'excel') {
      return await generateExcelReport(res, contributions, 'contribuições');
    }
    
    return await generatePDFReport(res, contributions, 'Relatório de Contribuições');
  } catch (error) {
    next(error);
  }
};

export const generateSupportReport = async (req, res, next) => {
  try {
    const { startDate, endDate, format = 'pdf' } = req.query;
    
    let query = supabase
      .from('support_requests')
      .select(`
        *,
        users!user_id(name, email, phone),
        transactions!support_request_id(amount, from_user_id, created_at)
      `);
    
    if (startDate) {
      query = query.gte('created_at', startDate);
    }
    if (endDate) {
      query = query.lte('created_at', endDate);
    }
    
    const { data: supportRequests, error } = await query;
    if (error) throw error;
    
    if (format === 'excel') {
      return await generateExcelReport(res, supportRequests, 'apoios');
    }
    
    return await generatePDFReport(res, supportRequests, 'Relatório de Apoios');
  } catch (error) {
    next(error);
  }
};

export const generateFullReport = async (req, res, next) => {
  try {
    const { startDate, endDate } = req.query;
    
    // Buscar todos os dados
    const deposits = await Deposit.getByDateRange(startDate, endDate);
    
    let contributionQuery = supabase
      .from('contributions')
      .select('*')
      .gte('created_at', startDate)
      .lte('created_at', endDate);
    
    const { data: contributions } = await contributionQuery;
    
    let supportQuery = supabase
      .from('support_requests')
      .select('*')
      .gte('created_at', startDate)
      .lte('created_at', endDate);
    
    const { data: supportRequests } = await supportQuery;
    
    const report = {
      period: { startDate, endDate },
      summary: {
        totalDeposits: deposits.reduce((sum, d) => sum + parseFloat(d.amount || 0), 0),
        totalContributions: contributions.reduce((sum, c) => sum + parseFloat(c.amount || 0), 0),
        totalSupport: supportRequests.reduce((sum, s) => sum + parseFloat(s.amount_received || 0), 0),
        totalDepositsCount: deposits.length,
        totalContributionsCount: contributions.length,
        totalSupportCount: supportRequests.length
      },
      deposits,
      contributions,
      supportRequests
    };
    
    res.json(report);
  } catch (error) {
    next(error);
  }
};

// Funções auxiliares para geração de relatórios
async function generatePDFReport(res, data, title) {
  const doc = new PDFDocument();
  const fileName = `${title.toLowerCase().replace(/\s/g, '_')}_${Date.now()}.pdf`;
  
  res.setHeader('Content-Type', 'application/pdf');
  res.setHeader('Content-Disposition', `attachment; filename=${fileName}`);
  
  doc.pipe(res);
  
  // Cabeçalho
  doc.fontSize(20).text(title, { align: 'center' });
  doc.moveDown();
  doc.fontSize(12).text(`Gerado em: ${new Date().toLocaleString('pt-MZ')}`);
  doc.moveDown();
  
  // Tabela
  if (data.length > 0) {
    const headers = Object.keys(data[0]).filter(key => 
      !key.startsWith('_') && typeof data[0][key] !== 'object'
    );
    
    // Cabeçalhos da tabela
    headers.forEach((header, i) => {
      doc.text(header.toUpperCase(), 50 + (i * 100), doc.y, {
        width: 100,
        align: 'left'
      });
    });
    
    doc.moveDown();
    
    // Dados
    data.forEach(item => {
      headers.forEach((header, i) => {
        const value = item[header] || '-';
        doc.text(String(value), 50 + (i * 100), doc.y, {
          width: 100,
          align: 'left'
        });
      });
      doc.moveDown();
    });
  } else {
    doc.text('Nenhum dado encontrado para o período selecionado.');
  }
  
  doc.end();
}

async function generateExcelReport(res, data, title) {
  const workbook = new ExcelJS.Workbook();
  const worksheet = workbook.addWorksheet(title);
  
  // Definir cabeçalhos
  if (data.length > 0) {
    const headers = Object.keys(data[0]).filter(key => 
      !key.startsWith('_') && typeof data[0][key] !== 'object'
    );
    
    const headerRow = worksheet.addRow(headers.map(h => h.toUpperCase()));
    headerRow.font = { bold: true };
    headerRow.fill = {
      type: 'pattern',
      pattern: 'solid',
      fgColor: { argb: 'FF2C5A8C' }
    };
    headerRow.font = { color: { argb: 'FFFFFFFF' } };
    
    // Adicionar dados
    data.forEach(item => {
      const row = headers.map(header => {
        const value = item[header];
        if (value instanceof Date) {
          return value.toLocaleDateString('pt-MZ');
        }
        return value || '-';
      });
      worksheet.addRow(row);
    });
    
    // Ajustar largura das colunas
    worksheet.columns.forEach(column => {
      column.width = 20;
    });
  }
  
  const fileName = `${title.toLowerCase().replace(/\s/g, '_')}_${Date.now()}.xlsx`;
  
  res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
  res.setHeader('Content-Disposition', `attachment; filename=${fileName}`);
  
  await workbook.xlsx.write(res);
  res.end();
}