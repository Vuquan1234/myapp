USE myapp;
DELETE FROM Page WHERE alias = 'gioi-thieu-mau';

INSERT INTO Page (title, content, alias, author, isPublic)
VALUES (
  'Trang giới thiệu mẫu',
  '<p>Đây là nội dung mẫu được tạo sẵn để kiểm tra frontend.</p>',
  'gioi-thieu-mau',
  'Admin',
  true
);
