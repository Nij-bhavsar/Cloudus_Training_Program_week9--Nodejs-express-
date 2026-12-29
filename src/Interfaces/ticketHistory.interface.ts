// this tells the types of these parameters
export interface TicketHistory {
    id: number;
    ticketId: number;
    action: string;
    oldValue: string;
    newValue: string;
    createdAt: string;
}
