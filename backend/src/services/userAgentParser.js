const { UAParser } = require('ua-parser-js');

/**
 * Parses a User-Agent string into browser, operating system, and device category.
 */
function parseUserAgent(userAgentString = '') {
  const parser = new UAParser(userAgentString);
  const result = parser.getResult();

  const browser = result.browser?.name
    ? `${result.browser.name}${result.browser.version ? ` ${result.browser.version.split('.')[0]}` : ''}`
    : 'Unknown';

  const operatingSystem = result.os?.name
    ? `${result.os.name}${result.os.version ? ` ${result.os.version}` : ''}`
    : 'Unknown';

  let device = 'Desktop';
  if (result.device?.type === 'mobile') {
    device = 'Mobile';
  } else if (result.device?.type === 'tablet') {
    device = 'Tablet';
  } else if (result.device?.type) {
    device = result.device.type.charAt(0).toUpperCase() + result.device.type.slice(1);
  } else if (/bot|crawl|spider|slurp/i.test(userAgentString)) {
    device = 'Bot';
  }

  return {
    browser,
    operatingSystem,
    device,
    userAgent: userAgentString,
  };
}

module.exports = { parseUserAgent };
