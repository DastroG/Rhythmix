import jwt from 'jsonwebtoken';

function authArtist(req, res, next) {
    const token = req.cookies.token;

    if(!token) {
        return res.status(401).json({ message: "Unauthorized" });
    }

    try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET);

        if(decoded.role !== 'artist'){
            return res.status(403).json({ message: "Forbidden" });
        }

        req.user = decoded;
        next();

    } catch (err) {
        return res.status(500).json({ message: "Internal Server Error", error: err.message });
    }
}

function authUser(req, res, next) {
    const token = req.cookies.token;

    if(!token) {
        return res.status(401).json({ message: "Unauthorized" });
    }

    try{
        const decoded = jwt.verify(token, process.env.JWT_SECRET);

        if(decoded.role !== 'user' && decoded.role !== 'artist'){
            return res.status(403).json({ message: "You dont have permission to access this resource" });
        }

        req.user = decoded;
        next();

    }catch (err) {
        return res.status(500).json({ message: "Internal Server Error", error: err.message });
    }
}

export default { authArtist, authUser };