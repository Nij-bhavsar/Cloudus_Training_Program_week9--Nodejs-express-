const tickets = require("../data/tickets");

const getAllTickets = (req, res) => {
  const { status, priority } = req.query;

  let result = tickets;

  if (status) {
    result = result.filter(ticket => ticket.status === status);
  }

  if (priority) {
    result = result.filter(ticket => ticket.priority === priority);
  }

  res.status(200).json(result);
};

// get one ticket
const getTicketById = (req, res) => {
  const id = Number(req.params.id);

  const ticket = tickets.find(ticket => ticket.id === id);

  if (!ticket) {
    return res.status(404).json({
      message: "Ticket not found"
    });
  }

  res.status(200).json(ticket);
};

// create a ticket
const createTicket = (req, res) => {
  const { subject, description, priority } = req.body || {};
  if (!subject || typeof subject !== "string" || !subject.trim()) {
    return res.status(400).json({
      message: "Subject is required and must be a non-empty string"
    });
  }

  const validPriorities = ["low", "medium", "high"];

  if (!validPriorities.includes(priority)) {
    return res.status(400).json({
      message: "Priority must be low, medium, or high"
    });
  }

  const newTicket = {
    id: tickets.length > 0
      ? Math.max(...tickets.map(ticket => ticket.id)) + 1
      : 1,
    subject: subject.trim(),
    description: description || "",
    priority,
    status: "open"
  };

  tickets.push(newTicket);

  res.status(201).json(newTicket);
};

// update a ticket
const updateTicket = (req, res) => {
  const id = Number(req.params.id);

  const ticket = tickets.find(ticket => ticket.id === id);

  if (!ticket) {
    return res.status(404).json({
      message: "Ticket not found"
    });
  }

  const { subject, description, priority, status } = req.body || {};
  
  if (!subject || typeof subject !== "string" || !subject.trim()) {
    return res.status(400).json({
      message: "Subject is required and must be a non-empty string"
    });
  }

  const validPriorities = ["low", "medium", "high"];
  const validStatuses = ["open", "in-progress", "closed"];

  if (!validPriorities.includes(priority)) {
    return res.status(400).json({
      message: "Priority must be low, medium, or high"
    });
  }

  if (!validStatuses.includes(status)) {
    return res.status(400).json({
      message: "Status must be open, in-progress, or closed"
    });
  }

  ticket.subject = subject.trim();
  ticket.description = description || "";
  ticket.priority = priority;
  ticket.status = status;

  res.status(200).json(ticket);
};

// delete a ticket
const deleteTicket = (req, res) => {
  const id = Number(req.params.id);

  const index = tickets.findIndex(ticket => ticket.id === id);

  if (index === -1) {
    return res.status(404).json({
      message: "Ticket not found"
    });
  }

  tickets.splice(index, 1);

  res.status(204).send();
};

// exports all controller functions
module.exports = {
  getAllTickets,
  getTicketById,
  createTicket,
  updateTicket,
  deleteTicket
};