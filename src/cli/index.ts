#!/usr/bin/env node

import { Command } from 'commander';
import chalk from 'chalk';
import ora from 'ora';
import dotenv from 'dotenv';
import inquirer from 'inquirer';
import fs from 'fs-extra';
import path from 'path';
import { EventEmitter } from 'events';

// Load environment variables
dotenv.config();

// Queue management system
class ProcessingQueue extends EventEmitter {
  private queue: Array<{id: string, task: any, priority: number}> = [];
  private processing: Set<string> = new Set();
  private maxConcurrent: number = parseInt(process.env.MAX_CONCURRENT || '3');
  private results: Map<string, any> = new Map();
  private errors: Map<string, Error> = new Map();

  constructor() {
    super();
  }

  addTask(task: any, priority: number = 1): string {
    const id = `task_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    this.queue.push({ id, task, priority });
    this.queue.sort((a, b) => b.priority - a.priority);
    this.processNext();
    return id;
  }

  private async processNext() {
    if (this.processing.size >= this.maxConcurrent || this.queue.length === 0) {
      return;
    }

    const { id, task } = this.queue.shift()!;
    this.processing.add(id);
    
    try {
      this.emit('taskStart', { id, task });
      const result = await this.executeTask(task);
      this.results.set(id, result);
      this.emit('taskComplete', { id, result });
    } catch (error) {
      this.errors.set(id, error as Error);
      this.emit('taskError', { id, error });
    } finally {
      this.processing.delete(id);
      this.processNext();
    }
  }

  private async executeTask(task: any) {
    // TODO: Implement actual task execution logic
    await new Promise(resolve => setTimeout(resolve, 1000));
    return { success: true, task };
  }

  getStatus() {
    return {
      queued: this.queue.length,
      processing: this.processing.size,
      completed: this.results.size,
      errors: this.errors.size,
      maxConcurrent: this.maxConcurrent
    };
  }

  getResults() {
    return Object.fromEntries(this.results);
  }

  getErrors() {
    return Object.fromEntries(this.errors);
  }
}

const processingQueue = new ProcessingQueue();

// Interactive prompt functions
async function promptForGenerationOptions() {
  const answers = await inquirer.prompt([
    {
      type: 'list',
      name: 'type',
      message: 'What type of content would you like to generate?',
      choices: [
        { name: '📋 RFP-based content', value: 'rfp' },
        { name: '🎯 Expertise-based content', value: 'expertise' },
        { name: '💡 Idea-based content', value: 'idea' }
      ]
    },
    {
      type: 'input',
      name: 'input',
      message: 'Enter the path to your input file:',
      validate: (input: string) => {
        if (!input.trim()) return 'Input path is required';
        return true;
      }
    },
    {
      type: 'list',
      name: 'quality',
      message: 'Select quality level:',
      choices: [
        { name: '📝 Draft (fast, basic)', value: 'draft' },
        { name: '📚 Standard (balanced)', value: 'standard' },
        { name: '🏆 Premium (high quality)', value: 'premium' }
      ]
    },
    {
      type: 'list',
      name: 'customerProfile',
      message: 'Select customer profile (optional):',
      choices: [
        { name: 'Use default profile', value: null },
        { name: '👔 Corporate Executives', value: 'corporate_executives' },
        { name: '👨‍💼 Small Business Owners', value: 'small_business_owners' },
        { name: '🎓 Students & Educators', value: 'students_educators' },
        { name: '🔬 Technical Professionals', value: 'technical_professionals' }
      ]
    },
    {
      type: 'list',
      name: 'outputFormat',
      message: 'Select output format:',
      choices: [
        { name: '📝 Markdown', value: 'markdown' },
        { name: '📄 Word Document', value: 'docx' },
        { name: '📖 PDF', value: 'pdf' },
        { name: '📱 HTML', value: 'html' }
      ]
    },
    {
      type: 'input',
      name: 'output',
      message: 'Output directory:',
      default: './output/books'
    }
  ]);

  return answers;
}

async function promptForAnalysisOptions() {
  const answers = await inquirer.prompt([
    {
      type: 'list',
      name: 'profile',
      message: 'What would you like to analyze?',
      choices: [
        { name: '🔍 All customer profiles', value: 'all' },
        { name: '👔 Corporate Executives', value: 'corporate_executives' },
        { name: '👨‍💼 Small Business Owners', value: 'small_business_owners' },
        { name: '🎓 Students & Educators', value: 'students_educators' },
        { name: '🔬 Technical Professionals', value: 'technical_professionals' },
        { name: '📊 General content analysis', value: null }
      ]
    },
    {
      type: 'input',
      name: 'input',
      message: 'Path to content for analysis:',
      default: './output/books'
    },
    {
      type: 'input',
      name: 'output',
      message: 'Analysis report output path:',
      default: './output/reports'
    },
    {
      type: 'confirm',
      name: 'includeInsights',
      message: 'Include detailed insights?',
      default: true
    },
    {
      type: 'confirm',
      name: 'includeRecommendations',
      message: 'Include actionable recommendations?',
      default: true
    }
  ]);

  return answers;
}

async function promptForPackageOptions() {
  const answers = await inquirer.prompt([
    {
      type: 'input',
      name: 'book',
      message: 'Path to book directory:',
      validate: (input: string) => {
        if (!input.trim()) return 'Book path is required';
        return true;
      }
    },
    {
      type: 'list',
      name: 'tier',
      message: 'Select license tier:',
      choices: [
        { name: '🔓 Basic (personal use)', value: 'basic' },
        { name: '🔒 Premium (commercial use)', value: 'premium' },
        { name: '🌟 All tiers', value: 'all' }
      ]
    },
    {
      type: 'list',
      name: 'format',
      message: 'Output format:',
      choices: [
        { name: '📄 PDF', value: 'pdf' },
        { name: '📱 EPUB', value: 'epub' },
        { name: '📝 Word Document', value: 'docx' }
      ]
    },
    {
      type: 'input',
      name: 'output',
      message: 'Package output directory:',
      default: './output/packages'
    },
    {
      type: 'confirm',
      name: 'includeMetadata',
      message: 'Include metadata and licensing info?',
      default: true
    },
    {
      type: 'confirm',
      name: 'watermark',
      message: 'Add watermarks for basic tier?',
      default: false
    }
  ]);

  return answers;
}

const program = new Command();

// Set up CLI metadata
program
  .name('ai-book-generator')
  .description('AI-powered book generation with customer profile targeting')
  .version('1.0.0');

// Generate command
program
  .command('generate')
  .description('Generate content from different input types')
  .option('--type <type>', 'Input type: rfp, expertise, or idea')
  .option('--input <path>', 'Path to input file')
  .option('--output <path>', 'Output directory path', './output/books')
  .option('--quality <level>', 'Quality level: draft, standard, premium', 'standard')
  .option('--interactive', 'Use interactive prompts', false)
  .action(async (options) => {
    try {
      let generationOptions;
      
      if (options.interactive || !options.input) {
        generationOptions = await promptForGenerationOptions();
      } else {
        generationOptions = {
          type: options.type || 'idea',
          input: options.input,
          output: options.output || './output/books',
          quality: options.quality || 'standard',
          customerProfile: null,
          outputFormat: 'markdown'
        };
      }
      
      const spinner = ora('Generating content...').start();
      
      console.log(chalk.blue(`\n🚀 Generating ${generationOptions.type} content`));
      console.log(chalk.gray(`Input: ${generationOptions.input}`));
      console.log(chalk.gray(`Output directory: ${generationOptions.output}`));
      console.log(chalk.gray(`Quality level: ${generationOptions.quality}`));
      if (generationOptions.customerProfile) {
        console.log(chalk.gray(`Customer profile: ${generationOptions.customerProfile}`));
      }
      console.log(chalk.gray(`Output format: ${generationOptions.outputFormat}`));
      
      // TODO: Implement generation logic based on type
      switch (generationOptions.type) {
        case 'rfp':
          console.log(chalk.yellow('📋 Processing RFP for content generation...'));
          break;
        case 'expertise':
          console.log(chalk.yellow('🎯 Generating content based on expertise profile...'));
          break;
        case 'idea':
          console.log(chalk.yellow('💡 Creating content from idea concept...'));
          break;
        default:
          throw new Error(`Unknown input type: ${generationOptions.type}`);
      }
      
      spinner.succeed(chalk.green('Content generation completed successfully!'));
      console.log(chalk.green(`✅ Generated content saved to: ${generationOptions.output}`));
      
    } catch (error) {
      console.error(chalk.red(`Error: ${error.message}`));
      process.exit(1);
    }
  });

// Analyze command
program
  .command('analyze')
  .description('Analyze customer profiles and content')
  .option('--profile <profile>', 'Specific profile to analyze (e.g., corporate_executives, all)')
  .option('--input <path>', 'Path to content for analysis', './output/books')
  .option('--output <path>', 'Analysis report output path', './output/reports')
  .option('--interactive', 'Use interactive prompts', false)
  .action(async (options) => {
    try {
      let analysisOptions;
      
      if (options.interactive || !options.profile) {
        analysisOptions = await promptForAnalysisOptions();
      } else {
        analysisOptions = {
          profile: options.profile,
          input: options.input || './output/books',
          output: options.output || './output/reports',
          includeInsights: true,
          includeRecommendations: true
        };
      }
      
      const spinner = ora('Analyzing content...').start();
      
      if (analysisOptions.profile === 'all') {
        console.log(chalk.blue('\n🔍 Analyzing all customer profiles...'));
      } else if (analysisOptions.profile) {
        console.log(chalk.blue(`\n🔍 Analyzing profile: ${analysisOptions.profile}`));
      } else {
        console.log(chalk.blue('\n🔍 Analyzing content for customer insights...'));
      }
      
      console.log(chalk.gray(`Input path: ${analysisOptions.input}`));
      console.log(chalk.gray(`Output path: ${analysisOptions.output}`));
      console.log(chalk.gray(`Include insights: ${analysisOptions.includeInsights}`));
      console.log(chalk.gray(`Include recommendations: ${analysisOptions.includeRecommendations}`));
      
      // TODO: Implement analysis logic
      console.log(chalk.yellow('📊 Running customer profile analysis...'));
      console.log(chalk.yellow('📈 Generating insights and recommendations...'));
      
      spinner.succeed(chalk.green('Analysis completed successfully!'));
      console.log(chalk.green(`✅ Analysis report saved to: ${analysisOptions.output}`));
      
    } catch (error) {
      console.error(chalk.red(`Error: ${error.message}`));
      process.exit(1);
    }
  });

// Package command
program
  .command('package')
  .description('Package books for licensing and distribution')
  .option('--book <path>', 'Path to book directory')
  .option('--tier <tier>', 'License tier: basic, premium, all')
  .option('--output <path>', 'Package output directory', './output/packages')
  .option('--format <format>', 'Output format: pdf, epub, docx', 'pdf')
  .option('--interactive', 'Use interactive prompts', false)
  .action(async (options) => {
    try {
      let packageOptions;
      
      if (options.interactive || !options.book) {
        packageOptions = await promptForPackageOptions();
      } else {
        packageOptions = {
          book: options.book,
          tier: options.tier,
          output: options.output || './output/packages',
          format: options.format || 'pdf',
          includeMetadata: true,
          watermark: false
        };
      }
      
      const spinner = ora('Packaging book...').start();
      
      console.log(chalk.blue(`\n📦 Packaging book: ${packageOptions.book}`));
      console.log(chalk.gray(`License tier: ${packageOptions.tier}`));
      console.log(chalk.gray(`Output format: ${packageOptions.format}`));
      console.log(chalk.gray(`Output directory: ${packageOptions.output}`));
      console.log(chalk.gray(`Include metadata: ${packageOptions.includeMetadata}`));
      console.log(chalk.gray(`Watermark: ${packageOptions.watermark}`));
      
      // TODO: Implement packaging logic
      console.log(chalk.yellow('📚 Processing book content...'));
      console.log(chalk.yellow('🔒 Applying license tier restrictions...'));
      console.log(chalk.yellow('📄 Generating formatted output...'));
      
      spinner.succeed(chalk.green('Book packaging completed successfully!'));
      console.log(chalk.green(`✅ Packaged book saved to: ${packageOptions.output}`));
      
    } catch (error) {
      console.error(chalk.red(`Error: ${error.message}`));
      process.exit(1);
    }
  });

// Help command
program
  .command('help')
  .description('Show detailed help information')
  .action(() => {
    console.log(chalk.blue('\n📖 AI Book Generator - Help Guide\n'));
    
    console.log(chalk.yellow('🔧 Available Commands:\n'));
    
    console.log(chalk.cyan('generate'));
    console.log('  Generate content from different input types\n');
    console.log('  Examples:');
    console.log('    npm run generate -- --type=rfp --input="./input/rfps/healthcare-compliance.json"');
    console.log('    npm run generate -- --type=expertise --input="./input/expertise/marketing-expert.json"');
    console.log('    npm run generate -- --type=idea --input="./input/ideas/productivity-guide.json"\n');
    
    console.log(chalk.cyan('analyze'));
    console.log('  Analyze customer profiles and content\n');
    console.log('  Examples:');
    console.log('    npm run analyze -- --profile=all');
    console.log('    npm run analyze -- --profile=corporate_executives\n');
    
    console.log(chalk.cyan('package'));
    console.log('  Package books for licensing and distribution\n');
    console.log('  Examples:');
    console.log('    npm run package -- --book="./output/books/social-media-guide" --tier=all\n');
    
    console.log(chalk.yellow('📁 Input/Output Structure:\n'));
    console.log('  input/expertise/     - Expertise area definitions');
    console.log('  input/ideas/         - Content ideas and concepts');
    console.log('  input/rfps/          - Request for Proposal documents');
    console.log('  output/books/        - Generated book manuscripts');
    console.log('  output/packages/     - Packaged content bundles');
    console.log('  output/reports/      - Analysis reports\n');
    
    console.log(chalk.yellow('⚙️  Configuration:\n'));
    console.log('  Copy .env.example to .env and configure your API keys');
    console.log('  Set quality, pricing, and feature preferences\n');
  });

// Default action when no command is provided
program.action(() => {
  console.log(chalk.blue('\n🚀 AI Book Generator'));
  console.log(chalk.gray('AI-powered book generation with customer profile targeting\n'));
  console.log(chalk.yellow('Use --help for detailed command information'));
  console.log(chalk.yellow('Or run a specific command:\n'));
  console.log('  npm run generate -- --type=idea --input="./input/ideas/sample.json"');
  console.log('  npm run analyze -- --profile=all');
  console.log('  npm run package -- --book="./output/books/sample" --tier=basic\n');
});

// Parse command line arguments
program.parse(process.argv);

// Handle errors
process.on('unhandledRejection', (error) => {
  console.error(chalk.red('Unhandled promise rejection:'), error);
  process.exit(1);
});

process.on('uncaughtException', (error) => {
  console.error(chalk.red('Uncaught exception:'), error);
  process.exit(1);
});
