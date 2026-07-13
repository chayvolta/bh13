import { Component } from 'react';
import PropTypes from 'prop-types';

/**
 * ErrorBoundary - Componente contenedor que captura cualquier error de JavaScript
 * en su árbol de componentes hijos (Principio de recuperación elegante "fail gracefully").
 * Evita que toda la aplicación se caiga y muestra una pantalla de fallback amigable.
 */
class ErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  /**
   * getDerivedStateFromError - Actualiza el estado para mostrar la interfaz de repuesto en el próximo renderizado.
   * 
   * @param {Error} error - El error capturado.
   * @returns {Object} Estado actualizado.
   */
  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  /**
   * componentDidCatch - Registra los detalles del error en consola o servicios de telemetría.
   * 
   * @param {Error} error - El error capturado.
   * @param {Object} errorInfo - Información adicional del componente sobre el error.
   */
  componentDidCatch(error, errorInfo) {
    console.error('Error capturado por el boundary:', error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex items-center justify-center bg-gray-50 px-4">
          <div className="text-center">
            <h1 className="text-2xl font-bold text-gray-900 mb-4">
              Algo salió mal
            </h1>
            <p className="text-gray-600 mb-6">
              Ha ocurrido un error inesperado. Por favor, recarga la página.
            </p>
            <button
              onClick={() => window.location.reload()}
              className="px-4 py-2 bg-primary text-white rounded-lg hover:bg-primary-light transition"
            >
              Recargar página
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}

ErrorBoundary.propTypes = {
  children: PropTypes.node.isRequired,
};

export default ErrorBoundary;
