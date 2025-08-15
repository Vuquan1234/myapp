const express = require('express');
const router = express.Router();
const userController = require('../controllers/userController'); // Đảm bảo file này tồn tại và đúng tên

// Lấy tất cả người dùng
router.get('/', userController.getAllUsers);

// Lấy thông tin người dùng theo ID
router.get('/:id', userController.getUserById);

// Tạo người dùng mới
router.post('/', userController.createUser);

// Cập nhật người dùng theo ID
router.put('/:id', userController.updateUser);

// Xóa người dùng theo ID
router.delete('/:id', userController.deleteUser);

module.exports = router;
