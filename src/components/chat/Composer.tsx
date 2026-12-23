import {
  useEffect,
  useRef,
  useState,
  type ChangeEvent,
  type FormEvent,
  type KeyboardEvent,
} from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { AlertCircle, Image as ImageIcon, ImagePlus, LoaderCircle, Send, X } from 'lucide-react';
import { useChat } from '../../context/chat-context';
import { MAX_MESSAGE_LENGTH } from '../../lib/supabase';
import { cn, errorMessage, validatePhoto } from '../../lib/utils';
import { TinyCat } from '../illustrations';

function formatBytes(bytes: number) {
  if (bytes < 1024 * 1024) return `${Math.max(1, Math.round(bytes / 1024))} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export function Composer({ conversationId, otherName }: { conversationId: string; otherName: string }) {
  const { sendMessage } = useChat();
  const [text, setText] = useState('');
  const [file, setFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [sending, setSending] = useState(false);
  const [dragging, setDragging] = useState(false);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const dragDepthRef = useRef(0);

  useEffect(() => {
    if (!file) {
      setPreviewUrl(null);
      return;
    }
    const url = URL.createObjectURL(file);
    setPreviewUrl(url);
    return () => URL.revokeObjectURL(url);
  }, [file]);

  useEffect(() => {
    const el = textareaRef.current;
    if (!el) return;
    el.style.height = 'auto';
    el.style.height = `${Math.min(el.scrollHeight, 132)}px`;
  }, [text]);

  useEffect(() => {
    textareaRef.current?.focus();
  }, [conversationId]);

  const clearFile = () => {
    setFile(null);
    if (inputRef.current) inputRef.current.value = '';
  };

  const acceptFile = (next: File | null) => {
    if (!next) return;
    const validation = validatePhoto(next);
    if (validation) {
      setError(validation);
      if (inputRef.current) inputRef.current.value = '';
      return;
    }
    setError(null);
    setFile(next);
  };

  const onFileChange = (event: ChangeEvent<HTMLInputElement>) => {
    acceptFile(event.target.files?.[0] ?? null);
  };

  const submit = async () => {
    if (sending) return;
    const trimmed = text.trim();
    if (!trimmed && !file) return;
    if (trimmed.length > MAX_MESSAGE_LENGTH) {
      setError(`Messages can be up to ${MAX_MESSAGE_LENGTH.toLocaleString()} characters.`);
      return;
    }
    setSending(true);
    setError(null);
    try {
      await sendMessage(conversationId, trimmed, file);
      setText('');
      clearFile();
      requestAnimationFrame(() => textareaRef.current?.focus());
    } catch (err) {
      setError(errorMessage(err, 'We could not send that just now. Please try again.'));
    } finally {
      setSending(false);
    }
  };

  const onSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    void submit();
  };

  const onKeyDown = (event: KeyboardEvent<HTMLTextAreaElement>) => {
    if (event.key === 'Enter' && !event.shiftKey && !event.nativeEvent.isComposing) {
      event.preventDefault();
      void submit();
    }
  };

  const canSend = Boolean(text.trim() || file) && !sending;

  return (
    <div className="relative z-10 shrink-0 bg-gradient-to-t from-cream via-cream to-cream/0 px-3 pb-3 pt-2 sm:px-5 sm:pb-4">
      <div className="relative mx-auto w-full max-w-3xl">
        <TinyCat className="pointer-events-none absolute -top-[30px] right-7 z-10 hidden h-9 w-9 rotate-[6deg] drop-shadow-[0_4px_6px_rgba(68,48,82,0.14)] sm:block" />

        <AnimatePresence>
          {error && (
            <motion.div
              initial={{ opacity: 0, y: 8, height: 0 }}
              animate={{ opacity: 1, y: 0, height: 'auto' }}
              exit={{ opacity: 0, y: 6, height: 0 }}
              className="overflow-hidden"
            >
              <div
                role="alert"
                className="mb-2 flex items-start gap-2 rounded-2xl border border-rose-deep/25 bg-[#fdf0f1] px-3.5 py-2.5 text-[0.76rem] font-semibold text-[#8f3c4b]"
              >
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                <span className="flex-1">{error}</span>
                <button
                  type="button"
                  onClick={() => setError(null)}
                  aria-label="Dismiss message"
                  className="rounded-full p-0.5 transition-colors hover:bg-white/60"
                >
                  <X className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        <form
          onSubmit={onSubmit}
          onDragEnter={(event) => {
            event.preventDefault();
            dragDepthRef.current += 1;
            if (event.dataTransfer.types.includes('Files')) setDragging(true);
          }}
          onDragOver={(event) => {
            event.preventDefault();
            event.dataTransfer.dropEffect = 'copy';
          }}
          onDragLeave={(event) => {
            event.preventDefault();
            dragDepthRef.current = Math.max(0, dragDepthRef.current - 1);
            if (dragDepthRef.current === 0) setDragging(false);
          }}
          onDrop={(event) => {
            event.preventDefault();
            dragDepthRef.current = 0;
            setDragging(false);
            if (sending) return;
            acceptFile(event.dataTransfer.files?.[0] ?? null);
          }}
          className={cn(
            'relative rounded-[26px] border bg-white/95 p-2 shadow-soft transition-all duration-200 focus-within:border-dusty/70 focus-within:ring-4 focus-within:ring-lavender/25',
            dragging ? 'border-dusty bg-lilac/60 ring-4 ring-lavender/35' : 'border-lavender/70',
          )}
        >
          <AnimatePresence initial={false}>
            {file && previewUrl && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                className="overflow-hidden"
              >
                <div className="mb-2 flex items-center gap-3 rounded-[20px] border border-lavender/60 bg-lilac/35 p-2 pr-2.5">
                  <div className="relative h-[68px] w-[68px] shrink-0 overflow-hidden rounded-2xl border-2 border-white shadow-sm">
                    <img src={previewUrl} alt="Selected photo preview" className="h-full w-full object-cover" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-[0.8rem] font-extrabold text-plum">{file.name}</p>
                    <p className="mt-0.5 text-[0.68rem] font-bold text-plum-500">
                      {formatBytes(file.size)} · ready to send
                    </p>
                    <p className="mt-1 font-hand text-[0.95rem] leading-none text-dusty">
                      {text.trim() ? 'looking lovely with your note' : 'add a little caption if you like'}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={clearFile}
                    disabled={sending}
                    aria-label="Remove selected photo"
                    className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-white/80 text-plum-500 transition-colors hover:bg-white hover:text-[#9a3d48] disabled:opacity-50"
                  >
                    <X className="h-4 w-4" aria-hidden="true" />
                  </button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {dragging && (
            <div className="pointer-events-none absolute inset-0 z-20 flex items-center justify-center rounded-[26px] bg-lilac/90 backdrop-blur-[2px]">
              <div className="flex items-center gap-2 rounded-2xl bg-white/90 px-4 py-2.5 text-sm font-extrabold text-plum shadow-card">
                <ImagePlus className="h-4 w-4 text-dusty" aria-hidden="true" />
                Drop your photo here
              </div>
            </div>
          )}

          <div className="flex items-end gap-1.5">
            <input
              ref={inputRef}
              type="file"
              accept="image/jpeg,image/png,image/webp,image/gif"
              className="sr-only"
              onChange={onFileChange}
              tabIndex={-1}
              aria-hidden="true"
            />
            <motion.button
              type="button"
              whileHover={{ y: -1.5 }}
              whileTap={{ scale: 0.94 }}
              transition={{ type: 'spring', stiffness: 420, damping: 24 }}
              onClick={() => inputRef.current?.click()}
              disabled={sending}
              aria-label="Attach a photo"
              title="Attach a photo (JPG, PNG, WebP or GIF · up to 5 MB)"
              className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-lilac/70 text-plum-600 transition-colors hover:bg-lavender/80 hover:text-plum disabled:opacity-50"
            >
              {file ? <ImageIcon className="h-[18px] w-[18px]" aria-hidden="true" /> : <ImagePlus className="h-[18px] w-[18px]" aria-hidden="true" />}
            </motion.button>

            <label htmlFor="message-composer" className="sr-only">
              Write a message to {otherName}
            </label>
            <textarea
              id="message-composer"
              ref={textareaRef}
              rows={1}
              value={text}
              onChange={(event) => {
                setText(event.target.value);
                if (error) setError(null);
              }}
              onKeyDown={onKeyDown}
              disabled={sending}
              maxLength={MAX_MESSAGE_LENGTH + 100}
              placeholder={file ? 'Add a little caption…' : `Write something to ${otherName.split(' ')[0]}…`}
              className="max-h-[132px] min-h-[44px] flex-1 resize-none bg-transparent px-2 py-2.5 text-[0.9rem] font-semibold leading-relaxed text-plum placeholder:font-medium placeholder:text-plum-300 focus:outline-none disabled:opacity-60"
            />

            <motion.button
              type="submit"
              whileHover={canSend ? { y: -1.5, scale: 1.03 } : undefined}
              whileTap={canSend ? { scale: 0.93 } : undefined}
              transition={{ type: 'spring', stiffness: 420, damping: 24 }}
              disabled={!canSend}
              aria-label={sending ? 'Sending message' : 'Send message'}
              title="Send (Enter)"
              className={cn(
                'flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl transition-all duration-200',
                canSend
                  ? 'bg-gradient-to-br from-plum-700 to-plum text-cream shadow-[0_10px_20px_-10px_rgba(68,48,82,0.85)] hover:from-plum-600 hover:to-plum-800'
                  : 'bg-lilac/60 text-plum-300',
              )}
            >
              {sending ? (
                <LoaderCircle className="h-[18px] w-[18px] animate-spin" aria-hidden="true" />
              ) : (
                <Send className="h-[18px] w-[18px] -rotate-12" aria-hidden="true" />
              )}
            </motion.button>
          </div>

          <div className="flex items-center justify-between gap-2 px-2 pb-0.5 pt-1">
            <p className="text-[0.64rem] font-bold text-plum-400">
              <span className="hidden sm:inline">Enter to send · Shift + Enter for a new line</span>
              <span className="sm:hidden">Tap send when you are ready</span>
            </p>
            <div className="flex items-center gap-2">
              {text.length > MAX_MESSAGE_LENGTH - 300 && (
                <span className={cn('text-[0.62rem] font-extrabold', text.length > MAX_MESSAGE_LENGTH ? 'text-[#a84552]' : 'text-plum-400')}>
                  {text.length}/{MAX_MESSAGE_LENGTH}
                </span>
              )}
              <span className="hidden items-center gap-1 font-hand text-[0.9rem] leading-none text-dusty md:inline-flex">
                sealed with a little love
              </span>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
