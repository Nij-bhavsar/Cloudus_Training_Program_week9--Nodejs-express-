import type { Request, Response, NextFunction } from "express";
import type { AuthUser } from "../Interfaces/user.interface.js";
import ApiError from "../utils/ApiError.js";

// authorization middleware
function authorizeRoles(...allowedRoles: AuthUser["role"][]) {
    return function (req: Request, _res: Response, next: NextFunction) {

        // check whether user is authenticated
        if (!req.user) {
            throw new ApiError(401, "Authentication required!");
        }

        // check whether user has the required role
        if (!allowedRoles.includes(req.user.role)) {
            throw new ApiError(403, "You do not have permission to perform this action!!!");
        }

        // allow the request to continue
        next();
    };
}

export default authorizeRoles;
