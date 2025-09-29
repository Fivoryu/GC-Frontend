import React from 'react';

const Footer: React.FC = () => {
  return (
    <footer className="bg-white border-t border-secondary-200 px-6 py-4">
      <div className="flex justify-between items-center">
        <p className="text-secondary-600 text-sm">
          © 2025 Gestión de Condominios. Todos los derechos reservados.
        </p>
        <div className="flex space-x-4">
          <a href="#" className="text-secondary-600 hover:text-secondary-800 text-sm">Privacidad</a>
          <a href="#" className="text-secondary-600 hover:text-secondary-800 text-sm">Términos</a>
          <a href="#" className="text-secondary-600 hover:text-secondary-800 text-sm">Soporte</a>
        </div>
      </div>
    </footer>
  );
};

export default Footer;