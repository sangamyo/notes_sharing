import { ShareView } from "@/components/share-view";
export default function SharePage({ params }: { params: { token: string } }) { return <main className="mx-auto flex min-h-screen max-w-md items-center p-4"><ShareView token={params.token} /></main>; }
