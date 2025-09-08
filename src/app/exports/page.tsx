
'use client';

import { useState } from 'react';
import { AppLayout } from '@/components/layout/AppLayout';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { DateRangePicker } from '@/components/ui/date-range-picker';
import { generatePdf, generateCsv } from '@/lib/export-utils';
import { MockDataService } from '@/lib/mock-data';
import { toast } from 'sonner';
import { Download, FileText, FileSpreadsheet } from 'lucide-react';

export default function ExportsPage() {
  const [dateRange, setDateRange] = useState<{ from: Date; to: Date } | undefined>();
  const [tag, setTag] = useState('');

  const handleExportCourtPacket = async () => {
    if (!dateRange) {
      toast.error('Please select a date range');
      return;
    }

    const incidents = await MockDataService.getIncidents();
    const messages = await MockDataService.getMessages();
    const expenses = await MockDataService.getExpenses();
    const contacts = await MockDataService.getContacts();

    // This is a simplified aggregation. In a real app, you'd use the timeline aggregator
    const events = [
      ...incidents.map(i => ({ ...i, type: 'incident' })),
      ...messages.map(m => ({ ...m, type: 'message' })),
      ...expenses.map(e => ({ ...e, type: 'expense' })),
    ].filter(event => {
      const eventDate = new Date(event.date);
      return eventDate >= dateRange.from && eventDate <= dateRange.to;
    });

    generatePdf(
      'Court Packet',
      `Court packet from ${dateRange.from.toLocaleDateString()} to ${dateRange.to.toLocaleDateString()}`,
      events as any,
      {} as any
    );
  };

  const handleExportIssuePacket = async () => {
    if (!tag) {
      toast.error('Please enter a tag');
      return;
    }

    const incidents = await MockDataService.getIncidents();
    const events = incidents.filter(i => i.tags?.includes(tag));

    generatePdf(`Issue Packet - ${tag}`, `Issue packet for tag: ${tag}`, events as any, {} as any);
  };

  const handleExportIncidentsCsv = async () => {
    const incidents = await MockDataService.getIncidents();
    generateCsv(incidents, 'incidents.csv');
  };

  const handleExportExpensesCsv = async () => {
    const expenses = await MockDataService.getExpenses();
    generateCsv(expenses, 'expenses.csv');
  };

  return (
    <AppLayout>
      <div className="space-y-6">
        <Card>
          <CardHeader>
            <CardTitle>Court Packet (PDF)</CardTitle>
            <CardDescription>Export a PDF of all events within a date range.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <Label>Date Range</Label>
              <DateRangePicker onUpdate={({ range }) => setDateRange(range)} />
            </div>
            <Button onClick={handleExportCourtPacket}>
              <FileText className="mr-2 h-4 w-4" />
              Export Court Packet
            </Button>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Issue Packet (PDF)</CardTitle>
            <CardDescription>Export a PDF of all incidents with a specific tag.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <Label htmlFor="tag">Tag</Label>
              <Input id="tag" value={tag} onChange={e => setTag(e.target.value)} />
            </div>
            <Button onClick={handleExportIssuePacket}>
              <FileText className="mr-2 h-4 w-4" />
              Export Issue Packet
            </Button>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>CSV Exports</CardTitle>
            <CardDescription>Export raw data in CSV format.</CardDescription>
          </CardHeader>
          <CardContent className="flex gap-4">
            <Button onClick={handleExportIncidentsCsv}>
              <FileSpreadsheet className="mr-2 h-4 w-4" />
              Export Incidents
            </Button>
            <Button onClick={handleExportExpensesCsv}>
              <FileSpreadsheet className="mr-2 h-4 w-4" />
              Export Expenses
            </Button>
          </CardContent>
        </Card>
      </div>
    </AppLayout>
  );
}


