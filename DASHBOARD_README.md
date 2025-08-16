# Aurora Analytics Dashboard

A comprehensive business intelligence analytics dashboard built with React, TypeScript, and modern web technologies. This dashboard provides real-time metrics, advanced filtering, and executive reporting capabilities for Aurora's business operations.

## 🚀 Features

### Executive KPI Row
- **Average Readiness Score**: Gauge chart with target line at 75%, color-coded (red <60, yellow 60-74, green 75+)
- **Draft → License Conversion**: Funnel visualization showing progression through stages, target ≥30%
- **Average Deal Size by Tier**: Horizontal bar chart comparing Starter ($35K), Professional ($55K), Enterprise ($75K)
- **Email Engagement Metrics**: Dual metrics showing Open Rate ≥40% and Click-Through Rate ≥10%
- **Revenue Velocity**: Month-over-month growth rate with trend indicators

### Pipeline Health Management
- **Interactive Kanban Board**: Drag-and-drop cards across stages (Exploring/Preparing/Ready/Negotiating)
- **Time-in-Stage Heat Map**: Visual indicators for opportunities stuck >14 days with escalation alerts
- **Deal Probability Scoring**: AI-powered probability assessment for each opportunity
- **Pipeline Value Tracking**: Total pipeline value with weighted probability calculations
- **Stage Conversion Rates**: Historical conversion percentages between each stage

### Revenue Tracking & Forecasting
- **Projected vs Actual Revenue**: Multi-line chart by month/quarter with variance analysis
- **Calculator Sync Freshness**: Percentage indicator of drafts priced within last 7 days
- **Revenue Attribution**: Track revenue back to original lead sources and channels
- **Seasonal Trending**: Year-over-year comparison with seasonal adjustment factors
- **Forecast Accuracy**: Compare predictions vs actual results with confidence intervals

### White-Label Partner Analytics
- **Tenant Activity Dashboard**: Sparkline trends for active tenants with growth indicators
- **User Engagement Metrics**: Histogram showing user activity distribution per tenant
- **Tenant Health Scoring**: Composite score based on usage, engagement, and payment history
- **Churn Analysis**: Quarterly churn rate tracking with early warning indicators (target ≤5%)
- **Partner Performance**: Revenue per partner, user adoption rates, support ticket volume

### Advanced Filtering & Segmentation
- **Multi-Dimensional Filters**: Industry, tenant, date range, deal size, geographic region
- **Saved Filter Sets**: Pre-configured views for common analysis scenarios
- **Dynamic Date Ranges**: Last 7/30/90 days, quarters, custom ranges with comparison periods
- **Cohort Analysis**: User behavior tracking by signup date, first purchase, etc.

### Interactive Features & Drill-Downs
- **Click-Through Analytics**: Any chart element opens detailed view with row-level data
- **Opportunity Detail Pages**: Complete history including readiness evolution, version timeline, communication log
- **Export Functionality**: PDF reports, CSV data exports (≤5 seconds for 10K rows), scheduled reports
- **Real-Time Updates**: Dashboard refreshes every 15 minutes with live data indicators
- **Mobile Responsiveness**: Touch-friendly charts with gesture support

## 🛠️ Technology Stack

- **Frontend**: React 18, TypeScript
- **Styling**: Tailwind CSS
- **Charts**: Recharts, D3.js, Chart.js
- **State Management**: React Context + React Query
- **Animations**: Framer Motion
- **Icons**: Lucide React
- **Build Tool**: Vite
- **Package Manager**: npm

## 📦 Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd ai-book-generator
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Start the development server**
   ```bash
   npm run dashboard
   ```

4. **Build for production**
   ```bash
   npm run build:dashboard
   ```

## 🏗️ Project Structure

```
src/
├── components/           # React components
│   ├── charts/          # Chart components (GaugeChart, FunnelChart, etc.)
│   ├── ExecutiveKPIRow.tsx
│   ├── PipelineKanban.tsx
│   ├── RevenueForecasting.tsx
│   ├── TenantAnalytics.tsx
│   ├── FilterControls.tsx
│   ├── ExportManager.tsx
│   └── DrillDownModal.tsx
├── context/             # React Context providers
│   └── DashboardContext.tsx
├── services/            # API and data services
│   └── analytics.ts
├── App.tsx             # Main application component
└── main.tsx            # Application entry point
```

## 🔧 Configuration

### Environment Variables
Create a `.env` file in the root directory:

```env
# API Configuration
VITE_API_BASE_URL=http://localhost:3001/api
VITE_API_KEY=your_api_key_here

# Feature Flags
VITE_ENABLE_REAL_TIME=true
VITE_ENABLE_EXPORT=true
VITE_ENABLE_SCHEDULING=true
```

### Tailwind CSS
The dashboard uses Tailwind CSS with custom color schemes and animations. Configuration is in `tailwind.config.js`.

### Vite Configuration
Vite configuration is in `vite.config.ts` with React plugin and path aliases configured.

## 📊 Data Sources

The dashboard currently uses mock data for development. To integrate with real data sources:

1. **Update `src/services/analytics.ts`** with actual API endpoints
2. **Modify data structures** to match your backend API responses
3. **Implement authentication** and authorization logic
4. **Add real-time updates** using WebSockets or Server-Sent Events

### Database Schema
The dashboard expects data in the following format (see `src/context/DashboardContext.tsx` for full interfaces):

```typescript
interface DashboardData {
  kpis: KPIData
  pipeline: PipelineData
  revenue: RevenueData
  tenants: TenantData
  lastUpdated: string
}
```

## 🎨 Customization

### Themes
The dashboard supports light/dark themes through Tailwind CSS classes. Modify `src/index.css` to add custom theme support.

### Charts
Chart components are built with Recharts and can be customized by modifying the chart components in `src/components/charts/`.

### Styling
All styling is done through Tailwind CSS classes. Custom components and utilities can be added in `src/index.css`.

## 📱 Responsive Design

The dashboard is fully responsive and works on:
- **Desktop**: Full feature set with side-by-side layouts
- **Tablet**: Optimized layouts with stacked components
- **Mobile**: Touch-friendly interface with collapsible sidebar

## 🚀 Performance

### Optimization Features
- **Lazy Loading**: Components load on demand
- **Memoization**: React.memo and useMemo for expensive calculations
- **Virtual Scrolling**: For large datasets
- **Image Optimization**: WebP format with fallbacks
- **Code Splitting**: Route-based code splitting

### Performance Targets
- **Dashboard Load Time**: ≤2 seconds
- **Chart Rendering**: ≤1 second for datasets up to 10,000 points
- **Export Performance**: CSV exports complete in ≤5 seconds for up to 10K rows
- **Real-Time Updates**: New data appears within 15 minutes

## 🔒 Security

### Access Control
- **Role-Based Access**: Different dashboard views for Admin, Editor, Auditor roles
- **Data Isolation**: Tenant-level data separation with row-level security
- **Audit Logging**: Track all dashboard access and export activities
- **Rate Limiting**: Prevent abuse of export and API functions

### Data Protection
- **HTTPS Only**: All communications encrypted
- **Input Validation**: Sanitize all user inputs
- **XSS Protection**: React's built-in XSS protection
- **CSRF Protection**: Token-based CSRF protection

## 🧪 Testing

### Unit Tests
```bash
npm test
```

### Integration Tests
```bash
npm run test:integration
```

### E2E Tests
```bash
npm run test:e2e
```

## 📈 Monitoring & Analytics

### Dashboard Usage Tracking
The dashboard tracks user interactions for analytics and optimization:

- **Page Views**: Track which sections are most popular
- **Export Actions**: Monitor report generation patterns
- **Filter Usage**: Understand common filtering patterns
- **Performance Metrics**: Track load times and user experience

### Error Tracking
- **Error Boundaries**: React error boundaries for graceful error handling
- **Logging**: Comprehensive error logging and monitoring
- **User Feedback**: In-app error reporting

## 🔄 Deployment

### Development
```bash
npm run dashboard
```

### Staging
```bash
npm run build:dashboard
npm run preview
```

### Production
```bash
npm run build:dashboard
# Deploy dist-dashboard/ folder to your hosting service
```

### Docker
```dockerfile
FROM node:18-alpine
WORKDIR /app
COPY package*.json ./
RUN npm ci --only=production
COPY . .
RUN npm run build:dashboard
EXPOSE 3000
CMD ["npm", "start"]
```

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add some amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 📄 License

This project is licensed under the MIT License - see the LICENSE file for details.

## 🆘 Support

### Documentation
- **Component API**: See individual component files for props and usage
- **Data Models**: Check `src/context/DashboardContext.tsx` for data structures
- **Styling Guide**: Refer to `src/index.css` for custom CSS classes

### Common Issues
1. **Charts not rendering**: Check if data is properly formatted
2. **Performance issues**: Verify data size and implement pagination
3. **Styling problems**: Ensure Tailwind CSS is properly configured

### Getting Help
- **Issues**: Create an issue on GitHub
- **Discussions**: Use GitHub Discussions for questions
- **Email**: Contact the development team

## 🔮 Roadmap

### Upcoming Features
- **Predictive Analytics**: ML-powered forecasting and insights
- **Advanced Visualizations**: 3D charts and interactive maps
- **Mobile App**: Native mobile applications
- **API Integration**: More third-party service integrations
- **Real-Time Collaboration**: Multi-user dashboard editing

### Long-term Goals
- **AI-Powered Insights**: Automated analysis and recommendations
- **Custom Dashboards**: User-configurable dashboard layouts
- **Advanced Export Options**: More formats and customization
- **Performance Optimization**: Sub-second load times for all views

---

Built with ❤️ by the Aurora team
