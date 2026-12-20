
import User from "../models/user.js";
import Blacklist from "../models/blacklist.js";
import bcrypt from "bcrypt";
/**
 * @route POST v1/auth/register
 * @desc Registers a user
 * @access Public
 */
export async function Register(req, res) {
    // get required variables from request body
    // using es6 object destructing
    const { first_name, last_name, email, password } = req.body;
    try {

        console.log("comes here")
        // create an instance of a user
        const newUser = new User({
            first_name,
            last_name,
            email,
            password,
        });
        // Check if user already exists
        const existingUser = await User.findOne({ email });
        if (existingUser)
            return res.status(400).json({
                status: "failed",
                data: [],
                message: "It seems you already have an account, please log in instead.",
            });
        const savedUser = await newUser.save(); // save new user into the database
        const { role, ...user_data } = savedUser._doc;
        res.status(200).json({
            status: "success",
            data: [user_data],
            message:
                "Thank you for registering with us. Your account has been successfully created.",
        });
    } catch (err) {
        res.status(500).json({
            status: "error",
            code: 500,
            data: [],
            message: "Internal Server Error",
        });
    }
    res.end();
}

/**
 * @route POST v1/auth/login
 * @desc logs in a user
 * @access Public
 */

export async function Login(req, res) {
    const { email } = req.body;
    try {

        const user = await User.findOne({ email }).select("+password");
        if (!user)
            return res.status(401).json({
                status: "failed",
                data: [],
                message:
                    "Invalid email or password. Please try again with the correct credentials.",
            });

        const passwordisVaild = await bcrypt.compare(`${req.body.password}`,
            user.password)
        if (!passwordisVaild) {
            return res.status(401).json({
                status: "failed",
                data: [],
                message:
                    "Invalid email or password. Please try again with the correct credentials.",
            });
        }
        const { password, ...user_data } = user._doc;

        let options = {
            maxAge: 20 * 60 * 1000,
            httpOnly: true,
            secure: true,
            sameSite: 'None'
        }
        const token = user.generateAccessJWT();
        

        res.cookie('sessionID', token, options);
        res.status(200).json({
            status: "success",
            data: [user_data],
            message: "You have successfully logged in.",
        })

    } catch (err) {
        res.status(500).json({
            status: "error",
            code: 500,
            data: [],
            message: "Internal Server Error",
        });
    }
    res.end();
}


export async function Logout(req,res){
    try{

        const authHeader=req.headers['cookie'];
        if(!authHeader)return res.accesstoken(204);
        const cookie=authHeader.split("=")[1];
        const accesstoken=cookie.split(';')[0];
        const checkIfBlackListed=await Blacklist.findOne({token:accesstoken});

        if(checkIfBlackListed)return res.accesstoken(204);
        const newBlackList=new Blacklist({
            token:accesstoken
        });
        await newBlackList.save();
        res.setHeader('Clear-Site-Data', '"cookies"');
        res.status(200).json({ message: 'You are logged out!' });

    }catch(err){
        res.status(500).json({
            status: 'error',
            message: 'Internal Server Error',
          });
    }
    res.end();
}
