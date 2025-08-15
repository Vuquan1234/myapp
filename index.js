console.log("----SERVER START----");

const express = require('express');
const app = express();
const path = require('path');
const cookieParser = require('cookie-parser');
const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

// Middleware
app.use(express.json());
app.use(cookieParser());
app.use(express.static(path.join(__dirname, 'public')));  // phục vụ file tĩnh

// Routes
const pageRoutes = require('./routes/pageRoutes');
const userRoutes = require('./routes/userRoutes');

// Gắn route xử lý alias /p/:alias
app.use('/', pageRoutes);
app.use('/users', userRoutes);

// Route kiểm tra
app.get('/test-cookie', (req, res) => {
  res.cookie('testCookie', 'hello', { maxAge: 60000 });
  res.send('Cookie đã được gửi!');
});

// Trang chủ mặc định
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'JustPaste.html'));
});

// Khởi động server
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`🚀 Server is running at http://localhost:${PORT}`);
});
