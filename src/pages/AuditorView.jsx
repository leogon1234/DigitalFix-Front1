import { useState, useEffect } from 'react';
import { useMsal } from '@azure/msal-react';
import { RefreshCw } from 'lucide-react';
import { auditApi } from '../services/api';
import TablaEventosAuditoria from '../components/TablaEventosAuditoria';

export default function AuditorView() {
    const { instance } = useMsal();

    const [eventos, setEventos] = useState([]);
    const [cargando, setCargando] = useState(false);

    const cargarEventos = async () => {
        setCargando(true);
        try {
            const data = await auditApi.getAll(instance);
            setEventos(Array.isArray(data) ? data : []);
        } catch {
            setEventos([]);
        } finally {
            setCargando(false);
        }
    };

    useEffect(() => {
        cargarEventos();
    }, []);

    return (
        <div className="p-6 max-w-7xl mx-auto">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
                <div>
                    <h1 className="text-2xl font-bold tracking-tight text-slate-900">Auditoria y Trazabilidad</h1>
                    <p className="text-sm text-slate-500 font-mono">Consulta de solo lectura del historial tecnico de ordenes.</p>
                </div>
                <button
                    onClick={cargarEventos}
                    disabled={cargando}
                    className="flex items-center gap-1.5 text-xs text-slate-700 hover:text-slate-900 font-mono px-3 py-1.5 rounded-[10px] border border-slate-300 hover:bg-slate-50 transition-all self-start sm:self-auto">
                    <RefreshCw size={13} className={cargando ? 'animate-spin' : ''} />
                    Actualizar
                </button>
            </div>

            <TablaEventosAuditoria eventos={eventos} />
        </div>
    );
}
