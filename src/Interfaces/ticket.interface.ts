// this tells typescript, the types of ticket
export interface Ticket {
    id: string;
    title: string;
    description: string;
    status: string;
    priority: string;
    categoryId: string;
    createdBy: string;
    assignedTo: string | null;
}