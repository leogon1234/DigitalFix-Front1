import { useEffect, useRef } from 'react';
import Chart from 'chart.js/auto';


export default function GraficoBarras({
    etiquetas = [],
    valores = [],
    etiquetaSerie = 'Cantidad',
    sufijo = '',
    textoVacio = 'Sin datos registrados en este rango.',
}) {
    const canvasRef = useRef(null);
    const chartRef = useRef(null);

    useEffect(() => {
        if (!canvasRef.current || etiquetas.length === 0) return;

        if (chartRef.current) {
            chartRef.current.destroy();
        }

        chartRef.current = new Chart(canvasRef.current, {
            type: 'bar',
            data: {
                labels: etiquetas,
                datasets: [
                    {
                        label: etiquetaSerie,
                        data: valores,
                        backgroundColor: '#1e293b',
                        borderRadius: 4,
                        maxBarThickness: 40,
                    },
                ],
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: { display: false },
                    tooltip: {
                        callbacks: {
                            label: (ctx) => `${ctx.parsed.y}${sufijo}`,
                        },
                    },
                },
                scales: {
                    y: {
                        beginAtZero: true,
                        ticks: {
                            color: '#475569',
                            font: { family: 'monospace', size: 11 },
                        },
                        grid: { color: '#e2e8f0' },
                    },
                    x: {
                        ticks: {
                            color: '#475569',
                            font: { family: 'monospace', size: 11 },
                        },
                        grid: { display: false },
                    },
                },
            },
        });

        return () => {
            if (chartRef.current) {
                chartRef.current.destroy();
                chartRef.current = null;
            }
        };
    }, [etiquetas, valores, etiquetaSerie, sufijo]);

    if (etiquetas.length === 0) {
        return (
            <p className="text-center py-6 text-slate-500 font-mono text-xs">
                {textoVacio}
            </p>
        );
    }

    return (
        <div className="h-44 w-full">
            <canvas ref={canvasRef} />
        </div>
    );
}
