import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import { SelectedOption } from '../data/types';
import { getModel } from '../data/models';
import { getOption } from '../data/options';
import { formatPrice, getSelectedOptionsSummary } from './priceCalculator';

export function generateConfigurationPDF(
  modelId: string,
  selectedOptions: Record<string, SelectedOption>
): void {
  const model = getModel(modelId);
  if (!model) return;

  const doc = new jsPDF();
  const pageWidth = doc.internal.pageSize.getWidth();

  // Header
  doc.setFillColor(45, 45, 45);
  doc.rect(0, 0, pageWidth, 40, 'F');

  doc.setTextColor(247, 148, 29); // KK Orange
  doc.setFontSize(24);
  doc.setFont('helvetica', 'bold');
  doc.text('KRUISWAGEN', 14, 20);

  doc.setTextColor(255, 255, 255);
  doc.setFontSize(14);
  doc.setFont('helvetica', 'normal');
  doc.text('Configuration Summary', 14, 32);

  doc.setFontSize(10);
  doc.text('by Kimberley Kampers', pageWidth - 14, 20, { align: 'right' });
  doc.text(new Date().toLocaleDateString('en-AU'), pageWidth - 14, 32, { align: 'right' });

  // Model Section
  let yPos = 55;

  doc.setTextColor(45, 45, 45);
  doc.setFontSize(18);
  doc.setFont('helvetica', 'bold');
  doc.text(model.name, 14, yPos);

  yPos += 10;
  doc.setFontSize(12);
  doc.setFont('helvetica', 'normal');
  doc.text(`Base Price: ${formatPrice(model.price)}`, 14, yPos);

  yPos += 8;
  doc.setFontSize(10);
  doc.setTextColor(100, 100, 100);
  doc.text(`Tare Weight: ${model.tareWeight.toLocaleString()}kg | GVM: ${model.gvm.toLocaleString()}kg | Payload: ${model.payload.toLocaleString()}kg`, 14, yPos);

  // Selected Options Section
  yPos += 15;
  doc.setTextColor(45, 45, 45);
  doc.setFontSize(14);
  doc.setFont('helvetica', 'bold');
  doc.text('Selected Options', 14, yPos);

  const optionsSummary = getSelectedOptionsSummary(selectedOptions, modelId);

  if (optionsSummary.length > 0) {
    yPos += 5;

    const tableData = optionsSummary.map(opt => [
      opt.name + (opt.color ? ` (${opt.color})` : ''),
      opt.quantity > 1 ? `${opt.quantity}x` : '',
      formatPrice(opt.unitPrice),
      formatPrice(opt.totalPrice),
    ]);

    autoTable(doc, {
      startY: yPos,
      head: [['Option', 'Qty', 'Unit Price', 'Total']],
      body: tableData,
      theme: 'striped',
      headStyles: {
        fillColor: [247, 148, 29],
        textColor: [255, 255, 255],
        fontStyle: 'bold',
      },
      columnStyles: {
        0: { cellWidth: 100 },
        1: { cellWidth: 20, halign: 'center' },
        2: { cellWidth: 30, halign: 'right' },
        3: { cellWidth: 30, halign: 'right' },
      },
      margin: { left: 14, right: 14 },
    });

    yPos = (doc as jsPDF & { lastAutoTable?: { finalY: number } }).lastAutoTable?.finalY || yPos + 50;
  } else {
    yPos += 10;
    doc.setFontSize(10);
    doc.setFont('helvetica', 'italic');
    doc.setTextColor(100, 100, 100);
    doc.text('No additional options selected', 14, yPos);
  }

  // Totals Section
  yPos += 15;

  const optionsTotal = optionsSummary.reduce((sum, opt) => sum + opt.totalPrice, 0);
  const grandTotal = model.price + optionsTotal;

  doc.setFillColor(245, 245, 245);
  doc.rect(14, yPos - 5, pageWidth - 28, 35, 'F');

  doc.setTextColor(45, 45, 45);
  doc.setFontSize(11);
  doc.setFont('helvetica', 'normal');

  doc.text('Base Price:', 20, yPos + 5);
  doc.text(formatPrice(model.price), pageWidth - 20, yPos + 5, { align: 'right' });

  doc.text('Options Total:', 20, yPos + 13);
  doc.text(formatPrice(optionsTotal), pageWidth - 20, yPos + 13, { align: 'right' });

  doc.setDrawColor(200, 200, 200);
  doc.line(20, yPos + 18, pageWidth - 20, yPos + 18);

  doc.setFontSize(14);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(247, 148, 29);
  doc.text('Grand Total:', 20, yPos + 27);
  doc.text(formatPrice(grandTotal), pageWidth - 20, yPos + 27, { align: 'right' });

  // Weight Summary
  let totalOptionWeight = 0;
  Object.values(selectedOptions).forEach(selection => {
    const option = getOption(selection.optionId);
    if (option?.weight) {
      totalOptionWeight += option.weight * selection.quantity;
    }
  });

  const totalWeight = model.tareWeight + totalOptionWeight;
  const remainingPayload = model.gvm - totalWeight;

  yPos += 50;
  doc.setFontSize(12);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(45, 45, 45);
  doc.text('Weight Summary', 14, yPos);

  yPos += 8;
  doc.setFontSize(10);
  doc.setFont('helvetica', 'normal');
  doc.text(`Base Tare Weight: ${model.tareWeight.toLocaleString()}kg`, 14, yPos);

  yPos += 6;
  doc.text(`Options Weight: ${totalOptionWeight >= 0 ? '+' : ''}${totalOptionWeight.toLocaleString()}kg`, 14, yPos);

  yPos += 6;
  doc.setFont('helvetica', 'bold');
  doc.text(`Estimated Total Weight: ${totalWeight.toLocaleString()}kg`, 14, yPos);

  yPos += 6;
  doc.setTextColor(remainingPayload < 100 ? 200 : 45, remainingPayload < 100 ? 0 : 45, remainingPayload < 100 ? 0 : 45);
  doc.text(`Remaining Payload: ${remainingPayload.toLocaleString()}kg`, 14, yPos);

  // Footer
  const footerY = doc.internal.pageSize.getHeight() - 20;

  doc.setDrawColor(200, 200, 200);
  doc.line(14, footerY - 5, pageWidth - 14, footerY - 5);

  doc.setFontSize(8);
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(100, 100, 100);
  doc.text('Price includes GST and is ex-factory in Ballina, NSW but excludes Stamp Duty, Registration Fees, dealer delivery and on road charges.', 14, footerY);
  doc.text('Weights are indicative only and may change. Please consult your dealer before committing to purchase.', 14, footerY + 5);
  doc.text('www.kimberleykampers.com.au', pageWidth - 14, footerY + 5, { align: 'right' });

  // Save
  const filename = `Kruiswagen_${model.name.replace(/\s+/g, '_')}_Config_${new Date().toISOString().split('T')[0]}.pdf`;
  doc.save(filename);
}
