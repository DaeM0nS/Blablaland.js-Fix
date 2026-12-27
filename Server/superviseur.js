/*
 * Lance le serveur dans un second processus, et le relance quand la console demande un redemarrage.
 */
const { spawn } = require('child_process');

const REDEMARRER = 42; // code de sortie du serveur pour un redemarrage

function lancer(script) {
    const enfant = spawn(process.execPath, [...process.execArgv, script, ...process.argv.slice(2)], {
        stdio: ['inherit', 'inherit', 'inherit', 'ipc'],
        env: { ...process.env, BBL_SUPERVISE: '1' }
    });
    const arreter = () => enfant.kill();
    process.on('SIGTERM', arreter);
    enfant.on('exit', (code, signal) => {
        process.off('SIGTERM', arreter);
        if (code != REDEMARRER) process.exit(signal ? 1 : code);
        console.log('-> Redemarrage du serveur...');
        lancer(script);
    });
}

module.exports = {
    REDEMARRER,
    demarrer(script) {
        // Ctrl+C arrive aussi au serveur : on attend simplement qu'il se ferme
        process.on('SIGINT', () => {});
        lancer(script);
    }
};
