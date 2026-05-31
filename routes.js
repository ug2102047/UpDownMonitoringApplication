/* eslint-disable linebreak-style */
/*
 * Title: Routes
 * Description: Application Routing
 * Author: Puspita Baidya
 * Date: 28/05/2026
 */
const { sampleHandler } = require('./handelers/routeHandelers/sampleHandelers');
const { userHandler } = require('./handelers/routeHandelers/userHandler');
const { tokenHandler } = require('./handelers/routeHandelers/tokenHandeler');
const { checkHandler } = require('./handelers/routeHandelers/checkHandeler');

const routes = {
    sample: sampleHandler,
    user: userHandler,
    token: tokenHandler,
    check: checkHandler,
};
module.exports = routes;
