import userModel from '../model/user.model.js';
import jwt from 'jsonwebtoken';
import bcrypt from 'bcryptjs';

async function registerUser(req, res) {
   const { username, email, password, role = "user" } = req.body;

try {
   const existingUser = await userModel.findOne({ 
     $or: [{username}, {email}]
   });

   if(existingUser) {
    return res.status(409).json({ message: "User already exists" });
   }
   
   const hash = await bcrypt.hash(password, 10);

   const user = await userModel.create(
    { username, email, password: hash, role }
);
   const token = jwt.sign({ id: user._id, role: user.role }, process.env.JWT_SECRET);

   res.cookie('token', token);


   res.status(201).json({ 
    message: "User registered successfully" ,
    user: {
        id: user._id,
        username: user.username,
        email: user.email,
        role: user.role
    }
   });


} catch (err) {
   res.status(500).json({ message: "Server error", error: err.message });
}
}

async function loginUser(req, res) {
    const { username, email, password } = req.body;

    try{
      const user = await userModel.findOne({
         $or: [{username}, {email}]
      });

    if(!user) {
       return res.status(401).json({ message: "Invalid credentials" });
    }

    const isMatch = await bcrypt.compare(password, user.password);

    if(!isMatch) {
        return res.status(401).json({ message: "Invalid credentials" });
    }

    const token = jwt.sign({ id: user._id, role: user.role }, process.env.JWT_SECRET);
    
    res.cookie('token', token);

    res.status(200).json({
        message: "Login successful",
        user: {
            id: user._id,
            username: user.username,
            email: user.email,
            role: user.role
        }
    });


    } catch (err) {
        res.status(500).json({ message: "Server error", error: err.message });
    }
}

async function logoutUser(req, res) {
    res.clearCookie('token');
    res.status(200).json({ message: "Logout successful" });
}


export default { registerUser, loginUser, logoutUser }