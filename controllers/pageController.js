const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

// 1. Tạo trang mới
exports.createPage = async (req, res) => {
  const { title, content, alias, author, isPublic } = req.body;

  if (!content) {
    return res.status(400).json({ message: 'Nội dung không được để trống.' });
  }

  try {
    const editKey = Math.random().toString(36).substring(2, 12);

    const page = await prisma.page.create({
      data: {
        title: title || '',
        content,
        alias,
        author: author || 'Ẩn danh',
        isPublic: isPublic ?? true,
        editKey,
      },
    });

    res.json({ alias: page.alias });
  } catch (err) {
    console.error('❌ Lỗi tạo trang:', err);
    res.status(500).json({ message: 'Lỗi khi tạo trang.' });
  }
};

// 2. Lấy danh sách trang công khai
exports.getPublicPages = async (req, res) => {
  try {
    const pages = await prisma.page.findMany({
      where: { isPublic: true },
      orderBy: { createdAt: 'desc' },
      take: 20,
    });
    res.json(pages);
  } catch (err) {
    console.error('❌ Lỗi lấy danh sách:', err);
    res.status(500).json({ message: 'Lỗi server khi lấy danh sách trang.' });
  }
};

// 3. Lấy trang theo alias (và tăng view nếu chưa xem)
exports.getPageByAlias = async (req, res) => {
  const { alias } = req.params;

  try {
    const page = await prisma.page.findUnique({ where: { alias } });
    if (!page) {
      return res.status(404).json({ error: 'Không tìm thấy trang.' });
    }

    let viewed = req.cookies.viewedPages || '[]';
    let viewedPages;
    try {
      viewedPages = JSON.parse(viewed);
    } catch {
      viewedPages = [];
    }

    let updatedViews = page.views;

    if (!viewedPages.includes(alias)) {
      await prisma.page.update({
        where: { alias },
        data: { views: page.views + 1 },
      });
      updatedViews++;

      viewedPages.push(alias);
      res.cookie('viewedPages', JSON.stringify(viewedPages), {
        maxAge: 86400000, // 1 ngày
        httpOnly: false,
        sameSite: 'Lax',
      });
    }

    res.json({
      title: page.title,
      content: page.content,
      author: page.author,
      createdAt: page.createdAt,
      views: updatedViews,
      alias: page.alias,
    });
  } catch (err) {
    console.error('❌ Lỗi khi lấy trang:', err);
    res.status(500).json({ error: 'Lỗi server.' });
  }
};

// 4. Cập nhật trang (yêu cầu editKey đúng và trong 24h)
exports.editPage = async (req, res) => {
  const { alias } = req.params;
  const { title, content, author, isPublic, editKey } = req.body;

  if (!title || !content || !editKey) {
    return res.status(400).json({ message: 'Thiếu thông tin bắt buộc.' });
  }

  try {
    const page = await prisma.page.findUnique({ where: { alias } });
    if (!page) return res.status(404).json({ message: 'Không tìm thấy trang.' });

    const within24h = Date.now() - new Date(page.createdAt).getTime() <= 86400000;
    const isValid = editKey === page.editKey && within24h;

    if (!isValid) {
      return res.status(403).json({ message: 'Không có quyền chỉnh sửa hoặc hết hạn.' });
    }

    await prisma.page.update({
      where: { alias },
      data: { title, content, author, isPublic },
    });

    res.json({ message: '✅ Cập nhật thành công!' });
  } catch (err) {
    console.error('❌ Lỗi cập nhật:', err);
    res.status(500).json({ message: 'Lỗi server khi chỉnh sửa.' });
  }
};

// 5. Báo cáo trang
exports.reportPage = async (req, res) => {
  const { alias, email, message } = req.body;

  if (!alias || !email || !message) {
    return res.status(400).json({ message: 'Thiếu dữ liệu báo cáo.' });
  }

  try {
    await prisma.report.create({
      data: { alias, email, message },
    });
    res.json({ message: '✅ Đã nhận báo cáo. Cảm ơn bạn!' });
  } catch (err) {
    console.error('❌ Lỗi ghi báo cáo:', err);
    res.status(500).json({ message: 'Lỗi khi gửi báo cáo.' });
  }
};

// 6. Thêm bình luận
exports.addComment = async (req, res) => {
  const { alias } = req.params;
  const { content, author } = req.body;

  if (!content) return res.status(400).json({ message: 'Nội dung bình luận không được để trống.' });

  try {
    const page = await prisma.page.findUnique({ where: { alias } });
    if (!page) return res.status(404).json({ message: 'Không tìm thấy trang.' });

    const comment = await prisma.comment.create({
      data: {
        content,
        author: author || 'Ẩn danh',
        pageId: page.id,
      },
    });

    res.json(comment);
  } catch (err) {
    console.error('❌ Lỗi bình luận:', err);
    res.status(500).json({ message: 'Lỗi khi thêm bình luận.' });
  }
};

// 7. Like trang (1 IP chỉ được like 1 lần)
exports.likePage = async (req, res) => {
  const { alias } = req.params;
  const ip = req.ip;

  try {
    const page = await prisma.page.findUnique({ where: { alias } });
    if (!page) return res.status(404).json({ message: 'Không tìm thấy trang.' });

    const liked = await prisma.like.findUnique({
      where: { pageId_ip: { pageId: page.id, ip } }
    });

    if (liked) {
      return res.status(400).json({ message: 'Bạn đã like trang này rồi.' });
    }

    await prisma.like.create({
      data: { pageId: page.id, ip }
    });

    res.json({ message: '👍 Đã like!' });
  } catch (err) {
    console.error('❌ Lỗi like:', err);
    res.status(500).json({ message: 'Lỗi server khi like.' });
  }
};
