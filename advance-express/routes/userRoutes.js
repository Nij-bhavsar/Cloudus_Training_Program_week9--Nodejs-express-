import express from "express";
import AppError from "../utils/AppError.js";

const router = express.Router();
const users = [
                { id: 1, name: "Nij" },
                { id: 2, name: "Rahul" },
                { id: 3, name: "Jil" }
            ];

// GET all users
router.get("/", (req, res, next) => {
        res.status(200).json(users);
});

// get user by id
router.get("/:id", (req, res, next) => {
    try{
        const user = users.find(u => u.id === Number(req.params.id));
        if(!user){
            throw new AppError("User not found", 404)
        }

        res.status(200).json({
            message: `user fetched successfully`,
            user})
    }
    catch(error){
        next(error)
    }
})

// add new user
router.post("/", (req, res) => {
    const {name, id} = req.body;

    if(!name) {
        throw new AppError("name is required", 400)
    }

    const newUser = {
        // this gives next id to the new user
        id: users.length ? Math.max(...users.map(u => u.id)) + 1 : 1,
        name
    }
    users.push(newUser);
    res.status(201).json(newUser)
});

// delete the user
router.delete("/:id", (req, res) => {
    const userIndex = users.findIndex(
        u => u.id === Number(req.params.id)
    );
    if(userIndex === -1) {
        throw new AppError("user id is not exist", 404);
    }
    users.splice(userIndex, 1);
    res.status(204).send()
})

export default router;
