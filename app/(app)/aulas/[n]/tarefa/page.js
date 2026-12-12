import { redirect } from 'next/navigation';
export default async function Page({ params }) {
  const { n } = await params;
  redirect(`/tarefa/${parseInt(n, 10) || 1}`);
}
