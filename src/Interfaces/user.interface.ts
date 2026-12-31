// this tells the typescript that id is a number and name is a string
export interface User {
    id: string;
    name: string;
    email: string;
    password: string;
    role: "admin" | "agent" | "user";
    createdAt: string;
    updatedAt: string;
};

// auth user interface
export interface AuthUser {
    id: string;
    email: string;
    role: "admin" | "agent" | "user";
}
