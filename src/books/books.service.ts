import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Book, BookDocument } from './schemas/book.schema';
import { CreateBookDto } from './dto/create-book.dto';
import { UpdateBookDto } from './dto/update-book.dto';

@Injectable()
export class BooksService {
  constructor(@InjectModel(Book.name) private bookModel: Model<BookDocument>) {}

  async findAll(): Promise<Book[]> {
    return this.bookModel.find().exec();
  }

  async searchByCategory(category: string): Promise<Book[]> {
    if (!category) {
      return this.findAll();
    }
    // Dùng regex để tìm kiếm không phân biệt hoa thường
    return this.bookModel.find({ category: { $regex: new RegExp(category, 'i') } }).exec();
  }

  async findOne(id: string): Promise<Book> {
    const book = await this.bookModel.findById(id).exec();
    if (!book) throw new NotFoundException('Không tìm thấy sách.');
    return book;
  }

  async create(createBookDto: CreateBookDto): Promise<Book> {
    const newBook = new this.bookModel(createBookDto);
    return newBook.save();
  }

  async update(id: string, updateBookDto: UpdateBookDto): Promise<Book> {
    const updatedBook = await this.bookModel
      .findByIdAndUpdate(id, updateBookDto, { new: true })
      .exec();
    if (!updatedBook) throw new NotFoundException('Không tìm thấy sách.');
    return updatedBook;
  }

  async remove(id: string): Promise<any> {
    const deletedBook = await this.bookModel.findByIdAndDelete(id).exec();
    if (!deletedBook) throw new NotFoundException('Không tìm thấy sách.');
    return { message: 'Xóa sách thành công', book: deletedBook };
  }

  async borrow(id: string): Promise<Book> {
    const book = await this.bookModel.findById(id).exec();
    if (!book) throw new NotFoundException('Không tìm thấy sách.');
    if (!book.available) {
      throw new BadRequestException('Sách này hiện đã có người mượn hoặc không khả dụng.');
    }

    // Cập nhật trạng thái
    book.available = false;
    return book.save();
  }
}
