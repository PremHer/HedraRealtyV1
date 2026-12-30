import { useCallback, useEffect, useRef, useState } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import { Menu } from 'lucide-react';
import { Sidebar } from './Sidebar';

export function MainLayout() {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const menuButtonRef = useRef<HTMLButtonElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);
  const { pathname } = useLocation();

  const closeMenu = useCallback(() => setIsMenuOpen(false), []);

  // El scroll vive en este contenedor, no en window: volver arriba al cambiar de página
  useEffect(() => {
    contentRef.current?.scrollTo(0, 0);
  }, [pathname]);

  useEffect(() => {
    if (!isMenuOpen) return;

    const menuButton = menuButtonRef.current;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') closeMenu();
    };
    // Al pasar a escritorio (p. ej. girar una tablet) el menú deja de ser un cajón
    const desktop = window.matchMedia('(min-width: 1024px)');

    window.addEventListener('keydown', handleKeyDown);
    desktop.addEventListener('change', closeMenu);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      desktop.removeEventListener('change', closeMenu);
      menuButton?.focus();
    };
  }, [isMenuOpen, closeMenu]);

  return (
    <div className="flex h-dvh overflow-hidden">
      <Sidebar isOpen={isMenuOpen} onClose={closeMenu} />
      <div className="flex-1 min-w-0 flex flex-col" inert={isMenuOpen}>
        {/* Barra superior (móvil y tablet) */}
        <div className="lg:hidden flex-shrink-0 bg-gray-900 text-white pt-[env(safe-area-inset-top)]">
          <div className="flex items-center gap-2 h-14 px-2">
            <button
              ref={menuButtonRef}
              type="button"
              onClick={() => setIsMenuOpen(true)}
              aria-label="Abrir menú"
              aria-expanded={isMenuOpen}
              aria-controls="menu-principal"
              className="p-2.5 rounded-lg hover:bg-gray-800 transition"
            >
              <Menu className="w-6 h-6" />
            </button>
            <span className="font-bold">Hedra Realty</span>
          </div>
        </div>

        <div
          ref={contentRef}
          className="flex-1 min-h-0 overflow-y-auto bg-gray-50 pb-[env(safe-area-inset-bottom)]"
        >
          <Outlet />
        </div>
      </div>
    </div>
  );
}
