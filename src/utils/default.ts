import {Request, Response} from "express";

// starting server message
function defaultMessage(req: Request, res: Response) {
    return res.status(200).json({
        message: "service-desk-api is started"
    })
};

export default defaultMessage;