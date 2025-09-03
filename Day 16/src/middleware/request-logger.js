const requestLogger = (req, res, next) => {
  const start = Date.now();
  
  res.on('finish', () => {
    const duration = Date.now() - start;
    const logMessage = `${req.method} ${req.path} → ${res.statusCode} (${duration}ms)`;
    
    // Color coding for different status codes
    if (res.statusCode >= 500) {
      console.error(`\x1b[31m${logMessage}\x1b[0m`); // Red for server errors
    } else if (res.statusCode >= 400) {
      console.warn(`\x1b[33m${logMessage}\x1b[0m`); // Yellow for client errors
    } else if (res.statusCode >= 300) {
      console.info(`\x1b[36m${logMessage}\x1b[0m`); // Cyan for redirects
    } else {
      console.log(`\x1b[32m${logMessage}\x1b[0m`); // Green for success
    }
  });
  
  next();
};

module.exports = requestLogger;
