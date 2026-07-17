import jsPDF from 'jspdf';
import { autoTable } from 'jspdf-autotable';

const formatMoney = (value) => `Rs. ${Number(value || 0).toLocaleString('en-IN')}`;
const today = () => new Date().toISOString().split('T')[0];

export const exportSalarySlipPDF = (salary, worker) => {
  const doc = new jsPDF();
  
  // Outer frame borders
  doc.setDrawColor(15, 23, 42);
  doc.rect(10, 10, 190, 277);
  doc.setDrawColor(71, 85, 105);
  doc.rect(11, 11, 188, 275);
  
  // Sky Info Group Branding Header Banner
  doc.setFillColor(15, 23, 42); // slate-900
  doc.rect(12, 12, 186, 35, 'F');
  
  doc.setTextColor(255, 255, 255);
  doc.setFont('Helvetica', 'bold');
  doc.setFontSize(22);
  doc.text('SKY INFO GROUP', 20, 25);
  
  doc.setFont('Helvetica', 'normal');
  doc.setFontSize(10);
  doc.setTextColor(203, 213, 225);
  doc.text('Premium Software Development & IT Solutions', 20, 31);
  doc.text('Email: accounts@skyinfogroup.com | Website: www.skyinfogroup.com', 20, 37);
  
  // Payslip Subheader Box
  doc.setFillColor(241, 245, 249);
  doc.rect(12, 52, 186, 12, 'F');
  doc.setTextColor(15, 23, 42);
  doc.setFont('Helvetica', 'bold');
  doc.setFontSize(12);
  doc.text('SALARY DISBURSEMENT SLIP', 70, 60);
  
  // Horizontal divider
  doc.setDrawColor(226, 232, 240);
  doc.line(12, 70, 198, 70);
  
  // Employee Details Info Block
  doc.setFont('Helvetica', 'bold');
  doc.setFontSize(10);
  doc.setTextColor(71, 85, 105);
  doc.text('EMPLOYEE DETAILS', 15, 78);
  
  doc.setTextColor(15, 23, 42);
  doc.text('Employee Name:', 15, 86);
  doc.setFont('Helvetica', 'normal');
  doc.text(`${worker.name}`, 50, 86);
  
  doc.setFont('Helvetica', 'bold');
  doc.text('Mobile Contact:', 15, 93);
  doc.setFont('Helvetica', 'normal');
  doc.text(`${worker.mobile}`, 50, 93);
  
  doc.setFont('Helvetica', 'bold');
  doc.text('Joining Date:', 110, 86);
  doc.setFont('Helvetica', 'normal');
  doc.text(`${worker.joiningDate || 'N/A'}`, 140, 86);
  
  doc.setFont('Helvetica', 'bold');
  doc.text('Payout Date:', 110, 93);
  doc.setFont('Helvetica', 'normal');
  doc.text(`${salary.createdAt ? new Date(salary.createdAt).toLocaleDateString('en-IN') : new Date().toLocaleDateString('en-IN')}`, 140, 93);
  
  // Horizontal divider
  doc.line(12, 100, 198, 100);
  
  // Earnings & Deductions Table
  doc.setFont('Helvetica', 'bold');
  doc.setTextColor(71, 85, 105);
  doc.text('PAYOUT BREAKDOWN', 15, 108);
  
  const tableData = [
    ['Working Days Count', `${salary.workingDays} days`],
    ['Base Salary Structure', formatMoney(salary.totalSalary)],
    ['Advance Deductions', `-${formatMoney(salary.advance)}`],
    ['Net Payable Salary', formatMoney(salary.finalSalary)]
  ];
  
  autoTable(doc, {
    startY: 114,
    head: [['Description Item', 'Value / Amount']],
    body: tableData,
    theme: 'grid',
    headStyles: { fillColor: [15, 23, 42], textColor: [255, 255, 255] },
    bodyStyles: { textColor: [15, 23, 42] },
    columnStyles: {
      0: { fontStyle: 'bold', width: 120 },
      1: { halign: 'right', fontStyle: 'bold' }
    },
    didParseCell: function (data) {
      if (data.row.index === 3) {
        data.cell.styles.fillColor = [220, 252, 231]; // light green bg
        data.cell.styles.textColor = [21, 128, 61]; // green text
      }
    }
  });
  
  const finalY = doc.lastAutoTable.finalY || 160;
  
  // Declarations
  doc.setFont('Helvetica', 'normal');
  doc.setFontSize(8.5);
  doc.setTextColor(100, 116, 139);
  doc.text('Declaration: This is a computer-generated transaction record for salary disburse by Sky Info Group.', 15, finalY + 15);
  doc.text('No physical signature or stamp is required for validation.', 15, finalY + 20);
  
  // Signature blocks
  doc.setDrawColor(148, 163, 184);
  doc.line(15, finalY + 50, 75, finalY + 50);
  doc.setFont('Helvetica', 'bold');
  doc.setFontSize(9);
  doc.setTextColor(71, 85, 105);
  doc.text('Employee Signature', 25, finalY + 55);
  
  doc.line(135, finalY + 50, 195, finalY + 50);
  doc.text('Sky Info Group Signatory', 142, finalY + 55);
  
  doc.save(`${worker.name.replace(/\s+/g, '_')}_SalarySlip.pdf`);
};

export const exportWorkerPDF = (worker, salaries) => {
  const doc = new jsPDF();

  doc.setFontSize(18);
  doc.text('Sky Info Group - Worker Details', 14, 20);
  doc.setFontSize(11);
  doc.text(`Name: ${worker.name}`, 14, 32);
  doc.text(`Mobile: ${worker.mobile}`, 14, 40);
  doc.text(`Joining Date: ${worker.joiningDate || 'N/A'}`, 14, 48);
  doc.text(`Status: ${worker.status || 'Active'}`, 14, 56);

  doc.setFontSize(14);
  doc.text('Salary History', 14, 70);

  const workerSalaries = salaries.filter((salary) => salary.workerId === worker.id);
  const tableData = workerSalaries.map((salary, index) => [
    index + 1,
    salary.workingDays,
    formatMoney(salary.totalSalary),
    formatMoney(salary.advance),
    formatMoney(salary.finalSalary),
    salary.acStatus || 'Pending',
  ]);

  autoTable(doc, {
    startY: 76,
    head: [['#', 'Working Days', 'Total Salary', 'Advance', 'Final Salary', 'A/C Status']],
    body: tableData,
    theme: 'grid',
    headStyles: { fillColor: [37, 99, 235] },
  });

  doc.save(`${worker.name.replace(/\s+/g, '_')}_Details.pdf`);
};

export const exportMonthlyPDF = (salaries, workers) => {
  const doc = new jsPDF('landscape');

  doc.setFontSize(18);
  doc.text('Sky Info Group - Monthly Salary Report', 14, 20);
  doc.setFontSize(10);
  doc.text(`Generated: ${new Date().toLocaleDateString('en-IN')}`, 14, 28);

  const tableData = salaries.map((salary, index) => {
    const worker = workers.find((item) => item.id === salary.workerId);
    return [
      index + 1,
      worker ? worker.name : 'Unknown',
      salary.workingDays,
      formatMoney(salary.totalSalary),
      formatMoney(salary.advance),
      formatMoney(salary.finalSalary),
      salary.acStatus || 'Pending',
    ];
  });

  const totalSalary = salaries.reduce((sum, salary) => sum + Number(salary.totalSalary || 0), 0);
  const totalAdvance = salaries.reduce((sum, salary) => sum + Number(salary.advance || 0), 0);
  const totalFinal = salaries.reduce((sum, salary) => sum + Number(salary.finalSalary || 0), 0);

  autoTable(doc, {
    startY: 34,
    head: [['#', 'Worker Name', 'Working Days', 'Total Salary', 'Advance', 'Final Salary', 'Payment Status']],
    body: tableData,
    theme: 'grid',
    headStyles: { fillColor: [37, 99, 235] },
    foot: [['', '', '', formatMoney(totalSalary), formatMoney(totalAdvance), formatMoney(totalFinal), '']],
    footStyles: { fillColor: [240, 240, 240], textColor: [0, 0, 0], fontStyle: 'bold' },
  });

  doc.save(`Monthly_Salary_Report_${today()}.pdf`);
};

export const exportFullDatabasePDF = (workers, salaries) => {
  const doc = new jsPDF('landscape');

  doc.setFontSize(18);
  doc.text('Sky Info Group - Complete Salary Database', 14, 20);
  doc.setFontSize(10);
  doc.text(`Generated: ${new Date().toLocaleDateString('en-IN')}`, 14, 28);
  doc.text(`Total Workers: ${workers.length}`, 14, 36);
  doc.text(`Total Records: ${salaries.length}`, 80, 36);

  doc.setFontSize(14);
  doc.text('All Workers', 14, 48);

  const workerTableData = workers.map((worker, index) => [
    index + 1,
    worker.name,
    worker.mobile,
    worker.joiningDate || 'N/A',
    worker.status || 'Active',
  ]);

  autoTable(doc, {
    startY: 54,
    head: [['#', 'Name', 'Mobile', 'Joining Date', 'Status']],
    body: workerTableData,
    theme: 'grid',
    headStyles: { fillColor: [37, 99, 235] },
  });

  const finalY = (doc.lastAutoTable?.finalY || 54) + 10;
  doc.setFontSize(14);
  doc.text('All Salary Records', 14, finalY);

  const salaryTableData = salaries.map((salary, index) => {
    const worker = workers.find((item) => item.id === salary.workerId);
    return [
      index + 1,
      worker ? worker.name : 'Unknown',
      salary.workingDays,
      formatMoney(salary.totalSalary),
      formatMoney(salary.advance),
      formatMoney(salary.finalSalary),
      salary.acStatus || 'Pending',
      salary.confirm || 'No',
    ];
  });

  autoTable(doc, {
    startY: finalY + 6,
    head: [['#', 'Worker Name', 'Working Days', 'Total Salary', 'Advance', 'Final Salary', 'A/C Status', 'Confirm']],
    body: salaryTableData,
    theme: 'grid',
    headStyles: { fillColor: [37, 99, 235] },
  });

  doc.save(`Full_Database_${today()}.pdf`);
};
