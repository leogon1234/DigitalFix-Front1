
export function formatearAccionEvento(ev) {
    const estado = (ev?.estado || '').replace('Ó', 'O').toUpperCase();
    if (estado === 'CREADA') return 'Creo la orden';
    if (estado === 'ASIGNADA') {
        return ev?.tecnicoAsignado ? `Asigno a ${ev.tecnicoAsignado}` : 'Asigno tecnico';
    }
    if (estado === 'EN_DESPLAZAMIENTO') return 'Salio a terreno';
    if (estado === 'EN_EJECUCION') return 'Inicio mantencion';
    if (estado === 'CERRADA') return 'Cerro la orden';
    if (estado === 'CANCELADA') return 'Cancelo la orden';
    return ev?.tipoEvento || '-';
}


export default function ModalDetalleEvento({ evento, duracionMinutos = null, onCerrar }) {
    if (!evento) return null;

    const fechaFormateada = evento.fechaEvento
        ? evento.fechaEvento.replace('T', ' ').slice(0, 19)
        : '-';

    return (
        <div
            onClick={onCerrar}
            className="fixed inset-0 bg-black/40 flex items-center justify-center p-4 z-50"
        >
            <div
                onClick={(e) => e.stopPropagation()}
                className="bg-white rounded-[10px] border border-slate-300 shadow-sm max-w-lg w-full overflow-hidden"
            >
                <div className="px-5 py-4 border-b border-slate-200 bg-slate-50 flex items-center justify-between">
                    <h3 className="text-sm font-mono font-bold text-slate-900">
                        Detalle de evento - Orden #{evento.ordenId}
                    </h3>
                    <button
                        onClick={onCerrar}
                        className="text-xs font-mono text-slate-700 hover:text-slate-900 px-3 py-1 rounded-[10px] border border-slate-300 hover:bg-slate-100 transition-all"
                    >
                        Cerrar
                    </button>
                </div>

                <div className="p-5 flex flex-col gap-3 text-xs font-mono">
                    <div className="grid grid-cols-2 gap-3 pb-3 border-b border-slate-200">
                        <div>
                            <span className="text-slate-500 block">Accion</span>
                            <span className="font-semibold text-black">{evento.tipoEvento || '-'}</span>
                        </div>
                        <div>
                            <span className="text-slate-500 block">Estado</span>
                            <span className="font-semibold text-black">{evento.estado || '-'}</span>
                        </div>
                    </div>

                    <div className="grid grid-cols-2 gap-3 pb-3 border-b border-slate-200">
                        <div>
                            <span className="text-slate-500 block">Usuario responsable</span>
                            <span className="text-black break-all">{evento.actorEmail || 'sistema'}</span>
                        </div>
                        <div>
                            <span className="text-slate-500 block">Tecnico asignado</span>
                            <span className="text-black">{evento.tecnicoAsignado || 'Sin asignar'}</span>
                        </div>
                    </div>

                    <div className="grid grid-cols-2 gap-3 pb-3 border-b border-slate-200">
                        <div>
                            <span className="text-slate-500 block">Cliente</span>
                            <span className="text-black">{evento.clienteNombre || '-'}</span>
                        </div>
                        <div>
                            <span className="text-slate-500 block">Correo cliente</span>
                            <span className="text-black break-all">{evento.clienteEmail || '-'}</span>
                        </div>
                    </div>

                    <div className="pb-3 border-b border-slate-200">
                        <span className="text-slate-500 block">Descripcion</span>
                        <span className="text-black">{evento.descripcion || '-'}</span>
                    </div>

                    <div className="grid grid-cols-2 gap-3 pb-3 border-b border-slate-200">
                        <div>
                            <span className="text-slate-500 block">Fecha</span>
                            <span className="text-black">{fechaFormateada}</span>
                        </div>
                        <div>
                            <span className="text-slate-500 block">Duracion total de la orden</span>
                            <span className="font-semibold text-black">
                                {duracionMinutos != null ? `${duracionMinutos} min` : 'En curso / Sin cierre'}
                            </span>
                        </div>
                    </div>

                    <div>
                        <span className="text-slate-500 block">Topico Kafka</span>
                        <span className="text-black">{evento.topicoOrigen || '-'}</span>
                    </div>

                    <div className="grid grid-cols-2 gap-3 pt-2 border-t border-slate-200 text-slate-500">
                        <div>
                            <span className="block">Particion / Offset</span>
                            <span className="text-black">
                                {evento.particion ?? '-'} / {evento.offsetKafka ?? '-'}
                            </span>
                        </div>
                        <div>
                            <span className="block">Event ID</span>
                            <span className="text-black break-all">{evento.eventId || '-'}</span>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
