import { Database } from '@/types/database';

type AuditLog = Database['public']['Tables']['audit_logs']['Row'];
type AuditLogInsert = Database['public']['Tables']['audit_logs']['Insert'];

export interface AuditEvent {
  action: string;
  resource_type: string;
  resource_id?: string;
  old_values?: Record<string, any>;
  new_values?: Record<string, any>;
  metadata?: Record<string, any>;
  ip_address?: string;
  user_agent?: string;
}

export class AuditLogger {
  private static instance: AuditLogger;
  private userId: string | null = null;
  private familyId: string | null = null;

  private constructor() {}

  public static getInstance(): AuditLogger {
    if (!AuditLogger.instance) {
      AuditLogger.instance = new AuditLogger();
    }
    return AuditLogger.instance;
  }

  public setContext(userId: string, familyId: string) {
    this.userId = userId;
    this.familyId = familyId;
  }

  public async log(event: AuditEvent): Promise<void> {
    if (!this.userId || !this.familyId) {
      console.warn('Audit logger: User context not set');
      return;
    }

    try {
      const auditLog: AuditLogInsert = {
        family_id: this.familyId,
        user_id: this.userId,
        action: event.action,
        resource_type: event.resource_type,
        resource_id: event.resource_id,
        old_values: event.old_values ? this.sanitizeData(event.old_values) : null,
        new_values: event.new_values ? this.sanitizeData(event.new_values) : null,
        metadata: event.metadata ? this.sanitizeData(event.metadata) : null,
        ip_address: event.ip_address || this.getClientIP(),
        user_agent: event.user_agent || this.getUserAgent(),
        created_at: new Date().toISOString(),
      };

      // In a real implementation, this would save to Supabase
      console.log('Audit Log:', auditLog);
      
      // Store in localStorage for demo purposes
      const existingLogs = JSON.parse(localStorage.getItem('audit_logs') || '[]');
      existingLogs.push(auditLog);
      localStorage.setItem('audit_logs', JSON.stringify(existingLogs));

    } catch (error) {
      console.error('Failed to log audit event:', error);
      // In production, this should be sent to an error monitoring service
    }
  }

  // Specific audit methods for common actions
  public async logLogin(success: boolean, metadata?: Record<string, any>): Promise<void> {
    await this.log({
      action: success ? 'LOGIN_SUCCESS' : 'LOGIN_FAILED',
      resource_type: 'auth',
      metadata: {
        success,
        ...metadata,
      },
    });
  }

  public async logLogout(): Promise<void> {
    await this.log({
      action: 'LOGOUT',
      resource_type: 'auth',
    });
  }

  public async logDataAccess(resourceType: string, resourceId?: string): Promise<void> {
    await this.log({
      action: 'DATA_ACCESS',
      resource_type: resourceType,
      resource_id: resourceId,
    });
  }

  public async logDataCreate(resourceType: string, resourceId: string, data: Record<string, any>): Promise<void> {
    await this.log({
      action: 'DATA_CREATE',
      resource_type: resourceType,
      resource_id: resourceId,
      new_values: data,
    });
  }

  public async logDataUpdate(
    resourceType: string,
    resourceId: string,
    oldData: Record<string, any>,
    newData: Record<string, any>
  ): Promise<void> {
    await this.log({
      action: 'DATA_UPDATE',
      resource_type: resourceType,
      resource_id: resourceId,
      old_values: oldData,
      new_values: newData,
    });
  }

  public async logDataDelete(resourceType: string, resourceId: string, data: Record<string, any>): Promise<void> {
    await this.log({
      action: 'DATA_DELETE',
      resource_type: resourceType,
      resource_id: resourceId,
      old_values: data,
    });
  }

  public async logFileUpload(fileName: string, fileSize: number, fileHash: string): Promise<void> {
    await this.log({
      action: 'FILE_UPLOAD',
      resource_type: 'evidence',
      metadata: {
        file_name: fileName,
        file_size: fileSize,
        file_hash: fileHash,
      },
    });
  }

  public async logFileDownload(fileName: string, fileHash: string): Promise<void> {
    await this.log({
      action: 'FILE_DOWNLOAD',
      resource_type: 'evidence',
      metadata: {
        file_name: fileName,
        file_hash: fileHash,
      },
    });
  }

  public async logExport(exportType: string, filters?: Record<string, any>): Promise<void> {
    await this.log({
      action: 'DATA_EXPORT',
      resource_type: 'export',
      metadata: {
        export_type: exportType,
        filters: filters,
      },
    });
  }

  public async logSecurityEvent(eventType: string, metadata?: Record<string, any>): Promise<void> {
    await this.log({
      action: 'SECURITY_EVENT',
      resource_type: 'security',
      metadata: {
        event_type: eventType,
        ...metadata,
      },
    });
  }

  // Utility methods
  private sanitizeData(data: Record<string, any>): Record<string, any> {
    const sanitized = { ...data };
    
    // Remove sensitive fields
    const sensitiveFields = ['password', 'token', 'secret', 'key', 'ssn', 'credit_card'];
    
    for (const field of sensitiveFields) {
      if (sanitized[field]) {
        sanitized[field] = '[REDACTED]';
      }
    }

    // Truncate long strings to prevent log bloat
    for (const [key, value] of Object.entries(sanitized)) {
      if (typeof value === 'string' && value.length > 1000) {
        sanitized[key] = value.substring(0, 1000) + '... [TRUNCATED]';
      }
    }

    return sanitized;
  }

  private getClientIP(): string {
    // In a real implementation, this would get the client IP from headers
    return 'unknown';
  }

  private getUserAgent(): string {
    return typeof navigator !== 'undefined' ? navigator.userAgent : 'unknown';
  }

  // Method to retrieve audit logs (for admin viewing)
  public async getAuditLogs(filters?: {
    startDate?: Date;
    endDate?: Date;
    action?: string;
    resourceType?: string;
    userId?: string;
  }): Promise<AuditLog[]> {
    try {
      // In a real implementation, this would query Supabase with RLS
      const logs = JSON.parse(localStorage.getItem('audit_logs') || '[]');
      
      let filteredLogs = logs;

      if (filters) {
        filteredLogs = logs.filter((log: AuditLog) => {
          if (filters.startDate && new Date(log.created_at) < filters.startDate) return false;
          if (filters.endDate && new Date(log.created_at) > filters.endDate) return false;
          if (filters.action && log.action !== filters.action) return false;
          if (filters.resourceType && log.resource_type !== filters.resourceType) return false;
          if (filters.userId && log.user_id !== filters.userId) return false;
          return true;
        });
      }

      return filteredLogs.sort((a: AuditLog, b: AuditLog) => 
        new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
      );
    } catch (error) {
      console.error('Failed to retrieve audit logs:', error);
      return [];
    }
  }
}

// Export singleton instance
export const auditLogger = AuditLogger.getInstance();

