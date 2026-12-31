// this tells typescript, the types of ticket
export interface Ticket {
    id: string;
    title: string;
    description: string;
    status: string;
    priority: string;
    createdBy: string;
    assignedTo: string | null;
}