### Plugin documentation

This is a plug and play tool for iot devices and downtime management.

Devices will be saved in a json inside the data folder.

Requires no further installation. Runs as plug and play.

Refer to the initial wiki plugin documentation for further information

## Development

If you want to work on this plugin in your own environment, consider adding this to the app.js in the server folder.
I replaced it with the code on line 162 and following. It will make your life easier.

```javascript
app.get(/^\/plugins\/([^\/]+)\/src\/(.+)$/, fileReadLimiter, (req, res) => {
    // Express mappt die RegEx-Capture-Groups automatisch in das numerische req.params Array:
    // ([^\/]+) -> Erste Klammer  -> req.params[0] (die pluginId)
    // (.+)      -> Zweite Klammer -> req.params[1] (der restliche Dateipfad)
    const pluginId = req.params[0];
    const fileName = req.params[1];

    if (!pluginLoader.isEnabled(pluginId)) {
        return res.status(404).type('application/javascript').send('// Plugin not enabled\n');
    }

    const uiRoot = pluginLoader.getUiRoot(pluginId);
    if (!uiRoot) {
        return res.status(404).type('application/javascript').send('// UI root not found\n');
    }

    if (!fileName.endsWith('.js')) {
        return res.status(403).send('Access denied. Only JS files allowed.');
    }

    const filePath = path.join('src', fileName);

    res.setHeader('Content-Type', 'application/javascript; charset=utf-8');
    res.setHeader('Cache-Control', 'no-cache');

    res.sendFile(filePath, { root: uiRoot }, (err) => {
        if (err) {
            res.status(404).type('application/javascript').send(`// File src/${fileName} not found\n`);
        }
    });
});

if (process.env.NODE_ENV === 'production') {
    app.use(fileReadLimiter, (req, res, next) => {
        if (req.method !== 'GET' && req.method !== 'HEAD') return next();
        res.sendFile(path.join(nextDist, 'index.html'));
    });
} else {
    app.use(fileReadLimiter, (req, res, next) => {
        if (req.method !== 'GET' && req.method !== 'HEAD') return next();
        next();
    });
}
```