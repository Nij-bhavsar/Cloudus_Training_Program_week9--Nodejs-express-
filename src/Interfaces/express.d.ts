// this tells the typescript that express's request object can contain user.
import type { AuthUser } from "./user.interface.js";

declare global {
    namespace Express {
        interface Request {
            user?: AuthUser;
        }
    }
}

export {};
