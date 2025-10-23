'use client';

import { useFormState, useFormStatus } from 'react-dom';
import { generateOptimalPath, FormState } from '@/app/actions';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Bot, LoaderCircle, Terminal, Upload } from 'lucide-react';
import { useEffect, useRef } from 'react';
import { useToast } from '@/hooks/use-toast';

interface AiOptimizerCardProps {
  defaultDroneCoverage: number;
  defaultOverlapFactor: number;
}

function SubmitButton() {
  const { pending } = useFormStatus();
  return (
    <Button type="submit" disabled={pending} className="w-full font-bold">
      {pending ? (
        <>
          <LoaderCircle className="mr-2 h-4 w-4 animate-spin" />
          Optimizing...
        </>
      ) : (
        <>
          <Bot className="mr-2 h-4 w-4" />
          Generate Optimal Path
        </>
      )}
    </Button>
  );
}

export default function AiOptimizerCard({ defaultDroneCoverage, defaultOverlapFactor }: AiOptimizerCardProps) {
  const initialState: FormState = { message: '', errors: {} };
  const [state, dispatch] = useFormState(generateOptimalPath, initialState);
  const formRef = useRef<HTMLFormElement>(null);
  const { toast } = useToast();

  useEffect(() => {
    if (state.message && !state.errors) {
      toast({
        title: 'AI Optimizer',
        description: state.message,
      });
      if (!state.data) {
        formRef.current?.reset();
      }
    } else if (state.message && state.errors) {
       toast({
        variant: 'destructive',
        title: 'AI Optimizer Error',
        description: state.message,
      });
    }
  }, [state, toast]);

  return (
    <Card>
      <CardHeader>
        <CardTitle className="font-headline text-lg flex items-center gap-2">
          <Bot className="text-primary" />
          AI-Powered Path Optimizer
        </CardTitle>
        <CardDescription>
          Upload a map image to estimate optimal drone flight paths.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form ref={formRef} action={dispatch} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="mapImage">Map Image (with obstacles)</Label>
            <div className="relative">
                <Input id="mapImage" name="mapImage" type="file" accept="image/*" className="pl-12" />
                <Upload className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
            </div>
            {state.errors?.mapImage && <p className="text-sm text-destructive">{state.errors.mapImage[0]}</p>}
          </div>
          <div className="hidden">
            <Input name="droneCoverageArea" defaultValue={defaultDroneCoverage} />
            <Input name="overlapFactor" defaultValue={defaultOverlapFactor} />
          </div>
          <div className="space-y-2">
            <Label htmlFor="corridorWidth">Flight Corridor Width (m)</Label>
            <Input id="corridorWidth" name="corridorWidth" type="number" defaultValue="50" />
            {state.errors?.corridorWidth && <p className="text-sm text-destructive">{state.errors.corridorWidth[0]}</p>}
          </div>

          <SubmitButton />

          {state.errors?._form && (
            <Alert variant="destructive">
              <Terminal className="h-4 w-4" />
              <AlertTitle>Error</AlertTitle>
              <AlertDescription>{state.errors._form[0]}</AlertDescription>
            </Alert>
          )}
        </form>

        {state.data && (
          <div className="mt-6 space-y-4">
             <Separator />
            <h3 className="font-headline font-semibold">AI Results</h3>
            <Alert>
              <Bot className="h-4 w-4" />
              <AlertTitle>Estimated Flight Paths</AlertTitle>
              <AlertDescription>
                <p className="whitespace-pre-wrap">{state.data.estimatedFlightPaths}</p>
                <p className="mt-2 font-semibold">Drones Required: {state.data.numberOfDrones}</p>
              </AlertDescription>
            </Alert>
          </div>
        )}
      </CardContent>
    </Card>
  );
}

// Add Separator to dependencies to avoid missing import errors
import { Separator } from '@/components/ui/separator';
