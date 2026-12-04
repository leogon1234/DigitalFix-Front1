import { useState, useEffect } from 'react';
import { useMsal } from '@azure/msal-react';
import { RefreshCw, Clock, CheckCircle2, PlusCircle } from 'lucide-react';
import { auditApi, reportApi } from '../services/api';
import TarjetaMetrica from './TarjetaMetrica';
import GraficoBarras from './GraficoBarras';
import TablaEventosAuditoria from './TablaEventosAuditoria';

export default function ModuloReportesAdmin() {
    const { instance } = useMsal();

    const [rango, setRango] = useState('last24h');
    const [kpis, setKpis] = useState(null);
    const [topServicios, setTopServicios] = useState([]);
    const [eventos, setEventos] = useState([]);
    const [cargando, setCargando] = useState(false);

    // carga indicadores, top de servicios e historial de eventos desde el bff
    const cargarReportes = async (rangoSeleccionado = rango) => {
        setCargando(true);
        try {
            const [resKpis, resTop, resAudit] = await Promise.allSettled([
                reportApi.getKpis(instance, rangoSeleccionado),
                reportApi.getTopServices(instance, rangoSeleccionado),
                auditApi.getAll(instance)
            ]);

            setKpis(resKpis.status === 'fulfilled' ? resKpis.value : null);
            setTopServicios(resTop.status === 'fulfilled' && Array.isArray(resTop.value) ? resTop.value : []);
            setEventos(resAudit.status === 'fulfilled' && Array.isArray(resAudit.value) ? resAudit.value : []);
        } finally {
            setCargando(false);
        }
    };

    useEffect(() => {
        cargarReportes(rango);
    }, [rango]);

    const ordenesPorHoraEntradas = Object.entries(kpis?.ordenesPorHora || {});
    const etiquetasHoras = ordenesPorHoraEntradas.map(([f]) => (f.includes(' ') ? f.split(' ')[1] : f));
    const valoresHoras = ordenesPorHoraEntradas.map(([, c]) => c);

    const estadosLista = Object.entries(kpis?.estadosActivos || {});
    const tiemposPorOrden = Array.isArray(kpis?.tiemposPorOrden) ? kpis.tiemposPorOrden : [];
    const etiquetasTiempos = tiemposPorOrden.map((t) => `#${t.ordenId}`);
    const valoresTiempos = tiemposPorOrden.map((t) => t.minutos);

    const duracionPorOrden = {};
    tiemposPorOrden.forEach((t) => {
        duracionPorOrden[t.ordenId] = t.minutos;
    });

    return (
        <div className="flex flex-col gap-6">
            {/* barra de filtros y actualizacion */}
            <div className="bg-white p-4 rounded-[10px] border border-slate-300 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="flex items-center gap-3">
                    <label className="text-xs font-mono font-semibold text-slate-700">Rango de tiempo</label>
                    <select
                        value={rango}
                        onChange={(e) => setRango(e.target.value)}
                        className="border border-slate-300 rounded-[10px] px-3 py-1.5 text-xs font-mono bg-white focus:outline-none focus:ring-1 focus:ring-slate-900"
                    >
                        <option value="last24h">Ultimas 24 horas</option>
                        <option value="last7d">Ultimos 7 dias</option>
                        <option value="last30d">Ultimos 30 dias</option>
                    </select>
                </div>

                <button
                    onClick={() => cargarReportes(rango)}
                    disabled={cargando}
                    className="flex items-center gap-1.5 text-xs text-slate-700 hover:text-slate-900 font-mono px-3 py-1.5 rounded-[10px] border border-slate-300 hover:bg-slate-50 transition-all self-start sm:self-auto"
                >
                    <RefreshCw size={13} className={cargando ? 'animate-spin' : ''} />
                    Actualizar
                </button>
            </div>

    
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <TarjetaMetrica titulo="Ordenes Creadas" valor={kpis?.totalOrdenesCreadas ?? 0} icono={PlusCircle} />
                <TarjetaMetrica titulo="Ordenes Cerradas" valor={kpis?.totalOrdenesCerradas ?? 0} icono={CheckCircle2} />
                <TarjetaMetrica titulo="Promedio Resolucion (min)" valor={kpis?.tiempoPromedioResolucionMinutos ?? 0} icono={Clock} />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="bg-white rounded-[10px] shadow-xs border border-slate-300 overflow-hidden">
                    <div className="px-4 py-3 border-b border-slate-200 bg-slate-50">
                        <h3 className="text-xs font-mono font-semibold uppercase text-slate-700">Ordenes por hora</h3>
                    </div>
                    <div className="p-4">
                        <GraficoBarras
                            etiquetas={etiquetasHoras}
                            valores={valoresHoras}
                            etiquetaSerie="Ordenes"
                        />
                    </div>
                </div>

                <div className="bg-white rounded-[10px] shadow-xs border border-slate-300 overflow-hidden">
                    <div className="px-4 py-3 border-b border-slate-200 bg-slate-50">
                        <h3 className="text-xs font-mono font-semibold uppercase text-slate-700">Ordenes por estado</h3>
                    </div>
                    <div className="overflow-x-auto">
                        <table className="w-full text-left border-collapse">
                            <thead className="bg-slate-50 border-b border-slate-200 text-slate-700 text-xs uppercase font-mono font-semibold">
                                <tr>
                                    <th className="p-3">Estado actual</th>
                                    <th className="p-3 text-right">Ordenes</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-200 text-sm">
                                {estadosLista.length === 0 ? (
                                    <tr>
                                        <td colSpan="2" className="text-center p-6 text-slate-500 font-mono text-xs">
                                            Sin datos registrados en este rango.
                                        </td>
                                    </tr>
                                ) : (
                                    estadosLista.map(([estado, cantidad]) => (
                                        <tr key={estado} className="hover:bg-slate-50 transition-colors">
                                            <td className="p-3 font-mono text-black text-xs">{estado}</td>
                                            <td className="p-3 font-mono font-semibold text-black text-xs text-right">{cantidad}</td>
                                        </tr>
                                    ))
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="bg-white rounded-[10px] shadow-xs border border-slate-300 overflow-hidden">
                    <div className="px-4 py-3 border-b border-slate-200 bg-slate-50">
                        <h3 className="text-xs font-mono font-semibold uppercase text-slate-700">Tiempo por orden cerrada</h3>
                    </div>
                    <div className="p-4">
                        <GraficoBarras
                            etiquetas={etiquetasTiempos}
                            valores={valoresTiempos}
                            etiquetaSerie="Duracion"
                            sufijo=" min"
                            textoVacio="Sin ordenes cerradas disponibles en este rango."
                        />
                    </div>
                </div>

                <div className="bg-white rounded-[10px] shadow-xs border border-slate-300 overflow-hidden">
                    <div className="px-4 py-3 border-b border-slate-200 bg-slate-50">
                        <h3 className="text-xs font-mono font-semibold uppercase text-slate-700">Trabajos mas solicitados</h3>
                    </div>
                    <div className="overflow-x-auto">
                        <table className="w-full text-left border-collapse">
                            <thead className="bg-slate-50 border-b border-slate-200 text-slate-700 text-xs uppercase font-mono font-semibold">
                                <tr>
                                    <th className="p-3">Descripcion</th>
                                    <th className="p-3 text-right">Ordenes</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-200 text-sm">
                                {topServicios.length === 0 ? (
                                    <tr>
                                        <td colSpan="2" className="text-center p-6 text-slate-500 font-mono text-xs">
                                            Sin datos registrados en este rango.
                                        </td>
                                    </tr>
                                ) : (
                                    topServicios.map((item, idx) => (
                                        <tr key={idx} className="hover:bg-slate-50 transition-colors">
                                            <td className="p-3 font-mono text-black text-xs">{item.servicio}</td>
                                            <td className="p-3 font-mono font-semibold text-black text-xs text-right">{item.cantidad}</td>
                                        </tr>
                                    ))
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>

            <TablaEventosAuditoria eventos={eventos} duracionPorOrden={duracionPorOrden} />
        </div>
    );
}
