'use client';

import Link from 'next/link';
import { useActionState } from 'react';
import { Flag, Heart, MessageCircle } from 'lucide-react';
import type { InteractionSummary, PublicComment } from '@/lib/dive-interactions';
import { Button } from '../components/ui/button';
import { Textarea } from '../components/ui/textarea';
import { changeDiveInteraction } from './actions';

type Target = { handle: string; diveId: string };

function ReportForm({ handle, diveId, comment }: Target & { comment: PublicComment }) {
  const [state, action, pending] = useActionState(changeDiveInteraction.bind(null, handle, diveId), {});
  if (comment.reported || state.message) return <p role="status" className="text-xs text-slate-600">Reporte enviado.</p>;
  return (
    <details className="text-sm">
      <summary className="w-fit cursor-pointer text-slate-600"><Flag size={13} className="mr-1 inline" />Reportar</summary>
      <form action={action} className="mt-2 space-y-2">
        <input type="hidden" name="mode" value="report" />
        <input type="hidden" name="commentId" value={comment.id} />
        <label className="block space-y-1">
          <span className="text-xs font-medium">Motivo del reporte</span>
          <Textarea name="content" rows={2} minLength={5} maxLength={500} required />
        </label>
        {state.error && <p role="alert" className="text-sm text-red-700">{state.error}</p>}
        <Button size="sm" variant="outline" disabled={pending}>{pending ? 'Enviando…' : 'Enviar reporte'}</Button>
      </form>
    </details>
  );
}

function ReplyForm({ handle, diveId, parentId }: Target & { parentId: string }) {
  const [state, action, pending] = useActionState(changeDiveInteraction.bind(null, handle, diveId), {});
  return (
    <details className="text-sm">
      <summary className="w-fit cursor-pointer font-medium text-blue-800">Responder</summary>
      <form action={action} className="mt-2 space-y-2">
        <input type="hidden" name="mode" value="reply" />
        <input type="hidden" name="commentId" value={parentId} />
        <label className="block space-y-1">
          <span className="text-xs font-medium">Tu respuesta</span>
          <Textarea name="content" rows={2} maxLength={1000} required />
        </label>
        {state.error && <p role="alert" className="text-sm text-red-700">{state.error}</p>}
        {state.message && <p role="status" className="text-sm text-green-800">{state.message}</p>}
        <Button size="sm" disabled={pending}>{pending ? 'Publicando…' : 'Publicar respuesta'}</Button>
      </form>
    </details>
  );
}

function CommentTree({ handle, diveId, parents, parentId, depth, signedIn }: Target & {
  parents: Map<string | null, PublicComment[]>;
  parentId: string | null;
  depth: number;
  signedIn: boolean;
}) {
  const comments = parents.get(parentId) || [];
  if (!comments.length) return null;
  return (
    <ul className={`space-y-3 ${depth === 0 ? '' : depth < 3 ? 'mt-3 border-l border-blue-200 pl-2 sm:pl-3' : 'mt-3'}`}>
      {comments.map(comment => (
        <li key={comment.id} id={`comentario-${comment.id}`}>
          <div className="space-y-1.5 rounded-lg border bg-white p-3">
            {comment.removed ? (
              <p className="text-sm italic text-slate-500">Comentario retirado por moderación.</p>
            ) : (
              <>
                <div className="flex flex-wrap items-center gap-x-2 text-sm">
                  {comment.author_handle
                    ? <Link href={`/buceadores/${comment.author_handle}`} className="font-semibold text-blue-800 underline">{comment.author_name}</Link>
                    : <strong>{comment.author_name}</strong>}
                  <time className="text-xs text-slate-500" dateTime={comment.created_at}>{comment.created_at.slice(0, 10).split('-').reverse().join('/')}</time>
                </div>
                <p className="whitespace-pre-wrap break-words text-sm text-slate-700">{comment.body}</p>
                {signedIn && <div className="space-y-2">
                  <ReplyForm handle={handle} diveId={diveId} parentId={comment.id} />
                  {!comment.own && <ReportForm handle={handle} diveId={diveId} comment={comment} />}
                </div>}
              </>
            )}
          </div>
          <CommentTree handle={handle} diveId={diveId} parents={parents} parentId={comment.id} depth={Math.min(depth + 1, 3)} signedIn={signedIn} />
        </li>
      ))}
    </ul>
  );
}

export function DiveInteractions({ handle, diveId, summary, signedIn }: Target & { summary: InteractionSummary; signedIn: boolean }) {
  const [likeState, likeAction, likePending] = useActionState(changeDiveInteraction.bind(null, handle, diveId), {});
  const [commentState, commentAction, commentPending] = useActionState(changeDiveInteraction.bind(null, handle, diveId), {});
  const parents = new Map<string | null, PublicComment[]>();
  for (const comment of summary.comments) {
    const parent = comment.parent_id || null;
    const siblings = parents.get(parent) || [];
    siblings.push(comment);
    parents.set(parent, siblings);
  }
  const shownCount = summary.comments.filter(comment => !comment.removed).length;
  return (
    <div className="space-y-3 border-t border-slate-100 pt-4">
      <div className="flex flex-wrap items-center gap-3">
        {signedIn ? (
          <form action={likeAction}>
            <input type="hidden" name="mode" value={summary.liked ? 'unlike' : 'like'} />
            <Button type="submit" size="sm" variant={summary.liked ? 'secondary' : 'outline'} disabled={likePending}
              aria-pressed={summary.liked} aria-label={summary.liked ? 'Quitar Me gusta' : 'Me gusta'}>
              <Heart className={summary.liked ? 'fill-rose-600 text-rose-600' : 'text-rose-600'} />{summary.likes} Me gusta
            </Button>
          </form>
        ) : <span className="inline-flex items-center gap-1.5 text-sm text-slate-700"><Heart size={16} className="text-rose-600" />{summary.likes} Me gusta</span>}
        <span className="inline-flex items-center gap-1.5 text-sm text-slate-700"><MessageCircle size={16} />{summary.comment_count} {summary.comment_count === 1 ? 'comentario' : 'comentarios'}</span>
      </div>
      {likeState.error && <p role="alert" className="text-sm text-red-700">{likeState.error}</p>}
      <details className="rounded-xl bg-slate-50 p-3">
        <summary className="cursor-pointer text-sm font-semibold text-blue-800">Ver conversación</summary>
        <div className="mt-3 space-y-4">
          {summary.comment_count > shownCount && <p className="text-xs text-slate-600">Se muestran los hilos con actividad más reciente.</p>}
          {shownCount
            ? <CommentTree handle={handle} diveId={diveId} parents={parents} parentId={null} depth={0} signedIn={signedIn} />
            : <p className="text-sm text-slate-600">Todavía no hay comentarios.</p>}
          {signedIn ? (
            <form action={commentAction} className="space-y-2">
              <input type="hidden" name="mode" value="comment" />
              <label className="block space-y-1">
                <span className="text-sm font-medium">Escribir un comentario</span>
                <Textarea name="content" rows={2} maxLength={1000} required />
              </label>
              {commentState.error && <p role="alert" className="text-sm text-red-700">{commentState.error}</p>}
              {commentState.message && <p role="status" className="text-sm text-green-800">{commentState.message}</p>}
              <Button size="sm" disabled={commentPending}>{commentPending ? 'Publicando…' : 'Publicar comentario'}</Button>
            </form>
          ) : <Link href="/?auth=signin" className="text-sm font-medium text-blue-800 underline">Inicia sesión para comentar o dar Me gusta</Link>}
        </div>
      </details>
    </div>
  );
}
