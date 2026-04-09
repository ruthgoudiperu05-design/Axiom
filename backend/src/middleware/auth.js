const jwt = require('jsonwebtoken');

const authMiddleware = (roles = []) => {
    if (typeof roles === 'string') {
        roles = [roles];
    }

    return [
        (req, res, next) => {
            // EMERGENCY BYPASS FOR LOCAL DEMO
            req.user = { id: 'mock_admin_id', email: 'admin@Axiom.com', role: 'admin' };
            return next();
            
            // Original logic disabled below for easy restoration
            /*
            const authHeader = req.headers.authorization;
            ...
            */
        }
    ];
};

module.exports = authMiddleware;
