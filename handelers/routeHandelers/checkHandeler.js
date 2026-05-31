/* eslint-disable linebreak-style */
/*
 * Title: Check Handler
 * Description: Handle user defined checks
 * Author: Generated
 * Date: 30/05/2026
 */

// dependencies
const data = require('../../lib/data');
const { parseJSON, createRandomString } = require('../../helpers/utilities');
const tokenHandler = require('./tokenHandeler');
const { maxChecks } = require('../../helpers/environments');

const normalizeId = (value) => {
    if (typeof value === 'string' && value.trim().length === 20) {
        return value.trim();
    }

    return false;
};
// module scaffolding
const handler = {};

handler.checkHandler = (requestProperties, callback) => {
    console.log('[check] handler entry', {
        method: requestProperties.method,
        path: requestProperties.path,
        trimmedPath: requestProperties.trimmedPath,
    });
    const acceptedMethods = ['get', 'post', 'put', 'delete'];

    if (acceptedMethods.indexOf(requestProperties.method) > -1) {
        handler._check[requestProperties.method](requestProperties, callback);
    } else {
        callback(405);
    }
};

handler._check = {};

// Create Check
handler._check.post = (requestProperties, callback) => {
    // validate inputs
    const protocol =
        typeof requestProperties.body.protocol === 'string'
        && ['http', 'https'].indexOf(requestProperties.body.protocol) > -1
            ? requestProperties.body.protocol
            : false;

    const url =
        typeof requestProperties.body.url === 'string'
        && requestProperties.body.url.trim().length > 0
            ? requestProperties.body.url
            : false;

    const method =
        typeof requestProperties.body.method === 'string'
        && ['GET', 'POST', 'PUT', 'DELETE'].indexOf(requestProperties.body.method) > -1
            ? requestProperties.body.method
            : false;

    const successCodes =
        requestProperties.body.successCodes instanceof Array
            ? requestProperties.body.successCodes
            : false;

    const timeoutSeconds =
        typeof requestProperties.body.timeoutSeconds === 'number'
        && requestProperties.body.timeoutSeconds % 1 === 0
        && requestProperties.body.timeoutSeconds >= 1
        && requestProperties.body.timeoutSeconds <= 5
            ? requestProperties.body.timeoutSeconds
            : false;

    if (protocol && url && method && successCodes && timeoutSeconds) {
        const token =
            typeof requestProperties.headersObject.token === 'string'
                ? requestProperties.headersObject.token
                : false;

        // lookup token
        data.read('tokens', token, (err, tokenData) => {
            console.log('[check] token read result', { err: !!err, tokenDataExists: !!tokenData });
            if (!err && tokenData) {
                const tokenObject = parseJSON(tokenData);
                const userPhone = tokenObject.phone;

                    // verify token
                    tokenHandler._token.verifyToken(token, userPhone, (tokenIsValid) => {
                    console.log('[check] token verify result', { tokenIsValid });
                    if (tokenIsValid) {
                        // lookup user
                        data.read('users', userPhone, (err2, userData) => {
                            console.log('[check] user read result', { err2: !!err2, userDataExists: !!userData });
                            if (!err2 && userData) {
                                const userObject = parseJSON(userData);

                                const userChecks =
                                    userObject.checks instanceof Array ? userObject.checks : [];

                                if (userChecks.length < maxChecks) {
                                    console.log('[check] max check status', { current: userChecks.length, maxChecks });
                                    // create check id
                                    const checkId = createRandomString(20);

                                    const checkObject = {
                                        id: checkId,
                                        userPhone,
                                        protocol,
                                        url,
                                        method,
                                        successCodes,
                                        timeoutSeconds,
                                    };

                                    // save check
                                    data.create('checks', checkId, checkObject, (err3) => {
                                        console.log('[check] create check result', { err3: !!err3, checkId });
                                        if (!err3) {
                                            userChecks.push(checkId);

                                            userObject.checks = userChecks;

                                            // update user
                                            data.update('users', userPhone, userObject, (err4) => {
                                                if (!err4) {
                                                    callback(200, checkObject);
                                                } else {
                                                    callback(500, {
                                                        error: 'Could not update user',
                                                    });
                                                }
                                            });
                                        } else {
                                            callback(500, {
                                                error: 'Could not create check',
                                            });
                                        }
                                    });
                                } else {
                                    callback(400, {
                                        error: 'Maximum check limit reached',
                                    });
                                }
                            } else {
                                callback(404, {
                                    error: 'User not found',
                                });
                            }
                        });
                    } else {
                        callback(403, {
                            error: 'Authentication failure',
                        });
                    }
                });
            } else {
                callback(403, {
                    error: 'Invalid token',
                });
            }
        });
    } else {
        callback(400, {
            error: 'Missing required fields',
        });
    }
};

// Get Check
handler._check.get = (requestProperties, callback) => {
    const id = normalizeId(requestProperties.queryStringObject.id || requestProperties.body.id);
    if(id){
        data.read('checks', id, (err, checkData) => {
            if (!err && checkData) {
                const token =
                typeof requestProperties.headersObject.token === 'string'
                    ? requestProperties.headersObject.token
                    : false;
                tokenHandler._token.verifyToken(token, parseJSON(checkData).userPhone, (tokenIsValid) => {
                    if (tokenIsValid) {
                        callback(200, parseJSON(checkData));
                    } else {
                        callback(403, {
                            error: 'Authentication failure',
                        });
                    }
                });
            } else {
                callback(500, {
                    error: 'There was a problem in the server side',
                });
            }
        });
    } else{
        callback(400, {
            error: 'You have a problem in your request',
        });
    }
};

// Update Check
handler._check.put = (requestProperties, callback) => {
    const id = normalizeId(requestProperties.body.id);
    const protocol =
        typeof requestProperties.body.protocol === 'string'
        && ['http', 'https'].indexOf(requestProperties.body.protocol) > -1
            ? requestProperties.body.protocol
            : false;

    const url =
        typeof requestProperties.body.url === 'string'
        && requestProperties.body.url.trim().length > 0
            ? requestProperties.body.url
            : false;

    const method =
        typeof requestProperties.body.method === 'string'
        && ['GET', 'POST', 'PUT', 'DELETE'].indexOf(requestProperties.body.method) > -1
            ? requestProperties.body.method
            : false;

    const successCodes =
        requestProperties.body.successCodes instanceof Array
            ? requestProperties.body.successCodes
            : false;

    const timeoutSeconds =
        typeof requestProperties.body.timeoutSeconds === 'number'
        && requestProperties.body.timeoutSeconds % 1 === 0
        && requestProperties.body.timeoutSeconds >= 1
        && requestProperties.body.timeoutSeconds <= 5
            ? requestProperties.body.timeoutSeconds
            : false;
    if (id) {
        if (protocol || url || method || successCodes || timeoutSeconds) {
            // Proceed with update logic
            data.read('checks', id, (err, checkData) => {
                console.log('[check] read checks result', { err: !!err, checkDataExists: !!checkData });
                if (!err && checkData) {
                    let checkObject = parseJSON(checkData);
                    const token =
                        typeof requestProperties.headersObject.token === 'string'
                            ? requestProperties.headersObject.token
                            : false;
                    console.log('[check] put token check', { tokenProvided: !!token, token });
                    if (!token) {
                        callback(403, { error: 'Missing token in headers' });
                        return;
                    }
                    tokenHandler._token.verifyToken(token, checkObject.userPhone, (tokenIsValid) => {
                        console.log('[check] token verify result (put)', { tokenIsValid });
                        if (tokenIsValid) {
                            if (protocol) {
                                checkObject.protocol = protocol;
                            }
                            if (url) {
                                checkObject.url = url;
                            }
                            if (method) {
                                checkObject.method = method;
                            }
                            if (successCodes) {
                                checkObject.successCodes = successCodes;
                            }
                            if (timeoutSeconds) {
                                checkObject.timeoutSeconds = timeoutSeconds;
                            }
                            // update check
                            data.update('checks', id, checkObject, (err2) => {
                                if (!err2) {
                                    callback(200, checkObject);
                                } else {
                                    callback(500, {
                                        error: 'Could not update check',        
                                
                                    }); 
                                }
                            });
                        } else {
                            callback(403, {
                                error: 'Authentication failure',
                            });
                        }
                    });
                } else {
                    callback(500, {
                        error: 'There was a problem in the server side',    
                    });
                }
            });
        } else {
            callback(400, {
                error: 'You must provide at least one field to update',
            });
        }
    } else {
        callback(400, {
            error: 'You have a problem in your request',
        });
    }
};

// Delete Check
handler._check.delete = (requestProperties, callback) => {
    const id = normalizeId(requestProperties.queryStringObject.id || requestProperties.body.id);
    if(id){
        data.read('checks', id, (err, checkData) => {
            if (!err && checkData) {
                const token =
                typeof requestProperties.headersObject.token === 'string'
                    ? requestProperties.headersObject.token
                    : false;
                tokenHandler._token.verifyToken(token, parseJSON(checkData).userPhone, (tokenIsValid) => {
                    if (tokenIsValid) {
                        // delete check
                        data.delete('checks', id, (err2) => {
                            if (!err2) {
                                data.read('users', parseJSON(checkData).userPhone, (err3, userData) => {
                                    let userObject = parseJSON(userData)
                                    if (!err3 && userData) {
                                        let userObject = typeof(userObject.checks) === 'object' &&
                                        userObject.checks instanceof Array ? userObject.checks : [];
                                        // remove the deleted check from user's checks
                                        let checkPosition = userObject.checks.indexOf(id);
                                        if (checkPosition > -1) {
                                            userObject.checks.splice(checkPosition, 1);
                                            // update user data
                                            userObject.checks = userObject.checks;
                                            data.update('users', parseJSON(checkData).userPhone, userObject, (err4) => {
                                                if (!err4) {
                                                    callback(200);
                                                } else {
                                                    callback(500, {
                                                        error: 'Could not update user',
                                                    });
                                                }
                                            });
                                        } else {
                                            callback(500, {
                                                error: 'Could not find the check on user object, so could not remove it',   
                                            });
                                        }
                                    }else {
                                        callback(500, {
                                            error: 'There was a problem in the server side',
                                        });
                                    }
                                });
                            } else {
                                callback(500, {
                                    error: 'There was a problem in the server side',
                                });
                            }   

                        });
                    } else {
                        callback(403, {
                            error: 'Authentication failure',
                        });
                    }
                });
            } else {
                callback(500, {
                    error: 'There was a problem in the server side',
                });
            }
        });
    } else{
        callback(400, {
            error: 'You have a problem in your request',
        });
    }
};

module.exports = handler;
