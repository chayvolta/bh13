/**
 * GovFooter — Pie de página institucional estilo Gobierno de México.
 *
 * - Visible en todos los tamaños de pantalla (PC y mobile).
 * - Fondo `bg-[#9D2449]` (vino oscuro).
 * - 4 columnas en desktop, 1 columna en mobile (grid responsivo).
 * - Columnas: logo gob.mx, Enlaces, "¿Qué es gob.mx?", Redes sociales + Denuncia + 079.
 * - Todos los enlaces abren en ventana nueva (`target="_blank"`).
 * - Reemplaza al anterior `footer.png`.
 */
export default function GovFooter() {
  return (
    <footer className="main-footer bg-[#9D2449] text-white/80 text-sm">
      <div className="container mx-auto px-4 py-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          <div className="logo-footer">
            <img
              src="https://framework-gb.cdn.gob.mx/gobmx/img/logo_blanco.svg"
              alt="logo gobierno de méxico"
              className="max-w-[50%] h-auto"
            />
          </div>

          <div>
            <input id="toggle1" type="checkbox" className="hidden" />
            <label htmlFor="toggle1">
              <h5 className="font-bold text-white mb-2 text-base">Enlaces</h5>
            </label>
            <ul className="space-y-1">
              <li><a href="https://data.buengobierno.gob.mx/" target="_blank" rel="noopener" className="text-white/60 hover:text-white transition text-xs">Datos abiertos de la SABG</a></li>
              <li><a href="http://www.ordenjuridico.gob.mx" target="_blank" rel="noopener" className="text-white/60 hover:text-white transition text-xs">Marco Jurídico</a></li>
              <li><a href="https://consultapublicamx.plataformadetransparencia.org.mx/vut-web/faces/view/consultaPublica.xhtml#inicio" target="_blank" rel="noopener" className="text-white/60 hover:text-white transition text-xs">Plataforma Nacional de Transparencia</a></li>
              <li><a href="https://transparencia.gob.mx" target="_blank" rel="noopener" className="text-white/60 hover:text-white transition text-xs">Transparencia para el pueblo</a></li>
              <li><a href="https://alertadores.buengobierno.gob.mx/" target="_blank" rel="noopener" className="text-white/60 hover:text-white transition text-xs">Alerta</a></li>
            </ul>
          </div>

          <div>
            <input id="toggle2" type="checkbox" className="hidden" />
            <label htmlFor="toggle2">
              <h5 className="font-bold text-white mb-2 text-base">¿Qué es gob.mx?</h5>
            </label>
            <ul className="space-y-1">
              <li><p className="text-xs text-white/60">Es el portal único de trámites, información y participación ciudadana. <a href="https://www.gob.mx/que-es-gobmx" className="text-[#81A9FF] hover:underline">Leer más</a></p></li>
              <li><a href="https://datos.gob.mx" target="_blank" rel="noopener" className="text-white/60 hover:text-white transition text-xs">Portal de datos abiertos</a></li>
              <li><a href="https://www.gob.mx/accesibilidad" target="_blank" rel="noopener" className="text-white/60 hover:text-white transition text-xs">Declaración de accesibilidad</a></li>
              <li><a href="https://www.gob.mx/terminos" target="_blank" rel="noopener" className="text-white/60 hover:text-white transition text-xs">Términos y Condiciones</a></li>
            </ul>
          </div>

          <div>
            <h5 className="link-a mb-2">
              <a className="text-white font-bold text-base" id="SIDEC" href="https://sidec.buengobierno.gob.mx/#!/" target="_blank" rel="sidec">Denuncia contra servidores públicos</a>
            </h5>
            <span className="block text-xs text-white/60 mb-2">Síguenos en</span>
            <ul className="flex gap-2 mb-3">
              <li><a id="Facebook" href="https://www.facebook.com/gobmexico" target="_blank" rel="noopener" title="Facebook"><img alt="Facebook" src="https://framework-gb.cdn.gob.mx/landing/img/facebook.png" className="w-6 h-6" /></a></li>
              <li><a id="Twitter" href="https://twitter.com/GobiernoMX" target="_blank" rel="noopener" title="Twitter"><img alt="Twitter" src="https://framework-gb.cdn.gob.mx/landing/img/twitter.png" className="w-6 h-6" /></a></li>
              <li><a id="Instagram" href="https://www.instagram.com/gobmexico/" target="_blank" rel="noopener" title="Instagram"><img alt="Instagram" src="https://framework-gb.cdn.gob.mx/landing/img/instagram.png" className="w-6 h-6" /></a></li>
              <li><a id="Youtube" href="https://www.youtube.com/@gobiernodemexico" target="_blank" rel="noopener" title="Youtube"><img alt="Youtube" src="https://framework-gb.cdn.gob.mx/landing/img/youtube.png" className="w-6 h-6" /></a></li>
            </ul>
            <a href="tel:+079" target="_blank">
              <img src="https://framework-gb.cdn.gob.mx/gobmx/img/079.png" alt="logo 079" className="max-w-[80px] h-auto" />
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}
