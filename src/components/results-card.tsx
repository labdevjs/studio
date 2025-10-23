'use client';

import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { FileDown, Star, Drone } from 'lucide-react';
import { Separator } from './ui/separator';
import { Skeleton } from './ui/skeleton';

interface ResultsCardProps {
  results: { area: number; drones: number } | null;
}

function StarRating() {
  const [rating, setRating] = useState(0);
  const [hover, setHover] = useState(0);

  return (
    <div className="flex items-center gap-2">
        <p className="text-sm text-muted-foreground">Rate this calculation:</p>
        <div className="flex">
            {[...Array(5)].map((_, index) => {
            const starValue = index + 1;
            return (
                <button
                type="button"
                key={starValue}
                className="focus:outline-none"
                onClick={() => setRating(starValue)}
                onMouseEnter={() => setHover(starValue)}
                onMouseLeave={() => setHover(rating)}
                aria-label={`Rate ${starValue} out of 5 stars`}
                >
                <Star
                    className={`h-5 w-5 cursor-pointer transition-colors ${
                    starValue <= (hover || rating) ? 'text-yellow-400 fill-yellow-400' : 'text-gray-300'
                    }`}
                />
                </button>
            );
            })}
        </div>
    </div>
  );
}

export default function ResultsCard({ results }: ResultsCardProps) {
  const handleGenerateReport = () => {
    // Placeholder for PDF generation logic
    alert('PDF report generation is not implemented yet.');
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="font-headline text-lg">Calculation Results</CardTitle>
        <CardDescription>
          Based on the provided locations and parameters.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        {results ? (
          <div className="grid grid-cols-2 gap-4 text-center">
            <div className="p-4 bg-muted/50 rounded-lg">
              <p className="text-sm text-muted-foreground">Estimated Drones</p>
              <p className="text-3xl font-bold font-headline flex items-center justify-center gap-2">
                <Drone className="h-7 w-7" />
                {results.drones}
              </p>
            </div>
            <div className="p-4 bg-muted/50 rounded-lg">
              <p className="text-sm text-muted-foreground">Total Area</p>
              <p className="text-3xl font-bold font-headline">{results.area.toLocaleString(undefined, { maximumFractionDigits: 0 })} m²</p>
            </div>
          </div>
        ) : (
          <div className="text-center text-muted-foreground py-8">
            <p>Your results will appear here after calculation.</p>
          </div>
        )}
        
        {results && (
          <>
            <Separator />
            <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
              <StarRating />
              <Button onClick={handleGenerateReport} variant="secondary">
                <FileDown className="mr-2 h-4 w-4" />
                Generate Report
              </Button>
            </div>
          </>
        )}
      </CardContent>
    </Card>
  );
}
