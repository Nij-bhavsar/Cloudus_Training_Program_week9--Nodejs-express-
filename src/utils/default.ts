import {Request, Response} from "express";
import { sendSuccess } from "./response.js";

// starting server message
function defaultMessage(_req: Request, res: Response) {
    return sendSuccess(res, 200, 'Service-desk-api started.', {
            status: "running!"
        })
};

export default defaultMessage;