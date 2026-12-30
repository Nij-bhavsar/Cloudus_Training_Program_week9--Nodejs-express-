import { Category } from "../Interfaces/category.interface.js";
import { Ticket } from "../Interfaces/ticket.interface.js";
import { Comment } from "../Interfaces/comment.interface.js";
import { TicketHistory } from "../Interfaces/ticketHistory.interface.js";
import { User } from "../Interfaces/user.interface.js";

const users: User[] = [{
        "id": 1,
        "name": "Rahul Sharma",
        "email": "rahul@example.com",
        "password": "$2b$12$/.IY/.N13y9IWlSErpSHAuSo7i762ooJGciV73Jew4bMVJIG8HbLW",
        "role": "admin",
        "createdAt": "2026-12-29T05:00:00.000Z",
        "updatedAt": "2026-12-29T05:00:00.000Z"
    },
    {
        "id": 2,
        "name": "Priya Patel",
        "email": "priya@example.com",
        "password": "$2b$12$jSXnYMhrvcoVOVCiCsdv3.yGXDze3d9BPnpSmWcuS2rh7dUp0pCpq",
        "role": "agent",
        "createdAt": "2026-12-29T05:10:00.000Z",
        "updatedAt": "2026-12-29T05:10:00.000Z"
    },
    {
        "id": 3,
        "name": "Amit Verma",
        "email": "amit@example.com",
        "password": "$2b$12$/.IY/.N13y9IWlSErpSHAuSo7i762ooJGciV73Jew4bMVJIG8HbLW",
        "role": "agent",
        "createdAt": "2026-12-29T05:20:00.000Z",
        "updatedAt": "2026-12-29T05:20:00.000Z"
    },
    {
        "id": 4,
        "name": "Sneha Desai",
        "email": "sneha@example.com",
        "password": "$2b$12$wd8GY3C2SaYqdWkii/JmJ.Au.3989wDl3MhiA9XMxcU/am5GbDzKK",
        "role": "user",
        "createdAt": "2026-12-29T05:30:00.000Z",
        "updatedAt": "2026-12-29T05:30:00.000Z"
    },
    {
        "id": 5,
        "name": "Karan Mehta",
        "email": "karan@example.com",
        "password": "$2b$12$3Y4rxpRUeTsvEjTcDXhKGeWaNAOD9PaiSaPvldpi3SdhUCfQBXLvy",
        "role": "user",
        "createdAt": "2026-12-29T05:40:00.000Z",
        "updatedAt": "2026-12-29T05:40:00.000Z"
    }];

const tickets: Ticket[] = [
    {
        id: 1,
        title: "Internet not working",
        description: "Unable to connect to the office Wi-Fi network.",
        status: "to-open",
        priority: "high",
        createdBy: 4,
        assignedTo: 2
    },
    {
        id: 2,
        title: "Laptop running slowly",
        description: "The laptop takes too much time to start applications.",
        status: "on-progress",
        priority: "medium",
        createdBy: 5,
        assignedTo: 3
    },
    {
        id: 3,
        title: "Unable to login",
        description: "Getting an invalid credentials error while logging into the system.",
        status: "solved",
        priority: "high",
        createdBy: 4,
        assignedTo: 2
    },
    {
        id: 4,
        title: "Printer not responding",
        description: "The office printer is not responding to print requests.",
        status: "to-open",
        priority: "low",
        createdBy: 4,
        assignedTo: null
    },
    {
        id: 5,
        title: "Email service unavailable",
        description: "Unable to send or receive emails using the company email account.",
        status: "on-progress",
        priority: "high",
        createdBy: 5,
        assignedTo: 3
    }
];

const categories: Category[] = [
    { "id": 1, "name": "Account" },
    { "id": 2, "name": "Software" },
    { "id": 3, "name": "Network" },
    { "id": 4, "name": "Server" },
    { "id": 5, "name": "Data" },
];

const comments: Comment[] = [ {
        id: 1,
        ticketId: 1,
        message: "I have restarted the router, but the internet connection is still unavailable.",
        createdAt: "2026-12-28T09:00:00.000Z",
        updatedAt: "2026-12-28T09:00:00.000Z"
    },
    {
        id: 2,
        ticketId: 2,
        message: "The laptop performance has improved after removing unnecessary startup applications.",
        createdAt: "2026-12-28T09:15:00.000Z",
        updatedAt: "2026-12-28T09:15:00.000Z"
    },
    {
        id: 3,
        ticketId: 3,
        message: "I can successfully log in now. Thank you for resolving the issue.",
        createdAt: "2026-12-28T09:30:00.000Z",
        updatedAt: "2026-12-28T09:30:00.000Z"
    },
    {
        id: 4,
        ticketId: 4,
        message: "The printer is showing an error message when I try to print documents.",
        createdAt: "2026-12-28T09:45:00.000Z",
        updatedAt: "2026-12-28T09:45:00.000Z"
    },
    {
        id: 5,
        ticketId: 5,
        message: "The email service is still unavailable. Please check the outgoing mail server.",
        createdAt: "2026-12-28T10:00:00.000Z",
        updatedAt: "2026-12-28T10:00:00.000Z"
    }];

const ticketHistory: TicketHistory[] = [ {
        id: 1,
        ticketId: 1,
        action: "ticket-created",
        oldValue: "",
        newValue: "Internet not working",
        createdAt: "2026-12-28T08:00:00.000Z"
    },
    {
        id: 2,
        ticketId: 1,
        action: "status-updated",
        oldValue: "to-open",
        newValue: "on-progress",
        createdAt: "2026-12-28T09:00:00.000Z"
    },
    {
        id: 3,
        ticketId: 2,
        action: "priority-updated",
        oldValue: "medium",
        newValue: "high",
        createdAt: "2026-12-28T09:30:00.000Z"
    },
    {
        id: 4,
        ticketId: 3,
        action: "status-updated",
        oldValue: "on-progress",
        newValue: "solved",
        createdAt: "2026-12-28T10:00:00.000Z"
    },
    {
        id: 5,
        ticketId: 4,
        action: "description-updated",
        oldValue: "The office printer is not responding.",
        newValue: "The office printer is not responding to print requests.",
        createdAt: "2026-12-28T10:30:00.000Z"
    }];

export {users, tickets, categories, comments, ticketHistory};