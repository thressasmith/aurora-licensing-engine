import React, { ReactNode, useMemo } from 'react';
import { useAccessibility } from '../../context/AccessibilityContext';
import { Breakpoint } from '../../types/accessibility';

// Responsive layout configuration
const responsiveConfig = {
  breakpoints: {
    mobile: 320,
    tablet: 768,
    desktop: 1024,
    large: 1440
  },
  containerMaxWidths: {
    mobile: '100%',
    tablet: '100%',
    desktop: '1200px',
    large: '1400px'
  },
  spacing: {
    mobile: {
      xs: '0.5rem',
      sm: '1rem',
      md: '1.5rem',
      lg: '2rem',
      xl: '3rem'
    },
    tablet: {
      xs: '0.75rem',
      sm: '1.25rem',
      md: '2rem',
      lg: '2.5rem',
      xl: '3.5rem'
    },
    desktop: {
      xs: '1rem',
      sm: '1.5rem',
      md: '2.5rem',
      lg: '3rem',
      xl: '4rem'
    },
    large: {
      xs: '1.25rem',
      sm: '2rem',
      md: '3rem',
      lg: '4rem',
      xl: '5rem'
    }
  },
  typography: {
    mobile: {
      h1: 'text-2xl',
      h2: 'text-xl',
      h3: 'text-lg',
      h4: 'text-base',
      body: 'text-sm',
      caption: 'text-xs'
    },
    tablet: {
      h1: 'text-3xl',
      h2: 'text-2xl',
      h3: 'text-xl',
      h4: 'text-lg',
      body: 'text-base',
      caption: 'text-sm'
    },
    desktop: {
      h1: 'text-4xl',
      h2: 'text-3xl',
      h3: 'text-2xl',
      h4: 'text-xl',
      body: 'text-base',
      caption: 'text-sm'
    },
    large: {
      h1: 'text-5xl',
      h2: 'text-4xl',
      h3: 'text-3xl',
      h4: 'text-2xl',
      body: 'text-lg',
      caption: 'text-base'
    }
  }
};

interface ResponsiveLayoutProps {
  children: ReactNode;
  className?: string;
  as?: keyof JSX.IntrinsicElements;
  container?: boolean;
  spacing?: 'xs' | 'sm' | 'md' | 'lg' | 'xl';
  padding?: 'xs' | 'sm' | 'md' | 'lg' | 'xl';
  margin?: 'xs' | 'sm' | 'md' | 'lg' | 'xl';
  maxWidth?: boolean;
  center?: boolean;
  fullHeight?: boolean;
  fullWidth?: boolean;
  responsive?: boolean;
  accessibility?: boolean;
}

const ResponsiveLayout: React.FC<ResponsiveLayoutProps> = ({
  children,
  className = '',
  as: Component = 'div',
  container = false,
  spacing,
  padding,
  margin,
  maxWidth = true,
  center = false,
  fullHeight = false,
  fullWidth = false,
  responsive = true,
  accessibility = true
}) => {
  const { currentBreakpoint, isReducedMotion, isHighContrast, isLargeText } = useAccessibility();

  // Generate responsive classes
  const responsiveClasses = useMemo(() => {
    if (!responsive) return '';

    const classes: string[] = [];
    
    // Container sizing
    if (container && maxWidth) {
      classes.push(`max-w-${currentBreakpoint === 'mobile' ? 'full' : currentBreakpoint === 'tablet' ? 'full' : '7xl'}`);
    }
    
    // Spacing
    if (spacing) {
      const spacingValue = responsiveConfig.spacing[currentBreakpoint][spacing];
      classes.push(`space-y-${spacing === 'xs' ? '2' : spacing === 'sm' ? '4' : spacing === 'md' ? '6' : spacing === 'lg' ? '8' : '12'}`);
    }
    
    // Padding
    if (padding) {
      const paddingValue = responsiveConfig.spacing[currentBreakpoint][padding];
      classes.push(`p-${padding === 'xs' ? '2' : padding === 'sm' ? '4' : padding === 'md' ? '6' : padding === 'lg' ? '8' : '12'}`);
    }
    
    // Margin
    if (margin) {
      const marginValue = responsiveConfig.spacing[currentBreakpoint][margin];
      classes.push(`m-${margin === 'xs' ? '2' : margin === 'sm' ? '4' : margin === 'md' ? '6' : margin === 'lg' ? '8' : '12'}`);
    }
    
    return classes.join(' ');
  }, [currentBreakpoint, responsive, container, maxWidth, spacing, padding, margin]);

  // Generate accessibility classes
  const accessibilityClasses = useMemo(() => {
    if (!accessibility) return '';

    const classes: string[] = [];
    
    // Reduced motion
    if (isReducedMotion) {
      classes.push('motion-reduce');
    }
    
    // High contrast
    if (isHighContrast) {
      classes.push('high-contrast');
    }
    
    // Large text
    if (isLargeText) {
      classes.push('text-lg');
    }
    
    return classes.join(' ');
  }, [accessibility, isReducedMotion, isHighContrast, isLargeText]);

  // Generate layout classes
  const layoutClasses = useMemo(() => {
    const classes: string[] = [];
    
    // Centering
    if (center) {
      classes.push('mx-auto');
    }
    
    // Full dimensions
    if (fullHeight) {
      classes.push('h-full');
    }
    
    if (fullWidth) {
      classes.push('w-full');
    }
    
    return classes.join(' ');
  }, [center, fullHeight, fullWidth]);

  // Combine all classes
  const combinedClasses = [
    responsiveClasses,
    accessibilityClasses,
    layoutClasses,
    className
  ].filter(Boolean).join(' ');

  // Generate responsive styles
  const responsiveStyles = useMemo(() => {
    if (!responsive) return {};

    const styles: React.CSSProperties = {};
    
    // Container max width
    if (container && maxWidth) {
      styles.maxWidth = responsiveConfig.containerMaxWidths[currentBreakpoint];
    }
    
    // Responsive spacing
    if (spacing) {
      const spacingValue = responsiveConfig.spacing[currentBreakpoint][spacing];
      styles.gap = spacingValue;
    }
    
    // Responsive padding
    if (padding) {
      const paddingValue = responsiveConfig.spacing[currentBreakpoint][padding];
      styles.padding = paddingValue;
    }
    
    // Responsive margin
    if (margin) {
      const marginValue = responsiveConfig.spacing[currentBreakpoint][margin];
      styles.margin = marginValue;
    }
    
    return styles;
  }, [responsive, currentBreakpoint, container, maxWidth, spacing, padding, margin]);

  // Generate accessibility styles
  const accessibilityStyles = useMemo(() => {
    if (!accessibility) return {};

    const styles: React.CSSProperties = {};
    
    // Reduced motion
    if (isReducedMotion) {
      styles.transition = 'none';
      styles.animation = 'none';
    }
    
    // High contrast
    if (isHighContrast) {
      styles.filter = 'contrast(150%)';
    }
    
    // Large text
    if (isLargeText) {
      styles.fontSize = '1.125rem';
      styles.lineHeight = '1.75';
    }
    
    return styles;
  }, [accessibility, isReducedMotion, isHighContrast, isLargeText]);

  // Combine all styles
  const combinedStyles = {
    ...responsiveStyles,
    ...accessibilityStyles
  };

  return (
    <Component
      className={combinedClasses}
      style={combinedStyles}
      data-breakpoint={currentBreakpoint}
      data-responsive={responsive}
      data-accessibility={accessibility}
    >
      {children}
    </Component>
  );
};

// Responsive container component
export const ResponsiveContainer: React.FC<ResponsiveLayoutProps> = (props) => (
  <ResponsiveLayout {...props} container maxWidth center />
);

// Responsive section component
export const ResponsiveSection: React.FC<ResponsiveLayoutProps> = (props) => (
  <ResponsiveLayout {...props} as="section" spacing="md" />
);

// Responsive grid component
export const ResponsiveGrid: React.FC<ResponsiveLayoutProps & {
  cols?: Record<Breakpoint, number>;
  gap?: 'xs' | 'sm' | 'md' | 'lg' | 'xl';
}> = ({ cols, gap = 'md', children, ...props }) => {
  const { currentBreakpoint } = useAccessibility();
  
  const gridCols = cols?.[currentBreakpoint] || 
    (currentBreakpoint === 'mobile' ? 1 : 
     currentBreakpoint === 'tablet' ? 2 : 
     currentBreakpoint === 'desktop' ? 3 : 4);
  
  return (
    <ResponsiveLayout
      {...props}
      className={`grid grid-cols-${gridCols} gap-${gap === 'xs' ? '2' : gap === 'sm' ? '4' : gap === 'md' ? '6' : gap === 'lg' ? '8' : '12'} ${props.className || ''}`}
    >
      {children}
    </ResponsiveLayout>
  );
};

// Responsive flex component
export const ResponsiveFlex: React.FC<ResponsiveLayoutProps & {
  direction?: Record<Breakpoint, 'row' | 'column'>;
  justify?: 'start' | 'center' | 'end' | 'between' | 'around' | 'evenly';
  align?: 'start' | 'center' | 'end' | 'stretch' | 'baseline';
  wrap?: boolean;
}> = ({ direction, justify = 'start', align = 'start', wrap = false, children, ...props }) => {
  const { currentBreakpoint } = useAccessibility();
  
  const flexDirection = direction?.[currentBreakpoint] || 
    (currentBreakpoint === 'mobile' ? 'column' : 'row');
  
  return (
    <ResponsiveLayout
      {...props}
      className={`flex flex-${flexDirection} justify-${justify} items-${align} ${wrap ? 'flex-wrap' : 'flex-nowrap'} ${props.className || ''}`}
    >
      {children}
    </ResponsiveLayout>
  );
};

export default ResponsiveLayout;
