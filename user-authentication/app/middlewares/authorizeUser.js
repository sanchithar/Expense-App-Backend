const authorizeUser = (roles) => { //wrapper  authorizeUser is a HOF as it returns a function
    return (req, res, next) => { //middleware
        if(roles.includes(req.role)) {
            next();
        }else{
            res.status(403).json({error: 'You are not authorized'})
        }
    }
}
module.exports = authorizeUser;