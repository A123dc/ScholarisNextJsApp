"use client";
import React, { Suspense } from 'react';
import dynamic from 'next/dynamic';
import { ChartSkeleton } from '@/components/Skeletons/ChartSkeleton';

// Import Recharts components dynamically
const RechartsComponents = {
  ResponsiveContainer: dynamic(
    () => import('recharts').then((mod) => mod.ResponsiveContainer),
    { ssr: false }
  ),
  ComposedChart: dynamic(
    () => import('recharts').then((mod) => mod.ComposedChart),
    { ssr: false }
  ),
  BarChart: dynamic(
    () => import('recharts').then((mod) => mod.BarChart),
    { ssr: false }
  ),
  LineChart: dynamic(
    () => import('recharts').then((mod) => mod.LineChart),
    { ssr: false }
  ),
  PieChart: dynamic(
    () => import('recharts').then((mod) => mod.PieChart),
    { ssr: false }
  ),
  Bar: dynamic(
    () => import('recharts').then((mod) => mod.Bar),
    { ssr: false }
  ),
  Line: dynamic(
    () => import('recharts').then((mod) => mod.Line),
    { ssr: false }
  ),
  Pie: dynamic(
    () => import('recharts').then((mod) => mod.Pie),
    { ssr: false }
  ),
  Cell: dynamic(
    () => import('recharts').then((mod) => mod.Cell),
    { ssr: false }
  ),
  XAxis: dynamic(
    () => import('recharts').then((mod) => mod.XAxis),
    { ssr: false }
  ),
  YAxis: dynamic(
    () => import('recharts').then((mod) => mod.YAxis),
    { ssr: false }
  ),
  CartesianGrid: dynamic(
    () => import('recharts').then((mod) => mod.CartesianGrid),
    { ssr: false }
  ),
  Tooltip: dynamic(
    () => import('recharts').then((mod) => mod.Tooltip),
    { ssr: false }
  ),
  Legend: dynamic(
    () => import('recharts').then((mod) => mod.Legend),
    { ssr: false }
  ),
};

// Re-export all components
export const {
  ResponsiveContainer,
  ComposedChart,
  BarChart,
  LineChart,
  PieChart,
  Bar,
  Line,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
} = RechartsComponents;

