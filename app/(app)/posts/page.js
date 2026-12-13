import TopBar from '@/components/TopBar';
import PostsGrade from '@/components/PostsGrade';
import { exigirAluno } from '@/lib/data';
import { GRUPOS_POSTS } from '@/lib/posts';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'Posta e marca :)' };

export default async function PostsPage() {
  await exigirAluno();
  return (
    <>
      <TopBar kicker="Frases da aula">Posta e marca :)</TopBar>
      <PostsGrade grupos={GRUPOS_POSTS.map((g) => ({ ...g, zip: `/posts/${g.aula}/zip` }))} />
    </>
  );
}
