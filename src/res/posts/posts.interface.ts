export interface Post {
  id: number;
  title: string;
  content: string;
  author: string; // JWT에서 추출한 유저 정보
}
