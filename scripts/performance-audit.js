#!/usr/bin/env node

/**
 * Performance Audit Script for Divorce Log PWA
 * Analyzes bundle size, dependencies, and optimization opportunities
 */

const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

class PerformanceAuditor {
  constructor() {
    this.projectRoot = path.resolve(__dirname, '..');
    this.results = {
      bundleSize: {},
      dependencies: {},
      recommendations: [],
      score: 0
    };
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

  // Analyze package.json dependencies
  analyzeDependencies() {
    this.log('Analyzing dependencies...', 'info');
    
    const packagePath = path.join(this.projectRoot, 'package.json');
    const packageJson = JSON.parse(fs.readFileSync(packagePath, 'utf8'));
    
    const deps = packageJson.dependencies || {};
    const devDeps = packageJson.devDependencies || {};
    
    this.results.dependencies = {
      production: Object.keys(deps).length,
      development: Object.keys(devDeps).length,
      total: Object.keys(deps).length + Object.keys(devDeps).length
    };

    // Check for heavy dependencies
    const heavyDeps = [
      'lodash', 'moment', 'axios', 'jquery', 'bootstrap'
    ];
    
    const foundHeavyDeps = heavyDeps.filter(dep => deps[dep]);
    if (foundHeavyDeps.length > 0) {
      this.results.recommendations.push({
        type: 'dependencies',
        severity: 'medium',
        message: `Consider lighter alternatives for: ${foundHeavyDeps.join(', ')}`
      });
    }

    // Check for duplicate functionality
    const duplicateFunctionality = [];
    if (deps['date-fns'] && deps['moment']) {
      duplicateFunctionality.push('date libraries (date-fns + moment)');
    }
    if (deps['axios'] && deps['fetch']) {
      duplicateFunctionality.push('HTTP clients (axios + fetch)');
    }

    if (duplicateFunctionality.length > 0) {
      this.results.recommendations.push({
        type: 'dependencies',
        severity: 'low',
        message: `Potential duplicate functionality: ${duplicateFunctionality.join(', ')}`
      });
    }

    this.log(`✓ Dependencies analyzed: ${this.results.dependencies.total} total`, 'success');
  }

  // Analyze bundle size (if build exists)
  analyzeBundleSize() {
    this.log('Analyzing bundle size...', 'info');
    
    const buildDir = path.join(this.projectRoot, '.next');
    if (!fs.existsSync(buildDir)) {
      this.log('Build directory not found, skipping bundle analysis', 'warning');
      return;
    }

    try {
      // Get build info
      const buildManifest = path.join(buildDir, 'BUILD_ID');
      if (fs.existsSync(buildManifest)) {
        const buildId = fs.readFileSync(buildManifest, 'utf8').trim();
        this.results.bundleSize.buildId = buildId;
      }

      // Analyze static files
      const staticDir = path.join(buildDir, 'static');
      if (fs.existsSync(staticDir)) {
        const jsDir = path.join(staticDir, 'chunks');
        const cssDir = path.join(staticDir, 'css');

        let totalJsSize = 0;
        let totalCssSize = 0;

        if (fs.existsSync(jsDir)) {
          const jsFiles = fs.readdirSync(jsDir, { recursive: true });
          jsFiles.forEach(file => {
            if (file.endsWith('.js')) {
              const filePath = path.join(jsDir, file);
              const stats = fs.statSync(filePath);
              totalJsSize += stats.size;
            }
          });
        }

        if (fs.existsSync(cssDir)) {
          const cssFiles = fs.readdirSync(cssDir);
          cssFiles.forEach(file => {
            if (file.endsWith('.css')) {
              const filePath = path.join(cssDir, file);
              const stats = fs.statSync(filePath);
              totalCssSize += stats.size;
            }
          });
        }

        this.results.bundleSize = {
          ...this.results.bundleSize,
          javascript: this.formatBytes(totalJsSize),
          css: this.formatBytes(totalCssSize),
          total: this.formatBytes(totalJsSize + totalCssSize)
        };

        // Bundle size recommendations
        if (totalJsSize > 1024 * 1024) { // > 1MB
          this.results.recommendations.push({
            type: 'bundle',
            severity: 'high',
            message: `JavaScript bundle is large (${this.formatBytes(totalJsSize)}). Consider code splitting.`
          });
        }

        if (totalCssSize > 512 * 1024) { // > 512KB
          this.results.recommendations.push({
            type: 'bundle',
            severity: 'medium',
            message: `CSS bundle is large (${this.formatBytes(totalCssSize)}). Consider CSS optimization.`
          });
        }

        this.log(`✓ Bundle analyzed: JS ${this.formatBytes(totalJsSize)}, CSS ${this.formatBytes(totalCssSize)}`, 'success');
      }
    } catch (error) {
      this.log(`Bundle analysis failed: ${error.message}`, 'warning');
    }
  }

  // Check Next.js configuration for performance
  analyzeNextConfig() {
    this.log('Analyzing Next.js configuration...', 'info');
    
    const nextConfigPath = path.join(this.projectRoot, 'next.config.js');
    if (!fs.existsSync(nextConfigPath)) {
      this.results.recommendations.push({
        type: 'config',
        severity: 'medium',
        message: 'next.config.js not found. Consider adding performance optimizations.'
      });
      return;
    }

    const configContent = fs.readFileSync(nextConfigPath, 'utf8');
    
    // Check for image optimization
    if (configContent.includes('unoptimized: true')) {
      this.results.recommendations.push({
        type: 'config',
        severity: 'high',
        message: 'Image optimization is disabled. Enable for better performance.'
      });
    }

    // Check for compression
    if (!configContent.includes('compress')) {
      this.results.recommendations.push({
        type: 'config',
        severity: 'medium',
        message: 'Consider enabling compression in Next.js config.'
      });
    }

    // Check for experimental features
    if (configContent.includes('experimental')) {
      this.log('✓ Experimental features detected', 'info');
    }

    this.log('✓ Next.js configuration analyzed', 'success');
  }

  // Analyze CSS and styling
  analyzeStyles() {
    this.log('Analyzing styles and CSS...', 'info');
    
    const globalCssPath = path.join(this.projectRoot, 'src/app/globals.css');
    if (fs.existsSync(globalCssPath)) {
      const cssContent = fs.readFileSync(globalCssPath, 'utf8');
      const cssSize = Buffer.byteLength(cssContent, 'utf8');
      
      this.results.bundleSize.globalCss = this.formatBytes(cssSize);

      // Check for unused CSS (basic heuristic)
      const unusedSelectors = [];
      const complexSelectors = cssContent.match(/[^{]+\{[^}]*\}/g) || [];
      
      if (complexSelectors.length > 100) {
        this.results.recommendations.push({
          type: 'styles',
          severity: 'low',
          message: `Large CSS file detected (${complexSelectors.length} selectors). Consider CSS purging.`
        });
      }

      // Check for modern CSS features
      const hasModernFeatures = [
        'grid', 'flexbox', 'custom-properties', 'clamp'
      ].some(feature => cssContent.includes(feature));

      if (hasModernFeatures) {
        this.log('✓ Modern CSS features detected', 'success');
      }
    }

    // Check for Tailwind CSS optimization
    const tailwindConfigPath = path.join(this.projectRoot, 'tailwind.config.ts');
    if (fs.existsSync(tailwindConfigPath)) {
      const tailwindConfig = fs.readFileSync(tailwindConfigPath, 'utf8');
      
      if (!tailwindConfig.includes('purge') && !tailwindConfig.includes('content')) {
        this.results.recommendations.push({
          type: 'styles',
          severity: 'high',
          message: 'Tailwind CSS purging not configured. This will result in large CSS bundles.'
        });
      } else {
        this.log('✓ Tailwind CSS purging configured', 'success');
      }
    }

    this.log('✓ Styles analyzed', 'success');
  }

  // Check for performance best practices
  checkBestPractices() {
    this.log('Checking performance best practices...', 'info');
    
    // Check for service worker
    const swPath = path.join(this.projectRoot, 'public/sw.js');
    if (fs.existsSync(swPath)) {
      const swContent = fs.readFileSync(swPath, 'utf8');
      
      if (swContent.includes('precache') || swContent.includes('cache')) {
        this.log('✓ Service worker with caching detected', 'success');
      } else {
        this.results.recommendations.push({
          type: 'caching',
          severity: 'medium',
          message: 'Service worker exists but caching strategy could be improved.'
        });
      }
    } else {
      this.results.recommendations.push({
        type: 'caching',
        severity: 'high',
        message: 'No service worker found. Add for offline functionality and caching.'
      });
    }

    // Check for lazy loading
    const srcDir = path.join(this.projectRoot, 'src');
    if (fs.existsSync(srcDir)) {
      const hasLazyLoading = this.searchInDirectory(srcDir, ['lazy', 'dynamic', 'Suspense']);
      
      if (hasLazyLoading) {
        this.log('✓ Lazy loading patterns detected', 'success');
      } else {
        this.results.recommendations.push({
          type: 'loading',
          severity: 'medium',
          message: 'Consider implementing lazy loading for better initial load performance.'
        });
      }
    }

    // Check for image optimization
    const hasImageOptimization = this.searchInDirectory(srcDir, ['next/image', 'Image']);
    if (hasImageOptimization) {
      this.log('✓ Next.js Image component usage detected', 'success');
    } else {
      this.results.recommendations.push({
        type: 'images',
        severity: 'medium',
        message: 'Consider using Next.js Image component for automatic image optimization.'
      });
    }

    this.log('✓ Best practices checked', 'success');
  }

  // Search for patterns in directory
  searchInDirectory(dir, patterns) {
    try {
      const files = fs.readdirSync(dir, { recursive: true });
      
      for (const file of files) {
        if (file.endsWith('.tsx') || file.endsWith('.ts') || file.endsWith('.jsx') || file.endsWith('.js')) {
          const filePath = path.join(dir, file);
          const content = fs.readFileSync(filePath, 'utf8');
          
          if (patterns.some(pattern => content.includes(pattern))) {
            return true;
          }
        }
      }
    } catch (error) {
      // Directory might not exist or be accessible
    }
    
    return false;
  }

  // Calculate performance score
  calculateScore() {
    let score = 100;
    
    this.results.recommendations.forEach(rec => {
      switch (rec.severity) {
        case 'high':
          score -= 15;
          break;
        case 'medium':
          score -= 10;
          break;
        case 'low':
          score -= 5;
          break;
      }
    });

    this.results.score = Math.max(0, score);
    return this.results.score;
  }

  // Format bytes to human readable
  formatBytes(bytes) {
    if (bytes === 0) return '0 B';
    const k = 1024;
    const sizes = ['B', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  }

  // Generate performance report
  generateReport() {
    const score = this.calculateScore();
    
    this.log('=====================================', 'info');
    this.log('Performance Audit Complete', 'info');
    this.log(`Overall Score: ${score}/100`, score >= 80 ? 'success' : score >= 60 ? 'warning' : 'error');
    
    if (this.results.bundleSize.total) {
      this.log(`Bundle Size: ${this.results.bundleSize.total}`, 'info');
    }
    
    this.log(`Dependencies: ${this.results.dependencies.total}`, 'info');
    this.log(`Recommendations: ${this.results.recommendations.length}`, 'info');

    if (this.results.recommendations.length > 0) {
      this.log('\nRecommendations:', 'info');
      
      const highPriority = this.results.recommendations.filter(r => r.severity === 'high');
      const mediumPriority = this.results.recommendations.filter(r => r.severity === 'medium');
      const lowPriority = this.results.recommendations.filter(r => r.severity === 'low');

      if (highPriority.length > 0) {
        this.log('\nHigh Priority:', 'error');
        highPriority.forEach(rec => this.log(`  - ${rec.message}`, 'error'));
      }

      if (mediumPriority.length > 0) {
        this.log('\nMedium Priority:', 'warning');
        mediumPriority.forEach(rec => this.log(`  - ${rec.message}`, 'warning'));
      }

      if (lowPriority.length > 0) {
        this.log('\nLow Priority:', 'info');
        lowPriority.forEach(rec => this.log(`  - ${rec.message}`, 'info'));
      }
    }

    // Save detailed report
    const reportPath = path.join(this.projectRoot, 'performance-report.json');
    fs.writeFileSync(reportPath, JSON.stringify(this.results, null, 2));
    this.log(`\nDetailed report saved to: ${reportPath}`, 'info');

    return score;
  }

  // Run complete audit
  async runAudit() {
    this.log('Starting Performance Audit for Divorce Log PWA', 'info');
    this.log('===============================================', 'info');

    this.analyzeDependencies();
    this.analyzeBundleSize();
    this.analyzeNextConfig();
    this.analyzeStyles();
    this.checkBestPractices();

    return this.generateReport();
  }
}

// Run audit if called directly
if (require.main === module) {
  const auditor = new PerformanceAuditor();
  auditor.runAudit().then(score => {
    process.exit(score >= 70 ? 0 : 1);
  }).catch(error => {
    console.error('Performance audit failed:', error);
    process.exit(1);
  });
}

module.exports = PerformanceAuditor;

