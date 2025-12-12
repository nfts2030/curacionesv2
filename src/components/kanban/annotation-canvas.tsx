'use client';
import { useRef, useEffect, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Slider } from '@/components/ui/slider';
import { Upload, Pen, Highlighter, Eraser, Undo2 } from 'lucide-react';
import { cn } from '@/lib/utils';

type AnnotationCanvasProps = {
  baseImageUrl?: string;
  annotationDataUrl?: string;
  onImageUpdate: (dataUrl: string) => void;
};

type Tool = 'pen' | 'highlighter';

export default function AnnotationCanvas({ baseImageUrl, annotationDataUrl, onImageUpdate }: AnnotationCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const [isDrawing, setIsDrawing] = useState(false);
  const [tool, setTool] = useState<Tool>('pen');
  const [color, setColor] = useState('#34d399'); // emerald-400
  const [brushSize, setBrushSize] = useState(5);
  const [image, setImage] = useState<HTMLImageElement | null>(null);

  const draw = () => {
    if (!canvasRef.current) return;
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.clearRect(0, 0, canvas.width, canvas.height);

    if (image) {
      const hRatio = canvas.width / image.width;
      const vRatio = canvas.height / image.height;
      const ratio = Math.min(hRatio, vRatio, 1);
      const centerShift_x = (canvas.width - image.width * ratio) / 2;
      const centerShift_y = (canvas.height - image.height * ratio) / 2;
      ctx.drawImage(image, 0, 0, image.width, image.height, centerShift_x, centerShift_y, image.width * ratio, image.height * ratio);
    }
    
    if (annotationDataUrl) {
      const annotationImg = new Image();
      annotationImg.src = annotationDataUrl;
      annotationImg.onload = () => {
          if (canvasRef.current) {
            const hRatio = canvas.width / annotationImg.width;
            const vRatio = canvas.height / annotationImg.height;
            const ratio = Math.min(hRatio, vRatio, 1);
            const centerShift_x = (canvas.width - annotationImg.width * ratio) / 2;
            const centerShift_y = (canvas.height - annotationImg.height * ratio) / 2;
            ctx.drawImage(annotationImg, 0, 0, annotationImg.width, annotationImg.height, centerShift_x, centerShift_y, annotationImg.width * ratio, annotationImg.height * ratio);
          }
      }
    }
  };
  
  useEffect(() => {
    if (baseImageUrl) {
        const img = new Image();
        img.crossOrigin = 'anonymous';
        img.src = baseImageUrl;
        img.onload = () => setImage(img);
    } else {
        setImage(null);
    }
  }, [baseImageUrl]);

  useEffect(() => {
    const canvas = canvasRef.current;
    const container = containerRef.current;
    if (!canvas || !container) return;

    const resizeObserver = new ResizeObserver(() => {
        canvas.width = container.offsetWidth;
        canvas.height = container.offsetHeight;
        draw();
    });
    resizeObserver.observe(container);
    return () => resizeObserver.disconnect();
  }, [image, annotationDataUrl]);

  useEffect(() => {
    draw();
  }, [image, annotationDataUrl]);


  const getCoords = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return { x: 0, y: 0 };
    const rect = canvas.getBoundingClientRect();
    return {
      x: e.clientX - rect.left,
      y: e.clientY - rect.top,
    };
  };

  const startDrawing = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (!ctx) return;
    setIsDrawing(true);
    const { x, y } = getCoords(e);
    ctx.beginPath();
    ctx.moveTo(x, y);
  };

  const continueDrawing = (e: React.MouseEvent<HTMLCanvasElement>) => {
    if (!isDrawing) return;
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (!ctx) return;

    ctx.globalAlpha = tool === 'highlighter' ? 0.3 : 1.0;
    ctx.strokeStyle = color;
    ctx.lineWidth = brushSize;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    const { x, y } = getCoords(e);
    ctx.lineTo(x, y);
    ctx.stroke();
  };

  const stopDrawing = () => {
    if (!isDrawing) return;
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (!ctx) return;
    ctx.closePath();
    setIsDrawing(false);
    onImageUpdate(canvas.toDataURL());
  };
  
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const reader = new FileReader();
      reader.onload = (event) => {
        if(event.target?.result) {
          onImageUpdate(event.target.result as string);
        }
      };
      reader.readAsDataURL(e.target.files[0]);
    }
  };
  
  const clearAnnotations = () => {
    onImageUpdate(baseImageUrl || '');
  }

  return (
    <div className="flex flex-col gap-2 h-full">
      <div className="grid grid-cols-2 gap-2">
        <Input id="picture" type="file" onChange={handleFileChange} className="bg-background border-input col-span-2"/>
      </div>
      <div ref={containerRef} className="w-full flex-1 relative bg-background/50 rounded-md overflow-hidden border border-border">
        <canvas
          ref={canvasRef}
          onMouseDown={startDrawing}
          onMouseMove={continueDrawing}
          onMouseUp={stopDrawing}
          onMouseLeave={stopDrawing}
          className="absolute top-0 left-0"
        />
        {!baseImageUrl && (
            <div className="absolute inset-0 flex flex-col items-center justify-center text-muted-foreground pointer-events-none">
                <Upload className="h-10 w-10 mb-2"/>
                <p>Upload an image to start annotating</p>
            </div>
        )}
      </div>
      <div className="flex flex-wrap items-center gap-4 bg-card/50 p-2 rounded-md border border-border/50">
        <div className="flex items-center gap-2">
            <Button variant="ghost" size="icon" onClick={() => setTool('pen')} className={cn(tool === 'pen' && 'bg-primary/20 text-primary')}>
                <Pen className="h-5 w-5"/>
            </Button>
            <Button variant="ghost" size="icon" onClick={() => setTool('highlighter')} className={cn(tool === 'highlighter' && 'bg-primary/20 text-primary')}>
                <Highlighter className="h-5 w-5"/>
            </Button>
        </div>
        <Input type="color" value={color} onChange={(e) => setColor(e.target.value)} className="w-12 h-10 p-1 bg-transparent border-none"/>
        <div className="flex-1 min-w-[100px]">
            <Slider value={[brushSize]} onValueChange={(v) => setBrushSize(v[0])} min={1} max={50} step={1} />
        </div>
        <Button variant="ghost" size="icon" onClick={clearAnnotations} className="text-muted-foreground hover:text-foreground">
            <Undo2 className="h-5 w-5" />
        </Button>
      </div>
    </div>
  );
}
