/* eslint-disable linebreak-style */
/*
 * Title: Not Found Handler
 * Description: Handle Not Found Request Response
 * Author: Puspita Baidya
 * Date: 28/05/2026
 */
// module scaffolding
const handler = {};
handler.notFoundHandler = (requestProperties, callback) => {
    callback(404, { message: 'Not Found' });
};
module.exports = handler;
