// Honest 404 for the catch-all route (`*`). Same cyber aesthetic as the rest
// of the UI; states plainly that the requested path does not exist and links
// back home. No invented content.
import React from 'react';
import { Link, useLocation } from 'react-router-dom';

export const NotFoundScreen: React.FC = () => {
  const location = useLocation();

  return (
    <main className="mx-auto w-full max-w-6xl px-4 sm:px-6 lg:px-8 pt-8 sm:pt-10 pb-12 flex-1">
      <div data-reveal className="rounded-lg border border-[#1b1f29] bg-[#10141c] shadow-card px-6 py-14 text-center">
        <p className="text-4xl sm:text-5xl font-semibold tracking-tight text-[#60a7bf]">
          404
        </p>
        <p className="mt-4 font-mono text-sm font-bold tracking-wider text-[#e1e1e1]">
          RUTA NO ENCONTRADA
        </p>
        <p className="mt-2 break-all font-mono text-[11px] text-[#879299]">
          <span className="text-[#60a7bf]">&gt;</span> {location.pathname} NO EXISTE EN ESTE SERVIDOR
        </p>
        <Link
          to="/"
          className="mt-6 inline-flex items-center gap-2 rounded border border-[#242936] bg-[#141821] px-4 py-2 font-mono text-xs font-semibold tracking-wider text-[#bdc8cf] transition-all duration-350 ease-elegant hover:border-[#60a7bf] hover:text-[#8cc6dd] hover:shadow-card-hover"
        >
          <span>&lt;</span> VOLVER AL INICIO
        </Link>
      </div>
    </main>
  );
};
