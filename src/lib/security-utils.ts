import CryptoJS from 'crypto-js';

export class SecurityUtils {
  private static readonly ENCRYPTION_KEY = process.env.NEXT_PUBLIC_ENCRYPTION_KEY || 'default-key-change-in-production';

  // Data encryption/decryption
  public static encrypt(data: string): string {
    try {
      return CryptoJS.AES.encrypt(data, this.ENCRYPTION_KEY).toString();
    } catch (error) {
      console.error('Encryption failed:', error);
      throw new Error('Failed to encrypt data');
    }
  }

  public static decrypt(encryptedData: string): string {
    try {
      const bytes = CryptoJS.AES.decrypt(encryptedData, this.ENCRYPTION_KEY);
      return bytes.toString(CryptoJS.enc.Utf8);
    } catch (error) {
      console.error('Decryption failed:', error);
      throw new Error('Failed to decrypt data');
    }
  }

  // Hash generation for file integrity
  public static generateHash(data: string | ArrayBuffer): string {
    if (data instanceof ArrayBuffer) {
      const wordArray = CryptoJS.lib.WordArray.create(data);
      return CryptoJS.SHA256(wordArray).toString();
    }
    return CryptoJS.SHA256(data).toString();
  }

  // Input sanitization
  public static sanitizeInput(input: string): string {
    return input
      .replace(/[<>]/g, '') // Remove potential HTML tags
      .replace(/javascript:/gi, '') // Remove javascript: protocol
      .replace(/on\w+=/gi, '') // Remove event handlers
      .trim();
  }

  // SQL injection prevention (for raw queries)
  public static escapeSql(input: string): string {
    return input.replace(/'/g, "''").replace(/;/g, '');
  }

  // XSS prevention
  public static escapeHtml(input: string): string {
    const div = document.createElement('div');
    div.textContent = input;
    return div.innerHTML;
  }

  // Password strength validation
  public static validatePasswordStrength(password: string): {
    isValid: boolean;
    score: number;
    feedback: string[];
  } {
    const feedback: string[] = [];
    let score = 0;

    if (password.length < 8) {
      feedback.push('Password must be at least 8 characters long');
    } else {
      score += 1;
    }

    if (!/[a-z]/.test(password)) {
      feedback.push('Password must contain at least one lowercase letter');
    } else {
      score += 1;
    }

    if (!/[A-Z]/.test(password)) {
      feedback.push('Password must contain at least one uppercase letter');
    } else {
      score += 1;
    }

    if (!/\d/.test(password)) {
      feedback.push('Password must contain at least one number');
    } else {
      score += 1;
    }

    if (!/[!@#$%^&*(),.?":{}|<>]/.test(password)) {
      feedback.push('Password must contain at least one special character');
    } else {
      score += 1;
    }

    // Check for common patterns
    const commonPatterns = [
      /123456/,
      /password/i,
      /qwerty/i,
      /abc123/i,
      /admin/i,
    ];

    for (const pattern of commonPatterns) {
      if (pattern.test(password)) {
        feedback.push('Password contains common patterns and is not secure');
        score = Math.max(0, score - 2);
        break;
      }
    }

    return {
      isValid: score >= 4 && feedback.length === 0,
      score,
      feedback,
    };
  }

  // Rate limiting (client-side)
  public static checkRateLimit(key: string, maxAttempts: number, windowMs: number): boolean {
    const now = Date.now();
    const attempts = JSON.parse(localStorage.getItem(`rate_limit_${key}`) || '[]');
    
    // Remove old attempts outside the window
    const validAttempts = attempts.filter((timestamp: number) => now - timestamp < windowMs);
    
    if (validAttempts.length >= maxAttempts) {
      return false; // Rate limit exceeded
    }

    // Add current attempt
    validAttempts.push(now);
    localStorage.setItem(`rate_limit_${key}`, JSON.stringify(validAttempts));
    
    return true;
  }

  // Session validation
  public static validateSession(sessionData: any): boolean {
    if (!sessionData || !sessionData.expires) {
      return false;
    }

    const now = new Date();
    const expires = new Date(sessionData.expires);
    
    return now < expires;
  }

  // CSRF token generation
  public static generateCSRFToken(): string {
    return CryptoJS.lib.WordArray.random(32).toString();
  }

  // File type validation
  public static validateFileType(file: File, allowedTypes: string[]): boolean {
    const fileType = file.type.toLowerCase();
    const fileExtension = file.name.split('.').pop()?.toLowerCase();
    
    return allowedTypes.some(type => 
      fileType.includes(type) || 
      (fileExtension && type.includes(fileExtension))
    );
  }

  // File size validation
  public static validateFileSize(file: File, maxSizeBytes: number): boolean {
    return file.size <= maxSizeBytes;
  }

  // Content Security Policy headers (for server-side implementation)
  public static getCSPHeaders(): Record<string, string> {
    return {
      'Content-Security-Policy': [
        "default-src 'self'",
        "script-src 'self' 'unsafe-inline' 'unsafe-eval'",
        "style-src 'self' 'unsafe-inline'",
        "img-src 'self' data: blob:",
        "font-src 'self'",
        "connect-src 'self'",
        "media-src 'self'",
        "object-src 'none'",
        "base-uri 'self'",
        "form-action 'self'",
        "frame-ancestors 'none'",
        "upgrade-insecure-requests"
      ].join('; '),
      'X-Content-Type-Options': 'nosniff',
      'X-Frame-Options': 'DENY',
      'X-XSS-Protection': '1; mode=block',
      'Referrer-Policy': 'strict-origin-when-cross-origin',
      'Permissions-Policy': 'camera=(), microphone=(), geolocation=()',
    };
  }

  // Data masking for logs
  public static maskSensitiveData(data: any): any {
    if (typeof data !== 'object' || data === null) {
      return data;
    }

    const masked = { ...data };
    const sensitiveFields = [
      'password', 'token', 'secret', 'key', 'ssn', 'social_security',
      'credit_card', 'bank_account', 'phone', 'email', 'address'
    ];

    for (const field of sensitiveFields) {
      if (masked[field]) {
        const value = masked[field].toString();
        if (value.length > 4) {
          masked[field] = '*'.repeat(value.length - 4) + value.slice(-4);
        } else {
          masked[field] = '*'.repeat(value.length);
        }
      }
    }

    return masked;
  }

  // Secure random string generation
  public static generateSecureRandom(length: number = 32): string {
    return CryptoJS.lib.WordArray.random(length).toString();
  }

  // Time-based one-time password (TOTP) validation
  public static validateTOTP(token: string, secret: string, window: number = 1): boolean {
    // This is a simplified implementation
    // In production, use a proper TOTP library
    const timeStep = Math.floor(Date.now() / 30000);
    
    for (let i = -window; i <= window; i++) {
      const expectedToken = this.generateTOTP(secret, timeStep + i);
      if (token === expectedToken) {
        return true;
      }
    }
    
    return false;
  }

  private static generateTOTP(secret: string, timeStep: number): string {
    // Simplified TOTP generation - use proper library in production
    const hash = CryptoJS.HmacSHA1(timeStep.toString(), secret);
    return hash.toString().slice(-6);
  }

  // IP address validation
  public static isValidIP(ip: string): boolean {
    const ipv4Regex = /^(?:(?:25[0-5]|2[0-4][0-9]|[01]?[0-9][0-9]?)\.){3}(?:25[0-5]|2[0-4][0-9]|[01]?[0-9][0-9]?)$/;
    const ipv6Regex = /^(?:[0-9a-fA-F]{1,4}:){7}[0-9a-fA-F]{1,4}$/;
    
    return ipv4Regex.test(ip) || ipv6Regex.test(ip);
  }

  // Secure comparison to prevent timing attacks
  public static secureCompare(a: string, b: string): boolean {
    if (a.length !== b.length) {
      return false;
    }

    let result = 0;
    for (let i = 0; i < a.length; i++) {
      result |= a.charCodeAt(i) ^ b.charCodeAt(i);
    }

    return result === 0;
  }
}

