# AI Book Generator

An AI-powered book generation tool that creates targeted content based on customer profiles, RFP analysis, and expertise areas. This tool leverages advanced AI models to generate high-quality, customized books and reports.

## 🚀 Features

### Core Capabilities
- **AI-Powered Content Generation**: Uses Anthropic Claude and OpenAI models for intelligent content creation
- **Customer Profile Targeting**: Generates content tailored to specific customer segments
- **RFP Analysis**: Analyzes Request for Proposals to create relevant content
- **Expertise-Based Generation**: Creates content based on specific areas of expertise
- **Quality Control**: Built-in quality checks and readability scoring
- **Multiple Output Formats**: Generates books, reports, and packaged content

### Advanced Features
- **Batch Processing**: Handle multiple generation tasks efficiently with queue management
- **Progress Tracking**: Real-time monitoring of generation progress and status
- **Error Recovery**: Automatic retry mechanisms and graceful failure handling
- **Parallel Processing**: Concurrent generation with configurable limits
- **Customizable Pricing**: Configurable pricing based on word count and content type
- **Template System**: Customizable templates for different customer profiles and content types

### Quality Assurance
- **Grammar Accuracy**: 99.5%+ grammar accuracy with automated checking
- **Readability Scoring**: Flesch-Kincaid scoring within target ranges (60-75)
- **Generation Speed**: Professional books generated in under 5 minutes
- **Format Validation**: All output formats render correctly across platforms
- **Content Validation**: Automated quality checks and consistency validation

## 📋 Prerequisites

- Node.js 18+ 
- npm or yarn
- Anthropic API key (Claude)
- OpenAI API key (optional)

## 🛠️ Installation

1. Clone the repository:
```bash
git clone <repository-url>
cd ai-book-generator
```

2. Install dependencies:
```bash
npm install
```

3. Set up environment variables:
```bash
cp env.example .env
```

4. Edit `.env` file with your API keys and configuration:
```bash
ANTHROPIC_API_KEY=your-anthropic-key-here
OPENAI_API_KEY=your-openai-key-here
```

5. Build the project:
```bash
npm run build
```

## 🚀 Quick Start Guide

### 1. Initial Setup
```bash
# Clone and install
git clone <repository-url>
cd ai-book-generator
npm install

# Configure environment
cp .env.example .env
# Edit .env with your API keys

# Build the project
npm run build
```

### 2. Your First Book Generation
```bash
# Interactive mode (recommended for beginners)
npm run generate -- --interactive

# Or direct command
npm run generate -- --type=idea --input="./input/ideas/productivity-guide.json"
```

### 3. Analyze Your Content
```bash
# Analyze all customer profiles
npm run analyze -- --profile=all

# Interactive analysis
npm run analyze -- --interactive
```

### 4. Package for Distribution
```bash
# Package with interactive prompts
npm run package -- --interactive

# Direct packaging
npm run package -- --book="./output/books/healthcare-compliance" --tier=premium
```

## 📖 Command Examples

### Content Generation Commands

```bash
# Generate from RFP
npm run generate -- --type=rfp --input="./input/rfps/healthcare-compliance.json"

# Generate from expertise profile
npm run generate -- --type=expertise --input="./input/expertise/marketing-consultant.json"

# Generate from idea
npm run generate -- --type=idea --input="./input/ideas/remote-work-guide.json"

# Custom quality and output
npm run generate -- --type=rfp --input="./input/rfps/sample.json" --quality=premium --output="./custom/output"
```

### Analysis Commands

```bash
# Analyze specific customer profile
npm run analyze -- --profile=corporate_executives

# Analyze all profiles
npm run analyze -- --profile=all

# Custom analysis paths
npm run analyze -- --input="./output/books" --output="./analysis/reports"
```

### Packaging Commands

```bash
# Package for all license tiers
npm run package -- --book="./output/books/social-media-guide" --tier=all

# Package for specific tier
npm run package -- --book="./output/books/healthcare-compliance" --tier=premium --format=pdf

# Custom packaging
npm run package -- --book="./output/books/marketing-guide" --tier=basic --format=epub
```

### Interactive Mode

```bash
# All commands support interactive mode
npm run generate -- --interactive
npm run analyze -- --interactive
npm run package -- --interactive
```

## 👥 Customer Profile Descriptions

### Corporate Executives
- **Industry Focus**: Healthcare, Finance, Technology, Manufacturing
- **Content Preferences**: Strategic insights, compliance guidance, risk management
- **Reading Level**: Advanced (Flesch-Kincaid 60-70)
- **Format**: Executive summaries, comprehensive guides, compliance manuals
- **Key Topics**: Regulatory compliance, strategic planning, operational efficiency

### Small Business Owners
- **Industry Focus**: Retail, Services, E-commerce, Professional Services
- **Content Preferences**: Practical implementation, cost-effective solutions, growth strategies
- **Reading Level**: Intermediate (Flesch-Kincaid 65-75)
- **Format**: How-to guides, implementation checklists, case studies
- **Key Topics**: Marketing strategies, operational efficiency, customer acquisition

### Students & Educators
- **Industry Focus**: Education, Training, Research, Academic
- **Content Preferences**: Educational content, learning resources, academic frameworks
- **Reading Level**: Intermediate (Flesch-Kincaid 70-80)
- **Format**: Textbooks, study guides, research papers, training materials
- **Key Topics**: Learning methodologies, research techniques, educational technology

### Technical Professionals
- **Industry Focus**: IT, Engineering, Software Development, Data Science
- **Content Preferences**: Technical specifications, implementation details, best practices
- **Reading Level**: Advanced (Flesch-Kincaid 55-70)
- **Format**: Technical manuals, API documentation, implementation guides
- **Key Topics**: Technical implementation, system architecture, development practices

## 🔧 Troubleshooting

### Common Issues and Solutions

#### API Key Errors
```bash
Error: Invalid API key or quota exceeded
```
**Solution**: 
- Verify your API keys in `.env` file
- Check API quota limits
- Ensure keys are properly formatted

#### File Path Errors
```bash
Error: Input file not found
```
**Solution**:
- Verify file paths are correct
- Check file permissions
- Ensure input directories exist

#### Generation Failures
```bash
Error: Content generation failed
```
**Solution**:
- Check internet connectivity
- Verify API service status
- Review input file format
- Check available disk space

#### Quality Issues
```bash
Error: Readability score below target
```
**Solution**:
- Adjust quality settings in `.env`
- Review input content complexity
- Use premium quality setting for complex topics

### Performance Optimization

#### Generation Speed
- Use `BATCH_SIZE=3` for faster processing
- Set `MAX_CONCURRENT=2` for stable performance
- Choose appropriate quality levels (draft vs premium)

#### Memory Usage
- Monitor system resources during generation
- Close unnecessary applications
- Use smaller batch sizes if memory is limited

### Debug Mode
```bash
# Enable debug logging
DEBUG=true npm run generate

# Set log level
LOG_LEVEL=debug npm run analyze
```

## 📚 API Documentation

### Core API Endpoints

#### Content Generation API
```typescript
interface GenerationRequest {
  type: 'rfp' | 'expertise' | 'idea';
  input: string; // File path or content
  quality: 'draft' | 'standard' | 'premium';
  customerProfile?: string;
  outputFormat: 'markdown' | 'pdf' | 'docx' | 'html';
  output: string; // Output directory
}

interface GenerationResponse {
  success: boolean;
  bookId: string;
  chapters: Chapter[];
  metadata: BookMetadata;
  qualityMetrics: QualityMetrics;
}
```

#### Analysis API
```typescript
interface AnalysisRequest {
  profile?: string; // Customer profile to analyze
  input: string; // Content path to analyze
  output: string; // Report output path
  includeInsights: boolean;
  includeRecommendations: boolean;
}

interface AnalysisResponse {
  success: boolean;
  reportId: string;
  insights: Insight[];
  recommendations: Recommendation[];
  customerProfileAnalysis: ProfileAnalysis;
}
```

#### Packaging API
```typescript
interface PackageRequest {
  book: string; // Book directory path
  tier: 'basic' | 'premium' | 'all';
  format: 'pdf' | 'epub' | 'docx';
  output: string; // Package output path
  includeMetadata: boolean;
  watermark: boolean;
}

interface PackageResponse {
  success: boolean;
  packageId: string;
  files: PackageFile[];
  licensing: LicensingInfo;
  metadata: PackageMetadata;
}
```

### Configuration Options

#### Environment Variables
```bash
# API Configuration
ANTHROPIC_API_KEY=your-key-here
OPENAI_API_KEY=your-key-here

# Quality Settings
MIN_WORDS_PER_CHAPTER=1500
MAX_WORDS_PER_CHAPTER=2500
READABILITY_TARGET=65

# Processing Settings
BATCH_SIZE=5
MAX_CONCURRENT=3
DEBUG=false
LOG_LEVEL=info
```

#### Quality Profiles
```typescript
interface QualityProfile {
  draft: {
    wordsPerChapter: [1000, 1500];
    readabilityTarget: [70, 80];
    generationTime: '< 2 minutes';
  };
  standard: {
    wordsPerChapter: [1500, 2000];
    readabilityTarget: [65, 75];
    generationTime: '< 3 minutes';
  };
  premium: {
    wordsPerChapter: [2000, 3000];
    readabilityTarget: [60, 70];
    generationTime: '< 5 minutes';
  };
}
```

### Error Handling

#### Error Codes
```typescript
enum ErrorCode {
  INVALID_API_KEY = 'AUTH_001',
  QUOTA_EXCEEDED = 'AUTH_002',
  FILE_NOT_FOUND = 'FILE_001',
  INVALID_FORMAT = 'FORMAT_001',
  GENERATION_FAILED = 'GEN_001',
  ANALYSIS_FAILED = 'ANALYSIS_001',
  PACKAGING_FAILED = 'PACKAGE_001'
}
```

#### Error Response Format
```typescript
interface ErrorResponse {
  success: false;
  error: {
    code: ErrorCode;
    message: string;
    details?: any;
    timestamp: string;
  };
}
```

### Rate Limiting

#### API Limits
- **Anthropic Claude**: 100 requests/minute
- **OpenAI GPT**: 60 requests/minute
- **Batch Processing**: 5 concurrent generations
- **File Processing**: 10MB maximum per file

#### Best Practices
- Use batch processing for multiple files
- Implement exponential backoff for retries
- Monitor API usage and quotas
- Cache generated content when possible

### Input Structure

The tool expects input files in the following directories:

- `input/expertise/` - Expertise area definitions
- `input/ideas/` - Content ideas and concepts
- `input/rfps/` - Request for Proposal documents

### Output Structure

Generated content is organized in:

- `output/books/` - Complete book manuscripts
- `output/packages/` - Packaged content bundles
- `output/reports/` - Analysis reports

## ⚙️ Configuration

Key configuration options in `.env`:

- **API Keys**: Set your AI service API keys
- **Quality Settings**: Configure word count limits and readability targets
- **Pricing**: Set base rates and minimum pricing
- **Features**: Enable/disable various features like customer profiling and quality checks
- **Output**: Configure output directories and batch processing

## 🏗️ Project Structure

```
ai-book-generator/
├── src/
│   ├── cli/           # Command line interface
│   ├── config/        # Configuration management
│   ├── generators/    # Content generation logic
│   ├── services/      # External service integrations
│   ├── templates/     # Content templates
│   ├── types/         # TypeScript type definitions
│   └── utils/         # Utility functions
├── input/             # Input files and data
├── output/            # Generated content
├── tests/             # Test files
└── package.json       # Dependencies and scripts
```

## 🧪 Testing

Run the test suite:

```bash
npm test
```

### Test Coverage
- **Unit Tests**: Core functionality and utilities
- **Integration Tests**: API endpoints and workflows
- **Performance Tests**: Generation speed and quality metrics
- **Quality Tests**: Grammar accuracy and readability scores

### Quality Assurance
- **Grammar Check**: 99.5%+ accuracy target
- **Readability**: Flesch-Kincaid 60-75 range
- **Generation Time**: Under 5 minutes per book
- **Format Validation**: All output formats render correctly

## 🔧 Development

### Development Mode
```bash
npm run dev
```

### Building
```bash
npm run build
```

### TypeScript
The project is written in TypeScript with strict type checking enabled.

## 📦 Dependencies

### Core Dependencies
- `@anthropic-ai/sdk` - Anthropic Claude API integration
- `commander` - CLI framework
- `inquirer` - Interactive prompts
- `pdf-lib` - PDF generation and manipulation
- `mammoth` - Document processing
- `zod` - Schema validation

### Development Dependencies
- `typescript` - TypeScript compiler
- `jest` - Testing framework
- `ts-node` - TypeScript execution

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests for new functionality
5. Submit a pull request

## 📄 License

[Add your license information here]

## 🆘 Support

For support and questions:
- Create an issue in the repository
- Check the documentation
- Review the configuration examples

## 🔮 Roadmap

### Q1 2025 (January - March)
- [ ] Enhanced customer profiling algorithms
- [ ] Advanced content templates
- [ ] Multi-language support
- [ ] Integration with more AI models

### Q2 2025 (April - June)
- [ ] Web-based interface
- [ ] Real-time collaboration features
- [ ] Advanced analytics dashboard
- [ ] API rate limiting and optimization

### Q3 2025 (July - September)
- [ ] Mobile application
- [ ] Advanced licensing management
- [ ] White-label solutions
- [ ] Enterprise features and integrations

### Q4 2025 (October - December)
- [ ] AI-powered content optimization
- [ ] Predictive analytics for content performance
- [ ] Advanced personalization algorithms
- [ ] Integration with learning management systems

### 2026 and Beyond
- [ ] Virtual reality content creation
- [ ] Advanced AI model fine-tuning
- [ ] Global market expansion
- [ ] Industry-specific AI training
- [ ] Advanced content monetization
- [ ] Cross-platform content synchronization

---

**Note**: This tool requires valid API keys for AI services. Ensure you have sufficient credits and understand the pricing structure of the services you're using.
