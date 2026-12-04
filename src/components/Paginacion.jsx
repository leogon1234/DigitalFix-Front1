export default function Paginacion({ pagina, totalPaginas, onCambiarPagina }) {
    if (totalPaginas <= 1) return null;

    return (
        <div className="mt-4 px-4 py-3 rounded-[10px] border border-slate-300 bg-white flex items-center justify-between text-xs font-mono text-slate-700">
            <span>Pagina {pagina} de {totalPaginas}</span>
            <div className="flex gap-2">
                <button
                    type="button"
                    onClick={() => onCambiarPagina(Math.max(1, pagina - 1))}
                    disabled={pagina === 1}
                    className="px-3 py-1 rounded-[10px] border border-slate-300 bg-white hover:bg-slate-100 disabled:opacity-40">
                    Anterior
                </button>
                <button
                    type="button"
                    onClick={() => onCambiarPagina(Math.min(totalPaginas, pagina + 1))}
                    disabled={pagina === totalPaginas}
                    className="px-3 py-1 rounded-[10px] border border-slate-300 bg-white hover:bg-slate-100 disabled:opacity-40">
                    Siguiente
                </button>
            </div>
        </div>
    );
}
