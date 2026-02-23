import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  ParseIntPipe,
  Post,
  Put,
  Req,
  UseGuards,
} from '@nestjs/common';
import { JwtAuthGuard } from '../login/jwt/jwt-auth.guard';
import { PostsService } from './posts.service';
import { PostDto } from './dtos/PostDto';
import { User } from 'src/decorators/user.decorator';

@Controller('posts')
@UseGuards(JwtAuthGuard)
export class PostsController {
  constructor(private readonly postsService: PostsService) {}

  @Get()
  findAll() {
    return this.postsService.findAll();
  }

  @Get('/:id')
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.postsService.findOne(+id);
  }

  @Post()
  create(@Body() post: PostDto, @User('username') username: string) {
    post.author = username;
    return this.postsService.create(post);
  }

  @Put('/:id')
  update(@Param('id', ParseIntPipe) id: number, @Body() post: PostDto) {
    return this.postsService.update(+id, post);
  }

  @Delete('/:id')
  delete(@Param('id', ParseIntPipe) id: number) {
    this.postsService.delete(+id);
    return { message: `Post with ID ${id} has been deleted` };
  }
}
