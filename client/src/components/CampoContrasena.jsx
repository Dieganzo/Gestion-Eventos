import React, { useState } from 'react';

function CampoContrasena({ id, className = '', disabled, ...propiedades }) {
  const [visible, setVisible] = useState(false);
  const etiqueta = visible ? 'Ocultar contrasena' : 'Mostrar contrasena';

  return (
    <div className="relative">
      <input
        {...propiedades}
        id={id}
        type={visible ? 'text' : 'password'}
        disabled={disabled}
        className={`${className} !pr-12`}
      />
      <button
        type="button"
        onClick={() => setVisible((actual) => !actual)}
        disabled={disabled}
        aria-label={etiqueta}
        aria-controls={id}
        aria-pressed={visible}
        title={etiqueta}
        className="!absolute right-1 top-1/2 inline-flex !m-0 !h-10 !w-10 -translate-y-1/2 items-center justify-center !rounded-md !border-0 !bg-transparent !p-0 !text-zinc-400 transition-colors hover:!text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#B11226] disabled:opacity-50"
      >
        <svg
          width="20"
          height="20"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12Z" />
          <circle cx="12" cy="12" r="3" />
          {!visible && <path d="m3 3 18 18" />}
        </svg>
      </button>
    </div>
  );
}

export default CampoContrasena;
