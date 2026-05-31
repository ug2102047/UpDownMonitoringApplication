/* eslint-disable linebreak-style */
/*
 * Title: Sample Handler
 * Description: Handle Sample Request Response
 * Author: Puspita Baidya
 * Date: 28/05/2026
 */
// module scaffolding
const handler = {};
handler.sampleHandler = (requestProperties, callback) => {
    console.log(requestProperties);
    callback(200, {
        message: 'This is a sample url',
    });
};
module.exports = handler;
