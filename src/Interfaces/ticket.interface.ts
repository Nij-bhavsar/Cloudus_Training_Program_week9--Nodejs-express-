// this tells typescript, the types of ticket
export interface Ticket {
    id: number;
    title: string;
    description: string;
    status: string;
    priority: string;
    createdBy: number;
    assignedTo: number | null;
}