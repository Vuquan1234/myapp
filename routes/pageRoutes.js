const express = require('express');
const router = express.Router();
const path = require('path');
const pageController = require('../controllers/pageController');

// API: Tạo trang mới
router.post('/pages/create', pageController.createPage);

// API: Lấy danh sách các trang công khai
router.get('/pages', pageController.getPublicPages);

// API: Lấy dữ liệu chi tiết của trang
router.get('/pages/:alias/data', pageController.getPageByAlias);

// API: Cập nhật nội dung trang
router.put('/pages/:alias', pageController.editPage);

// API: Báo cáo trang vi phạm
router.post('/pages/:alias/report', pageController.reportPage);

// API: Thêm bình luận
router.post('/pages/:alias/comments', pageController.addComment);

// API: Like trang
router.post('/pages/:alias/like', pageController.likePage);

// HTML: Hiển thị chi tiết trang tại /p/:alias
router.get('/p/:alias', (req, res) => {
  const filePath = path.join(__dirname, '../public/page-detail.html');
  res.sendFile(filePath);
});

module.exports = router;
