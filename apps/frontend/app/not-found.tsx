import Link from 'next/link';

export default function NotFound() {
  return (
    <div className="min-h-screen bg-[#0B0D11] text-white flex items-center justify-center px-4 sm:px-6">
      <div className="w-full max-w-lg">
        <p className="font-mono text-sm text-[#A3ABB8] mb-4">Error 404</p>
        <h1 className="font-display text-[40px] sm:text-[52px] text-[#E8EAEE] mb-4">
          Página no encontrada
        </h1>
        <p className="text-[#A3ABB8] text-base leading-relaxed mb-8">
          La ruta no existe o la operación que buscas no forma parte de los datos de ejemplo.
          Revisa el ID o vuelve a una de las secciones principales.
        </p>

        <div className="terminal rounded-[10px] p-4 mb-8 space-y-1">
          {[
            { k: 'Ruta',       v: 'no resuelta' },
            { k: 'Sugerencia', v: 'revisa el ID de la operación' },
          ].map(l => (
            <div key={l.k} className="flex gap-3 text-[13px] font-mono">
              <span className="text-[#A3ABB8] w-24 shrink-0">{l.k}</span>
              <span className="text-[#E8EAEE]">{l.v}</span>
            </div>
          ))}
        </div>

        <div className="flex flex-wrap gap-3">
          <Link href="/" className="btn-primary">Ir al inicio</Link>
          <Link href="/trades" className="btn-secondary">Ver operaciones</Link>
        </div>
      </div>
    </div>
  );
}
