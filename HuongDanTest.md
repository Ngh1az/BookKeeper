# Hướng Dẫn Test Dự Án NestJS (BookKeeper)

Dự án này được xây dựng bằng **NestJS** và đã được cài đặt sẵn công cụ kiểm thử **Jest** kèm theo **Supertest** (cho kiểm thử E2E). Dưới đây là các hướng dẫn cơ bản để bạn có thể chạy test và viết test cho dự án.

## 1. Cài Đặt Ban Đầu
Trước khi chạy test, hãy đảm bảo rằng bạn đã cài đặt đủ các gói phụ thuộc (dependencies). Nếu chưa cài đặt, hãy chạy lệnh sau tại thư mục gốc của dự án:
```bash
npm install
```

## 2. Các Lệnh Chạy Test

NestJS cung cấp sẵn các script trong `package.json` để bạn tiện lợi chạy test:

### A. Chạy Unit Test (Kiểm thử mức độ đơn vị)
Chạy tất cả các file có đuôi `*.spec.ts` trong dự án.
```bash
npm run test
```

### B. Chạy Test Ở Chế Độ Watch (Theo dõi thay đổi)
Cực kỳ hữu ích trong quá trình đang phát triển, Jest sẽ tự động chạy lại các file test bị ảnh hưởng khi có bất kỳ sự thay đổi code nào.
```bash
npm run test:watch
```

### C. Chạy Kiểm Thử Chấp Nhận (E2E Test)
Chạy tất cả các file có đuôi `*.e2e-spec.ts` nằm trong thư mục `test/` (E2E API Test).
```bash
npm run test:e2e
```

### D. Xem Độ Bao Phủ Code (Test Coverage)
Đo khoảng code hiện đang được bao phủ bởi các Test. Lệnh này sẽ sinh ra thư mục `coverage/` và hiển thị một báo cáo về % Coverage.
```bash
npm run test:cov
```

## 3. Cấu Trúc File Test Trong NestJS

NestJS khuyến khích việc viết các Unit Test nằm ngay cạnh file logic (controller, service). Còn E2E Test nên được mô phỏng tại thư mục riêng là `test/`.

- **Unit Test (Service, Controller):** Thường có tên theo định dạng `ten-file.spec.ts`.
  Ví dụ: `src/app.controller.spec.ts`.

- **E2E Test (Toàn bộ flow API):** Thường có tên theo định dạng `ten-file.e2e-spec.ts`.
  Ví dụ: `test/app.e2e-spec.ts`.
  
## 4. Hướng Dẫn Viết Một Unit Test Đơn Giản

Ví dụ với một phương thức Service mới, bạn cần viết Unit Test cho cấu trúc như sau:

**File `src/app.service.ts`**
```typescript
import { Injectable } from '@nestjs/common';

@Injectable()
export class AppService {
  getHello(): string {
    return 'Hello World!';
  }
}
```

**File Test `src/app.controller.spec.ts`**
```typescript
import { Test, TestingModule } from '@nestjs/testing';
import { AppController } from './app.controller';
import { AppService } from './app.service';

describe('AppController', () => {
  let appController: AppController;

  beforeEach(async () => {
    // Khởi tạo một phiên bản ảo (Test module) giống như một ứng dụng Nest thu nhỏ
    const app: TestingModule = await Test.createTestingModule({
      controllers: [AppController],
      providers: [AppService],
    }).compile();

    appController = app.get<AppController>(AppController);
  });

  describe('root', () => {
    it('should return "Hello World!"', () => {
      expect(appController.getHello()).toBe('Hello World!');
    });
  });
});
```

Chúc bạn phát triển bộ kiểm thử cho BookKeeper thành công!
