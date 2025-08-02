import { lazy } from 'react';

// 懒加载大型组件以优化初始加载性能
export const LazyModernDashboard = lazy(() => import('./ModernDashboard'));
export const LazyRewrittenDashboard = lazy(() => import('./RewrittenDashboard'));
export const LazyDataExport = lazy(() => import('./DataExport'));
export const LazyROIRanking = lazy(() => import('./ROIRanking'));
export const LazyLeaderboard = lazy(() => import('./Leaderboard'));
export const LazyRechargeManager = lazy(() => import('./RechargeManager'));
export const LazyProductImageDownloader = lazy(() => import('./ProductImageDownloader'));
export const LazyWebsiteChecker = lazy(() => import('./WebsiteChecker'));
export const LazyAccountReset = lazy(() => import('./AccountReset'));
export const LazyTestData = lazy(() => import('./TestData'));

// 图表组件懒加载
export const LazyAreaChart = lazy(() => import('./charts/AreaChart'));
export const LazyLineChart = lazy(() => import('./charts/LineChart'));
export const LazyBarChart = lazy(() => import('./charts/BarChart'));
export const LazyPieChart = lazy(() => import('./charts/PieChart'));
export const LazyRadarChart = lazy(() => import('./charts/RadarChart'));
export const LazyGaugeChart = lazy(() => import('./charts/GaugeChart'));
export const LazyTreeMap = lazy(() => import('./charts/TreeMap'));
export const LazyBubbleChart = lazy(() => import('./charts/BubbleChart'));
