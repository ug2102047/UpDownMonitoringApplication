// Uptime Monitoring API
/*
 * Title : Workers File
 * Description : Worker related files
 * Author : Puspita Baidya
 * Date : 30/05/2026
 *
 */
// dependencies
const url = require('url');
const http = require('http');
const https = require('https');
const data = require('./data');
const { parseJSON } = require('../helpers/utilities');
const { sendTwilioSMS } = require('../helpers/notification');

// worker object - module scaffolding
const workers = {};

// lookup all checks, read their data and send to validator
workers.gatherAllChecks = () => {
    data.list('checks', (err, checks) => {
        if (!err && checks && checks.length > 0) {
            checks.forEach((checkId) => {
                // read the check data
                data.read('checks', checkId, (err2, originalCheckData) => {
                    if (!err2 && originalCheckData) {
                        const checkObject = typeof originalCheckData === 'string' ? parseJSON(originalCheckData) : originalCheckData;
                        workers.validateCheckData(checkObject);
                    } else {
                        console.log('Error: reading the check data for', checkId);
                    }
                });
            });
        } else {
            console.log('Error: could not find any checks to process!');
        }
    });
};

// validate individual check data
workers.validateCheckData = (originalCheckData) => {
    if(originalCheckData && originalCheckData.id) {
        originalCheckData.state = typeof originalCheckData.state === 'string' && ['up', 'down'].indexOf(originalCheckData.state) > -1 ? originalCheckData.state : 'down';
        originalCheckData.lastChecked = typeof originalCheckData.lastChecked === 'number' && originalCheckData.lastChecked > 0 ? originalCheckData.lastChecked : false;
        // pass the data to the next process
        workers.performCheck(originalCheckData);
    } else {
        console.log('Error: Check was invalid or not properly formatted');
    }
};

// perform check
workers.performCheck = (checkData) => {
    // prepare the initial check outcome
    let checkOutcome = {
        'error': false,
        'responseCode': false
    };
    // mark the outcome has not been sent yet
    let outcomeSent = false;
    // paarse the hostname and full url from the original data
    const parsedUrl = url.parse(checkData.protocol + '://' + checkData.url, true);
    const hostName = parsedUrl.hostname;
    const path = parsedUrl.path; // using path and not pathname because we want the query string

    // construct the request
    const requestDetails = {
        protocol: checkData.protocol + ':',
        hostname: hostName,
        method: checkData.method.toUpperCase(),
        path: path,
        timeout: checkData.timeoutSeconds * 1000
    };

    const protocolToUse = checkData.protocol === 'http' ? http : https;
    let req = protocolToUse.request(requestDetails, (res) => {
        // grab the status of the sent request
        const status = res.statusCode;
        // update the check data
        checkOutcome.responseCode = status;
        if(!outcomeSent) {
            workers.processCheckOutcome(checkData, checkOutcome);
            outcomeSent = true;
        }

    });
    req.on('error', (e) => {
        checkOutcome = {
            error: true,
            value: e
        };
        if(!outcomeSent) {
            workers.processCheckOutcome(checkData, checkOutcome);
            outcomeSent = true;
        }
        
    });
    req.on('timeout', () => {
        checkOutcome = {
            error: true,
            value: 'timeout'
        };
        if(!outcomeSent) {
            workers.processCheckOutcome(checkData, checkOutcome);
            outcomeSent = true;
        }

    });
    req.end();
};

workers.processCheckOutcome = (checkData, checkOutcome) => {
    // check if the check outcome is up or down
    const state = !checkOutcome.error && checkOutcome.responseCode && checkData.successCodes.indexOf(checkOutcome.responseCode) > -1 ? 'up' : 'down';
    // decide whether we should alert the user or not
    const alertWarranted = checkData.lastChecked && checkData.state !== state ? true : false;
    // update the check data
    let newCheckData = checkData;
    newCheckData.state = state;
    newCheckData.lastChecked = Date.now();

    // update the check to disk
    data.update('checks', newCheckData.id, newCheckData, (err) => {
        if (!err) {
            if(alertWarranted) {
                // send the check outcome to the next process
                workers.alertUserToStatusChange(newCheckData);
            } else {
                console.log('Alert is not needed as there is no state change');
            }
        } else {
            console.log('Error: trying to save updates to one of the checks');
        }
    });
};
// send notification to user if state changes
workers.alertUserToStatusChange = (newCheckData) => {
    let msg = `Alert: Your check for ${newCheckData.method.toUpperCase()} ${newCheckData.protocol}://${newCheckData.url} is currently ${newCheckData.state}`;
    sendTwilioSMS(newCheckData.userPhone, msg, (err) => {
        if(!err) {
            console.log('Success: User was alerted to a status change in their check, via sms:', msg);
        } else {
            console.log('There was a problem sending sms to the user');
        }
    });
};
// timer to execute the worker process every 5 seconds
workers.loop = () => {
    setInterval(() => {
        workers.gatherAllChecks();
    }, 5000);
};


// init script
workers.init = () => {
    // execute all the checks
    workers.gatherAllChecks();

    // call the loop so that checks will execute later on
    workers.loop();
};

// export the module
module.exports = workers;
