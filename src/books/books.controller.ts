import { Controller, Get, Post, Body, Patch, Param, Delete, Query } from '@nestjs/common';
import { BooksService } from './books.service';
import { CreateBookDto } from './dto/create-book.dto';
import { UpdateBookDto } from './dto/update-book.dto';
import { Public } from '../auth/decorators/public.decorator';
import { Roles } from '../auth/decorators/roles.decorator';
import { Role } from '../auth/roles.enum';

@Controller('books')
export class BooksController {
  constructor(private readonly booksService: BooksService) {}

  @Public() // Bất kỳ ai cũng có thể xem
  @Get()
  findAll() {
    return this.booksService.findAll();
  }

  @Public()
  @Get('search')
  search(@Query('category') category: string) {
    return this.booksService.searchByCategory(category);
  }

  @Public()
  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.booksService.findOne(id);
  }

  @Roles(Role.Admin) // Chỉ Admin
  @Post()
  create(@Body() createBookDto: CreateBookDto) {
    return this.booksService.create(createBookDto);
  }

  @Roles(Role.Admin)
  @Patch(':id')
  update(@Param('id') id: string, @Body() updateBookDto: UpdateBookDto) {
    return this.booksService.update(id, updateBookDto);
  }

  @Roles(Role.Admin)
  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.booksService.remove(id);
  }

  // Tuyến đường mượn sách yêu cầu Đăng Nhập, bị chặn nếu không có Token,
  // Cả Admin và Member đều có thể truy cập nên không cần gắn @Roles
  @Post(':id/borrow')
  borrowBook(@Param('id') id: string) {
    return this.booksService.borrow(id);
  }
}
