'use client'

import React from 'react';
import { 
  Card, 
  CardContent, 
  CardDescription, 
  CardHeader, 
  CardTitle 
} from '@/components/ui/card';
import { 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer, 
  Cell, 
  Line, 
  ComposedChart 
} from '@/components/charts/DynamicChart';
import { FiliereData } from '@/types/dashboardType';

interface FiliereAnalysisProps {
  data: FiliereData[];
}

const FiliereAnalysis: React.FC<FiliereAnalysisProps> = ({ data }) => {
  // Helper to determine bar color based on performance vs goal
  const getBarColor = (taux: number, objectif: number) => {
    if (taux >= objectif) return '#22c55e'; // Success (Green)
    if (taux >= objectif * 0.9) return '#f97316'; // Warning (Orange)
    return '#ef4444'; // Danger (Red)
  };

  return (
    <div className="grid grid-cols-1">
      <Card className="shadow-sm border-slate-200">
        <CardHeader className="pb-2">
          <CardTitle className="text-lg font-bold">Taux de Réussite par Filière</CardTitle>
          <CardDescription>Objectif institutionnel: 80%</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="h-[300px] w-full mt-4">
            <ResponsiveContainer width="100%" height="100%">
              <ComposedChart 
                data={data} 
                layout="vertical"
                margin={{ top: 5, right: 30, left: 40, bottom: 5 }}
              >
                <CartesianGrid strokeDasharray="3 3" horizontal={true} vertical={false} stroke="#e2e8f0" />
                <XAxis 
                  type="number" 
                  domain={[0, 100]} 
                  tick={{ fontSize: 12 }} 
                  axisLine={false}
                  unit="%"
                />
                <YAxis 
                  dataKey="name" 
                  type="category" 
                  width={100} 
                  tick={{ fontSize: 12, fontWeight: 500 }}
                  axisLine={false}
                />
                <Tooltip 
                  cursor={{ fill: '#f8fafc' }}
                  contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 12px rgba(0,0,0,0.1)' }}
                  formatter={(value: number) => [`${value}%`, 'Taux de Réussite']}
                />
                <Bar 
                  dataKey="taux" 
                  barSize={24}
                  radius={[0, 4, 4, 0]}
                >
                  {data.map((entry, index) => (
                    <Cell 
                      key={`cell-${index}`} 
                      fill={getBarColor(entry.taux, entry.objectif)} 
                    />
                  ))}
                </Bar>
                <Line 
                  type="monotone" 
                  dataKey="objectif" 
                  stroke="#3b82f6" 
                  strokeWidth={2} 
                  strokeDasharray="5 5" 
                  dot={false} 
                  activeDot={false}
                />
              </ComposedChart>
            </ResponsiveContainer>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default FiliereAnalysis;