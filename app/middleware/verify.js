
import User from "../models/user.js";
import jwt from "jsonwebtoken";
import { SECRET_ACCESS_TOKEN } from '../config/index.js'
import { config } from "dotenv";
import BlackList from "../models/blacklist.js";

export async function Verify(req, res, next) {
    try {
        const authHeader = req.headers["cookie"]; // get the session cookie from request header
        console.log(authHeader)

        if (!authHeader) return res.sendStatus(401); // if there is no cookie from request header, send an unauthorized response.
        const cookie = authHeader.split("=")[1]; // If there is, split the cookie string to get the actual jwt
        console.log(cookie);
        const accessToken = authHeader.split(";")[0]; // If there is, split the cookie string to get the actual jwt
// console.log('accessToken',accessToken);


//         const chcckIfBlackListed=await BlackList.findOne({token:accessToken});

//         if (checkIfBlacklisted)
//             return res
//                 .status(401)
//                 .json({ message: "This session has expired. Please login" });

        // Verify using jwt to see if token has been tampered with or if it has expired.
        // that's like checking the integrity of the cookie




        jwt.verify(cookie, SECRET_ACCESS_TOKEN, async (err, decoded) => {
            if (err) {
                // if token has been altered or has expired, return an unauthorized error
                return res
                    .status(401)
                    .json({ message: "This session has expired. Please login" });
            }

            const { id } = decoded; // get user id from the decoded token
            const user = await User.findById(id); // find user by that `id`
            const { password, ...data } = user._doc; // return user object without the password
            req.user = data; // put the data object into req.user
            next();
        });
    } catch (err) {
        res.status(500).json({
            status: "error",
            code: 500,
            data: [],
            message: "Internal Server Error",
        });
    }
}

export async function VerifyRole(req, res, next) {
    try {
        const user = req.user;
        const { role } = user;
console.log("roleeeeeeeeeee",role)
        if (role !== '0x88') {
            res.status(401).json({
                status: 'Failed',
                message: "You are not authorized to view this page."
            })
        }
        next();


    } catch (error) {
        res.status(500).json({
            status: "error",
            code: 500,
            data: [],
            message: "Internal Server Error",
        });
    }
}
