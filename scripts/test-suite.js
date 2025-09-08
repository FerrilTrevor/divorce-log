#!/usr/bin/env node

/**
 * Comprehensive Test Suite for Divorce Log PWA
 * Tests functionality, performance, security, and deployment readiness
 */

const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

class TestSuite {
  constructor() {
    this.results = {
      passed: 0,
      failed: 0,
      warnings: 0,
      tests: []
    };
    this.projectRoot = path.resolve(__dirname, '..');
  }

  log(message, type = 'info') {
    const timestamp = new Date().toISOString();
    const colors = {
      info: '\x1b[36m',
      success: '\x1b[32m',
      warning: '\x1b[33m',
      error: '\x1b[31m',
      reset: '\x1b[0m'
    };
    
    console.log(`${colors[type]}[${timestamp}] ${message}${colors.reset}`);
  }

  test(name, testFn, critical = false) {
    try {
      this.log(`Running test: ${name}`, 'info');
      const result = testFn();
      
      if (result.success) {
        this.results.passed++;
        this.log(`✓ ${name}`, 'success');
      } else {
        if (critical) {
          this.results.failed++;
          this.log(`✗ ${name}: ${result.message}`, 'error');
        } else {
          this.results.warnings++;
          this.log(`⚠ ${name}: ${result.message}`, 'warning');
        }
      }
      
      this.results.tests.push({
        name,
        success: result.success,
        message: result.message,
        critical
      });
      
    } catch (error) {
      this.results.failed++;
      this.log(`✗ ${name}: ${error.message}`, 'error');
      this.results.tests.push({
        name,
        success: false,
        message: error.message,
        critical
      });
    }
  }

  // File Structure Tests
  testFileStructure() {
    return this.test('File Structure', () => {
      const requiredFiles = [
        'package.json',
        'next.config.js',
        'tailwind.config.ts',
        'tsconfig.json',
        'src/app/layout.tsx',
        'src/app/page.tsx',
        'src/lib/supabase.ts',
        'src/types/database.ts',
        'database/schema.sql',
        'database/rls_policies.sql',
        'public/manifest.json',
        'public/sw.js'
      ];

      const missingFiles = requiredFiles.filter(file => 
        !fs.existsSync(path.join(this.projectRoot, file))
      );

      return {
        success: missingFiles.length === 0,
        message: missingFiles.length > 0 
          ? `Missing files: ${missingFiles.join(', ')}`
          : 'All required files present'
      };
    }, true);
  }

  // Package.json Validation
  testPackageJson() {
    return this.test('Package.json Validation', () => {
      const packagePath = path.join(this.projectRoot, 'package.json');
      
      if (!fs.existsSync(packagePath)) {
        return { success: false, message: 'package.json not found' };
      }

      const packageJson = JSON.parse(fs.readFileSync(packagePath, 'utf8'));
      const requiredScripts = ['dev', 'build', 'start', 'lint'];
      const missingScripts = requiredScripts.filter(script => 
        !packageJson.scripts || !packageJson.scripts[script]
      );

      const requiredDeps = ['next', 'react', 'react-dom', '@supabase/supabase-js'];
      const missingDeps = requiredDeps.filter(dep => 
        !packageJson.dependencies || !packageJson.dependencies[dep]
      );

      const issues = [...missingScripts.map(s => `script: ${s}`), ...missingDeps.map(d => `dependency: ${d}`)];

      return {
        success: issues.length === 0,
        message: issues.length > 0 
          ? `Missing: ${issues.join(', ')}`
          : 'Package.json is valid'
      };
    }, true);
  }

  // TypeScript Configuration
  testTypeScriptConfig() {
    return this.test('TypeScript Configuration', () => {
      const tsconfigPath = path.join(this.projectRoot, 'tsconfig.json');
      
      if (!fs.existsSync(tsconfigPath)) {
        return { success: false, message: 'tsconfig.json not found' };
      }

      try {
        const tsconfig = JSON.parse(fs.readFileSync(tsconfigPath, 'utf8'));
        const hasRequiredOptions = tsconfig.compilerOptions && 
          tsconfig.compilerOptions.strict !== false;

        return {
          success: hasRequiredOptions,
          message: hasRequiredOptions 
            ? 'TypeScript configuration is valid'
            : 'TypeScript strict mode should be enabled'
        };
      } catch (error) {
        return { success: false, message: 'Invalid tsconfig.json format' };
      }
    });
  }

  // PWA Manifest Validation
  testPWAManifest() {
    return this.test('PWA Manifest', () => {
      const manifestPath = path.join(this.projectRoot, 'public/manifest.json');
      
      if (!fs.existsSync(manifestPath)) {
        return { success: false, message: 'manifest.json not found' };
      }

      try {
        const manifest = JSON.parse(fs.readFileSync(manifestPath, 'utf8'));
        const requiredFields = ['name', 'short_name', 'start_url', 'display', 'icons'];
        const missingFields = requiredFields.filter(field => !manifest[field]);

        const hasValidIcons = manifest.icons && manifest.icons.length > 0 &&
          manifest.icons.some(icon => icon.sizes === '192x192') &&
          manifest.icons.some(icon => icon.sizes === '512x512');

        return {
          success: missingFields.length === 0 && hasValidIcons,
          message: missingFields.length > 0 
            ? `Missing fields: ${missingFields.join(', ')}`
            : !hasValidIcons 
              ? 'Missing required icon sizes (192x192, 512x512)'
              : 'PWA manifest is valid'
        };
      } catch (error) {
        return { success: false, message: 'Invalid manifest.json format' };
      }
    }, true);
  }

  // Service Worker Validation
  testServiceWorker() {
    return this.test('Service Worker', () => {
      const swPath = path.join(this.projectRoot, 'public/sw.js');
      
      if (!fs.existsSync(swPath)) {
        return { success: false, message: 'Service worker not found' };
      }

      const swContent = fs.readFileSync(swPath, 'utf8');
      const hasRequiredEvents = ['install', 'activate', 'fetch'].every(event =>
        swContent.includes(`addEventListener('${event}'`)
      );

      const hasCaching = swContent.includes('caches.open') && 
        swContent.includes('cache.addAll');

      return {
        success: hasRequiredEvents && hasCaching,
        message: !hasRequiredEvents 
          ? 'Missing required event listeners'
          : !hasCaching 
            ? 'Missing caching implementation'
            : 'Service worker is valid'
      };
    });
  }

  // Database Schema Validation
  testDatabaseSchema() {
    return this.test('Database Schema', () => {
      const schemaPath = path.join(this.projectRoot, 'database/schema.sql');
      
      if (!fs.existsSync(schemaPath)) {
        return { success: false, message: 'schema.sql not found' };
      }

      const schemaContent = fs.readFileSync(schemaPath, 'utf8');
      const requiredTables = [
        'users', 'theme', 'evidence', 'incidents', 'messages', 
        'expenses', 'contacts', 'audit_logs'
      ];
      
      const missingTables = requiredTables.filter(table =>
        !schemaContent.includes(`CREATE TABLE ${table}`) &&
        !schemaContent.includes(`CREATE TABLE IF NOT EXISTS ${table}`)
      );

      const hasRLS = schemaContent.includes('ROW LEVEL SECURITY') ||
        schemaContent.includes('ENABLE ROW LEVEL SECURITY');

      return {
        success: missingTables.length === 0 && hasRLS,
        message: missingTables.length > 0 
          ? `Missing tables: ${missingTables.join(', ')}`
          : !hasRLS 
            ? 'Missing Row Level Security configuration'
            : 'Database schema is valid'
      };
    }, true);
  }

  // RLS Policies Validation
  testRLSPolicies() {
    return this.test('RLS Policies', () => {
      const rlsPath = path.join(this.projectRoot, 'database/rls_policies.sql');
      
      if (!fs.existsSync(rlsPath)) {
        return { success: false, message: 'rls_policies.sql not found' };
      }

      const rlsContent = fs.readFileSync(rlsPath, 'utf8');
      const hasPolicies = rlsContent.includes('CREATE POLICY') &&
        rlsContent.includes('family_id');

      const hasAllOperations = ['SELECT', 'INSERT', 'UPDATE', 'DELETE'].every(op =>
        rlsContent.includes(op)
      );

      return {
        success: hasPolicies && hasAllOperations,
        message: !hasPolicies 
          ? 'Missing RLS policies'
          : !hasAllOperations 
            ? 'Missing policies for all CRUD operations'
            : 'RLS policies are valid'
      };
    }, true);
  }

  // Security Configuration
  testSecurityConfig() {
    return this.test('Security Configuration', () => {
      const securityUtilsPath = path.join(this.projectRoot, 'src/lib/security-utils.ts');
      const auditLoggerPath = path.join(this.projectRoot, 'src/lib/audit-logger.ts');
      
      const hasSecurityUtils = fs.existsSync(securityUtilsPath);
      const hasAuditLogger = fs.existsSync(auditLoggerPath);

      if (!hasSecurityUtils || !hasAuditLogger) {
        return {
          success: false,
          message: `Missing: ${!hasSecurityUtils ? 'security-utils.ts' : ''} ${!hasAuditLogger ? 'audit-logger.ts' : ''}`.trim()
        };
      }

      const securityContent = fs.readFileSync(securityUtilsPath, 'utf8');
      const hasEncryption = securityContent.includes('encrypt') && securityContent.includes('decrypt');
      const hasValidation = securityContent.includes('sanitizeInput') && securityContent.includes('validatePasswordStrength');

      return {
        success: hasEncryption && hasValidation,
        message: !hasEncryption 
          ? 'Missing encryption functions'
          : !hasValidation 
            ? 'Missing input validation functions'
            : 'Security configuration is valid'
      };
    });
  }

  // Environment Configuration
  testEnvironmentConfig() {
    return this.test('Environment Configuration', () => {
      const envExamplePath = path.join(this.projectRoot, '.env.example');
      
      if (!fs.existsSync(envExamplePath)) {
        return { success: false, message: '.env.example not found' };
      }

      const envContent = fs.readFileSync(envExamplePath, 'utf8');
      const requiredVars = [
        'NEXT_PUBLIC_SUPABASE_URL',
        'NEXT_PUBLIC_SUPABASE_ANON_KEY',
        'SUPABASE_SERVICE_ROLE_KEY'
      ];

      const missingVars = requiredVars.filter(varName =>
        !envContent.includes(varName)
      );

      return {
        success: missingVars.length === 0,
        message: missingVars.length > 0 
          ? `Missing environment variables: ${missingVars.join(', ')}`
          : 'Environment configuration is valid'
      };
    });
  }

  // Build Test
  testBuild() {
    return this.test('Build Process', () => {
      try {
        this.log('Running build process...', 'info');
        execSync('npm run build', { 
          cwd: this.projectRoot, 
          stdio: 'pipe',
          timeout: 120000 // 2 minutes timeout
        });
        
        const buildDir = path.join(this.projectRoot, '.next');
        const hasBuildOutput = fs.existsSync(buildDir);

        return {
          success: hasBuildOutput,
          message: hasBuildOutput 
            ? 'Build completed successfully'
            : 'Build output directory not found'
        };
      } catch (error) {
        return {
          success: false,
          message: `Build failed: ${error.message.split('\n')[0]}`
        };
      }
    }, true);
  }

  // Performance Tests
  testPerformance() {
    return this.test('Performance Configuration', () => {
      const nextConfigPath = path.join(this.projectRoot, 'next.config.js');
      
      if (!fs.existsSync(nextConfigPath)) {
        return { success: false, message: 'next.config.js not found' };
      }

      const configContent = fs.readFileSync(nextConfigPath, 'utf8');
      const hasOptimizations = configContent.includes('compress') ||
        configContent.includes('optimization') ||
        configContent.includes('experimental');

      // Check for image optimization
      const hasImageOptimization = !configContent.includes('unoptimized: true');

      return {
        success: hasImageOptimization,
        message: !hasImageOptimization 
          ? 'Image optimization is disabled'
          : hasOptimizations 
            ? 'Performance optimizations are configured'
            : 'Basic performance configuration is valid'
      };
    });
  }

  // Accessibility Tests
  testAccessibility() {
    return this.test('Accessibility Configuration', () => {
      const globalCssPath = path.join(this.projectRoot, 'src/app/globals.css');
      
      if (!fs.existsSync(globalCssPath)) {
        return { success: false, message: 'globals.css not found' };
      }

      const cssContent = fs.readFileSync(globalCssPath, 'utf8');
      const hasA11yStyles = cssContent.includes('prefers-reduced-motion') ||
        cssContent.includes('prefers-contrast') ||
        cssContent.includes('focus:');

      const hasMinTouchTargets = cssContent.includes('44px') ||
        cssContent.includes('tap-target');

      return {
        success: hasA11yStyles && hasMinTouchTargets,
        message: !hasA11yStyles 
          ? 'Missing accessibility CSS features'
          : !hasMinTouchTargets 
            ? 'Missing minimum touch target sizes'
            : 'Accessibility configuration is valid'
      };
    });
  }

  // Documentation Tests
  testDocumentation() {
    return this.test('Documentation', () => {
      const readmePath = path.join(this.projectRoot, 'README.md');
      const setupGuidePath = path.join(this.projectRoot, 'supabase-setup.md');
      
      const hasReadme = fs.existsSync(readmePath);
      const hasSetupGuide = fs.existsSync(setupGuidePath);

      if (!hasReadme && !hasSetupGuide) {
        return { success: false, message: 'Missing README.md and setup documentation' };
      }

      let score = 0;
      if (hasReadme) score++;
      if (hasSetupGuide) score++;

      return {
        success: score >= 1,
        message: score === 2 
          ? 'Complete documentation available'
          : score === 1 
            ? 'Basic documentation available'
            : 'Missing documentation'
      };
    });
  }

  // Run all tests
  async runAllTests() {
    this.log('Starting Divorce Log PWA Test Suite', 'info');
    this.log('=====================================', 'info');

    // File structure and configuration tests
    this.testFileStructure();
    this.testPackageJson();
    this.testTypeScriptConfig();
    this.testEnvironmentConfig();

    // PWA specific tests
    this.testPWAManifest();
    this.testServiceWorker();

    // Database tests
    this.testDatabaseSchema();
    this.testRLSPolicies();

    // Security tests
    this.testSecurityConfig();

    // Performance and accessibility
    this.testPerformance();
    this.testAccessibility();

    // Documentation
    this.testDocumentation();

    // Build test (last as it takes time)
    this.testBuild();

    // Generate report
    this.generateReport();
  }

  generateReport() {
    this.log('=====================================', 'info');
    this.log('Test Suite Complete', 'info');
    this.log(`Passed: ${this.results.passed}`, 'success');
    this.log(`Warnings: ${this.results.warnings}`, 'warning');
    this.log(`Failed: ${this.results.failed}`, 'error');

    const criticalFailures = this.results.tests.filter(t => !t.success && t.critical);
    
    if (criticalFailures.length > 0) {
      this.log('Critical Issues:', 'error');
      criticalFailures.forEach(test => {
        this.log(`  - ${test.name}: ${test.message}`, 'error');
      });
    }

    const warnings = this.results.tests.filter(t => !t.success && !t.critical);
    if (warnings.length > 0) {
      this.log('Warnings:', 'warning');
      warnings.forEach(test => {
        this.log(`  - ${test.name}: ${test.message}`, 'warning');
      });
    }

    // Write detailed report to file
    const reportPath = path.join(this.projectRoot, 'test-report.json');
    fs.writeFileSync(reportPath, JSON.stringify(this.results, null, 2));
    this.log(`Detailed report saved to: ${reportPath}`, 'info');

    // Deployment readiness assessment
    const isDeploymentReady = criticalFailures.length === 0;
    this.log(`Deployment Ready: ${isDeploymentReady ? 'YES' : 'NO'}`, 
      isDeploymentReady ? 'success' : 'error');

    return isDeploymentReady;
  }
}

// Run tests if called directly
if (require.main === module) {
  const testSuite = new TestSuite();
  testSuite.runAllTests().then(ready => {
    process.exit(ready ? 0 : 1);
  }).catch(error => {
    console.error('Test suite failed:', error);
    process.exit(1);
  });
}

module.exports = TestSuite;

