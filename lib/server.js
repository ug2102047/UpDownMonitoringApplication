// Uptime Monitoring API
/*
 * Title : Server File
 * Description : Server related files
 * Author : Puspita Baidya
 * Date : 30/05/2026
 *
 */
// dependencies
const http = require('http');
const { handleReqRes } = require('../helpers/handelReqRes');
// const data = require('./lib/data');
// app object - module scaffolding
const server = {};

// configuration
server.config = {
    port: 3000,
};
// create server
server.createServer = () => {
    const createserver = http.createServer(server.handleReqRes);

    createserver.listen(server.config.port, () => {
        console.log(`server is listening on port ${server.config.port}`);
    });
};

// handle request response
server.handleReqRes = handleReqRes;
server.init = () => {
    server.createServer();
};

// export the module
module.exports = server;
