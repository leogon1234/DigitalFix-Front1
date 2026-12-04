import { useState, useEffect } from 'react';
import ModalDetalleEvento, { formatearAccionEvento } from './ModalDetalleEvento';

const POR_PAGINA = 10;

export default function TablaEventosAuditoria({ eventos = [], duracionPorOrden = {} }) {
    const [filtroTexto, setFiltroTexto] = useState('');
    const [filtroEstado, setFiltroEstado] = useState('TODOS');
    const [filtroFecha, setFiltroFecha] = useState('');
    const [pagina, setPagina] = useState(1);
    const [eventoSeleccionado, setEventoSeleccionado] = useState(null);

    const eventosFiltrados = eventos.filter((ev) => {
        const q = filtroTexto.trim().toLowerCase();
        const coincideTexto = !q ||
            String(ev.ordenId || '').includes(q) ||
            (ev.actorEmail || '').toLowerCase().includes(q) ||
            formatearAccionEvento(ev).toLowerCase().includes(q);

        const estadoNormalizado = (ev.estado || '').replace('Ó', 'O').toUpperCase();
        const coincideEstado = filtroEstado === 'TODOS' || estadoNormalizado === filtroEstado;

        const fecha = ev.fechaEvento ? ev.fechaEvento.split('T')[0] : '';
        const coincideFecha = !filtroFecha || fecha === filtroFecha;

        return coincideTexto && coincideEstado && coincideFecha;
    });

    const totalPaginas = Math.max(1, Math.ceil(eventosFiltrados.length / POR_PAGINA));

    useEffect(() => {
        setPagina(1);
    }, [filtroTexto, filtroEstado, filtroFecha, eventos.length]);

    const inicio = (pagina - 1) * POR_PAGINA;
    const eventosPagina = eventosFiltrados.slice(inicio, inicio + POR_PAGINA);

    const duracionSeleccionada = eventoSeleccionado
        ? duracionPorOrden[eventoSeleccionado.ordenId] ?? null
        : null;

    return (
        <>
            <div className="bg-white rounded-[10px] shadow-xs border border-slate-300 overflow-hidden">
                <div className="px-4 py-3 border-b border-slate-200 bg-slate-50 flex flex-col lg:flex-row lg:items-center justify-between gap-3">
                    <h3 className="text-xs font-mono font-semibold uppercase text-slate-700">
                        Historial de eventos ({eventosFiltrados.length})
                    </h3>
                    <div className="flex flex-col sm:flex-row gap-2">
                        <input
                            type="text"
                            placeholder="Buscar orden o usuario..."
                            value={filtroTexto}
                            onChange={(e) => setFiltroTexto(e.target.value)}
                            className="border border-slate-300 rounded-[10px] px-3 py-1.5 text-xs font-mono bg-white focus:outline-none focus:ring-1 focus:ring-slate-900 sm:w-52"/>
                        <select
                            value={filtroEstado}
                            onChange={(e) => setFiltroEstado(e.target.value)}
                            className="border border-slate-300 rounded-[10px] px-3 py-1.5 text-xs font-mono bg-white focus:outline-none focus:ring-1 focus:ring-slate-900"
                        >
                            <option value="TODOS">Todos los estados</option>
                            <option value="CREADA">Creada</option>
                            <option value="ASIGNADA">Asignada</option>
                            <option value="EN_DESPLAZAMIENTO">En desplazamiento</option>
                            <option value="EN_EJECUCION">En ejecucion</option>
                            <option value="CERRADA">Cerrada</option>
                            <option value="CANCELADA">Cancelada</option>
                        </select>
                        <input
                            type="date"
                            value={filtroFecha}
                            onChange={(e) => setFiltroFecha(e.target.value)}
                            className="border border-slate-300 rounded-[10px] px-3 py-1.5 text-xs font-mono bg-white focus:outline-none focus:ring-1 focus:ring-slate-900"/>
                    </div>
                </div>

                <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                        <thead className="bg-slate-50 border-b border-slate-200 text-slate-700 text-xs uppercase font-mono font-semibold">
                            <tr>
                                <th className="p-3">Orden</th>
                                <th className="p-3">Accion realizada</th>
                                <th className="p-3">Usuario</th>
                                <th className="p-3">Fecha</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-200 text-sm">
                            {eventosPagina.length === 0 ? (
                                <tr>
                                    <td colSpan="4" className="text-center p-6 text-slate-500 font-mono text-xs">
                                        No hay eventos para mostrar.
                                    </td>
                                </tr>
                            ) : (
                                eventosPagina.map((ev) => (
                                    <tr
                                        key={ev.id || ev.eventId}
                                        onClick={() => setEventoSeleccionado(ev)}
                                        className="hover:bg-slate-100 transition-colors cursor-pointer"
                                    >
                                        <td className="p-3 font-mono font-bold text-black text-xs">#{ev.ordenId}</td>
                                        <td className="p-3 font-mono text-black text-xs">{formatearAccionEvento(ev)}</td>
                                        <td className="p-3 font-mono text-slate-700 text-xs">{ev.actorEmail || 'sistema'}</td>
                                        <td className="p-3 font-mono text-slate-500 text-xs whitespace-nowrap">
                                            {ev.fechaEvento ? ev.fechaEvento.replace('T', ' ').slice(0, 19) : '-'}
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>

                {totalPaginas > 1 && (
                    <div className="px-4 py-3 border-t border-slate-200 bg-slate-50 flex items-center justify-between text-xs font-mono text-slate-700">
                        <span>Pagina {pagina} de {totalPaginas}</span>
                        <div className="flex gap-2">
                            <button
                                onClick={() => setPagina((p) => Math.max(1, p - 1))}
                                disabled={pagina === 1}
                                className="px-3 py-1 rounded-[10px] border border-slate-300 bg-white hover:bg-slate-100 disabled:opacity-40">
                                Anterior
                            </button>
                            <button
                                onClick={() => setPagina((p) => Math.min(totalPaginas, p + 1))}
                                disabled={pagina === totalPaginas}
                                className="px-3 py-1 rounded-[10px] border border-slate-300 bg-white hover:bg-slate-100 disabled:opacity-40" >
                                Siguiente
                            </button>
                        </div>
                    </div>
                )}
            </div>

            <ModalDetalleEvento
                evento={eventoSeleccionado}
                duracionMinutos={duracionSeleccionada}
                onCerrar={() => setEventoSeleccionado(null)}
            />
        </>
    );
}
