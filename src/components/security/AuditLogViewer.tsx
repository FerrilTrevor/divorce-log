'use client';

import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { auditLogger } from '@/lib/audit-logger';
import { format } from 'date-fns';
import { Shield, Search, Download, Filter } from 'lucide-react';

interface AuditLog {
  id: string;
  family_id: string;
  user_id: string;
  action: string;
  resource_type: string;
  resource_id?: string;
  old_values?: any;
  new_values?: any;
  metadata?: any;
  ip_address?: string;
  user_agent?: string;
  created_at: string;
}

export function AuditLogViewer() {
  const [logs, setLogs] = useState<AuditLog[]>([]);
  const [filteredLogs, setFilteredLogs] = useState<AuditLog[]>([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({
    action: 'all',
    resourceType: 'all',
    startDate: '',
    endDate: '',
    search: '',
  });

  useEffect(() => {
    loadAuditLogs();
  }, []);

  useEffect(() => {
    applyFilters();
  }, [logs, filters]);

  const loadAuditLogs = async () => {
    try {
      setLoading(true);
      const auditLogs = await auditLogger.getAuditLogs();
      setLogs(auditLogs);
    } catch (error) {
      console.error('Failed to load audit logs:', error);
    } finally {
      setLoading(false);
    }
  };

  const applyFilters = () => {
    let filtered = [...logs];

    if (filters.action && filters.action !== "all") {
      filtered = filtered.filter(log => log.action === filters.action);
    }

    if (filters.resourceType && filters.resourceType !== "all") {
      filtered = filtered.filter(log => log.resource_type === filters.resourceType);
    }

    if (filters.startDate) {
      const startDate = new Date(filters.startDate);
      filtered = filtered.filter(log => new Date(log.created_at) >= startDate);
    }

    if (filters.endDate) {
      const endDate = new Date(filters.endDate);
      filtered = filtered.filter(log => new Date(log.created_at) <= endDate);
    }

    if (filters.search) {
      const searchTerm = filters.search.toLowerCase();
      filtered = filtered.filter(log => 
        log.action.toLowerCase().includes(searchTerm) ||
        log.resource_type.toLowerCase().includes(searchTerm) ||
        log.user_id.toLowerCase().includes(searchTerm) ||
        (log.resource_id && log.resource_id.toLowerCase().includes(searchTerm))
      );
    }

    setFilteredLogs(filtered);
  };

  const getActionBadgeColor = (action: string) => {
    switch (action) {
      case 'LOGIN_SUCCESS':
        return 'bg-green-100 text-green-800';
      case 'LOGIN_FAILED':
        return 'bg-red-100 text-red-800';
      case 'DATA_CREATE':
        return 'bg-blue-100 text-blue-800';
      case 'DATA_UPDATE':
        return 'bg-yellow-100 text-yellow-800';
      case 'DATA_DELETE':
        return 'bg-red-100 text-red-800';
      case 'FILE_UPLOAD':
        return 'bg-purple-100 text-purple-800';
      case 'DATA_EXPORT':
        return 'bg-orange-100 text-orange-800';
      case 'SECURITY_EVENT':
        return 'bg-red-100 text-red-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const exportLogs = () => {
    const csvContent = [
      ['Timestamp', 'User ID', 'Action', 'Resource Type', 'Resource ID', 'IP Address'].join(','),
      ...filteredLogs.map(log => [
        log.created_at,
        log.user_id,
        log.action,
        log.resource_type,
        log.resource_id || '',
        log.ip_address || ''
      ].join(','))
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `audit-logs-${format(new Date(), 'yyyy-MM-dd')}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const uniqueActions = [...new Set(logs.map(log => log.action))];
  const uniqueResourceTypes = [...new Set(logs.map(log => log.resource_type))];

  if (loading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Shield className="h-5 w-5" />
            Audit Logs
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex items-center justify-center py-8">
            <div className="text-muted-foreground">Loading audit logs...</div>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Shield className="h-5 w-5" />
          Audit Logs
        </CardTitle>
        <CardDescription>
          Security and compliance audit trail for all system activities
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Filters */}
        <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-6 gap-4">
          <div>
            <Label htmlFor="search">Search</Label>
            <div className="relative">
              <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
              <Input
                id="search"
                placeholder="Search logs..."
                className="pl-8"
                value={filters.search}
                onChange={(e) => setFilters({ ...filters, search: e.target.value })}
              />
            </div>
          </div>

          <div>
            <Label htmlFor="action">Action</Label>
            <Select
              value={filters.action || "all"}
              onValueChange={(value) => setFilters({ ...filters, action: value === "all" ? "" : value })}
            >
              <SelectTrigger>
                <SelectValue placeholder="All actions" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All actions</SelectItem>
                {uniqueActions.map(action => (
                  <SelectItem key={action} value={action}>
                    {action.replace(/_/g, ' ')}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div>
            <Label htmlFor="resourceType">Resource Type</Label>
            <Select
              value={filters.resourceType || "all"}
              onValueChange={(value) => setFilters({ ...filters, resourceType: value === "all" ? "" : value })}
            >
              <SelectTrigger>
                <SelectValue placeholder="All types" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All types</SelectItem>
                {uniqueResourceTypes.map(type => (
                  <SelectItem key={type} value={type}>
                    {type}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div>
            <Label htmlFor="startDate">Start Date</Label>
            <Input
              id="startDate"
              type="date"
              value={filters.startDate}
              onChange={(e) => setFilters({ ...filters, startDate: e.target.value })}
            />
          </div>

          <div>
            <Label htmlFor="endDate">End Date</Label>
            <Input
              id="endDate"
              type="date"
              value={filters.endDate}
              onChange={(e) => setFilters({ ...filters, endDate: e.target.value })}
            />
          </div>

          <div className="flex items-end gap-2">
            <Button
              variant="outline"
              onClick={() => setFilters({ action: 'all', resourceType: 'all', startDate: '', endDate: '', search: '' })}
            >
              <Filter className="h-4 w-4 mr-2" />
              Clear
            </Button>
            <Button variant="outline" onClick={exportLogs}>
              <Download className="h-4 w-4 mr-2" />
              Export
            </Button>
          </div>
        </div>

        {/* Statistics */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div className="bg-muted/50 p-4 rounded-lg">
            <div className="text-2xl font-bold">{filteredLogs.length}</div>
            <div className="text-sm text-muted-foreground">Total Events</div>
          </div>
          <div className="bg-muted/50 p-4 rounded-lg">
            <div className="text-2xl font-bold">
              {new Set(filteredLogs.map(log => log.user_id)).size}
            </div>
            <div className="text-sm text-muted-foreground">Unique Users</div>
          </div>
          <div className="bg-muted/50 p-4 rounded-lg">
            <div className="text-2xl font-bold">
              {filteredLogs.filter(log => log.action.includes('FAILED')).length}
            </div>
            <div className="text-sm text-muted-foreground">Failed Actions</div>
          </div>
          <div className="bg-muted/50 p-4 rounded-lg">
            <div className="text-2xl font-bold">
              {filteredLogs.filter(log => log.action === 'SECURITY_EVENT').length}
            </div>
            <div className="text-sm text-muted-foreground">Security Events</div>
          </div>
        </div>

        {/* Logs Table */}
        <div className="border rounded-lg">
          <div className="max-h-96 overflow-auto">
            {filteredLogs.length === 0 ? (
              <div className="p-8 text-center text-muted-foreground">
                No audit logs found matching the current filters.
              </div>
            ) : (
              <div className="space-y-2 p-4">
                {filteredLogs.map((log, index) => (
                  <div
                    key={index}
                    className="flex items-center justify-between p-3 border rounded-lg hover:bg-muted/50"
                  >
                    <div className="flex-1 space-y-1">
                      <div className="flex items-center gap-2">
                        <Badge className={getActionBadgeColor(log.action)}>
                          {log.action.replace(/_/g, ' ')}
                        </Badge>
                        <span className="text-sm font-medium">{log.resource_type}</span>
                        {log.resource_id && (
                          <span className="text-sm text-muted-foreground">
                            ID: {log.resource_id}
                          </span>
                        )}
                      </div>
                      <div className="text-sm text-muted-foreground">
                        User: {log.user_id} • {format(new Date(log.created_at), 'MMM d, yyyy HH:mm:ss')}
                        {log.ip_address && ` • IP: ${log.ip_address}`}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

