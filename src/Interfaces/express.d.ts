// this tells the typescript that express's request object can contain user.
import type { AuthUser } from "./auth.interface.js";

declare global {
    namespace Express {
        interface Request {
            user?: AuthUser;
        }
    }
}

export {};
