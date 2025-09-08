#!/usr/bin/env node

/**
 * Deployment Readiness Check for Divorce Log PWA
 * Validates production configuration and deployment requirements
 */

const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

class DeploymentChecker {
  constructor() {
    this.projectRoot = path.resolve(__dirname, '..');
    this.checks = [];
    this.errors = [];
    this.warnings = [];
  }

  log(message, type = 'info') {
    const colors = {
      info: '\x1b[36m',
      success: '\x1b[32m',
      warning: '\x1b[33m',
      error: '\x1b[31m',
      reset: '\x1b[0m'
    };
    console.log(`${colors[type]}${message}${colors.reset}`);
  }

  check(name, checkFn, critical = false) {
    try {
      this.log(`Checking: ${name}`, 'info');
      const result = checkFn();
      
      if (result.success) {
        this.log(`✓ ${name}`, 'success');
        this.checks.push({ name, status: 'pass', message: result.message });
      } else {
        if (critical) {
          this.log(`✗ ${name}: ${result.message}`, 'error');
          this.errors.push({ name, message: result.message });
        } else {
          this.log(`⚠ ${name}: ${result.message}`, 'warning');
          this.warnings.push({ name, message: result.message });
        }
        this.checks.push({ name, status: critical ? 'error' : 'warning', message: result.message });
      }
    } catch (error) {
      this.log(`✗ ${name}: ${error.message}`, 'error');
      this.errors.push({ name, message: error.message });
      this.checks.push({ name, status: 'error', message: error.message });
    }
  }

  // Check environment configuration
  checkEnvironment() {
    return this.check('Environment Configuration', () => {
      const envExample = path.join(this.projectRoot, '.env.example');
      const envLocal = path.join(this.projectRoot, '.env.local');
      
      if (!fs.existsSync(envExample)) {
        return { success: false, message: '.env.example file missing' };
      }

      const envContent = fs.readFileSync(envExample, 'utf8');
      const requiredVars = [
        'NEXT_PUBLIC_SUPABASE_URL',
        'NEXT_PUBLIC_SUPABASE_ANON_KEY',
        'SUPABASE_SERVICE_ROLE_KEY'
      ];

      const missingVars = requiredVars.filter(varName => !envContent.includes(varName));
      
      if (missingVars.length > 0) {
        return { 
          success: false, 
          message: `Missing environment variables: ${missingVars.join(', ')}` 
        };
      }

      // Check if .env.local exists (for development)
      const hasLocalEnv = fs.existsSync(envLocal);
      
      return { 
        success: true, 
        message: `Environment template valid${hasLocalEnv ? ' (local env found)' : ''}` 
      };
    }, true);
  }

  // Check build configuration
  checkBuildConfig() {
    return this.check('Build Configuration', () => {
      const packageJson = JSON.parse(fs.readFileSync(path.join(this.projectRoot, 'package.json'), 'utf8'));
      
      if (!packageJson.scripts || !packageJson.scripts.build) {
        return { success: false, message: 'Build script missing in package.json' };
      }

      if (!packageJson.scripts.start) {
        return { success: false, message: 'Start script missing in package.json' };
      }

      // Check for production dependencies
      const prodDeps = packageJson.dependencies || {};
      const requiredDeps = ['next', 'react', 'react-dom'];
      const missingDeps = requiredDeps.filter(dep => !prodDeps[dep]);

      if (missingDeps.length > 0) {
        return { 
          success: false, 
          message: `Missing production dependencies: ${missingDeps.join(', ')}` 
        };
      }

      return { success: true, message: 'Build configuration is valid' };
    }, true);
  }

  // Check Next.js configuration
  checkNextConfig() {
    return this.check('Next.js Configuration', () => {
      const nextConfigPath = path.join(this.projectRoot, 'next.config.js');
      
      if (!fs.existsSync(nextConfigPath)) {
        return { success: false, message: 'next.config.js not found' };
      }

      const configContent = fs.readFileSync(nextConfigPath, 'utf8');
      
      // Check for production optimizations
      const hasOptimizations = configContent.includes('compress') ||
        configContent.includes('optimization') ||
        configContent.includes('experimental');

      // Check for security headers
      const hasSecurityHeaders = configContent.includes('headers') ||
        configContent.includes('Content-Security-Policy');

      let message = 'Next.js configuration found';
      if (!hasOptimizations) {
        message += ' (consider adding performance optimizations)';
      }
      if (!hasSecurityHeaders) {
        message += ' (consider adding security headers)';
      }

      return { success: true, message };
    });
  }

  // Check TypeScript configuration
  checkTypeScript() {
    return this.check('TypeScript Configuration', () => {
      const tsconfigPath = path.join(this.projectRoot, 'tsconfig.json');
      
      if (!fs.existsSync(tsconfigPath)) {
        return { success: false, message: 'tsconfig.json not found' };
      }

      try {
        const tsconfig = JSON.parse(fs.readFileSync(tsconfigPath, 'utf8'));
        
        // Check for strict mode
        const isStrict = tsconfig.compilerOptions && tsconfig.compilerOptions.strict !== false;
        
        // Check for proper module resolution
        const hasModuleResolution = tsconfig.compilerOptions && 
          tsconfig.compilerOptions.moduleResolution;

        if (!isStrict) {
          return { success: false, message: 'TypeScript strict mode should be enabled for production' };
        }

        return { 
          success: true, 
          message: `TypeScript configured${hasModuleResolution ? ' with module resolution' : ''}` 
        };
      } catch (error) {
        return { success: false, message: 'Invalid tsconfig.json format' };
      }
    });
  }

  // Check PWA configuration
  checkPWAConfig() {
    return this.check('PWA Configuration', () => {
      const manifestPath = path.join(this.projectRoot, 'public/manifest.json');
      const swPath = path.join(this.projectRoot, 'public/sw.js');
      
      if (!fs.existsSync(manifestPath)) {
        return { success: false, message: 'PWA manifest.json not found' };
      }

      if (!fs.existsSync(swPath)) {
        return { success: false, message: 'Service worker not found' };
      }

      try {
        const manifest = JSON.parse(fs.readFileSync(manifestPath, 'utf8'));
        
        const requiredFields = ['name', 'short_name', 'start_url', 'display', 'icons'];
        const missingFields = requiredFields.filter(field => !manifest[field]);

        if (missingFields.length > 0) {
          return { 
            success: false, 
            message: `Manifest missing fields: ${missingFields.join(', ')}` 
          };
        }

        // Check for required icon sizes
        const hasRequiredIcons = manifest.icons && 
          manifest.icons.some(icon => icon.sizes === '192x192') &&
          manifest.icons.some(icon => icon.sizes === '512x512');

        if (!hasRequiredIcons) {
          return { success: false, message: 'Missing required PWA icon sizes (192x192, 512x512)' };
        }

        return { success: true, message: 'PWA configuration is complete' };
      } catch (error) {
        return { success: false, message: 'Invalid manifest.json format' };
      }
    }, true);
  }

  // Check database configuration
  checkDatabase() {
    return this.check('Database Configuration', () => {
      const schemaPath = path.join(this.projectRoot, 'database/schema.sql');
      const rlsPath = path.join(this.projectRoot, 'database/rls_policies.sql');
      const seedPath = path.join(this.projectRoot, 'database/seed.sql');
      
      if (!fs.existsSync(schemaPath)) {
        return { success: false, message: 'Database schema not found' };
      }

      if (!fs.existsSync(rlsPath)) {
        return { success: false, message: 'RLS policies not found' };
      }

      const schemaContent = fs.readFileSync(schemaPath, 'utf8');
      const rlsContent = fs.readFileSync(rlsPath, 'utf8');

      // Check for required tables
      const requiredTables = ['users', 'incidents', 'messages', 'expenses', 'contacts', 'audit_logs'];
      const missingTables = requiredTables.filter(table => 
        !schemaContent.includes(`CREATE TABLE ${table}`) &&
        !schemaContent.includes(`CREATE TABLE IF NOT EXISTS ${table}`)
      );

      if (missingTables.length > 0) {
        return { 
          success: false, 
          message: `Missing database tables: ${missingTables.join(', ')}` 
        };
      }

      // Check for RLS policies
      const hasRLSPolicies = rlsContent.includes('CREATE POLICY') && 
        rlsContent.includes('family_id');

      if (!hasRLSPolicies) {
        return { success: false, message: 'RLS policies not properly configured' };
      }

      const hasSeedData = fs.existsSync(seedPath);
      
      return { 
        success: true, 
        message: `Database configuration complete${hasSeedData ? ' with seed data' : ''}` 
      };
    }, true);
  }

  // Check security configuration
  checkSecurity() {
    return this.check('Security Configuration', () => {
      const securityUtilsPath = path.join(this.projectRoot, 'src/lib/security-utils.ts');
      const auditLoggerPath = path.join(this.projectRoot, 'src/lib/audit-logger.ts');
      
      if (!fs.existsSync(securityUtilsPath)) {
        return { success: false, message: 'Security utilities not found' };
      }

      if (!fs.existsSync(auditLoggerPath)) {
        return { success: false, message: 'Audit logger not found' };
      }

      const securityContent = fs.readFileSync(securityUtilsPath, 'utf8');
      
      // Check for essential security functions
      const hasEncryption = securityContent.includes('encrypt') && securityContent.includes('decrypt');
      const hasValidation = securityContent.includes('sanitizeInput');
      const hasPasswordValidation = securityContent.includes('validatePasswordStrength');

      if (!hasEncryption || !hasValidation || !hasPasswordValidation) {
        return { 
          success: false, 
          message: 'Security utilities incomplete (missing encryption, validation, or password checks)' 
        };
      }

      return { success: true, message: 'Security configuration is complete' };
    });
  }

  // Check build process
  checkBuild() {
    return this.check('Build Process', () => {
      try {
        this.log('Running production build...', 'info');
        
        // Clean previous build
        const buildDir = path.join(this.projectRoot, '.next');
        if (fs.existsSync(buildDir)) {
          execSync('rm -rf .next', { cwd: this.projectRoot });
        }

        // Run build
        execSync('npm run build', { 
          cwd: this.projectRoot, 
          stdio: 'pipe',
          timeout: 180000 // 3 minutes
        });

        // Check build output
        if (!fs.existsSync(buildDir)) {
          return { success: false, message: 'Build completed but output directory not found' };
        }

        // Check for static files
        const staticDir = path.join(buildDir, 'static');
        const hasStaticFiles = fs.existsSync(staticDir);

        return { 
          success: true, 
          message: `Build successful${hasStaticFiles ? ' with static assets' : ''}` 
        };
      } catch (error) {
        const errorMessage = error.message.split('\n')[0];
        return { success: false, message: `Build failed: ${errorMessage}` };
      }
    }, true);
  }

  // Check deployment files
  checkDeploymentFiles() {
    return this.check('Deployment Files', () => {
      const deploymentFiles = [
        'README.md',
        'supabase-setup.md',
        '.env.example'
      ];

      const missingFiles = deploymentFiles.filter(file => 
        !fs.existsSync(path.join(this.projectRoot, file))
      );

      if (missingFiles.length > 0) {
        return { 
          success: false, 
          message: `Missing deployment files: ${missingFiles.join(', ')}` 
        };
      }

      // Check README content
      const readmePath = path.join(this.projectRoot, 'README.md');
      const readmeContent = fs.readFileSync(readmePath, 'utf8');
      
      const hasInstallInstructions = readmeContent.includes('install') || readmeContent.includes('npm');
      const hasDeploymentInstructions = readmeContent.includes('deploy') || readmeContent.includes('build');

      let message = 'Deployment files present';
      if (!hasInstallInstructions) {
        message += ' (README missing install instructions)';
      }
      if (!hasDeploymentInstructions) {
        message += ' (README missing deployment instructions)';
      }

      return { success: true, message };
    });
  }

  // Check for production secrets
  checkProductionSecrets() {
    return this.check('Production Secrets', () => {
      const envLocal = path.join(this.projectRoot, '.env.local');
      const gitignore = path.join(this.projectRoot, '.gitignore');
      
      // Check if .env.local is properly ignored
      if (fs.existsSync(gitignore)) {
        const gitignoreContent = fs.readFileSync(gitignore, 'utf8');
        const ignoresEnvFiles = gitignoreContent.includes('.env.local') || 
          gitignoreContent.includes('.env*');

        if (!ignoresEnvFiles) {
          return { 
            success: false, 
            message: 'Environment files not properly ignored in .gitignore' 
          };
        }
      }

      // Check for hardcoded secrets in source code
      const srcDir = path.join(this.projectRoot, 'src');
      const hasHardcodedSecrets = this.searchForSecrets(srcDir);

      if (hasHardcodedSecrets) {
        return { 
          success: false, 
          message: 'Potential hardcoded secrets found in source code' 
        };
      }

      return { success: true, message: 'No hardcoded secrets detected' };
    }, true);
  }

  // Search for potential secrets in code
  searchForSecrets(dir) {
    const secretPatterns = [
      /sk_live_[a-zA-Z0-9]+/,
      /pk_live_[a-zA-Z0-9]+/,
      /AIza[0-9A-Za-z\\-_]{35}/,
      /[0-9]+-[0-9A-Za-z_]{32}\.apps\.googleusercontent\.com/,
      /sk_test_[a-zA-Z0-9]+/,
      /pk_test_[a-zA-Z0-9]+/
    ];

    try {
      const files = fs.readdirSync(dir, { recursive: true });
      
      for (const file of files) {
        if (file.endsWith('.tsx') || file.endsWith('.ts') || file.endsWith('.jsx') || file.endsWith('.js')) {
          const filePath = path.join(dir, file);
          const content = fs.readFileSync(filePath, 'utf8');
          
          if (secretPatterns.some(pattern => pattern.test(content))) {
            return true;
          }
        }
      }
    } catch (error) {
      // Directory might not exist
    }
    
    return false;
  }

  // Generate deployment report
  generateReport() {
    const totalChecks = this.checks.length;
    const passed = this.checks.filter(c => c.status === 'pass').length;
    const warnings = this.checks.filter(c => c.status === 'warning').length;
    const errors = this.checks.filter(c => c.status === 'error').length;

    this.log('=====================================', 'info');
    this.log('Deployment Readiness Report', 'info');
    this.log(`Total Checks: ${totalChecks}`, 'info');
    this.log(`Passed: ${passed}`, 'success');
    this.log(`Warnings: ${warnings}`, 'warning');
    this.log(`Errors: ${errors}`, 'error');

    const isReady = errors === 0;
    this.log(`Deployment Ready: ${isReady ? 'YES' : 'NO'}`, isReady ? 'success' : 'error');

    if (errors > 0) {
      this.log('\nCritical Issues:', 'error');
      this.errors.forEach(error => {
        this.log(`  - ${error.name}: ${error.message}`, 'error');
      });
    }

    if (warnings > 0) {
      this.log('\nWarnings:', 'warning');
      this.warnings.forEach(warning => {
        this.log(`  - ${warning.name}: ${warning.message}`, 'warning');
      });
    }

    // Save report
    const report = {
      timestamp: new Date().toISOString(),
      ready: isReady,
      summary: { total: totalChecks, passed, warnings, errors },
      checks: this.checks,
      errors: this.errors,
      warnings: this.warnings
    };

    const reportPath = path.join(this.projectRoot, 'deployment-report.json');
    fs.writeFileSync(reportPath, JSON.stringify(report, null, 2));
    this.log(`\nDetailed report saved to: ${reportPath}`, 'info');

    return isReady;
  }

  // Run all deployment checks
  async runChecks() {
    this.log('Starting Deployment Readiness Check', 'info');
    this.log('===================================', 'info');

    // Environment and configuration
    this.checkEnvironment();
    this.checkBuildConfig();
    this.checkNextConfig();
    this.checkTypeScript();

    // PWA and features
    this.checkPWAConfig();
    this.checkDatabase();
    this.checkSecurity();

    // Deployment readiness
    this.checkDeploymentFiles();
    this.checkProductionSecrets();

    // Build test (last as it takes time)
    this.checkBuild();

    return this.generateReport();
  }
}

// Run checks if called directly
if (require.main === module) {
  const checker = new DeploymentChecker();
  checker.runChecks().then(ready => {
    process.exit(ready ? 0 : 1);
  }).catch(error => {
    console.error('Deployment check failed:', error);
    process.exit(1);
  });
}

module.exports = DeploymentChecker;

