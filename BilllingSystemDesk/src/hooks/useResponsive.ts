import { useWindowDimensions, Platform } from 'react-native';

export const BREAKPOINTS = {
  tablet: 768,
  desktop: 1024,
  wide: 1440,
} as const;

export type LayoutMode = 'mobile' | 'tablet' | 'desktop' | 'wide';

export const useResponsive = () => {
  const { width, height } = useWindowDimensions();

  const isWeb = Platform.OS === 'web';
  const isDesktopApp = isWeb && typeof window !== 'undefined' && !!(window as Window & { electronAPI?: unknown }).electronAPI;
  const isDesktop = width >= BREAKPOINTS.desktop;
  const isTablet = width >= BREAKPOINTS.tablet && width < BREAKPOINTS.desktop;
  const isWide = width >= BREAKPOINTS.wide;
  const isMobile = width < BREAKPOINTS.tablet;

  const layoutMode: LayoutMode = isWide
    ? 'wide'
    : isDesktop
      ? 'desktop'
      : isTablet
        ? 'tablet'
        : 'mobile';

  const productColumns = isWide ? 5 : isDesktop ? 4 : isTablet ? 3 : 2;
  const statColumns = isWide ? 4 : isDesktop ? 4 : isTablet ? 2 : 2;
  const contentMaxWidth = isWide ? 1400 : isDesktop ? 1200 : undefined;
  const sidebarWidth = 260;

  return {
    width,
    height,
    isWeb,
    isDesktopApp,
    isDesktop,
    isTablet,
    isWide,
    isMobile,
    layoutMode,
    productColumns,
    statColumns,
    contentMaxWidth,
    sidebarWidth,
    useDesktopLayout: isDesktop,
  };
};
