/*
 * Title: Token Handler
 * Description: Handle Token related routes
 * Author: Generated
 * Date: 29/05/2026
 */

// module scaffolding
const handler = {};
const { hash, createRandomString, parseJSON } = require('../../helpers/utilities');
const data = require('../../lib/data');

const normalizeString = (value) => {
    if (typeof value === 'string' && value.trim().length > 0) {
        return value.trim();
    }

    return false;
};

const normalizeId = (value) => {
    if (typeof value === 'string' && value.trim().length === 20) {
        return value.trim();
    }

    return false;
};

const normalizePhone = (value) => {
    if (typeof value === 'string' && value.trim().length === 11) {
        return value.trim();
    }

    return false;
};

// token handler
handler.tokenHandler = (requestProperties, callback) => {
    const acceptedMethods = ['get', 'post', 'put', 'delete'];

    if (acceptedMethods.indexOf(requestProperties.method) > -1) {
        handler._token[requestProperties.method](requestProperties, callback);
    } else {
        callback(405);
    }
};

// token object
handler._token = {};

handler._token.post = (requestProperties, callback) => {
    const phone = normalizePhone(requestProperties.body.phone);
    const password = normalizeString(requestProperties.body.password);
    if (phone && password) {
        data.read('users', phone, (err, u) => {
            if (!err && u) {
                const user = parseJSON(u);
                const hashedPassword = hash(password);
                if (hashedPassword === user.password) {
                    const tokenId = createRandomString(20);
                    const expires = Date.now() + 60 * 60 * 1000;
                    const tokenObject = {
                        phone,
                        id: tokenId,
                        expires,
                    };
                    data.create('tokens', tokenId, tokenObject, (err2) => {
                        if (!err2) {
                            callback(200, tokenObject);
                        } else {
                            callback(500, {
                                error: 'There was a problem in the server side',
                            });
                        }
                    });
                } else {
                    callback(400, {
                        error: 'Invalid phone or password',
                    });
                }
            } else {
                callback(400, {
                    error: 'Invalid phone or password',
                });
            }
        });
    } else {
        callback(400, {
            error: 'You have a problem in your request',
        });
    }
};

handler._token.get = (requestProperties, callback) => {
    // check the id is valid
    const id = normalizeId(requestProperties.queryStringObject.id);
    if (id) {
        // lookup token
        data.read('tokens', id, (err, tokenData) => {
            const token = parseJSON(tokenData);
            if (!err && token) {
                callback(200, token);
            } else {
                callback(404, {
                    error: 'Requested token not found',
                });
            }
        });
    } else {
        callback(400, {
            error: 'Requested token id is not found',
        });
    }
};
handler._token.put = (requestProperties, callback) => {
    const id = normalizeId(requestProperties.body.id);
    const extendValue = requestProperties.body.extend;
    const extend = extendValue === true || extendValue === 'true';
    if (id && extend) {
        data.read('tokens', id, (err, tokenData) => {
            const tokenObject = parseJSON(tokenData);
            if (tokenObject.expires > Date.now()) {
                tokenObject.expires = Date.now() + 60 * 60 * 1000;
                // store the new updates
                data.update('tokens', id, tokenObject, (err2) => {
                    if (!err2) {
                        callback(200);
                    } else {
                        callback(500, {
                            error: 'There was a problem in the server side',
                        });
                    }
                });
            } else {
                callback(400, {
                    error: 'Token already expired',
                });
            }
        });
    } else {
        callback(400, {
            error: 'There was a problem in your request',
        });
    }
};

handler._token.delete = (requestProperties, callback) => {
    const id = normalizeId(requestProperties.queryStringObject.id || requestProperties.body.id);

    if (id) {
        // lookup token
        data.read('tokens', id, (err, tokenData) => {
            if (!err && tokenData) {
                // delete token
                data.delete('tokens', id, (err2) => {
                    if (!err2) {
                        callback(200, {
                            message: 'Token was deleted successfully.',
                        });
                    } else {
                        callback(500, {
                            error: 'There was a problem in the server side',
                        });
                    }
                });
            } else {
                callback(404, {
                    error: 'Token not found',
                });
            }
        });
    } else {
        callback(400, {
            error: 'There was a problem in your request.',
        });
    }
};
handler._token.verifyToken = (id, phone, callback) => {
    // lookup the token
    data.read('tokens', id, (err, tokenData) => {
        if (!err && tokenData) {
            if (parseJSON(tokenData).phone === phone && parseJSON(tokenData).expires > Date.now()) {
                callback(true);
            } else {
                callback(false);
            }
        } else {
            callback(false);
        }
    });
};
module.exports = handler;
