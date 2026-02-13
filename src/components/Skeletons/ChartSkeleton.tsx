import React from 'react';
import { Card, CardContent } from '@/components/ui/card';

export const ChartSkeleton: React.FC<{ height?: string }> = ({ height = 'h-[400px]' }) => {
  return (
    <Card>
      <CardContent className={`${height} p-6`}>
        <div className="w-full h-full bg-gradient-to-r from-gray-200 to-gray-300 dark:from-gray-700 dark:to-gray-600 rounded-lg animate-pulse" />
      </CardContent>
    </Card>
  );
};

export default ChartSkeleton;

