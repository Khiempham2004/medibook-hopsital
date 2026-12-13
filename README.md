# Đặt lịch khám bệnh

Dự án này sử dụng kiến trúc tách biệt Frontend và Backend:

## Frontend
- **Công nghệ**: Next.js (App Router), Tailwind CSS, Lucide React, Zustand, Axios, React Hook Form, Zod.
- **Thư mục**: `frontend`
- **Cách chạy**:
  ```bash
  cd frontend
  npm run dev
  ```

## Backend
- **Công nghệ**: Node.js (Express), TypeScript, MongoDB Atlas, Cloudinary.
- **Thư mục**: `backend`
- **Cách chạy**:
  ```bash
  cd backend
  npm run dev
  ```

## Docker Compose
Có sẵn file `docker-compose.yml` để chạy toàn bộ stack thông qua Docker:
```bash
docker-compose up --build
```
