/* eslint-disable linebreak-style */
/*
 * Title: User Handler
 * Description: Handle User related routes
 * Author: Generated
 * Date: 29/05/2026
 */

// module scaffolding
const handler = {};
const { hash } = require('../../helpers/utilities');
const data = require('../../lib/data');
const { parseJSON } = require('../../helpers/utilities');
const tokenHandler = require('./tokenHandeler');

const normalizeString = (value) => {
    if (typeof value === 'string' && value.trim().length > 0) {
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

handler.userHandler = (requestProperties, callback) => {
    const acceptedMethods = ['get', 'post', 'put', 'delete'];

    if (acceptedMethods.indexOf(requestProperties.method) > -1) {
        handler.users[requestProperties.method](requestProperties, callback);
    } else {
        callback(405);
    }
};

handler.users = {};

handler.users.post = (requestProperties, callback) => {
    const firstName = normalizeString(requestProperties.body.firstName);
    const lastName = normalizeString(requestProperties.body.lastName);
    const phone = normalizePhone(requestProperties.body.phone);
    const password = normalizeString(requestProperties.body.password);
    const tosAgreement = requestProperties.body.tosAgreement === true;

    if (firstName && lastName && phone && password && tosAgreement) {
        // make user object
        data.read('users', phone, (err) => {
            if (err) {
                const userObject = {
                    firstName,
                    lastName,
                    phone,
                    password: hash(password),
                    tosAgreement,
                };

                // store the user to db
                data.create('users', phone, userObject, (err2) => {
                    if (!err2) {
                        callback(200, {
                            message: 'User was created successfully',
                        });
                    } else {
                        callback(500, {
                            error: 'Could not create the new user',
                        });
                    }
                });
            } else {
                callback(400, {
                    error: 'User already exists',
                });
            }
        });
    } else {
        callback(400, {
            error: 'You have a problem in your request',
        });
    }
};
handler.users.get = (requestProperties, callback) => {
    // check phone number
    const phone = normalizePhone(requestProperties.queryStringObject.phone);

    if (phone) {
        // verify token
        let token = false;
        if (typeof requestProperties.headersObject.token === 'string') {
            token = requestProperties.headersObject.token;
        }

        tokenHandler._token.verifyToken(token, phone, (tokenIsValid) => {
            if (tokenIsValid) {
                // lookup user
                data.read('users', phone, (err, u) => {
                    if (!err && u) {
                        const user = { ...parseJSON(u) };

                        delete user.password;

                        callback(200, user);
                    } else {
                        callback(404, {
                            error: 'Requested user not found',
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
        callback(404, {
            error: 'Requested user not found',
        });
    }
};
handler.users.put = (requestProperties, callback) => {
    const phone = normalizePhone(requestProperties.body.phone);

    const firstName = normalizeString(requestProperties.body.firstName);

    const lastName = normalizeString(requestProperties.body.lastName);

    const password = normalizeString(requestProperties.body.password);

    if (phone) {
        if (firstName || lastName || password) {
            // verify token
            let token = false;
            if (typeof requestProperties.headersObject.token === 'string') {
                token = requestProperties.headersObject.token;
            }

            tokenHandler._token.verifyToken(token, phone, (tokenIsValid) => {
                if (tokenIsValid) {
                    // lookup user
                    data.read('users', phone, (err, u) => {
                        if (!err && u) {
                            const user = parseJSON(u);

                            if (firstName) {
                                user.firstName = firstName;
                            }

                            if (lastName) {
                                user.lastName = lastName;
                            }

                            if (password) {
                                user.password = hash(password);
                            }

                            // update user
                            data.update('users', phone, user, (err2) => {
                                if (!err2) {
                                    callback(200, {
                                        message: 'User was updated successfully',
                                    });
                                } else {
                                    callback(500, {
                                        error: 'There was a problem in the server side',
                                    });
                                }
                            });
                        } else {
                            callback(400, {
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
            // lookup user
        } else {
            callback(400, {
                error: 'Please provide at least one field to update',
            });
        }
    } else {
        callback(400, {
            error: 'Invalid phone number',
        });
    }
};
handler.users.delete = (requestProperties, callback) => {
    const phone = normalizePhone(requestProperties.queryStringObject.phone);

    if (phone) {
        let token = false;
        if (typeof requestProperties.headersObject.token === 'string') {
            token = requestProperties.headersObject.token;
        }

        tokenHandler._token.verifyToken(token, phone, (tokenIsValid) => {
            if (tokenIsValid) {
                // lookup user
                data.read('users', phone, (err, u) => {
                    if (!err && u) {
                        // delete user
                        data.delete('users', phone, (err2) => {
                            if (!err2) {
                                callback(200, {
                                    message: 'User was deleted successfully.',
                                });
                            } else {
                                callback(500, {
                                    error: 'There was a problem in the server side',
                                });
                            }
                        });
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
        callback(400, {
            error: 'There was a problem in your request.',
        });
    }
};
module.exports = handler;
