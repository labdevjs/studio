'use client';

import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { FileDown, Star } from 'lucide-react';
import { Separator } from './ui/separator';

interface ResultsCardProps {
  results: { area: number; drones: number } | null;
}

function StarRating() {
  const [rating, setRating] = useState(0);
  const [hover, setHover] = useState(0);

  return (
    <div className="flex items-center gap-2">
        <p className="text-sm text-muted-foreground">Valora este cálculo:</p>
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
                aria-label={`Calificar con ${starValue} de 5 estrellas`}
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
    alert('La generación de informes en PDF aún no está implementada.');
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="font-headline text-lg">Resultados del Cálculo</CardTitle>
        <CardDescription>
          Basado en las ubicaciones y parámetros proporcionados.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        {results ? (
          <div className="grid grid-cols-2 gap-4 text-center">
            <div className="p-4 bg-muted/50 rounded-lg">
              <p className="text-sm text-muted-foreground">Drones Estimados</p>
              <p className="text-3xl font-bold font-headline">
                {results.drones}
              </p>
            </div>
            <div className="p-4 bg-muted/50 rounded-lg">
              <p className="text-sm text-muted-foreground">Área Total</p>
              <p className="text-3xl font-bold font-headline">{results.area.toLocaleString(undefined, { maximumFractionDigits: 0 })} m²</p>
            </div>
          </div>
        ) : (
          <div className="text-center text-muted-foreground py-8">
            <p>Tus resultados aparecerán aquí después del cálculo.</p>
          </div>
        )}
        
        {results && (
          <>
            <Separator />
            <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
              <StarRating />
              <Button onClick={handleGenerateReport} variant="secondary">
                <FileDown className="mr-2 h-4 w-4" />
                Generar Reporte
              </Button>
            </div>
          </>
        )}
      </CardContent>
    </Card>
  );
}
