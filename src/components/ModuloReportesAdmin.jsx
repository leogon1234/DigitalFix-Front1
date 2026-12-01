import { useState, useEffect } from 'react';
import { useMsal } from '@azure/msal-react';
import { RefreshCw, Clock, CheckCircle2, PlusCircle } from 'lucide-react';
import { auditApi, reportApi } from '../services/api';
import TarjetaMetrica from './TarjetaMetrica';

export default function ModuloReportesAdmin() {
    const { instance } = useMsal();

    const [rango, setRango] = useState('last24h');
    const [kpis, setKpis] = useState(null);
    const [topServicios, setTopServicios] = useState([]);
    const [eventos, setEventos] = useState([]);
    const [filtroTexto, setFiltroTexto] = useState('');
    const [cargando, setCargando] = useState(false);
    const cargarReportes = async (rangoSeleccionado = rango) => {
        setCargando(true);
        try {
            const [resKpis, resTop, resAudit] = await Promise.allSettled([
                reportApi.getKpis(instance, rangoSeleccionado),
                reportApi.getTopServices(instance, rangoSeleccionado),
                auditApi.getAll(instance)]);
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



    const eventosFiltrados = eventos.filter((ev) => {
        if (!filtroTexto.trim()) return true;
        const q = filtroTexto.toLowerCase();
        return (
            String(ev.ordenId || '').includes(q) ||
            (ev.actorEmail || '').toLowerCase().includes(q) ||
            (ev.tipoEvento || '').toLowerCase().includes(q)
        );
    });



    return (
        <div className="flex flex-col gap-6">
            <div className="bg-white p-4 rounded-[10px] border border-slate-300 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="flex items-center gap-3">
                    <label className="text-xs font-mono font-semibold text-slate-700">Rango de tiempo</label>
                    <select value={rango} onChange={(e) => setRango(e.target.value)} className="border border-slate-300 rounded-[10px] px-3 py-1.5 text-xs font-mono bg-white focus:outline-none focus:ring-1 focus:ring-slate-900">
                        <option value="last24h">Ultimas 24 horas</option>
                        <option value="last7d">Ultimos 7 dias</option>
                        <option value="last30d">Ultimos 30 dias</option>
                    </select>
                </div>

                <button onClick={() => cargarReportes(rango)} disabled={cargando} className="flex items-center gap-1.5 text-xs text-slate-700 hover:text-slate-900 font-mono px-3 py-1.5 rounded-[10px] border border-slate-300 hover:bg-slate-50 transition-all self-start sm:self-auto">
                    <RefreshCw size={13} className={cargando ? 'animate-spin' : ''} />
                    Actualizar
                </button>
            </div>



            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <TarjetaMetrica titulo="Ordenes Creadas" valor={kpis?.totalOrdenesCreadas ?? 0}
                    icono={PlusCircle}/>
                <TarjetaMetrica titulo="Ordenes Cerradas" valor={kpis?.totalOrdenesCerradas ?? 0}
                    icono={CheckCircle2}/>
                <TarjetaMetrica
                    titulo="Promedio Resolucion en min" valor={kpis?.tiempoPromedioResolucionMinutos ?? 0}   icono={Clock} />
            </div>



            <div className="bg-white rounded-[10px] shadow-xs border border-slate-300 overflow-hidden">
                <div className="px-4 py-3 border-b border-slate-200 bg-slate-50">
                    <h3 className="text-xs font-mono font-semibold uppercase text-slate-700">Servicios mas solicitados</h3>
                </div>
                <table className="w-full text-left border-collapse">
                    <thead className="bg-slate-50 border-b border-slate-200 text-slate-700 text-xs uppercase font-mono font-semibold">
                        <tr>
                            <th className="p-3">Servicio</th>
                            <th className="p-3 text-right">Cantidad</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-200 text-sm">
                        {topServicios.length === 0 ? (
                            <tr>
                                <td colSpan="2" className="text-center p-6 text-slate-500 font-mono text-xs">
                                    Sin datos registrados en este rango.
                                </td>
                            </tr> ) : (topServicios.map((item, idx) => (
                                <tr key={idx} className="hover:bg-slate-50 transition-colors">
                                    <td className="p-3 font-mono text-black text-xs">{item.servicio}</td>
                                    <td className="p-3 font-mono font-semibold text-black text-xs text-right">{item.cantidad}</td>
                                </tr>
                            ))
                        )}
                    </tbody>
                </table>
            </div>


            <div className="bg-white rounded-[10px] shadow-xs border border-slate-300 overflow-hidden">
                <div className="px-4 py-3 border-b border-slate-200 bg-slate-50 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <h3 className="text-xs font-mono font-semibold uppercase text-slate-700">Historial de eventos</h3>
                    <input type="text"  placeholder="Buscar por orden o usuario..."  value={filtroTexto}   onChange={(e) => setFiltroTexto(e.target.value)}
                        className="border border-slate-300 rounded-[10px] px-3 py-1.5 text-xs font-mono bg-white focus:outline-none focus:ring-1 focus:ring-slate-900 sm:w-64" />
                </div>
                <table className="w-full text-left border-collapse">
                    <thead className="bg-slate-50 border-b border-slate-200 text-slate-700 text-xs uppercase font-mono font-semibold">
                        <tr>
                            <th className="p-3">Orden</th>
                            <th className="p-3">Accion</th>
                            <th className="p-3">Estado</th>
                            <th className="p-3">Usuario</th>
                            <th className="p-3">Fecha</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-200 text-sm">
                        {eventosFiltrados.length === 0 ? (
                            <tr>
                                <td colSpan="5" className="text-center p-6 text-slate-500 font-mono text-xs">
                                    No hay eventos para mostrar.
                                </td>
                            </tr>
                        ) : (
                            eventosFiltrados.slice(0, 30).map((ev) => (
                                <tr key={ev.id || ev.eventId} className="hover:bg-slate-50 transition-colors">
                                    <td className="p-3 font-mono font-bold text-black text-xs">#{ev.ordenId}</td>
                                    <td className="p-3 font-mono text-black text-xs">{ev.tipoEvento}</td>
                                    <td className="p-3 font-mono text-black text-xs">{ev.estado}</td>
                                    <td className="p-3 font-mono text-slate-700 text-xs">{ev.actorEmail || 'sistema'}</td>
                                    <td className="p-3 font-mono text-slate-500 text-xs">
                                        {ev.fechaEvento ? ev.fechaEvento.replace('T', ' ').slice(0, 19) : '-'}
                                    </td>
                                </tr>
                            ))
                        )}
                    </tbody>
                </table>
            </div>
        </div>
    );
}
