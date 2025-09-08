import jsPDF from 'jspdf';
import 'jspdf-autotable';
import Papa from 'papaparse';
import { format } from 'date-fns';
import { TimelineEvent, TimelineStats } from './timeline-aggregator';
import { Database } from '@/types/database';

type Incident = Database['public']['Tables']['incidents']['Row'];
type Expense = Database['public']['Tables']['expenses']['Row'];

// PDF Generation
export const generatePdf = (title: string, summary: string, events: TimelineEvent[], stats: TimelineStats) => {
  const doc = new jsPDF();

  // Cover Page
  doc.text(title, 10, 10);
  doc.text(`Generated on: ${format(new Date(), 'yyyy-MM-dd HH:mm:ss')}`, 10, 20);
  doc.text(summary, 10, 30);

  // Events Table
  const tableData = events.map(event => [
    format(new Date(event.date), 'yyyy-MM-dd HH:mm'),
    event.type,
    event.title,
    event.description,
    event.contact?.name || '',
    event.tags?.join(', ') || '',
  ]);

  (doc as any).autoTable({
    head: [['Date', 'Type', 'Title', 'Description', 'Contact', 'Tags']],
    body: tableData,
    startY: 60,
  });

  // Footer
  const pageCount = (doc as any).internal.getNumberOfPages();
  for (let i = 1; i <= pageCount; i++) {
    doc.setPage(i);
    doc.text(`Page ${i} of ${pageCount}`, 10, 280);
    doc.text(`UTC: ${new Date().toUTCString()}`, 150, 280);
  }

  doc.save(`${title.replace(/ /g, '_')}.pdf`);
};

// CSV Generation
export const generateCsv = (data: any[], filename: string) => {
  const csv = Papa.unparse(data);
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const link = document.createElement('a');
  const url = URL.createObjectURL(blob);
  link.setAttribute('href', url);
  link.setAttribute('download', filename);
  link.style.visibility = 'hidden';
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
};


