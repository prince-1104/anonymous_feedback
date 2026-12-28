'use client';

import React, { useRef, useState } from 'react';
import axios, { AxiosError } from 'axios';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { Loader2 } from 'lucide-react';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import * as z from 'zod';
import { Brand } from '@/components/Brand';
import { Postbox } from '@/components/motion/Postbox';
import { Button } from '@/components/ui/button';
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import { Textarea } from '@/components/ui/textarea';
import { toast } from 'sonner';
import { ApiResponse } from '../../../../types/ApiResponse';
import {
  countWords,
  MAX_MESSAGE_WORDS,
  messageSchema,
} from '@/schemas/messageSchema';

export default function SendMessage() {
  const { username } = useParams<{ username: string }>();
  const [isLoading, setIsLoading] = useState(false);
  const [posted, setPosted] = useState(0);
  const postboxRef = useRef<HTMLDivElement>(null);

  const form = useForm<z.infer<typeof messageSchema>>({
    resolver: zodResolver(messageSchema),
    defaultValues: { content: '' },
  });

  const messageContent = form.watch('content');
  const wordCount = countWords(messageContent ?? '');

  const onSubmit = async (data: z.infer<typeof messageSchema>) => {
    setIsLoading(true);
    try {
      const response = await axios.post<ApiResponse>('/api/send-message', {
        ...data,
        username,
      });
      toast.success(response.data.message);
      form.reset({ content: '' });
      // On small screens the postbox sits above the form: bring it back into view.
      postboxRef.current?.scrollIntoView({ block: 'nearest' });
      setPosted((count) => count + 1);
    } catch (err) {
      const axiosError = err as AxiosError<ApiResponse>;
      toast.error(axiosError.response?.data.message ?? 'Failed to send message');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex min-h-svh flex-col lg:flex-row">
      <div ref={postboxRef} className="relative lg:w-[45%]">
        <div className="absolute left-4 top-3 z-10 sm:left-6">
          <Brand />
        </div>
        <Postbox
          posted={posted}
          className="mt-14 h-60 w-full sm:h-80 lg:sticky lg:mt-0 lg:top-0 lg:h-svh lg:mask-r-from-85%"
        />
      </div>

      <main className="flex flex-1 flex-col justify-center px-4 pb-12 sm:px-6 lg:py-16 lg:pr-12">
        <div className="mx-auto w-full max-w-xl lg:mx-0">
          <h1 className="display break-words text-3xl sm:text-5xl">Write to {username}</h1>
          <p className="mb-6 mt-3 leading-relaxed">
            They&apos;ll see your words, not your name. Be honest, and be kind about it.
          </p>

          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-5">
              <FormField
                control={form.control}
                name="content"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="sr-only">Message</FormLabel>
                    <FormControl>
                      <Textarea
                        placeholder="Start writing…"
                        className="min-h-56 max-h-[480px] resize-y rounded-sm border-0 bg-card p-5 shadow-lg shadow-foreground/15 font-typed text-lg leading-relaxed"
                        {...field}
                      />
                    </FormControl>
                    <div className="flex items-center justify-between gap-3">
                      <FormMessage />
                      <p
                        className={
                          wordCount > MAX_MESSAGE_WORDS
                            ? 'ml-auto text-sm font-semibold text-destructive'
                            : 'ml-auto text-sm text-muted-foreground'
                        }
                      >
                        {wordCount.toLocaleString()} / {MAX_MESSAGE_WORDS.toLocaleString()} words
                      </p>
                    </div>
                  </FormItem>
                )}
              />
              <Button
                type="submit"
                size="lg"
                className="w-full sm:w-auto"
                disabled={
                  isLoading ||
                  !messageContent?.trim() ||
                  wordCount > MAX_MESSAGE_WORDS
                }
              >
                {isLoading ? (
                  <>
                    <Loader2 className="size-4 animate-spin" />
                    Posting…
                  </>
                ) : (
                  'Post it unsigned'
                )}
              </Button>
            </form>
          </Form>

          <p className="mt-10">
            Want letters of your own?{' '}
            <Link href="/sign-up" className="font-semibold underline underline-offset-4">
              Get your link
            </Link>
          </p>
        </div>
      </main>
    </div>
  );
}
