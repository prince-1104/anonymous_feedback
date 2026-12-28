'use client';

import React, { useRef, useState } from 'react';
import axios, { AxiosError } from 'axios';
import dayjs from 'dayjs';
import relativeTime from 'dayjs/plugin/relativeTime';
import { Trash2, X } from 'lucide-react';
import { Message } from '@/lib/models/User';
import { Tilt } from '@/components/motion/Tilt';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '@/components/ui/alert-dialog';
import { Button } from './ui/button';
import { ApiResponse } from '../../types/ApiResponse';
import { cn } from '@/lib/utils';

dayjs.extend(relativeTime);

type MessageCardProps = {
  message: Message;
  onMessageDeleteAction: (messageId: string) => void;
};

export function MessageCard({ message, onMessageDeleteAction }: MessageCardProps) {
  const [feedback, setFeedback] = useState('');
  const [isError, setIsError] = useState(false);
  const letterRef = useRef<HTMLDialogElement>(null);

  const handleDeleteConfirm = async () => {
    try {
      const response = await axios.delete<ApiResponse>(
        `/api/delete-message/${message._id}`
      );
      setIsError(false);
      setFeedback(response.data.message);
      onMessageDeleteAction(message._id);
    } catch (error) {
      const axiosError = error as AxiosError<ApiResponse>;
      setIsError(true);
      setFeedback(axiosError.response?.data.message ?? 'Failed to delete message');
    }
    setTimeout(() => setFeedback(''), 4000);
  };

  return (
    <>
      <Tilt className="h-full">
        <article className="paper relative flex h-full flex-col p-5 sm:p-6">
          <div className="mb-3 flex items-center justify-between gap-3">
            <time
              dateTime={dayjs(message.createdAt).toISOString()}
              title={dayjs(message.createdAt).format('MMM D, YYYY')}
              className="text-sm text-muted-foreground"
            >
              {dayjs(message.createdAt).fromNow()}
            </time>
            <AlertDialog>
              <AlertDialogTrigger asChild>
                <Button
                  variant="ghost"
                  size="icon"
                  aria-label="Delete this message"
                  className="relative z-10 -mr-3 -mt-2 shrink-0 text-muted-foreground hover:bg-destructive/10 hover:text-destructive"
                >
                  <Trash2 className="size-4" />
                </Button>
              </AlertDialogTrigger>
              <AlertDialogContent>
                <AlertDialogHeader>
                  <AlertDialogTitle>Delete this message?</AlertDialogTitle>
                  <AlertDialogDescription>
                    This action cannot be undone. The message will be permanently
                    removed from your inbox.
                  </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                  <AlertDialogCancel>Cancel</AlertDialogCancel>
                  <AlertDialogAction
                    onClick={handleDeleteConfirm}
                  >
                    Delete
                  </AlertDialogAction>
                </AlertDialogFooter>
              </AlertDialogContent>
            </AlertDialog>
          </div>
          {/* The ::after stretches the click area over the whole card. */}
          <button
            type="button"
            aria-haspopup="dialog"
            onClick={() => letterRef.current?.showModal()}
            className="cursor-pointer rounded-[3px] text-left outline-none after:absolute after:inset-0 after:rounded-[3px] focus-visible:after:outline-2 focus-visible:after:outline-offset-4 focus-visible:after:outline-ring"
          >
            <span className="line-clamp-6 whitespace-pre-wrap break-words font-typed text-[17px] leading-relaxed">
              {message.content}
            </span>
          </button>
          {feedback && (
            <p
              className={cn(
                'mt-3 text-xs',
                isError ? 'text-destructive' : 'text-success'
              )}
            >
              {feedback}
            </p>
          )}
        </article>
      </Tilt>

      <dialog
        ref={letterRef}
        aria-label="Full letter"
        // The letter fills the dialog, so a click on the dialog itself is on the backdrop.
        onClick={(event) => {
          if (event.target === event.currentTarget) event.currentTarget.close();
        }}
        className="letter-dialog paper m-auto text-card-foreground w-[calc(100%-2rem)] max-w-2xl"
      >
        <div className="flex max-h-[85dvh] flex-col">
          <div className="flex items-center justify-between gap-4 py-3 pl-5 pr-2 sm:pl-8 sm:pr-4">
            <p className="text-sm text-muted-foreground">
              {dayjs(message.createdAt).format('MMMM D, YYYY')}
            </p>
            <Button
              variant="ghost"
              size="icon"
              aria-label="Close letter"
              onClick={() => letterRef.current?.close()}
            >
              <X className="size-5" />
            </Button>
          </div>
          <p
            tabIndex={0}
            className="overflow-y-auto overscroll-contain whitespace-pre-wrap break-words px-5 pb-8 font-typed text-lg leading-relaxed outline-none sm:px-8 sm:pb-10"
          >
            {message.content}
          </p>
        </div>
      </dialog>
    </>
  );
}
