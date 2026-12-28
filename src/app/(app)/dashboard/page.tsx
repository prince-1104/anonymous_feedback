'use client';

import { MessageCard } from '@/components/MessageCard';
import { Button } from '@/components/ui/button';
import { Switch } from '@/components/ui/switch';
import { Message } from '@/lib/models/User';
import { ApiResponse } from '../../../../types/ApiResponse';
import { zodResolver } from '@hookform/resolvers/zod';
import axios, { AxiosError } from 'axios';
import { Check, Copy, Loader2, RefreshCcw } from 'lucide-react';
import { User } from 'next-auth';
import { useSession } from 'next-auth/react';
import { useCallback, useEffect, useState, type CSSProperties } from 'react';
import { useForm } from 'react-hook-form';
import { AcceptMessageSchema } from '@/schemas/acceptMessageSchema';
import { PostboxMark } from '@/components/Brand';
import { Postbox } from '@/components/motion/Postbox';
import { toast } from 'sonner';

function UserDashboard() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isSwitchLoading, setIsSwitchLoading] = useState(false);
  const [copied, setCopied] = useState(false);

  const { data: session } = useSession();

  const form = useForm({
    resolver: zodResolver(AcceptMessageSchema),
  });

  const { register, watch, setValue } = form;
  const acceptMessages = watch('acceptMessages');

  const handleDeleteMessage = (messageId: string) => {
    setMessages(messages.filter((message) => message._id !== messageId));
  };

  const fetchAcceptMessages = useCallback(async () => {
    setIsSwitchLoading(true);
    try {
      const response = await axios.get<ApiResponse>('/api/accept-messages');
      setValue('acceptMessages', response.data.isAcceptingMessages ?? false);
    } catch (error) {
      const axiosError = error as AxiosError<ApiResponse>;
      toast.error(
        axiosError.response?.data.message ?? 'Failed to fetch message settings'
      );
    } finally {
      setIsSwitchLoading(false);
    }
  }, [setValue]);

  const fetchMessages = useCallback(async (refresh: boolean = false) => {
    setIsLoading(true);
    try {
      const response = await axios.get<ApiResponse>('/api/get-messages');
      setMessages((response.data.messages || []) as Message[]);
      if (refresh) {
        toast.success('Inbox refreshed');
      }
    } catch (error) {
      const axiosError = error as AxiosError<ApiResponse>;
      toast.error(
        axiosError.response?.data.message ?? 'Failed to fetch messages'
      );
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!session?.user) return;
    fetchMessages();
    fetchAcceptMessages();
  }, [session, fetchAcceptMessages, fetchMessages]);

  const handleSwitchChange = async () => {
    try {
      const response = await axios.post<ApiResponse>('/api/accept-messages', {
        acceptMessages: !acceptMessages,
      });
      setValue('acceptMessages', !acceptMessages);
      toast.success(response.data.message);
    } catch (error) {
      const axiosError = error as AxiosError<ApiResponse>;
      toast.error(
        axiosError.response?.data.message ?? 'Failed to update message settings'
      );
    }
  };

  if (!session?.user) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center">
        <Loader2 className="size-8 animate-spin text-primary" />
      </div>
    );
  }

  const { username } = session.user as User;
  const baseUrl =
    typeof window !== 'undefined'
      ? `${window.location.protocol}//${window.location.host}`
      : '';
  const profileUrl = `${baseUrl}/u/${username}`;

  const copyToClipboard = async () => {
    await navigator.clipboard.writeText(profileUrl);
    setCopied(true);
    toast.success('Link copied to clipboard');
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="mx-auto max-w-6xl px-4 pb-20 pt-8 sm:px-6 sm:pt-12">
      <h1 className="display break-words text-4xl sm:text-6xl">Post for {username}</h1>

      <div className="mt-8 grid gap-5 lg:grid-cols-[2fr_1fr]">
        {/* The public link, written where an address goes on an envelope. */}
        <section aria-labelledby="address" className="paper flex flex-col p-5 sm:p-7">
          <div className="flex items-start justify-between gap-4">
            <div>
              <h2 id="address" className="text-lg font-bold">
                Your address
              </h2>
              <p className="mt-1 max-w-md text-pretty text-muted-foreground">
                Anyone with this link can write to you without signing in.
              </p>
            </div>
            <div className="stamp h-[72px] w-[60px] shrink-0" aria-hidden="true">
              <PostboxMark className="size-9" />
            </div>
          </div>
          <div className="mt-8 flex flex-col gap-4 sm:mt-12 sm:flex-row sm:items-end">
            <p className="min-w-0 flex-1 break-all border-b-2 border-foreground/70 pb-2 font-typed text-lg sm:text-xl">
              {profileUrl}
            </p>
            <Button onClick={copyToClipboard} className="shrink-0">
              {copied ? <Check /> : <Copy />}
              {copied ? 'Copied' : 'Copy link'}
            </Button>
          </div>
        </section>

        <section
          aria-labelledby="slot"
          className="paper flex flex-col justify-between gap-6 p-5 sm:p-7"
        >
          <div className="flex items-start justify-between gap-4">
            <h2 id="slot" className="text-lg font-bold">
              {acceptMessages ? 'Slot is open' : 'Slot is closed'}
            </h2>
            <Switch
              {...register('acceptMessages')}
              aria-label="Accept new messages"
              checked={acceptMessages}
              onCheckedChange={handleSwitchChange}
              disabled={isSwitchLoading}
            />
          </div>
          <p className="text-muted-foreground">
            {acceptMessages
              ? 'New messages can reach you. Close the slot to pause them.'
              : 'Nobody can write to you until you open it again.'}
          </p>
        </section>
      </div>

      <div className="mb-5 mt-14 flex items-center justify-between gap-4">
        <h2 className="display text-2xl sm:text-3xl">
          {messages.length === 1 ? '1 letter' : `${messages.length} letters`}
        </h2>
        <Button
          variant="outline"
          size="sm"
          onClick={() => fetchMessages(true)}
          disabled={isLoading}
        >
          {isLoading ? <Loader2 className="animate-spin" /> : <RefreshCcw />}
          Refresh
        </Button>
      </div>

      {isLoading && messages.length === 0 ? (
        <div className="flex min-h-[200px] items-center justify-center">
          <Loader2 className="size-8 animate-spin text-primary" />
        </div>
      ) : messages.length > 0 ? (
        <ul className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {messages.map((message, index) => (
            <li
              key={message._id || `message-${index}`}
              className="deliver min-w-0"
              style={{ '--i': index } as CSSProperties}
            >
              <MessageCard
                message={message}
                onMessageDeleteAction={handleDeleteMessage}
              />
            </li>
          ))}
        </ul>
      ) : (
        <div className="grid items-center gap-6 md:grid-cols-2">
          <Postbox className="h-80 w-full md:h-96" />
          <div>
            <h3 className="display text-2xl">Nothing has arrived yet</h3>
            <p className="mb-6 mt-3 max-w-sm leading-relaxed">
              Put your link somewhere people will see it. Whatever they write shows up here.
            </p>
            <Button onClick={copyToClipboard}>
              <Copy />
              Copy link
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}

export default UserDashboard;
