// this tells the typescript that id is a number and name is a string
interface Category {
    id: number;
    name: string;
}

interface Ticket {
    id: number;
    title: string;
    description: string;
    status: string;
    priority: string;
}

const users: unknown[] = [];
const tickets: Ticket[] = [{
        id: 1,
        title: "Internet not working",
        description: "Unable to connect to the office Wi-Fi network.",
        status: "to-open",
        priority: "high"
    },
    {
        id: 2,
        title: "Laptop running slowly",
        description: "The laptop takes too much time to start applications.",
        status: "on-progress",
        priority: "medium"
    },
    {
        id: 3,
        title: "Unable to login",
        description: "Getting an invalid credentials error while logging into the system.",
        status: "solved",
        priority: "high"
    },
    {
        id: 4,
        title: "Printer not responding",
        description: "The office printer is not responding to print requests.",
        status: "to-open",
        priority: "low"
    },
    {
        id: 5,
        title: "Email service unavailable",
        description: "Unable to send or receive emails using the company email account.",
        status: "on-progress",
        priority: "high"
    }];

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