"use client";
/* eslint-disable @typescript-eslint/no-explicit-any */
import React from 'react';
import dynamic from 'next/dynamic';
import { ChartSkeleton } from '@/components/Skeletons/ChartSkeleton';

// Dynamic import pour Recharts (580KB)
const RechartsComponents = dynamic(
  () => import('recharts').then((mod) => ({ default: mod })) as any,
  {
    loading: () => <ChartSkeleton />,
    ssr: false,
  }
);

// Export individual components for convenience
export const ResponsiveContainer = dynamic(
  () => import('recharts').then((mod) => mod.ResponsiveContainer) as any,
  { ssr: false }
) as unknown as typeof import('recharts').ResponsiveContainer;

export const ComposedChart = dynamic(
  () => import('recharts').then((mod) => mod.ComposedChart) as any,
  { ssr: false }
) as unknown as typeof import('recharts').ComposedChart;

export const BarChart = dynamic(
  () => import('recharts').then((mod) => mod.BarChart) as any,
  { ssr: false }
) as unknown as typeof import('recharts').BarChart;

export const LineChart = dynamic(
  () => import('recharts').then((mod) => mod.LineChart) as any,
  { ssr: false }
) as unknown as typeof import('recharts').LineChart;

export const PieChart = dynamic(
  () => import('recharts').then((mod) => mod.PieChart) as any,
  { ssr: false }
) as unknown as typeof import('recharts').PieChart;

export const Bar = dynamic(
  () => import('recharts').then((mod) => mod.Bar) as any,
  { ssr: false }
) as unknown as typeof import('recharts').Bar;

export const Line = dynamic(
  () => import('recharts').then((mod) => mod.Line) as any,
  { ssr: false }
) as unknown as typeof import('recharts').Line;

export const Pie = dynamic(
  () => import('recharts').then((mod) => mod.Pie) as any,
  { ssr: false }
) as unknown as typeof import('recharts').Pie;

export const Cell = dynamic(
  () => import('recharts').then((mod) => mod.Cell) as any,
  { ssr: false }
) as unknown as typeof import('recharts').Cell;

export const XAxis = dynamic(
  () => import('recharts').then((mod) => mod.XAxis) as any,
  { ssr: false }
) as unknown as typeof import('recharts').XAxis;

export const YAxis = dynamic(
  () => import('recharts').then((mod) => mod.YAxis) as any,
  { ssr: false }
) as unknown as typeof import('recharts').YAxis;

export const CartesianGrid = dynamic(
  () => import('recharts').then((mod) => mod.CartesianGrid) as any,
  { ssr: false }
) as unknown as typeof import('recharts').CartesianGrid;

export const Tooltip = dynamic(
  () => import('recharts').then((mod) => mod.Tooltip) as any,
  { ssr: false }
) as unknown as typeof import('recharts').Tooltip;

export const Legend = dynamic(
  () => import('recharts').then((mod) => mod.Legend) as any,
  { ssr: false }
) as unknown as typeof import('recharts').Legend;

export default RechartsComponents;

