// this tells the typescript that id is a number and name is a string
interface Category {
    id: number;
    name: string;
}

const users: unknown[] = [];
const tickets: unknown[] = [];
const categories: Category[] = [
    { "id": 1, "name": "Account" },
    { "id": 2, "name": "Software" },
    { "id": 3, "name": "Network" },
    { "id": 4, "name": "Server" },
    { "id": 5, "name": "Data" },
];
const comments: unknown[] = [];
const ticketHistory: unknown[] = [];

export {users, tickets, categories, comments, ticketHistory};