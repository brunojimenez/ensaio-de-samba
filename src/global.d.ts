/* Lo que el navegador trae y TypeScript no conoce, o conoce con menos permisos. */

interface Window {
  /** Safari antiguo */
  webkitAudioContext?: typeof AudioContext;
  /** Solo existe cuando la página corre dentro de claude.ai */
  claude?: {
    use?(que: string): Promise<any> | undefined;
    hot?: any;
  };
}

interface Element {
  /** El navegador convierte el valor a texto: aria-pressed recibe true o false directamente */
  setAttribute(nombre: string, valor: string | number | boolean): void;
}
