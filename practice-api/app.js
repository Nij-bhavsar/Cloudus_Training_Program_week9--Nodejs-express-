const express = require("express");
const swaggerUi = require("swagger-ui-express");

const app = express();
const swaggerDocument = {
    openapi: "3.0.0",

    info: {
        title: "Car and Student Management API",
        version: "1.0.0",
        description: "API for managing cars and students"
    },

    servers: [
        {
            url: "http://localhost:3000"
        }
    ],

    paths: {
        // CAR API
        "/cars/{id}": {
            get: {
                summary: "Get a car by ID",
                parameters: [
                    {
                        name: "id",
                        in: "path",
                        required: true,
                        schema: { type: "integer" }
                    }
                ],
                responses: {
                    200: { description: "Car found successfully" },
                    404: { description: "Car not found" }
                }
            }
        },

        // STUDENT API

        "/students": {
            get: {
                summary: "Get all students",
                responses: {
                    200: { description: "Students retrieved successfully" }
                }
            },

            post: {
                summary: "Add a new student",
                requestBody: {
                    required: true,
                    content: {
                        "application/json": {
                            schema: {
                                type: "object",
                                required: ["name", "course"],
                                properties: {
                                    name: {
                                        type: "string",
                                        example: "Nij"
                                    },
                                    course: {
                                        type: "string",
                                        example: "Node.js"
                                    }
                                }
                            }
                        }
                    }
                },
                responses: {
                    201: { description: "Student created successfully" },
                    400: { description: "Invalid student data" }
                }
            }
        },

        "/students/{id}": {
            get: {
                summary: "Get a student by ID",
                parameters: [
                    {
                        name: "id",
                        in: "path",
                        required: true,
                        schema: { type: "integer" }
                    }
                ],
                responses: {
                    200: { description: "Student found successfully" },
                    404: { description: "Student not found" }
                }
            },

            put: {
                summary: "Update a student",
                parameters: [
                    {
                        name: "id",
                        in: "path",
                        required: true,
                        schema: { type: "integer" }
                    }
                ],
                requestBody: {
                    required: true,
                    content: {
                        "application/json": {
                            schema: {
                                type: "object",
                                required: ["name", "course"],
                                properties: {
                                    name: {
                                        type: "string",
                                        example: "Rahul Patel"
                                    },
                                    course: {
                                        type: "string",
                                        example: "React"
                                    }
                                }
                            }
                        }
                    }
                },
                responses: {
                    200: { description: "Student updated successfully" },
                    400: { description: "Invalid student data" },
                    404: { description: "Student not found" }
                }
            },

            delete: {
                summary: "Delete a student",
                parameters: [
                    {
                        name: "id",
                        in: "path",
                        required: true,
                        schema: { type: "integer" }
                    }
                ],
                responses: {
                    204: { description: "Student deleted successfully" },
                    404: { description: "Student not found" }
                }
            }
        }
    }
};

// Middleware to read JSON request bodies
app.use(express.json());

// for testing in swagger
app.use("/swagger", swaggerUi.serve, swaggerUi.setup(swaggerDocument));

// Temporary student data
let students = [
    { id: 1, name: "Nij", course: "Mern" },
    { id: 2, name: "Priya", course: "Python" },
    { id: 3, name: "Amit", course: "JavaScript" }
];

let cars = [
    {id: 1, name: "Xcent", Brand: "Hyundai"},
    {id: 2, name: "Swift", Brand: "Maruti & Suzuki"},
    {id: 3, name: "Hondacity", Brand: "Honda"},
    {id: 4, name: "Cooper", Brand: "Mini"},
    {id: 5, name: "Challenger", Brand: "Dodge"},
]
// 1. GET - Get all students
app.get("/students", (req, res) => {
    res.status(200).json(students);
});

// 2. GET - Get one student
app.get("/students/:id", (req, res) => {
    const student = students.find(s => s.id === Number(req.params.id));

    if (!student) {
        return res.status(404).json({ message: "Student not found" });
    }

    res.status(200).json(student);
});

// shows all car details
app.get("/cars", (req, res) => {
    res.status(200).json(cars);
})

// get one car details
app.get("/cars/:id", (req, res) => {
    const car = cars.find(c => c.id === Number(req.params.id));

    if (!car) {
        return res.status(404).json({ message: "car not found" });
    }

    res.status(200).json(car);
});

// 3. POST - Add a new student
app.post("/students", (req, res) => {
    const { name, course } = req.body;

    if (!name || !course) {
        return res.status(400).json({ message: "Name and course are required" });
    }

    const newStudent = {
        id: students.length ? Math.max(...students.map(s => s.id)) + 1 : 1,
        name,
        course
    };

    students.push(newStudent);

    res.status(201).json(newStudent);
});

// DELETE - Delete a student
app.delete("/students/:id", (req, res) => {

    const studentIndex = students.findIndex(
        s => s.id === Number(req.params.id)
    );

    if (studentIndex === -1) {
        return res.status(404).json({
            message: "Student not found"
        });
    }

    students.splice(studentIndex, 1);

    res.status(204).send();
});

// listen on server
app.listen(3000, () => {
    console.log("Server running on http://localhost:3000");
});