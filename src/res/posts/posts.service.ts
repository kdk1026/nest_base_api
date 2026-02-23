import { Injectable, NotFoundException } from '@nestjs/common';
import { Post } from './posts.interface';
import { PostDto } from './dtos/PostDto';

@Injectable()
export class PostsService {
  private posts: Post[] = [];
  private idCounter = 1;

  constructor() {
    // 초기 데이터 삽입
    this.create({
      title: '첫 번째 게시글',
      content: '안녕하세요!',
      author: '관리자',
    });
    this.create({
      title: '두 번째 게시글',
      content: 'NestJS 공부 중입니다.',
      author: '사용자1',
    });
  }

  findAll(): Post[] {
    return this.posts;
  }

  findOne(id: number): Post | undefined {
    const post = this.posts.find((p) => p.id === id);
    if (!post) throw new NotFoundException(`Post with ID ${id} not found`);
    return post;
  }

  create(post: PostDto): Post {
    const newPost: Post = {
      id: this.idCounter++,
      title: post.title,
      content: post.content,
      author: post.author,
    };
    this.posts.push(newPost);
    return newPost;
  }

  update(id: number, post: PostDto): Post {
    const modifyPost = this.findOne(id);

    if (modifyPost) {
      modifyPost.title = post.title;
      modifyPost.content = post.content;
      return modifyPost;
    } else {
      throw new NotFoundException(`Post with ID ${id} not found`);
    }
  }

  delete(id: number): void {
    const index = this.posts.findIndex((p) => p.id === id);
    if (index === -1) {
      throw new NotFoundException(`Post with ID ${id} not found`);
    } else {
      this.posts.splice(index, 1);
    }
  }
}
