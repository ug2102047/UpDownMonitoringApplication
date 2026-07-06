/*
 * Example environments file. Copy to `helpers/environments.js` and
 * fill real values locally (do NOT commit secrets). 
 */

const environments = {};

environments.staging = {
  port: 3000,
  envName: 'staging',
  secret: 'your-staging-secret-here',
  maxChecks: 5,
  twilio: {
    fromPhone: '+1XXXXXXXXXX',
    accountSid: 'ACxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx',
    authToken: 'your_auth_token_here'
  }
};

environments.production = {
  port: 5000,
  envName: 'production',
  secret: 'your-production-secret-here',
  maxChecks: 10,
  twilio: {
    fromPhone: '+1XXXXXXXXXX',
    accountSid: 'ACxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx',
    authToken: 'your_auth_token_here'
  }
};

module.exports = environments;
