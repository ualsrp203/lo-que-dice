// Botón de atrás de Android: vuelve a la pantalla anterior y solo sale desde el principio.
const app = window.Capacitor?.Plugins?.App;
app?.addListener('backButton', () => { if (!window.atras?.()) app.exitApp(); });
