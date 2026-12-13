const requestIp = require('request-ip');
const DeviceDetector = require('device-detector-js');
const axios = require('axios');
const User = require('../models/User');

const deviceDetector = new DeviceDetector();

const trackingMiddleware = async (req, res, next) => {
  try {
    const clientIp = requestIp.getClientIp(req);
    const userAgent = req.headers['user-agent'] || '';
    const device = deviceDetector.parse(userAgent);

    // Basic tracking info
    const trackingData = {
      ip: clientIp,
      userAgent: userAgent,
      browser: device.client ? `${device.client.name} ${device.client.version}` : 'Unknown',
      os: device.os ? `${device.os.name} ${device.os.version}` : 'Unknown',
      device: device.device ? device.device.type : 'Desktop',
      lastActive: new Date()
    };

    // Attach to request for use in controllers
    req.trackingData = trackingData;

    // If user is authenticated, update user record
    if (req.user && req.user.userId) {
      // Background update to not block request
      updateUserTracking(req.user.userId, trackingData).catch(err => console.error('Tracking update error:', err));
    }

    next();
  } catch (err) {
    console.error('Tracking middleware error:', err);
    next(); // Don't block request on tracking failure
  }
};

async function updateUserTracking(userId, data) {
  try {
    // Optionally fetch location data if IP is new or after some time
    // For production, consider using a local GeoIP database or a cached API response
    let locationInfo = {};
    if (data.ip && data.ip !== '::1' && data.ip !== '127.0.0.1') {
      try {
        const geoRes = await axios.get(`https://ipapi.co/${data.ip}/json/`).catch(() => null);
        if (geoRes && geoRes.data) {
          locationInfo = {
            country: geoRes.data.country_name,
            city: geoRes.data.city,
            timezone: geoRes.data.timezone
          };
        }
      } catch (e) {
        // Ignore geo errors
      }
    }

    await User.findByIdAndUpdate(userId, {
      ...data,
      ...locationInfo,
      lastActive: new Date()
    });
  } catch (err) {
    console.error('Failed to update user tracking:', err);
  }
}

module.exports = trackingMiddleware;
