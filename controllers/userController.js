const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();
exports.getAllUsers = async(req, res) => {
    try {
        const users = await prisma.user.findMany();
        res.json(users);
    } catch(error) {
        res.status(500).json({error: 'lỗi khi lấy danh sách user!'});
    }
};
exports.getUserById = async(req, res) => {
    try {
        const {id} = req.params;
        const user = await prisma.user.findUnique({
            where: {id: Number(id)}
        });
        if(user) {
            res.json(user);
        } else {
            res.status(404).json({error: 'user not found'})
        } 
    } catch(error) {
        res.status(500).json({error: 'có lỗi khi lấy user'});
    }
};
exports.createUser = async(req, res) => {
    try {
        const {name, email} = req.body
        const newUser = await prisma.user.create({
            data: {name, email}
        });
        res.json(newUser)
    } catch(error) {
        res.status(500).json({error: 'lỗi khi tạo user mới', detail: error.message});
    }
};
exports.updateUser = async(req, res) => {
    try {
        const {id} = req.params;
        const {name, email} = req.body;
        const updateUser = await prisma.user.update({
            where: {id: Number(id)}, 
            data: {name, email}
        });
        res.json(updateUser);
    } catch(error) {
        res.status(400).json({error: 'User not found or update error', detail: error.message});
    }
};
exports.deleteUser = async(req, res) => {
    try {
        const {id} = req.params;
        const deleteUser = await prisma.user.delete({
            where: {id: Number(id)}
        });
        res.json({message: 'User deleted'});
    } catch(error) {
        res.status(404).json({error: 'User not found or delete error', detail: error.message});
    }
};