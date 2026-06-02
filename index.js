// Uptime Monitoring API
/*
 * Title : Project Startup File
 * Description : Initial file to start the node server and workers
 * Author : Puspita Baidya
 * Date : 27/05/2026
 *
 */
// dependencies
const server = require('./lib/server'); 
const workers = require('./lib/workers');
// app object - module scaffolding
const app = {};

app.init = () => {
    server.init();
    workers.init();
};

// execute
app.init();

module.exports = app;
