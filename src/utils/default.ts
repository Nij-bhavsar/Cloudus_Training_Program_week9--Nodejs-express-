import {Request, Response} from "express";
import { sendSuccess } from "./response.js";

// starting server message
function defaultMessage(req: Request, res: Response) {
    return sendSuccess(res, 200, 'Service-desk-api started!!', defaultMessage)
};

export default defaultMessage;