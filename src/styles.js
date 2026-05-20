const PLUGIN_STYLES = `
    --iot-bg = var(--card,          hsl(var(--background, 0 0% 100%)));
    .iot-btn {
      background-color: var(--iot-bg);
    }
`;

// Coloration and style variables
export function ensureStyles() {
    if (document.getElementById('tofu-plugin-css')) return;
    const style = document.createElement('style');
    style.id = 'tofu-plugin-css';
    style.textContent = PLUGIN_STYLES;
    document.head.appendChild(style);
}

// Icons
export function loadFontAwesome() {
    const linkId = 'font-awesome-cdn';
    if (!document.getElementById(linkId)) {
        const link = document.createElement('link');
        link.id = linkId;
        link.rel = 'stylesheet';
        link.href = 'https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.5.1/css/all.min.css';
        document.head.appendChild(link);
    }
}